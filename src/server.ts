import { buildApp } from "./app.js";
import { setupDatabase } from "./db.js";

const app = await buildApp({ logger: true });
await setupDatabase();
await app.listen({ port: 3000, host: "0.0.0.0" });