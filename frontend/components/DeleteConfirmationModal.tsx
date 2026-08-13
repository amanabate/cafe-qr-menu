'use client';

import React from 'react';
import { AlertTriangle, Trash2, X, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export interface DeleteConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  itemName?: string;
  confirmText?: string;
  cancelText?: string;
  isLoading?: boolean;
}

export const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  itemName,
  confirmText,
  cancelText,
  isLoading = false,
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  const modalTitle = title || t('admin.deleteModal.title' as any) || 'Delete Confirmation';
  const modalMessage = message || t('admin.deleteModal.message' as any) || 'Are you sure you want to delete this?';
  const modalConfirmText = confirmText || t('admin.deleteModal.confirm' as any) || 'Yes, Delete';
  const modalCancelText = cancelText || t('admin.deleteModal.cancel' as any) || 'Cancel';
  const warningText = t('admin.deleteModal.warning' as any) || 'This action cannot be undone.';

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#18120F] border border-red-500/30 rounded-3xl p-6 max-w-sm sm:max-w-md w-full shadow-2xl space-y-5 text-white transform transition-all animate-in zoom-in-95 duration-200 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Glow background */}
        <div className="absolute -top-16 -left-16 w-44 h-44 bg-red-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-white p-1.5 rounded-full hover:bg-white/5 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Icon */}
        <div className="pt-2 flex justify-center">
          <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-400 shadow-lg shadow-red-950/50 relative">
            <AlertTriangle className="w-7 h-7 stroke-[2.2] animate-bounce" />
            <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-red-500 animate-ping" />
          </div>
        </div>

        {/* Text Content */}
        <div className="text-center space-y-2 px-2">
          <h3 className="font-display text-xl font-black text-white tracking-tight">
            {modalTitle}
          </h3>

          <p className="text-xs sm:text-sm text-zinc-300 font-medium leading-relaxed">
            {modalMessage}
          </p>

          {itemName && (
            <div className="pt-1">
              <span className="inline-block px-3 py-1.5 rounded-xl bg-red-950/40 border border-red-500/30 text-amber-300 font-bold text-xs max-w-full truncate shadow-sm">
                "{itemName}"
              </span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-center gap-1.5 text-[11px] text-red-400/90 font-semibold">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{warningText}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
          >
            {modalCancelText}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-red-950/50 active:scale-95 flex items-center justify-center gap-2 border border-red-400/30 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isLoading ? 'Deleting...' : modalConfirmText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
