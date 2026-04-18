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
      {issuesQuery.isLoading ? (
        <div className="surface-panel flex items-center gap-3 p-6 text-sm text-slate-500">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" aria-hidden />
          Loading issues…
        </div>
      ) : null}
      {issuesQuery.isError ? (
        <div className="surface-panel border-rose-200/80 bg-rose-50/90 px-4 py-3 text-sm text-rose-800">
          {(issuesQuery.error as Error).message}
        </div>
      ) : null}

      {issuesQuery.data && issuesQuery.data.items.length === 0 ? (
        <EmptyState
          title="No issues match your filters"
          description="Try clearing filters or creating a new issue to get started."
          action={
            <Link to="/issues/new" className="btn-primary">
              <Plus className="h-4 w-4" aria-hidden />
              New issue
            </Link>
          }
        />
      ) : null}

      {issuesQuery.data && issuesQuery.data.items.length > 0 ? (
        <div className="surface-panel overflow-hidden p-0">
          <table className="min-w-full divide-y divide-slate-100 text-sm">
            <thead className="bg-slate-50/90 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">Severity</th>
                <th className="px-5 py-3.5">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white/80">
              {issuesQuery.data.items.map((issue) => (
                <tr
                  key={issue.id}
                  tabIndex={0}
                  role="link"
                  aria-label={`View issue: ${issue.title}`}
                  className="cursor-pointer transition-colors hover:bg-indigo-50/50 focus-visible:bg-indigo-50/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-400"
                  onClick={() => navigate(`/issues/${issue.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/issues/${issue.id}`);
                    }
                  }}
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-slate-900">{issue.title}</span>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">{issue.description}</p>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={issue.status} />
                  </td>
                  <td className="px-5 py-4">
                    <PriorityBadge priority={issue.priority} />
                  </td>
                  <td className="px-5 py-4">
                    <SeverityBadge severity={issue.severity} />
                  </td>
                  <td className="px-5 py-4 text-xs font-medium text-slate-500">{new Date(issue.updatedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-slate-100/90 bg-slate-50/40 px-5 py-4">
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
    <div className="space-y-10">
      <PageHeader
        title="Issues"
        subtitle="Search, filter, and triage work items with a fast, debounced query."
        actions={
          <>
            <button type="button" className="btn-secondary" onClick={() => downloadIssuesExport('json', exportParams)}>
              <Download className="h-4 w-4 opacity-70" aria-hidden />
              Export JSON
            </button>
            <button type="button" className="btn-secondary" onClick={() => downloadIssuesExport('csv', exportParams)}>
              <Download className="h-4 w-4 opacity-70" aria-hidden />
              Export CSV
            </button>
            <Link to="/issues/new" className="btn-primary">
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

      <section className="surface-panel p-5 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex-1">
            <label className="field-label" htmlFor="search">
              Search title
            </label>
            <div className="relative mt-2">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                id="search"
                className="control pl-10"
                placeholder="Type to search…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {search !== debouncedSearch ? (
              <p className="mt-2 text-xs text-slate-400">Waiting for you to pause typing before querying…</p>
            ) : null}
          </div>
          <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2 text-xs text-slate-500">
            <Filter className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden />
            <span>Filters instant · search debounced</span>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-4">
          <select
            className="control-select"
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
            className="control-select"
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
            className="control-select"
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
            className="control-select"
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
    <div
      className={`rounded-2xl border border-white/60 bg-gradient-to-br p-5 shadow-sm shadow-slate-900/5 ring-1 ${toneClass}`}
    >
      <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight text-slate-900">{loading ? '—' : value}</p>
    </div>
  );
}
