import type { IssuePriority, IssueSeverity, IssueStatus } from './issue';

export type IssueFormValues = {
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  severity: IssueSeverity;
};
