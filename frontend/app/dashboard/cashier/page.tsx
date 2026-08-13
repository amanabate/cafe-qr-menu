'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { CashierDashboard } from '@/components/CashierDashboard';

export default function CashierDashboardPage() {
  const router = useRouter();

  return (
    <CashierDashboard
      onExit={() => router.push('/')}
      onOpenAdmin={() => router.push('/dashboard/admin')}
    />
  );
}
