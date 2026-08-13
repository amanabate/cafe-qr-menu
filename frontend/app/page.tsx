'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from '@/components/Navbar';
import { Hero } from '@/components/Hero';
import { OurStory } from '@/components/OurStory';
import { FeaturedSelection } from '@/components/FeaturedSelection';
import { Footer } from '@/components/Footer';
import { DigitalMenuModal } from '@/components/DigitalMenuModal';
import { CartDrawer, CartItem } from '@/components/CartDrawer';
import { QrScanModal } from '@/components/QrScanModal';
import { GalleryModal } from '@/components/GalleryModal';
import { LocationModal } from '@/components/LocationModal';
import { LoginModal } from '@/components/LoginModal';
import { AdminPanel } from '@/components/AdminPanel';
import { CashierDashboard } from '@/components/CashierDashboard';
import { MENU_ITEMS, MenuItem } from '@/data/menu';
import { playWaiterAlarmSound } from '@/lib/audio';
import { menuItemsApi, waiterCallsApi } from '@/lib/api';

export interface WaiterRequest {
  id: string;
  tableNumber: string;
  requestedAt: string;
  status: 'PENDING' | 'SERVED';
}

export default function HomePage() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [activeSection, setActiveSection] = useState('home');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isCashierOpen, setIsCashierOpen] = useState(false);

  // Live Waiter Call State
  const [waiterRequests, setWaiterRequests] = useState<WaiterRequest[]>([
    {
      id: 'WR-840',
      tableNumber: 'Table 12',
      requestedAt: '2 mins ago',
      status: 'PENDING',
    },
  ]);

  // Fetch live menu items and waiter calls from backend if accessible
  useEffect(() => {
    async function loadBackendData() {
      try {
        const apiItems = await menuItemsApi.list();
        if (apiItems && apiItems.length > 0) {
          const mapped: MenuItem[] = apiItems.map((item) => ({
            id: item.id,
            name: item.name,
            name_en: item.name_en ?? undefined,
            name_om: item.name_om ?? undefined,
            name_am: item.name_am ?? undefined,
            category: item.category.name as MenuItem['category'],
            subType: item.subType ?? undefined,
            price: item.price,
            currency: item.currency,
            description: item.description,
            description_en: item.description_en ?? undefined,
            description_om: item.description_om ?? undefined,
            description_am: item.description_am ?? undefined,
            image: item.image,
            status: item.status,
            popular: item.isPopular,
            featured: item.isFeatured,
            calories: item.calories ?? undefined,
            prepTime: item.prepTime ?? undefined,
            vegetarian: item.isVegetarian,
            spicy: item.isSpicy,
            nuts: item.containsNuts,
          }));
          setMenuItems(mapped);
        }
      } catch {
        // Fallback to static menu items if backend is offline or starting
      }

      try {
        const apiCalls = await waiterCallsApi.list();
        if (apiCalls && apiCalls.length >= 0) {
          const mappedCalls: WaiterRequest[] = apiCalls.map((c) => ({
            id: c.id,
            tableNumber: c.tableNumber,
            requestedAt: new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            status: c.status,
          }));
          setWaiterRequests(mappedCalls);
        }
      } catch {
        // Fallback to initial local state
      }
    }

    loadBackendData();
  }, []);

  // Cart state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Modals state
  const [isMenuModalOpen, setIsMenuModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isGalleryModalOpen, setIsGalleryModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const featuredItems = menuItems.filter((item) => item.featured && item.status !== 'HIDDEN');
  const todaysFavorites = menuItems.filter((item) => item.popular && item.status !== 'HIDDEN');

  const handleCallWaiter = (tableNum: string): { success: boolean; message: string } => {
    const cleanNum = tableNum.trim() || '12';
    const normalizedTable = cleanNum.toLowerCase().startsWith('table')
      ? cleanNum
      : `Table ${cleanNum}`;

    const existing = waiterRequests.find(
      (r) =>
        r.tableNumber.toLowerCase() === normalizedTable.toLowerCase() &&
        r.status === 'PENDING',
    );

    if (existing) {
      return {
        success: false,
        message: `A waiter has already been notified for ${normalizedTable} and is on their way!`,
      };
    }

    const newReq: WaiterRequest = {
      id: `WR-${Math.floor(100 + Math.random() * 900)}`,
      tableNumber: normalizedTable,
      requestedAt: 'Just now',
      status: 'PENDING',
    };

    setWaiterRequests((prev) => [newReq, ...prev]);
    playWaiterAlarmSound();

    // Fire & forget backend persistence call
    waiterCallsApi.create(normalizedTable).catch(() => {});

    return {
      success: true,
      message: `🔔 Waiter notified for ${normalizedTable}! Staff is on the way.`,
    };
  };

  const handleMarkServed = (id: string) => {
    setWaiterRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'SERVED' } : r)),
    );
    waiterCallsApi.markServed(id).catch(() => {});
  };

  const handleAddToCart = (
    item: MenuItem,
    customization?: { milk?: string; sweetness?: string; extraShot?: boolean },
  ) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (ci) =>
          ci.item.id === item.id &&
          JSON.stringify(ci.customization) === JSON.stringify(customization),
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      } else {
        return [...prev, { item, quantity: 1, customization }];
      }
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (index: number, delta: number) => {
    setCartItems((prev) => {
      const updated = [...prev];
      updated[index].quantity += delta;
      if (updated[index].quantity <= 0) {
        return updated.filter((_, i) => i !== index);
      }
      return updated;
    });
  };

  const handleRemoveItem = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  if (isCashierOpen) {
    return (
      <CashierDashboard
        onExit={() => setIsCashierOpen(false)}
        onOpenAdmin={() => {
          setIsCashierOpen(false);
          setIsAdminOpen(true);
        }}
      />
    );
  }

  if (isAdminOpen) {
    return (
      <AdminPanel
        menuItems={menuItems}
        onUpdateMenuItems={(updated) => setMenuItems(updated)}
        onExitAdmin={() => setIsAdminOpen(false)}
        waiterRequests={waiterRequests}
        onMarkServed={handleMarkServed}
      />
    );
  }

  return (
    <div
      className={`min-h-screen font-sans theme-transition transition-colors duration-700 ease-in-out relative ${
        theme === 'dark' ? 'bg-[#120E0C] text-[#E5DDD5]' : 'bg-[#FAF7F2] text-zinc-900'
      }`}
    >
      {/* Smooth Theme Cross-Fade Transition Overlay */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`theme-crossfade-${theme}`}
          initial={{ opacity: 0.35 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none fixed inset-0 z-50 ${
            theme === 'dark' ? 'bg-[#120E0C]' : 'bg-[#FAF7F2]'
          }`}
        />
      </AnimatePresence>

      <Navbar
        cartCount={totalCartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenMenu={() => setIsMenuModalOpen(true)}
        onOpenGallery={() => setIsGalleryModalOpen(true)}
        onOpenLocation={() => setIsLocationModalOpen(true)}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCashier={() => setIsCashierOpen(true)}
        onOpenQr={() => setIsQrModalOpen(true)}
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        theme={theme}
        setTheme={setTheme}
        onCallWaiter={handleCallWaiter}
        waiterRequests={waiterRequests}
      />

      <Hero
        onOpenMenu={() => setIsMenuModalOpen(true)}
        onOpenGallery={() => setIsGalleryModalOpen(true)}
        onOpenQr={() => setIsQrModalOpen(true)}
        onAddToCart={(item) => handleAddToCart(item)}
        todaysFavorites={todaysFavorites}
        theme={theme}
      />

      <OurStory theme={theme} />

      <FeaturedSelection
        items={featuredItems}
        onAddToCart={(item) => handleAddToCart(item)}
        onOpenMenu={() => setIsMenuModalOpen(true)}
        theme={theme}
      />

      <Footer
        onOpenMenu={() => setIsMenuModalOpen(true)}
        onOpenLocation={() => setIsLocationModalOpen(true)}
        theme={theme}
      />

      <DigitalMenuModal
        isOpen={isMenuModalOpen}
        onClose={() => setIsMenuModalOpen(false)}
        onAddToCart={handleAddToCart}
        items={menuItems}
        theme={theme}
        onCallWaiter={handleCallWaiter}
        waiterRequests={waiterRequests}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        theme={theme}
        onCallWaiter={handleCallWaiter}
        waiterRequests={waiterRequests}
      />

      <QrScanModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        onSuccessScan={() => setIsMenuModalOpen(true)}
      />

      <GalleryModal
        isOpen={isGalleryModalOpen}
        onClose={() => setIsGalleryModalOpen(false)}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCashier={() => setIsCashierOpen(true)}
      />
    </div>
  );
}
