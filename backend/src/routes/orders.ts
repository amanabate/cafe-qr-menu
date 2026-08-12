import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';

const router = Router();

const OrderItemSchema = z.object({
  menuItemId: z.string().min(1),
  quantity: z.number().int().positive(),
  notes: z.string().max(300).optional(),
});

const PlaceOrderSchema = z.object({
  tableNumber: z.string().min(1).max(50),
  items: z.array(OrderItemSchema).min(1),
});

const UpdateStatusSchema = z.object({
  status: z.enum(['PENDING', 'PREPARING', 'READY', 'DELIVERED', 'CANCELLED']),
});

// GET /api/orders  (staff/admin)
router.get('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tableNumber, status } = req.query as Record<string, string | undefined>;

    const orders = await prisma.order.findMany({
      where: {
        ...(tableNumber ? { tableNumber } : {}),
        ...(status ? { status: status as any } : {}),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            menuItem: { select: { name: true, price: true, image: true } },
          },
        },
      },
    });
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id  (staff/admin)
router.get('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id as string },
      include: {
        items: {
          include: {
            menuItem: { select: { name: true, price: true, image: true } },
          },
        },
      },
    });
    if (!order) {
      res.status(404).json({ error: 'Order not found' });
      return;
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// POST /api/orders  — customer places an order (public)
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { tableNumber, items } = PlaceOrderSchema.parse(req.body);

    // Fetch prices from DB — never trust client-side prices
    const menuItemIds = items.map((i) => i.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: menuItemIds }, status: 'AVAILABLE' },
      select: { id: true, price: true },
    });

    if (menuItems.length !== menuItemIds.length) {
      const err: AppError = new Error(
        'One or more menu items are unavailable or do not exist.',
      );
      err.statusCode = 422;
      return next(err);
    }

    const priceMap = new Map(menuItems.map((m) => [m.id, m.price]));
    let total = 0;

    const orderItemsData = items.map((item) => {
      const unitPrice = priceMap.get(item.menuItemId)!;
      total += unitPrice * item.quantity;
      return {
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice,
        notes: item.notes,
      };
    });

    const order = await prisma.order.create({
      data: {
        tableNumber,
        total,
        items: { create: orderItemsData },
      },
      include: {
        items: {
          include: {
            menuItem: { select: { name: true, price: true, image: true } },
          },
        },
      },
    });

    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status  (staff/admin)
router.patch(
  '/:id/status',
  requireAuth,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { status } = UpdateStatusSchema.parse(req.body);
      const order = await prisma.order.update({
        where: { id: req.params.id as string },
        data: { status },
        include: {
          items: {
            include: {
              menuItem: { select: { name: true, price: true, image: true } },
            },
          },
        },
      });
      res.json(order);
    } catch (err) {
      next(err);
    }
  },
);

// DELETE /api/orders/:id  (admin only)
router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      const err: AppError = new Error('Admin access required');
      err.statusCode = 403;
      return next(err);
    }
    await prisma.order.delete({ where: { id: req.params.id as string } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

export default router;
