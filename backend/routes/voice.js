const express = require('express');
const router = express.Router();
const { parseVoiceOrder } = require('../utils/aiEngine');
const { getBestSupplier } = require('../utils/aiEngine');

// POST /api/voice-order  —  parse voice text into structured order
router.post('/', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ success: false, message: 'Text input required' });

  const parsed = parseVoiceOrder(text);

  // Enrich with best supplier for each item
  const enriched = parsed.parsed.map(item => {
    const supplierResult = getBestSupplier(item.product, item.quantity);
    return {
      ...item,
      best_supplier: supplierResult?.best_supplier?.name || 'AgriConnect Hub',
      unit_price: supplierResult?.best_supplier?.product_price || 0,
      estimated_total: (supplierResult?.best_supplier?.product_price || 0) * item.quantity
    };
  });

  res.json({
    success: parsed.success,
    raw_text: text,
    message: parsed.message,
    items: enriched,
    ready_to_place: parsed.success,
    total_estimated: enriched.reduce((sum, i) => sum + i.estimated_total, 0)
  });
});

module.exports = router;
