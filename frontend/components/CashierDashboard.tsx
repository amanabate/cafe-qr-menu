'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  LayoutGrid,
  Users,
  Coins,
  Receipt,
  FileText,
  TrendingUp,
  BarChart3,
  Search,
  Plus,
  ArrowRight,
  CheckCircle,
  CheckCircle2,
  AlertTriangle,
  Clock,
  LogOut,
  Settings,
  DollarSign,
  CreditCard,
  X,
  UserCheck,
  History,
  Calendar,
  Sparkles,
  Pencil,
  Trash2,
  Lock,
  Bell,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageSelector } from '@/components/LanguageSelector';
import { LogoutConfirmationModal } from './LogoutConfirmationModal';
import { MENU_ITEMS, MenuItem } from '@/data/menu';
import { playWaiterAlarmSound } from '@/lib/audio';
import {
  waitersApi,
  cashierApi,
  waiterCallsApi,
  ApiWaiter,
  ApiWaiterTokenTransaction,
  ApiDailyAuditItem,
  ApiCashierAnalytics
} from '@/lib/api';

export type CashierTab =
  | 'overview'
  | 'waiters'
  | 'waiter-calls'
  | 'cashier'
  | 'record-sale'
  | 'transactions'
  | 'daily-audit'
  | 'sales-history';

interface WaiterCall {
  id: string;
  tableNumber: string;
  requestedAt: string;
  status: 'PENDING' | 'SERVED';
}

interface CashierDashboardProps {
  onExit: () => void;
  onOpenAdmin?: () => void;
}

export const CashierDashboard: React.FC<CashierDashboardProps> = ({
  onExit,
  onOpenAdmin,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<CashierTab>('overview');
  const [timeFilter, setTimeFilter] = useState<'Today' | 'Week' | 'Month' | 'Year'>('Today');

  // Backend & Local Data States
  const [waiters, setWaiters] = useState<ApiWaiter[]>([
    { id: 'w1', name: 'Abebe Kebede', code: 'W-101', phone: '+251 91 111 2222', status: 'ACTIVE', dailyCredit: 5000, currentCredit: 4250, createdAt: '', updatedAt: '' },
    { id: 'w2', name: 'Tigist Alemu', code: 'W-102', phone: '+251 91 333 4444', status: 'ACTIVE', dailyCredit: 5000, currentCredit: 3800, createdAt: '', updatedAt: '' },
    { id: 'w3', name: 'Dawit Bekele', code: 'W-103', phone: '+251 91 555 6666', status: 'ACTIVE', dailyCredit: 3000, currentCredit: 3000, createdAt: '', updatedAt: '' },
  ]);

  const [transactions, setTransactions] = useState<ApiWaiterTokenTransaction[]>([
    {
      id: 'tx-101',
      waiterId: 'w1',
      menuItemId: 'macchiato-00',
      itemName: 'Caramel Macchiato',
      quantity: 2,
      unitPrice: 140,
      totalPrice: 280,
      status: 'ISSUED',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'tx-102',
      waiterId: 'w2',
      menuItemId: 'truffle-cake-03',
      itemName: 'Truffle Cake Slice',
      quantity: 1,
      unitPrice: 220,
      totalPrice: 220,
      status: 'ISSUED',
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
    },
  ]);

  const [auditData, setAuditData] = useState<ApiDailyAuditItem[]>([]);
  const [analytics, setAnalytics] = useState<ApiCashierAnalytics | null>(null);

  // POS State
  const [selectedWaiterId, setSelectedWaiterId] = useState<string>('w1');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [posQuantityMap, setPosQuantityMap] = useState<Record<string, number>>({});
  const [posNotification, setPosNotification] = useState<string | null>(null);

  // Dynamic Transaction Type State
  const [posPaymentType, setPosPaymentType] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [posTransferScreenshot, setPosTransferScreenshot] = useState<string | null>(null);
  const [posCashOption, setPosCashOption] = useState<string>('Exact Cash Received');
  const [previewScreenshot, setPreviewScreenshot] = useState<string | null>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPosTransferScreenshot(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Modals
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [creditWaiter, setCreditWaiter] = useState<ApiWaiter | null>(null);
  const [creditInput, setCreditInput] = useState('5000');

  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [settleAuditItem, setSettleAuditItem] = useState<ApiDailyAuditItem | null>(null);
  const [settleCash, setSettleCash] = useState('0');
  const [settleTransfer, setSettleTransfer] = useState('0');
  const [settleNotes, setSettleNotes] = useState('');

  const [isWaiterHistoryOpen, setIsWaiterHistoryOpen] = useState(false);
  const [historyWaiter, setHistoryWaiter] = useState<ApiWaiter | null>(null);

  // Waiter Calls State
  const [waiterCalls, setWaiterCalls] = useState<WaiterCall[]>([]);
  const [waiterCallFilter, setWaiterCallFilter] = useState<'ALL' | 'PENDING' | 'SERVED'>('PENDING');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevPendingCountRef = useRef<number>(0);

  // Fetch backend data
  const loadCashierData = async () => {
    try {
      const waitersRes = await waitersApi.list();
      if (waitersRes && waitersRes.length > 0) {
        setWaiters(waitersRes);
        if (!selectedWaiterId) setSelectedWaiterId(waitersRes[0].id);
      }
      const auditRes = await cashierApi.dailyAudit();
      if (auditRes) setAuditData(auditRes);

      const periodParam = (timeFilter === 'Today' ? 'today' : timeFilter === 'Week' ? 'week' : timeFilter === 'Month' ? 'month' : 'year') as any;
      const analyticsRes = await cashierApi.analytics(periodParam);
      if (analyticsRes) setAnalytics(analyticsRes);
    } catch {
      // Backend fallback handled gracefully
    }

    try {
      const callsRes = await waiterCallsApi.list();
      if (callsRes) {
        setWaiterCalls(
          callsRes.map((c) => ({
            id: c.id,
            tableNumber: c.tableNumber,
            requestedAt: new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: c.status,
          }))
        );
      }
    } catch {
      // Waiter calls fallback
    }
  };

  useEffect(() => {
    loadCashierData();
  }, [timeFilter]);

  // Alarm auto-play when pending waiter calls increase
  useEffect(() => {
    const pendingCount = waiterCalls.filter((c) => c.status === 'PENDING').length;
    if (pendingCount > prevPendingCountRef.current && soundEnabled) {
      playWaiterAlarmSound();
    }
    prevPendingCountRef.current = pendingCount;
  }, [waiterCalls, soundEnabled]);

  const handleMarkServed = (id: string) => {
    setWaiterCalls((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'SERVED' } : c))
    );
    waiterCallsApi.markServed(id).catch(() => {});
  };

  // Actions
  const handleOpenSetCredit = (w: ApiWaiter) => {
    setCreditWaiter(w);
    setCreditInput(w.dailyCredit.toString() || '5000');
    setIsCreditModalOpen(true);
  };

  const handleSaveCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditWaiter) return;
    try {
      const amt = parseFloat(creditInput) || 0;
      await waitersApi.setCredit(creditWaiter.id, amt);
      setIsCreditModalOpen(false);
      loadCashierData();
    } catch (err: any) {
      alert(err.message || 'Failed to set starting credit');
    }
  };

  const handleRecordSale = async (item: MenuItem) => {
    if (!selectedWaiterId) {
      alert('Please select an active Waiter first.');
      return;
    }

    if (posPaymentType === 'TRANSFER' && !posTransferScreenshot) {
      alert('Upload Transfer Screenshot is required to record a Transfer payment.');
      return;
    }

    const waiter = waiters.find((w) => w.id === selectedWaiterId);
    if (!waiter) return;

    const qty = posQuantityMap[item.id] || 1;
    const total = item.price * qty;

    if (waiter.currentCredit < total) {
      alert(`Insufficient credit for ${waiter.name}! Required: ${total} ETB, Available: ${waiter.currentCredit} ETB.`);
      return;
    }

    try {
      await cashierApi.issueToken(
        selectedWaiterId,
        item.id,
        qty,
        posPaymentType,
        posTransferScreenshot || undefined,
        posPaymentType === 'CASH' ? posCashOption : undefined
      );

      setPosNotification(
        `🪙 Token Issued! ${qty}x ${item.name} (${posPaymentType === 'TRANSFER' ? '🏦 Transfer' : '💵 Cash'}) given to ${waiter.name} (${waiter.code}). Deducted ${total} ETB from credit.`
      );
      setTimeout(() => setPosNotification(null), 5000);
      
      // Reset screenshot & quantity
      setPosTransferScreenshot(null);
      setPosQuantityMap((prev) => ({ ...prev, [item.id]: 1 }));
      loadCashierData();
    } catch (err: any) {
      // Local state fallback
      const newTx: ApiWaiterTokenTransaction = {
        id: `tx-${Date.now()}`,
        waiterId: waiter.id,
        menuItemId: item.id,
        itemName: item.name,
        quantity: qty,
        unitPrice: item.price,
        totalPrice: total,
        paymentType: posPaymentType,
        transferScreenshot: posTransferScreenshot || undefined,
        cashNotes: posPaymentType === 'CASH' ? posCashOption : undefined,
        status: 'ISSUED',
        createdAt: new Date().toISOString(),
      };

      setTransactions((prev) => [newTx, ...prev]);
      setWaiters((prev) =>
        prev.map((w) =>
          w.id === waiter.id
            ? { ...w, currentCredit: Math.max(0, w.currentCredit - total) }
            : w
        )
      );

      setPosNotification(
        `🪙 Token Issued! ${qty}x ${item.name} (${posPaymentType === 'TRANSFER' ? '🏦 Transfer' : '💵 Cash'}) given to ${waiter.name} (${waiter.code}). Deducted ${total} ETB from credit.`
      );
      setPosTransferScreenshot(null);
      setTimeout(() => setPosNotification(null), 5000);
    }
  };

  const handleOpenSettle = (audit: ApiDailyAuditItem) => {
    setSettleAuditItem(audit);
    setSettleCash(audit.cashCollected.toString());
    setSettleTransfer(audit.transferCollected.toString());
    setSettleNotes('');
    setIsSettleModalOpen(true);
  };

  const handleSaveSettle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleAuditItem) return;
    try {
      const cash = parseFloat(settleCash) || 0;
      const transfer = parseFloat(settleTransfer) || 0;
      await cashierApi.settleDay(settleAuditItem.waiterId, cash, transfer, settleNotes);
      setIsSettleModalOpen(false);
      loadCashierData();
    } catch (err: any) {
      alert(err.message || 'Failed to settle audit');
    }
  };

  // Calculations for Overview & Audit
  const todayTokensTotal = transactions.reduce((acc, t) => acc + t.totalPrice, 0);
  const todayTokensCount = transactions.reduce((acc, t) => acc + t.quantity, 0);
  const totalCashCollected = auditData.reduce((acc, a) => acc + a.cashCollected, 0);
  const totalTransferCollected = auditData.reduce((acc, a) => acc + a.transferCollected, 0);
  const grandDiscrepancy = auditData.reduce((acc, a) => acc + a.discrepancy, 0);
  const activeWaitersCount = waiters.filter((w) => w.status === 'ACTIVE').length;
  const isTodaySettled = auditData.length > 0 && auditData.every((a) => a.settlementStatus === 'SETTLED');

  const categoriesList = ['All', 'Coffee', 'Tea', 'Cake', 'Food', 'Juice', 'Breakfast', 'Special Offers'];

  const filteredMenuItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const activeWaiter = waiters.find((w) => w.id === selectedWaiterId) || waiters[0];

  return (
    <div className="min-h-screen bg-[#120E0C] text-[#E5DDD5] font-sans flex flex-col md:flex-row antialiased relative">
      {/* ─── DESKTOP SIDEBAR ─────────────────────────────────────────────────── */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-[#18120F] border-r border-white/10 p-5 shrink-0 shadow-2xl z-30 max-h-screen overflow-y-auto sticky top-0">
        <div className="space-y-6">
          {/* Brand Header */}
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold text-xl shadow-lg">
              🪙
            </div>
            <div>
              <h2 className="font-display font-black text-lg text-white tracking-tight">CASHIER POS</h2>
              <p className="text-[10px] text-amber-500 font-extrabold uppercase tracking-wider">Artisan Café Terminal</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {[
              { id: 'overview',      label: 'Overview',              icon: LayoutGrid },
              { id: 'waiters',       label: 'Waiters',               icon: Users      },
              { id: 'waiter-calls',  label: 'Waiter Calls',          icon: Bell       },
              { id: 'cashier',       label: 'Cashier & POS',         icon: Coins      },
              { id: 'record-sale',   label: 'Record Sale (Tokens)',  icon: Receipt    },
              { id: 'transactions',  label: 'Transactions',           icon: FileText   },
              { id: 'daily-audit',   label: 'Daily Audit',            icon: BarChart3  },
              { id: 'sales-history', label: 'Sales History',          icon: TrendingUp },
            ].map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              const isWaiterCalls = nav.id === 'waiter-calls';
              const pendingCallsCount = waiterCalls.filter((c) => c.status === 'PENDING').length;
              return (
                <button
                  key={nav.id}
                  onClick={() => setActiveTab(nav.id as CashierTab)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#D97706] text-zinc-950 shadow-lg shadow-amber-500/20 font-black'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{nav.label}</span>
                  </div>
                  {isWaiterCalls && pendingCallsCount > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      isActive ? 'bg-zinc-950 text-amber-400' : 'bg-red-500 text-white animate-pulse shadow-md'
                    }`}>
                      {pendingCallsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Actions */}
        <div className="space-y-3 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-zinc-400 font-medium">Language</span>
            <LanguageSelector />
          </div>

          {onOpenAdmin && (
            <button
              onClick={onOpenAdmin}
              className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/30 text-amber-400 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Settings className="w-3.5 h-3.5" />
              <span>Admin Command Center</span>
            </button>
          )}

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="w-full py-2.5 bg-red-950/40 hover:bg-red-900 border border-red-500/30 text-red-400 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <LogOut className="w-3.5 h-3.5 text-red-400" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ─── MOBILE BOTTOM NAVIGATION BAR ─────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#18120F]/95 backdrop-blur-md border-t border-white/10 px-2 py-1.5 flex items-center justify-around shadow-2xl">
        {[
          { id: 'overview',      label: 'Overview', icon: LayoutGrid },
          { id: 'waiters',       label: 'Waiters',  icon: Users      },
          { id: 'waiter-calls',  label: 'Calls',    icon: Bell       },
          { id: 'cashier',       label: 'POS',      icon: Coins      },
          { id: 'record-sale',   label: 'Sale',     icon: Receipt    },
          { id: 'transactions',  label: 'Trans.',   icon: FileText   },
          { id: 'daily-audit',   label: 'Audit',    icon: BarChart3  },
          { id: 'sales-history', label: 'History',  icon: TrendingUp },
        ].map((nav) => {
          const Icon = nav.icon;
          const isActive = activeTab === nav.id;
          const isWaiterCalls = nav.id === 'waiter-calls';
          const pendingCallsCount = waiterCalls.filter((c) => c.status === 'PENDING').length;
          return (
            <button
              key={nav.id}
              onClick={() => setActiveTab(nav.id as CashierTab)}
              className={`flex flex-col items-center gap-1 px-2 py-1.5 rounded-xl transition-all cursor-pointer relative ${
                isActive
                  ? 'bg-amber-500/20 text-amber-400 font-extrabold scale-105'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <div className="relative">
                <Icon className="w-4 h-4" />
                {isWaiterCalls && pendingCallsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                )}
              </div>
              <span className="text-[10px] font-bold tracking-tight">{nav.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ─── MAIN CONTENT AREA ─────────────────────────────────────────────────── */}
      <main className="flex-1 p-4 md:p-8 space-y-6 overflow-y-auto pb-24 md:pb-8">

        {/* ─── TAB 1: OVERVIEW ─────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight">Cashier Overview</h1>
                <p className="text-xs text-zinc-400 font-medium">Real-time waiter sales, bottle lid tokens, and daily audit status.</p>
              </div>

              <div className="flex items-center gap-2">
                <span className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border ${
                  isTodaySettled
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse'
                }`}>
                  {isTodaySettled ? <CheckCircle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
                  <span>Today's Audit: {isTodaySettled ? 'SETTLED' : 'OPEN & LIVE'}</span>
                </span>
              </div>
            </div>

            {/* Top 7 Key Performance Indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Today's Total Sales</p>
                <p className="font-display text-2xl font-black text-amber-400">{todayTokensTotal.toLocaleString()} ETB</p>
                <p className="text-[11px] text-zinc-500">Issued via bottle lid tokens</p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Total Items Sold</p>
                <p className="font-display text-2xl font-black text-white">🪙 {todayTokensCount} Tokens</p>
                <p className="text-[11px] text-zinc-500">Physical tokens given</p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Cash Received</p>
                <p className="font-display text-2xl font-black text-emerald-400">{totalCashCollected.toLocaleString()} ETB</p>
                <p className="text-[11px] text-zinc-500">Physical cash settled</p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Transfer Received</p>
                <p className="font-display text-2xl font-black text-sky-400">{totalTransferCollected.toLocaleString()} ETB</p>
                <p className="text-[11px] text-zinc-500">Bank transfers settled</p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Active Waiters</p>
                <p className="font-display text-2xl font-black text-white">{activeWaitersCount} Active</p>
                <p className="text-[11px] text-zinc-500">Registered by Admin</p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-4 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">Discrepancy Amount</p>
                <p className={`font-display text-2xl font-black ${grandDiscrepancy < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {grandDiscrepancy >= 0 ? `+${grandDiscrepancy}` : grandDiscrepancy} ETB
                </p>
                <p className="text-[11px] text-zinc-500">Expected vs Actual difference</p>
              </div>

              <div className="bg-[#18120F] border border-amber-500/30 p-4 rounded-2xl space-y-2 shadow-xl flex flex-col justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-amber-500 tracking-wider">Quick Actions</p>
                  <p className="text-xs font-bold text-white mt-1">Cashier Station Shortcuts</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveTab('record-sale')}
                    className="flex-1 py-2 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-[11px] uppercase rounded-xl transition-all shadow-md cursor-pointer"
                  >
                    + Record Sale
                  </button>
                  <button
                    onClick={() => setActiveTab('daily-audit')}
                    className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 text-amber-400 border border-amber-500/30 font-bold text-[11px] uppercase rounded-xl transition-all cursor-pointer"
                  >
                    Daily Audit
                  </button>
                </div>
              </div>
            </div>

            {/* Recent Sales Transactions Preview */}
            <div className="bg-[#18120F] border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-amber-500" />
                  <span>Recent Bottle Lid Token Transactions</span>
                </h3>
                <button
                  onClick={() => setActiveTab('transactions')}
                  className="text-xs font-extrabold text-amber-400 hover:underline cursor-pointer"
                >
                  View All Transactions →
                </button>
              </div>

              <div className="divide-y divide-white/5 text-xs">
                {transactions.slice(0, 5).map((tx) => {
                  const waiter = waiters.find((w) => w.id === tx.waiterId);
                  return (
                    <div key={tx.id} className="py-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-xs font-bold flex items-center justify-center">
                          🪙
                        </span>
                        <div>
                          <p className="font-bold text-white">{tx.itemName} <span className="text-amber-400">(x{tx.quantity})</span></p>
                          <p className="text-[10px] text-zinc-400">
                            Waiter: <span className="text-zinc-200 font-bold">{waiter?.name || 'Waiter'} ({waiter?.code})</span> • {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>

                      <span className="font-mono font-extrabold text-amber-400 text-sm">
                        {tx.totalPrice} ETB
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: WAITERS MANAGEMENT ──────────────────────────────────────── */}
        {activeTab === 'waiters' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight">Active Waiters</h1>
                <p className="text-xs text-zinc-400 font-medium">Manage daily starting Birr credits, balances, and daily settlements per Waiter.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {waiters.map((w) => {
                const audit = auditData.find((a) => a.waiterId === w.id);
                const isActive = w.status === 'ACTIVE';

                return (
                  <div
                    key={w.id}
                    className="bg-[#18120F] border border-white/10 rounded-3xl p-5 space-y-4 hover:border-amber-500/40 transition-all shadow-2xl relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-sm font-black flex items-center justify-center">
                          {w.code}
                        </span>
                        <div>
                          <h3 className="font-display text-lg font-bold text-white">{w.name}</h3>
                          <p className="text-xs text-zinc-400">{w.phone || 'No phone'}</p>
                        </div>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isActive
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-zinc-800 text-zinc-500 border border-zinc-700'
                        }`}
                      >
                        {w.status}
                      </span>
                    </div>

                    {/* Credit & Items Stats */}
                    <div className="bg-[#110d0b] border border-white/5 p-3.5 rounded-2xl space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-zinc-400 font-bold">Starting Credit:</span>
                        <span className="font-mono font-bold text-zinc-200">{w.dailyCredit.toLocaleString()} ETB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400 font-bold">Current / Remaining Credit:</span>
                        <span className="font-mono font-extrabold text-amber-400">{w.currentCredit.toLocaleString()} ETB</span>
                      </div>
                      <div className="flex justify-between border-t border-white/5 pt-2">
                        <span className="text-zinc-400 font-bold">Total Items Taken:</span>
                        <span className="font-mono font-bold text-white">🪙 {audit?.itemsTakenCount || 0} tokens</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400 font-bold">Total Value:</span>
                        <span className="font-mono font-extrabold text-amber-400">{(audit?.totalValue || 0).toLocaleString()} ETB</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-zinc-400 font-bold">Amount Settled:</span>
                        <span className="font-mono font-bold text-emerald-400">{(audit?.totalCollected || 0).toLocaleString()} ETB</span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="border-t border-white/5 pt-3 grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleOpenSetCredit(w)}
                        className="py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold transition-all cursor-pointer"
                      >
                        Give Credit
                      </button>

                      <button
                        onClick={() => {
                          if (audit) handleOpenSettle(audit);
                          else alert('No active transactions for this waiter today.');
                        }}
                        className="py-2.5 rounded-xl bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
                      >
                        Settle Balance
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── TAB 3: RECORD SALE (POS BOTTLE LID TOKENS) ──────────────────────── */}
        {activeTab === 'record-sale' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight flex items-center gap-3">
                  <span>🪙 Record Sale POS</span>
                </h1>
                <p className="text-xs text-zinc-400 font-medium">Select Waiter, pick item, enter quantity, deduct value from Waiter credit, and issue bottle lid tokens.</p>
              </div>
            </div>

            {posNotification && (
              <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-3 animate-in fade-in shadow-xl">
                <span className="text-lg">🪙</span>
                <span className="flex-1">{posNotification}</span>
                <button onClick={() => setPosNotification(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Waiter Selection Header */}
            <div className="bg-[#18120F] border border-amber-500/30 p-4 rounded-2xl space-y-3 shadow-xl">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-500" />
                  <span className="font-bold text-white text-sm">Select Active Waiter:</span>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={selectedWaiterId}
                    onChange={(e) => setSelectedWaiterId(e.target.value)}
                    className="bg-zinc-900 border border-amber-500/40 text-amber-400 font-bold text-sm rounded-xl px-4 py-2 focus:outline-none cursor-pointer"
                  >
                    {waiters.filter(w => w.status === 'ACTIVE').map((w) => (
                      <option key={w.id} value={w.id} className="bg-zinc-900 text-white">
                        {w.name} ({w.code}) — Avail: {w.currentCredit} ETB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {activeWaiter && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-black/40 p-3 rounded-xl border border-white/5">
                  <div>
                    <span className="text-zinc-400 font-bold block text-[10px] uppercase">Selected Waiter</span>
                    <span className="font-bold text-white">{activeWaiter.name} ({activeWaiter.code})</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 font-bold block text-[10px] uppercase">Starting Credit</span>
                    <span className="font-mono font-bold text-zinc-300">{activeWaiter.dailyCredit.toLocaleString()} ETB</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 font-bold block text-[10px] uppercase">Available Credit</span>
                    <span className="font-mono font-extrabold text-amber-400">{activeWaiter.currentCredit.toLocaleString()} ETB</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 font-bold block text-[10px] uppercase">Status</span>
                    <span className="font-bold text-emerald-400">ACTIVE</span>
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Transaction Type & Payment Settings */}
            <div className="bg-[#18120F] border border-amber-500/30 p-5 rounded-2xl space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-3">
                <div>
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Coins className="w-4 h-4 text-amber-500" />
                    <span>Transaction Type & Verification</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Select payment method for this sale record.</p>
                </div>

                {/* Transaction Type Toggle */}
                <div className="flex items-center gap-2 bg-zinc-900 p-1 rounded-xl border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setPosPaymentType('CASH')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      posPaymentType === 'CASH'
                        ? 'bg-emerald-500 text-zinc-950 shadow-md font-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>💵 Cash</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPosPaymentType('TRANSFER')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                      posPaymentType === 'TRANSFER'
                        ? 'bg-sky-500 text-zinc-950 shadow-md font-black'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>🏦 Transfer</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Interface based on posPaymentType */}
              {posPaymentType === 'TRANSFER' ? (
                <div className="space-y-3 bg-sky-950/20 border border-sky-500/30 p-4 rounded-xl">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-xs text-sky-400 flex items-center gap-1.5">
                      <span>📸 Upload Transfer Screenshot</span>
                      <span className="text-red-400 font-extrabold">* Required</span>
                    </label>
                    <span className="text-[10px] text-zinc-400">Bank payment receipt image (PNG, JPG)</span>
                  </div>

                  {posTransferScreenshot ? (
                    <div className="relative w-full h-44 rounded-xl overflow-hidden border-2 border-sky-500/50 bg-black/60 flex items-center justify-center group shadow-xl">
                      <img src={posTransferScreenshot} alt="Transfer Screenshot" className="h-full w-auto object-contain" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPosTransferScreenshot(null)}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md cursor-pointer"
                        >
                          Remove / Re-upload
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        id="transfer-screenshot-upload"
                      />
                      <label
                        htmlFor="transfer-screenshot-upload"
                        className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-sky-500/40 rounded-xl bg-zinc-900/60 hover:bg-sky-950/40 hover:border-sky-400 transition-all cursor-pointer text-center space-y-2"
                      >
                        <span className="text-2xl">📤</span>
                        <p className="text-xs font-bold text-sky-300">Click to Upload Transfer Screenshot</p>
                        <p className="text-[10px] text-zinc-400">Attach bank confirmation receipt before issuing token</p>
                      </label>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2 bg-emerald-950/20 border border-emerald-500/30 p-4 rounded-xl">
                  <label className="font-bold text-xs text-emerald-400 flex items-center gap-1.5">
                    <span>💵 Cash Payment Assignment Options</span>
                  </label>
                  <select
                    value={posCashOption}
                    onChange={(e) => setPosCashOption(e.target.value)}
                    className="w-full bg-zinc-900 border border-emerald-500/40 text-emerald-300 font-bold text-xs rounded-xl p-2.5 focus:outline-none cursor-pointer"
                  >
                    <option value="Exact Cash Received">Exact Cash Received directly from Waiter</option>
                    <option value="Cash Register Drawer">Cash Registered & Placed in Cash Drawer</option>
                    <option value="Cashier Receipt Note">Cash Handover with Printed Cashier Note</option>
                    <option value="Shift Ending Cash Settlement">Shift Ending Cash Reconciliation</option>
                  </select>
                </div>
              )}
            </div>

            {/* Category Filters & Search */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      selectedCategory === cat
                        ? 'bg-[#C26B08] text-white shadow-md'
                        : 'bg-[#18120F] text-zinc-400 border border-white/5 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items..."
                  className="pl-9 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-500"
                />
              </div>
            </div>

            {/* Menu Items Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredMenuItems.map((item) => {
                const qty = posQuantityMap[item.id] || 1;
                const total = item.price * qty;

                return (
                  <div
                    key={item.id}
                    className="bg-[#18120F] border border-white/5 rounded-2xl p-4 space-y-3 hover:border-amber-500/40 transition-all flex flex-col justify-between shadow-xl group"
                  >
                    <div className="space-y-2">
                      <div className="relative h-28 w-full rounded-xl overflow-hidden bg-black/40 border border-white/5">
                        <Image src={item.image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-amber-400 font-mono text-xs font-extrabold border border-amber-500/30">
                          {item.price} ETB
                        </div>
                      </div>

                      <h4 className="font-extrabold text-white text-sm truncate">{item.name}</h4>
                      <p className="text-[11px] text-zinc-400 line-clamp-2">{item.description}</p>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-white/5">
                      {/* Quantity selector */}
                      <div className="flex items-center justify-between bg-zinc-900 p-1.5 rounded-xl border border-zinc-800">
                        <span className="text-[11px] text-zinc-400 font-bold ml-1">Qty:</span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setPosQuantityMap((prev) => ({
                                ...prev,
                                [item.id]: Math.max(1, (prev[item.id] || 1) - 1),
                              }))
                            }
                            className="w-6 h-6 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold flex items-center justify-center cursor-pointer"
                          >
                            -
                          </button>
                          <span className="font-mono font-bold text-amber-400 w-4 text-center">{qty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPosQuantityMap((prev) => ({
                                ...prev,
                                [item.id]: (prev[item.id] || 1) + 1,
                              }))
                            }
                            className="w-6 h-6 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold flex items-center justify-center cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={() => handleRecordSale(item)}
                        className="w-full py-2.5 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>🪙 Issue Token ({total} ETB)</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ─── TAB 4: TRANSACTIONS ────────────────────────────────────────────── */}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight">Recorded Sales & Tokens</h1>
                <p className="text-xs text-zinc-400 font-medium">Complete log of every item sold and physical bottle lid token issued.</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#18120F] shadow-2xl">
              <table className="w-full text-left text-xs text-white">
                <thead className="bg-[#221A16] border-b border-white/10 uppercase text-[10px] font-extrabold text-amber-400 tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Date / Time</th>
                    <th className="py-3 px-4">Waiter</th>
                    <th className="py-3 px-4">Item Sold</th>
                    <th className="py-3 px-4">Qty</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4">Total ETB</th>
                    <th className="py-3 px-4">Transaction Type</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {transactions.map((tx) => {
                    const waiter = waiters.find((w) => w.id === tx.waiterId);
                    const isTransfer = tx.paymentType === 'TRANSFER';

                    return (
                      <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 font-mono text-zinc-400">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>

                        <td className="py-3.5 px-4 font-bold">
                          <span className="text-white">{waiter?.name || 'Waiter'}</span>{' '}
                          <span className="text-amber-400 font-mono text-[11px]">({waiter?.code})</span>
                        </td>

                        <td className="py-3.5 px-4 font-bold text-amber-300">
                          {tx.itemName}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold">
                          {tx.quantity}
                        </td>

                        <td className="py-3.5 px-4 font-mono text-zinc-300">
                          {tx.unitPrice} ETB
                        </td>

                        <td className="py-3.5 px-4 font-mono font-extrabold text-amber-400">
                          {tx.totalPrice} ETB
                        </td>

                        <td className="py-3.5 px-4 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-extrabold text-[10px] uppercase border ${
                              isTransfer
                                ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}>
                              {isTransfer ? '🏦 Transfer' : '💵 Cash'}
                            </span>

                            {isTransfer && tx.transferScreenshot && (
                              <button
                                type="button"
                                onClick={() => setPreviewScreenshot(tx.transferScreenshot || null)}
                                className="px-2 py-0.5 rounded bg-sky-900/40 hover:bg-sky-800 text-sky-300 border border-sky-500/30 text-[10px] font-bold transition-all cursor-pointer flex items-center gap-1"
                              >
                                📸 View Receipt
                              </button>
                            )}
                          </div>

                          {!isTransfer && tx.cashNotes && (
                            <p className="text-[10px] text-zinc-400 italic">{tx.cashNotes}</p>
                          )}
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full text-[10px] font-black uppercase">
                            {tx.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── TAB 5: DAILY AUDIT ─────────────────────────────────────────────── */}
        {activeTab === 'daily-audit' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight flex items-center gap-3">
                  <span>📋 Financial Daily Audit Board</span>
                </h1>
                <p className="text-xs text-zinc-400 font-medium">End of day audit matching starting credit, total items taken, payments received, expected vs actual revenue, and discrepancies.</p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#18120F] shadow-2xl">
              <table className="w-full text-left text-xs text-white">
                <thead className="bg-[#221A16] border-b border-white/10 uppercase text-[10px] font-extrabold text-amber-400 tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Waiter</th>
                    <th className="py-3 px-4">Starting Credit</th>
                    <th className="py-3 px-4">Items Taken</th>
                    <th className="py-3 px-4">Total Value</th>
                    <th className="py-3 px-4">Remaining Credit</th>
                    <th className="py-3 px-4">Collected Revenue</th>
                    <th className="py-3 px-4">Difference</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {auditData.map((item) => {
                    const isSettled = item.settlementStatus === 'SETTLED';
                    return (
                      <tr key={item.waiterId} className="hover:bg-white/5 transition-colors">
                        <td className="py-3.5 px-4 font-bold">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-mono text-[10px] font-bold">
                              {item.waiterCode}
                            </span>
                            <div>
                              <p className="text-white font-bold">{item.waiterName}</p>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">
                          {item.startingCredit.toLocaleString()} ETB
                        </td>

                        <td className="py-3.5 px-4 font-mono">
                          🪙 {item.itemsTakenCount} tokens
                        </td>

                        <td className="py-3.5 px-4 font-mono font-extrabold text-amber-400">
                          {item.totalValue.toLocaleString()} ETB
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">
                          {item.remainingCredit.toLocaleString()} ETB
                        </td>

                        <td className="py-3.5 px-4 font-mono">
                          <p className="text-emerald-400 font-bold">💵 Cash: {item.cashCollected} ETB</p>
                          <p className="text-sky-400 font-bold">🏦 Bank: {item.transferCollected} ETB</p>
                        </td>

                        <td className="py-3.5 px-4 font-mono font-black">
                          <span className={`px-2 py-0.5 rounded-md text-[11px] ${
                            item.discrepancy < 0
                              ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                              : item.discrepancy > 0
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}>
                            {item.discrepancy >= 0 ? `+${item.discrepancy}` : item.discrepancy} ETB
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                            isSettled
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                          }`}>
                            {isSettled ? <CheckCircle className="w-3 h-3" /> : '⏳ OPEN'}
                            <span>{isSettled ? 'SETTLED' : 'OPEN'}</span>
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-right">
                          <button
                            onClick={() => handleOpenSettle(item)}
                            className="px-3.5 py-1.5 rounded-xl bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs transition-all cursor-pointer shadow-md"
                          >
                            Settle & Close
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ─── TAB 6: SALES HISTORY ────────────────────────────────────────────── */}
        {activeTab === 'sales-history' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h1 className="font-display text-3xl font-black text-white tracking-tight">Sales History & Analytics</h1>
                <p className="text-xs text-zinc-400 font-medium">Historical analysis of sales, revenue, item token volume, and financial audits.</p>
              </div>

              {/* Time Period Filter Buttons */}
              <div className="flex items-center gap-1 bg-[#18120F] border border-amber-500/30 p-1.5 rounded-2xl">
                {(['Today', 'Week', 'Month', 'Year'] as const).map((period) => (
                  <button
                    key={period}
                    onClick={() => setTimeFilter(period)}
                    className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      timeFilter === period
                        ? 'bg-[#C26B08] text-white shadow-md'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-[#18120F] border border-white/10 p-5 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400">Total Issued Token Value ({timeFilter})</p>
                <p className="font-display text-3xl font-black text-amber-400">
                  {(analytics?.summary.totalIssuedValue || todayTokensTotal).toLocaleString()} ETB
                </p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-5 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400">Settled Revenue ({timeFilter})</p>
                <p className="font-display text-3xl font-black text-emerald-400">
                  {(analytics?.summary.totalRevenue || (totalCashCollected + totalTransferCollected)).toLocaleString()} ETB
                </p>
              </div>

              <div className="bg-[#18120F] border border-white/10 p-5 rounded-2xl space-y-2 shadow-xl">
                <p className="text-[10px] font-extrabold uppercase text-zinc-400">Audit Discrepancy ({timeFilter})</p>
                <p className={`font-display text-3xl font-black ${(analytics?.summary.totalDiscrepancy || grandDiscrepancy) < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                  {(analytics?.summary.totalDiscrepancy || grandDiscrepancy) >= 0 ? '+' : ''}
                  {(analytics?.summary.totalDiscrepancy || grandDiscrepancy).toLocaleString()} ETB
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 7: WAITER CALLS ─────────────────────────────────────────────── */}
        {activeTab === 'waiter-calls' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Header & Alarm Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
              <div>
                <h1 className="font-display text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 flex items-center justify-center text-xl shadow-lg">
                    🔔
                  </div>
                  <span>{t('admin.tabs.waiter-calls')}</span>
                </h1>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  {t('admin.waiterCalls.subtitle')}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    soundEnabled
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-400 hover:bg-amber-500/25'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-zinc-300'
                  }`}
                  title={t('admin.waiterCalls.toggleAlarmTitle')}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-4 h-4 text-amber-400 animate-pulse" />
                      <span>{t('admin.waiterCalls.alarmOn')}</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4" />
                      <span>{t('admin.waiterCalls.alarmOff')}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => playWaiterAlarmSound()}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
                  title={t('admin.waiterCalls.testAlarmTitle')}
                >
                  <Bell className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('admin.waiterCalls.testAlarm')}</span>
                </button>
              </div>
            </div>

            {/* Filter Bar */}
            {(() => {
              const pendingCount = waiterCalls.filter((c) => c.status === 'PENDING').length;
              const servedCount  = waiterCalls.filter((c) => c.status === 'SERVED').length;
              const displayed = waiterCalls.filter((c) => {
                if (waiterCallFilter === 'PENDING') return c.status === 'PENDING';
                if (waiterCallFilter === 'SERVED')  return c.status === 'SERVED';
                return true;
              });

              return (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4 bg-[#18120F] border border-amber-500/20 p-3 rounded-2xl shadow-xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      {([
                        { key: 'PENDING', label: 'Pending Calls',  count: pendingCount, activeColor: 'bg-zinc-950 text-amber-400',  inactiveColor: 'bg-red-500/20 text-red-400 border border-red-500/30' },
                        { key: 'SERVED',  label: 'Served History', count: servedCount,  activeColor: 'bg-zinc-950 text-emerald-400', inactiveColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' },
                        { key: 'ALL',     label: 'All Calls',      count: waiterCalls.length, activeColor: 'bg-zinc-950 text-zinc-200', inactiveColor: 'bg-zinc-800 text-zinc-300' },
                      ] as const).map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => setWaiterCallFilter(f.key)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                            waiterCallFilter === f.key
                              ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                              : 'text-zinc-400 hover:text-white hover:bg-white/5'
                          }`}
                        >
                          <span>{f.label}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            waiterCallFilter === f.key ? f.activeColor : f.inactiveColor
                          }`}>
                            {f.count}
                          </span>
                        </button>
                      ))}
                    </div>

                    {pendingCount > 0 && (
                      <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-3.5 py-1.5 rounded-xl animate-pulse">
                        <span>🚨 {pendingCount} Table Call{pendingCount > 1 ? 's' : ''} Awaiting Response</span>
                      </div>
                    )}
                  </div>

                  {displayed.length === 0 ? (
                    <div className="bg-[#18120F] border border-zinc-800 rounded-3xl p-12 text-center space-y-3 shadow-xl">
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto text-3xl shadow-inner">
                        🔔
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">No Waiter Calls Found</h3>
                      <p className="text-xs text-zinc-400 max-w-md mx-auto">
                        {waiterCallFilter === 'PENDING'
                          ? '✨ All customer table calls have been served and attended to!'
                          : 'No waiter call logs match your current filter.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {displayed.map((req) => {
                        const isPending = req.status === 'PENDING';
                        const cleanTableNum = req.tableNumber.replace(/table\s*/i, '').trim();
                        const displayTable = cleanTableNum
                          ? `${t('admin.dashboard.table')} ${cleanTableNum}`
                          : req.tableNumber;
                        const displayTime =
                          req.requestedAt === 'Just now'
                            ? t('admin.waiterCalls.justNow')
                            : req.requestedAt;

                        return (
                          <div
                            key={req.id}
                            className={`rounded-2xl p-5 space-y-4 shadow-xl transition-all border-2 flex flex-col justify-between ${
                              isPending
                                ? 'bg-[#18120F] border-amber-500/80 hover:border-amber-400 shadow-amber-500/10 animate-pulse'
                                : 'bg-[#140E0C] border-zinc-800/80 opacity-80'
                            }`}
                          >
                            <div className="space-y-3">
                              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                                <span className="font-display text-xl font-black text-white flex items-center gap-2">
                                  <span>{isPending ? '🔔' : '✅'}</span>
                                  <span className={isPending ? 'text-amber-400 uppercase tracking-wider' : 'text-zinc-300'}>
                                    {displayTable}
                                  </span>
                                </span>
                                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                  isPending
                                    ? 'text-amber-300 bg-amber-500/20 border border-amber-500/40'
                                    : 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30'
                                }`}>
                                  {displayTime}
                                </span>
                              </div>

                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs font-semibold text-zinc-300">
                                  <span>Service Status:</span>
                                  {isPending ? (
                                    <span className="text-amber-400 font-bold uppercase tracking-wide flex items-center gap-1.5">
                                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                                      Pending Waiter
                                    </span>
                                  ) : (
                                    <span className="text-emerald-400 font-bold uppercase tracking-wide flex items-center gap-1">
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      Served & Completed
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs text-zinc-300 font-medium">
                                  {t('admin.waiterCalls.needAssistance')}
                                </p>
                              </div>
                            </div>

                            {isPending ? (
                              <div className="flex items-center gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={() => handleMarkServed(req.id)}
                                  className="flex-1 py-3 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                                >
                                  <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                                  <span>{t('admin.waiterCalls.markAsServed')}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => playWaiterAlarmSound()}
                                  className="p-3 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-400 rounded-xl transition-all cursor-pointer"
                                  title={t('admin.waiterCalls.replayAlarm')}
                                >
                                  <Volume2 className="w-4 h-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="text-center py-2.5 bg-zinc-900/50 rounded-xl border border-zinc-800/50 text-xs font-bold text-zinc-500">
                                Served & Resolved
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </div>
        )}

        {/* ─── TAB 8: CASHIER & POS ────────────────────────────────────────────── */}
        {activeTab === 'cashier' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h1 className="font-display text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl shadow-lg">
                    🪙
                  </div>
                  <span>{t('admin.cashier.title' as any) || 'Cashier POS & Bottle Lid Token Station'}</span>
                </h1>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  {t('admin.cashier.subtitle' as any) || 'Assign starting credit, record item sales, issue physical bottle lid tokens, and settle daily audit balances.'}
                </p>
              </div>
            </div>

            {posNotification && (
              <div className="p-4 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-300 font-bold text-xs flex items-center gap-3 animate-in fade-in shadow-xl">
                <span className="text-lg">🪙</span>
                <span className="flex-1">{posNotification}</span>
                <button onClick={() => setPosNotification(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Active Waiters Credit Bar */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-500" />
                  <span>Select Active Waiter to Issue Tokens</span>
                </h3>
                <span className="text-xs text-zinc-400 font-medium">Click waiter to select</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {waiters.filter((w) => w.status === 'ACTIVE').map((w) => {
                  const isSelected = selectedWaiterId === w.id;
                  return (
                    <div
                      key={w.id}
                      onClick={() => setSelectedWaiterId(w.id)}
                      className={`p-4 rounded-2xl border-2 transition-all cursor-pointer relative overflow-hidden shadow-xl ${
                        isSelected
                          ? 'bg-[#221A16] border-amber-500 shadow-amber-500/10 scale-[1.02]'
                          : 'bg-[#18120F] border-white/5 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-xs font-black flex items-center justify-center">
                            {w.code}
                          </span>
                          <div>
                            <h4 className="font-bold text-white text-sm">{w.name}</h4>
                            <p className="text-[10px] text-zinc-400">{w.phone || 'No phone'}</p>
                          </div>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleOpenSetCredit(w); }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold transition-all"
                        >
                          Set Credit
                        </button>
                      </div>

                      <div className="mt-3 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-[10px] text-zinc-400 uppercase font-bold">Daily Starting</p>
                          <p className="font-mono font-bold text-zinc-200">{w.dailyCredit.toLocaleString()} ETB</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-zinc-400 uppercase font-bold">Available Credit</p>
                          <p className="font-mono font-extrabold text-amber-400">{w.currentCredit.toLocaleString()} ETB</p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* POS Menu Item Selector */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-amber-500" />
                    <span>Bottle Lid Token POS</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Click any item to record a sale, issue a bottle lid token, and deduct the price from waiter credit.</p>
                </div>
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search items..."
                    className="pl-9 pr-4 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {MENU_ITEMS
                  .filter((item) => !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#18120F] border border-white/5 rounded-2xl p-4 space-y-3 hover:border-amber-500/40 transition-all flex flex-col justify-between shadow-xl group"
                    >
                      <div className="space-y-2">
                        <div className="relative h-28 w-full rounded-xl overflow-hidden bg-black/40 border border-white/5">
                          <Image src={item.image} alt={item.name} fill className="object-cover group-hover:scale-105 transition-transform" />
                          <div className="absolute top-2 right-2 bg-black/80 backdrop-blur-md px-2 py-0.5 rounded-lg text-amber-400 font-mono text-xs font-extrabold border border-amber-500/30">
                            {item.price} ETB
                          </div>
                        </div>
                        <h4 className="font-extrabold text-white text-sm truncate">{item.name}</h4>
                        <p className="text-[11px] text-zinc-400 line-clamp-2">{item.description}</p>
                      </div>

                      <button
                        onClick={() => handleRecordSale(item)}
                        className="w-full py-2.5 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                      >
                        <span>🪙 Issue Token ({item.price} ETB)</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Live Daily Audit Board */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <div>
                <h3 className="font-display text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <Coins className="w-6 h-6 text-amber-500" />
                  <span>Live Daily Audit Board</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-1">Track starting credit, items issued, total value, remaining credit, payments, and settlements.</p>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#18120F] shadow-2xl">
                <table className="w-full text-left text-xs text-white">
                  <thead className="bg-[#221A16] border-b border-white/10 uppercase text-[10px] font-extrabold text-amber-400 tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Waiter</th>
                      <th className="py-3 px-4">Starting Credit</th>
                      <th className="py-3 px-4">Items Taken</th>
                      <th className="py-3 px-4">Total Value</th>
                      <th className="py-3 px-4">Remaining Credit</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-medium">
                    {auditData.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-zinc-500 text-xs font-medium">
                          No audit data available for today. Start issuing tokens to see records here.
                        </td>
                      </tr>
                    ) : auditData.map((item) => {
                      const isSettled = item.settlementStatus === 'SETTLED';
                      return (
                        <tr key={item.waiterId} className="hover:bg-white/5 transition-colors">
                          <td className="py-3.5 px-4 font-bold">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-mono text-[10px] font-bold">
                                {item.waiterCode}
                              </span>
                              <p className="text-white font-bold">{item.waiterName}</p>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">{item.startingCredit.toLocaleString()} ETB</td>
                          <td className="py-3.5 px-4 font-mono">🪙 {item.itemsTakenCount} tokens</td>
                          <td className="py-3.5 px-4 font-mono font-extrabold text-amber-400">{item.totalValue.toLocaleString()} ETB</td>
                          <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">{item.remainingCredit.toLocaleString()} ETB</td>
                          <td className="py-3.5 px-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              isSettled
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                            }`}>
                              {isSettled ? <CheckCircle className="w-3 h-3" /> : '⏳'}
                              <span>{isSettled ? 'SETTLED' : 'OPEN'}</span>
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <button
                              onClick={() => handleOpenSettle(item)}
                              className="px-3.5 py-1.5 rounded-xl bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs transition-all cursor-pointer shadow-md"
                            >
                              Settle & Close
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ─── MODALS ───────────────────────────────────────────────────────────── */}

      {/* SET STARTING CREDIT MODAL */}
      {isCreditModalOpen && creditWaiter && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                Give Starting Credit — {creditWaiter.name} ({creditWaiter.code})
              </h3>
              <button onClick={() => setIsCreditModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCredit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300">Daily Starting Credit (ETB)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={creditInput}
                  onChange={(e) => setCreditInput(e.target.value)}
                  placeholder="5000"
                  className="w-full mt-1 p-3 rounded-xl bg-zinc-900 border border-amber-500/40 text-amber-400 font-mono text-lg font-bold focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-bold uppercase shadow-lg"
                >
                  Update Credit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DAILY SETTLEMENT MODAL */}
      {isSettleModalOpen && settleAuditItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                Settle Balance — {settleAuditItem.waiterName} ({settleAuditItem.waiterCode})
              </h3>
              <button onClick={() => setIsSettleModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettle} className="space-y-4 text-xs">
              <div className="bg-zinc-900 p-3.5 rounded-xl border border-white/5 space-y-2">
                <div className="flex justify-between text-zinc-300">
                  <span>Starting Credit:</span>
                  <span className="font-mono font-bold text-white">{settleAuditItem.startingCredit.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Total Bottle Lid Tokens Issued:</span>
                  <span className="font-mono font-bold text-amber-400">🪙 {settleAuditItem.itemsTakenCount} items</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Expected Total Value Sold:</span>
                  <span className="font-mono font-extrabold text-amber-400">{settleAuditItem.totalValue.toLocaleString()} ETB</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">Cash Amount Collected (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    value={settleCash}
                    onChange={(e) => setSettleCash(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-emerald-400 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300">Bank Transfer Amount (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    value={settleTransfer}
                    onChange={(e) => setSettleTransfer(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sky-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300">Audit Notes</label>
                <textarea
                  rows={2}
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  placeholder="Optional audit remarks..."
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSettleModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 text-zinc-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase shadow-lg"
                >
                  Confirm Settlement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* HIGH-RES SCREENSHOT PREVIEW MODAL */}
      {previewScreenshot && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-sky-500/40 rounded-2xl p-5 max-w-2xl w-full space-y-4 text-white shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-lg font-bold text-sky-400 flex items-center gap-2">
                <span>🏦 Bank Transfer Confirmation Screenshot</span>
              </h3>
              <button
                onClick={() => setPreviewScreenshot(null)}
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full max-h-[70vh] flex items-center justify-center overflow-auto rounded-xl bg-black/60 p-2 border border-white/5">
              <img src={previewScreenshot} alt="Bank Transfer Confirmation" className="max-h-[65vh] w-auto object-contain rounded-lg shadow-2xl" />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setPreviewScreenshot(null)}
                className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-extrabold uppercase shadow-lg cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      <LogoutConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          setIsLogoutModalOpen(false);
          cashierApi.settleDay('', 0, 0).catch(() => {});
          if (onExit) onExit();
        }}
      />
    </div>
  );
};
