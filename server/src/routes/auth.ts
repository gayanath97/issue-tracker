import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { config } from '../config.js';
import { HttpError } from '../middleware/errorHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { validatePasswordStrength } from '../lib/password.js';

const router = Router();

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = credentialsSchema.parse(req.body);
    const pwdError = validatePasswordStrength(password);
    if (pwdError) {
      throw new HttpError(400, pwdError);
    }
    const existing = await User.findOne({ email });
    if (existing) {
      throw new HttpError(409, 'Email already registered');
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash });
    const token = jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });
    return res.status(201).json({
      token,
      user: { id: user.id, email: user.email, createdAt: user.createdAt },
    });
  } catch (e) {
    return next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = credentialsSchema.parse(req.body);
    const user = await User.findOne({ email });
    if (!user) {
      throw new HttpError(401, 'Invalid email or password');
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, 'Invalid email or password');
    }
    const token = jwt.sign({ sub: user.id }, config.jwtSecret, { expiresIn: '7d' });
    return res.json({
      token,
      user: { id: user.id, email: user.email, createdAt: user.createdAt },
    });
  } catch (e) {
    return next(e);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).lean();
    if (!user) {
      throw new HttpError(404, 'User not found');
    }
    return res.json({
      user: { id: user._id.toString(), email: user.email, createdAt: user.createdAt },
    });
  } catch (e) {
    return next(e);
  }
});

export const authRouter = router;
