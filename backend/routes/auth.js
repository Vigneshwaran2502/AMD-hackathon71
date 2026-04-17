// Auth routes — mock JWT-based auth (Firebase-compatible interface)
const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();
const { vendors, suppliers } = require('../data/mockData');

const SECRET = 'smartvendor_secret_2024';

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password, role } = req.body;

  // Check vendors
  let user = vendors.find(v => v.email === email && v.password_hash === password);
  if (!user) user = suppliers.find(s => s.email === email && s.password_hash === password);

  // Demo fallback — any email with password "demo123"
  if (!user && password === 'demo123') {
    user = {
      vendor_id: 'v001',
      name: 'Demo Vendor',
      email,
      role: role || 'vendor',
      location: { city: 'Chennai', lat: 13.0827, lng: 80.2707 }
    };
  }

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials. Try email: ravi@vendor.com / demo123' });
  }

  const token = jwt.sign(
    { id: user.vendor_id || user.supplier_id, email: user.email, role: user.role, name: user.name },
    SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    success: true,
    token,
    user: {
      id: user.vendor_id || user.supplier_id,
      name: user.name,
      email: user.email,
      role: user.role,
      location: user.location,
      preferred_language: user.preferred_language
    }
  });
});

// POST /api/auth/signup
router.post('/signup', (req, res) => {
  const { name, email, password, role, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email and password required' });
  }

  const newUser = {
    vendor_id: `v${Date.now()}`,
    name, email,
    password_hash: password,
    role: role || 'vendor',
    phone: phone || '',
    location: { city: 'Chennai', lat: 13.0827, lng: 80.2707 },
    preferred_language: 'English',
    joined: new Date().toISOString().split('T')[0]
  };

  vendors.push(newUser);

  const token = jwt.sign(
    { id: newUser.vendor_id, email: newUser.email, role: newUser.role, name: newUser.name },
    SECRET,
    { expiresIn: '24h' }
  );

  res.json({ success: true, token, user: { id: newUser.vendor_id, name, email, role: newUser.role } });
});

// Middleware to verify token
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(auth.split(' ')[1], SECRET);
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
}

module.exports = { router, authMiddleware };
