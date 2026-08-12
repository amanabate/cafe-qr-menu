'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminPanel } from '@/components/AdminPanel';
import { MENU_ITEMS, MenuItem } from '@/data/menu';

export default function AdminPage() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);

  return (
    <AdminPanel
      menuItems={menuItems}
      onUpdateMenuItems={(updated) => setMenuItems(updated)}
      onExitAdmin={() => router.push('/')}
    />
  );
}
