// =============================================================
// SmartVendor AI — Express Server
// =============================================================
const express = require('express');
const cors = require('cors');
const path = require('path');

const { router: authRouter } = require('./routes/auth');
const productsRouter      = require('./routes/products');
const suppliersRouter     = require('./routes/suppliers');
const vendorsRouter       = require('./routes/vendors');
const demandRouter        = require('./routes/demand');
const bestSupplierRouter  = require('./routes/suppliers_best');
const groupBuyRouter      = require('./routes/groupbuy');
const ordersRouter        = require('./routes/orders');
const voiceRouter         = require('./routes/voice');
const analyticsRouter     = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(cors({ origin: '*' }));
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',             authRouter);
app.use('/api/products',         productsRouter);
app.use('/api/suppliers',        suppliersRouter);
app.use('/api/vendors',          vendorsRouter);
app.use('/api/predict-demand',   demandRouter);
app.use('/api/get-best-supplier', bestSupplierRouter);
app.use('/api/group-buy',        groupBuyRouter);
app.use('/api/join-group',       groupBuyRouter);   // alias
app.use('/api/place-order',      ordersRouter);
app.use('/api/orders',           ordersRouter);
app.use('/api/voice-order',      voiceRouter);
app.use('/api/analytics',        analyticsRouter);

// ── Health check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'SmartVendor AI',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: [
      'POST /api/auth/login',
      'POST /api/auth/signup',
      'GET  /api/products',
      'GET  /api/suppliers',
      'POST /api/predict-demand',
      'POST /api/get-best-supplier',
      'GET  /api/group-buy',
      'POST /api/join-group/join',
      'POST /api/place-order',
      'POST /api/voice-order',
      'GET  /api/analytics',
      'GET  /api/analytics/alerts'
    ]
  });
});

// ── Serve frontend SPA ────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
  console.log(`\n🚀 SmartVendor AI Backend running on http://localhost:${PORT}`);
  console.log(`📋 API Health: http://localhost:${PORT}/api/health`);
  console.log(`🌐 Frontend:   http://localhost:${PORT}\n`);
});
