# SmartVendor AI

> B2B Retail Intelligence Platform for Small Retailers & Street Vendors

A full-stack web application powered by AI logic that helps vendors make smarter decisions on **what to buy**, **when to buy**, and **from whom to buy**.

---

## 🚀 Quick Start

### 1. Start the Backend
```bash
cd backend
npm install        # first time only
node server.js
```
Backend runs at → **http://localhost:3001**

### 2. Open the App
Open your browser and go to: **http://localhost:3001**

### Demo Login
| Field    | Value              |
|----------|--------------------|
| Email    | ravi@vendor.com    |
| Password | demo123            |
| Role     | Vendor             |

---

## 📁 Project Structure

```
SmartVendor AI/
├── code.html                  ← Original login UI
├── backend/
│   ├── server.js              ← Express entry point
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js            ← Login / Signup (JWT)
│   │   ├── products.js        ← Product catalog
│   │   ├── suppliers.js       ← Supplier management
│   │   ├── vendors.js         ← Vendor management
│   │   ├── demand.js          ← AI demand prediction
│   │   ├── suppliers_best.js  ← Best supplier recommendation
│   │   ├── groupbuy.js        ← Group buying system
│   │   ├── orders.js          ← Order placement
│   │   ├── voice.js           ← Voice order parsing
│   │   └── analytics.js       ← Profit & savings dashboard
│   ├── data/
│   │   └── mockData.js        ← In-memory database
│   └── utils/
│       └── aiEngine.js        ← AI logic (demand + scoring + voice)
└── frontend/
    ├── index.html             ← SPA shell (all 5 pages)
    ├── styles.css             ← Full design system
    └── app.js                 ← App logic & API integration
```

---

## 🔌 REST API Endpoints

| Method | Endpoint                  | Description                         |
|--------|---------------------------|-------------------------------------|
| POST   | `/api/auth/login`         | Login → returns JWT token           |
| POST   | `/api/auth/signup`        | Register new vendor/supplier        |
| GET    | `/api/products`           | All products with demand data       |
| GET    | `/api/suppliers`          | All suppliers                       |
| POST   | `/api/predict-demand`     | AI demand prediction for a product  |
| GET    | `/api/predict-demand/all` | Demand for all products             |
| POST   | `/api/get-best-supplier`  | Optimized supplier recommendation   |
| GET    | `/api/group-buy`          | Active group buying opportunities   |
| POST   | `/api/join-group/join`    | Join a group buy order              |
| POST   | `/api/place-order`        | Place an order (auto picks supplier)|
| POST   | `/api/voice-order`        | Parse voice text → structured order |
| GET    | `/api/analytics`          | Full profit & savings dashboard     |
| GET    | `/api/analytics/alerts`   | Smart alerts (price drops, spikes)  |
| GET    | `/api/health`             | Server health check                 |

---

## 🧠 AI Features

### 1. Demand Prediction
- Uses 14-day moving average + trend detection
- Outputs: `High / Medium / Low` with confidence %
- Weekend boost for perishables (tomato, onion, oil)
- Recommends optimal order quantity to minimize waste

### 2. Supplier Scoring
```
score = price + (distance × 0.5) + (5 - rating) × 2
```
Lower score = better supplier. Ranks all suppliers with bulk discount info.

### 3. Voice Order Parser
- Parses natural language: `"Order 10 kg rice and 5 L oil"`
- Supports English + Tamil product names (vengayam, arisi, etc.)
- Falls back to text input if mic unavailable

### 4. Group Buying (Unity-Buy)
- Shows live group orders with fill progress
- Calculates per-vendor savings vs market price
- Real-time slot countdown

### 5. Profit Dashboard
- Total savings = `(market_price − optimized_price) × quantity`
- Monthly bar chart breakdown
- Waste avoided tracker

---

## 📱 Pages

| Page            | Route     | Features                                          |
|-----------------|-----------|---------------------------------------------------|
| Login / Signup  | `/`       | Role selector (Vendor / Supplier), JWT auth       |
| Dashboard       | Home tab  | KPI cards, alerts, group buy teaser, demand feed  |
| Product Analysis| Products  | All products, demand badge, supplier recommendation|
| Orders          | Orders    | Manual order, voice order, group buy tabs         |
| Profit          | Profit    | Savings total, waste reduction, bar chart         |

---

## 🎯 Key Design Decisions

- **No build tool** — Pure Vanilla JS SPA, works directly in browser
- **Offline fallback** — All pages work with sample data if backend is down
- **Mobile-first** — Bottom navigation, large touch targets, responsive cards
- **JWT Auth** — Token stored in localStorage, sent on every API call
- **In-memory DB** — No Firebase setup needed for demo; swap `mockData.js` for Firestore

---

## 🔧 Extending to Firebase

Replace `mockData.js` with:
```js
const admin = require('firebase-admin');
const db = admin.firestore();
// Replace arrays with db.collection('vendors').get(), etc.
```

Replace JWT auth with Firebase Auth SDK for full production use.
