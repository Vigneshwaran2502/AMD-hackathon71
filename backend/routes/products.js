const express = require('express');
const router = express.Router();
const { products } = require('../data/mockData');
const { predictDemand } = require('../utils/aiEngine');

// GET /api/products
router.get('/', (req, res) => {
  const enriched = products.map(p => ({
    ...p,
    demand: predictDemand(p.name),
    key: p.name.toLowerCase()
  }));
  res.json({ success: true, products: enriched });
});

// GET /api/products/:name
router.get('/:name', (req, res) => {
  const p = products.find(x => x.name.toLowerCase() === req.params.name.toLowerCase());
  if (!p) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, product: { ...p, demand: predictDemand(p.name) } });
});

module.exports = router;
