import { useState } from 'react';
import type { IssuePriority, IssueSeverity, IssueStatus } from '../types/issue';
import type { IssueFormValues } from '../types/issueForm';

const STATUSES: IssueStatus[] = ['open', 'in_progress', 'resolved', 'closed'];
const PRIORITIES: IssuePriority[] = ['low', 'medium', 'high', 'urgent'];
const SEVERITIES: IssueSeverity[] = ['trivial', 'minor', 'major', 'critical'];

type Props = {
  initial: IssueFormValues;
  submitLabel: string;
  onSubmit: (values: IssueFormValues) => Promise<void>;
};

export function IssueForm({ initial, submitLabel, onSubmit }: Props) {
  const [values, setValues] = useState<IssueFormValues>(initial);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!values.title.trim()) {
      setError('Title is required');
      return;
    }
    setLoading(true);
    try {
      await onSubmit({ ...values, title: values.title.trim() });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="block text-sm font-medium text-slate-700" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-indigo-200 focus:border-indigo-500 focus:ring-4"
          value={values.title}
          onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows={6}
          className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none ring-indigo-200 focus:border-indigo-500 focus:ring-4"
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-slate-700" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={values.status}
            onChange={(e) => setValues((v) => ({ ...v, status: e.target.value as IssueStatus }))}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace('_', ' ')}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={values.priority}
            onChange={(e) => setValues((v) => ({ ...v, priority: e.target.value as IssuePriority }))}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700" htmlFor="severity">
            Severity
          </label>
          <select
            id="severity"
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={values.severity}
            onChange={(e) => setValues((v) => ({ ...v, severity: e.target.value as IssueSeverity }))}
          >
            {SEVERITIES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error ? <p className="text-sm text-rose-700">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {loading ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
