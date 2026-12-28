import { setTimeout as sleep } from "node:timers/promises";
import { db } from "./db.js";
import type { Job, JobStatus } from "./types.js";

async function claimJob(): Promise<Job | undefined> {
  const result = await db.query<Job>(`
    UPDATE jobs SET status = 'running', attempts = attempts + 1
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
  await sleep(5000); // pretend to run the tests
  return job.name.includes("fail") ? "failed" : "done";
}
const MAX_ATTEMPTS = 3;
console.log("Worker started");

while (true) {
  try {
    const job = await claimJob();
    if (!job) {
      await sleep(1000);
      continue;
    }
    console.log(`Running job ${job.id}: ${job.name}`);
    const result = await runJob(job);
    const status: JobStatus =
      result === "failed" && job.attempts < MAX_ATTEMPTS ? "queued" : result;
    await db.query("UPDATE jobs SET status = $1 WHERE id = $2", [status, job.id]);
    console.log(`Job ${job.id} attempt ${job.attempts}: ${result} -> ${status}`);
  } catch (error) {
    console.error("Worker error, retrying:", error);
    await sleep(2000);
  }
}