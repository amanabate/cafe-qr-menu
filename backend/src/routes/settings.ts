import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAdmin } from '../middleware/auth';

const router = Router();

const SettingsSchema = z.object({
  cafeName: z.string().min(1).optional(),
  tagline: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.string().optional(),
  currency: z.string().optional(),
  taxRate: z.number().min(0).optional(),
  serviceCharge: z.number().min(0).optional(),
  autoPrint: z.boolean().optional(),
  soundAlerts: z.boolean().optional(),
  defaultLanguage: z.string().optional(),
});

// GET /api/settings
router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    let settings = await prisma.cafeSettings.findUnique({
      where: { id: 'default' },
    });
    if (!settings) {
      settings = await prisma.cafeSettings.create({
        data: { id: 'default' },
      });
    }
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings (admin only)
router.put('/', requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = SettingsSchema.parse(req.body);
    const settings = await prisma.cafeSettings.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

export default router;
