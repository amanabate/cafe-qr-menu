'use client';

import React from 'react';
import { Calendar } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

export type DateRangePeriod = 'Today' | 'Week' | 'Month' | 'Year';

interface DateRangeSelectorProps {
  value: DateRangePeriod;
  onChange: (period: DateRangePeriod) => void;
  variant?: 'pills' | 'tabs' | 'compact' | 'dropdown';
  className?: string;
  showIcon?: boolean;
}

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({
  value,
  onChange,
  variant = 'pills',
  className = '',
  showIcon = true,
}) => {
  const { t } = useLanguage();

  const periods: { id: DateRangePeriod; label: string }[] = [
    { id: 'Today', label: t('dateRange.today') },
    { id: 'Week', label: t('dateRange.thisWeek') },
    { id: 'Month', label: t('dateRange.thisMonth') },
    { id: 'Year', label: t('dateRange.thisYear') },
  ];

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-1 bg-[#221A16] border border-white/5 p-1 rounded-xl ${className}`}>
        {showIcon && <Calendar className="w-3.5 h-3.5 text-amber-500 ml-1.5 mr-0.5 shrink-0" />}
        {periods.map((p) => {
          const isActive = value === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onChange(p.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
                isActive
                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'tabs') {
    return (
      <div className={`flex items-center gap-1 bg-[#221A16] border border-amber-500/20 p-1.5 rounded-2xl ${className}`}>
        {showIcon && (
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 mr-1 shrink-0">
            <Calendar className="w-4 h-4" />
          </div>
        )}
        {periods.map((p) => {
          const isActive = value === p.id;
          return (
            <button
              key={p.id}
              onClick={() => onChange(p.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#C26B08] text-white shadow-md shadow-amber-900/30 scale-[1.02]'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === 'dropdown') {
    return (
      <div className={`relative inline-flex items-center ${className}`}>
        {showIcon && <Calendar className="w-4 h-4 text-amber-500 absolute left-3 pointer-events-none" />}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value as DateRangePeriod)}
          className="appearance-none bg-[#221A16] border border-amber-500/20 text-white font-extrabold text-xs rounded-xl pl-9 pr-8 py-2 focus:outline-none focus:border-amber-500 cursor-pointer shadow-md"
        >
          {periods.map((p) => (
            <option key={p.id} value={p.id} className="bg-zinc-900 text-white">
              {p.label}
            </option>
          ))}
        </select>
        <span className="absolute right-3 pointer-events-none text-zinc-400 text-xs">▼</span>
      </div>
    );
  }

  // Default 'pills' variant
  return (
    <div className={`inline-flex items-center gap-1.5 bg-[#18120F] border border-white/10 p-1.5 rounded-2xl ${className}`}>
      {showIcon && (
        <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-500 pl-2 pr-1 uppercase tracking-wider">
          <Calendar className="w-3.5 h-3.5" />
          <span>{t('dateRange.period')}</span>
        </span>
      )}
      {periods.map((p) => {
        const isActive = value === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onChange(p.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              isActive
                ? 'bg-[#D97706] text-zinc-950 font-black shadow-lg shadow-amber-500/20 border border-amber-400/40'
                : 'text-zinc-400 hover:text-white hover:bg-white/5'
            }`}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
};

