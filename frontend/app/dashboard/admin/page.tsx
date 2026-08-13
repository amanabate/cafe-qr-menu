'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminPanel } from '@/components/AdminPanel';
import { MENU_ITEMS, MenuItem } from '@/data/menu';
import { menuItemsApi, waiterCallsApi } from '@/lib/api';
import { WaiterRequest } from '@/app/page';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);
  const [waiterRequests, setWaiterRequests] = useState<WaiterRequest[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const apiItems = await menuItemsApi.list();
        if (apiItems && apiItems.length > 0) {
          const mapped: MenuItem[] = apiItems.map((item) => ({
            id: item.id,
            name: item.name,
            name_en: item.name_en ?? undefined,
            name_om: item.name_om ?? undefined,
            name_am: item.name_am ?? undefined,
            category: item.category.name as MenuItem['category'],
            subType: item.subType ?? undefined,
            price: item.price,
            currency: item.currency,
            description: item.description,
            image: item.image,
            status: item.status,
            popular: item.isPopular,
            featured: item.isFeatured,
            vegetarian: item.isVegetarian,
            spicy: item.isSpicy,
            nuts: item.containsNuts,
          }));
          setMenuItems(mapped);
        }
      } catch {}

      try {
        const apiCalls = await waiterCallsApi.list();
        if (apiCalls) {
          setWaiterRequests(
            apiCalls.map((c) => ({
              id: c.id,
              tableNumber: c.tableNumber,
              requestedAt: new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: c.status,
            }))
          );
        }
      } catch {}
    }

    loadData();
  }, []);

  const handleMarkServed = (id: string) => {
    setWaiterRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'SERVED' } : r))
    );
    waiterCallsApi.markServed(id).catch(() => {});
  };

  return (
    <AdminPanel
      menuItems={menuItems}
      onUpdateMenuItems={(updated) => setMenuItems(updated)}
      onExitAdmin={() => router.push('/')}
      waiterRequests={waiterRequests}
      onMarkServed={handleMarkServed}
    />
  );
}
