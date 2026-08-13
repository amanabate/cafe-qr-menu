'use client';

import React from 'react';
import { ApiDailyAuditItem } from '@/lib/api';
import { useLanguage } from '@/context/LanguageContext';
import { Coins, CheckCircle, AlertTriangle, ArrowRight, DollarSign, CreditCard } from 'lucide-react';

interface DailyAuditTableProps {
  auditData: ApiDailyAuditItem[];
  onSettleDay: (waiter: ApiDailyAuditItem) => void;
  isLoading?: boolean;
}

export const DailyAuditTable: React.FC<DailyAuditTableProps> = ({
  auditData,
  onSettleDay,
  isLoading = false,
}) => {
  const { t } = useLanguage();

  if (auditData.length === 0) {
    return (
      <div className="bg-[#18120F] border border-zinc-800 rounded-3xl p-10 text-center space-y-3 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto text-2xl shadow-inner">
          🪙
        </div>
        <h3 className="font-display text-lg font-bold text-white">No Active Waiters Found for Daily Audit</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          Register active waiters in the Waiters Management tab to start tracking daily starting credit, bottle lid tokens, and payment settlements.
        </p>
      </div>
    );
  }

  const grandTotalIssuedValue = auditData.reduce((sum, a) => sum + a.totalValue, 0);
  const grandTotalCollected = auditData.reduce((sum, a) => sum + a.totalCollected, 0);
  const grandTotalDiscrepancy = auditData.reduce((sum, a) => sum + a.discrepancy, 0);

  return (
    <div className="space-y-4">
      {/* Header Overview Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#18120F] border border-amber-500/20 p-4 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase text-zinc-400">Total Items Value Issued</p>
            <p className="font-display text-lg font-black text-amber-400">{grandTotalIssuedValue.toLocaleString()} ETB</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase text-zinc-400">Total Revenue Collected</p>
            <p className="font-display text-lg font-black text-emerald-400">{grandTotalCollected.toLocaleString()} ETB</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
            grandTotalDiscrepancy < 0
              ? 'bg-red-500/10 border-red-500/20 text-red-400'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
          }`}>
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] font-extrabold uppercase text-zinc-400">Total Audit Discrepancy</p>
            <p className={`font-display text-lg font-black ${
              grandTotalDiscrepancy < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}>
              {grandTotalDiscrepancy >= 0 ? `+${grandTotalDiscrepancy}` : grandTotalDiscrepancy} ETB
            </p>
          </div>
        </div>
      </div>

      {/* Audit Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#18120F] shadow-2xl">
        <table className="w-full text-left text-xs text-white">
          <thead className="bg-[#221A16] border-b border-white/10 uppercase text-[10px] font-extrabold text-amber-400 tracking-wider">
            <tr>
              <th className="py-3 px-4">Waiter</th>
              <th className="py-3 px-4">Starting Credit</th>
              <th className="py-3 px-4">Items Issued</th>
              <th className="py-3 px-4">Total Value</th>
              <th className="py-3 px-4">Remaining Credit</th>
              <th className="py-3 px-4">Collected (Cash / Transfer)</th>
              <th className="py-3 px-4">Difference</th>
              <th className="py-3 px-4">Settlement Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-medium">
            {auditData.map((item) => {
              const isDiscrepancyNegative = item.discrepancy < 0;
              const isSettled = item.settlementStatus === 'SETTLED';

              return (
                <tr key={item.waiterId} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-bold">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-mono text-[10px] font-bold">
                        {item.waiterCode}
                      </span>
                      <div>
                        <p className="text-white font-bold">{item.waiterName}</p>
                        <p className="text-[10px] text-zinc-400 font-mono">{item.waiterStatus}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">
                    {item.startingCredit.toLocaleString()} ETB
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg font-bold text-amber-300">
                      🪙 {item.itemsTakenCount} tokens
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-extrabold text-amber-400">
                    {item.totalValue.toLocaleString()} ETB
                  </td>

                  <td className="py-3.5 px-4 font-mono font-bold text-zinc-300">
                    {item.remainingCredit.toLocaleString()} ETB
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="space-y-0.5 text-[11px] font-mono">
                      <p className="text-emerald-400 font-bold">💵 Cash: {item.cashCollected.toLocaleString()} ETB</p>
                      <p className="text-sky-400 font-bold">🏦 Bank: {item.transferCollected.toLocaleString()} ETB</p>
                    </div>
                  </td>

                  <td className="py-3.5 px-4 font-mono font-black">
                    <span className={`px-2 py-0.5 rounded-md text-[11px] ${
                      isDiscrepancyNegative
                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                        : item.discrepancy > 0
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-zinc-800 text-zinc-400'
                    }`}>
                      {item.discrepancy >= 0 ? `+${item.discrepancy}` : item.discrepancy} ETB
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                      isSettled
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                    }`}>
                      {isSettled ? <CheckCircle className="w-3 h-3" /> : '⏳ OPEN'}
                      <span>{isSettled ? 'SETTLED' : 'OPEN'}</span>
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onSettleDay(item)}
                      disabled={isLoading}
                      className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-md active:scale-95 flex items-center gap-1 ml-auto ${
                        isSettled
                          ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-white/10'
                          : 'bg-[#C26B08] hover:bg-amber-500 text-zinc-950 font-black'
                      }`}
                    >
                      <span>{isSettled ? 'Re-Settle' : 'Settle & Close'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
