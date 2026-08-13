import {
  BarChart3,
  LayoutGrid,
  Utensils,
  Grid,
  Store,
  Settings,
  Bell,
  Coins,
  UserCheck,
  Receipt,
  FileText,
  TrendingUp,
  LucideIcon,
} from 'lucide-react';

export type NavTab = 'analytics' | 'dashboard' | 'cashier' | 'waiters' | 'waiter-calls' | 'menu' | 'categories' | 'tables' | 'settings';

export interface NavItem {
  id: NavTab;
  label: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'waiters', label: 'Waiters', icon: UserCheck },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'menu', label: 'Menu', icon: Utensils },
  { id: 'categories', label: 'Categories', icon: Grid },
  { id: 'tables', label: 'Tables', icon: Store },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export type CashierNavTab = 'overview' | 'waiters' | 'waiter-calls' | 'cashier' | 'record-sale' | 'transactions' | 'daily-audit' | 'sales-history';

export interface CashierNavItem {
  id: CashierNavTab;
  label: string;
  mobileLabel?: string;
  icon: LucideIcon;
}

export const CASHIER_NAV_ITEMS: CashierNavItem[] = [
  { id: 'overview',      label: 'Overview',               icon: LayoutGrid },
  { id: 'waiters',       label: 'Waiters',                icon: UserCheck  },
  { id: 'waiter-calls',  label: 'Waiter Calls',           mobileLabel: 'Calls', icon: Bell },
  { id: 'cashier',       label: 'Cashier & POS',          mobileLabel: 'POS',   icon: Coins },
  { id: 'record-sale',   label: 'Record Sale (Tokens)',   mobileLabel: 'Sale',  icon: Receipt },
  { id: 'transactions',  label: 'Transactions',            mobileLabel: 'Trans.', icon: FileText },
  { id: 'daily-audit',   label: 'Daily Audit',             mobileLabel: 'Audit', icon: BarChart3 },
  { id: 'sales-history', label: 'Sales History',           mobileLabel: 'History', icon: TrendingUp },
];
