const express = require('express');
const router = express.Router();
const { predictDemand } = require('../utils/aiEngine');
const { products } = require('../data/mockData');

// POST /api/predict-demand
router.post('/', (req, res) => {
  const { product } = req.body;
  if (!product) return res.status(400).json({ success: false, message: 'Product name required' });

  const prediction = predictDemand(product);
  res.json({ success: true, product, prediction });
});

// GET /api/predict-demand/all  — predictions for all products
router.get('/all', (req, res) => {
  const results = products.map(p => ({
    product_id: p.product_id,
    name: p.name,
    emoji: p.emoji,
    category: p.category,
    market_price: p.market_price,
    prediction: predictDemand(p.name)
  }));
  res.json({ success: true, predictions: results });
});

module.exports = router;
