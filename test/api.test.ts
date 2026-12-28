import { afterAll, beforeAll, expect, test } from "vitest";
import { buildApp } from "../src/app.js";
import { db, setupDatabase } from "../src/db.js";

let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  app = await buildApp();
  await setupDatabase();
});
afterAll(async () => {
  await app.close();
  await db.end();
});

test("saves a submitted job", async () => {
  const created = await app.inject({
    method: "POST", url: "/jobs",
    payload: { name: "login tests", priority: 5 },
  });
  expect(created.statusCode).toBe(201);

  const found = await app.inject({ method: "GET", url: `/jobs/${created.json().id}` });
  expect(found.json()).toMatchObject({ name: "login tests", priority: 5 });
});

test("rejects a job without a name", async () => {
  const response = await app.inject({ method: "POST", url: "/jobs", payload: {} });
  expect(response.statusCode).toBe(400);
});