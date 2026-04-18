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
    return (
      <div className="surface-panel flex items-center gap-3 p-6 text-sm text-slate-500">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" aria-hidden />
        Loading issue…
      </div>
    );
  }

  if (issueQuery.isError || !issueQuery.data) {
    return (
      <div className="surface-panel border-rose-200/80 bg-rose-50/90 p-5 text-sm text-rose-900">
        Issue not found.{' '}
        <Link className="font-semibold text-rose-950 underline decoration-rose-900/30 underline-offset-2" to="/issues">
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
            <Link to={`/issues/${issue.id}/edit`} className="btn-primary">
              <Pencil className="h-4 w-4" aria-hidden />
              Edit
            </Link>
            {issue.status !== 'resolved' ? (
              <button type="button" disabled={busy} className="btn-success" onClick={() => setConfirm('resolved')}>
                <CheckCircle2 className="h-4 w-4" aria-hidden />
                Mark resolved
              </button>
            ) : null}
            {issue.status !== 'closed' ? (
              <button type="button" disabled={busy} className="btn-secondary" onClick={() => setConfirm('closed')}>
                <CircleSlash className="h-4 w-4" aria-hidden />
                Mark closed
              </button>
            ) : null}
            <button type="button" disabled={busy} className="btn-danger" onClick={() => setConfirm('delete')}>
              <Trash2 className="h-4 w-4" aria-hidden />
              Delete
            </button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="surface-card space-y-4 lg:col-span-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Description</h2>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {issue.description?.trim() ? issue.description : 'No description provided.'}
          </p>
        </div>
        <aside className="surface-card space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Details</h2>
          <dl className="space-y-4 text-sm">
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
            <div className="border-t border-slate-100/80 pt-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">Created</dt>
              <dd className="mt-1 font-medium text-slate-800">{new Date(issue.createdAt).toLocaleString()}</dd>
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
