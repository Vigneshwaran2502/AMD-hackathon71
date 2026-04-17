// =============================================================
// SmartVendor AI — Mock Database
// All in-memory data for demo. Replace with Firebase Firestore.
// =============================================================

const { v4: uuidv4 } = require('uuid');

// ── Vendors ──────────────────────────────────────────────────
const vendors = [
  {
    vendor_id: 'v001',
    name: 'Ravi Kumar',
    location: { lat: 13.0827, lng: 80.2707, city: 'Chennai' },
    phone: '+91-9876543210',
    preferred_language: 'Tamil',
    email: 'ravi@vendor.com',
    password_hash: 'demo123', // plain for demo
    role: 'vendor',
    joined: '2024-01-15'
  },
  {
    vendor_id: 'v002',
    name: 'Meena Devi',
    location: { lat: 13.0878, lng: 80.2785, city: 'Chennai' },
    phone: '+91-9876543211',
    preferred_language: 'Tamil',
    email: 'meena@vendor.com',
    password_hash: 'demo123',
    role: 'vendor',
    joined: '2024-02-20'
  },
  {
    vendor_id: 'v003',
    name: 'Suresh Babu',
    location: { lat: 13.0950, lng: 80.2650, city: 'Chennai' },
    phone: '+91-9876543212',
    preferred_language: 'Tamil',
    email: 'suresh@vendor.com',
    password_hash: 'demo123',
    role: 'vendor',
    joined: '2024-03-10'
  }
];

// ── Suppliers ─────────────────────────────────────────────────
const suppliers = [
  {
    supplier_id: 's001',
    name: 'FreshMart Wholesale',
    email: 'freshmart@supplier.com',
    password_hash: 'demo123',
    role: 'supplier',
    distance: 2.5,        // km
    rating: 4.8,
    products: ['tomato', 'onion', 'potato', 'rice', 'oil'],
    prices: { tomato: 25, onion: 30, potato: 20, rice: 45, oil: 120, wheat: 38, sugar: 42, dal: 95 },
    delivery_time: '2 hours',
    min_order: 5,          // kg
    bulk_discount: 0.10    // 10% above 50kg
  },
  {
    supplier_id: 's002',
    name: 'GreenLeaf Agro',
    email: 'greenleaf@supplier.com',
    password_hash: 'demo123',
    role: 'supplier',
    distance: 5.0,
    rating: 4.5,
    products: ['tomato', 'onion', 'potato', 'dal', 'wheat'],
    prices: { tomato: 22, onion: 28, potato: 18, rice: 48, oil: 115, wheat: 35, sugar: 40, dal: 90 },
    delivery_time: '4 hours',
    min_order: 10,
    bulk_discount: 0.15
  },
  {
    supplier_id: 's003',
    name: 'CityStore Direct',
    email: 'citystore@supplier.com',
    password_hash: 'demo123',
    role: 'supplier',
    distance: 1.0,
    rating: 4.2,
    products: ['rice', 'oil', 'sugar', 'dal', 'wheat'],
    prices: { tomato: 30, onion: 35, potato: 25, rice: 42, oil: 118, wheat: 40, sugar: 45, dal: 98 },
    delivery_time: '1 hour',
    min_order: 2,
    bulk_discount: 0.05
  },
  {
    supplier_id: 's004',
    name: 'AgriConnect Hub',
    email: 'agriconnect@supplier.com',
    password_hash: 'demo123',
    role: 'supplier',
    distance: 8.0,
    rating: 4.9,
    products: ['tomato', 'onion', 'potato', 'rice', 'dal', 'wheat', 'oil', 'sugar'],
    prices: { tomato: 20, onion: 26, potato: 17, rice: 40, oil: 110, wheat: 33, sugar: 38, dal: 88 },
    delivery_time: '6 hours',
    min_order: 20,
    bulk_discount: 0.20
  }
];

// ── Products ──────────────────────────────────────────────────
const products = [
  { product_id: 'p001', name: 'Tomato', category: 'Vegetable', unit: 'kg', market_price: 35, emoji: '🍅', shelf_life: 5 },
  { product_id: 'p002', name: 'Onion', category: 'Vegetable', unit: 'kg', market_price: 40, emoji: '🧅', shelf_life: 14 },
  { product_id: 'p003', name: 'Potato', category: 'Vegetable', unit: 'kg', market_price: 30, emoji: '🥔', shelf_life: 21 },
  { product_id: 'p004', name: 'Rice', category: 'Grain', unit: 'kg', market_price: 55, emoji: '🌾', shelf_life: 365 },
  { product_id: 'p005', name: 'Oil', category: 'Cooking', unit: 'L', market_price: 140, emoji: '🫙', shelf_life: 180 },
  { product_id: 'p006', name: 'Wheat', category: 'Grain', unit: 'kg', market_price: 48, emoji: '🌾', shelf_life: 365 },
  { product_id: 'p007', name: 'Sugar', category: 'Sweetener', unit: 'kg', market_price: 50, emoji: '🍬', shelf_life: 365 },
  { product_id: 'p008', name: 'Dal', category: 'Pulses', unit: 'kg', market_price: 110, emoji: '🫘', shelf_life: 180 }
];

// ── Sales History (for demand prediction) ────────────────────
const salesHistory = {
  tomato: [12, 15, 18, 22, 30, 28, 35, 42, 38, 30, 25, 20, 18, 22],
  onion:  [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 28, 25, 22],
  potato: [8, 10, 12, 10, 14, 12, 16, 18, 15, 12, 10, 8, 12, 14],
  rice:   [20, 22, 25, 20, 22, 24, 26, 28, 30, 28, 25, 22, 20, 24],
  oil:    [5, 6, 5, 7, 6, 8, 7, 9, 8, 10, 9, 8, 7, 8],
  wheat:  [15, 16, 18, 17, 19, 18, 20, 22, 21, 20, 18, 17, 16, 18],
  sugar:  [6, 7, 8, 7, 9, 8, 10, 11, 10, 9, 8, 7, 6, 8],
  dal:    [8, 9, 10, 9, 11, 10, 12, 13, 12, 11, 10, 9, 8, 10]
};

// ── Orders (in-memory store) ─────────────────────────────────
let orders = [
  {
    order_id: 'o001',
    vendor_id: 'v001',
    supplier_id: 's001',
    product: 'tomato',
    quantity: 20,
    unit_price: 25,
    total_price: 500,
    market_price: 35,
    savings: 200,
    status: 'delivered',
    date: '2024-04-10',
    is_group_buy: false
  },
  {
    order_id: 'o002',
    vendor_id: 'v001',
    supplier_id: 's002',
    product: 'rice',
    quantity: 50,
    unit_price: 42,
    total_price: 2100,
    market_price: 55,
    savings: 650,
    status: 'delivered',
    date: '2024-04-12',
    is_group_buy: true
  },
  {
    order_id: 'o003',
    vendor_id: 'v001',
    supplier_id: 's004',
    product: 'onion',
    quantity: 30,
    unit_price: 26,
    total_price: 780,
    market_price: 40,
    savings: 420,
    status: 'delivered',
    date: '2024-04-14',
    is_group_buy: false
  }
];

// ── Group Buys (active opportunities) ────────────────────────
let groupBuys = [
  {
    group_id: 'g001',
    product: 'tomato',
    product_emoji: '🍅',
    target_quantity: 100,
    current_quantity: 60,
    participants: ['v002', 'v003'],
    supplier_id: 's004',
    bulk_price: 20,
    market_price: 35,
    savings_per_kg: 15,
    deadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    status: 'open'
  },
  {
    group_id: 'g002',
    product: 'rice',
    product_emoji: '🌾',
    target_quantity: 200,
    current_quantity: 120,
    participants: ['v002'],
    supplier_id: 's004',
    bulk_price: 38,
    market_price: 55,
    savings_per_kg: 17,
    deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    status: 'open'
  },
  {
    group_id: 'g003',
    product: 'oil',
    product_emoji: '🫙',
    target_quantity: 50,
    current_quantity: 45,
    participants: ['v002', 'v003'],
    supplier_id: 's002',
    bulk_price: 108,
    market_price: 140,
    savings_per_kg: 32,
    deadline: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
    status: 'open'
  }
];

// ── Alerts ────────────────────────────────────────────────────
const alerts = [
  { alert_id: 'a001', type: 'price_drop', icon: 'trending_down', color: 'green', message: 'Tomato price dropped 28% at AgriConnect Hub', product: 'tomato', timestamp: new Date(Date.now() - 30 * 60000).toISOString(), urgent: true },
  { alert_id: 'a002', type: 'demand_spike', icon: 'trending_up', color: 'orange', message: 'High demand expected for Onions this weekend (+40%)', product: 'onion', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), urgent: true },
  { alert_id: 'a003', type: 'low_stock', icon: 'warning', color: 'red', message: 'Your Rice stock is critically low — order within 24h', product: 'rice', timestamp: new Date(Date.now() - 4 * 3600000).toISOString(), urgent: true },
  { alert_id: 'a004', type: 'group_buy', icon: 'groups', color: 'blue', message: 'Group order for Oil closing in 6 hours — saves ₹32/L', product: 'oil', timestamp: new Date(Date.now() - 6 * 3600000).toISOString(), urgent: false }
];

module.exports = {
  vendors,
  suppliers,
  products,
  salesHistory,
  orders,
  groupBuys,
  alerts,
  addOrder: (order) => { orders.push(order); return order; },
  joinGroup: (groupId, vendorId, qty) => {
    const g = groupBuys.find(x => x.group_id === groupId);
    if (!g) return null;
    if (!g.participants.includes(vendorId)) g.participants.push(vendorId);
    g.current_quantity += qty;
    if (g.current_quantity >= g.target_quantity) g.status = 'full';
    return g;
  }
};
