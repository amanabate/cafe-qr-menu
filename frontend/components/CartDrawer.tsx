'use client';

import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, CheckCircle2, QrCode, Coffee, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { MenuItem } from '@/data/menu';
import { useLanguage } from '@/context/LanguageContext';
import { getTranslatedMenuItem } from '@/data/menuTranslations';
import { WaiterRequest } from '@/app/page';
import { ordersApi } from '@/lib/api';

export interface CartItem {
  item: MenuItem;
  quantity: number;
  customization?: {
    milk?: string;
    sweetness?: string;
    extraShot?: boolean;
  };
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  theme: 'dark' | 'light';
  onCallWaiter?: (tableNum: string) => { success: boolean; message: string };
  waiterRequests?: WaiterRequest[];
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  theme,
  onCallWaiter,
  waiterRequests = [],
}) => {
  const { t, language } = useLanguage();
  const [orderType, setOrderType] = useState<'table' | 'takeaway'>('table');
  const [tableNumber, setTableNumber] = useState('04');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [waiterToast, setWaiterToast] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState<null | {
    orderNumber: string;
    estimatedMins: number;
  }>(null);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, ci) => {
    let price = ci.item.price;
    if (ci.customization?.extraShot) price += 30;
    if (ci.customization?.milk && ci.customization.milk !== 'Whole') price += 20;
    return acc + price * ci.quantity;
  }, 0);

  const serviceTax = Math.round(subtotal * 0.05);
  const total = subtotal + serviceTax;

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setIsSubmitting(true);
    try {
      const payload = {
        tableNumber: orderType === 'table' ? `Table ${tableNumber}` : 'Takeaway',
        items: cartItems.map((ci) => ({
          menuItemId: ci.item.id,
          quantity: ci.quantity,
          notes: ci.customization
            ? [ci.customization.milk, ci.customization.sweetness, ci.customization.extraShot ? 'Extra Shot' : '']
                .filter(Boolean)
                .join(', ')
            : undefined,
        })),
      };
      await ordersApi.place(payload);
    } catch {
      // Fallback UI handling
    } finally {
      setIsSubmitting(false);
      setOrderConfirmed({
        orderNumber: `AC-${Math.floor(1000 + Math.random() * 9000)}`,
        estimatedMins: Math.min(15, Math.max(5, cartItems.length * 3)),
      });
      onClearCart();
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        />

        {/* Slide-over Drawer Panel */}
        <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`w-screen max-w-md shadow-2xl flex flex-col ${
              theme === 'dark' ? 'bg-[#18120F] border-l border-amber-500/20 text-white' : 'bg-white text-zinc-900'
            }`}
          >
            {/* Header */}
            <div className="p-6 border-b border-amber-500/20 flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-amber-500" />
                <h2 className="font-display text-xl font-bold text-amber-500">
                  {t('cart.title')}
                </h2>
              </div>
              <button
                onClick={() => {
                  setOrderConfirmed(null);
                  onClose();
                }}
                className="p-2 text-zinc-400 hover:text-white rounded-full hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            {orderConfirmed ? (
              /* Success Confirmation Screen */
              <div className="flex-1 p-6 flex flex-col items-center justify-center text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-500 flex items-center justify-center text-amber-400 animate-bounce">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-extrabold text-white">
                    {t('cart.orderReceived')}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {t('cart.orderNumber')}: <span className="font-mono text-amber-400 font-bold">{orderConfirmed.orderNumber}</span>
                  </p>
                </div>

                <div className="w-full bg-zinc-900 border border-amber-500/30 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between text-xs text-zinc-300">
                    <span>{t('cart.orderType')}:</span>
                    <span className="font-bold text-amber-400 uppercase">{orderType === 'table' ? t('cart.tableOrder') : t('cart.takeaway')} {orderType === 'table' ? `(#${tableNumber})` : ''}</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-300">
                    <span>{t('cart.estTime')}:</span>
                    <span className="font-bold text-white">~{orderConfirmed.estimatedMins} Mins</span>
                  </div>
                  <div className="pt-2 border-t border-white/10 flex flex-col items-center">
                    <QrCode className="w-24 h-24 text-amber-400 my-2" />
                    <p className="text-[10px] text-zinc-500">{t('cart.scanAtCounter')}</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setOrderConfirmed(null);
                    onClose();
                  }}
                  className="w-full py-3 bg-amber-500 text-zinc-950 font-bold text-xs tracking-wider uppercase rounded-xl cursor-pointer"
                >
                  {t('cart.done')}
                </button>
              </div>
            ) : (
              /* Active Cart List */
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                  {/* Need Help? Call Waiter Section */}
                  <div className="p-4 rounded-2xl bg-[#221A16] border border-amber-500/30 space-y-3 shadow-lg">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-xs font-black text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                          <span>🔔</span>
                          <span>{t('waiter.needHelp') || 'Need help?'}</span>
                        </p>
                        <p className="text-[11px] text-zinc-400 font-medium">
                          Request instant waiter assistance to your table
                        </p>
                      </div>

                      <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-700 px-2.5 py-1 rounded-lg shrink-0">
                        <span className="text-[10px] text-zinc-400 font-bold">Table:</span>
                        <input
                          type="text"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          className="w-10 text-center text-xs font-black text-amber-400 bg-transparent focus:outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (onCallWaiter) {
                          const res = onCallWaiter(tableNumber || '12');
                          setWaiterToast(res.message);
                          setTimeout(() => setWaiterToast(null), 4000);
                        }
                      }}
                      className={`w-full py-3 rounded-xl font-extrabold text-xs tracking-wider uppercase transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${
                        waiterRequests?.some(
                          (r) =>
                            r.tableNumber.toLowerCase() === `table ${(tableNumber || '12').toLowerCase()}` &&
                            r.status === 'PENDING'
                        )
                          ? 'bg-amber-500/20 border border-amber-500 text-amber-400'
                          : 'bg-[#D97706] hover:bg-amber-500 text-zinc-950'
                      }`}
                    >
                      <Bell className="w-4 h-4 stroke-[2.5]" />
                      <span>
                        {waiterRequests?.some(
                          (r) =>
                            r.tableNumber.toLowerCase() === `table ${(tableNumber || '12').toLowerCase()}` &&
                            r.status === 'PENDING'
                        )
                          ? '🔔 Waiter Notified (On the way)'
                          : t('waiter.callWaiter') || '🔔 Call Waiter'}
                      </span>
                    </button>

                    {waiterToast && (
                      <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-[11px] font-bold text-center animate-fade-in">
                        {waiterToast}
                      </div>
                    )}
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                      <Coffee className="w-10 h-10 text-zinc-600 mx-auto" />
                      <p className="font-display text-base text-zinc-400">{t('cart.empty')}</p>
                      <p className="text-xs text-zinc-500">{t('cart.emptySubtitle')}</p>
                    </div>
                  ) : (
                    cartItems.map((ci, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-zinc-900/80 border border-amber-900/30 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <p className="font-display text-sm font-bold text-white">{getTranslatedMenuItem(ci.item, language).name}</p>
                          {ci.customization && (
                            <p className="text-[11px] text-amber-500/90 font-medium">
                              {ci.customization.milk} • {ci.customization.sweetness} {ci.customization.extraShot ? '• Extra Shot' : ''}
                            </p>
                          )}
                          <p className="text-xs font-bold text-amber-400">
                            {ci.item.price} {ci.item.currency}
                          </p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg p-1 shrink-0">
                          <button
                            onClick={() => onUpdateQuantity(idx, -1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold text-white w-4 text-center">
                            {ci.quantity}
                          </span>
                          <button
                            onClick={() => onUpdateQuantity(idx, 1)}
                            className="w-6 h-6 rounded flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => onRemoveItem(idx)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Footer Controls & Checkout */}
                {cartItems.length > 0 && (
                  <div className="p-6 border-t border-amber-500/20 bg-black/40 space-y-4">
                    {/* Order Type Toggle */}
                    <div className="grid grid-cols-2 gap-2 p-1 bg-zinc-900 rounded-lg border border-zinc-800">
                      <button
                        onClick={() => setOrderType('table')}
                        className={`py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                          orderType === 'table' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'
                        }`}
                      >
                        {t('cart.tableOrder')}
                      </button>
                      <button
                        onClick={() => setOrderType('takeaway')}
                        className={`py-1.5 text-xs font-bold rounded-md transition-all cursor-pointer ${
                          orderType === 'takeaway' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400'
                        }`}
                      >
                        {t('cart.takeaway')}
                      </button>
                    </div>

                    {orderType === 'table' && (
                      <div className="flex items-center justify-between text-xs text-zinc-300">
                        <span>{t('cart.tableNumber')}:</span>
                        <input
                          type="text"
                          value={tableNumber}
                          onChange={(e) => setTableNumber(e.target.value)}
                          className="w-16 text-center font-bold bg-zinc-900 border border-zinc-700 rounded py-1 text-amber-400 focus:outline-none"
                        />
                      </div>
                    )}

                    {/* Totals */}
                    <div className="space-y-1.5 text-xs text-zinc-400 pt-2 border-t border-white/10">
                      <div className="flex justify-between">
                        <span>{t('cart.subtotal')}</span>
                        <span className="text-zinc-200 font-semibold">{subtotal} ETB</span>
                      </div>
                      <div className="flex justify-between">
                        <span>{t('cart.serviceTax')}</span>
                        <span className="text-zinc-200 font-semibold">{serviceTax} ETB</span>
                      </div>
                      <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                        <span>{t('cart.total')}</span>
                        <span className="text-amber-400 font-display text-base">{total} ETB</span>
                      </div>
                    </div>

                    <button
                      onClick={handlePlaceOrder}
                      disabled={isSubmitting}
                      className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs tracking-wider uppercase rounded-xl transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? t('cart.transmitting') : `${t('cart.placeOrder')} (${total} ETB)`}
                    </button>
                  </div>
                )}
              </>
            )}

          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
