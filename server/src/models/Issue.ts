import mongoose from 'mongoose';

export const ISSUE_STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const;
export type IssueStatus = (typeof ISSUE_STATUSES)[number];

export const ISSUE_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export type IssuePriority = (typeof ISSUE_PRIORITIES)[number];

export const ISSUE_SEVERITIES = ['trivial', 'minor', 'major', 'critical'] as const;
export type IssueSeverity = (typeof ISSUE_SEVERITIES)[number];

const issueSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: ISSUE_STATUSES,
      default: 'open',
    },
    priority: {
      type: String,
      enum: ISSUE_PRIORITIES,
      default: 'medium',
    },
    severity: {
      type: String,
      enum: ISSUE_SEVERITIES,
      default: 'minor',
    },
  },
  { timestamps: true },
);

issueSchema.index({ userId: 1, updatedAt: -1 });

export type IssueDoc = mongoose.InferSchemaType<typeof issueSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Issue = mongoose.model('Issue', issueSchema);
