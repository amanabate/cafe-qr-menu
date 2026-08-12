import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const CreateCallSchema = z.object({
  tableNumber: z.string().min(1).max(50),
});

// GET /api/waiter-calls  (staff/admin)
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query as { status?: 'PENDING' | 'SERVED' };

    const calls = await prisma.waiterCall.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
    });
    res.json(calls);
  } catch (err) {
    next(err);
  }
});

// POST /api/waiter-calls  — customer calls a waiter (public, rate-limited by table)
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tableNumber } = CreateCallSchema.parse(req.body);

    // Prevent duplicate pending calls for the same table
    const existing = await prisma.waiterCall.findFirst({
      where: { tableNumber, status: 'PENDING' },
    });

    if (existing) {
      const err: AppError = new Error(
        `A waiter has already been notified for ${tableNumber} and is on their way.`,
      );
      err.statusCode = 409;
      return next(err);
    }

    const call = await prisma.waiterCall.create({ data: { tableNumber } });
    res.status(201).json(call);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/waiter-calls/:id/served  (staff/admin)
router.patch('/:id/served', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const call = await prisma.waiterCall.update({
      where: { id: req.params.id as string },
      data: { status: 'SERVED' },
    });
    res.json(call);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/waiter-calls/:id  (admin only)
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      const err: AppError = new Error('Admin access required');
      err.statusCode = 403;
      return next(err);
    }
    await prisma.waiterCall.delete({ where: { id: req.params.id as string } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
