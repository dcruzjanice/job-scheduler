import Fastify from "fastify";
import { db } from "./db.js";
import { jobRoutes } from "./jobs.js";

export async function buildApp(options: { logger?: boolean } = {}) {
  const app = Fastify({ logger: options.logger ?? false });
  app.get("/health", async () => {
    await db.query("SELECT 1");
    return { status: "ok", database: "connected" };
  });
  await app.register(jobRoutes);
  return app;
}