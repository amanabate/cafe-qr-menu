'use client';

import React from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';

interface OurStoryProps {
  theme: 'dark' | 'light';
}

export const OurStory: React.FC<OurStoryProps> = ({ theme }) => {
  const { t } = useLanguage();

  return (
    <section id="about-section" className={`py-20 sm:py-28 transition-colors ${
      theme === 'dark' ? 'bg-[#120E0C] text-zinc-200' : 'bg-[#FAF7F2] text-zinc-800'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Image Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-amber-500/20 group">
              <Image
                src="https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=1200&auto=format&fit=crop"
                alt="Freshly Roasted Single Origin Beans"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            </div>
          </motion.div>

          {/* Right Column: Story Copy */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="space-y-2">
              <span className="text-xs font-extrabold tracking-widest text-amber-500 uppercase">
                {t('story.badge')}
              </span>
              <h2 className={`font-display text-3xl sm:text-5xl font-bold tracking-tight leading-tight ${
                theme === 'dark' ? 'text-white' : 'text-zinc-900'
              }`}>
                {t('story.titleLine1')}
                <br />
                {t('story.titleLine2')}
              </h2>
            </div>

            <p className={`text-sm sm:text-base leading-relaxed font-normal ${
              theme === 'dark' ? 'text-zinc-300' : 'text-zinc-600'
            }`}>
              {t('story.p1')}
            </p>
            <p className={`text-sm sm:text-base leading-relaxed font-normal ${
              theme === 'dark' ? 'text-zinc-300' : 'text-zinc-600'
            }`}>
              {t('story.p2')}
            </p>

            <div className="pt-4 grid grid-cols-3 gap-6 border-t border-amber-500/20">
              <div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-500">{t('story.stat1Val')}</p>
                <p className="text-xs text-zinc-400 mt-1 uppercase tracking-wider font-semibold">{t('story.stat1Label')}</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-500">{t('story.stat2Val')}</p>
                <p className="text-xs text-zinc-400 mt-1 uppercase tracking-wider font-semibold">{t('story.stat2Label')}</p>
              </div>
              <div>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-500">{t('story.stat3Val')}</p>
                <p className="text-xs text-zinc-400 mt-1 uppercase tracking-wider font-semibold">{t('story.stat3Label')}</p>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

