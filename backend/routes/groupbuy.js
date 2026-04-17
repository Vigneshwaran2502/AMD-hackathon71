const express = require('express');
const router = express.Router();
const { groupBuys, joinGroup } = require('../data/mockData');

// GET /api/group-buy  —  all open opportunities
router.get('/', (req, res) => {
  const open = groupBuys.filter(g => g.status === 'open').map(g => ({
    ...g,
    fill_pct: Math.round((g.current_quantity / g.target_quantity) * 100),
    spots_left: g.target_quantity - g.current_quantity,
    time_left_hours: Math.max(0, Math.round((new Date(g.deadline) - Date.now()) / 3600000)),
    potential_saving: g.savings_per_kg,
    vendors_joined: g.participants.length
  }));
  res.json({ success: true, opportunities: open, count: open.length });
});

// GET /api/group-buy/:id
router.get('/:id', (req, res) => {
  const g = groupBuys.find(x => x.group_id === req.params.id);
  if (!g) return res.status(404).json({ success: false, message: 'Group buy not found' });
  res.json({ success: true, group_buy: g });
});

// POST /api/join-group  —  join a group buy
router.post('/join', (req, res) => {
  const { group_id, vendor_id, quantity } = req.body;
  if (!group_id || !vendor_id || !quantity) {
    return res.status(400).json({ success: false, message: 'group_id, vendor_id and quantity required' });
  }

  const updated = joinGroup(group_id, vendor_id, quantity);
  if (!updated) return res.status(404).json({ success: false, message: 'Group buy not found' });

  const your_savings = updated.savings_per_kg * quantity;
  res.json({
    success: true,
    message: `✅ Joined! You save ₹${your_savings} by ordering ${quantity}${updated.product === 'oil' ? 'L' : 'kg'} of ${updated.product} at ₹${updated.bulk_price}/unit`,
    group_buy: updated,
    your_savings,
    bulk_price: updated.bulk_price
  });
});

module.exports = router;
