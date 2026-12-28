import Fastify from "fastify";
import { db, setupDatabase } from "./db.js";

const app = Fastify({ logger: true });

app.get("/health", async () => {
  await db.query("SELECT 1");
  return { status: "ok", database: "connected" };
});

await setupDatabase();
await app.listen({ port: 3000, host: "0.0.0.0" });