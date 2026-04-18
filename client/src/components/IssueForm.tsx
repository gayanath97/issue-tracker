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
    <form className="space-y-7" onSubmit={handleSubmit}>
      <div>
        <label className="field-label" htmlFor="title">
          Title
        </label>
        <input
          id="title"
          className="control mt-2"
          value={values.title}
          onChange={(e) => setValues((v) => ({ ...v, title: e.target.value }))}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="description">
          Description
        </label>
        <textarea
          id="description"
          rows={6}
          className="control mt-2 min-h-[140px] resize-y"
          value={values.description}
          onChange={(e) => setValues((v) => ({ ...v, description: e.target.value }))}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label className="field-label" htmlFor="status">
            Status
          </label>
          <select
            id="status"
            className="control-select mt-2"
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
          <label className="field-label" htmlFor="priority">
            Priority
          </label>
          <select
            id="priority"
            className="control-select mt-2"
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
          <label className="field-label" htmlFor="severity">
            Severity
          </label>
          <select
            id="severity"
            className="control-select mt-2"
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
      {error ? (
        <p className="rounded-xl border border-rose-200/80 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>
      ) : null}
      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
