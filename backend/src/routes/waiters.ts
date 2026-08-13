import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const router = Router();

const WaiterSchema = z.object({
  name: z.string().min(1).max(100),
  phone: z.string().optional().nullable(),
  code: z.string().min(1).max(50),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  dailyCredit: z.number().nonnegative().default(0),
});

const UpdateWaiterSchema = WaiterSchema.partial();

const CreditUpdateSchema = z.object({
  amount: z.number().nonnegative(),
  note: z.string().optional(),
});

// GET /api/waiters
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.query as { status?: 'ACTIVE' | 'INACTIVE' };
    const waiters = await prisma.waiter.findMany({
      where: status ? { status } : {},
      orderBy: { name: 'asc' },
      include: {
        tokenTransactions: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        settlements: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });
    res.json(waiters);
  } catch (err) {
    next(err);
  }
});

// GET /api/waiters/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const waiter = await prisma.waiter.findUnique({
      where: { id: req.params.id as string },
      include: {
        tokenTransactions: {
          orderBy: { createdAt: 'desc' },
        },
        creditLogs: {
          orderBy: { createdAt: 'desc' },
        },
        settlements: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!waiter) {
      res.status(404).json({ error: 'Waiter not found' });
      return;
    }
    res.json(waiter);
  } catch (err) {
    next(err);
  }
});

// POST /api/waiters
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = WaiterSchema.parse(req.body);
    const existingCode = await prisma.waiter.findUnique({
      where: { code: data.code },
    });
    if (existingCode) {
      res.status(400).json({ error: 'Waiter code already exists' });
      return;
    }

    const waiter = await prisma.waiter.create({
      data: {
        ...data,
        currentCredit: data.dailyCredit,
      },
    });
    res.status(201).json(waiter);
  } catch (err) {
    next(err);
  }
});

// PUT /api/waiters/:id
router.put('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateWaiterSchema.parse(req.body);
    const waiter = await prisma.waiter.update({
      where: { id: req.params.id as string },
      data,
    });
    res.json(waiter);
  } catch (err) {
    next(err);
  }
});

// POST /api/waiters/:id/credit — Cashier records starting / updated daily credit
router.post('/:id/credit', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { amount, note } = CreditUpdateSchema.parse(req.body);
    const waiterId = req.params.id as string;

    const currentWaiter = await prisma.waiter.findUnique({ where: { id: waiterId } });
    if (!currentWaiter) {
      res.status(404).json({ error: 'Waiter not found' });
      return;
    }

    const updatedWaiter = await prisma.waiter.update({
      where: { id: waiterId },
      data: {
        dailyCredit: amount,
        currentCredit: amount,
        creditLogs: {
          create: {
            amount,
            note: note || 'Starting daily credit updated',
          },
        },
      },
    });

    res.json(updatedWaiter);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/waiters/:id
router.delete('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.waiter.delete({
      where: { id: req.params.id as string },
    });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
