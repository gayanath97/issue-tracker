import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { HttpError } from './errorHandler.js';

export type AuthPayload = { sub: string };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Missing token' });
  }
  try {
    const payload = jwt.verify(token, config.jwtSecret) as AuthPayload;
    if (!payload.sub) {
      return next(new HttpError(401, 'Invalid token payload'));
    }
    req.userId = payload.sub;
    return next();
  } catch (e) {
    return next(e);
  }
}

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}
