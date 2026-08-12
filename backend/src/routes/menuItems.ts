import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const MenuItemSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(1).max(120),
  name_en: z.string().max(120).optional(),
  name_om: z.string().max(120).optional(),
  name_am: z.string().max(120).optional(),
  description: z.string().min(1).max(600),
  description_en: z.string().max(600).optional(),
  description_om: z.string().max(600).optional(),
  description_am: z.string().max(600).optional(),
  price: z.number().positive(),
  currency: z.string().default('ETB'),
  image: z.string().url(),
  status: z.enum(['AVAILABLE', 'HIDDEN']).default('AVAILABLE'),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  subType: z.string().max(60).optional(),
  calories: z.string().max(40).optional(),
  prepTime: z.string().max(40).optional(),
  isVegetarian: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  containsNuts: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
});

const UpdateMenuItemSchema = MenuItemSchema.partial();

// GET /api/menu-items  — public
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { categoryId, status } = req.query as Record<string, string | undefined>;

    const items = await prisma.menuItem.findMany({
      where: {
        ...(categoryId ? { categoryId } : {}),
        ...(status ? { status: status as 'AVAILABLE' | 'HIDDEN' } : {}),
      },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      include: {
        category: { select: { id: true, name: true, icon: true } },
      },
    });

    res.json(items);
  } catch (err) {
    next(err);
  }
});

// GET /api/menu-items/:id  — public
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const item = await prisma.menuItem.findUnique({
      where: { id: req.params.id as string },
      include: { category: { select: { id: true, name: true, icon: true } } },
    });
    if (!item) {
      res.status(404).json({ error: 'Menu item not found' });
      return;
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/menu-items  (admin only)
router.post('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = MenuItemSchema.parse(req.body);
    const item = await prisma.menuItem.create({
      data,
      include: { category: { select: { id: true, name: true, icon: true } } },
    });
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

// PUT /api/menu-items/:id  (admin only)
router.put('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateMenuItemSchema.parse(req.body);
    const item = await prisma.menuItem.update({
      where: { id: req.params.id as string },
      data,
      include: { category: { select: { id: true, name: true, icon: true } } },
    });
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/menu-items/:id  (admin only)
router.delete('/:id', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.menuItem.delete({ where: { id: req.params.id as string } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
