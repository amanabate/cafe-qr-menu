import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const CategorySchema = z.object({
  name: z.string().min(1).max(80),
  icon: z.string().min(1).max(10).default('☕'),
  description: z.string().max(300).optional(),
  status: z.enum(['VISIBLE', 'HIDDEN']).default('VISIBLE'),
  sortOrder: z.number().int().default(0),
});

const UpdateCategorySchema = CategorySchema.partial();

// GET /api/categories
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
      include: { _count: { select: { menuItems: true } } },
    });
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

// GET /api/categories/:id
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id as string },
      include: { _count: { select: { menuItems: true } } },
    });
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }
    res.json(category);
  } catch (err) {
    next(err);
  }
});

// POST /api/categories  (admin only)
router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = CategorySchema.parse(req.body);
    const category = await prisma.category.create({ data });
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
});

// PUT /api/categories/:id  (admin only)
router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateCategorySchema.parse(req.body);
    const category = await prisma.category.update({
      where: { id: req.params.id as string },
      data,
    });
    res.json(category);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/categories/:id  (admin only)
router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.category.delete({ where: { id: req.params.id as string } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
