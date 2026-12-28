import { db } from "./db.js";
import { MAX_ATTEMPTS } from "./retry.js";

// Jobs whose worker has been silent too long go back in the queue.
export async function recoverStaleJobs(): Promise<number[]> {
  const result = await db.query<{ id: number }>(
    `UPDATE jobs
     SET status = CASE WHEN attempts < $1 THEN 'queued' ELSE 'failed' END
     WHERE status = 'running'
       AND (heartbeat_at IS NULL OR heartbeat_at < now() - interval '10 seconds')
     RETURNING id`,
    [MAX_ATTEMPTS],
  );
  return result.rows.map((row) => row.id);
}