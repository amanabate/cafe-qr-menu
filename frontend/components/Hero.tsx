'use client';

import React from 'react';
import Image from 'next/image';
import { ChevronUp, ChevronDown, Maximize2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem } from '@/data/menu';
import { useLanguage } from '@/context/LanguageContext';
import { getTranslatedMenuItem } from '@/data/menuTranslations';
import { HeroBackgroundVideo } from './HeroBackgroundVideo';

interface HeroProps {
  onOpenMenu: () => void;
  onOpenGallery: () => void;
  onOpenQr: () => void;
  onAddToCart: (item: MenuItem) => void;
  todaysFavorites: MenuItem[];
  theme: 'dark' | 'light';
}

export const Hero: React.FC<HeroProps> = ({
  onOpenMenu,
  onOpenGallery,
  onOpenQr,
  onAddToCart,
  todaysFavorites,
  theme,
}) => {
  const { t, language } = useLanguage();
  const [favoritesExpanded, setFavoritesExpanded] = React.useState(true);

  return (
    <section className="relative min-h-[92vh] sm:min-h-screen flex items-center pt-24 pb-16 overflow-hidden">
      {/* Continuous Culinary Story Background Video (Kitchen -> Pizza -> Food Served -> Cafe Atmosphere) */}
      <HeroBackgroundVideo />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Text Column */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="space-y-1">
              <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white leading-[1.08]">
                {t('hero.titleLine1')}
                <br />
                <span className="text-amber-500">{t('hero.titleLine2')}</span>
              </h1>
            </div>

            <p className="text-zinc-300 text-base sm:text-lg max-w-xl font-normal leading-relaxed">
              {t('hero.subtitle')}
            </p>

            {/* Action CTA Buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenMenu}
                className="bg-[#D97706] hover:bg-amber-500 text-zinc-950 font-extrabold text-xs sm:text-sm tracking-wider uppercase px-8 py-3.5 rounded-sm transition-all shadow-lg hover:shadow-amber-500/25 active:scale-95 flex items-center gap-2 group cursor-pointer"
              >
                <span>{t('hero.exploreMenu')}</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onOpenGallery}
                className="bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white font-bold text-xs sm:text-sm tracking-wider uppercase px-8 py-3.5 rounded-sm border border-zinc-700/80 transition-all backdrop-blur-md active:scale-95 cursor-pointer"
              >
                {t('hero.viewCafe')}
              </button>
            </div>
          </motion.div>

          {/* Right Floating Interactive Widgets Column */}
          <div className="lg:col-span-5 relative flex flex-col sm:flex-row lg:flex-col gap-6 justify-center items-end">
            
            {/* Widget 1: Today's Favorites Card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="w-full sm:w-72 glass-panel rounded-xl p-4 shadow-2xl border border-amber-500/20 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <h3 className="font-display text-sm font-bold tracking-wide text-white">
                    {t('hero.todaysFavorites')}
                  </h3>
                </div>
                <button
                  onClick={() => setFavoritesExpanded(!favoritesExpanded)}
                  className="text-zinc-400 hover:text-amber-400 p-1 transition-colors cursor-pointer"
                >
                  {favoritesExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>

              {favoritesExpanded && (
                <div className="space-y-3">
                  {todaysFavorites.slice(0, 2).map((item) => {
                    const translatedItem = getTranslatedMenuItem(item, language);
                    return (
                      <div
                        key={item.id}
                        onClick={() => onAddToCart(item)}
                        className="group flex items-center gap-3 p-2 rounded-lg bg-black/40 hover:bg-black/70 border border-white/5 hover:border-amber-500/40 transition-all cursor-pointer"
                      >
                        <div className="relative w-12 h-12 rounded-md overflow-hidden shrink-0">
                          <Image
                            src={item.image}
                            alt={translatedItem.name}
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate group-hover:text-amber-400 transition-colors">
                            {translatedItem.name}
                          </p>
                          <p className="text-[11px] text-amber-500 font-semibold mt-0.5">
                            {item.price} {item.currency}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onAddToCart(item);
                          }}
                          className="w-7 h-7 rounded-full bg-amber-500/20 hover:bg-amber-500 text-amber-400 hover:text-zinc-950 font-bold flex items-center justify-center text-xs transition-colors cursor-pointer"
                          title={t('hero.addToOrder')}
                        >
                          +
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>

            {/* Widget 2: Digital Menu Glass Scanner Card */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              onClick={onOpenQr}
              className="w-full sm:w-72 glass-panel rounded-xl p-5 shadow-2xl border border-amber-500/30 backdrop-blur-xl flex flex-col items-center text-center cursor-pointer group hover:border-amber-500 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-amber-500/15 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-zinc-950 transition-all mb-3">
                <Maximize2 className="w-6 h-6 stroke-[2]" />
              </div>
              <h3 className="font-display text-base font-bold text-white group-hover:text-amber-400 transition-colors">
                {t('hero.digitalMenuTitle')}
              </h3>
              <p className="text-[10px] font-bold tracking-widest text-amber-500/90 uppercase mt-1">
                {t('hero.digitalMenuSub')}
              </p>
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
};

