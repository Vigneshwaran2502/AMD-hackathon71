const express = require('express');
const router = express.Router();
const { suppliers } = require('../data/mockData');

// GET /api/suppliers
router.get('/', (req, res) => {
  const safe = suppliers.map(({ password_hash, ...s }) => s);
  res.json({ success: true, suppliers: safe });
});

// GET /api/suppliers/:id
router.get('/:id', (req, res) => {
  const s = suppliers.find(x => x.supplier_id === req.params.id);
  if (!s) return res.status(404).json({ success: false, message: 'Supplier not found' });
  const { password_hash, ...safe } = s;
  res.json({ success: true, supplier: safe });
});

module.exports = router;
