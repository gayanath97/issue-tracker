import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, Filter, Search, Plus } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { EmptyState } from '../components/EmptyState';
import { PaginationBar } from '../components/PaginationBar';
import { PriorityBadge, SeverityBadge, StatusBadge } from '../components/Badge';
import { downloadIssuesExport, fetchIssueStats, fetchIssues } from '../lib/api';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import type { IssuePriority, IssueSeverity, IssueStatus } from '../types/issue';

const SORT_OPTIONS = [
  { value: 'updatedAt_desc', label: 'Recently updated' },
  { value: 'updatedAt_asc', label: 'Oldest updates' },
  { value: 'createdAt_desc', label: 'Newest' },
  { value: 'createdAt_asc', label: 'Oldest' },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]['value'];

type IssueListBodyProps = {
  debouncedSearch: string;
  status: IssueStatus | '';
  priority: IssuePriority | '';
  severity: IssueSeverity | '';
  sort: SortValue;
  pageSize: number;
};

function IssueListBody({
  debouncedSearch,
  status,
  priority,
  severity,
  sort,
  pageSize,
}: IssueListBodyProps) {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);

  const listParams = useMemo(() => {
    const p = new URLSearchParams();
    p.set('page', String(page));
    p.set('pageSize', String(pageSize));
    const q = debouncedSearch.trim();
    if (q) p.set('q', q);
    if (status) p.set('status', status);
    if (priority) p.set('priority', priority);
    if (severity) p.set('severity', severity);
    p.set('sort', sort);
    return p;
  }, [page, pageSize, debouncedSearch, status, priority, severity, sort]);

  const issuesQuery = useQuery({
    queryKey: ['issues', listParams.toString()],
    queryFn: () => fetchIssues(listParams),
  });

  return (
    <>
      {issuesQuery.isLoading ? <p className="text-sm text-slate-600">Loading issues…</p> : null}
      {issuesQuery.isError ? (
        <p className="text-sm text-rose-700">{(issuesQuery.error as Error).message}</p>
      ) : null}

      {issuesQuery.data && issuesQuery.data.items.length === 0 ? (
        <EmptyState
          title="No issues match your filters"
          description="Try clearing filters or creating a new issue to get started."
          action={
            <Link
              to="/issues/new"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden />
              New issue
            </Link>
          }
        />
      ) : null}

      {issuesQuery.data && issuesQuery.data.items.length > 0 ? (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {issuesQuery.data.items.map((issue) => (
                <tr
                  key={issue.id}
                  tabIndex={0}
                  role="link"
                  aria-label={`View issue: ${issue.title}`}
                  className="cursor-pointer hover:bg-slate-50/80 focus-visible:bg-slate-50/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-500"
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/issues/${issue.id}`);
                    }
                  }}
                >
                  <td className="px-4 py-3">
                    <span className="font-medium text-indigo-900">{issue.title}</span>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{issue.description}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={issue.status} />
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={issue.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={issue.severity} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{new Date(issue.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-slate-100 px-4 py-4">
            <PaginationBar
              page={issuesQuery.data.page}
              pageSize={issuesQuery.data.pageSize}
              total={issuesQuery.data.total}
              onChangePage={setPage}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function IssueListPage() {
  const pageSize = 10;
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const [status, setStatus] = useState<IssueStatus | ''>('');
  const [priority, setPriority] = useState<IssuePriority | ''>('');
  const [severity, setSeverity] = useState<IssueSeverity | ''>('');
  const [sort, setSort] = useState<SortValue>('updatedAt_desc');

  const filterKey = useMemo(
    () => [debouncedSearch, status, priority, severity, sort].join('|'),
    [debouncedSearch, status, priority, severity, sort],
  );

  const exportParams = useMemo(() => {
    const p = new URLSearchParams();
    const q = debouncedSearch.trim();
    if (q) p.set('q', q);
    if (status) p.set('status', status);
    if (priority) p.set('priority', priority);
    if (severity) p.set('severity', severity);
    p.set('sort', sort);
    return p;
  }, [debouncedSearch, status, priority, severity, sort]);

  const statsQuery = useQuery({
    queryKey: ['issue-stats'],
    queryFn: fetchIssueStats,
  });

  const stats = statsQuery.data;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Issues"
        subtitle="Search, filter, and triage work items with a fast, debounced query."
        actions={
          <>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              onClick={() => downloadIssuesExport('json', exportParams)}
            >
              <Download className="h-4 w-4" aria-hidden />
              Export JSON
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              onClick={() => downloadIssuesExport('csv', exportParams)}
            >
              <Download className="h-4 w-4" aria-hidden />
              Export CSV
            </button>
            <Link
              to="/issues/new"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" aria-hidden />
              New issue
            </Link>
          </>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Open" value={stats?.open ?? 0} loading={statsQuery.isLoading} tone="sky" />
        <StatCard label="In progress" value={stats?.inProgress ?? 0} loading={statsQuery.isLoading} tone="amber" />
        <StatCard label="Resolved" value={stats?.resolved ?? 0} loading={statsQuery.isLoading} tone="emerald" />
        <StatCard label="Closed" value={stats?.closed ?? 0} loading={statsQuery.isLoading} tone="slate" />
      </section>

      <section className="rounded-2xl bg-white p-4 ring-1 ring-slate-200 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500" htmlFor="search">
              Search title
            </label>
            <div className="relative mt-1">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden />
              <input
                id="search"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none ring-indigo-200 focus:border-indigo-500 focus:ring-4"
                placeholder="Type to search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {search !== debouncedSearch ? (
              <p className="mt-2 text-xs text-slate-500">Waiting for you to pause typing before querying…</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Filter className="h-4 w-4 text-slate-400" aria-hidden />
            <span>Filters apply instantly; search is debounced.</span>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <select
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value as IssueStatus | '')}
          >
            <option value="">Any status</option>
            <option value="open">Open</option>
            <option value="in_progress">In progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={priority}
            onChange={(e) => setPriority(e.target.value as IssuePriority | '')}
          >
            <option value="">Any priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
          <select
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={severity}
            onChange={(e) => setSeverity(e.target.value as IssueSeverity | '')}
          >
            <option value="">Any severity</option>
            <option value="trivial">Trivial</option>
            <option value="minor">Minor</option>
            <option value="major">Major</option>
            <option value="critical">Critical</option>
          </select>
          <select
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortValue)}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <IssueListBody
        key={filterKey}
        debouncedSearch={debouncedSearch}
        status={status}
        priority={priority}
        severity={severity}
        sort={sort}
        pageSize={pageSize}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  loading,
  tone,
}: {
  label: string;
  value: number;
  loading: boolean;
  tone: 'sky' | 'amber' | 'emerald' | 'slate';
}) {
  const toneClass =
    tone === 'sky'
      ? 'from-sky-50 to-white ring-sky-100'
      : tone === 'amber'
        ? 'from-amber-50 to-white ring-amber-100'
        : tone === 'emerald'
          ? 'from-emerald-50 to-white ring-emerald-100'
          : 'from-slate-50 to-white ring-slate-200';
  return (
    <div className={`rounded-2xl bg-gradient-to-br p-4 ring-1 ${toneClass}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{loading ? '—' : value}</p>
    </div>
  );
}
