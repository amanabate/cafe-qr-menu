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
  { id: 'cashier', label: 'Cashier & POS', icon: Coins },
  { id: 'waiters', label: 'Waiters', icon: UserCheck },
  { id: 'waiter-calls', label: 'Waiter Calls', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'menu', label: 'Menu', icon: Utensils },
  { id: 'categories', label: 'Categories', icon: Grid },
  { id: 'tables', label: 'Tables', icon: Store },
  { id: 'settings', label: 'Settings', icon: Settings },
];
