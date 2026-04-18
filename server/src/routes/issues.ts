import { Router } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import {
  ISSUE_PRIORITIES,
  ISSUE_SEVERITIES,
  ISSUE_STATUSES,
  Issue,
  type IssueDoc,
} from '../models/Issue.js';
import { HttpError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { escapeRegex, toObjectId } from '../lib/mongo.js';

const router = Router();

router.use(requireAuth);

const emptyToUndef = (v: unknown) => (v === '' || v === undefined ? undefined : v);

const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  pageSize: z.coerce.number().int().min(1).max(100).catch(20),
  q: z.preprocess(emptyToUndef, z.string().trim().min(1).max(200).optional()),
  status: z.preprocess(emptyToUndef, z.enum(ISSUE_STATUSES).optional()),
  priority: z.preprocess(emptyToUndef, z.enum(ISSUE_PRIORITIES).optional()),
  severity: z.preprocess(emptyToUndef, z.enum(ISSUE_SEVERITIES).optional()),
  sort: z.preprocess(
    emptyToUndef,
    z.enum(['updatedAt_desc', 'updatedAt_asc', 'createdAt_desc', 'createdAt_asc']).default('updatedAt_desc'),
  ),
});

const exportQuerySchema = listQuerySchema.omit({ page: true, pageSize: true }).extend({
  format: z.enum(['json', 'csv']),
});

const createBodySchema = z.object({
  title: z.string().trim().min(1).max(200),
  description: z.string().max(10000).optional().default(''),
  status: z.enum(ISSUE_STATUSES).optional(),
  priority: z.enum(ISSUE_PRIORITIES).optional(),
  severity: z.enum(ISSUE_SEVERITIES).optional(),
});

const patchBodySchema = createBodySchema.partial().extend({
  title: z.string().trim().min(1).max(200).optional(),
});

type ListQuery = z.infer<typeof listQuerySchema>;
type IssueFilterQuery = Pick<ListQuery, 'q' | 'status' | 'priority' | 'severity' | 'sort'>;

function sortSpec(sort: IssueFilterQuery['sort']): Record<string, 1 | -1> {
  switch (sort) {
    case 'updatedAt_asc':
      return { updatedAt: 1 };
    case 'createdAt_desc':
      return { createdAt: -1 };
    case 'createdAt_asc':
      return { createdAt: 1 };
    default:
      return { updatedAt: -1 };
  }
}

function buildFilter(userId: string, q: IssueFilterQuery): Record<string, unknown> {
  const filter: Record<string, unknown> = { userId: new mongoose.Types.ObjectId(userId) };
  if (q.status) filter.status = q.status;
  if (q.priority) filter.priority = q.priority;
  if (q.severity) filter.severity = q.severity;
  if (q.q) {
    filter.title = { $regex: escapeRegex(q.q), $options: 'i' };
  }
  return filter;
}

function serializeIssue(doc: IssueDoc) {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    status: doc.status,
    priority: doc.priority,
    severity: doc.severity,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

function csvEscape(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

router.get('/stats', async (req, res, next) => {
  try {
    const userId = req.userId!;
    const uid = new mongoose.Types.ObjectId(userId);
    const rows = await Issue.aggregate<{ _id: string; count: number }>([
      { $match: { userId: uid } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const base = { open: 0, inProgress: 0, resolved: 0, closed: 0 };
    for (const row of rows) {
      if (row._id === 'open') base.open = row.count;
      if (row._id === 'in_progress') base.inProgress = row.count;
      if (row._id === 'resolved') base.resolved = row.count;
      if (row._id === 'closed') base.closed = row.count;
    }
    return res.json(base);
  } catch (e) {
    return next(e);
  }
});

router.get('/export', async (req, res, next) => {
  try {
    const q = exportQuerySchema.parse(req.query);
    const { format, ...filterQuery } = q;
    const filter = buildFilter(req.userId!, filterQuery);
    const sort = sortSpec(filterQuery.sort);
    const EXPORT_CAP = 2000;
    const docs = await Issue.find(filter).sort(sort).limit(EXPORT_CAP).lean();
    const items = docs.map((d) => ({
      id: d._id.toString(),
      title: d.title,
      description: d.description,
      status: d.status,
      priority: d.priority,
      severity: d.severity,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));
    if (format === 'json') {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', 'attachment; filename="issues.json"');
      return res.send(JSON.stringify(items, null, 2));
    }
    const header = ['id', 'title', 'description', 'status', 'priority', 'severity', 'createdAt', 'updatedAt'];
    const lines = [
      header.join(','),
      ...items.map((row) =>
        [
          csvEscape(row.id),
          csvEscape(row.title),
          csvEscape(row.description ?? ''),
          csvEscape(row.status),
          csvEscape(row.priority),
          csvEscape(row.severity),
          csvEscape(row.createdAt?.toISOString?.() ?? String(row.createdAt)),
          csvEscape(row.updatedAt?.toISOString?.() ?? String(row.updatedAt)),
        ].join(','),
      ),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="issues.csv"');
    return res.send(lines.join('\n'));
  } catch (e) {
    return next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const q = listQuerySchema.parse(req.query);
    const filter = buildFilter(req.userId!, q);
    const skip = (q.page - 1) * q.pageSize;
    const [total, docs] = await Promise.all([
      Issue.countDocuments(filter),
      Issue.find(filter).sort(sortSpec(q.sort)).skip(skip).limit(q.pageSize).exec(),
    ]);
    return res.json({
      items: docs.map((d) => serializeIssue(d)),
      total,
      page: q.page,
      pageSize: q.pageSize,
    });
  } catch (e) {
    return next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      throw new HttpError(400, 'Invalid issue id');
    }
    const issue = await Issue.findOne({ _id: id, userId: req.userId });
    if (!issue) {
      throw new HttpError(404, 'Issue not found');
    }
    return res.json(serializeIssue(issue));
  } catch (e) {
    return next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const body = createBodySchema.parse(req.body);
    const issue = await Issue.create({
      userId: req.userId,
      title: body.title,
      description: body.description ?? '',
      status: body.status,
      priority: body.priority,
      severity: body.severity,
    });
    return res.status(201).json(serializeIssue(issue));
  } catch (e) {
    return next(e);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      throw new HttpError(400, 'Invalid issue id');
    }
    const body = patchBodySchema.parse(req.body);
    const $set: Record<string, unknown> = {};
    if (body.title !== undefined) $set.title = body.title;
    if (body.description !== undefined) $set.description = body.description;
    if (body.status !== undefined) $set.status = body.status;
    if (body.priority !== undefined) $set.priority = body.priority;
    if (body.severity !== undefined) $set.severity = body.severity;
    if (Object.keys($set).length === 0) {
      throw new HttpError(400, 'No fields to update');
    }
    const issue = await Issue.findOneAndUpdate(
      { _id: id, userId: req.userId },
      { $set },
      { new: true, runValidators: true },
    );
    if (!issue) {
      throw new HttpError(404, 'Issue not found');
    }
    return res.json(serializeIssue(issue));
  } catch (e) {
    return next(e);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      throw new HttpError(400, 'Invalid issue id');
    }
    const result = await Issue.deleteOne({ _id: id, userId: req.userId });
    if (result.deletedCount === 0) {
      throw new HttpError(404, 'Issue not found');
    }
    return res.status(204).send();
  } catch (e) {
    return next(e);
  }
});

export const issuesRouter = router;
