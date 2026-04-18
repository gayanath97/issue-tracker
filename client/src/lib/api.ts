import { useAuthStore } from '../stores/authStore';
import type { Issue, IssueListResponse, IssueStats, User } from '../types/issue';

function apiBase(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text();
  if (!text) return undefined as T;
  return JSON.parse(text) as T;
}

export class ApiError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = useAuthStore.getState().token;
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(`${apiBase()}${path}`, { ...init, headers });
  if (res.status === 204) {
    return undefined as T;
  }
  const data = await parseJson<{ error?: string; details?: unknown } | T>(res);
  if (!res.ok) {
    const err = data as { error?: string; details?: unknown };
    throw new ApiError(err.error ?? res.statusText, res.status, err.details);
  }
  return data as T;
}

export async function registerRequest(email: string, password: string) {
  return apiRequest<{ token: string; user: User }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function loginRequest(email: string, password: string) {
  return apiRequest<{ token: string; user: User }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function meRequest() {
  return apiRequest<{ user: User }>('/api/auth/me');
}

export async function fetchIssues(params: URLSearchParams) {
  return apiRequest<IssueListResponse>(`/api/issues?${params.toString()}`);
}

export async function fetchIssueStats() {
  return apiRequest<IssueStats>('/api/issues/stats');
}

export async function fetchIssue(id: string) {
  return apiRequest<Issue>(`/api/issues/${id}`);
}

export async function createIssue(body: Partial<Issue> & { title: string }) {
  return apiRequest<Issue>('/api/issues', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function updateIssue(id: string, body: Partial<Issue>) {
  return apiRequest<Issue>(`/api/issues/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

export async function deleteIssue(id: string) {
  return apiRequest<void>(`/api/issues/${id}`, { method: 'DELETE' });
}

export async function downloadIssuesExport(format: 'json' | 'csv', params: URLSearchParams) {
  const token = useAuthStore.getState().token;
  const headers = new Headers();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const url = `${apiBase()}/api/issues/export?format=${format}&${params.toString()}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const data = await parseJson<{ error?: string }>(res);
    throw new ApiError(data.error ?? res.statusText, res.status);
  }
  const blob = await res.blob();
  const objectUrl = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = objectUrl;
  a.download = format === 'json' ? 'issues.json' : 'issues.csv';
  a.click();
  URL.revokeObjectURL(objectUrl);
}
