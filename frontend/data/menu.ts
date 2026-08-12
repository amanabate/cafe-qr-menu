export interface MenuItem {
  id: string;
  categoryId?: string;
  category: string;
  name: string;
  name_en?: string;
  name_om?: string;
  name_am?: string;
  description: string;
  description_en?: string;
  description_om?: string;
  description_am?: string;
  price: number;
  currency: string;
  image: string;
  isAvailable?: boolean;
  status?: 'AVAILABLE' | 'HIDDEN';
  isFeatured?: boolean;
  featured?: boolean;
  createdAt?: string;
  updatedAt?: string;
  subType?: string;
  popular?: boolean;
  calories?: string;
  prepTime?: string;
  dietary?: ('Vegan' | 'Gluten-Free' | 'Organic' | 'Vegetarian')[];
  isVegetarian?: boolean;
  isSpicy?: boolean;
  containsNuts?: boolean;
  isChicken?: boolean;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'macchiato-00',
    name: 'Macchiato',
    category: 'Coffee',
    subType: 'Hot',
    price: 120,
    currency: 'ETB',
    description: 'Espresso marked with a dash of frothy steamed milk foam.',
    image: 'https://images.unsplash.com/photo-1534778101976-62847782c213?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    featured: true,
    isVegetarian: true,
  },
  {
    id: 'espresso-00',
    name: 'Espresso',
    category: 'Coffee',
    subType: 'Hot',
    price: 100,
    currency: 'ETB',
    description: 'Concentrated dark roast espresso shot with rich golden crema.',
    image: 'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    featured: true,
    isVegetarian: true,
  },
  {
    id: 'eth-trad-01',
    name: 'Ethiopian Traditional',
    category: 'Coffee',
    subType: 'Ceremonial',
    price: 200,
    currency: 'ETB',
    description: 'Authentic jebena brew, roasted and ground fresh per order. A ceremonial experience with Frankincense aroma.',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    featured: true,
    calories: '5 kcal',
    prepTime: '10-12 mins',
    dietary: ['Organic', 'Vegan', 'Vegetarian'],
    isVegetarian: true,
  },
  {
    id: 'caramel-macch-02',
    name: 'Caramel Macchiato',
    category: 'Coffee',
    subType: 'Specialty',
    price: 140,
    currency: 'ETB',
    description: 'Espresso stained with a touch of steamed milk and homemade golden caramel drizzle.',
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    featured: true,
    calories: '210 kcal',
    prepTime: '4-5 mins',
    isVegetarian: true,
  },
  {
    id: 'mocha-latte-04',
    name: 'Mocha Latte',
    category: 'Coffee',
    subType: 'Hot',
    price: 150,
    currency: 'ETB',
    description: 'Double espresso blended with single-origin dark Belgian chocolate and velvety steamed milk.',
    image: 'https://images.unsplash.com/photo-1578314675249-a6910f80cc4e?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    calories: '240 kcal',
    prepTime: '4 mins',
    isVegetarian: true,
  },
  {
    id: 'nitro-cold-brew-06',
    name: 'Yirgacheffe Nitro Cold Brew',
    category: 'Coffee',
    subType: 'Cold Brew',
    price: 160,
    currency: 'ETB',
    description: 'Slow 18-hour cold steeped single-origin Yirgacheffe coffee infused with nitrogen for a silky cascading finish.',
    image: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    calories: '10 kcal',
    prepTime: '2 mins',
    dietary: ['Vegan', 'Organic', 'Vegetarian'],
    isVegetarian: true,
  },
  {
    id: 'pistachio-croissant-09',
    name: 'Artisanal Pistachio Croissant',
    category: 'Pastries',
    subType: 'Bakery',
    price: 140,
    currency: 'ETB',
    description: 'Flaky French butter pastry filled with rich pistachio cream and sprinkled with crushed roasted pistachios.',
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    calories: '310 kcal',
    prepTime: 'Instant',
    isVegetarian: true,
    containsNuts: true,
  },
  {
    id: 'dark-choc-cake-03',
    name: 'Dark Chocolate Ganache Cake',
    category: 'Pastries',
    subType: 'Dessert',
    price: 220,
    currency: 'ETB',
    description: 'Rich, dense cocoa sponge layered with dark espresso ganache and sea salt flakes.',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    calories: '380 kcal',
    prepTime: 'Instant',
    dietary: ['Organic', 'Vegetarian'],
    isVegetarian: true,
  },
  {
    id: 'margherita-pizza-10',
    name: 'Wood-Fired Margherita Pizza',
    category: 'Pizza',
    subType: 'Mains',
    price: 320,
    currency: 'ETB',
    description: 'Traditional San Marzano tomato sauce, fresh mozzarella, aromatic basil leaves, and extra virgin olive oil.',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    featured: true,
    prepTime: '12-15 mins',
    isVegetarian: true,
  },
  {
    id: 'peri-peri-chicken-pizza-11',
    name: 'Spicy Peri-Peri Chicken Pizza',
    category: 'Pizza',
    subType: 'Mains',
    price: 450,
    currency: 'ETB',
    description: 'Flame-grilled spicy peri-peri chicken breast chunks, bell peppers, caramelized onions, and chili oil.',
    image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    prepTime: '15 mins',
    isChicken: true,
    isSpicy: true,
  },
  {
    id: 'pesto-chicken-sandwich-12',
    name: 'Grilled Chicken Pesto Sandwich',
    category: 'Mains',
    subType: 'Sandwiches',
    price: 380,
    currency: 'ETB',
    description: 'Juicy chicken breast tenderloins, homemade basil pine nut pesto, melted provolone, and toasted brioche.',
    image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    prepTime: '10 mins',
    isChicken: true,
    containsNuts: true,
  },
  {
    id: 'spicy-tibs-pizza-13',
    name: 'Spicy Ethiopian Tibs Pizza',
    category: 'Pizza',
    subType: 'Mains',
    price: 480,
    currency: 'ETB',
    description: 'Sautéed spiced meat, jalapeño peppers, berbere drizzle, and melted mozzarella on crispy stone-baked crust.',
    image: 'https://images.unsplash.com/photo-1534308983496-4fabb1a015ee?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    prepTime: '15 mins',
    isSpicy: true,
  },
  {
    id: 'garden-feast-pizza-14',
    name: 'Garden Veggie Feast Pizza',
    category: 'Pizza',
    subType: 'Mains',
    price: 340,
    currency: 'ETB',
    description: 'Roasted artichokes, black olives, cherry tomatoes, baby spinach, and goat cheese on herb infused crust.',
    image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    prepTime: '12 mins',
    isVegetarian: true,
    dietary: ['Vegetarian', 'Organic'],
  },
  {
    id: 'chicken-alfredo-pasta-15',
    name: 'Creamy Chicken Alfredo Pasta',
    category: 'Mains',
    subType: 'Pasta',
    price: 420,
    currency: 'ETB',
    description: 'Handcrafted fettuccine tossed in rich parmesan cream sauce with grilled herb chicken and cracked black pepper.',
    image: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281270?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    prepTime: '12 mins',
    isChicken: true,
  },
  {
    id: 'spicy-arrabbiata-pasta-16',
    name: 'Spicy Penne Arrabbiata',
    category: 'Mains',
    subType: 'Pasta',
    price: 310,
    currency: 'ETB',
    description: 'Penne pasta enveloped in fire-roasted red chili tomato sauce, crushed garlic, and fresh Italian parsley.',
    image: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    prepTime: '10 mins',
    isVegetarian: true,
    isSpicy: true,
  },
  {
    id: 'nutty-honey-tart-17',
    name: 'Honey Roasted Nut Tart',
    category: 'Pastries',
    subType: 'Dessert',
    price: 180,
    currency: 'ETB',
    description: 'Crisp shortcrust tart filled with caramelized Ethiopian wild honey, roasted pecans, almonds, and walnuts.',
    image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    prepTime: 'Instant',
    isVegetarian: true,
    containsNuts: true,
  },
  {
    id: 'herbal-spiced-tea-18',
    name: 'Organic Spiced Herbal Tea',
    category: 'Artisanal Teas',
    subType: 'Hot',
    price: 90,
    currency: 'ETB',
    description: 'Soothing steep of cardamon, cinnamon bark, cloves, and ginger sweetened with fresh farm mint.',
    image: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    prepTime: '3 mins',
    isVegetarian: true,
    dietary: ['Organic', 'Vegan', 'Vegetarian'],
  },
  {
    id: 'iced-passion-tea-19',
    name: 'Iced Passionfruit Green Tea',
    category: 'Artisanal Teas',
    subType: 'Cold',
    price: 110,
    currency: 'ETB',
    description: 'Refreshing cold-brewed Japanese green tea shaken with tropical passionfruit nectar and lemon juice.',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    prepTime: '2 mins',
    isVegetarian: true,
  },
  {
    id: 'chicken-tenders-basket-20',
    name: 'Crispy Chicken Tender Basket',
    category: 'Mains',
    subType: 'Sides',
    price: 290,
    currency: 'ETB',
    description: 'Golden buttermilk fried chicken breast strips served with house honey mustard dip and herb fries.',
    image: 'https://images.unsplash.com/photo-1562967914-608f82629710?q=80&w=800&auto=format&fit=crop',
    status: 'AVAILABLE',
    popular: true,
    prepTime: '10 mins',
    isChicken: true,
  }
];

export const GALLERY_IMAGES = [
  {
    url: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?q=80&w=1200&auto=format&fit=crop',
    title: 'Warm Bar Counter & Roaster',
    description: 'Our cozy interior designed for study, conversations, and fresh brews.'
  },
  {
    url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=1200&auto=format&fit=crop',
    title: 'Master Barista Pour Over',
    description: 'Handcrafted precision in every single drip and extraction.'
  },
  {
    url: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?q=80&w=1200&auto=format&fit=crop',
    title: 'Ethically Sourced Coffee Beans',
    description: 'Premium beans selected directly from high-altitude Ethiopian farms.'
  },
  {
    url: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1200&auto=format&fit=crop',
    title: 'Garden Terrace',
    description: 'Relax in our tranquil outdoor patio surrounded by lush greenery.'
  }
];
