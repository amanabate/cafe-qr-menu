'use client';

import React from 'react';
import { NavItem, NavTab } from '@/config/navigation';
import { useLanguage } from '@/context/LanguageContext';

interface MobileNavProps {
  items: NavItem[];
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  pendingWaiterCallsCount?: number;
}

export const MobileNav: React.FC<MobileNavProps> = ({
  items,
  activeTab,
  onTabChange,
  pendingWaiterCallsCount = 0,
}) => {
  const { t } = useLanguage();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#18120F]/95 backdrop-blur-md border-t border-[#261D18] px-1 py-1.5 flex items-center justify-around md:hidden shadow-2xl">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;
        const label = t(`admin.tabs.${item.id}` as any) || item.label;
        const isWaiterCalls = item.id === 'waiter-calls';

        return (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`flex flex-col items-center justify-center flex-1 py-1 px-1 rounded-xl transition-all min-h-[48px] touch-manipulation cursor-pointer relative ${
              isActive
                ? 'text-[#D97706]'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
            aria-label={label}
          >
            <div
              className={`p-1.5 rounded-xl transition-all relative ${
                isActive
                  ? 'bg-[#D97706]/15 text-[#D97706] scale-110 shadow-sm'
                  : 'bg-transparent text-zinc-400'
              }`}
            >
              <Icon className="w-5 h-5 stroke-[2.2]" />
              {isWaiterCalls && pendingWaiterCallsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse border border-zinc-950">
                  {pendingWaiterCallsCount}
                </span>
              )}
            </div>
            <span
              className={`text-[10px] leading-none mt-1 tracking-tight truncate max-w-full ${
                isActive ? 'text-[#D97706] font-extrabold' : 'text-zinc-400 font-medium'
              }`}
            >
              {label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
