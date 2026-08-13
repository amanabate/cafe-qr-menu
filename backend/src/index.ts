import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import { errorHandler } from './middleware/errorHandler';
import authRouter from './routes/auth';
import categoriesRouter from './routes/categories';
import menuItemsRouter from './routes/menuItems';
import waiterCallsRouter from './routes/waiterCalls';
import ordersRouter from './routes/orders';
import analyticsRouter from './routes/analytics';
import tablesRouter from './routes/tables';
import settingsRouter from './routes/settings';
import waitersRouter from './routes/waiters';
import cashierRouter from './routes/cashier';

const app = express();
const PORT = parseInt(process.env.PORT ?? '4000', 10);

// ─── Core middleware ──────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

// ─── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/menu-items', menuItemsRouter);
app.use('/api/waiter-calls', waiterCallsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/tables', tablesRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/waiters', waitersRouter);
app.use('/api/cashier', cashierRouter);

// ─── 404 handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Backend running at http://localhost:${PORT}`);
  console.log(`    Health: http://localhost:${PORT}/health`);
  console.log(`    API:    http://localhost:${PORT}/api`);
});

export default app;
