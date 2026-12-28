import { readFile } from "node:fs/promises";
import pg from "pg";

export const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function setupDatabase() {
  const sql = await readFile(new URL("./schema.sql", import.meta.url), "utf8");
  await db.query(sql);
}