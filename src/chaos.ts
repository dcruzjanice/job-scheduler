import type { FastifyInstance } from "fastify";
import { db } from "./db.js";

export async function chaosRoutes(app: FastifyInstance) {
  app.post("/chaos", async (_request, reply) => {
    if (process.env.CHAOS_ENABLED !== "true") {
      return reply.code(403).send({ error: "Chaos is turned off" });
    }
    const running = await db.query("SELECT 1 FROM jobs WHERE status = 'running' LIMIT 1");
    if (!running.rowCount) {
      return reply.code(409).send({ error: "No job is running" });
    }
    await db.query("INSERT INTO chaos DEFAULT VALUES");
    return reply.code(202).send({ ok: true });
  });
}

// Each request crashes one worker. Old requests are ignored.
export async function takeChaosRequest(): Promise<boolean> {
  const result = await db.query(`
    DELETE FROM chaos
    WHERE id = (
      SELECT id FROM chaos
      WHERE created_at > now() - interval '10 seconds'
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id`);
  return result.rows.length > 0;
}