const express = require('express');
const router = express.Router();
const { vendors } = require('../data/mockData');

// GET /api/vendors
router.get('/', (req, res) => {
  const safe = vendors.map(({ password_hash, ...v }) => v);
  res.json({ success: true, vendors: safe });
});

// GET /api/vendors/:id
router.get('/:id', (req, res) => {
  const v = vendors.find(x => x.vendor_id === req.params.id);
  if (!v) return res.status(404).json({ success: false, message: 'Vendor not found' });
  const { password_hash, ...safe } = v;
  res.json({ success: true, vendor: safe });
});

module.exports = router;
