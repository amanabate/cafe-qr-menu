import { Router, Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';

const router = Router();

// GET /api/analytics/summary  (staff/admin)
// Returns counts useful for the admin dashboard cards.
router.get('/summary', requireAuth, async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      totalMenuItems,
      activeCategories,
      pendingWaiterCalls,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.menuItem.count({ where: { status: 'AVAILABLE' } }),
      prisma.category.count({ where: { status: 'VISIBLE' } }),
      prisma.waiterCall.count({ where: { status: 'PENDING' } }),
    ]);

    res.json({
      totalOrders,
      pendingOrders,
      totalMenuItems,
      activeCategories,
      pendingWaiterCalls,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/orders-by-day?days=7  (staff/admin)
router.get('/orders-by-day', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const days = Math.min(parseInt((req.query.days as string) ?? '30', 10), 365);
    const since = new Date();
    since.setDate(since.getDate() - days);

    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true, total: true },
      orderBy: { createdAt: 'asc' },
    });

    // Group by date string YYYY-MM-DD
    const byDay: Record<string, { date: string; count: number; revenue: number }> = {};
    for (const order of orders) {
      const date = order.createdAt.toISOString().slice(0, 10);
      if (!byDay[date]) byDay[date] = { date, count: 0, revenue: 0 };
      byDay[date].count += 1;
      byDay[date].revenue += order.total;
    }

    res.json(Object.values(byDay));
  } catch (err) {
    next(err);
  }
});

// GET /api/analytics/top-items?limit=5  (staff/admin)
router.get('/top-items', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const limit = Math.min(parseInt((req.query.limit as string) ?? '5', 10), 20);

    const topItems = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });

    const ids = topItems.map((t) => t.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: ids } },
      select: { id: true, name: true, image: true, price: true },
    });

    const nameMap = new Map(menuItems.map((m) => [m.id, m]));
    const result = topItems.map((t) => ({
      menuItem: nameMap.get(t.menuItemId),
      totalQuantity: t._sum.quantity ?? 0,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
