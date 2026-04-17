const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { orders, addOrder, products, suppliers } = require('../data/mockData');
const { getBestSupplier } = require('../utils/aiEngine');

// GET /api/orders  —  order history
router.get('/', (req, res) => {
  const { vendor_id } = req.query;
  const filtered = vendor_id ? orders.filter(o => o.vendor_id === vendor_id) : orders;
  res.json({ success: true, orders: filtered.sort((a, b) => new Date(b.date) - new Date(a.date)) });
});

// POST /api/place-order
router.post('/', (req, res) => {
  const { vendor_id, product, quantity, supplier_id, is_group_buy } = req.body;

  if (!vendor_id || !product || !quantity) {
    return res.status(400).json({ success: false, message: 'vendor_id, product and quantity required' });
  }

  // Auto-select best supplier if not specified
  let chosenSupplier;
  if (supplier_id) {
    chosenSupplier = suppliers.find(s => s.supplier_id === supplier_id);
  } else {
    const best = getBestSupplier(product, quantity);
    if (best) chosenSupplier = suppliers.find(s => s.supplier_id === best.best_supplier.supplier_id);
  }

  if (!chosenSupplier) return res.status(404).json({ success: false, message: 'No supplier available for this product' });

  const productKey = product.toLowerCase();
  const unit_price = chosenSupplier.prices[productKey] ?? 50;
  const productData = products.find(p => p.name.toLowerCase() === productKey);
  const market_price = productData?.market_price ?? unit_price * 1.2;

  // Apply bulk discount
  const discount = quantity >= 50 ? chosenSupplier.bulk_discount : 0;
  const discounted_price = unit_price * (1 - discount);
  const total_price = Math.round(discounted_price * quantity);
  const savings = Math.round((market_price - discounted_price) * quantity);

  const order = {
    order_id: `o${uuidv4().split('-')[0]}`,
    vendor_id,
    supplier_id: chosenSupplier.supplier_id,
    supplier_name: chosenSupplier.name,
    product: productKey,
    quantity,
    unit_price: parseFloat(discounted_price.toFixed(2)),
    total_price,
    market_price,
    savings: Math.max(0, savings),
    discount_applied: `${(discount * 100).toFixed(0)}%`,
    status: 'confirmed',
    date: new Date().toISOString().split('T')[0],
    is_group_buy: is_group_buy || false,
    estimated_delivery: chosenSupplier.delivery_time
  };

  addOrder(order);

  res.json({
    success: true,
    message: `🎉 Order placed! ${quantity}${productKey === 'oil' ? 'L' : 'kg'} of ${product} from ${chosenSupplier.name}`,
    order,
    receipt: {
      order_id: order.order_id,
      total: `₹${total_price}`,
      savings: `₹${Math.max(0, savings)} saved vs market price`,
      delivery: chosenSupplier.delivery_time
    }
  });
});

module.exports = router;
