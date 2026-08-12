'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Menu as MenuIcon, X, Sun, Moon, User, QrCode, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';
import { LanguageSelector } from '@/components/LanguageSelector';
import { WaiterRequest } from '@/app/page';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenMenu: () => void;
  onOpenGallery: () => void;
  onOpenLocation: () => void;
  onOpenLogin: () => void;
  onOpenAdmin: () => void;
  onOpenQr: () => void;
  activeSection: string;
  setActiveSection: (section: string) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
  onCallWaiter?: (tableNum: string) => { success: boolean; message: string };
  waiterRequests?: WaiterRequest[];
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenCart,
  onOpenMenu,
  onOpenGallery,
  onOpenLocation,
  onOpenLogin,
  onOpenAdmin,
  onOpenQr,
  activeSection,
  setActiveSection,
  theme,
  setTheme,
  onCallWaiter,
  waiterRequests = [],
}) => {
  const { t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 30) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { id: 'home', label: t('nav.home'), action: () => { setActiveSection('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); } },
    { id: 'menu', label: t('nav.menu'), action: () => { setActiveSection('menu'); onOpenMenu(); } },
    { id: 'about', label: t('nav.about'), action: () => { setActiveSection('about'); document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'gallery', label: t('nav.gallery'), action: () => { setActiveSection('gallery'); onOpenGallery(); } },
    { id: 'location', label: t('nav.location'), action: () => { setActiveSection('location'); onOpenLocation(); } },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? theme === 'dark'
            ? 'bg-[#120E0C]/90 backdrop-blur-md border-b border-[#D97706]/20 py-3 shadow-xl'
            : 'bg-white/90 backdrop-blur-md border-b border-amber-200 py-3 shadow-md'
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => { setActiveSection('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="flex items-center gap-2 group text-left focus:outline-none cursor-pointer"
        >
          <span className={`font-display text-2xl sm:text-3xl font-bold tracking-tight transition-colors ${
            theme === 'dark' ? 'text-[#F59E0B] group-hover:text-amber-400' : 'text-amber-800 group-hover:text-amber-900'
          }`}>
            Artisan Café
          </span>
        </button>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={item.action}
                className={`text-xs font-semibold tracking-wider uppercase transition-colors relative py-1 focus:outline-none cursor-pointer ${
                  isActive
                    ? theme === 'dark' ? 'text-amber-400' : 'text-amber-800'
                    : theme === 'dark' ? 'text-zinc-300 hover:text-white' : 'text-zinc-700 hover:text-black'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-500 rounded-full"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-3 lg:gap-4">
          {/* Language Selector */}
          <LanguageSelector theme={theme} />

          {/* Call Waiter Quick Launcher */}
          <button
            onClick={onOpenCart}
            title={t('waiter.callWaiter') || 'Call Waiter'}
            className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-bold border border-amber-500/40 text-amber-400 bg-amber-500/10 hover:bg-amber-500 hover:text-zinc-950 transition-all cursor-pointer"
          >
            <Bell className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{t('waiter.callWaiter') || '🔔 Call Waiter'}</span>
          </button>

          {/* QR Scan Quick Launcher */}
          <button
            onClick={onOpenQr}
            title={t('nav.scanDigitalMenu')}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              theme === 'dark' ? 'text-zinc-300 hover:text-amber-400 hover:bg-white/5' : 'text-zinc-700 hover:text-amber-800 hover:bg-black/5'
            }`}
          >
            <QrCode className="w-5 h-5" />
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title={t('nav.toggleTheme')}
            className={`p-2 rounded-full transition-colors cursor-pointer relative overflow-hidden ${
              theme === 'dark' ? 'text-amber-400 hover:bg-white/10' : 'text-amber-800 hover:bg-black/10'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`nav-theme-icon-${theme}`}
                initial={{ y: -16, opacity: 0, rotate: -90 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: 16, opacity: 0, rotate: 90 }}
                transition={{ duration: 0.35, ease: 'easeInOut' }}
              >
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Login Link */}
          <button
            onClick={onOpenLogin}
            className={`text-xs font-semibold tracking-wider uppercase px-3 py-2 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer ${
              theme === 'dark' ? 'text-zinc-200 hover:text-white hover:bg-white/5' : 'text-zinc-800 hover:text-black hover:bg-black/5'
            }`}
          >
            <User className="w-4 h-4 text-amber-500" />
            {t('nav.login')}
          </button>

          {/* Admin Link */}
          <button
            onClick={onOpenAdmin}
            className="text-xs font-bold tracking-wider uppercase px-3 py-2 rounded-md transition-colors border border-amber-500/40 text-amber-400 hover:bg-amber-500 hover:text-zinc-950 flex items-center gap-1.5 cursor-pointer"
          >
            {t('nav.adminPanel')}
          </button>

          {/* ORDER NOW Button */}
          <button
            onClick={onOpenCart}
            className="bg-amber-600 hover:bg-amber-500 text-zinc-950 font-bold text-xs tracking-wider uppercase px-5 py-2.5 rounded-full transition-all shadow-lg hover:shadow-amber-500/20 active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 stroke-[2.5]" />
            <span>{t('nav.orderNow')}</span>
            {cartCount > 0 && (
              <span className="bg-zinc-950 text-amber-400 text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center ml-1">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex sm:hidden items-center gap-2">
          <LanguageSelector theme={theme} variant="dropdown" />
          <button
            onClick={onOpenCart}
            className="p-2 relative text-amber-400 focus:outline-none"
          >
            <ShoppingBag className="w-6 h-6" />
            {cartCount > 0 && (
              <span className="absolute top-1 right-1 bg-amber-500 text-zinc-950 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg ${theme === 'dark' ? 'text-zinc-200' : 'text-zinc-800'}`}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <MenuIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`sm:hidden border-b px-6 py-6 ${
              theme === 'dark' ? 'bg-[#1A1310] border-amber-900/40 text-zinc-200' : 'bg-amber-50 border-amber-200 text-zinc-800'
            }`}
          >
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    item.action();
                    setMobileMenuOpen(false);
                  }}
                  className="text-left font-semibold tracking-wider text-sm py-2 border-b border-white/5 uppercase flex items-center justify-between cursor-pointer"
                >
                  <span>{item.label}</span>
                  <span className="text-amber-500">→</span>
                </button>
              ))}

              <div className="pt-4 flex flex-col gap-3">
                <button
                  onClick={() => {
                    onOpenLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-lg border border-amber-500/30 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <User className="w-4 h-4 text-amber-500" />
                  {t('nav.loginToAccount')}
                </button>
                <button
                  onClick={() => {
                    onOpenQr();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-2.5 rounded-lg bg-zinc-800 text-amber-400 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  {t('nav.scanDigitalMenu')}
                </button>
                <button
                  onClick={() => {
                    onOpenCart();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full py-3 rounded-full bg-amber-500 text-zinc-950 font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  {t('nav.orderNow')} ({cartCount})
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

