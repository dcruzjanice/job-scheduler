import { setTimeout as sleep } from "node:timers/promises";
import { takeChaosRequest } from "./chaos.js";
import { db } from "./db.js";
import { recoverStaleJobs } from "./recover.js";
import { nextStatus } from "./retry.js";
import type { Job, JobStatus } from "./types.js";

async function claimJob(): Promise<Job | undefined> {
  const result = await db.query<Job>(`
    UPDATE jobs
    SET status = 'running', attempts = attempts + 1, heartbeat_at = now()
    WHERE id = (
      SELECT id FROM jobs WHERE status = 'queued'
      ORDER BY priority DESC, id
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING *`);
  return result.rows[0];
}

async function runJob(job: Job): Promise<JobStatus> {
  // pretend to run the tests; "slow" jobs take longer
  await sleep(job.name.includes("slow") ? 30000 : 5000);
  return job.name.includes("fail") ? "failed" : "done";
}

// Tell the database this worker is still alive.
function startHeartbeat(job: Job) {
  return setInterval(() => {
    takeChaosRequest()
      .then((crash) => {
        if (crash) {
          console.log("Chaos: this worker is crashing");
          process.exit(1);
        }
      })
      .catch((error) => console.error("Chaos check failed:", error));

    db.query(
      "UPDATE jobs SET heartbeat_at = now() WHERE id = $1 AND attempts = $2",
      [job.id, job.attempts],
    ).catch((error) => console.error("Heartbeat failed:", error));
  }, 2000);
}

console.log("Worker started");

while (true) {
  try {
    for (const id of await recoverStaleJobs()) console.log(`Recovered job ${id}`);

    const job = await claimJob();
    if (!job) {
      await sleep(1000);
      continue;
    }
    console.log(`Running job ${job.id}: ${job.name}`);
    const heartbeat = startHeartbeat(job);
    try {
      const result = await runJob(job);
      const status = nextStatus(result, job.attempts);
      // Only save if the job was not taken over by another worker.
      await db.query(
        "UPDATE jobs SET status = $1 WHERE id = $2 AND attempts = $3 AND status = 'running'",
        [status, job.id, job.attempts],
      );
      console.log(`Job ${job.id} attempt ${job.attempts}: ${result} -> ${status}`);
    } finally {
      clearInterval(heartbeat);
    }
  } catch (error) {
    console.error("Worker error, retrying:", error);
    await sleep(2000);
  }
}