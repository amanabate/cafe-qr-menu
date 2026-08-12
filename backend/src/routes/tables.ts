import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const TableSchema = z.object({
  name: z.string().min(1).max(80),
  location: z.string().min(1).max(100),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
  qrCodeUrl: z.string().optional(),
});

const UpdateTableSchema = TableSchema.partial();

// GET /api/tables
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const tables = await prisma.table.findMany({
      orderBy: { name: 'asc' },
    });
    res.json(tables);
  } catch (err) {
    next(err);
  }
});

// GET /api/tables/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const table = await prisma.table.findUnique({
      where: { id: req.params.id as string },
    });
    if (!table) {
      res.status(404).json({ error: 'Table not found' });
      return;
    }
    res.json(table);
  } catch (err) {
    next(err);
  }
});

// POST /api/tables (admin only)
router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = TableSchema.parse(req.body);
    const table = await prisma.table.create({ data });
    res.status(201).json(table);
  } catch (err) {
    next(err);
  }
});

// PUT /api/tables/:id (admin only)
router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateTableSchema.parse(req.body);
    const table = await prisma.table.update({
      where: { id: req.params.id as string },
      data,
    });
    res.json(table);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tables/:id (admin only)
router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.table.delete({ where: { id: req.params.id as string } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
