import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';

const router = Router();

const IssueTokenSchema = z.object({
  waiterId: z.string().min(1),
  menuItemId: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  paymentType: z.enum(['CASH', 'TRANSFER']).optional().default('CASH'),
  transferScreenshot: z.string().optional(),
  cashNotes: z.string().optional(),
});

const RecordPaymentSchema = z.object({
  waiterId: z.string().min(1),
  cashAmount: z.number().nonnegative().default(0),
  transferAmount: z.number().nonnegative().default(0),
  notes: z.string().optional(),
});

const SettleDaySchema = z.object({
  waiterId: z.string().min(1),
  cashCollected: z.number().nonnegative().default(0),
  transferCollected: z.number().nonnegative().default(0),
  notes: z.string().optional(),
});

// Helper for date ranges
function getDateRange(period: 'today' | 'week' | 'month' | 'year' = 'today') {
  const now = new Date();
  const start = new Date(now);

  if (period === 'today') {
    start.setHours(0, 0, 0, 0);
  } else if (period === 'week') {
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
  } else if (period === 'month') {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  } else if (period === 'year') {
    start.setMonth(0, 1);
    start.setHours(0, 0, 0, 0);
  }

  return { start, end: now };
}

// POST /api/cashier/issue-token — Record item sold & issue physical bottle lid/token
router.post('/issue-token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { waiterId, menuItemId, quantity, paymentType, transferScreenshot, cashNotes } = IssueTokenSchema.parse(req.body);

    const waiter = await prisma.waiter.findUnique({ where: { id: waiterId } });
    if (!waiter) {
      res.status(404).json({ error: 'Waiter not found' });
      return;
    }

    if (waiter.status !== 'ACTIVE') {
      res.status(400).json({ error: 'Waiter account is currently inactive' });
      return;
    }

    const menuItem = await prisma.menuItem.findUnique({ where: { id: menuItemId } });
    if (!menuItem) {
      res.status(404).json({ error: 'Menu item not found' });
      return;
    }

    const totalPrice = menuItem.price * quantity;

    if (waiter.currentCredit < totalPrice) {
      res.status(400).json({
        error: `Insufficient waiter credit! Required: ${totalPrice} ETB, Available: ${waiter.currentCredit} ETB`,
      });
      return;
    }

    // Deduct credit & create transaction token record
    const updatedCredit = waiter.currentCredit - totalPrice;

    const [tx, updatedWaiter] = await prisma.$transaction([
      prisma.waiterTokenTransaction.create({
        data: {
          waiterId,
          menuItemId,
          itemName: menuItem.name,
          quantity,
          unitPrice: menuItem.price,
          totalPrice,
          paymentType: paymentType || 'CASH',
          transferScreenshot,
          cashNotes,
          status: 'ISSUED',
        },
      }),
      prisma.waiter.update({
        where: { id: waiterId },
        data: { currentCredit: updatedCredit },
      }),
    ]);

    res.status(201).json({
      success: true,
      transaction: tx,
      waiter: updatedWaiter,
      tokenIssued: {
        itemName: menuItem.name,
        quantity,
        totalPrice,
        remainingCredit: updatedCredit,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/cashier/record-payment — Record payment from Waiter (Cash or Transfer)
router.post('/record-payment', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { waiterId, cashAmount, transferAmount, notes } = RecordPaymentSchema.parse(req.body);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const existingSettlement = await prisma.waiterSettlement.findFirst({
      where: {
        waiterId,
        createdAt: { gte: todayStart },
      },
    });

    const totalNewCollected = cashAmount + transferAmount;

    if (existingSettlement) {
      const updated = await prisma.waiterSettlement.update({
        where: { id: existingSettlement.id },
        data: {
          cashCollected: existingSettlement.cashCollected + cashAmount,
          transferCollected: existingSettlement.transferCollected + transferAmount,
          totalCollected: existingSettlement.totalCollected + totalNewCollected,
          discrepancy: (existingSettlement.totalCollected + totalNewCollected) - existingSettlement.expectedAmount,
          notes: notes ? `${existingSettlement.notes || ''}\n${notes}`.trim() : existingSettlement.notes,
        },
      });
      res.json(updated);
      return;
    }

    const waiter = await prisma.waiter.findUnique({ where: { id: waiterId } });
    if (!waiter) {
      res.status(404).json({ error: 'Waiter not found' });
      return;
    }

    // Get today's token totals
    const tokens = await prisma.waiterTokenTransaction.findMany({
      where: {
        waiterId,
        createdAt: { gte: todayStart },
      },
    });

    const totalItemsSold = tokens.reduce((sum, t) => sum + t.quantity, 0);
    const totalValue = tokens.reduce((sum, t) => sum + t.totalPrice, 0);

    const newSettlement = await prisma.waiterSettlement.create({
      data: {
        waiterId,
        startingCredit: waiter.dailyCredit,
        totalItemsSold,
        totalValue,
        cashCollected: cashAmount,
        transferCollected: transferAmount,
        totalCollected: totalNewCollected,
        expectedAmount: totalValue,
        discrepancy: totalNewCollected - totalValue,
        status: 'OPEN',
        notes,
      },
    });

    res.status(201).json(newSettlement);
  } catch (err) {
    next(err);
  }
});

// POST /api/cashier/settle-day — Finalize & Close daily settlement for Waiter
router.post('/settle-day', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { waiterId, cashCollected, transferCollected, notes } = SettleDaySchema.parse(req.body);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const waiter = await prisma.waiter.findUnique({ where: { id: waiterId } });
    if (!waiter) {
      res.status(404).json({ error: 'Waiter not found' });
      return;
    }

    const tokens = await prisma.waiterTokenTransaction.findMany({
      where: {
        waiterId,
        createdAt: { gte: todayStart },
      },
    });

    const totalItemsSold = tokens.reduce((sum, t) => sum + t.quantity, 0);
    const totalValue = tokens.reduce((sum, t) => sum + t.totalPrice, 0);
    const totalCollected = cashCollected + transferCollected;
    const discrepancy = totalCollected - totalValue;

    const existingSettlement = await prisma.waiterSettlement.findFirst({
      where: {
        waiterId,
        createdAt: { gte: todayStart },
      },
    });

    let settlement;
    if (existingSettlement) {
      settlement = await prisma.waiterSettlement.update({
        where: { id: existingSettlement.id },
        data: {
          startingCredit: waiter.dailyCredit,
          totalItemsSold,
          totalValue,
          cashCollected,
          transferCollected,
          totalCollected,
          expectedAmount: totalValue,
          discrepancy,
          status: 'SETTLED',
          notes: notes || existingSettlement.notes,
        },
      });
    } else {
      settlement = await prisma.waiterSettlement.create({
        data: {
          waiterId,
          startingCredit: waiter.dailyCredit,
          totalItemsSold,
          totalValue,
          cashCollected,
          transferCollected,
          totalCollected,
          expectedAmount: totalValue,
          discrepancy,
          status: 'SETTLED',
          notes,
        },
      });
    }

    res.json(settlement);
  } catch (err) {
    next(err);
  }
});

// GET /api/cashier/daily-audit — Comprehensive Daily Audit log for Cashier & Admin
router.get('/daily-audit', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const waiters = await prisma.waiter.findMany({
      orderBy: { name: 'asc' },
    });

    const auditData = await Promise.all(
      waiters.map(async (waiter) => {
        const tokens = await prisma.waiterTokenTransaction.findMany({
          where: {
            waiterId: waiter.id,
            createdAt: { gte: todayStart },
          },
        });

        const settlement = await prisma.waiterSettlement.findFirst({
          where: {
            waiterId: waiter.id,
            createdAt: { gte: todayStart },
          },
        });

        const totalItemsSold = tokens.reduce((sum, t) => sum + t.quantity, 0);
        const totalValue = tokens.reduce((sum, t) => sum + t.totalPrice, 0);
        const cashCollected = settlement ? settlement.cashCollected : 0;
        const transferCollected = settlement ? settlement.transferCollected : 0;
        const totalCollected = cashCollected + transferCollected;
        const expectedAmount = totalValue;
        const discrepancy = totalCollected - expectedAmount;
        const status = settlement ? settlement.status : 'OPEN';

        return {
          waiterId: waiter.id,
          waiterName: waiter.name,
          waiterCode: waiter.code,
          waiterStatus: waiter.status,
          startingCredit: waiter.dailyCredit,
          currentCredit: waiter.currentCredit,
          itemsTakenCount: totalItemsSold,
          totalValue,
          remainingCredit: waiter.currentCredit,
          cashCollected,
          transferCollected,
          totalCollected,
          expectedAmount,
          discrepancy,
          settlementStatus: status,
          tokensList: tokens,
        };
      }),
    );

    res.json(auditData);
  } catch (err) {
    next(err);
  }
});

// GET /api/cashier/analytics — Time-filtered cashier & waiter analytics (today, week, month, year)
router.get('/analytics', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const period = (req.query.period as 'today' | 'week' | 'month' | 'year') || 'today';
    const { start, end } = getDateRange(period);

    const tokenTxs = await prisma.waiterTokenTransaction.findMany({
      where: {
        createdAt: { gte: start, lte: end },
      },
      include: {
        waiter: { select: { id: true, name: true, code: true } },
      },
    });

    const settlements = await prisma.waiterSettlement.findMany({
      where: {
        createdAt: { gte: start, lte: end },
      },
      include: {
        waiter: { select: { id: true, name: true, code: true } },
      },
    });

    const totalIssuedValue = tokenTxs.reduce((sum, t) => sum + t.totalPrice, 0);
    const totalIssuedCount = tokenTxs.reduce((sum, t) => sum + t.quantity, 0);

    const totalCashRevenue = settlements.reduce((sum, s) => sum + s.cashCollected, 0);
    const totalTransferRevenue = settlements.reduce((sum, s) => sum + s.transferCollected, 0);
    const totalRevenue = totalCashRevenue + totalTransferRevenue;
    const totalDiscrepancy = settlements.reduce((sum, s) => sum + s.discrepancy, 0);

    // Waiter performance breakdown
    const waiterStatsMap = new Map<string, { waiterName: string; waiterCode: string; itemsCount: number; totalValue: number; cash: number; transfer: number; discrepancy: number }>();

    tokenTxs.forEach((tx) => {
      const existing = waiterStatsMap.get(tx.waiterId) || {
        waiterName: tx.waiter.name,
        waiterCode: tx.waiter.code,
        itemsCount: 0,
        totalValue: 0,
        cash: 0,
        transfer: 0,
        discrepancy: 0,
      };
      existing.itemsCount += tx.quantity;
      existing.totalValue += tx.totalPrice;
      waiterStatsMap.set(tx.waiterId, existing);
    });

    settlements.forEach((st) => {
      const existing = waiterStatsMap.get(st.waiterId) || {
        waiterName: st.waiter.name,
        waiterCode: st.waiter.code,
        itemsCount: 0,
        totalValue: 0,
        cash: 0,
        transfer: 0,
        discrepancy: 0,
      };
      existing.cash += st.cashCollected;
      existing.transfer += st.transferCollected;
      existing.discrepancy += st.discrepancy;
      waiterStatsMap.set(st.waiterId, existing);
    });

    const waiterPerformance = Array.from(waiterStatsMap.entries()).map(([waiterId, stat]) => ({
      waiterId,
      ...stat,
    }));

    // Top items sold via tokens
    const itemMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    tokenTxs.forEach((tx) => {
      const existing = itemMap.get(tx.itemName) || { name: tx.itemName, quantity: 0, revenue: 0 };
      existing.quantity += tx.quantity;
      existing.revenue += tx.totalPrice;
      itemMap.set(tx.itemName, existing);
    });

    const topItemsSold = Array.from(itemMap.values()).sort((a, b) => b.quantity - a.quantity);

    res.json({
      period,
      summary: {
        totalIssuedValue,
        totalIssuedCount,
        totalCashRevenue,
        totalTransferRevenue,
        totalRevenue,
        totalDiscrepancy,
      },
      waiterPerformance,
      topItemsSold,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
