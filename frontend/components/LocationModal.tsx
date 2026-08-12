'use client';

import React from 'react';
import { X, MapPin, Clock, Phone, Mail } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/80 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="relative w-full max-w-lg rounded-2xl bg-[#18120F] border border-amber-500/30 p-6 sm:p-8 text-white shadow-2xl space-y-6 z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-1">
            <h3 className="font-display text-2xl font-bold text-amber-500">
              {t('location.title')}
            </h3>
            <p className="text-xs text-zinc-400">
              {t('location.subtitle')}
            </p>
          </div>

          <div className="space-y-4 text-xs sm:text-sm">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900 border border-white/5">
              <MapPin className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">{t('location.addressLabel')}</p>
                <p className="text-zinc-400">{t('location.addressVal')}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900 border border-white/5">
              <Clock className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">{t('location.hoursLabel')}</p>
                <p className="text-zinc-400">{t('location.hoursVal')}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-zinc-900 border border-white/5">
              <Phone className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-white">{t('location.phoneLabel')}</p>
                <p className="text-zinc-400">+251 91 123 4567</p>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 bg-amber-500 text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-amber-400 transition-colors cursor-pointer"
          >
            {t('location.getDirections')}
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

