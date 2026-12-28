export const JOB_STATUSES = ["queued", "running", "done", "failed"] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];

export interface Job {
  id: number;
  name: string;
  priority: number;
  status: JobStatus;
  attempts: number;
  created_at: Date;
}