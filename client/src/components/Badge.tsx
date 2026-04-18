import clsx from 'clsx';
import type { IssuePriority, IssueSeverity, IssueStatus } from '../types/issue';

const statusStyles: Record<IssueStatus, string> = {
  open: 'bg-sky-100 text-sky-900 ring-sky-200',
  in_progress: 'bg-amber-100 text-amber-950 ring-amber-200',
  resolved: 'bg-emerald-100 text-emerald-950 ring-emerald-200',
  closed: 'bg-slate-200 text-slate-800 ring-slate-300',
};

const priorityStyles: Record<IssuePriority, string> = {
  low: 'bg-slate-100 text-slate-800 ring-slate-200',
  medium: 'bg-indigo-50 text-indigo-900 ring-indigo-200',
  high: 'bg-orange-100 text-orange-950 ring-orange-200',
  urgent: 'bg-rose-100 text-rose-950 ring-rose-200',
};

const severityStyles: Record<IssueSeverity, string> = {
  trivial: 'bg-zinc-100 text-zinc-800 ring-zinc-200',
  minor: 'bg-blue-50 text-blue-900 ring-blue-200',
  major: 'bg-violet-100 text-violet-950 ring-violet-200',
  critical: 'bg-red-100 text-red-950 ring-red-200',
};

const statusLabel: Record<IssueStatus, string> = {
  open: 'Open',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
};

export function StatusBadge({ status }: { status: IssueStatus }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ring-1 ring-inset',
        statusStyles[status],
      )}
    >
      {statusLabel[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ring-1 ring-inset',
        priorityStyles[priority],
      )}
    >
      {priority}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: IssueSeverity }) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold shadow-sm ring-1 ring-inset',
        severityStyles[severity],
      )}
    >
      {severity}
    </span>
  );
}
