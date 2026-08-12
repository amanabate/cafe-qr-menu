'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  X,
  Search,
  Plus,
  Filter,
  Check,
  Clock,
  Flame,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  Tag,
  Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MENU_ITEMS, MenuItem } from '@/data/menu';
import { useLanguage } from '@/context/LanguageContext';
import { getTranslatedMenuItem } from '@/data/menuTranslations';
import { WaiterRequest } from '@/app/page';

interface DigitalMenuModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (
    item: MenuItem,
    customization?: { milk?: string; sweetness?: string; extraShot?: boolean }
  ) => void;
  theme: 'dark' | 'light';
  items?: MenuItem[];
  onCallWaiter?: (tableNum: string) => { success: boolean; message: string };
  waiterRequests?: WaiterRequest[];
}

export const DigitalMenuModal: React.FC<DigitalMenuModalProps> = ({
  isOpen,
  onClose,
  onAddToCart,
  theme,
  items = MENU_ITEMS,
  onCallWaiter,
  waiterRequests = [],
}) => {
  const { t, language } = useLanguage();
  const [tableNumber, setTableNumber] = useState('12');
  const [waiterToast, setWaiterToast] = useState<string | null>(null);

  // Basic Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Smart Filters State
  const [smartFilters, setSmartFilters] = useState({
    vegetarian: false,
    spicy: false,
    containsNuts: false,
    chicken: false,
    popular: false,
  });

  // Price Range Search State (in ETB)
  const [selectedPricePreset, setSelectedPricePreset] = useState<string>('all');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [showPricePanel, setShowPricePanel] = useState(false);

  // Customization Dialog State
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [milkChoice, setMilkChoice] = useState('Whole Milk');
  const [sweetness, setSweetness] = useState('100% Sweetness');
  const [extraShot, setExtraShot] = useState(false);

  if (!isOpen) return null;

  const itemCategories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)));
  const defaultCategories = ['Coffee', 'Food', 'Cake', 'Juice', 'Tea', 'Breakfast', 'Special Offers'];
  const categories = ['All', ...Array.from(new Set([...defaultCategories, ...itemCategories]))];

  // Toggle smart filter boolean
  const toggleSmartFilter = (key: keyof typeof smartFilters) => {
    setSmartFilters((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle Price Presets
  const handlePricePreset = (preset: string) => {
    setSelectedPricePreset(preset);
    if (preset === 'all') {
      setMinPrice('');
      setMaxPrice('');
    } else if (preset === '100') {
      setMinPrice('');
      setMaxPrice(100);
    } else if (preset === '200') {
      setMinPrice('');
      setMaxPrice(200);
    } else if (preset === '300') {
      setMinPrice('');
      setMaxPrice(300);
    } else if (preset === '500') {
      setMinPrice('');
      setMaxPrice(500);
    }
  };

  // Handle Quick "Under 300 ETB" Toggle
  const toggleUnder300Filter = () => {
    if (maxPrice === 300 && selectedPricePreset === '300') {
      handlePricePreset('all');
    } else {
      handlePricePreset('300');
    }
  };

  // Reset / Clear All Filters
  const handleClearAllFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSmartFilters({
      vegetarian: false,
      spicy: false,
      containsNuts: false,
      chicken: false,
      popular: false,
    });
    setSelectedPricePreset('all');
    setMinPrice('');
    setMaxPrice('');
  };

  // Compute count of active filters
  const activeSmartFiltersCount = Object.values(smartFilters).filter(Boolean).length;
  const hasPriceFilter = minPrice !== '' || maxPrice !== '' || selectedPricePreset !== 'all';
  const hasCategoryFilter = selectedCategory !== 'All';
  const hasSearchFilter = searchQuery.trim().length > 0;
  const totalActiveFilters =
    activeSmartFiltersCount +
    (hasPriceFilter ? 1 : 0) +
    (hasCategoryFilter ? 1 : 0) +
    (hasSearchFilter ? 1 : 0);

  // Filter Items Engine
  const filteredItems = items.filter((item) => {
    if (item.status === 'HIDDEN' || item.isAvailable === false) return false;

    const translatedItem = getTranslatedMenuItem(item, language);
    const query = searchQuery.toLowerCase().trim();

    // 1. Category Match
    const matchesCategory =
      selectedCategory === 'All' ||
      item.category.toLowerCase().includes(selectedCategory.toLowerCase());

    // 2. Search Query Match
    const matchesSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      translatedItem.name.toLowerCase().includes(query) ||
      translatedItem.description.toLowerCase().includes(query) ||
      (item.subType && item.subType.toLowerCase().includes(query));

    // 3. Smart Dietary & Ingredient Filters
    const matchesVegetarian =
      !smartFilters.vegetarian ||
      item.isVegetarian ||
      (item.dietary &&
        (item.dietary.includes('Vegetarian') || item.dietary.includes('Vegan')));

    const matchesSpicy = !smartFilters.spicy || Boolean(item.isSpicy);

    const matchesContainsNuts = !smartFilters.containsNuts || Boolean(item.containsNuts);

    const matchesChicken =
      !smartFilters.chicken ||
      Boolean(item.isChicken) ||
      item.name.toLowerCase().includes('chicken') ||
      item.description.toLowerCase().includes('chicken');

    const matchesPopular = !smartFilters.popular || Boolean(item.popular);

    // 4. Price Search Match in ETB
    const matchesMinPrice = minPrice === '' || item.price >= Number(minPrice);
    const matchesMaxPrice = maxPrice === '' || item.price <= Number(maxPrice);

    return (
      matchesCategory &&
      matchesSearch &&
      matchesVegetarian &&
      matchesSpicy &&
      matchesContainsNuts &&
      matchesChicken &&
      matchesPopular &&
      matchesMinPrice &&
      matchesMaxPrice
    );
  });

  const handleCustomAdd = () => {
    if (customizingItem) {
      onAddToCart(customizingItem, {
        milk: milkChoice,
        sweetness,
        extraShot,
      });
      setCustomizingItem(null);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative w-full max-w-5xl h-[92vh] rounded-3xl flex flex-col shadow-2xl z-10 border overflow-hidden ${
            theme === 'dark'
              ? 'bg-[#18120F] border-amber-500/30 text-white'
              : 'bg-white border-amber-300 text-zinc-900'
          }`}
        >
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-amber-500/20 flex items-center justify-between gap-4 shrink-0 bg-black/20">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl sm:text-3xl font-black text-amber-500 tracking-tight">
                  {t('digitalMenu.title') || 'Artisan Digital Menu'}
                </h2>
                {totalActiveFilters > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 font-extrabold text-[10px]">
                    {totalActiveFilters} Active
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {t('digitalMenu.subtitle') || 'Select items to add directly to your table order'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {/* Call Waiter Action Button */}
              <button
                type="button"
                onClick={() => {
                  if (onCallWaiter) {
                    const res = onCallWaiter(tableNumber || '12');
                    setWaiterToast(res.message);
                    setTimeout(() => setWaiterToast(null), 4000);
                  }
                }}
                className={`px-3 py-1.5 rounded-xl font-extrabold text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 flex items-center gap-1.5 cursor-pointer ${
                  waiterRequests?.some(
                    (r) =>
                      r.tableNumber.toLowerCase() === `table ${(tableNumber || '12').toLowerCase()}` &&
                      r.status === 'PENDING'
                  )
                    ? 'bg-amber-500/20 border border-amber-500/50 text-amber-300'
                    : 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                }`}
              >
                <Bell className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden xs:inline">
                  {waiterRequests?.some(
                    (r) =>
                      r.tableNumber.toLowerCase() === `table ${(tableNumber || '12').toLowerCase()}` &&
                      r.status === 'PENDING'
                  )
                    ? '🔔 Waiter Called'
                    : t('waiter.callWaiter') || '🔔 Call Waiter'}
                </span>
              </button>

              {totalActiveFilters > 0 && (
                <button
                  onClick={handleClearAllFilters}
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('digitalMenu.clearAllFilters') || 'Clear All'}</span>
                </button>
              )}
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Waiter Notification Toast */}
          {waiterToast && (
            <div className="bg-amber-500/20 border-b border-amber-500/40 text-amber-300 text-xs font-bold px-4 py-2 text-center animate-fade-in flex items-center justify-center gap-2">
              <span>{waiterToast}</span>
            </div>
          )}

          {/* Controls Bar: Search + Category Pills + Smart Filters + Price Filter */}
          <div className="p-4 border-b border-amber-500/15 shrink-0 space-y-3 bg-black/10 overflow-x-hidden">
            
            {/* Top Bar: Search Input & Price Search Accordion Toggle */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Field */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    t('digitalMenu.searchPlaceholder') || 'Search coffee, pastries, pizza, chicken...'
                  }
                  className={`w-full pl-10 pr-8 py-2.5 rounded-xl text-xs font-medium border focus:outline-none transition-all ${
                    theme === 'dark'
                      ? 'bg-zinc-900/90 border-zinc-700 text-white focus:border-amber-500 placeholder-zinc-500'
                      : 'bg-zinc-100 border-zinc-300 text-zinc-900 focus:border-amber-600 placeholder-zinc-400'
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Price Filter Toggle Button */}
              <button
                onClick={() => setShowPricePanel(!showPricePanel)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                  hasPriceFilter || showPricePanel
                    ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-md shadow-amber-500/20'
                    : theme === 'dark'
                    ? 'bg-zinc-900 border-zinc-700 text-amber-400 hover:border-amber-500/50'
                    : 'bg-zinc-100 border-zinc-300 text-amber-600 hover:border-amber-500'
                }`}
              >
                <Tag className="w-4 h-4" />
                <span>
                  {hasPriceFilter
                    ? maxPrice
                      ? `≤ ${maxPrice} ETB`
                      : `Min ${minPrice} ETB`
                    : t('digitalMenu.priceFilterTitle') || 'Filter by Price (ETB)'}
                </span>
                {showPricePanel ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Collapsible Price Filter Panel */}
            <AnimatePresence>
              {showPricePanel && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3.5 rounded-2xl bg-zinc-900/90 border border-amber-500/30 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      <span>{t('digitalMenu.priceFilterTitle') || 'Filter by Price in ETB'}</span>
                    </p>
                    <button
                      onClick={() => handlePricePreset('all')}
                      className="text-[11px] font-bold text-zinc-400 hover:text-white cursor-pointer"
                    >
                      {t('digitalMenu.resetFilters') || 'Reset Price'}
                    </button>
                  </div>

                  {/* Preset Price Quick Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    {[
                      { id: 'all', label: t('digitalMenu.allPrices') || 'All Prices' },
                      { id: '100', label: t('digitalMenu.under100') || 'Under 100 ETB' },
                      { id: '200', label: t('digitalMenu.under200') || 'Under 200 ETB' },
                      { id: '300', label: t('digitalMenu.under300') || 'Under 300 ETB' },
                      { id: '500', label: t('digitalMenu.under500') || 'Under 500 ETB' },
                    ].map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handlePricePreset(preset.id)}
                        className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                          selectedPricePreset === preset.id
                            ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:border-amber-500/50'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>

                  {/* Custom Price Range Numeric Inputs */}
                  <div className="pt-2 border-t border-white/10 flex items-center gap-3">
                    <span className="text-xs font-medium text-zinc-400 shrink-0">
                      {t('digitalMenu.customPriceRange') || 'Custom Range'}:
                    </span>

                    <div className="flex items-center gap-2 flex-1 max-w-xs">
                      <input
                        type="number"
                        placeholder={t('digitalMenu.minPrice') || 'Min ETB'}
                        value={minPrice}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : Number(e.target.value);
                          setMinPrice(val);
                          setSelectedPricePreset('custom');
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                      <span className="text-zinc-500 text-xs">–</span>
                      <input
                        type="number"
                        placeholder={t('digitalMenu.maxPrice') || 'Max ETB'}
                        value={maxPrice}
                        onChange={(e) => {
                          const val = e.target.value === '' ? '' : Number(e.target.value);
                          setMaxPrice(val);
                          setSelectedPricePreset('custom');
                        }}
                        className="w-full px-3 py-1.5 rounded-lg bg-zinc-800 border border-zinc-700 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Category Pills Scrollable Row */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat;
                const catKey = cat === 'All' ? 'all' : cat === 'Artisanal Teas' ? 'artisanalTeas' : cat.toLowerCase();
                const catLabel = cat === 'All' 
                  ? t('digitalMenu.allCategories') || 'All Categories' 
                  : t(`categories.${catKey}`) || cat;

                return (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-xs font-bold px-4 py-1.5 rounded-full whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-zinc-950 shadow-md'
                        : theme === 'dark'
                        ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    }`}
                  >
                    {catLabel}
                  </button>
                );
              })}
            </div>

            {/* Smart Filters Quick Row (Dietary, Ingredients, Popularity, Quick Price) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1 border-t border-white/5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-500/80 shrink-0 mr-1 flex items-center gap-1">
                <SlidersHorizontal className="w-3 h-3" />
                <span>{t('digitalMenu.smartFiltersTitle') || 'Smart Filters'}:</span>
              </span>

              {/* Vegetarian */}
              <button
                onClick={() => toggleSmartFilter('vegetarian')}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  smartFilters.vegetarian
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-emerald-500/40'
                }`}
              >
                <span>{t('digitalMenu.filterVegetarian') || '🌱 Vegetarian'}</span>
                {smartFilters.vegetarian && <Check className="w-3 h-3" />}
              </button>

              {/* Spicy */}
              <button
                onClick={() => toggleSmartFilter('spicy')}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  smartFilters.spicy
                    ? 'bg-rose-500/20 border-rose-500 text-rose-400 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-rose-500/40'
                }`}
              >
                <span>{t('digitalMenu.filterSpicy') || '🌶 Spicy'}</span>
                {smartFilters.spicy && <Check className="w-3 h-3" />}
              </button>

              {/* Contains Nuts */}
              <button
                onClick={() => toggleSmartFilter('containsNuts')}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  smartFilters.containsNuts
                    ? 'bg-amber-600/20 border-amber-500 text-amber-400 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-amber-500/40'
                }`}
              >
                <span>{t('digitalMenu.filterContainsNuts') || '🥜 Contains Nuts'}</span>
                {smartFilters.containsNuts && <Check className="w-3 h-3" />}
              </button>

              {/* Chicken */}
              <button
                onClick={() => toggleSmartFilter('chicken')}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  smartFilters.chicken
                    ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-orange-500/40'
                }`}
              >
                <span>{t('digitalMenu.filterChicken') || '🍗 Chicken'}</span>
                {smartFilters.chicken && <Check className="w-3 h-3" />}
              </button>

              {/* Popular */}
              <button
                onClick={() => toggleSmartFilter('popular')}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  smartFilters.popular
                    ? 'bg-amber-400/20 border-amber-400 text-amber-300 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-amber-400/40'
                }`}
              >
                <span>{t('digitalMenu.filterPopular') || '⭐ Popular'}</span>
                {smartFilters.popular && <Check className="w-3 h-3" />}
              </button>

              {/* Quick Under 300 ETB */}
              <button
                onClick={toggleUnder300Filter}
                className={`text-xs font-bold px-3 py-1 rounded-xl border flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                  maxPrice === 300 && selectedPricePreset === '300'
                    ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-sm'
                    : 'bg-zinc-800/80 border-zinc-700 text-zinc-300 hover:border-blue-500/40'
                }`}
              >
                <span>{t('digitalMenu.filterUnder300') || '💰 Under 300 ETB'}</span>
                {maxPrice === 300 && selectedPricePreset === '300' && <Check className="w-3 h-3" />}
              </button>
            </div>

            {/* Active Filter Chips Dismissal Bar */}
            {totalActiveFilters > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">
                  Active:
                </span>

                {selectedCategory !== 'All' && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/30">
                    Category: {selectedCategory}
                    <button onClick={() => setSelectedCategory('All')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {searchQuery && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold border border-amber-500/30">
                    Search: &quot;{searchQuery}&quot;
                    <button onClick={() => setSearchQuery('')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {smartFilters.vegetarian && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/20 text-emerald-300 text-[11px] font-bold border border-emerald-500/30">
                    🌱 Vegetarian
                    <button onClick={() => toggleSmartFilter('vegetarian')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {smartFilters.spicy && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/20 text-rose-300 text-[11px] font-bold border border-rose-500/30">
                    🌶 Spicy
                    <button onClick={() => toggleSmartFilter('spicy')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {smartFilters.containsNuts && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-600/20 text-amber-300 text-[11px] font-bold border border-amber-500/30">
                    🥜 Contains Nuts
                    <button onClick={() => toggleSmartFilter('containsNuts')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {smartFilters.chicken && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-orange-500/20 text-orange-300 text-[11px] font-bold border border-orange-500/30">
                    🍗 Chicken
                    <button onClick={() => toggleSmartFilter('chicken')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {smartFilters.popular && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400/20 text-amber-300 text-[11px] font-bold border border-amber-400/30">
                    ⭐ Popular
                    <button onClick={() => toggleSmartFilter('popular')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                {hasPriceFilter && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 text-[11px] font-bold border border-blue-500/30">
                    Price:{' '}
                    {minPrice !== '' && maxPrice !== ''
                      ? `${minPrice}-${maxPrice} ETB`
                      : maxPrice !== ''
                      ? `≤ ${maxPrice} ETB`
                      : `≥ ${minPrice} ETB`}
                    <button onClick={() => handlePricePreset('all')} className="hover:text-white cursor-pointer ml-1">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}

                <button
                  onClick={handleClearAllFilters}
                  className="text-[11px] font-bold text-rose-400 hover:underline ml-auto cursor-pointer"
                >
                  {t('digitalMenu.clearAllFilters') || 'Clear All'}
                </button>
              </div>
            )}

          </div>

          {/* Menu Items List Grid */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Items Count Badge */}
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>
                {t('digitalMenu.itemsFound', { count: filteredItems.length }) ||
                  `${filteredItems.length} items found`}
              </span>
            </div>

            {filteredItems.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <p className="font-display text-lg text-zinc-400">
                  {t('digitalMenu.noItemsFound') || 'No menu items found matching your filters.'}
                </p>
                <button
                  onClick={handleClearAllFilters}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('digitalMenu.resetFilters') || 'Reset All Filters'}</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredItems.map((item) => {
                  const translatedItem = getTranslatedMenuItem(item, language);
                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border flex gap-4 transition-all duration-300 hover:shadow-xl ${
                        theme === 'dark'
                          ? 'bg-zinc-900/80 border-amber-900/30 hover:border-amber-500/50'
                          : 'bg-amber-50/40 border-amber-200 hover:border-amber-400'
                      }`}
                    >
                      {/* Item Thumbnail */}
                      <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden shrink-0 bg-zinc-950">
                        <Image
                          src={item.image}
                          alt={translatedItem.name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Content Details */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          {/* Title & Popular Tag */}
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-display text-base font-bold truncate text-amber-500">
                              {translatedItem.name}
                            </h3>
                            {item.popular && (
                              <span className="text-[9px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded-full uppercase shrink-0">
                                {t('digitalMenu.popularBadge') || 'POPULAR'}
                              </span>
                            )}
                          </div>

                          {/* Description */}
                          <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                            {translatedItem.description}
                          </p>

                          {/* Ingredient & Dietary Badges */}
                          <div className="flex flex-wrap items-center gap-1 mt-2">
                            {item.isVegetarian && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                                🌱 Veg
                              </span>
                            )}
                            {item.isSpicy && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
                                🌶 Spicy
                              </span>
                            )}
                            {item.containsNuts && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-600/15 text-amber-400 border border-amber-500/30">
                                🥜 Nuts
                              </span>
                            )}
                            {item.isChicken && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-orange-500/15 text-orange-400 border border-orange-500/30">
                                🍗 Chicken
                              </span>
                            )}
                            {item.calories && (
                              <span className="text-[9px] text-zinc-500 flex items-center gap-0.5 ml-1">
                                <Flame className="w-3 h-3 text-amber-500" />
                                {item.calories}
                              </span>
                            )}
                            {item.prepTime && (
                              <span className="text-[9px] text-zinc-500 flex items-center gap-0.5">
                                <Clock className="w-3 h-3 text-amber-500" />
                                {item.prepTime}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Price in ETB & Add Button */}
                        <div className="flex items-center justify-between pt-2 border-t border-white/10 mt-2">
                          <span className="font-display font-black text-amber-400 text-sm sm:text-base">
                            {item.price} {item.currency}
                          </span>

                          <div className="flex items-center gap-2">
                            {(item.category.includes('Coffee') || item.category.includes('Espresso')) && (
                              <button
                                onClick={() => setCustomizingItem(item)}
                                className="text-[10px] font-bold text-amber-400 hover:underline px-2 py-1 cursor-pointer"
                              >
                                {t('digitalMenu.customizable') || 'Customizable'}
                              </button>
                            )}

                            <button
                              onClick={() => onAddToCart(item)}
                              className="bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer shadow-md shadow-amber-500/20 active:scale-95"
                            >
                              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                              <span>{t('featured.addToCart') || 'ADD'}</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Item Customization Modal Sub-Dialog */}
          {customizingItem && (
            <div className="absolute inset-0 z-20 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="bg-[#221B17] border border-amber-500/40 rounded-2xl p-6 max-w-md w-full space-y-5 text-white shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-amber-500">
                      {t('digitalMenu.customizeOrderTitle') || 'Customize Order'}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      {getTranslatedMenuItem(customizingItem, language).name}
                    </p>
                  </div>
                  <button
                    onClick={() => setCustomizingItem(null)}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Milk Option */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('digitalMenu.milkChoice') || 'Select Milk'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Whole Milk', 'Oat Milk', 'Almond Milk'].map((m) => (
                      <button
                        key={m}
                        onClick={() => setMilkChoice(m)}
                        className={`py-2 px-2 text-[11px] font-semibold rounded-lg border text-center transition-all cursor-pointer ${
                          milkChoice === m
                            ? 'bg-amber-500 text-zinc-950 border-amber-500 font-bold'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sweetness Option */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-300 uppercase tracking-wider">
                    {t('digitalMenu.sweetnessChoice') || 'Select Sweetness Level'}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['100% Sweet', '50% Less Sweet', 'No Sugar'].map((s) => (
                      <button
                        key={s}
                        onClick={() => setSweetness(s)}
                        className={`py-2 px-2 text-[11px] font-semibold rounded-lg border text-center transition-all cursor-pointer ${
                          sweetness === s
                            ? 'bg-amber-500 text-zinc-950 border-amber-500 font-bold'
                            : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extra Shot Option */}
                <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-zinc-800">
                  <span className="text-xs font-bold text-zinc-200">
                    {t('digitalMenu.extraShot', {
                      price: 30,
                      currency: customizingItem.currency,
                    }) || `Extra Espresso Shot (+30 ${customizingItem.currency})`}
                  </span>
                  <input
                    type="checkbox"
                    checked={extraShot}
                    onChange={(e) => setExtraShot(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
                  />
                </div>

                <button
                  onClick={handleCustomAdd}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-black text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg cursor-pointer"
                >
                  {t('digitalMenu.addCustomizedToCart', {
                    price: customizingItem.price,
                    currency: customizingItem.currency,
                  }) || `ADD TO CART • ${customizingItem.price} ${customizingItem.currency}`}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
