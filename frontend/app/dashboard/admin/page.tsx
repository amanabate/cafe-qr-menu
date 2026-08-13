'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AdminPanel } from '@/components/AdminPanel';
import { MENU_ITEMS, MenuItem } from '@/data/menu';
import { menuItemsApi } from '@/lib/api';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [menuItems, setMenuItems] = useState<MenuItem[]>(MENU_ITEMS);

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
    }

    loadData();
  }, []);

  return (
    <AdminPanel
      menuItems={menuItems}
      onUpdateMenuItems={(updated) => setMenuItems(updated)}
      onExitAdmin={() => router.push('/')}
    />
  );
}
