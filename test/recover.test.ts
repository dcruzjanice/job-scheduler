import { afterAll, beforeAll, expect, test } from "vitest";
import { db, setupDatabase } from "../src/db.js";
import { recoverStaleJobs } from "../src/recover.js";

beforeAll(setupDatabase);
afterAll(() => db.end());

test("requeues a job whose worker stopped responding", async () => {
  const { rows } = await db.query<{ id: number }>(
    `INSERT INTO jobs (name, status, attempts, heartbeat_at)
     VALUES ('stuck', 'running', 1, now() - interval '1 minute') RETURNING id`,
  );
  expect(await recoverStaleJobs()).toContain(rows[0].id);
});