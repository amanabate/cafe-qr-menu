/**
 * prisma/seed.ts
 * Run with:  npm run db:seed
 *
 * Seeds the database with:
 * - 7 categories
 * - 20 menu items (matching the original static data)
 * - 1 admin user  (admin@artisancafe.et / admin1234)
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱  Seeding database…');

  // ─── Categories ─────────────────────────────────────────────────────────────
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Coffee' },
      update: {},
      create: { name: 'Coffee', icon: '☕', description: 'Espresso, Cappuccino, Lattes & Special House Roasts', sortOrder: 0 },
    }),
    prisma.category.upsert({
      where: { name: 'Tea' },
      update: {},
      create: { name: 'Tea', icon: '🍵', description: 'Artisanal Green, Black, Herbal & Matcha Teas', sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { name: 'Cake' },
      update: {},
      create: { name: 'Cake', icon: '🍰', description: 'Fresh Torts, Truffle Slices & Gourmet Cheesecakes', sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { name: 'Food' },
      update: {},
      create: { name: 'Food', icon: '🍔', description: 'Craft Sandwiches, Paninis, Burgers & Savory Snacks', sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { name: 'Juice' },
      update: {},
      create: { name: 'Juice', icon: '🥤', description: 'Fresh Pressed Fruit Juices, Cold Brews & Smoothies', sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { name: 'Breakfast' },
      update: {},
      create: { name: 'Breakfast', icon: '🥐', description: 'Butter Croissants, Avocado Toast & Morning Bowls', sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { name: 'Special Offers' },
      update: {},
      create: { name: 'Special Offers', icon: '⭐', description: 'Seasonal Combos, House Blends & Daily Specials', sortOrder: 6 },
    }),
  ]);

  const cat = Object.fromEntries(categories.map((c) => [c.name, c.id]));
  console.log('  ✅  Categories seeded');

  // ─── Menu Items ─────────────────────────────────────────────────────────────
  const items = [
    {
      id: 'macchiato-00',
      categoryId: cat['Coffee'],
      name: 'Macchiato', subType: 'Hot', price: 120, currency: 'ETB',
      description: 'Espresso marked with a dash of frothy steamed milk foam.',
      image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isPopular: true, isFeatured: true, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'espresso-00',
      categoryId: cat['Coffee'],
      name: 'Espresso', subType: 'Hot', price: 100, currency: 'ETB',
      description: 'Concentrated dark roast espresso shot with rich golden crema.',
      image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isFeatured: true, isVegetarian: true, sortOrder: 1,
    },
    {
      id: 'eth-trad-01',
      categoryId: cat['Coffee'],
      name: 'Ethiopian Traditional', subType: 'Ceremonial', price: 200, currency: 'ETB',
      description: 'Authentic jebena brew, roasted and ground fresh per order. A ceremonial experience with Frankincense aroma.',
      image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isPopular: true, isFeatured: true, isVegetarian: true,
      calories: '5 kcal', prepTime: '10-12 mins', sortOrder: 2,
    },
    {
      id: 'caramel-macch-02',
      categoryId: cat['Coffee'],
      name: 'Caramel Macchiato', subType: 'Specialty', price: 140, currency: 'ETB',
      description: 'Espresso stained with a touch of steamed milk and homemade golden caramel drizzle.',
      image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isFeatured: true, isVegetarian: true,
      calories: '210 kcal', prepTime: '4-5 mins', sortOrder: 3,
    },
    {
      id: 'mocha-latte-04',
      categoryId: cat['Coffee'],
      name: 'Mocha Latte', subType: 'Hot', price: 150, currency: 'ETB',
      description: 'Velvety steamed milk blended with espresso and rich dark chocolate.',
      image: 'https://images.unsplash.com/photo-1579888944880-d98341245702?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 4,
    },
    {
      id: 'cold-brew-05',
      categoryId: cat['Coffee'],
      name: 'Cold Brew', subType: 'Cold', price: 130, currency: 'ETB',
      description: 'Slow-steeped 18-hour cold brew with naturally sweet, low-acid flavor.',
      image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 5,
    },
    {
      id: 'matcha-latte-06',
      categoryId: cat['Tea'],
      name: 'Matcha Latte', subType: 'Hot', price: 120, currency: 'ETB',
      description: 'Ceremonial grade Japanese matcha whisked into warm steamed oat milk.',
      image: 'https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'chai-tea-07',
      categoryId: cat['Tea'],
      name: 'Masala Chai', subType: 'Hot', price: 110, currency: 'ETB',
      description: 'House-spiced black tea simmered with cardamom, ginger, and cinnamon.',
      image: 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 1,
    },
    {
      id: 'choc-cake-08',
      categoryId: cat['Cake'],
      name: 'Chocolate Truffle Cake', subType: 'Slice', price: 180, currency: 'ETB',
      description: 'Rich dark chocolate ganache layered over moist Belgian chocolate sponge.',
      image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isFeatured: true, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'cheese-cake-09',
      categoryId: cat['Cake'],
      name: 'New York Cheesecake', subType: 'Slice', price: 160, currency: 'ETB',
      description: 'Creamy baked cheesecake on a buttery graham cracker crust with berry compote.',
      image: 'https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 1,
    },
    {
      id: 'avocado-toast-10',
      categoryId: cat['Food'],
      name: 'Avocado Toast', subType: 'Snack', price: 190, currency: 'ETB',
      description: 'Smashed avocado on sourdough with poached egg, chili flakes, and sea salt.',
      image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c820?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isPopular: true, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'club-sandwich-11',
      categoryId: cat['Food'],
      name: 'Club Sandwich', subType: 'Sandwich', price: 210, currency: 'ETB',
      description: 'Triple-decker toasted sandwich with chicken, bacon, lettuce, tomato, and aioli.',
      image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, sortOrder: 1,
    },
    {
      id: 'mango-juice-12',
      categoryId: cat['Juice'],
      name: 'Fresh Mango Juice', subType: 'Fresh Press', price: 100, currency: 'ETB',
      description: 'Hand-pressed Ethiopian Alphonso mango — served chilled, no added sugar.',
      image: 'https://images.unsplash.com/photo-1546173159-315724a31696?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isPopular: true, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'mixed-smoothie-13',
      categoryId: cat['Juice'],
      name: 'Mixed Berry Smoothie', subType: 'Smoothie', price: 130, currency: 'ETB',
      description: 'Blended strawberry, blueberry, and raspberry with yogurt and honey.',
      image: 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 1,
    },
    {
      id: 'croissant-14',
      categoryId: cat['Breakfast'],
      name: 'Butter Croissant', subType: 'Pastry', price: 90, currency: 'ETB',
      description: 'Classic French-style croissant with 27 buttery flaky layers, baked fresh daily.',
      image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'full-breakfast-15',
      categoryId: cat['Breakfast'],
      name: 'Full Breakfast Plate', subType: 'Plate', price: 280, currency: 'ETB',
      description: 'Scrambled eggs, turkey sausage, grilled tomato, baked beans, and toast.',
      image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, sortOrder: 1,
    },
    {
      id: 'combo-deal-16',
      categoryId: cat['Special Offers'],
      name: 'Morning Combo', subType: 'Combo', price: 220, currency: 'ETB',
      description: 'Any coffee + croissant + fresh juice — save 15% on your morning trio.',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isFeatured: true, isPopular: true, isVegetarian: true, sortOrder: 0,
    },
    {
      id: 'iced-caramel-17',
      categoryId: cat['Coffee'],
      name: 'Iced Caramel Latte', subType: 'Cold', price: 145, currency: 'ETB',
      description: 'Double espresso over ice with caramel syrup and cold whole milk.',
      image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 6,
    },
    {
      id: 'tiramisu-18',
      categoryId: cat['Cake'],
      name: 'Tiramisu', subType: 'Dessert', price: 170, currency: 'ETB',
      description: 'Classic Italian tiramisu with espresso-soaked ladyfingers and mascarpone cream.',
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 2,
    },
    {
      id: 'green-tea-19',
      categoryId: cat['Tea'],
      name: 'Jasmine Green Tea', subType: 'Hot', price: 95, currency: 'ETB',
      description: 'Delicate jasmine-scented green tea leaves brewed at 75°C for perfect clarity.',
      image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=800&auto=format&fit=crop',
      status: 'AVAILABLE' as const, isVegetarian: true, sortOrder: 2,
    },
  ];

  for (const item of items) {
    await prisma.menuItem.upsert({
      where: { id: item.id },
      update: item,
      create: item,
    });
  }
  console.log(`  ✅  ${items.length} menu items seeded`);

  // ─── Tables ──────────────────────────────────────────────────────────────────
  const tables = [
    { id: 'TBL-001', name: 'Table 1', location: 'Indoor Main Floor', status: 'ACTIVE' as const, qrCodeUrl: 'https://artisancafe.et/qr/TBL-001' },
    { id: 'TBL-002', name: 'Table 2', location: 'Indoor Window', status: 'ACTIVE' as const, qrCodeUrl: 'https://artisancafe.et/qr/TBL-002' },
    { id: 'TBL-003', name: 'Table 3', location: 'Patio / Terrace', status: 'ACTIVE' as const, qrCodeUrl: 'https://artisancafe.et/qr/TBL-003' },
    { id: 'TBL-004', name: 'Table 4', location: 'VIP Lounge', status: 'ACTIVE' as const, qrCodeUrl: 'https://artisancafe.et/qr/TBL-004' },
    { id: 'TBL-012', name: 'Table 12', location: 'Indoor Corner', status: 'ACTIVE' as const, qrCodeUrl: 'https://artisancafe.et/qr/TBL-012' },
  ];

  for (const table of tables) {
    await prisma.table.upsert({
      where: { id: table.id },
      update: table,
      create: table,
    });
  }
  console.log(`  ✅  ${tables.length} tables seeded`);

  // ─── Settings ────────────────────────────────────────────────────────────────
  await prisma.cafeSettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      cafeName: 'Artisan Café',
      tagline: 'Specialty Coffee & Artisan Pastries',
      phone: '+251 91 123 4567',
      email: 'info@artisancafe.com',
      address: 'Bole Road, Addis Ababa, Ethiopia',
      currency: 'ETB',
      taxRate: 15.0,
      serviceCharge: 5.0,
      autoPrint: true,
      soundAlerts: true,
      defaultLanguage: 'en',
    },
  });
  console.log('  ✅  Café settings seeded');

  // ─── Admin user ─────────────────────────────────────────────────────────────
  const adminEmail = 'admin@artisancafe.et';
  const adminPassword = 'admin1234';
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, passwordHash, role: 'ADMIN' },
  });

  const adminCom = 'admin@artisancafe.com';
  const comHash = await bcrypt.hash('admin123', 12);
  await prisma.user.upsert({
    where: { email: adminCom },
    update: {},
    create: { email: adminCom, passwordHash: comHash, role: 'ADMIN' },
  });

  console.log(`  ✅  Admin users seeded`);
  console.log('✅  Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
