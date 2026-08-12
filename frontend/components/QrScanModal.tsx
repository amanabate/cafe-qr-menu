'use client';

import React, { useState } from 'react';
import { X, QrCode, Camera, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '@/context/LanguageContext';

interface QrScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessScan: () => void;
}

export const QrScanModal: React.FC<QrScanModalProps> = ({
  isOpen,
  onClose,
  onSuccessScan,
}) => {
  const { t } = useLanguage();
  const [scanning, setScanning] = useState(false);
  const [scannedTable, setScannedTable] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSimulateScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setScannedTable('Table #04');
    }, 1500);
  };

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
          className="relative w-full max-w-sm rounded-2xl bg-[#18120F] border border-amber-500/30 p-6 text-white shadow-2xl space-y-6 text-center z-10"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="space-y-2 pt-2">
            <h3 className="font-display text-xl font-bold text-amber-500">
              {t('qr.title')}
            </h3>
            <p className="text-xs text-zinc-400">
              {t('qr.subtitle')}
            </p>
          </div>

          {scannedTable ? (
            <div className="py-6 space-y-4">
              <CheckCircle className="w-12 h-12 text-amber-400 mx-auto" />
              <p className="font-display text-lg font-bold text-white">
                {t('qr.connected', { table: scannedTable })}
              </p>
              <button
                onClick={() => {
                  setScannedTable(null);
                  onClose();
                  onSuccessScan();
                }}
                className="w-full py-2.5 bg-amber-500 text-zinc-950 font-bold text-xs uppercase rounded-xl cursor-pointer"
              >
                {t('qr.openMenu')}
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Simulated Camera Viewport Frame */}
              <div className="relative aspect-square w-full rounded-xl border-2 border-dashed border-amber-500/40 bg-zinc-950/80 flex flex-col items-center justify-center p-4 overflow-hidden group">
                <QrCode className="w-24 h-24 text-amber-500/80 group-hover:scale-105 transition-transform" />
                {scanning && (
                  <div className="absolute inset-x-0 h-1 bg-amber-500 shadow-[0_0_15px_#F59E0B] animate-pulse top-1/2" />
                )}
                <div className="absolute inset-2 border border-amber-500/20 rounded-lg pointer-events-none" />
              </div>

              <button
                onClick={handleSimulateScan}
                disabled={scanning}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs tracking-wider uppercase rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                {scanning ? t('qr.scanning') : t('qr.simulateScan')}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

