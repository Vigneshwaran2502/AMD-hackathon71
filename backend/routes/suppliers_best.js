const express = require('express');
const router = express.Router();
const { getBestSupplier } = require('../utils/aiEngine');
const { products } = require('../data/mockData');

// POST /api/get-best-supplier
router.post('/', (req, res) => {
  const { product, quantity } = req.body;
  if (!product) return res.status(400).json({ success: false, message: 'Product name required' });

  const result = getBestSupplier(product, quantity || 10);
  if (!result) return res.status(404).json({ success: false, message: `No suppliers found for ${product}` });

  // Attach market price savings
  const productData = products.find(p => p.name.toLowerCase() === product.toLowerCase());
  if (productData && result.best_supplier) {
    const marketPrice = productData.market_price;
    const optimizedPrice = result.best_supplier.product_price;
    const qty = quantity || 10;
    result.best_supplier.savings_vs_market = (marketPrice - optimizedPrice) * qty;
    result.best_supplier.market_price = marketPrice;
  }

  res.json({ success: true, ...result });
});

module.exports = router;
