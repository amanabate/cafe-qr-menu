'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GALLERY_IMAGES } from '@/data/menu';
import { useLanguage } from '@/context/LanguageContext';

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GalleryModal: React.FC<GalleryModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!isOpen) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % GALLERY_IMAGES.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + GALLERY_IMAGES.length) % GALLERY_IMAGES.length);
  };

  const currentImage = GALLERY_IMAGES[currentIndex];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative w-full max-w-4xl rounded-2xl bg-[#18120F] border border-amber-500/30 overflow-hidden shadow-2xl z-10 flex flex-col"
        >
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-amber-500">
              {t('gallery.title')}
            </h3>
            <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white cursor-pointer">
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Image Display */}
          <div className="relative aspect-[16/9] w-full bg-black flex items-center justify-center overflow-hidden">
            <Image
              src={currentImage.url}
              alt={currentImage.title}
              fill
              className="object-cover transition-all duration-500"
              referrerPolicy="no-referrer"
            />

            {/* Nav Arrows */}
            <button
              onClick={handlePrev}
              className="absolute left-4 p-2 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-zinc-950 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 p-2 rounded-full bg-black/60 hover:bg-amber-500 text-white hover:text-zinc-950 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Caption */}
          <div className="p-6 bg-zinc-900/90 space-y-1">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-xl font-bold text-white">{currentImage.title}</h4>
              <span className="text-xs text-amber-400 font-mono">
                {currentIndex + 1} / {GALLERY_IMAGES.length}
              </span>
            </div>
            <p className="text-xs text-zinc-400">{currentImage.description}</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

