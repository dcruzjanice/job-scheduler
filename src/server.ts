import Fastify from "fastify";
import pg from "pg";

const app = Fastify({ logger: true });
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

app.get("/health", async () => {
  await db.query("SELECT 1");
  return { status: "ok", database: "connected" };
});

await app.listen({ port: 3000, host: "0.0.0.0" });