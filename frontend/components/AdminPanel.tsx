'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  LayoutGrid,
  Utensils,
  Grid,
  Store,
  BarChart3,
  Plus,
  Settings,
  LogOut,
  Search,
  Pencil,
  Eye,
  EyeOff,
  Trash2,
  X,
  Coffee,
  CheckCircle2,
  TrendingUp,
  Users,
  QrCode,
  DollarSign,
  ArrowLeft,
  ShoppingCart,
  Lightbulb,
  MoreHorizontal,
  Star,
  Printer,
  Download,
  Link as LinkIcon,
  ArrowUp,
  ArrowDown,
  Tag,
  Bell,
  Upload,
  Volume2,
  VolumeX,
  Sparkles,
  Coins,
  UserCheck,
  Receipt,
  Wallet,
  CreditCard,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { TableQrCard } from './TableQrCard';
import { TableQrCardGeneratorModal } from './TableQrCardGeneratorModal';
import { DeleteConfirmationModal } from './DeleteConfirmationModal';
import { LogoutConfirmationModal } from './LogoutConfirmationModal';
import { DailyAuditTable } from './DailyAuditTable';
import { QRCodeSVG } from 'qrcode.react';
import { MenuItem } from '@/data/menu';
import { ADMIN_NAV_ITEMS, NavTab } from '@/config/navigation';
import { MobileNav } from '@/components/MobileNav';
import { DateRangeSelector } from '@/components/DateRangeSelector';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageSelector } from '@/components/LanguageSelector';
import { WaiterRequest } from '@/app/page';
import { playWaiterAlarmSound } from '@/lib/audio';
import { categoriesApi, tablesApi, settingsApi, menuItemsApi, waitersApi, cashierApi, authApi, ApiWaiter, ApiDailyAuditItem, ApiCashierAnalytics } from '@/lib/api';

export interface CategoryItem {
  id: string;
  name: string;
  icon: string;
  description: string;
  status: 'VISIBLE' | 'HIDDEN';
}

export interface TableItem {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE';
}

interface AdminPanelProps {
  menuItems: MenuItem[];
  onUpdateMenuItems: (items: MenuItem[]) => void;
  onExitAdmin: () => void;
  waiterRequests?: WaiterRequest[];
  onMarkServed?: (id: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  menuItems,
  onUpdateMenuItems,
  onExitAdmin,
  waiterRequests = [],
  onMarkServed,
}) => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [timeFilter, setTimeFilter] = useState<'Today' | 'Week' | 'Month' | 'Year'>('Month');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('All Categories');
  const [waiterFilter, setWaiterFilter] = useState<'ALL' | 'PENDING' | 'SERVED'>('PENDING');

  // QR Studio Modal State
  const [isQrStudioModalOpen, setIsQrStudioModalOpen] = useState(false);
  const [selectedQrStudioTableId, setSelectedQrStudioTableId] = useState<string>('TBL-012');

  // Delete Confirmation Modal State
  const [deleteConfirmState, setDeleteConfirmState] = useState<{
    isOpen: boolean;
    title?: string;
    message?: string;
    itemName?: string;
    onConfirm?: () => void;
  }>({
    isOpen: false,
  });

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Waiter & Cashier Workflow States
  const [waitersList, setWaitersList] = useState<ApiWaiter[]>([
    { id: 'w1', name: 'Abebe Kebede', code: 'W-101', phone: '+251 91 111 2222', status: 'ACTIVE', dailyCredit: 5000, currentCredit: 4250, createdAt: '', updatedAt: '' },
    { id: 'w2', name: 'Tigist Alemu', code: 'W-102', phone: '+251 91 333 4444', status: 'ACTIVE', dailyCredit: 5000, currentCredit: 3800, createdAt: '', updatedAt: '' },
    { id: 'w3', name: 'Dawit Bekele', code: 'W-103', phone: '+251 91 555 6666', status: 'ACTIVE', dailyCredit: 3000, currentCredit: 3000, createdAt: '', updatedAt: '' },
  ]);
  const [dailyAuditList, setDailyAuditList] = useState<ApiDailyAuditItem[]>([]);
  const [cashierAnalyticsData, setCashierAnalyticsData] = useState<ApiCashierAnalytics | null>(null);
  const [selectedCashierWaiterId, setSelectedCashierWaiterId] = useState<string>('w1');

  // Waiter Registration Modal State
  const [isWaiterModalOpen, setIsWaiterModalOpen] = useState(false);
  const [editingWaiter, setEditingWaiter] = useState<ApiWaiter | null>(null);
  const [waiterFormName, setWaiterFormName] = useState('');
  const [waiterFormCode, setWaiterFormCode] = useState('');
  const [waiterFormPhone, setWaiterFormPhone] = useState('');
  const [waiterFormCredit, setWaiterFormCredit] = useState('5000');
  const [waiterFormStatus, setWaiterFormStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // Set Credit Modal State
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);
  const [creditModalWaiter, setCreditModalWaiter] = useState<ApiWaiter | null>(null);
  const [creditInputAmount, setCreditInputAmount] = useState('5000');

  // POS Token Notification
  const [posNotification, setPosNotification] = useState<string | null>(null);

  // Settlement Modal State
  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [settleModalItem, setSettleModalItem] = useState<ApiDailyAuditItem | null>(null);
  const [settleCashAmount, setSettleCashAmount] = useState('0');
  const [settleTransferAmount, setSettleTransferAmount] = useState('0');
  const [settleNotes, setSettleNotes] = useState('');

  const refreshWaitersAndAudit = async () => {
    try {
      const waitersData = await waitersApi.list();
      if (waitersData && waitersData.length > 0) {
        setWaitersList(waitersData);
        if (!selectedCashierWaiterId) {
          setSelectedCashierWaiterId(waitersData[0].id);
        }
      }
      const auditData = await cashierApi.dailyAudit();
      if (auditData) {
        setDailyAuditList(auditData);
      }
      const periodKey = (timeFilter === 'Today' ? 'today' : timeFilter === 'Week' ? 'week' : timeFilter === 'Month' ? 'month' : 'year') as any;
      const analyticsRes = await cashierApi.analytics(periodKey);
      if (analyticsRes) {
        setCashierAnalyticsData(analyticsRes);
      }
    } catch {
      // Backend fallback
    }
  };

  useEffect(() => {
    refreshWaitersAndAudit();
  }, [timeFilter]);

  // Waiter Handlers
  const handleOpenAddWaiter = () => {
    setEditingWaiter(null);
    setWaiterFormName('');
    setWaiterFormCode(`W-${Math.floor(100 + Math.random() * 900)}`);
    setWaiterFormPhone('');
    setWaiterFormCredit('5000');
    setWaiterFormStatus('ACTIVE');
    setIsWaiterModalOpen(true);
  };

  const handleOpenEditWaiter = (w: ApiWaiter) => {
    setEditingWaiter(w);
    setWaiterFormName(w.name);
    setWaiterFormCode(w.code);
    setWaiterFormPhone(w.phone || '');
    setWaiterFormCredit(w.dailyCredit.toString());
    setWaiterFormStatus(w.status);
    setIsWaiterModalOpen(true);
  };

  const handleSaveWaiter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: waiterFormName,
        code: waiterFormCode,
        phone: waiterFormPhone,
        dailyCredit: parseFloat(waiterFormCredit) || 0,
        status: waiterFormStatus,
      };

      if (editingWaiter) {
        await waitersApi.update(editingWaiter.id, payload);
      } else {
        await waitersApi.create(payload);
      }
      setIsWaiterModalOpen(false);
      refreshWaitersAndAudit();
    } catch (err: any) {
      alert(err.message || 'Failed to save waiter account');
    }
  };

  const handleDeleteWaiter = (w: ApiWaiter) => {
    setDeleteConfirmState({
      isOpen: true,
      title: t('admin.deleteModal.title' as any) || 'Delete Confirmation',
      message: `Are you sure you want to delete waiter account "${w.name}" (${w.code})?`,
      itemName: `${w.name} (${w.code})`,
      onConfirm: async () => {
        try {
          await waitersApi.delete(w.id);
          refreshWaitersAndAudit();
          setDeleteConfirmState({ isOpen: false });
        } catch (err: any) {
          alert(err.message || 'Failed to delete waiter');
        }
      },
    });
  };

  // Cashier Handlers
  const handleOpenSetCredit = (w: ApiWaiter) => {
    setCreditModalWaiter(w);
    setCreditInputAmount(w.dailyCredit.toString() || '5000');
    setIsCreditModalOpen(true);
  };

  const handleSaveCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!creditModalWaiter) return;
    try {
      const amount = parseFloat(creditInputAmount) || 0;
      await waitersApi.setCredit(creditModalWaiter.id, amount);
      setIsCreditModalOpen(false);
      refreshWaitersAndAudit();
    } catch (err: any) {
      alert(err.message || 'Failed to update credit');
    }
  };

  const handleIssueToken = async (item: MenuItem, qty = 1) => {
    const targetWaiterId = selectedCashierWaiterId || (waitersList.length > 0 ? waitersList[0].id : '');
    if (!targetWaiterId) {
      alert('Please register or select an active waiter first.');
      return;
    }

    const waiter = waitersList.find((w) => w.id === targetWaiterId);
    if (!waiter) return;

    const totalPrice = item.price * qty;
    if (waiter.currentCredit < totalPrice) {
      alert(`Insufficient credit for ${waiter.name}! Required: ${totalPrice} ETB, Available: ${waiter.currentCredit} ETB.`);
      return;
    }

    try {
      await cashierApi.issueToken(targetWaiterId, item.id, qty);
      setPosNotification(`🪙 Token Issued! ${qty}x ${item.name} given to ${waiter.name} (${waiter.code}). Item value of ${totalPrice} ETB deducted from credit.`);
      setTimeout(() => setPosNotification(null), 5000);
      refreshWaitersAndAudit();
    } catch (err: any) {
      // Local state fallback if backend server isn't reachable
      setWaitersList((prev) =>
        prev.map((w) =>
          w.id === targetWaiterId
            ? { ...w, currentCredit: Math.max(0, w.currentCredit - totalPrice) }
            : w
        )
      );
      setPosNotification(`🪙 Token Issued! ${qty}x ${item.name} given to ${waiter.name} (${waiter.code}).`);
      setTimeout(() => setPosNotification(null), 5000);
    }
  };

  const handleOpenSettleDay = (item: ApiDailyAuditItem) => {
    setSettleModalItem(item);
    setSettleCashAmount(item.cashCollected.toString());
    setSettleTransferAmount(item.transferCollected.toString());
    setSettleNotes('');
    setIsSettleModalOpen(true);
  };

  const handleSaveSettleDay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settleModalItem) return;
    try {
      const cash = parseFloat(settleCashAmount) || 0;
      const transfer = parseFloat(settleTransferAmount) || 0;
      await cashierApi.settleDay(settleModalItem.waiterId, cash, transfer, settleNotes);
      setIsSettleModalOpen(false);
      refreshWaitersAndAudit();
    } catch (err: any) {
      alert(err.message || 'Failed to settle daily audit');
    }
  };

  // Waiter Alarm Sound State & Auto-play effect
  const [soundEnabled, setSoundEnabled] = useState(true);
  const prevPendingCountRef = useRef<number>(
    waiterRequests.filter((r) => r.status === 'PENDING').length
  );

  useEffect(() => {
    const pendingCount = waiterRequests.filter((r) => r.status === 'PENDING').length;
    if (pendingCount > prevPendingCountRef.current) {
      if (soundEnabled) {
        playWaiterAlarmSound();
      }
    }
    prevPendingCountRef.current = pendingCount;
  }, [waiterRequests, soundEnabled]);

  useEffect(() => {
    async function loadAdminBackendData() {
      try {
        const apiCats = await categoriesApi.list();
        if (apiCats && apiCats.length > 0) {
          setCategories(
            apiCats.map((c) => ({
              id: c.id,
              name: c.name,
              icon: c.icon,
              description: c.description ?? '',
              status: c.status,
            }))
          );
        }
      } catch {
        // Fallback to static initial state
      }

      try {
        const apiTables = await tablesApi.list();
        if (apiTables && apiTables.length > 0) {
          setTables(
            apiTables.map((t) => ({
              id: t.id,
              name: t.name,
              location: t.location,
              status: t.status,
            }))
          );
        }
      } catch {
        // Fallback to static initial state
      }
    }

    loadAdminBackendData();
  }, []);

  // Image input mode for item modal ('upload' | 'url')
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');

  // Modal for Add/Edit item
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form states for item
  const [formName, setFormName] = useState('');
  const [formNameEn, setFormNameEn] = useState('');
  const [formNameOm, setFormNameOm] = useState('');
  const [formNameAm, setFormNameAm] = useState('');
  const [formCategory, setFormCategory] = useState('Coffee');
  const [formSubType, setFormSubType] = useState('Hot');
  const [formPrice, setFormPrice] = useState('120');
  const [formDescription, setFormDescription] = useState('');
  const [formDescEn, setFormDescEn] = useState('');
  const [formDescOm, setFormDescOm] = useState('');
  const [formDescAm, setFormDescAm] = useState('');
  const [formImage, setFormImage] = useState('https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=800&auto=format&fit=crop');
  const [formStatus, setFormStatus] = useState<'AVAILABLE' | 'HIDDEN'>('AVAILABLE');
  const [formIsFeatured, setFormIsFeatured] = useState(true);

  // Table Management state matching screenshot
  const [tables, setTables] = useState<TableItem[]>([
    { id: 'TBL-001', name: 'Table 01', location: 'Main Dining Room', status: 'ACTIVE' },
    { id: 'TBL-002', name: 'Table 02', location: 'Main Dining Room', status: 'ACTIVE' },
    { id: 'TBL-012', name: 'Table 12', location: 'Patio Deck', status: 'INACTIVE' },
    { id: 'TBL-014', name: 'Table 14', location: 'Window Seating', status: 'ACTIVE' },
  ]);

  // Modal state for Add/Edit Table
  const [isTableModalOpen, setIsTableModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<TableItem | null>(null);
  const [tableName, setTableName] = useState('');
  const [tableLocation, setTableLocation] = useState('Main Dining Room');
  const [tableCodeId, setTableCodeId] = useState('TBL-005');
  const [tableStatus, setTableStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // Categories Management State
  const [categories, setCategories] = useState<CategoryItem[]>([
    { id: 'cat-1', name: 'Coffee', icon: '☕', description: 'Espresso, Cappuccino, Lattes & Special House Roasts', status: 'VISIBLE' },
    { id: 'cat-2', name: 'Tea', icon: '🍵', description: 'Artisanal Green, Black, Herbal & Matcha Teas', status: 'VISIBLE' },
    { id: 'cat-3', name: 'Cake', icon: '🍰', description: 'Fresh Torts, Truffle Slices & Gourmet Cheesecakes', status: 'VISIBLE' },
    { id: 'cat-4', name: 'Food', icon: '🍔', description: 'Craft Sandwiches, Paninis, Burgers & Savory Snacks', status: 'VISIBLE' },
    { id: 'cat-5', name: 'Juice', icon: '🥤', description: 'Fresh Pressed Fruit Juices, Cold Brews & Smoothies', status: 'VISIBLE' },
    { id: 'cat-6', name: 'Breakfast', icon: '🥐', description: 'Butter Croissants, Avocado Toast & Morning Bowls', status: 'VISIBLE' },
    { id: 'cat-7', name: 'Special Offers', icon: '⭐', description: 'Seasonal Combos, House Blends & Daily Specials', status: 'VISIBLE' },
  ]);

  // Modal State for Add/Edit Category
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [catName, setCatName] = useState('');
  const [catIcon, setCatIcon] = useState('☕');
  const [catDescription, setCatDescription] = useState('');
  const [catStatus, setCatStatus] = useState<'VISIBLE' | 'HIDDEN'>('VISIBLE');

  // Category Action Handlers
  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setCatName('');
    setCatIcon('☕');
    setCatDescription('');
    setCatStatus('VISIBLE');
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatIcon(cat.icon);
    setCatDescription(cat.description);
    setCatStatus(cat.status);
    setIsCategoryModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: catName || 'New Category',
      icon: catIcon || '☕',
      description: catDescription || 'Fresh offerings',
      status: catStatus,
    };

    if (editingCategory) {
      setCategories(
        categories.map((c) =>
          c.id === editingCategory.id ? { ...c, ...payload } : c
        )
      );
      categoriesApi.update(editingCategory.id, payload).catch(() => {});
    } else {
      const newCat: CategoryItem = {
        id: `cat-${Date.now()}`,
        ...payload,
      };
      setCategories([...categories, newCat]);
      categoriesApi.create(payload).catch(() => {});
    }
    setIsCategoryModalOpen(false);
  };

  const handleDeleteCategory = (id: string) => {
    const cat = categories.find((c) => c.id === id);
    setDeleteConfirmState({
      isOpen: true,
      title: t('admin.deleteModal.title' as any) || 'Delete Confirmation',
      message: t('admin.categoriesMgmt.confirmDelete' as any) || 'Are you sure you want to delete this category?',
      itemName: cat?.name,
      onConfirm: () => {
        setCategories(categories.filter((c) => c.id !== id));
        categoriesApi.delete(id).catch(() => {});
        setIsCategoryModalOpen(false);
        setDeleteConfirmState({ isOpen: false });
      },
    });
  };

  const handleToggleCategoryStatus = (id: string) => {
    const target = categories.find((c) => c.id === id);
    if (!target) return;
    const newStatus = target.status === 'VISIBLE' ? 'HIDDEN' : 'VISIBLE';
    setCategories(
      categories.map((c) =>
        c.id === id ? { ...c, status: newStatus } : c
      )
    );
    categoriesApi.update(id, { status: newStatus }).catch(() => {});
  };

  const handleMoveCategory = (index: number, direction: 'UP' | 'DOWN') => {
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= categories.length) return;
    const newCategories = [...categories];
    const temp = newCategories[index];
    newCategories[index] = newCategories[targetIndex];
    newCategories[targetIndex] = temp;
    setCategories(newCategories);
  };

  // Dynamic Categories filter list for Menu Management
  const categoriesList = ['All Categories', ...categories.filter((c) => c.status === 'VISIBLE').map((c) => c.name)];

  // Dynamic analytics data per time frame (Today, Week, Month, Year)
  const analyticsTimeData = {
    Today: {
      menuViews: '248',
      menuViewsChange: '↗ 18%',
      productViews: '412',
      productViewsChange: '↗ 14%',
      cartAdditions: '89',
      cartAdditionsChange: '↗ 5%',
      cartViews: '54',
      cartViewsChange: '↗ 12%',
      // Compare periods data
      compareCurrentLabel: 'Today',
      comparePreviousLabel: 'Yesterday',
      customerActivityCurrent: '842',
      customerActivityPrevious: '710',
      customerActivityChange: '↑ 18.5%',
      menuViewsPrev: '210',
      productViewsPrev: '361',
      cartAdditionsPrev: '85',
      cartViewsPrev: '48',
      chartLabels: ['8 AM', '10 AM', '12 PM', '2 PM', '4 PM', '6 PM'],
      chartPath: 'M 20,160 Q 80,120 130,80 T 250,110 T 350,50 T 450,30',
      chartGradientPath: 'M 20,160 Q 80,120 130,80 T 250,110 T 350,50 T 450,30 L 450,200 L 20,200 Z',
      points: [
        { cx: 20, cy: 160 },
        { cx: 100, cy: 120 },
        { cx: 180, cy: 80 },
        { cx: 270, cy: 110 },
        { cx: 360, cy: 50 },
        { cx: 440, cy: 30 },
      ],
      popularCoffee: '62%',
      popularPastries: '24%',
      popularMerch: '14%',
      donut1Dash: '147 238',
      donut1Offset: '0',
      donut2Dash: '57 238',
      donut2Offset: '-150',
      donut3Dash: '33 238',
      donut3Offset: '-210',
      insightTitle: "Today's Peak Hours",
      insightText: 'Highest traffic recorded between 8 AM and 10 AM. Morning espresso orders are up 18%.',
    },
    Week: {
      menuViews: '1,284',
      menuViewsChange: '↗ 12%',
      productViews: '2,843',
      productViewsChange: '↗ 8%',
      cartAdditions: '742',
      cartAdditionsChange: '↘ 3%',
      cartViews: '381',
      cartViewsChange: '↗ 15%',
      // Compare periods data
      compareCurrentLabel: 'This Week',
      comparePreviousLabel: 'Last Week',
      customerActivityCurrent: '4,820',
      customerActivityPrevious: '3,950',
      customerActivityChange: '↑ 22%',
      menuViewsPrev: '1,146',
      productViewsPrev: '2,632',
      cartAdditionsPrev: '765',
      cartViewsPrev: '331',
      chartLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      chartPath: 'M 20,150 Q 80,110 130,120 T 250,90 T 350,110 T 450,20',
      chartGradientPath: 'M 20,150 Q 80,110 130,120 T 250,90 T 350,110 T 450,20 L 450,200 L 20,200 Z',
      points: [
        { cx: 20, cy: 150 },
        { cx: 100, cy: 118 },
        { cx: 180, cy: 102 },
        { cx: 270, cy: 108 },
        { cx: 360, cy: 60 },
        { cx: 440, cy: 30 },
      ],
      popularCoffee: '58%',
      popularPastries: '28%',
      popularMerch: '14%',
      donut1Dash: '138 238',
      donut1Offset: '0',
      donut2Dash: '67 238',
      donut2Offset: '-142',
      donut3Dash: '33 238',
      donut3Offset: '-212',
      insightTitle: 'Weekly Highlight',
      insightText: 'Friday and Saturday saw a 24% surge in specialty cold brew and pastry combos.',
    },
    Month: {
      menuViews: '5,920',
      menuViewsChange: '↗ 22%',
      productViews: '11,450',
      productViewsChange: '↗ 15%',
      cartAdditions: '3,180',
      cartAdditionsChange: '↗ 9%',
      cartViews: '1,640',
      cartViewsChange: '↗ 18%',
      // Compare periods data
      compareCurrentLabel: 'This Month',
      comparePreviousLabel: 'Last Month',
      customerActivityCurrent: '18,450',
      customerActivityPrevious: '15,120',
      customerActivityChange: '↑ 22%',
      menuViewsPrev: '4,850',
      productViewsPrev: '9,950',
      cartAdditionsPrev: '2,910',
      cartViewsPrev: '1,390',
      chartLabels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
      chartPath: 'M 20,140 Q 80,95 130,110 T 250,60 T 350,40 T 450,15',
      chartGradientPath: 'M 20,140 Q 80,95 130,110 T 250,60 T 350,40 T 450,15 L 450,200 L 20,200 Z',
      points: [
        { cx: 20, cy: 140 },
        { cx: 100, cy: 95 },
        { cx: 180, cy: 110 },
        { cx: 270, cy: 60 },
        { cx: 360, cy: 40 },
        { cx: 440, cy: 15 },
      ],
      popularCoffee: '55%',
      popularPastries: '30%',
      popularMerch: '15%',
      donut1Dash: '131 238',
      donut1Offset: '0',
      donut2Dash: '71 238',
      donut2Offset: '-135',
      donut3Dash: '36 238',
      donut3Offset: '-210',
      insightTitle: 'Monthly Growth',
      insightText: 'Total menu engagement increased by 22%. Tableside QR ordering drove 65% of orders.',
    },
    Year: {
      menuViews: '68,400',
      menuViewsChange: '↗ 34%',
      productViews: '142,800',
      productViewsChange: '↗ 28%',
      cartAdditions: '38,200',
      cartAdditionsChange: '↗ 19%',
      cartViews: '19,800',
      cartViewsChange: '↗ 25%',
      // Compare periods data
      compareCurrentLabel: 'This Year',
      comparePreviousLabel: 'Last Year',
      customerActivityCurrent: '215,600',
      customerActivityPrevious: '162,100',
      customerActivityChange: '↑ 33%',
      menuViewsPrev: '51,000',
      productViewsPrev: '111,500',
      cartAdditionsPrev: '32,100',
      cartViewsPrev: '15,800',
      chartLabels: ['Q1', 'Q2', 'Q3', 'Q4'],
      chartPath: 'M 20,170 Q 120,130 220,90 T 350,50 T 450,10',
      chartGradientPath: 'M 20,170 Q 120,130 220,90 T 350,50 T 450,10 L 450,200 L 20,200 Z',
      points: [
        { cx: 20, cy: 170 },
        { cx: 150, cy: 130 },
        { cx: 260, cy: 90 },
        { cx: 360, cy: 50 },
        { cx: 440, cy: 10 },
      ],
      popularCoffee: '60%',
      popularPastries: '25%',
      popularMerch: '15%',
      donut1Dash: '142 238',
      donut1Offset: '0',
      donut2Dash: '60 238',
      donut2Offset: '-145',
      donut3Dash: '36 238',
      donut3Offset: '-208',
      insightTitle: 'Yearly Milestone',
      insightText: 'Annual digital menu interactions reached 68,400 sessions across all café dining areas.',
    },
  };

  // Table Modal Handlers
  const handleOpenAddTable = () => {
    setEditingTable(null);
    const nextNum = tables.length + 1;
    const numStr = nextNum < 10 ? `0${nextNum}` : `${nextNum}`;
    setTableName(`Table ${numStr}`);
    setTableLocation('Main Dining Room');
    setTableCodeId(`TBL-0${nextNum}`);
    setTableStatus('ACTIVE');
    setIsTableModalOpen(true);
  };

  const handleOpenEditTable = (tbl: TableItem) => {
    setEditingTable(tbl);
    setTableName(tbl.name);
    setTableLocation(tbl.location);
    setTableCodeId(tbl.id);
    setTableStatus(tbl.status);
    setIsTableModalOpen(true);
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTable) {
      setTables(
        tables.map((t) =>
          t.id === editingTable.id
            ? {
                ...t,
                name: tableName,
                location: tableLocation,
                id: tableCodeId,
                status: tableStatus,
              }
            : t
        )
      );
    } else {
      setTables([
        ...tables,
        {
          id: tableCodeId || `TBL-${Date.now().toString().slice(-3)}`,
          name: tableName || 'New Table',
          location: tableLocation || 'Main Dining Room',
          status: tableStatus,
        },
      ]);
    }
    setIsTableModalOpen(false);
  };

  const handleDeleteTable = (id: string) => {
    const tbl = tables.find((t) => t.id === id);
    const tblName = tbl ? `${tbl.name} (${tbl.id})` : undefined;
    setDeleteConfirmState({
      isOpen: true,
      title: t('admin.deleteModal.title' as any) || 'Delete Confirmation',
      message: t('admin.tablesMgmt.confirmDelete' as any) || 'Are you sure you want to delete this table?',
      itemName: tblName,
      onConfirm: () => {
        setTables(tables.filter((t) => t.id !== id));
        tablesApi.delete(id).catch(() => {});
        setIsTableModalOpen(false);
        setDeleteConfirmState({ isOpen: false });
      },
    });
  };

  // QR Code Actions
  const handleDownloadSingleQR = (table: TableItem) => {
    const svgElement = document.getElementById(`qr-svg-${table.id}`);
    if (svgElement) {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const URL = window.URL || window.webkitURL || window;
      const blobURL = URL.createObjectURL(svgBlob);
      const image = new window.Image();
      image.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 320;
        canvas.height = 320;
        const context = canvas.getContext('2d');
        if (context) {
          context.fillStyle = '#241C18';
          context.fillRect(0, 0, 320, 320);
          context.drawImage(image, 35, 35, 250, 250);
          const png = canvas.toDataURL('image/png');
          const downloadLink = document.createElement('a');
          downloadLink.href = png;
          downloadLink.download = `${table.name.replace(/\s+/g, '_')}_${table.id}_QR.png`;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        }
      };
      image.src = blobURL;
    } else {
      alert(`QR code for ${table.name} is inactive or not rendered.`);
    }
  };

  const handlePrintSingleQR = (table: TableItem) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const cleanNum = table.name.replace(/^table\s*/i, '').trim() || table.id;
      const targetUrl = `${baseUrl}/?table=${encodeURIComponent(cleanNum)}`;

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Print Physical Table Card - Artisan Café Table ${cleanNum}</title>
            <style>
              @page { size: A5 portrait; margin: 0; }
              body {
                margin: 0; padding: 0; background-color: #110d0b;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                display: flex; align-items: center; justify-content: center; min-height: 100vh;
                -webkit-print-color-adjust: exact; print-color-adjust: exact;
              }
              .card-container {
                width: 148mm; height: 210mm; background-color: #1a1512; color: #ffffff;
                padding: 12mm 10mm; box-sizing: border-box; display: flex; flex-direction: column;
                justify-content: space-between; text-align: center; position: relative;
                border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12mm; margin: auto; overflow: hidden;
              }
              .inner-frame {
                position: absolute; top: 5mm; left: 5mm; right: 5mm; bottom: 5mm;
                border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 9mm; pointer-events: none;
              }
              .logo-badge {
                width: 14mm; height: 14mm; border-radius: 4mm; background-color: #281e18;
                border: 1px solid rgba(255, 255, 255, 0.15); margin: 0 auto 3mm auto;
                display: flex; align-items: center; justify-content: center; font-size: 8mm;
              }
              .title { font-size: 6.5mm; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; color: #ffffff; margin: 0; }
              .divider { width: 15mm; height: 0.6mm; background-color: #c8791f; margin: 3mm auto; border-radius: 1mm; }
              .header-msg { font-size: 4.8mm; font-weight: 800; color: #ffffff; line-height: 1.25; margin: 2mm 0 1mm 0; }
              .sub-msg { font-size: 3.2mm; color: #d4cfc9; text-transform: uppercase; letter-spacing: 0.5px; }
              .qr-box { background-color: #ffffff; padding: 4.5mm; border-radius: 5mm; display: inline-block; margin: 3mm auto; box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
              .qr-box img { width: 48mm; height: 48mm; display: block; }
              .action-tag { font-size: 3.2mm; font-weight: 700; color: #d4cfc9; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 2mm; }
              .dot { color: #c8791f; margin: 0 1mm; }
              .lang-bar { font-size: 2.8mm; color: #d4cfc9; display: flex; justify-content: center; gap: 2mm; margin-top: 3mm; }
              .lang-chip { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); padding: 1mm 2.5mm; border-radius: 3mm; }
              .table-badge { background-color: #281d17; border: 1px solid rgba(200, 121, 31, 0.4); padding: 2mm 5mm; border-radius: 3.5mm; display: inline-block; margin: 3mm auto; }
              .table-label { color: #c8791f; font-weight: 900; font-size: 3.8mm; letter-spacing: 1px; }
              .table-num { color: #ffffff; font-weight: 900; font-size: 4.5mm; margin-left: 2mm; }
              .footer-msg { font-size: 2.8mm; font-style: italic; color: #d4cfc9; margin-top: 1mm; }
            </style>
          </head>
          <body>
            <div class="card-container">
              <div class="inner-frame"></div>
              <div>
                <div class="logo-badge">☕</div>
                <h1 class="title">Artisan Café</h1>
                <div class="divider"></div>
                <div class="header-msg">Your table.<br/>Your menu.</div>
                <div class="sub-msg">Scan to explore our menu</div>
              </div>

              <div>
                <div class="qr-box">
                  <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(targetUrl)}" />
                </div>
                <div class="action-tag">
                  Scan <span class="dot">•</span> Explore <span class="dot">•</span> Choose
                </div>
              </div>

              <div>
                <div class="lang-bar">
                  <span class="lang-chip">🌐 English</span>
                  <span class="lang-chip">🌐 Afaan Oromoo</span>
                  <span class="lang-chip">🌐 አማርኛ</span>
                </div>

                <div class="table-badge">
                  <span class="table-label">TABLE</span>
                  <span class="table-num">${cleanNum}</span>
                </div>

                <div class="footer-msg">&quot;Freshly brewed. Made with care.&quot;</div>
              </div>
            </div>
            <script>window.onload = function() { setTimeout(function() { window.print(); }, 400); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handlePrintAll = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const activeTables = tables.filter((t) => t.status === 'ACTIVE');

      const cardsHtml = activeTables
        .map((t) => {
          const cleanNum = t.name.replace(/^table\s*/i, '').trim() || t.id;
          const targetUrl = `${baseUrl}/?table=${encodeURIComponent(cleanNum)}`;

          return `
            <div class="page-break">
              <div class="card-container">
                <div class="inner-frame"></div>
                <div>
                  <div class="logo-badge">☕</div>
                  <h1 class="title">Artisan Café</h1>
                  <div class="divider"></div>
                  <div class="header-msg">Your table.<br/>Your menu.</div>
                  <div class="sub-msg">Scan to explore our menu</div>
                </div>

                <div>
                  <div class="qr-box">
                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(targetUrl)}" />
                  </div>
                  <div class="action-tag">
                    Scan <span class="dot">•</span> Explore <span class="dot">•</span> Choose
                  </div>
                </div>

                <div>
                  <div class="lang-bar">
                    <span class="lang-chip">🌐 English</span>
                    <span class="lang-chip">🌐 Afaan Oromoo</span>
                    <span class="lang-chip">🌐 አማርኛ</span>
                  </div>

                  <div class="table-badge">
                    <span class="table-label">TABLE</span>
                    <span class="table-num">${cleanNum}</span>
                  </div>

                  <div class="footer-msg">&quot;Freshly brewed. Made with care.&quot;</div>
                </div>
              </div>
            </div>
          `;
        })
        .join('');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Batch Print Physical QR Cards - Artisan Café</title>
            <style>
              @page { size: A5 portrait; margin: 0; }
              body {
                margin: 0; padding: 0; background-color: #110d0b;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                -webkit-print-color-adjust: exact; print-color-adjust: exact;
              }
              .page-break { page-break-after: always; height: 100vh; display: flex; align-items: center; justify-content: center; }
              .card-container {
                width: 148mm; height: 210mm; background-color: #1a1512; color: #ffffff;
                padding: 12mm 10mm; box-sizing: border-box; display: flex; flex-direction: column;
                justify-content: space-between; text-align: center; position: relative;
                border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 12mm; margin: auto; overflow: hidden;
              }
              .inner-frame {
                position: absolute; top: 5mm; left: 5mm; right: 5mm; bottom: 5mm;
                border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 9mm; pointer-events: none;
              }
              .logo-badge {
                width: 14mm; height: 14mm; border-radius: 4mm; background-color: #281e18;
                border: 1px solid rgba(255, 255, 255, 0.15); margin: 0 auto 3mm auto;
                display: flex; align-items: center; justify-content: center; font-size: 8mm;
              }
              .title { font-size: 6.5mm; font-weight: 900; text-transform: uppercase; letter-spacing: 1.5px; color: #ffffff; margin: 0; }
              .divider { width: 15mm; height: 0.6mm; background-color: #c8791f; margin: 3mm auto; border-radius: 1mm; }
              .header-msg { font-size: 4.8mm; font-weight: 800; color: #ffffff; line-height: 1.25; margin: 2mm 0 1mm 0; }
              .sub-msg { font-size: 3.2mm; color: #d4cfc9; text-transform: uppercase; letter-spacing: 0.5px; }
              .qr-box { background-color: #ffffff; padding: 4.5mm; border-radius: 5mm; display: inline-block; margin: 3mm auto; box-shadow: 0 4px 20px rgba(0,0,0,0.5); }
              .qr-box img { width: 48mm; height: 48mm; display: block; }
              .action-tag { font-size: 3.2mm; font-weight: 700; color: #d4cfc9; text-transform: uppercase; letter-spacing: 0.8px; margin-top: 2mm; }
              .dot { color: #c8791f; margin: 0 1mm; }
              .lang-bar { font-size: 2.8mm; color: #d4cfc9; display: flex; justify-content: center; gap: 2mm; margin-top: 3mm; }
              .lang-chip { background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.12); padding: 1mm 2.5mm; border-radius: 3mm; }
              .table-badge { background-color: #281d17; border: 1px solid rgba(200, 121, 31, 0.4); padding: 2mm 5mm; border-radius: 3.5mm; display: inline-block; margin: 3mm auto; }
              .table-label { color: #c8791f; font-weight: 900; font-size: 3.8mm; letter-spacing: 1px; }
              .table-num { color: #ffffff; font-weight: 900; font-size: 4.5mm; margin-left: 2mm; }
              .footer-msg { font-size: 2.8mm; font-style: italic; color: #d4cfc9; margin-top: 1mm; }
            </style>
          </head>
          <body>
            ${cardsHtml}
            <script>window.onload = function() { setTimeout(function() { window.print(); }, 600); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const handleDownloadSet = () => {
    tables
      .filter((t) => t.status === 'ACTIVE')
      .forEach((table, index) => {
        setTimeout(() => {
          handleDownloadSingleQR(table);
        }, index * 300);
      });
  };

  // Toggle Item Visibility (AVAILABLE <-> HIDDEN)
  const handleToggleStatus = (id: string) => {
    const updated = menuItems.map((item) => {
      if (item.id === id) {
        const isCurrentlyHidden = item.status === 'HIDDEN' || item.isAvailable === false;
        const nextStatus = isCurrentlyHidden ? ('AVAILABLE' as const) : ('HIDDEN' as const);
        return {
          ...item,
          status: nextStatus,
          isAvailable: nextStatus === 'AVAILABLE',
          updatedAt: new Date().toISOString(),
        };
      }
      return item;
    });
    onUpdateMenuItems(updated);
  };

  // Delete item
  const handleDeleteItem = (id: string) => {
    const item = menuItems.find((i) => i.id === id);
    setDeleteConfirmState({
      isOpen: true,
      title: t('admin.deleteModal.title' as any) || 'Delete Confirmation',
      message: t('admin.menuMgmt.confirmDelete' as any) || 'Are you sure you want to delete this menu item?',
      itemName: item?.name,
      onConfirm: () => {
        onUpdateMenuItems(menuItems.filter((i) => i.id !== id));
        menuItemsApi.delete(id).catch(() => {});
        setDeleteConfirmState({ isOpen: false });
      },
    });
  };

  // Open Edit Modal
  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormNameEn(item.name_en || item.name || '');
    setFormNameOm(item.name_om || '');
    setFormNameAm(item.name_am || '');
    setFormCategory(item.category || 'Coffee');
    setFormSubType(item.subType || 'Hot');
    setFormPrice(item.price.toString());
    setFormDescription(item.description);
    setFormDescEn(item.description_en || item.description || '');
    setFormDescOm(item.description_om || '');
    setFormDescAm(item.description_am || '');
    setFormImage(item.image);
    setImageInputMode(item.image.startsWith('data:') ? 'upload' : 'url');
    setFormStatus(item.status || (item.isAvailable === false ? 'HIDDEN' : 'AVAILABLE'));
    setFormIsFeatured(item.featured ?? item.isFeatured ?? true);
    setIsModalOpen(true);
  };

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormName('');
    setFormNameEn('');
    setFormNameOm('');
    setFormNameAm('');
    setFormCategory('Coffee');
    setFormSubType('Hot');
    setFormPrice('120');
    setFormDescription('Rich Ethiopian artisanal specialty.');
    setFormDescEn('');
    setFormDescOm('');
    setFormDescAm('');
    setFormImage('https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=800&auto=format&fit=crop');
    setImageInputMode('upload');
    setFormStatus('AVAILABLE');
    setFormIsFeatured(true);
    setIsModalOpen(true);
  };

  // Save Item
  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(formPrice) || 120;
    const matchedCategoryObj = categories.find((c) => c.name.toLowerCase() === formCategory.toLowerCase());
    const catId = matchedCategoryObj ? matchedCategoryObj.id : `cat-${formCategory.toLowerCase().replace(/\s+/g, '-')}`;
    const primaryName = formNameEn || formName || 'New Menu Item';
    const primaryDesc = formDescEn || formDescription || 'Artisanal item.';
    const nowIso = new Date().toISOString();

    if (editingItem) {
      const updated = menuItems.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              name: primaryName,
              name_en: formNameEn || primaryName,
              name_om: formNameOm || undefined,
              name_am: formNameAm || undefined,
              category: formCategory,
              categoryId: catId,
              subType: formSubType,
              price: priceNum,
              description: primaryDesc,
              description_en: formDescEn || primaryDesc,
              description_om: formDescOm || undefined,
              description_am: formDescAm || undefined,
              image: formImage,
              status: formStatus,
              isAvailable: formStatus === 'AVAILABLE',
              featured: formIsFeatured,
              isFeatured: formIsFeatured,
              updatedAt: nowIso,
            }
          : item
      );
      onUpdateMenuItems(updated);
    } else {
      const newItem: MenuItem = {
        id: `item-${Date.now()}`,
        name: primaryName,
        name_en: formNameEn || primaryName,
        name_om: formNameOm || undefined,
        name_am: formNameAm || undefined,
        category: formCategory,
        categoryId: catId,
        subType: formSubType,
        price: priceNum,
        currency: 'ETB',
        description: primaryDesc,
        description_en: formDescEn || primaryDesc,
        description_om: formDescOm || undefined,
        description_am: formDescAm || undefined,
        image: formImage,
        status: formStatus,
        isAvailable: formStatus === 'AVAILABLE',
        featured: formIsFeatured,
        isFeatured: formIsFeatured,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      onUpdateMenuItems([newItem, ...menuItems]);
    }
    setIsModalOpen(false);
  };

  // Filter menu items for display
  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesCat = true;
    if (selectedCategoryFilter !== 'All Categories') {
      matchesCat = item.category.toLowerCase() === selectedCategoryFilter.toLowerCase();
    }
    return matchesSearch && matchesCat;
  });

  return (
    <div className="min-h-screen bg-[#110D0B] text-[#E5DDD5] flex flex-col md:flex-row font-sans selection:bg-[#D97706] selection:text-white relative">
      {/* MOBILE TOP HEADER BAR */}
      <header className="md:hidden sticky top-0 z-30 bg-[#18120F]/95 backdrop-blur-md border-b border-[#261D18] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#281E19] border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-sm">
            <Coffee className="w-4 h-4 stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-sm text-white tracking-tight leading-none">
              {t('nav.adminPanel')}
            </h1>
            <p className="text-[10px] text-amber-500/90 font-medium mt-0.5">
              {t('admin.header.title')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <LanguageSelector theme="dark" variant="dropdown" />
          <button
            onClick={handleOpenAdd}
            className="px-3 py-1.5 bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-[11px] tracking-wider uppercase rounded-lg transition-all shadow flex items-center gap-1.5 cursor-pointer active:scale-95"
            title={t('admin.menuMgmt.addNewItem')}
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>{t('admin.menuMgmt.addNewItem')}</span>
          </button>
          <button
            onClick={onExitAdmin}
            className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-amber-400 rounded-lg transition-colors cursor-pointer"
            title={t('admin.header.exitAdmin')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* LEFT SIDEBAR - Desktop / Tablet (md and up) */}
      <aside className="hidden md:flex w-64 bg-[#18120F] border-r border-[#261D18] flex-col justify-between shrink-0 p-5 sticky top-0 h-screen max-h-screen overflow-y-auto">
        <div className="space-y-8">
          
          {/* Brand Header */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#281E19] border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-md">
              <Coffee className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base text-white tracking-tight leading-none">
                {t('nav.adminPanel')}
              </h1>
              <p className="text-[11px] text-amber-500/90 font-medium mt-1">
                {t('admin.header.title')}
              </p>
            </div>
          </div>

          {/* Nav Items List */}
          <nav className="space-y-1.5">
            {ADMIN_NAV_ITEMS.filter((item) => item.id !== 'settings').map((nav) => {
              const Icon = nav.icon;
              const isActive = activeTab === nav.id;
              const navLabel = t(`admin.tabs.${nav.id}` as any) || nav.label;
              const isWaiterCalls = nav.id === 'waiter-calls';
              const pendingCallsCount = waiterRequests.filter((r) => r.status === 'PENDING').length;

              return (
                <div key={nav.id} className="space-y-1">
                  <button
                    onClick={() => setActiveTab(nav.id)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#D97706] text-zinc-950 shadow-lg shadow-amber-500/20'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{navLabel}</span>
                    </div>

                    {isWaiterCalls && pendingCallsCount > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase transition-all ${
                          isActive
                            ? 'bg-zinc-950 text-amber-400'
                            : 'bg-red-500 text-white animate-pulse shadow-md'
                        }`}
                      >
                        {pendingCallsCount}
                      </span>
                    )}
                  </button>
                </div>
              );
            })}
          </nav>

          {/* Prominent Action Button: "+ New Item" */}
          <div className="pt-2">
            <button
              onClick={handleOpenAdd}
              className="w-full py-3 bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>{t('admin.menuMgmt.addNewItem')}</span>
            </button>
          </div>
        </div>

        {/* Bottom Sidebar Controls */}
        <div className="space-y-2 pt-6 border-t border-white/5">
          <div className="pb-2">
            <LanguageSelector theme="dark" variant="dropdown" className="w-full" />
          </div>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors ${
              activeTab === 'settings' ? 'text-amber-400 bg-white/5' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>{t('admin.tabs.settings')}</span>
          </button>

          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-950/30 border border-red-500/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 md:p-8 overflow-y-auto max-w-6xl mx-auto space-y-8 pb-28 md:pb-8 w-full">
        
        {/* VIEW 1: MENU MANAGEMENT (Matches Image Exactly) */}
        {activeTab === 'menu' && (
          <div className="space-y-8">
            
            {/* Header Title Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-white tracking-tight">
                  {t('admin.menuMgmt.title')}
                </h2>
                <p className="text-xs text-zinc-400 mt-1 font-normal">
                  {t('admin.menuMgmt.subtitle')}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={onExitAdmin}
                  className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-300 hover:text-white flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('admin.header.viewLiveSite')}
                </button>
                <button
                  onClick={handleOpenAdd}
                  className="bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs tracking-wider uppercase px-5 py-2.5 rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{t('admin.menuMgmt.addNewItem')}</span>
                </button>
              </div>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-[#18120F] p-2 rounded-2xl border border-white/5">
              
              {/* Search Box */}
              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('admin.menuMgmt.searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#221A16] border border-transparent focus:border-amber-500 text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Category Pills Filter */}
              <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
                {categoriesList.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategoryFilter(cat)}
                    className={`text-xs font-bold px-4 py-2 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategoryFilter === cat
                        ? 'bg-zinc-800 text-white border border-zinc-600'
                        : 'bg-[#221A16] text-zinc-400 hover:text-white hover:bg-zinc-800'
                    }`}
                  >
                    {cat === 'All Categories' ? t('digitalMenu.allCategories') : cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu Items Cards Stack */}
            <div className="space-y-4">
              {filteredItems.length === 0 ? (
                <div className="p-12 text-center bg-[#18120F] rounded-2xl border border-white/5 space-y-3">
                  <p className="font-display text-lg text-zinc-400">{t('digitalMenu.noItemsFound')}</p>
                  <button
                    onClick={handleOpenAdd}
                    className="text-xs text-amber-500 hover:underline font-bold"
                  >
                    + {t('admin.menuMgmt.addNewItem')}
                  </button>
                </div>
              ) : (
                filteredItems.map((item) => {
                  const isHidden = item.status === 'HIDDEN';
                  return (
                    <div
                      key={item.id}
                      className="bg-[#1C1613] hover:bg-[#221A16] border border-white/5 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 transition-all group"
                    >
                      {/* Left Item Details */}
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-zinc-950 border border-white/10">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            className={`object-cover transition-all ${
                              isHidden ? 'grayscale opacity-60' : 'group-hover:scale-105'
                            }`}
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        <div className="space-y-1 min-w-0">
                          <h3 className={`font-display text-base sm:text-lg font-extrabold truncate ${
                            isHidden ? 'text-zinc-500 line-through' : 'text-white'
                          }`}>
                            {item.name}
                          </h3>
                          <p className="text-xs text-zinc-400 font-medium">
                            {item.category} {item.subType ? `• ${item.subType}` : ''}
                          </p>
                        </div>
                      </div>

                      {/* Right Item Actions & Status */}
                      <div className="flex items-center gap-6 shrink-0">
                        {/* Price Display */}
                        <div className="text-right">
                          <span className="font-display text-lg font-bold text-white">
                            {item.price}{' '}
                            <span className="text-xs text-zinc-400 font-sans font-semibold">ETB</span>
                          </span>
                        </div>

                        {/* Status Badge */}
                        <div>
                          {isHidden ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700 text-[11px] font-extrabold uppercase">
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                              {t('admin.menuMgmt.hidden')}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 text-[11px] font-extrabold uppercase">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {t('admin.menuMgmt.visible')}
                            </span>
                          )}
                        </div>

                        {/* Control Action Buttons */}
                        <div className="flex items-center gap-2 pl-2 border-l border-white/10">
                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(item)}
                            title={t('admin.menuMgmt.editItem')}
                            className="p-2 rounded-lg text-zinc-400 hover:text-amber-400 hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>

                          {/* Toggle Visibility */}
                          <button
                            onClick={() => handleToggleStatus(item.id)}
                            title={isHidden ? t('admin.menuMgmt.visible') : t('admin.menuMgmt.hidden')}
                            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            {isHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleDeleteItem(item.id)}
                            title={t('admin.menuMgmt.deleteItem')}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* VIEW: ADMIN DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Top Greeting & Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
              <div className="space-y-1">
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  <span>{t('admin.dashboard.greeting') || 'Good evening 👋'}</span>
                </h1>
                <p className="text-sm font-semibold text-amber-500 uppercase tracking-wider">
                  {t('admin.dashboard.todaysOverview') || "Today's Overview"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Alarm Sound Control Toggle */}
                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  className={`px-3 py-2 rounded-xl text-xs font-extrabold border transition-all flex items-center gap-1.5 cursor-pointer ${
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

                {/* Test Alarm Sound Button */}
                <button
                  type="button"
                  onClick={() => playWaiterAlarmSound()}
                  className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                  title={t('admin.waiterCalls.testAlarmTitle')}
                >
                  <Bell className="w-3.5 h-3.5 text-amber-400" />
                  <span>{t('admin.waiterCalls.testAlarm')}</span>
                </button>

                <button
                  onClick={onExitAdmin}
                  className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-700 text-xs font-bold text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t('admin.header.viewLiveSite')}
                </button>

                <button
                  onClick={handleOpenAdd}
                  className="bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs tracking-wider uppercase px-4 py-2 rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{t('admin.menuMgmt.addNewItem')}</span>
                </button>
              </div>
            </div>

            {/* Active Waiter Calls Summary Indicator (Clicking redirects to WAITER CALLS tab) */}
            {(() => {
              const pendingCount = waiterRequests.filter((r) => r.status === 'PENDING').length;
              return pendingCount > 0 ? (
                <div
                  onClick={() => setActiveTab('waiter-calls')}
                  className="bg-gradient-to-r from-red-500/25 via-amber-500/20 to-[#1C1512] border-2 border-amber-500/80 hover:border-amber-400 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xl relative overflow-hidden cursor-pointer group transition-all animate-pulse"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500 text-zinc-950 font-black flex items-center justify-center text-2xl shadow-xl ring-4 ring-amber-500/30 animate-bounce shrink-0">
                      🔔
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="font-display text-lg font-black text-amber-400 uppercase tracking-tight">
                          {t('admin.waiterCalls.activeCalls')}
                        </h3>
                        <span className="text-xs bg-red-500 text-white px-3 py-0.5 rounded-full font-black animate-pulse shadow-md">
                          {pendingCount} {pendingCount === 1 ? 'CALL PENDING' : 'CALLS PENDING'}
                        </span>
                      </div>
                      <p className="text-xs text-amber-200/90 font-bold mt-1">
                        {pendingCount === 1
                          ? '1 table is requesting waiter assistance — click to view & respond in Waiter Calls'
                          : `${pendingCount} tables are requesting waiter assistance — click to view & respond in Waiter Calls`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-black text-zinc-950 uppercase tracking-wider bg-amber-500 group-hover:bg-amber-400 px-4 py-2.5 rounded-xl shadow-lg transition-all shrink-0 group-hover:scale-105">
                    <span>Manage Waiter Calls</span>
                    <ArrowLeft className="w-4 h-4 rotate-180 stroke-[3]" />
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setActiveTab('waiter-calls')}
                  className="bg-[#18120F] border border-zinc-800/80 hover:border-amber-500/40 rounded-2xl p-4 flex items-center justify-between shadow-md cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center text-lg">
                      🔔
                    </div>
                    <div>
                      <h4 className="font-display text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
                        Call Waiter Status
                      </h4>
                      <p className="text-[11px] text-zinc-400 font-medium">
                        0 Pending • All tables attended to
                      </p>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-amber-500 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Manage Calls</span>
                    <ArrowLeft className="w-3.5 h-3.5 rotate-180" />
                  </div>
                </div>
              );
            })()}

            {/* Summary Cards Grid: 4 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              
              {/* Card 1: Orders */}
              <div className="bg-[#18120F] hover:bg-[#1E1714] border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 shadow-xl hover:shadow-amber-500/10 group cursor-default relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-amber-500/10 transition-all" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.dashboard.ordersLabel') || 'Orders'}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 group-hover:scale-110 transition-transform shadow-inner">
                    <ShoppingCart className="w-5 h-5 stroke-[2.2]" />
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    84
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {t('admin.dashboard.ordersDesc') || 'Total orders today'}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      ↗ +12%
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Revenue */}
              <div className="bg-[#18120F] hover:bg-[#1E1714] border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 shadow-xl hover:shadow-amber-500/10 group cursor-default relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-emerald-500/10 transition-all" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.dashboard.revenueLabel') || 'Revenue'}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform shadow-inner">
                    <TrendingUp className="w-5 h-5 stroke-[2.2]" />
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    32,450 <span className="text-lg font-bold text-amber-500">ETB</span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {t('admin.dashboard.revenueDesc') || "Today's total revenue"}
                    </span>
                    <span className="text-[10px] font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                      ↗ +18%
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 3: QR Scans */}
              <div className="bg-[#18120F] hover:bg-[#1E1714] border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 shadow-xl hover:shadow-amber-500/10 group cursor-default relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-sky-500/10 transition-all" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.dashboard.qrScansLabel') || 'QR Scans'}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform shadow-inner">
                    <QrCode className="w-5 h-5 stroke-[2.2]" />
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    247
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {t('admin.dashboard.qrScansDesc') || 'Table & menu QR scans'}
                    </span>
                    <span className="text-[10px] font-extrabold text-sky-400 bg-sky-500/10 border border-sky-500/20 px-2 py-0.5 rounded-full">
                      ↗ +24%
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 4: Customers */}
              <div className="bg-[#18120F] hover:bg-[#1E1714] border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 shadow-xl hover:shadow-amber-500/10 group cursor-default relative overflow-hidden flex flex-col justify-between">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-purple-500/10 transition-all" />
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.dashboard.customersLabel') || 'Customers'}
                  </span>
                  <div className="w-11 h-11 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform shadow-inner">
                    <Users className="w-5 h-5 stroke-[2.2]" />
                  </div>
                </div>
                <div>
                  <div className="font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    186
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                    <span className="text-[11px] font-medium text-zinc-400">
                      {t('admin.dashboard.customersDesc') || 'Total customers today'}
                    </span>
                    <span className="text-[10px] font-extrabold text-purple-400 bg-purple-500/10 border border-purple-500/20 px-2 py-0.5 rounded-full">
                      ↗ +15%
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Live Activity & Quick Actions Section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              
              {/* Recent Table Orders List (8 cols) */}
              <div className="lg:col-span-8 bg-[#18120F] border border-white/5 rounded-2xl p-5 sm:p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#221A16] border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-sm">
                      <Utensils className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-white">
                        {t('admin.dashboard.recentOrders') || 'Recent Live Table Orders'}
                      </h3>
                      <p className="text-xs text-zinc-400 font-medium">Real-time orders received today</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setActiveTab('analytics')}
                    className="text-xs font-extrabold text-amber-500 hover:text-amber-400 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <span>{t('admin.dashboard.viewAnalytics')}</span>
                    <span>→</span>
                  </button>
                </div>

                {/* Orders List Table */}
                <div className="space-y-3">
                  {[
                    {
                      id: '#ORD-8402',
                      table: 'Table 04',
                      items: '2x Caramel Macchiato, 1x Truffle Cake',
                      total: '840 ETB',
                      status: 'COMPLETED',
                      time: '10 mins ago',
                    },
                    {
                      id: '#ORD-8401',
                      table: 'Table 01',
                      items: '1x Peri-Peri Chicken Pizza, 2x Fresh Lemonade',
                      total: '780 ETB',
                      status: 'PREPARING',
                      time: '18 mins ago',
                    },
                    {
                      id: '#ORD-8400',
                      table: 'Table 14',
                      items: '1x Ethiopian Beef Tibs, 1x Injera Special',
                      total: '950 ETB',
                      status: 'PENDING',
                      time: '25 mins ago',
                    },
                    {
                      id: '#ORD-8399',
                      table: 'Table 02',
                      items: '2x Espresso Doppio, 1x Butter Croissant',
                      total: '420 ETB',
                      status: 'COMPLETED',
                      time: '40 mins ago',
                    },
                  ].map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl bg-[#1C1613] border border-white/5 hover:border-amber-500/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-400">{ord.id}</span>
                          <span className="text-xs font-extrabold text-white bg-zinc-800 px-2 py-0.5 rounded-md">
                            {ord.table}
                          </span>
                          <span className="text-[11px] text-zinc-500">{ord.time}</span>
                        </div>
                        <p className="text-xs text-zinc-300 font-medium truncate">{ord.items}</p>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                        <span className="font-display font-extrabold text-sm text-white">
                          {ord.total}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                            ord.status === 'COMPLETED'
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : ord.status === 'PREPARING'
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                              : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Panel (4 cols) */}
              <div className="lg:col-span-4 space-y-4">
                <div className="bg-[#18120F] border border-white/5 rounded-2xl p-5 sm:p-6 space-y-4">
                  <h3 className="font-display text-base font-extrabold text-white flex items-center gap-2">
                    <Store className="w-4 h-4 text-amber-500" />
                    <span>{t('admin.dashboard.quickActions') || 'Quick Actions'}</span>
                  </h3>

                  <div className="space-y-2.5">
                    <button
                      onClick={() => setActiveTab('menu')}
                      className="w-full p-3.5 rounded-xl bg-[#221A16] hover:bg-[#2A201B] border border-white/5 hover:border-amber-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                          <Utensils className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                            {t('admin.dashboard.manageMenu') || 'Manage Menu'}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-medium">Add or edit food & drinks</p>
                        </div>
                      </div>
                      <span className="text-zinc-500 group-hover:text-amber-400 transition-colors text-xs font-bold">→</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('tables')}
                      className="w-full p-3.5 rounded-xl bg-[#221A16] hover:bg-[#2A201B] border border-white/5 hover:border-amber-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform">
                          <QrCode className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-sky-400 transition-colors">
                            {t('admin.dashboard.manageTables') || 'Manage Tables & QRs'}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-medium">Generate or print table codes</p>
                        </div>
                      </div>
                      <span className="text-zinc-500 group-hover:text-sky-400 transition-colors text-xs font-bold">→</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('waiter-calls')}
                      className="w-full p-3.5 rounded-xl bg-[#221A16] hover:bg-[#2A201B] border border-white/5 hover:border-amber-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform relative">
                          <Bell className="w-4 h-4" />
                          {waiterRequests.filter((r) => r.status === 'PENDING').length > 0 && (
                            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors flex items-center gap-2">
                            <span>{t('admin.tabs.waiter-calls')}</span>
                            {waiterRequests.filter((r) => r.status === 'PENDING').length > 0 && (
                              <span className="text-[10px] bg-red-500 text-white px-1.5 py-0.2 rounded-full font-black animate-pulse">
                                {waiterRequests.filter((r) => r.status === 'PENDING').length}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-medium">Respond to table calls & alarms</p>
                        </div>
                      </div>
                      <span className="text-zinc-500 group-hover:text-amber-400 transition-colors text-xs font-bold">→</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('analytics')}
                      className="w-full p-3.5 rounded-xl bg-[#221A16] hover:bg-[#2A201B] border border-white/5 hover:border-amber-500/30 text-left transition-all flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                          <BarChart3 className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white group-hover:text-purple-400 transition-colors">
                            {t('admin.dashboard.viewAnalytics') || 'View Full Analytics'}
                          </p>
                          <p className="text-[11px] text-zinc-400 font-medium">Sales charts & performance</p>
                        </div>
                      </div>
                      <span className="text-zinc-500 group-hover:text-purple-400 transition-colors text-xs font-bold">→</span>
                    </button>
                  </div>
                </div>

                {/* System Status Banner */}
                <div className="bg-[#18120F] border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <div>
                    <p className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                      System Operational
                    </p>
                    <p className="text-[11px] text-zinc-400 font-medium">
                      All 14 Table QRs active & ordering live
                    </p>
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* VIEW: CASHIER POS & TOKENS STATION */}
        {activeTab === 'cashier' && (
          <div className="space-y-8">
            {/* Header */}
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

            {/* Notification Toast */}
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
                {waitersList.filter(w => w.status === 'ACTIVE').map((w) => {
                  const isSelected = selectedCashierWaiterId === w.id;
                  return (
                    <div
                      key={w.id}
                      onClick={() => setSelectedCashierWaiterId(w.id)}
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
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenSetCredit(w);
                          }}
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

            {/* POS Menu Item Selector for Token Issuance */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
                    <Receipt className="w-5 h-5 text-amber-500" />
                    <span>Bottle Lid Token POS</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Click any item to record sale, issue bottle lid token, and deduct price from waiter credit.</p>
                </div>

                <div className="flex items-center gap-3">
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
              </div>

              {/* Items Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {menuItems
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
                        onClick={() => handleIssueToken(item, 1)}
                        className="w-full py-2.5 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                      >
                        <span>🪙 Issue Token ({item.price} ETB)</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            {/* Live Daily Audit Board Section */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-2xl font-black text-white tracking-tight flex items-center gap-2">
                    <Coins className="w-6 h-6 text-amber-500" />
                    <span>Live Daily Audit Board</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Track starting credit, items issued, total value, remaining credit, payments, and settlements.</p>
                </div>
              </div>

              <DailyAuditTable auditData={dailyAuditList} onSettleDay={handleOpenSettleDay} />
            </div>
          </div>
        )}

        {/* VIEW: WAITERS MANAGEMENT */}
        {activeTab === 'waiters' && (
          <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <h1 className="font-display text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl shadow-lg">
                    👤
                  </div>
                  <span>{t('admin.waiters.title' as any) || 'Waiters Management'}</span>
                </h1>
                <p className="text-xs text-zinc-400 font-medium mt-1">
                  {t('admin.waiters.subtitle' as any) || 'Register, edit, activate/deactivate waiters, and set daily Birr credit limits.'}
                </p>
              </div>

              <button
                onClick={handleOpenAddWaiter}
                className="px-5 py-2.5 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{t('admin.waiters.addWaiter' as any) || 'Register New Waiter'}</span>
              </button>
            </div>

            {/* Waiters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {waitersList.map((w) => {
                const isActive = w.status === 'ACTIVE';
                return (
                  <div
                    key={w.id}
                    className="bg-[#18120F] border border-white/10 rounded-3xl p-5 space-y-4 hover:border-amber-500/40 transition-all shadow-2xl relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono text-sm font-black flex items-center justify-center">
                          {w.code}
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-white">{w.name}</h3>
                          <p className="text-xs text-zinc-400">{w.phone || 'No phone number'}</p>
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

                    <div className="bg-[#110d0b] border border-white/5 p-3.5 rounded-2xl grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-bold">Daily Starting Credit</p>
                        <p className="font-mono font-extrabold text-zinc-200">{w.dailyCredit.toLocaleString()} ETB</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-zinc-400 uppercase font-bold">Available Balance</p>
                        <p className="font-mono font-black text-amber-400">{w.currentCredit.toLocaleString()} ETB</p>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-3 flex items-center justify-between">
                      <button
                        onClick={() => handleOpenSetCredit(w)}
                        className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-bold transition-all cursor-pointer"
                      >
                        Set Daily Credit
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDeleteWaiter(w)}
                          className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900 border border-red-500/30 text-red-400 hover:text-white transition-colors cursor-pointer"
                          title="Delete Waiter"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenEditWaiter(w)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#241C18] hover:bg-white/10 text-xs font-extrabold text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer uppercase"
                        >
                          <Pencil className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW: WAITER CALLS MANAGEMENT */}
        {activeTab === 'waiter-calls' && (
          <div className="space-y-6 sm:space-y-8">
            {/* Header Title & Alarm Controls */}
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
                {/* Alarm Sound Control Toggle */}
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

                {/* Test Alarm Sound Button */}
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
              const pendingCount = waiterRequests.filter((r) => r.status === 'PENDING').length;
              const servedCount = waiterRequests.filter((r) => r.status === 'SERVED').length;
              const displayedRequests = waiterRequests.filter((r) => {
                if (waiterFilter === 'PENDING') return r.status === 'PENDING';
                if (waiterFilter === 'SERVED') return r.status === 'SERVED';
                return true;
              });

              return (
                <div className="space-y-6">
                  <div className="flex items-center justify-between flex-wrap gap-4 bg-[#18120F] border border-amber-500/20 p-3 rounded-2xl shadow-xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => setWaiterFilter('PENDING')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                          waiterFilter === 'PENDING'
                            ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                            : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span>Pending Calls</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            waiterFilter === 'PENDING'
                              ? 'bg-zinc-950 text-amber-400'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}
                        >
                          {pendingCount}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWaiterFilter('SERVED')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                          waiterFilter === 'SERVED'
                            ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                            : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span>Served History</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            waiterFilter === 'SERVED'
                              ? 'bg-zinc-950 text-emerald-400'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          }`}
                        >
                          {servedCount}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setWaiterFilter('ALL')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                          waiterFilter === 'ALL'
                            ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                            : 'text-zinc-400 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <span>All Calls</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-zinc-800 text-zinc-300">
                          {waiterRequests.length}
                        </span>
                      </button>
                    </div>

                    {pendingCount > 0 && (
                      <div className="flex items-center gap-2 text-xs font-extrabold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-3.5 py-1.5 rounded-xl animate-pulse">
                        <span>🚨 {pendingCount} Table Call{pendingCount > 1 ? 's' : ''} Awaiting Response</span>
                      </div>
                    )}
                  </div>

                  {/* Requests Grid */}
                  {displayedRequests.length === 0 ? (
                    <div className="bg-[#18120F] border border-zinc-800 rounded-3xl p-12 text-center space-y-3 shadow-xl">
                      <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto text-3xl shadow-inner">
                        🔔
                      </div>
                      <h3 className="font-display text-xl font-bold text-white">No Waiter Calls Found</h3>
                      <p className="text-xs text-zinc-400 max-w-md mx-auto">
                        {waiterFilter === 'PENDING'
                          ? '✨ All customer table calls have been served and attended to!'
                          : 'No waiter call logs match your current filter.'}
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                      {displayedRequests.map((req) => {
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
                                <span
                                  className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${
                                    isPending
                                      ? 'text-amber-300 bg-amber-500/20 border border-amber-500/40'
                                      : 'text-emerald-400 bg-emerald-500/15 border border-emerald-500/30'
                                  }`}
                                >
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
                                  onClick={() => onMarkServed && onMarkServed(req.id)}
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

        {/* VIEW: ANALYTICS OVERVIEW */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            
            {/* Header Title & Time Filter */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-white tracking-tight">
                  {t('admin.analytics.title')}
                </h2>
                <p className="text-xs text-zinc-400 mt-1 font-medium">
                  {t('admin.analytics.subtitle')}
                </p>
              </div>

              {/* Reusable Date Range Selector */}
              <DateRangeSelector value={timeFilter} onChange={setTimeFilter} variant="tabs" />
            </div>

            {/* Top 4 KPI Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Metric 1: MENU VIEWS */}
              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#221A16] border border-white/5 flex items-center justify-center text-zinc-300">
                    <Eye className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className="text-[11px] font-extrabold text-sky-400 flex items-center gap-0.5">
                    {analyticsTimeData[timeFilter].menuViewsChange}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.analytics.menuViews')}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                    {analyticsTimeData[timeFilter].menuViews}
                  </p>
                </div>
              </div>

              {/* Metric 2: PRODUCT VIEWS */}
              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#221A16] border border-white/5 flex items-center justify-center text-zinc-300">
                    <Coffee className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className="text-[11px] font-extrabold text-sky-400 flex items-center gap-0.5">
                    {analyticsTimeData[timeFilter].productViewsChange}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.analytics.productViews')}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                    {analyticsTimeData[timeFilter].productViews}
                  </p>
                </div>
              </div>

              {/* Metric 3: CART ADDITIONS */}
              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#221A16] border border-white/5 flex items-center justify-center text-zinc-300">
                    <Users className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className={`text-[11px] font-extrabold flex items-center gap-0.5 ${
                    analyticsTimeData[timeFilter].cartAdditionsChange.includes('↘') ? 'text-amber-500' : 'text-sky-400'
                  }`}>
                    {analyticsTimeData[timeFilter].cartAdditionsChange}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.analytics.cartAdditions')}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                    {analyticsTimeData[timeFilter].cartAdditions}
                  </p>
                </div>
              </div>

              {/* Metric 4: CART VIEWS */}
              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#221A16] border border-white/5 flex items-center justify-center text-zinc-300">
                    <ShoppingCart className="w-4 h-4 text-amber-500" />
                  </div>
                  <span className="text-[11px] font-extrabold text-sky-400 flex items-center gap-0.5">
                    {analyticsTimeData[timeFilter].cartViewsChange}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-400 tracking-wider">
                    {t('admin.analytics.cartViews')}
                  </p>
                  <p className="font-display text-2xl font-extrabold text-white mt-0.5">
                    {analyticsTimeData[timeFilter].cartViews}
                  </p>
                </div>
              </div>
            </div>

            {/* Middle Row: Customer Activity Chart & Popular Categories */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Left Large Card: Customer Activity Smooth Line Chart */}
              <div className="lg:col-span-7 bg-[#18120F] border border-white/5 rounded-2xl p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-base font-extrabold text-white flex items-center gap-2">
                    <span>{t('admin.analytics.customerActivity')}</span>
                    <span className="text-xs font-mono font-normal text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                      {timeFilter}
                    </span>
                  </h3>
                  <button className="text-zinc-500 hover:text-white p-1">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>

                {/* SVG Area Chart */}
                <div className="relative h-64 w-full pt-4">
                  <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="amberGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#D97706" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#D97706" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Gradient Fill under path */}
                    <path
                      d={analyticsTimeData[timeFilter].chartGradientPath}
                      fill="url(#amberGradient)"
                    />

                    {/* Main Curved Glow Line */}
                    <path
                      d={analyticsTimeData[timeFilter].chartPath}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />

                    {/* Data Points */}
                    {analyticsTimeData[timeFilter].points.map((pt, idx) => (
                      <circle key={idx} cx={pt.cx} cy={pt.cy} r="4.5" fill="#18120F" stroke="#F59E0B" strokeWidth="2.5" />
                    ))}
                  </svg>
                </div>

                {/* X Axis Labels */}
                <div className="flex justify-between text-[11px] font-bold text-zinc-400 pt-2 px-2 border-t border-white/5">
                  {analyticsTimeData[timeFilter].chartLabels.map((lbl, idx) => (
                    <span key={idx}>{lbl}</span>
                  ))}
                </div>
              </div>

              {/* Right Stack: Donut Chart + Key Insight */}
              <div className="lg:col-span-5 space-y-5">
                
                {/* Popular Categories Card */}
                <div className="bg-[#18120F] border border-white/5 rounded-2xl p-5 space-y-4">
                  <h3 className="font-display text-base font-extrabold text-white">
                    {t('admin.analytics.popularCategories')}
                  </h3>

                  <div className="flex items-center justify-center py-2">
                    <div className="relative w-36 h-36 flex items-center justify-center">
                      {/* Donut Ring SVG */}
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                        {/* Circle Background */}
                        <circle cx="50" cy="50" r="38" fill="none" stroke="#221A16" strokeWidth="12" />
                        
                        {/* Coffee Segment - Sky Blue */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="12"
                          strokeDasharray={analyticsTimeData[timeFilter].donut1Dash}
                          strokeDashoffset={analyticsTimeData[timeFilter].donut1Offset}
                          strokeLinecap="round"
                        />

                        {/* Pastries Segment - Amber */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#F59E0B"
                          strokeWidth="12"
                          strokeDasharray={analyticsTimeData[timeFilter].donut2Dash}
                          strokeDashoffset={analyticsTimeData[timeFilter].donut2Offset}
                          strokeLinecap="round"
                        />

                        {/* Merch Segment - Dark Gray */}
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#52525B"
                          strokeWidth="12"
                          strokeDasharray={analyticsTimeData[timeFilter].donut3Dash}
                          strokeDashoffset={analyticsTimeData[timeFilter].donut3Offset}
                          strokeLinecap="round"
                        />
                      </svg>

                      {/* Donut Center Text */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="font-display font-black text-xl text-white leading-none">
                          {analyticsTimeData[timeFilter].popularCoffee}
                        </span>
                        <span className="text-[9px] font-extrabold uppercase text-zinc-400 tracking-wider mt-0.5">
                          {t('categories.coffee')}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Donut Legend */}
                  <div className="flex items-center justify-center gap-4 text-[11px] font-bold text-zinc-400 border-t border-white/5 pt-3">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                      {t('categories.coffee')} ({analyticsTimeData[timeFilter].popularCoffee})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                      {t('categories.pastries')} ({analyticsTimeData[timeFilter].popularPastries})
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
                      {t('categories.merch')} ({analyticsTimeData[timeFilter].popularMerch})
                    </span>
                  </div>
                </div>

                {/* Key Insight Card */}
                <div className="bg-[#18120F] border border-amber-500/20 rounded-2xl p-4 flex gap-3 items-start">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shrink-0 mt-0.5">
                    <Lightbulb className="w-4 h-4" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-display font-extrabold text-xs text-amber-400 uppercase tracking-wider">
                      {analyticsTimeData[timeFilter].insightTitle}
                    </h4>
                    <p className="text-xs text-zinc-300 font-normal leading-relaxed">
                      {analyticsTimeData[timeFilter].insightText}
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* COMPARE PERIODS SECTION */}
            <div className="bg-[#18120F] border border-amber-500/20 rounded-2xl p-6 space-y-6 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 shadow-inner shrink-0">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-white flex items-center gap-2">
                      <span>{t('admin.analytics.comparePeriods')}</span>
                      <span className="text-[10px] font-extrabold uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full">
                        {t('admin.analytics.growthMode')}
                      </span>
                    </h3>
                    <p className="text-xs text-zinc-400 font-medium mt-0.5">
                      {t('admin.analytics.compareDesc')}
                    </p>
                  </div>
                </div>

                {/* Period Comparison Filter Tabs */}
                <div className="flex items-center gap-1 bg-[#221A16] border border-white/5 p-1 rounded-xl shrink-0 overflow-x-auto">
                  {[
                    { id: 'Today', label: t('admin.analytics.todayVsYesterday') },
                    { id: 'Week', label: t('admin.analytics.weekVsLastWeek') },
                    { id: 'Month', label: t('admin.analytics.monthVsLastMonth') },
                    { id: 'Year', label: t('admin.analytics.yearVsLastYear') },
                  ].map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setTimeFilter(p.id as any)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                        timeFilter === p.id
                          ? 'bg-[#C26B08] text-white shadow-md'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comparison Main Display Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Customer Activity Focus Box (Exact format requested) */}
                <div className="md:col-span-5 bg-[#221A16] border border-amber-500/30 rounded-2xl p-5 space-y-4 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase text-amber-500 tracking-wider">
                      {t('admin.analytics.customerActivity')}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1">
                      {analyticsTimeData[timeFilter].customerActivityChange}
                    </span>
                  </div>

                  <div className="space-y-3 pt-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-zinc-300">
                        {analyticsTimeData[timeFilter].compareCurrentLabel}
                      </span>
                      <span className="font-display text-2xl font-black text-white">
                        {analyticsTimeData[timeFilter].customerActivityCurrent}
                      </span>
                    </div>

                    <div className="w-full bg-zinc-800 h-2.5 rounded-full overflow-hidden">
                      <div className="bg-amber-500 h-full rounded-full transition-all duration-500" style={{ width: '85%' }} />
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs font-semibold text-zinc-400">
                        {analyticsTimeData[timeFilter].comparePreviousLabel}
                      </span>
                      <span className="font-display text-lg font-bold text-zinc-400">
                        {analyticsTimeData[timeFilter].customerActivityPrevious}
                      </span>
                    </div>

                    <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                      <div className="bg-zinc-600 h-full rounded-full transition-all duration-500" style={{ width: '68%' }} />
                    </div>
                  </div>
                </div>

                {/* Secondary Comparative Metrics Table */}
                <div className="md:col-span-7 space-y-3">
                  <p className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider mb-2">
                    {t('admin.analytics.keyMetricsComparison', { current: analyticsTimeData[timeFilter].compareCurrentLabel, previous: analyticsTimeData[timeFilter].comparePreviousLabel })}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {/* Menu Views */}
                    <div className="bg-[#221A16] border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">{t('admin.analytics.menuViews')}</span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display font-extrabold text-sm text-white">{analyticsTimeData[timeFilter].menuViews}</span>
                        <span className="text-[10px] text-zinc-500">{t('dateRange.period')} {analyticsTimeData[timeFilter].menuViewsPrev}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 block">{analyticsTimeData[timeFilter].menuViewsChange}</span>
                    </div>

                    {/* Product Views */}
                    <div className="bg-[#221A16] border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">{t('admin.analytics.productViews')}</span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display font-extrabold text-sm text-white">{analyticsTimeData[timeFilter].productViews}</span>
                        <span className="text-[10px] text-zinc-500">{t('dateRange.period')} {analyticsTimeData[timeFilter].productViewsPrev}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 block">{analyticsTimeData[timeFilter].productViewsChange}</span>
                    </div>

                    {/* Cart Additions */}
                    <div className="bg-[#221A16] border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">{t('admin.analytics.cartAdditions')}</span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display font-extrabold text-sm text-white">{analyticsTimeData[timeFilter].cartAdditions}</span>
                        <span className="text-[10px] text-zinc-500">{t('dateRange.period')} {analyticsTimeData[timeFilter].cartAdditionsPrev}</span>
                      </div>
                      <span className={`text-[10px] font-bold block ${analyticsTimeData[timeFilter].cartAdditionsChange.includes('↘') ? 'text-amber-500' : 'text-emerald-400'}`}>
                        {analyticsTimeData[timeFilter].cartAdditionsChange}
                      </span>
                    </div>

                    {/* Cart Views */}
                    <div className="bg-[#221A16] border border-white/5 p-3 rounded-xl space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase">{t('admin.analytics.cartViews')}</span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-display font-extrabold text-sm text-white">{analyticsTimeData[timeFilter].cartViews}</span>
                        <span className="text-[10px] text-zinc-500">{t('dateRange.period')} {analyticsTimeData[timeFilter].cartViewsPrev}</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-400 block">{analyticsTimeData[timeFilter].cartViewsChange}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Row: Most Viewed Products & Most Added to Cart */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              
              {/* Most Viewed Products */}
              <div className="bg-[#18120F] border border-white/5 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-extrabold text-white">
                    {t('admin.analytics.mostViewedItems')}
                  </h3>
                  <button className="text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer">
                    {t('common.viewAll')}
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      name: 'Caramel Macchiato',
                      category: 'Coffee • Hot',
                      views: '842',
                      img: 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=200&auto=format&fit=crop',
                    },
                    {
                      name: 'Truffle Cake Slice',
                      category: 'Pastries • Dessert',
                      views: '610',
                      img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=200&auto=format&fit=crop',
                    },
                    {
                      name: 'Classic Cappuccino',
                      category: 'Coffee • Hot',
                      views: '593',
                      img: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=200&auto=format&fit=crop',
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#221A16] border border-white/5 hover:border-white/10 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-zinc-900 border border-white/10">
                          <Image src={item.img} alt={item.name} fill className="object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-xs font-extrabold text-white truncate">{item.name}</h4>
                          <p className="text-[11px] text-zinc-400 font-medium">{item.category}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-display text-xs font-extrabold text-white">{item.views}</span>
                        <p className="text-[10px] text-zinc-500 font-bold uppercase">{t('admin.analytics.views')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* WHAT CUSTOMERS LOVE ❤️ */}
              <div className="bg-[#18120F] border border-amber-500/30 rounded-2xl p-5 space-y-4 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-28 h-28 bg-rose-500/5 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">❤️</span>
                    <h3 className="font-display text-base font-black text-white uppercase tracking-wider">
                      {t('admin.analytics.whatCustomersLove')}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full">
                    🏆 {t('admin.analytics.topFavorites')}
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      medal: '🥇',
                      name: 'Macchiato',
                      fullName: 'Caramel Macchiato',
                      count: '148',
                      category: 'Coffee • Hot',
                      img: 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=200&auto=format&fit=crop',
                    },
                    {
                      medal: '🥈',
                      name: 'Cappuccino',
                      fullName: 'Classic Cappuccino',
                      count: '112',
                      category: 'Coffee • Hot',
                      img: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=200&auto=format&fit=crop',
                    },
                    {
                      medal: '🥉',
                      name: 'Cake',
                      fullName: 'Truffle Cake Slice',
                      count: '96',
                      category: 'Pastries • Dessert',
                      img: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=200&auto=format&fit=crop',
                    },
                  ].map((item) => (
                    <div
                      key={item.medal}
                      className="flex items-center justify-between p-3 rounded-xl bg-[#221A16] border border-white/5 hover:border-amber-500/30 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform">
                          {item.medal}
                        </span>
                        <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-zinc-900 border border-white/10">
                          <Image src={item.img} alt={item.name} fill className="object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-display text-sm font-extrabold text-white truncate group-hover:text-amber-400 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-[11px] text-zinc-400 font-medium">{item.category}</p>
                        </div>
                      </div>

                      <div className="text-right shrink-0 bg-zinc-900/80 px-3 py-1.5 rounded-xl border border-white/5">
                        <span className="font-display text-sm font-black text-amber-400">{item.count}</span>
                        <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-tight">{t('admin.analytics.addedToCart')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* CASHIER & WAITER RECONCILIATION ANALYTICS SECTION */}
            <div className="space-y-4 pt-6 border-t border-white/10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl font-extrabold text-white flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-500" />
                    <span>Waiter Activity & Cashier Financial Reconciliation ({timeFilter})</span>
                  </h3>
                  <p className="text-xs text-zinc-400">Overview of waiter sales performance, token counts, payment types (Cash vs Bank Transfer), and discrepancy records.</p>
                </div>
              </div>

              {/* Waiter Performance Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Total Tokens Value Issued</p>
                  <p className="font-display text-2xl font-black text-amber-400">
                    {(cashierAnalyticsData?.summary.totalIssuedValue || dailyAuditList.reduce((s, a) => s + a.totalValue, 0)).toLocaleString()} ETB
                  </p>
                </div>

                <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Cash & Transfer Revenue</p>
                  <p className="font-display text-2xl font-black text-emerald-400">
                    {(cashierAnalyticsData?.summary.totalRevenue || dailyAuditList.reduce((s, a) => s + a.totalCollected, 0)).toLocaleString()} ETB
                  </p>
                </div>

                <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl space-y-1">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase">Audit Discrepancy Total</p>
                  <p className={`font-display text-2xl font-black ${(cashierAnalyticsData?.summary.totalDiscrepancy || 0) < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                    {(cashierAnalyticsData?.summary.totalDiscrepancy || 0) >= 0 ? '+' : ''}
                    {(cashierAnalyticsData?.summary.totalDiscrepancy || dailyAuditList.reduce((s, a) => s + a.discrepancy, 0)).toLocaleString()} ETB
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 3: CATEGORIES MANAGEMENT */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-white tracking-tight">{t('admin.categoriesMgmt.title')}</h2>
                <p className="text-xs text-zinc-400 mt-1 font-medium">
                  {t('admin.categoriesMgmt.subtitle')}
                </p>
              </div>

              <button
                onClick={handleOpenAddCategory}
                className="bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs tracking-wider uppercase px-5 py-2.5 rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>{t('admin.categoriesMgmt.addNewCategory')}</span>
              </button>
            </div>

            {/* Overview Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">{t('admin.categoriesMgmt.totalCategories')}</p>
                  <p className="font-display text-2xl font-extrabold text-white mt-0.5">{categories.length}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  <Grid className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">{t('admin.categoriesMgmt.visibleCategories')}</p>
                  <p className="font-display text-2xl font-extrabold text-emerald-400 mt-0.5">
                    {categories.filter((c) => c.status === 'VISIBLE').length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Eye className="w-5 h-5" />
                </div>
              </div>

              <div className="bg-[#18120F] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">{t('admin.categoriesMgmt.hiddenCategories')}</p>
                  <p className="font-display text-2xl font-extrabold text-zinc-400 mt-0.5">
                    {categories.filter((c) => c.status === 'HIDDEN').length}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400">
                  <EyeOff className="w-5 h-5" />
                </div>
              </div>
            </div>

            {/* Categories List Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {categories.map((cat, idx) => {
                const count = menuItems.filter(
                  (m) => m.category?.toLowerCase().includes(cat.name.toLowerCase())
                ).length;
                const isVisible = cat.status === 'VISIBLE';

                return (
                  <div
                    key={cat.id}
                    className={`bg-[#18120F] border p-5 rounded-2xl space-y-4 transition-all ${
                      isVisible ? 'border-white/10 hover:border-amber-500/30' : 'border-white/5 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#221A16] border border-amber-500/20 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                          {cat.icon}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-display text-lg font-bold text-white">{cat.name}</h3>
                            <span className="text-[10px] font-extrabold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                              {t('admin.categoriesMgmt.itemsCount', { count: count.toString() })}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-0.5 font-medium line-clamp-1">{cat.description}</p>
                        </div>
                      </div>

                      {/* Show/Hide Badge & Toggle */}
                      <button
                        onClick={() => handleToggleCategoryStatus(cat.id)}
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1.5 shrink-0 ${
                          isVisible
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                            : 'bg-zinc-800/80 border-zinc-700 text-zinc-400 hover:bg-zinc-800'
                        }`}
                        title={isVisible ? t('admin.menuMgmt.hidden') : t('admin.menuMgmt.visible')}
                      >
                        {isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        <span>{isVisible ? t('admin.categoriesMgmt.visibleCategories') : t('admin.categoriesMgmt.hiddenCategories')}</span>
                      </button>
                    </div>

                    {/* Bottom Actions & Reorder */}
                    <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs">
                      {/* Reorder Buttons */}
                      <div className="flex items-center gap-1 bg-[#221A16] p-1 rounded-xl border border-white/5">
                        <span className="text-[10px] font-mono text-zinc-500 px-2 font-bold">#{idx + 1}</span>
                        <button
                          disabled={idx === 0}
                          onClick={() => handleMoveCategory(idx, 'UP')}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                          title={t('admin.categoriesMgmt.moveUp')}
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          disabled={idx === categories.length - 1}
                          onClick={() => handleMoveCategory(idx, 'DOWN')}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                          title={t('admin.categoriesMgmt.moveDown')}
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Edit & Delete Controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEditCategory(cat)}
                          className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white hover:border-amber-500/40 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-amber-500" />
                          <span>{t('admin.categoriesMgmt.edit')}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 hover:border-red-500/30 transition-all cursor-pointer"
                          title={t('admin.categoriesMgmt.delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 4: TABLES & QR CODES (Premium Physical Card Design) */}
        {activeTab === 'tables' && (
          <div className="space-y-6">
            
            {/* Top Header Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
              <div>
                <h2 className="font-display text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-xl shadow-md">
                    🎴
                  </div>
                  <span>{t('admin.tablesMgmt.title')}</span>
                </h2>
                <p className="text-xs text-zinc-400 mt-1 font-medium">
                  {t('admin.tablesMgmt.subtitle')}
                </p>
              </div>

              {/* Action Buttons Top Right */}
              <div className="flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedQrStudioTableId(tables[0]?.id || 'TBL-001');
                    setIsQrStudioModalOpen(true);
                  }}
                  className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer ring-2 ring-amber-500/30"
                >
                  <Sparkles className="w-4 h-4 stroke-[2.5]" />
                  <span>🎨 QR Physical Card Studio</span>
                </button>

                <button
                  onClick={handlePrintAll}
                  className="px-4 py-2.5 rounded-xl bg-[#1C1613] hover:bg-zinc-800 border border-white/10 text-xs font-extrabold text-zinc-300 hover:text-white flex items-center gap-2 transition-all cursor-pointer uppercase tracking-wider"
                >
                  <Printer className="w-4 h-4 text-zinc-400" />
                  <span>{t('admin.tablesMgmt.printQr')}</span>
                </button>

                <button
                  onClick={handleDownloadSet}
                  className="px-4 py-2.5 rounded-xl bg-[#1C1613] hover:bg-zinc-800 border border-white/10 text-xs font-extrabold text-zinc-300 hover:text-white flex items-center gap-2 transition-all cursor-pointer uppercase tracking-wider"
                >
                  <Download className="w-4 h-4 text-zinc-400" />
                  <span>{t('admin.tablesMgmt.downloadQr')}</span>
                </button>

                <button
                  onClick={handleOpenAddTable}
                  className="px-5 py-2.5 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>{t('admin.tablesMgmt.addNewTable')}</span>
                </button>
              </div>
            </div>

            {/* Table QR Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tables.map((table) => {
                const isActive = table.status === 'ACTIVE';
                const cleanNum = table.name.replace(/^table\s*/i, '').trim() || table.id;
                const tableUrl = typeof window !== 'undefined' ? `${window.location.origin}/?table=${cleanNum}` : `https://artisancafe.app/?table=${cleanNum}`;

                return (
                  <div
                    key={table.id}
                    className="bg-[#18120F] border border-white/10 rounded-3xl p-5 flex flex-col justify-between hover:border-amber-500/40 transition-all group shadow-2xl relative overflow-hidden"
                  >
                    {/* Card Header Info */}
                    <div className="flex items-center justify-between border-b border-white/5 pb-3">
                      <div>
                        <h3 className="font-display text-xl font-extrabold text-white flex items-center gap-2">
                          <span>{table.name}</span>
                          <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                            {table.id}
                          </span>
                        </h3>
                        <p className="text-xs text-zinc-400 font-medium mt-0.5">
                          📍 {table.location}
                        </p>
                      </div>

                      <span
                        className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isActive
                            ? 'bg-[#281D17] text-amber-400 border border-amber-500/30'
                            : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                        }`}
                      >
                        {isActive ? t('admin.tablesMgmt.statusActive') : t('admin.tablesMgmt.statusInactive')}
                      </span>
                    </div>

                    {/* PHYSICAL QR CARD PREVIEW CONTAINER */}
                    <div className="my-4 flex flex-col items-center justify-center p-3 rounded-2xl bg-[#110d0b] border border-white/10 relative group/card cursor-pointer"
                      onClick={() => {
                        setSelectedQrStudioTableId(table.id);
                        setIsQrStudioModalOpen(true);
                      }}
                    >
                      {isActive ? (
                        <div className="transform scale-[0.88] origin-center transition-transform group-hover/card:scale-[0.92]">
                          <TableQrCard
                            config={{
                              tableNumber: cleanNum,
                              cafeName: 'Artisan Café',
                              cardSize: 'TABLETOP',
                            }}
                            baseUrl={typeof window !== 'undefined' ? window.location.origin : ''}
                            showShadow={true}
                          />
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-center p-12 space-y-3">
                          <div className="w-16 h-16 rounded-2xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-center text-zinc-600">
                            <QrCode className="w-8 h-8 opacity-40" />
                          </div>
                          <p className="text-xs font-bold text-zinc-500">Table QR Inactive</p>
                        </div>
                      )}

                      {/* Hover Overlay Button */}
                      {isActive && (
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs opacity-0 group-hover/card:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 rounded-2xl p-4">
                          <span className="px-4 py-2 bg-amber-500 text-zinc-950 font-black text-xs uppercase tracking-wider rounded-xl shadow-xl flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" />
                            <span>Customize & Print Card</span>
                          </span>
                          <span className="text-[10px] text-zinc-300 font-medium">Click to open Table Card Studio</span>
                        </div>
                      )}
                    </div>

                    {/* Bottom Actions Bar */}
                    <div className="border-t border-white/5 pt-3.5 flex items-center justify-between">
                      {/* Left Icons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            window.open(tableUrl, '_blank');
                          }}
                          disabled={!isActive}
                          title="Open Digital Menu Link"
                          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        >
                          <LinkIcon className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setSelectedQrStudioTableId(table.id);
                            setIsQrStudioModalOpen(true);
                          }}
                          disabled={!isActive}
                          title="Open Card Studio"
                          className="p-2 rounded-lg text-amber-400 hover:bg-amber-500/20 disabled:opacity-30 transition-colors cursor-pointer"
                        >
                          <Sparkles className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadSingleQR(table)}
                          disabled={!isActive}
                          title={t('admin.tablesMgmt.downloadQr')}
                          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePrintSingleQR(table)}
                          disabled={!isActive}
                          title={t('admin.tablesMgmt.printQr')}
                          className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors cursor-pointer"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Right Edit & Delete Buttons */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteTable(table.id)}
                          className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900 border border-red-500/30 text-red-400 hover:text-white transition-colors cursor-pointer"
                          title={t('admin.tablesMgmt.delete')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEditTable(table)}
                          className="px-3.5 py-1.5 rounded-xl bg-[#241C18] hover:bg-white/10 text-xs font-extrabold text-zinc-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer uppercase tracking-wider"
                        >
                          <Pencil className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{t('admin.tablesMgmt.edit')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* VIEW 6: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h2 className="font-display text-3xl font-extrabold text-white">{t('admin.settings.title')}</h2>
              <p className="text-xs text-zinc-400 mt-1">{t('admin.settings.subtitle')}</p>
            </div>

            <div className="bg-[#18120F] border border-amber-500/20 p-6 rounded-2xl max-w-xl space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-300">{t('admin.settings.cafeName')}</label>
                <input
                  type="text"
                  defaultValue="Artisan Café"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300">{t('admin.settings.currencyCode')}</label>
                <input
                  type="text"
                  defaultValue="ETB"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-300">{t('admin.settings.taxRate')}</label>
                <input
                  type="text"
                  defaultValue="5"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-xs text-white"
                />
              </div>

              <button
                onClick={() => alert(t('admin.settings.settingsSavedSuccess'))}
                className="w-full py-3 bg-amber-500 text-zinc-950 font-bold text-xs uppercase rounded-xl cursor-pointer"
              >
                {t('admin.settings.saveSettings')}
              </button>
            </div>
          </div>
        )}

      </main>

      {/* ADD / EDIT ITEM MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                {editingItem ? t('admin.menuMgmt.modalEditTitle') : t('admin.menuMgmt.modalAddTitle')}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
              {/* Item Names in 3 Languages */}
              <div className="space-y-2 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                <p className="font-bold text-amber-500 uppercase text-[10px] tracking-wider">Item Name (3 Languages)</p>
                <div>
                  <label className="font-semibold text-zinc-300">English Name (EN)</label>
                  <input
                    type="text"
                    required
                    value={formNameEn || formName}
                    onChange={(e) => {
                      setFormNameEn(e.target.value);
                      setFormName(e.target.value);
                    }}
                    placeholder="e.g. Caramel Macchiato"
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Afaan Oromoo Name (OM)</label>
                  <input
                    type="text"
                    value={formNameOm}
                    onChange={(e) => setFormNameOm(e.target.value)}
                    placeholder="e.g. Maakiyaatoo Karaameellaa"
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Amharic Name (AM)</label>
                  <input
                    type="text"
                    value={formNameAm}
                    onChange={(e) => setFormNameAm(e.target.value)}
                    placeholder="e.g. ካራሜል ማኪያቶ"
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">{t('admin.menuMgmt.category')}</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.icon} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-zinc-300">{t('admin.menuMgmt.subTag', { defaultValue: 'Sub-tag' })}</label>
                  <input
                    type="text"
                    value={formSubType}
                    onChange={(e) => setFormSubType(e.target.value)}
                    placeholder="e.g. Hot or Dessert"
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">{t('admin.menuMgmt.price')} (ETB)</label>
                  <input
                    type="number"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    placeholder="120"
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300">Is Featured Item?</label>
                  <div className="grid grid-cols-2 gap-1.5 mt-1">
                    <button
                      type="button"
                      onClick={() => setFormIsFeatured(true)}
                      className={`py-2 rounded-xl font-bold border transition-all cursor-pointer text-center ${
                        formIsFeatured ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormIsFeatured(false)}
                      className={`py-2 rounded-xl font-bold border transition-all cursor-pointer text-center ${
                        !formIsFeatured ? 'bg-zinc-800 border-zinc-700 text-zinc-400' : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </div>

              {/* Item Description in 3 Languages */}
              <div className="space-y-2 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                <p className="font-bold text-amber-500 uppercase text-[10px] tracking-wider">Item Description (3 Languages)</p>
                <div>
                  <label className="font-semibold text-zinc-300">English Description (EN)</label>
                  <textarea
                    rows={2}
                    value={formDescEn || formDescription}
                    onChange={(e) => {
                      setFormDescEn(e.target.value);
                      setFormDescription(e.target.value);
                    }}
                    placeholder="English product description..."
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Afaan Oromoo Description (OM)</label>
                  <textarea
                    rows={2}
                    value={formDescOm}
                    onChange={(e) => setFormDescOm(e.target.value)}
                    placeholder="Ibsa Afaan Oromoo..."
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>
                <div>
                  <label className="font-semibold text-zinc-300">Amharic Description (AM)</label>
                  <textarea
                    rows={2}
                    value={formDescAm}
                    onChange={(e) => setFormDescAm(e.target.value)}
                    placeholder="የምግብ አጭር መግለጫ በአማርኛ..."
                    className="w-full mt-1 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>
              </div>

              {/* Image Selection with 2 Options: Upload vs URL */}
              <div className="space-y-2">
                <label className="font-bold text-zinc-300 block">Item Image Option</label>

                {/* Option Mode Toggle Tabs */}
                <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900/90 rounded-xl border border-zinc-800">
                  <button
                    type="button"
                    onClick={() => setImageInputMode('upload')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      imageInputMode === 'upload'
                        ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setImageInputMode('url')}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      imageInputMode === 'url'
                        ? 'bg-[#D97706] text-zinc-950 shadow-md font-extrabold'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>Image URL</span>
                  </button>
                </div>

                {/* OPTION A: File Upload */}
                {imageInputMode === 'upload' ? (
                  <div className="space-y-3 pt-1">
                    <div className="relative border-2 border-dashed border-amber-500/30 hover:border-amber-500/60 rounded-xl p-4 bg-zinc-900/60 text-center transition-all group">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              const res = reader.result as string;
                              setFormImage(res);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <div className="flex flex-col items-center justify-center space-y-2 pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                          <Upload className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-white">Click or drag & drop image file</p>
                          <p className="text-[10px] text-zinc-400">PNG, JPG, WEBP up to 5MB</p>
                        </div>
                      </div>
                    </div>

                    {formImage && (
                      <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900 border border-zinc-800">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-black">
                          <Image src={formImage} alt="Preview" fill className="object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Image Loaded</span>
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate">
                            {formImage.startsWith('data:') ? 'Local file uploaded' : formImage}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setFormImage('')}
                          className="p-1 text-zinc-400 hover:text-red-400 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  /* OPTION B: Set Image URL */
                  <div className="space-y-3 pt-1">
                    <input
                      type="text"
                      value={formImage}
                      onChange={(e) => setFormImage(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-xs focus:border-amber-500"
                    />

                    {formImage && (
                      <div className="flex items-center gap-3 p-2 rounded-xl bg-zinc-900 border border-zinc-800">
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-white/10 bg-black">
                          <Image src={formImage} alt="Preview" fill className="object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-bold text-amber-400">URL Image Preview</p>
                          <p className="text-[10px] text-zinc-400 truncate">{formImage}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.menuMgmt.status')}</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setFormStatus('AVAILABLE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      formStatus === 'AVAILABLE' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.menuMgmt.visible')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormStatus('HIDDEN')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      formStatus === 'HIDDEN' ? 'bg-zinc-800 border-zinc-600 text-zinc-300' : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.menuMgmt.hidden')}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-bold uppercase rounded-xl transition-all shadow-lg mt-2 cursor-pointer"
              >
                {editingItem ? t('admin.menuMgmt.saveChanges') : t('admin.menuMgmt.createItem')}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT TABLE MODAL */}
      {isTableModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                {editingTable ? t('admin.tablesMgmt.modalEditTitle') : t('admin.tablesMgmt.modalAddTitle')}
              </h3>
              <button onClick={() => setIsTableModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTable} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300">{t('admin.tablesMgmt.tableName')}</label>
                <input
                  type="text"
                  required
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder="e.g. Table 05"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.tablesMgmt.locationZone', { defaultValue: 'Location / Seating Zone' })}</label>
                <select
                  value={tableLocation}
                  onChange={(e) => setTableLocation(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                >
                  <option value="Main Dining Room">{t('tables.mainDining', { defaultValue: 'Main Dining Room' })}</option>
                  <option value="Patio Deck">{t('tables.patioDeck', { defaultValue: 'Patio Deck' })}</option>
                  <option value="Window Seating">{t('tables.windowSeating', { defaultValue: 'Window Seating' })}</option>
                  <option value="Bar Counter">{t('tables.barCounter', { defaultValue: 'Bar Counter' })}</option>
                  <option value="VIP Lounge">{t('tables.vipLounge', { defaultValue: 'VIP Lounge' })}</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.tablesMgmt.tableCode')}</label>
                <input
                  type="text"
                  required
                  value={tableCodeId}
                  onChange={(e) => setTableCodeId(e.target.value)}
                  placeholder="e.g. TBL-005"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.tablesMgmt.status')}</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setTableStatus('ACTIVE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      tableStatus === 'ACTIVE'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.tablesMgmt.statusActive')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTableStatus('INACTIVE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      tableStatus === 'INACTIVE'
                        ? 'bg-zinc-800 border-zinc-600 text-zinc-300'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.tablesMgmt.statusInactive')}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                {editingTable && (
                  <button
                    type="button"
                    onClick={() => handleDeleteTable(editingTable.id)}
                    className="py-3 px-4 bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-400 font-bold uppercase rounded-xl transition-all cursor-pointer"
                  >
                    {t('admin.tablesMgmt.delete')}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-bold uppercase rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  {editingTable ? t('admin.tablesMgmt.saveChanges') : t('admin.tablesMgmt.createTable')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT CATEGORY MODAL */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                {editingCategory ? t('admin.categoriesMgmt.modalEditTitle') : t('admin.categoriesMgmt.modalAddTitle')}
              </h3>
              <button onClick={() => setIsCategoryModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300">{t('admin.categoriesMgmt.categoryName')}</label>
                <input
                  type="text"
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  placeholder="e.g. Special Offers"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300 mb-1.5 block">{t('admin.categoriesMgmt.emojiIcon')}</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {[
                    { key: 'coffee', label: t('categories.coffee', { defaultValue: 'Coffee' }), icon: '☕' },
                    { key: 'tea', label: t('categories.tea', { defaultValue: 'Tea' }), icon: '🍵' },
                    { key: 'cake', label: t('categories.cake', { defaultValue: 'Cake' }), icon: '🍰' },
                    { key: 'food', label: t('categories.food', { defaultValue: 'Food' }), icon: '🍔' },
                    { key: 'juice', label: t('categories.juice', { defaultValue: 'Juice' }), icon: '🥤' },
                    { key: 'breakfast', label: t('categories.breakfast', { defaultValue: 'Breakfast' }), icon: '🥐' },
                    { key: 'specialOffers', label: t('categories.specialOffers', { defaultValue: 'Special Offers' }), icon: '⭐' },
                    { key: 'desserts', label: t('categories.desserts', { defaultValue: 'Desserts' }), icon: '🍨' },
                    { key: 'salads', label: t('categories.salads', { defaultValue: 'Salads' }), icon: '🥗' },
                  ].map((preset) => (
                    <button
                      key={preset.icon}
                      type="button"
                      onClick={() => {
                        setCatIcon(preset.icon);
                        if (!catName) setCatName(preset.label);
                      }}
                      className={`px-2.5 py-1.5 rounded-xl border text-sm transition-all cursor-pointer flex items-center gap-1 ${
                        catIcon === preset.icon
                          ? 'bg-amber-500/20 border-amber-500 text-amber-400 scale-105 font-bold'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                      }`}
                    >
                      <span>{preset.icon}</span>
                      <span className="text-[10px] font-medium">{preset.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    placeholder="or custom emoji..."
                    className="w-24 p-2 rounded-xl bg-zinc-900 border border-zinc-700 text-white text-center text-lg"
                  />
                  <span className="text-[11px] text-zinc-500">{t('admin.categoriesMgmt.customEmoji', { defaultValue: 'Custom icon emoji' })}</span>
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.categoriesMgmt.description')}</label>
                <textarea
                  rows={2}
                  value={catDescription}
                  onChange={(e) => setCatDescription(e.target.value)}
                  placeholder="Short description of items in this category..."
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.categoriesMgmt.visibilityStatus')}</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setCatStatus('VISIBLE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      catStatus === 'VISIBLE'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>• {t('admin.categoriesMgmt.visibleCategories')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setCatStatus('HIDDEN')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      catStatus === 'HIDDEN'
                        ? 'bg-zinc-800 border-zinc-600 text-zinc-300'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>• {t('admin.categoriesMgmt.hiddenCategories')}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                {editingCategory && (
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(editingCategory.id)}
                    className="py-3 px-4 bg-red-950/60 hover:bg-red-900 border border-red-500/40 text-red-400 font-bold uppercase rounded-xl transition-all cursor-pointer"
                  >
                    {t('admin.categoriesMgmt.delete')}
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-bold uppercase rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  {editingCategory ? t('admin.categoriesMgmt.saveChanges') : t('admin.categoriesMgmt.createCategory')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD / EDIT WAITER MODAL */}
      {isWaiterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                {editingWaiter ? t('admin.waiters.editWaiter' as any) || 'Edit Waiter Account' : t('admin.waiters.addWaiter' as any) || 'Register New Waiter'}
              </h3>
              <button onClick={() => setIsWaiterModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWaiter} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300">{t('admin.waiters.waiterName' as any) || 'Waiter Full Name'}</label>
                <input
                  type="text"
                  required
                  value={waiterFormName}
                  onChange={(e) => setWaiterFormName(e.target.value)}
                  placeholder="e.g. Abebe Kebede"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">{t('admin.waiters.waiterCode' as any) || 'ID Badge Code'}</label>
                  <input
                    type="text"
                    required
                    value={waiterFormCode}
                    onChange={(e) => setWaiterFormCode(e.target.value)}
                    placeholder="e.g. W-101"
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="font-bold text-zinc-300">{t('admin.waiters.phone' as any) || 'Phone Number'}</label>
                  <input
                    type="text"
                    value={waiterFormPhone}
                    onChange={(e) => setWaiterFormPhone(e.target.value)}
                    placeholder="+251 91 123 4567"
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.waiters.dailyCredit' as any) || 'Daily Starting Credit Limit (ETB)'}</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={waiterFormCredit}
                  onChange={(e) => setWaiterFormCredit(e.target.value)}
                  placeholder="5000"
                  className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-white font-mono focus:border-amber-500"
                />
              </div>

              <div>
                <label className="font-bold text-zinc-300">{t('admin.waiters.status' as any) || 'Account Status'}</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setWaiterFormStatus('ACTIVE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      waiterFormStatus === 'ACTIVE'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.waiters.active' as any) || 'ACTIVE'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setWaiterFormStatus('INACTIVE')}
                    className={`py-2 rounded-xl font-bold border transition-all cursor-pointer ${
                      waiterFormStatus === 'INACTIVE'
                        ? 'bg-zinc-800 border-zinc-600 text-zinc-300'
                        : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                    }`}
                  >
                    • {t('admin.waiters.inactive' as any) || 'INACTIVE'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-bold uppercase rounded-xl transition-all shadow-lg mt-2 cursor-pointer"
              >
                {t('admin.waiters.saveWaiter' as any) || 'Save Waiter Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SET DAILY CREDIT MODAL */}
      {isCreditModalOpen && creditModalWaiter && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                Set Daily Starting Credit — {creditModalWaiter.name} ({creditModalWaiter.code})
              </h3>
              <button onClick={() => setIsCreditModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCredit} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-zinc-300">Daily Starting Credit Amount (ETB)</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={creditInputAmount}
                  onChange={(e) => setCreditInputAmount(e.target.value)}
                  placeholder="5000"
                  className="w-full mt-1 p-3 rounded-xl bg-zinc-900 border border-amber-500/40 text-amber-400 font-mono text-lg font-bold focus:outline-none"
                />
                <p className="text-[10px] text-zinc-400 mt-1">
                  Cashier records the starting money/credit limit issued to this waiter for the shift.
                </p>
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
      {isSettleModalOpen && settleModalItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#18120F] border border-amber-500/40 rounded-2xl p-6 max-w-lg w-full space-y-5 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-xl font-bold text-amber-500">
                Settle Daily Audit — {settleModalItem.waiterName} ({settleModalItem.waiterCode})
              </h3>
              <button onClick={() => setIsSettleModalOpen(false)} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettleDay} className="space-y-4 text-xs">
              <div className="bg-zinc-900/80 p-3.5 rounded-xl border border-white/5 space-y-2">
                <div className="flex justify-between text-zinc-300">
                  <span>Starting Credit:</span>
                  <span className="font-mono font-bold text-white">{settleModalItem.startingCredit.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Total Bottle Lid Tokens Issued:</span>
                  <span className="font-mono font-bold text-amber-400">🪙 {settleModalItem.itemsTakenCount} items</span>
                </div>
                <div className="flex justify-between text-zinc-300">
                  <span>Expected Total Value Sold:</span>
                  <span className="font-mono font-extrabold text-amber-400">{settleModalItem.totalValue.toLocaleString()} ETB</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-zinc-300">Cash Amount Collected (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    value={settleCashAmount}
                    onChange={(e) => setSettleCashAmount(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-emerald-400 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-zinc-300">Bank Transfer Amount (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    value={settleTransferAmount}
                    onChange={(e) => setSettleTransferAmount(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-zinc-900 border border-zinc-700 text-sky-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-zinc-300">Settlement Notes / Remarks</label>
                <textarea
                  rows={2}
                  value={settleNotes}
                  onChange={(e) => setSettleNotes(e.target.value)}
                  placeholder="Optional cashier audit notes..."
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
                  Confirm Settlement & Close Day
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PREMIUM PHYSICAL QR CARD STUDIO MODAL */}
      <TableQrCardGeneratorModal
        isOpen={isQrStudioModalOpen}
        onClose={() => setIsQrStudioModalOpen(false)}
        tables={tables}
        initialTableId={selectedQrStudioTableId}
        cafeName="Artisan Café"
      />

      {/* FIXED MOBILE BOTTOM NAVIGATION */}
      <MobileNav
        items={ADMIN_NAV_ITEMS}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        pendingWaiterCallsCount={waiterRequests.filter((r) => r.status === 'PENDING').length}
      />

      {/* PROFESSIONAL DELETE CONFIRMATION POPUP */}
      <DeleteConfirmationModal
        isOpen={deleteConfirmState.isOpen}
        title={deleteConfirmState.title}
        message={deleteConfirmState.message}
        itemName={deleteConfirmState.itemName}
        onClose={() => setDeleteConfirmState({ isOpen: false })}
        onConfirm={() => {
          if (deleteConfirmState.onConfirm) {
            deleteConfirmState.onConfirm();
          }
        }}
      />

      {/* LOGOUT CONFIRMATION POPUP */}
      <LogoutConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={() => {
          setIsLogoutModalOpen(false);
          authApi.logout().catch(() => {});
          if (onExitAdmin) onExitAdmin();
        }}
      />
    </div>
  );
};
