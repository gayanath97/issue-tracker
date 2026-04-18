import type { Issue } from '../types/issue';
import type { IssueFormValues } from '../types/issueForm';

export function issueToFormValues(issue: Issue): IssueFormValues {
  return {
    title: issue.title,
    description: issue.description,
    status: issue.status,
    priority: issue.priority,
    severity: issue.severity,
  };
}
