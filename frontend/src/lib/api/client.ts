import { CSRF_HEADER, ensureCsrfToken } from "@/lib/csrf";

export const API = "/madira-api";

export const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method || "GET").toUpperCase();
  const headers = new Headers(init.headers);
  if (MUTATING.has(method)) {
    const token = await ensureCsrfToken();
    if (token) headers.set(CSRF_HEADER, token);
  }
  const res = await globalThis.fetch(input, {
    ...init,
    credentials: init.credentials ?? "same-origin",
    headers,
  });
  if (res.status === 423 && typeof window !== "undefined") {
    window.dispatchEvent(new Event("madira-tablet-locked"));
  }
  return res;
}

export async function getStatus() {
  const res = await apiFetch(`${API}/status`, { cache: "no-store" });
  if (!res.ok) throw new Error("status failed");
  return res.json();
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) throw new ApiError(res.status, await errorMessage(res));
  return res.json();
}

export async function waitForJob<T>(jobId: string): Promise<T> {
  let delay = 200;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const res = await apiFetch(`${API}/jobs/${jobId}`, { cache: "no-store" });
    const job = await readJson<{ status: string; last_error: string; result: T }>(res);
    if (job.status === "succeeded") return job.result;
    if (job.status === "failed" || job.status === "dead") {
      throw new ApiError(502, job.last_error || "The job failed.");
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
    delay = Math.min(delay * 2, 2000);
  }
  throw new ApiError(504, "The job is still running.");
}

export async function unwrapJob<T>(body: T): Promise<T> {
  if (body === null || typeof body !== "object") return body;
  const row = body as T & { job_status?: string; job_id?: string };
  if (row.job_status !== "queued" && row.job_status !== "running") return body;
  if (!row.job_id) throw new ApiError(502, "The job failed.");
  return waitForJob<T>(row.job_id);
}

export function notifyStatusChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("madira-status"));
  }
}

export function notifyTabletChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("madira-tablet"));
  }
}

export async function errorMessage(res: Response): Promise<string> {
  const text = await res.text();
  try {
    const data = JSON.parse(text) as { detail?: unknown };
    if (typeof data.detail === "string" && data.detail) return data.detail;
    if (data.detail && typeof data.detail === "object" && "message" in data.detail) {
      const message = (data.detail as { message?: unknown }).message;
      if (typeof message === "string" && message) return message;
    }
  } catch {
    // The body was not JSON.
  }
  return text || `Request failed (${res.status})`;
}

export function notifyAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("madira-auth"));
  }
}
