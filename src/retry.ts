import type { JobStatus } from "./types.js";

export const MAX_ATTEMPTS = 3;

export function nextStatus(result: JobStatus, attempts: number): JobStatus {
  return result === "failed" && attempts < MAX_ATTEMPTS ? "queued" : result;
}