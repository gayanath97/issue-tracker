import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '../components/PageHeader';
import { IssueForm } from '../components/IssueForm';
import type { IssueFormValues } from '../types/issueForm';
import { issueToFormValues } from '../lib/issueForm';
import { createIssue, fetchIssue, updateIssue } from '../lib/api';

const emptyValues: IssueFormValues = {
  title: '',
  description: '',
  status: 'open',
  priority: 'medium',
  severity: 'minor',
};

type Props = { mode: 'create' | 'edit' };

export function IssueEditorPage({ mode }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const issueQuery = useQuery({
    queryKey: ['issue', id],
    queryFn: () => fetchIssue(id!),
    enabled: mode === 'edit' && Boolean(id),
  });

  if (mode === 'edit' && id) {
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
          Unable to load this issue.{' '}
          <Link className="font-semibold text-rose-950 underline decoration-rose-900/30 underline-offset-2" to="/issues">
            Back to list
          </Link>
        </div>
      );
    }
    const issue = issueQuery.data;
    return (
      <div className="space-y-8">
        <PageHeader
          title="Edit issue"
          subtitle={issue.title}
          actions={
            <Link to={`/issues/${issue.id}`} className="btn-secondary">
              Cancel
            </Link>
          }
        />
        <div className="surface-card">
          <IssueForm
            key={issue.id}
            initial={issueToFormValues(issue)}
            submitLabel="Save changes"
            onSubmit={async (values) => {
              await updateIssue(issue.id, values);
              await queryClient.invalidateQueries({ queryKey: ['issues'] });
              await queryClient.invalidateQueries({ queryKey: ['issue-stats'] });
              await queryClient.invalidateQueries({ queryKey: ['issue', issue.id] });
              navigate(`/issues/${issue.id}`);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="New issue"
        subtitle="Capture the basics. You can refine details later."
        actions={
          <Link to="/issues" className="btn-secondary">
            Cancel
          </Link>
        }
      />
      <div className="surface-card">
        <IssueForm
          initial={emptyValues}
          submitLabel="Create issue"
          onSubmit={async (values) => {
            const created = await createIssue(values);
            await queryClient.invalidateQueries({ queryKey: ['issues'] });
            await queryClient.invalidateQueries({ queryKey: ['issue-stats'] });
            navigate(`/issues/${created.id}`);
          }}
        />
      </div>
    </div>
  );
}
