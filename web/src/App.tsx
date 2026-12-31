import { useEffect, useState, type FormEvent } from "react";
import type { Job, JobStatus } from "../../src/types";

const COLORS: Record<JobStatus, string> = {
  queued: "gray",
  running: "royalblue",
  done: "green",
  failed: "crimson",
};

export function App() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [name, setName] = useState("");
  const [priority, setPriority] = useState(0);
  const [error, setError] = useState("");

  async function loadJobs() {
    try {
      const response = await fetch("/jobs");
      if (!response.ok) throw new Error();
      setJobs(await response.json());
      setError("");
    } catch {
      setError("Cannot reach the server");
    }
  }

  useEffect(() => {
    loadJobs();
    const timer = setInterval(loadJobs, 2000);
    return () => clearInterval(timer);
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/jobs", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name, priority }),
    });
    if (response.ok) setName("");
    await loadJobs();
  }

  async function crashWorker() {
    const response = await fetch("/chaos", { method: "POST" });
    if (!response.ok) alert((await response.json()).error);
  }

  return (
    <main style={{ fontFamily: "system-ui", maxWidth: 700, margin: "2rem auto" }}>
      <h1>Job Scheduler</h1>
      <form onSubmit={submit}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Job name"
          required
          maxLength={100}
        />{" "}
        <label>
          Priority{" "}
          <input
            type="number"
            min={0}
            max={10}
            value={priority}
            onChange={(e) => setPriority(Number(e.target.value))}
          />
        </label>{" "}
        <button>Submit</button>
      </form>

      <p>
        <button onClick={crashWorker}>Crash a worker</button>
      </p>
      {error && <p role="alert">{error}</p>}

      <table width="100%" cellPadding={6}>
        <thead>
          <tr style={{ textAlign: "left" }}>
            <th>ID</th>
            <th>Name</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Attempts</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{job.id}</td>
              <td>{job.name}</td>
              <td>{job.priority}</td>
              <td style={{ color: COLORS[job.status], fontWeight: 600 }}>{job.status}</td>
              <td>{job.attempts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}