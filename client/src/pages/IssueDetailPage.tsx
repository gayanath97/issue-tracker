import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, CircleSlash, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PriorityBadge, SeverityBadge, StatusBadge } from '../components/Badge';
import { deleteIssue, fetchIssue, updateIssue } from '../lib/api';

type ConfirmKind = 'resolved' | 'closed' | 'delete';

export function IssueDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);

  const issueQuery = useQuery({
    queryKey: ['issue', id],
    queryFn: () => fetchIssue(id!),
    enabled: Boolean(id),
  });

  const statusMutation = useMutation({
    mutationFn: (status: 'resolved' | 'closed') => updateIssue(id!, { status }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['issue', id] });
      await queryClient.invalidateQueries({ queryKey: ['issues'] });
      await queryClient.invalidateQueries({ queryKey: ['issue-stats'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteIssue(id!),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['issues'] });
      await queryClient.invalidateQueries({ queryKey: ['issue-stats'] });
      navigate('/issues');
    },
  });

  if (!id) {
    return null;
  }

  if (issueQuery.isLoading) {
    return <p className="text-sm text-slate-600">Loading issue…</p>;
  }

  if (issueQuery.isError || !issueQuery.data) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
        Issue not found.{' '}
        <Link className="font-semibold underline" to="/issues">
          Back to list
        </Link>
      </div>
    );
  }

  const issue = issueQuery.data;
  const busy = statusMutation.isPending || deleteMutation.isPending;

  return (
    <div className="space-y-8">
      <PageHeader
        title={issue.title}
        subtitle={`Updated ${new Date(issue.updatedAt).toLocaleString()}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/issues/${issue.id}/edit`}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Pencil className="h-4 w-4" aria-hidden />
              Edit
            </Link>
            {issue.status !== 'resolved' ? (
              <button
                type="button"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-emerald-900 ring-1 ring-emerald-200 hover:bg-emerald-50 disabled:opacity-50"
                onClick={() => setConfirm('resolved')}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Mark resolved
              </button>
            ) : null}
            {issue.status !== 'closed' ? (
              <button
                type="button"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 disabled:opacity-50"
                onClick={() => setConfirm('closed')}
              >
                <CircleSlash className="h-4 w-4" aria-hidden />
                Mark closed
              </button>
            ) : null}
            <button
              type="button"
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-900 ring-1 ring-rose-200 hover:bg-rose-50 disabled:opacity-50"
              onClick={() => setConfirm('delete')}
            >
              <Trash2 className="h-4 w-4" aria-hidden />
              Delete
            </button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Description</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {issue.description?.trim() ? issue.description : 'No description provided.'}
          </p>
        </div>
        <aside className="space-y-4 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">Details</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-600">Status</dt>
              <dd>
                <StatusBadge status={issue.status} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-600">Priority</dt>
              <dd>
                <PriorityBadge priority={issue.priority} />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-600">Severity</dt>
              <dd>
                <SeverityBadge severity={issue.severity} />
              </dd>
            </div>
            <div className="border-t border-slate-100 pt-3">
              <dt className="text-slate-600">Created</dt>
              <dd className="mt-1 font-medium text-slate-900">{new Date(issue.createdAt).toLocaleString()}</dd>
            </div>
          </dl>
        </aside>
      </div>

      <ConfirmDialog
        open={confirm === 'resolved'}
        title="Mark issue as resolved?"
        description="Resolved issues are considered complete. You can still reopen by editing the status later."
        confirmLabel="Mark resolved"
        onConfirm={() => statusMutation.mutate('resolved')}
        onClose={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'closed'}
        title="Close this issue?"
        description="Closed issues are archived from an active workflow perspective. You can still update details later if needed."
        confirmLabel="Close issue"
        onClose={() => setConfirm(null)}
        onConfirm={() => statusMutation.mutate('closed')}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        title="Delete this issue?"
        description="This permanently removes the issue from your tracker."
        confirmLabel="Delete"
        tone="danger"
        onClose={() => setConfirm(null)}
        onConfirm={() => deleteMutation.mutate()}
      />
    </div>
  );
}
