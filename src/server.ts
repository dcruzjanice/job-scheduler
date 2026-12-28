import Fastify from "fastify";
import { db, setupDatabase } from "./db.js";
import { jobRoutes } from "./jobs.js";

const app = Fastify({ logger: true });

app.get("/health", async () => {
  await db.query("SELECT 1");
  return { status: "ok", database: "connected" };
});
await app.register(jobRoutes);
await setupDatabase();
await app.listen({ port: 3000, host: "0.0.0.0" });