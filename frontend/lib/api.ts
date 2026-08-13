/**
 * api.ts — Thin HTTP client for talking to the Express backend.
 *
 * All requests go through Next.js rewrites (/api/* → backend /api/*),
 * so the frontend never hard-codes the backend port in production.
 * In dev the rewrite proxy in next.config.ts handles it automatically.
 */

const BASE = '/api';

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    credentials: 'include', // send cookies for auth
    ...options,
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`API error ${res.status}: ${body}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as unknown as T;

  return res.json() as Promise<T>;
}

// ─── Types shared with backend ───────────────────────────────────────────────

export interface ApiMenuItem {
  id: string;
  categoryId: string;
  category: { id: string; name: string; icon: string };
  name: string;
  name_en?: string | null;
  name_om?: string | null;
  name_am?: string | null;
  description: string;
  description_en?: string | null;
  description_om?: string | null;
  description_am?: string | null;
  price: number;
  currency: string;
  image: string;
  status: 'AVAILABLE' | 'HIDDEN';
  isFeatured: boolean;
  isPopular: boolean;
  subType?: string | null;
  calories?: string | null;
  prepTime?: string | null;
  isVegetarian: boolean;
  isSpicy: boolean;
  containsNuts: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiCategory {
  id: string;
  name: string;
  icon: string;
  description?: string | null;
  status: 'VISIBLE' | 'HIDDEN';
  sortOrder: number;
  _count?: { menuItems: number };
}

export interface ApiWaiterCall {
  id: string;
  tableNumber: string;
  status: 'PENDING' | 'SERVED';
  createdAt: string;
  updatedAt: string;
}

export interface ApiOrder {
  id: string;
  tableNumber: string;
  status: 'PENDING' | 'PREPARING' | 'READY' | 'DELIVERED' | 'CANCELLED';
  total: number;
  items: ApiOrderItem[];
  createdAt: string;
}

export interface ApiOrderItem {
  id: string;
  menuItemId: string;
  menuItem: Pick<ApiMenuItem, 'name' | 'price' | 'image'>;
  quantity: number;
  unitPrice: number;
  notes?: string | null;
}

// ─── Menu Items ───────────────────────────────────────────────────────────────

export const menuItemsApi = {
  list: (params?: { categoryId?: string; status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return request<ApiMenuItem[]>(`/menu-items${qs}`);
  },

  get: (id: string) => request<ApiMenuItem>(`/menu-items/${id}`),

  create: (data: Partial<ApiMenuItem>) =>
    request<ApiMenuItem>('/menu-items', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: Partial<ApiMenuItem>) =>
    request<ApiMenuItem>(`/menu-items/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => request<void>(`/menu-items/${id}`, { method: 'DELETE' }),
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const categoriesApi = {
  list: () => request<ApiCategory[]>('/categories'),

  create: (data: Partial<ApiCategory>) =>
    request<ApiCategory>('/categories', { method: 'POST', body: JSON.stringify(data) }),

  update: (id: string, data: Partial<ApiCategory>) =>
    request<ApiCategory>(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  delete: (id: string) => request<void>(`/categories/${id}`, { method: 'DELETE' }),
};

// ─── Waiter Calls ─────────────────────────────────────────────────────────────

export const waiterCallsApi = {
  list: (status?: 'PENDING' | 'SERVED') => {
    const qs = status ? `?status=${status}` : '';
    return request<ApiWaiterCall[]>(`/waiter-calls${qs}`);
  },

  create: (tableNumber: string) =>
    request<ApiWaiterCall>('/waiter-calls', {
      method: 'POST',
      body: JSON.stringify({ tableNumber }),
    }),

  markServed: (id: string) =>
    request<ApiWaiterCall>(`/waiter-calls/${id}/served`, { method: 'PATCH' }),
};

// ─── Orders ───────────────────────────────────────────────────────────────────

export interface PlaceOrderPayload {
  tableNumber: string;
  items: { menuItemId: string; quantity: number; notes?: string }[];
}

export const ordersApi = {
  list: (tableNumber?: string) => {
    const qs = tableNumber ? `?tableNumber=${encodeURIComponent(tableNumber)}` : '';
    return request<ApiOrder[]>(`/orders${qs}`);
  },

  place: (payload: PlaceOrderPayload) =>
    request<ApiOrder>('/orders', { method: 'POST', body: JSON.stringify(payload) }),

  updateStatus: (id: string, status: ApiOrder['status']) =>
    request<ApiOrder>(`/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};

export interface ApiTable {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE';
  qrCodeUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiCafeSettings {
  id: string;
  cafeName: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  currency: string;
  taxRate: number;
  serviceCharge: number;
  autoPrint: boolean;
  soundAlerts: boolean;
  defaultLanguage: string;
  updatedAt: string;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; role: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  me: () => request<{ id: string; email: string; role: string }>('/auth/me'),
};

// ─── Tables ───────────────────────────────────────────────────────────────────

export const tablesApi = {
  list: () => request<ApiTable[]>('/tables'),
  get: (id: string) => request<ApiTable>(`/tables/${id}`),
  create: (data: Partial<ApiTable>) =>
    request<ApiTable>('/tables', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiTable>) =>
    request<ApiTable>(`/tables/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => request<void>(`/tables/${id}`, { method: 'DELETE' }),
};

// ─── Settings ─────────────────────────────────────────────────────────────────

export const settingsApi = {
  get: () => request<ApiCafeSettings>('/settings'),
  update: (data: Partial<ApiCafeSettings>) =>
    request<ApiCafeSettings>('/settings', { method: 'PUT', body: JSON.stringify(data) }),
};

// ─── Analytics ────────────────────────────────────────────────────────────────

export const analyticsApi = {
  summary: () =>
    request<{
      totalOrders: number;
      pendingOrders: number;
      totalMenuItems: number;
      activeCategories: number;
      pendingWaiterCalls: number;
    }>('/analytics/summary'),
  ordersByDay: (days = 30) =>
    request<{ date: string; count: number; revenue: number }[]>(`/analytics/orders-by-day?days=${days}`),
  topItems: (limit = 5) =>
    request<{ menuItem: ApiMenuItem; totalQuantity: number }[]>(`/analytics/top-items?limit=${limit}`),
};

// ─── Waiters & Cashier Workflow ───────────────────────────────────────────────

export interface ApiWaiter {
  id: string;
  name: string;
  phone?: string | null;
  code: string;
  status: 'ACTIVE' | 'INACTIVE';
  dailyCredit: number;
  currentCredit: number;
  createdAt: string;
  updatedAt: string;
  tokenTransactions?: ApiWaiterTokenTransaction[];
  settlements?: ApiWaiterSettlement[];
}

export interface ApiWaiterTokenTransaction {
  id: string;
  waiterId: string;
  menuItemId?: string | null;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  paymentType?: 'CASH' | 'TRANSFER';
  transferScreenshot?: string | null;
  cashNotes?: string | null;
  status: 'ISSUED' | 'SETTLED';
  createdAt: string;
}

export interface ApiWaiterSettlement {
  id: string;
  waiterId: string;
  date: string;
  startingCredit: number;
  totalItemsSold: number;
  totalValue: number;
  cashCollected: number;
  transferCollected: number;
  totalCollected: number;
  expectedAmount: number;
  discrepancy: number;
  status: 'OPEN' | 'SETTLED';
  notes?: string | null;
  createdAt: string;
}

export interface ApiDailyAuditItem {
  waiterId: string;
  waiterName: string;
  waiterCode: string;
  waiterStatus: 'ACTIVE' | 'INACTIVE';
  startingCredit: number;
  currentCredit: number;
  itemsTakenCount: number;
  totalValue: number;
  remainingCredit: number;
  cashCollected: number;
  transferCollected: number;
  totalCollected: number;
  expectedAmount: number;
  discrepancy: number;
  settlementStatus: 'OPEN' | 'SETTLED';
  tokensList: ApiWaiterTokenTransaction[];
}

export interface ApiCashierAnalytics {
  period: 'today' | 'week' | 'month' | 'year';
  summary: {
    totalIssuedValue: number;
    totalIssuedCount: number;
    totalCashRevenue: number;
    totalTransferRevenue: number;
    totalRevenue: number;
    totalDiscrepancy: number;
  };
  waiterPerformance: {
    waiterId: string;
    waiterName: string;
    waiterCode: string;
    itemsCount: number;
    totalValue: number;
    cash: number;
    transfer: number;
    discrepancy: number;
  }[];
  topItemsSold: {
    name: string;
    quantity: number;
    revenue: number;
  }[];
}

export const waitersApi = {
  list: (status?: 'ACTIVE' | 'INACTIVE') => {
    const qs = status ? `?status=${status}` : '';
    return request<ApiWaiter[]>(`/waiters${qs}`);
  },
  get: (id: string) => request<ApiWaiter>(`/waiters/${id}`),
  create: (data: Partial<ApiWaiter>) =>
    request<ApiWaiter>('/waiters', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: Partial<ApiWaiter>) =>
    request<ApiWaiter>(`/waiters/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  setCredit: (id: string, amount: number, note?: string) =>
    request<ApiWaiter>(`/waiters/${id}/credit`, {
      method: 'POST',
      body: JSON.stringify({ amount, note }),
    }),
  delete: (id: string) => request<void>(`/waiters/${id}`, { method: 'DELETE' }),
};

export const cashierApi = {
  issueToken: (
    waiterId: string,
    menuItemId: string,
    quantity = 1,
    paymentType: 'CASH' | 'TRANSFER' = 'CASH',
    transferScreenshot?: string,
    cashNotes?: string
  ) =>
    request<{
      success: boolean;
      transaction: ApiWaiterTokenTransaction;
      waiter: ApiWaiter;
      tokenIssued: { itemName: string; quantity: number; totalPrice: number; remainingCredit: number };
    }>('/cashier/issue-token', {
      method: 'POST',
      body: JSON.stringify({ waiterId, menuItemId, quantity, paymentType, transferScreenshot, cashNotes }),
    }),

  recordPayment: (waiterId: string, cashAmount: number, transferAmount: number, notes?: string) =>
    request<ApiWaiterSettlement>('/cashier/record-payment', {
      method: 'POST',
      body: JSON.stringify({ waiterId, cashAmount, transferAmount, notes }),
    }),

  settleDay: (waiterId: string, cashCollected: number, transferCollected: number, notes?: string) =>
    request<ApiWaiterSettlement>('/cashier/settle-day', {
      method: 'POST',
      body: JSON.stringify({ waiterId, cashCollected, transferCollected, notes }),
    }),

  dailyAudit: () => request<ApiDailyAuditItem[]>('/cashier/daily-audit'),

  analytics: (period: 'today' | 'week' | 'month' | 'year' = 'today') =>
    request<ApiCashierAnalytics>(`/cashier/analytics?period=${period}`),
};

