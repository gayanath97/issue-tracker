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
      return <p className="text-sm text-slate-600">Loading issue…</p>;
    }
    if (issueQuery.isError || !issueQuery.data) {
      return (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          Unable to load this issue.{' '}
          <Link className="font-semibold underline" to="/issues">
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
            <Link
              to={`/issues/${issue.id}`}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
            >
              Cancel
            </Link>
          }
        />
        <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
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
          <Link
            to="/issues"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            Cancel
          </Link>
        }
      />
      <div className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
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
