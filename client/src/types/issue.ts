export type IssueStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';
export type IssueSeverity = 'trivial' | 'minor' | 'major' | 'critical';

export type Issue = {
  id: string;
  title: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  severity: IssueSeverity;
  createdAt: string;
  updatedAt: string;
};

export type IssueStats = {
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
};

export type IssueListResponse = {
  items: Issue[];
  total: number;
  page: number;
  pageSize: number;
};

export type User = {
  id: string;
  email: string;
  createdAt: string;
};
