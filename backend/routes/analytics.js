const express = require('express');
const router = express.Router();
const { orders, alerts, products } = require('../data/mockData');
const { predictDemand } = require('../utils/aiEngine');

// GET /api/analytics  —  full dashboard data for a vendor
router.get('/', (req, res) => {
  const { vendor_id } = req.query;
  const vendorOrders = vendor_id ? orders.filter(o => o.vendor_id === vendor_id) : orders;

  // ── Total savings
  const totalSavings = vendorOrders.reduce((sum, o) => sum + (o.savings || 0), 0);
  const totalSpent   = vendorOrders.reduce((sum, o) => sum + (o.total_price || 0), 0);
  const totalOrders  = vendorOrders.length;

  // ── Monthly breakdown (last 3 months)
  const monthlyData = {};
  vendorOrders.forEach(o => {
    const month = o.date ? o.date.slice(0, 7) : 'unknown';
    if (!monthlyData[month]) monthlyData[month] = { spent: 0, savings: 0, orders: 0 };
    monthlyData[month].spent   += o.total_price || 0;
    monthlyData[month].savings += o.savings || 0;
    monthlyData[month].orders  += 1;
  });

  // ── Weekly savings (last 7 days)
  const oneWeekAgo = new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0];
  const weekOrders = vendorOrders.filter(o => o.date >= oneWeekAgo);
  const weeklySavings = weekOrders.reduce((sum, o) => sum + (o.savings || 0), 0);

  // ── Waste reduction (simulated)
  const wasteReduced = products.map(p => {
    const pred = predictDemand(p.name);
    const consumed = vendorOrders.filter(o => o.product === p.name.toLowerCase())
                                 .reduce((s, o) => s + o.quantity, 0);
    const recommended = pred.recommended_order * vendorOrders.length * 0.3;
    const wasted = Math.max(0, consumed - recommended);
    const avoided = wasted * 0.4;
    return { product: p.name, emoji: p.emoji, waste_avoided_kg: parseFloat(avoided.toFixed(1)) };
  }).filter(w => w.waste_avoided_kg > 0);

  const totalWasteAvoided = wasteReduced.reduce((s, w) => s + w.waste_avoided_kg, 0);

  // ── Top products ordered
  const productCounts = {};
  vendorOrders.forEach(o => {
    productCounts[o.product] = (productCounts[o.product] || 0) + o.quantity;
  });
  const topProducts = Object.entries(productCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, qty]) => ({ name, qty }));

  // ── Group buy savings
  const groupBuySavings = vendorOrders
    .filter(o => o.is_group_buy)
    .reduce((s, o) => s + (o.savings || 0), 0);

  res.json({
    success: true,
    summary: {
      total_savings: totalSavings,
      total_spent: totalSpent,
      total_orders: totalOrders,
      weekly_savings: weeklySavings,
      group_buy_savings: groupBuySavings,
      waste_avoided_kg: parseFloat(totalWasteAvoided.toFixed(1)),
      avg_savings_per_order: totalOrders ? Math.round(totalSavings / totalOrders) : 0
    },
    monthly_breakdown: monthlyData,
    top_products: topProducts,
    waste_reduction: wasteReduced,
    recent_orders: vendorOrders.slice(-5).reverse()
  });
});

// GET /api/analytics/alerts
router.get('/alerts', (req, res) => {
  res.json({ success: true, alerts, count: alerts.length });
});

module.exports = router;
