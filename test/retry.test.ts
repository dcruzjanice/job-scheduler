import { expect, test } from "vitest";
import { nextStatus } from "../src/retry.js";

test("a failed job is queued again", () => {
  expect(nextStatus("failed", 1)).toBe("queued");
});
test("a job stops after three attempts", () => {
  expect(nextStatus("failed", 3)).toBe("failed");
});
test("a successful job is not retried", () => {
  expect(nextStatus("done", 1)).toBe("done");
});