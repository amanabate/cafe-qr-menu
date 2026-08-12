'use client';

import React from 'react';
import Image from 'next/image';
import { Plus, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { MenuItem } from '@/data/menu';
import { useLanguage } from '@/context/LanguageContext';
import { getTranslatedMenuItem } from '@/data/menuTranslations';

interface FeaturedSelectionProps {
  items: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
  onOpenMenu: () => void;
  theme: 'dark' | 'light';
}

export const FeaturedSelection: React.FC<FeaturedSelectionProps> = ({
  items,
  onAddToCart,
  onOpenMenu,
  theme,
}) => {
  const { t, language } = useLanguage();

  return (
    <section className={`py-20 sm:py-28 transition-colors border-t border-amber-900/20 ${
      theme === 'dark' ? 'bg-[#18120F]' : 'bg-[#F5F0E8]'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className={`font-display text-3xl sm:text-5xl font-extrabold tracking-tight ${
              theme === 'dark' ? 'text-white' : 'text-zinc-900'
            }`}
          >
            {t('featured.title')}
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className={`text-sm sm:text-base font-normal ${
              theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'
            }`}
          >
            {t('featured.subtitle')}
          </motion.p>
        </div>

        {/* 3 Featured Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {items
            .filter((item) => item.status !== 'HIDDEN' && item.isAvailable !== false)
            .map((item, index) => {
            const translatedItem = getTranslatedMenuItem(item, language);
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.15 }}
                className={`rounded-2xl overflow-hidden flex flex-col justify-between transition-all group ${
                  theme === 'dark'
                    ? 'bg-[#221B17] hover:bg-[#28201C] border border-amber-500/15 hover:border-amber-500/40 shadow-xl'
                    : 'bg-white hover:bg-amber-50/50 border border-amber-200 hover:border-amber-400 shadow-md'
                }`}
              >
                {/* Card Header Image */}
                <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-zinc-900">
                  <Image
                    src={item.image}
                    alt={translatedItem.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                </div>

                {/* Card Body Content */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className={`font-display text-xl font-bold ${
                        theme === 'dark' ? 'text-white' : 'text-zinc-900'
                      }`}>
                        {translatedItem.name}
                      </h3>
                      {item.popular && (
                        <span className="bg-amber-500/20 text-amber-400 border border-amber-500/40 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shrink-0">
                          {t('featured.popular')}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs sm:text-sm line-clamp-2 leading-relaxed ${
                      theme === 'dark' ? 'text-zinc-400' : 'text-zinc-600'
                    }`}>
                      {translatedItem.description}
                    </p>
                  </div>

                  {/* Card Footer Price & Add Button */}
                  <div className="pt-2 flex items-center justify-between border-t border-white/5">
                    <span className="font-display text-lg font-bold text-amber-500">
                      {item.price} {item.currency}
                    </span>
                    <button
                      onClick={() => onAddToCart(item)}
                      className="w-9 h-9 rounded-full bg-zinc-800 hover:bg-amber-500 text-zinc-300 hover:text-zinc-950 flex items-center justify-center transition-all cursor-pointer active:scale-90"
                      title={t('hero.addToOrder')}
                    >
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Menu Link CTA */}
        <div className="mt-16 text-center">
          <button
            onClick={onOpenMenu}
            className="inline-flex items-center gap-2 font-display text-xs sm:text-sm font-bold uppercase tracking-widest text-amber-500 hover:text-amber-400 border-b-2 border-amber-500/60 hover:border-amber-400 pb-1 transition-all group cursor-pointer"
          >
            <span>{t('featured.viewFullMenu')}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

      </div>
    </section>
  );
};

