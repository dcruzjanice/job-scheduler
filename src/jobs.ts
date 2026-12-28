import type { FastifyInstance } from "fastify";
import { db } from "./db.js";
import type { Job } from "./types.js";

const newJob = {
  type: "object",
  required: ["name"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 100 },
    priority: { type: "integer", minimum: 0, maximum: 10, default: 0 },
  },
};

export async function jobRoutes(app: FastifyInstance) {
  app.post<{ Body: { name: string; priority: number } }>(
    "/jobs",
    { schema: { body: newJob } },
    async (request, reply) => {
      const { name, priority } = request.body;
      const result = await db.query<Job>(
        "INSERT INTO jobs (name, priority) VALUES ($1, $2) RETURNING *",
        [name, priority],
      );
      return reply.code(201).send(result.rows[0]);
    },
  );

  app.get("/jobs", async () => {
    const result = await db.query<Job>("SELECT * FROM jobs ORDER BY id DESC LIMIT 100");
    return result.rows;
  });

  app.get<{ Params: { id: number } }>(
    "/jobs/:id",
    { schema: { params: { type: "object", properties: {
      id: { type: "integer", minimum: 1, maximum: 2147483647 },
    } } } },
    async (request, reply) => {
      const result = await db.query<Job>("SELECT * FROM jobs WHERE id = $1", [request.params.id]);
      if (!result.rows[0]) return reply.code(404).send({ error: "Job not found" });
      return result.rows[0];
    },
  );
}