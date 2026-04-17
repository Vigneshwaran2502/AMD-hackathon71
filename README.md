# 🏪 SmartVendor AI

> **B2B Retail Intelligence Platform for Small Retailers & Street Vendors**

SmartVendor AI is a full-stack, AI-powered supply chain optimization platform that empowers street vendors and small retailers to make data-driven decisions. The platform predicts demand, finds the best suppliers, enables group buying for bulk discounts, and tracks savings — all through a beautiful, modern SaaS dashboard.

---

## 🌟 Problem Statement

Small retailers and street vendors in India face critical daily challenges:

- **Overstocking & Waste** — Without demand data, vendors buy too much and perishable goods spoil
- **Overpriced Sourcing** — Vendors lack visibility into supplier pricing, often paying 20–40% above optimal rates
- **No Bulk Discounts** — Individual vendors order small quantities and miss bulk pricing tiers
- **Manual Operations** — Orders placed via phone calls with no record-keeping or analytics
- **Zero Business Intelligence** — No insight into savings, trends, or profit optimization

**SmartVendor AI solves all of these** with AI-driven predictions, smart supplier matching, community group buying, and real-time analytics.

---

## 🎯 Solution Overview

| Challenge | SmartVendor AI Solution |
|-----------|------------------------|
| Demand uncertainty | AI demand prediction with 14-day trend analysis |
| Expensive sourcing | Multi-factor supplier scoring algorithm |
| No bulk discounts | Community group buying ("Unity-Buy") system |
| Manual ordering | Voice-powered natural language ordering |
| No analytics | Real-time profit dashboard with Chart.js visualizations |

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Start the Server
```bash
npm start
```
Backend + Frontend runs at → **http://localhost:3001**

### 3. Login
| Field    | Value              |
|----------|---------------------|
| Email    | ravi@vendor.com     |
| Password | demo123             |
| Role     | Vendor              |

> The frontend is served as static files by Express — no separate frontend server needed.

---

## 📁 Project Architecture

```
SmartVendor AI/
├── backend/
│   ├── server.js               ← Express entry point (serves API + frontend)
│   ├── package.json
│   ├── routes/
│   │   ├── auth.js             ← Login / Signup with JWT token generation
│   │   ├── products.js         ← Product catalog with market prices
│   │   ├── suppliers.js        ← Supplier listing with ratings & prices
│   │   ├── vendors.js          ← Vendor profiles & locations
│   │   ├── demand.js           ← AI demand prediction endpoint
│   │   ├── suppliers_best.js   ← Multi-factor supplier recommendation
│   │   ├── groupbuy.js         ← Group buying opportunities & joining
│   │   ├── orders.js           ← Order placement with auto supplier selection
│   │   ├── voice.js            ← Voice/text → structured order parser
│   │   └── analytics.js        ← Profit, savings, waste analytics engine
│   ├── data/
│   │   └── mockData.js         ← In-memory database (vendors, suppliers,
│   │                              products, orders, group buys, alerts)
│   └── utils/
│       └── aiEngine.js         ← Core AI: demand prediction, supplier
│                                  scoring, voice parsing, waste calculator
├── frontend/
│   ├── index.html              ← Single Page App shell (auth + 4 pages)
│   ├── styles.css              ← Complete design system (1000+ lines)
│   └── app.js                  ← App logic, API integration, Chart.js
├── Dockerfile                  ← Docker containerization for deployment
└── README.md                   ← This file
```

---

## 🧠 AI Features (Core Intelligence)

### 1. 📈 Demand Prediction Engine

**Algorithm:** 14-day Moving Average + Trend Detection + Seasonal Boosting

```
Input:  Product name (e.g., "Tomato")
Output: { level: "High", confidence: 87%, trend: "rising",
          recommended_order: 75kg, waste_risk: "Low" }
```

**How it works:**

1. **Trend Calculation** — Compares last 7 days average vs prior 7 days
2. **Level Classification:**
   - `trendPct > 20%` → **High demand** (stock up!)
   - `trendPct > 5%`  → **Medium demand** (slight increase)
   - `trendPct < -15%` → **Low demand** (avoid overstocking)
   - Otherwise → **Stable**
3. **Weekend Boost** — Perishables (tomato, onion, oil) get automatic demand uplift on Fridays & Saturdays
4. **Confidence Score** — `min(95, 60 + |trendPct|)` — higher trend = higher confidence
5. **Waste Risk** — Inverse of demand level: Low demand = High waste risk

**Output includes:** recommended order quantity (2.5× daily average), waste risk level, and actionable message.

---

### 2. 🏆 Supplier Optimization Algorithm

**Multi-factor scoring** to find the best supplier for any product:

```
Score = Price + (Distance × 0.5) + (5 - Rating) × 2
```

| Factor | Weight | Logic |
|--------|--------|-------|
| Price | Direct | Lower price directly reduces score |
| Distance | ×0.5 | Closer suppliers preferred (logistics cost) |
| Rating | ×2 (inverted) | Higher rating → lower penalty |

**Lower score = better supplier.**

**Additional features:**
- Filters suppliers who actually stock the requested product
- Applies bulk discounts (5%–20%) for orders above supplier minimums
- Calculates savings vs. market price and vs. most expensive option
- Returns ranked list of ALL suppliers for transparency

---

### 3. 🎤 Voice Order Parser (Natural Language Processing)

Parses spoken or typed natural language into structured order items:

```
Input:  "Order 10 kg rice and 5 L oil"
Output: [
  { product: "rice", quantity: 10, unit: "kg" },
  { product: "oil",  quantity: 5,  unit: "L"  }
]
```

**Capabilities:**
- Supports **English + Tamil** product names (e.g., "vengayam" → onion, "arisi" → rice)
- Handles multiple items in one sentence with conjunction splitting
- Detects units (kg, liters, L, ltr)
- Forward pattern: `"10 kg tomato"` and backward pattern: `"tomato 10 kg"`
- Falls back to full-text search if regex patterns fail
- Browser Speech Recognition API (Chrome) for actual voice input

---

### 4. 🤝 Group Buying System ("Unity-Buy")

Community-powered bulk ordering that unlocks wholesale prices:

```
Market Price:  ₹35/kg (Tomato)
Bulk Price:    ₹20/kg (via group buy from AgriConnect Hub)
Savings:       ₹15/kg per vendor (43% off!)
```

**How it works:**
1. Group buy opportunities are created for high-demand products
2. Multiple vendors join by contributing their required quantities
3. When total reaches target (e.g., 100kg), order is placed at bulk price
4. Real-time progress bar shows fill percentage
5. Urgency timer creates FOMO for closing-soon opportunities
6. Each vendor's individual savings are calculated and tracked

---

### 5. 📊 Waste Reduction Calculator

Tracks how much food waste is avoided through AI-optimized ordering:

```
waste_avoided = (actual_order - recommended_order) × 0.3
```

- Only triggered when demand is "Low" and vendor over-ordered
- Aggregated across all products monthly
- Displayed on Profit Dashboard with per-product breakdown

---

## 📱 Application Pages

### Page 1: Authentication (Login / Sign Up)

- **Role selector:** Vendor or Supplier
- **JWT authentication** with token stored in localStorage
- **Google login** shortcut (demo mode)
- **Responsive** auth card with glassmorphism styling

### Page 2: Dashboard (Overview)

- **Welcome hero** with personalized greeting (morning/afternoon/evening)
- **4 KPI cards:** Total Savings, Total Orders, Group Buy Savings, Waste Avoided
- **Demand Trends chart** (Chart.js line chart — 7-day multi-product trends)
- **Supplier Price Comparison chart** (Chart.js horizontal bar chart)
- **Smart Alerts panel** with color-coded, icon-tagged live alerts:
  - 🟢 Green = Price drops detected
  - 🟠 Orange = Demand spikes expected
  - 🔴 Red = Stock critically low
  - 🔵 Blue = Group buy closing soon
- **Demand Trends list** with demand badges (High/Medium/Low)
- **Active Group Buys** with progress bars and savings

### Page 3: Demands & Trends (Products)

- **Price Trends chart** (Chart.js line chart — weekly price history for key products)
- **Product card grid** with emoji icons, demand badges, and AI prediction messages
- **Product detail panel** (expandable) showing:
  - Confidence percentage
  - Market price
  - Recommended order quantity
  - Waste risk level
  - Best supplier recommendation with savings calculation
  - One-click "Order Now" button
- **Real-time search & filter** across products

### Page 4: Smart Ordering (Order Center)

Three sub-tabs:

**Tab 1 — Direct Order:**
- Product dropdown with market prices
- Quantity input with debounced supplier lookup
- **Live supplier recommendation cards** ranked by AI score
- Savings banner showing how much you'll save
- Order history log with delivery status, savings per order, and GROUP BUY badges

**Tab 2 — Voice Assistant:**
- Browser Speech Recognition (Chrome)
- Animated waveform visualization
- Text fallback input for manual typing
- AI interpretation panel showing parsed items, quantities, prices
- One-click confirm to place all parsed items as orders

**Tab 3 — Group Buys:**
- Full group buy cards with:
  - Product name, emoji, vendor count
  - Savings per unit and bulk price display
  - Fill progress bar with percentage
  - Urgency chip ("⏰ Closing Soon" for < 8 hours)
  - Quantity input + "Join & Save" button

### Page 5: Profit Analytics

- **Gradient savings banner** with total all-time savings, weekly breakdown, group buy savings, order count
- **Monthly Savings bar chart** (Chart.js) with gradient green bars
- **Waste Reduction doughnut chart** (Chart.js) per product
- **Waste breakdown list** with kg avoided per product
- **Top ordered products** ranking with progress bars
- **Recent order savings** table with per-order savings amounts

---

## 🔌 REST API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/login` | Login with email/password → JWT token |
| `POST` | `/api/auth/signup` | Register new vendor or supplier account |
| `GET` | `/api/products` | All products with market prices |
| `GET` | `/api/suppliers` | All suppliers with ratings & capabilities |
| `GET` | `/api/vendors` | All vendor profiles |
| `POST` | `/api/predict-demand` | AI demand prediction for a single product |
| `GET` | `/api/predict-demand/all` | Demand predictions for all 8 products |
| `POST` | `/api/get-best-supplier` | Ranked supplier recommendation with savings |
| `GET` | `/api/group-buy` | All active group buying opportunities |
| `GET` | `/api/group-buy/:id` | Single group buy details |
| `POST` | `/api/join-group/join` | Join a group buy with quantity |
| `POST` | `/api/place-order` | Place order (auto-selects best supplier) |
| `GET` | `/api/orders` | Order history filtered by vendor |
| `POST` | `/api/voice-order` | Parse voice/text → structured order items |
| `GET` | `/api/analytics` | Full profit & savings analytics |
| `GET` | `/api/analytics/alerts` | Smart alerts (price drops, demand spikes) |
| `GET` | `/api/health` | Server health check |

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Backend** | Node.js + Express.js | REST API server |
| **Frontend** | Vanilla HTML/CSS/JS | Single Page Application |
| **Charts** | Chart.js 4.x | Data visualization (line, bar, doughnut) |
| **Auth** | JWT (jsonwebtoken) | Token-based authentication |
| **Icons** | Material Symbols | Google's icon library |
| **Fonts** | Inter (Google Fonts) | Premium modern typography |
| **Design** | Glassmorphism + CSS | Modern SaaS dashboard aesthetic |
| **Voice** | Web Speech API | Browser-native speech recognition |
| **IDs** | uuid v4 | Unique order/entity identifiers |

---

## 🎨 Design System

### Color Palette
| Token | Value | Usage |
|-------|-------|-------|
| `--primary` | `#2563eb` | Primary actions, active states, links |
| `--secondary` | `#10b981` | Success, savings, positive trends |
| `--accent` | `#8b5cf6` | Highlights, special badges |
| `--error` | `#ef4444` | Errors, critical alerts, high demand |
| `--warning` | `#f59e0b` | Warnings, medium demand |

### Design Principles
- **Glassmorphism** — Semi-transparent cards with backdrop blur
- **Soft shadows** — Multi-layer box shadows for depth
- **Rounded corners** — 12px–24px border radius on all elements
- **Micro-animations** — Hover effects, page transitions, skeleton loading
- **Responsive** — Desktop (sidebar), Tablet (collapsible), Mobile (bottom nav)

---

## 📦 Mock Data

The system includes realistic demo data:

- **3 Vendors:** Ravi Kumar, Meena Devi, Suresh Babu (Chennai-based)
- **4 Suppliers:** FreshMart Wholesale, GreenLeaf Agro, CityStore Direct, AgriConnect Hub
- **8 Products:** Tomato, Onion, Potato, Rice, Oil, Wheat, Sugar, Dal
- **14-day sales history** per product for AI training
- **3 Active group buys** with live progress tracking
- **3 Pre-existing orders** with savings data
- **4 Smart alerts** (price drop, demand spike, low stock, group buy closing)

---

## ⚡ Performance Optimizations

1. **API Response Caching** — GET requests cached client-side for 60 seconds
2. **Debounced Supplier Lookup** — 300ms delay before firing API call on quantity change
3. **Lazy Loading** — Pages load data only when navigated to
4. **Cache Invalidation** — Automatically cleared after placing orders or joining group buys
5. **Skeleton Loading** — Visual placeholders while data loads
6. **Offline Fallback** — All pages render with sample data if backend is unreachable

---

## 🔧 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| No build tools | Works directly in browser — no webpack/vite needed |
| Vanilla JS SPA | Zero dependencies, fast load, easy to understand |
| In-memory database | No DB setup for demo; swap `mockData.js` for Firestore |
| JWT for auth | Stateless, scalable authentication |
| Express serves frontend | Single server simplifies deployment |
| Chart.js (CDN) | Rich charts without npm, lightweight (~60KB) |

---

## 🚀 Deployment

### Docker
```bash
docker build -t smartvendor-ai .
docker run -p 3001:3001 smartvendor-ai
```

### Google Cloud Run
```bash
gcloud builds submit --tag gcr.io/PROJECT_ID/smartvendor-ai
gcloud run deploy smartvendor-ai --image gcr.io/PROJECT_ID/smartvendor-ai --allow-unauthenticated
```

---

## 🔮 Future Roadmap

- [ ] Firebase Firestore integration for persistent data
- [ ] Firebase Auth replacing JWT for production
- [ ] Push notifications for alerts (Firebase Cloud Messaging)
- [ ] Multi-language UI (Tamil, Hindi, Telugu)
- [ ] Actual ML model training on real sales data
- [ ] Payment gateway integration (UPI, Razorpay)
- [ ] Supplier-side dashboard for order management
- [ ] WhatsApp bot integration for orders
- [ ] Location-based supplier discovery with Google Maps

---

## 👥 Team

Built for AMD Hackathon 2026

---

## 📄 License

MIT License — Free to use, modify, and distribute.
