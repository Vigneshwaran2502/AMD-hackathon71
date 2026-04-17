// =============================================================
// SmartVendor AI — Frontend Application
// Vanilla JS SPA with full API integration
// =============================================================

const API = '/api';

// ── App State ─────────────────────────────────────────────────
const state = {
  user: null,
  token: null,
  role: 'vendor',
  currentPage: 'dashboard',
  products: [],
  allGroupBuys: [],
  selectedProduct: null,
  voiceParsed: [],
  recognition: null,
  isListening: false
};

// ── Boot ──────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const saved = localStorage.getItem('sv_user');
  const token = localStorage.getItem('sv_token');
  if (saved && token) {
    state.user  = JSON.parse(saved);
    state.token = token;
    bootApp();
  }
  setGreeting();
});

function setGreeting() {
  const h = new Date().getHours();
  const el = document.getElementById('dash-greeting');
  if (!el) return;
  if (h < 12)      el.textContent = 'Good morning 👋';
  else if (h < 17) el.textContent = 'Good afternoon 👋';
  else             el.textContent = 'Good evening 👋';
}

// ─────────────────────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────────────────────
let selectedRole = 'vendor';

function selectRole(role) {
  selectedRole = role;
  document.getElementById('role-vendor').classList.toggle('active',   role === 'vendor');
  document.getElementById('role-supplier').classList.toggle('active', role === 'supplier');
}

function switchAuthTab(tab) {
  document.getElementById('tab-login').classList.toggle('active',  tab === 'login');
  document.getElementById('tab-signup').classList.toggle('active', tab === 'signup');
  document.getElementById('login-form').style.display  = tab === 'login'  ? '' : 'none';
  document.getElementById('signup-form').style.display = tab === 'signup' ? '' : 'none';
}

async function handleLogin() {
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  if (!email || !password) { toast('Please enter email and password', 'error'); return; }

  const btn = document.getElementById('login-btn');
  btn.innerHTML = '<span class="spinner"></span> Signing in...';
  btn.disabled = true;

  try {
    const res = await api('POST', '/auth/login', { email, password, role: selectedRole });
    if (res.success) {
      state.user  = res.user;
      state.token = res.token;
      localStorage.setItem('sv_user',  JSON.stringify(res.user));
      localStorage.setItem('sv_token', res.token);
      bootApp();
      toast('Welcome back, ' + res.user.name + '! 🎉', 'success');
    } else {
      toast(res.message || 'Login failed', 'error');
    }
  } catch (e) {
    toast('Cannot connect to server. Make sure backend is running on port 3001.', 'error');
  } finally {
    btn.innerHTML = 'Sign In to SmartVendor';
    btn.disabled = false;
  }
}

async function handleSignup() {
  const name     = document.getElementById('signup-name').value.trim();
  const email    = document.getElementById('signup-email').value.trim();
  const phone    = document.getElementById('signup-phone').value.trim();
  const password = document.getElementById('signup-password').value.trim();
  if (!name || !email || !password) { toast('Please fill all fields', 'error'); return; }

  const btn = document.getElementById('signup-btn');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;

  try {
    const res = await api('POST', '/auth/signup', { name, email, phone, password, role: selectedRole });
    if (res.success) {
      state.user  = res.user;
      state.token = res.token;
      localStorage.setItem('sv_user',  JSON.stringify(res.user));
      localStorage.setItem('sv_token', res.token);
      bootApp();
      toast('Account created! Welcome ' + name + ' 🚀', 'success');
    } else {
      toast(res.message || 'Signup failed', 'error');
    }
  } catch (e) {
    toast('Cannot connect to server.', 'error');
  } finally {
    btn.innerHTML = 'Create Account';
    btn.disabled = false;
  }
}

function handleGoogleLogin() {
  // Demo: auto-login with demo credentials
  document.getElementById('login-email').value    = 'ravi@vendor.com';
  document.getElementById('login-password').value = 'demo123';
  toast('Using demo account for Google login', 'success');
  setTimeout(handleLogin, 400);
}

function handleLogout() {
  localStorage.removeItem('sv_user');
  localStorage.removeItem('sv_token');
  state.user  = null;
  state.token = null;
  document.getElementById('app-shell').classList.remove('visible');
  document.getElementById('auth-page').style.display = '';
  document.getElementById('auth-page').classList.add('active');
  toast('Signed out successfully');
}

// ─────────────────────────────────────────────────────────────
// BOOT APP — called after successful auth
// ─────────────────────────────────────────────────────────────
function bootApp() {
  document.getElementById('auth-page').style.display = 'none';
  document.getElementById('app-shell').classList.add('visible');

  // Update nav UI
  const u = state.user;
  if (u) {
    const initials = u.name ? u.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) : 'U';
    document.getElementById('user-avatar').textContent = initials;
    document.getElementById('user-name-nav').textContent = u.name?.split(' ')[0] || 'User';
    document.getElementById('dash-welcome').textContent  = 'Welcome back, ' + (u.name?.split(' ')[0] || 'Vendor');
  }

  // Populate order product dropdown
  populateProductDropdown();

  // Load initial data
  loadDashboard();
  loadProducts();
  loadGroupBuys();
  loadOrderHistory();
}

// ─────────────────────────────────────────────────────────────
// NAVIGATION
// ─────────────────────────────────────────────────────────────
function navigate(page) {
  state.currentPage = page;
  const pages = ['dashboard', 'products', 'orders', 'profit'];
  pages.forEach(p => {
    document.getElementById('page-' + p).style.display = (p === page) ? 'block' : 'none';
    document.getElementById('nav-' + p).classList.toggle('active', p === page);
  });
  if (page === 'profit') loadProfit();
  if (page === 'orders') { loadGroupBuys(); loadOrderHistory(); }
  window.scrollTo(0, 0);
}

// ─────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────
async function loadDashboard() {
  try {
    // Analytics
    const vendorId = state.user?.id || 'v001';
    const [analyticsRes, alertsRes, demandRes, groupRes] = await Promise.all([
      api('GET', '/analytics?vendor_id=' + vendorId),
      api('GET', '/analytics/alerts'),
      api('GET', '/predict-demand/all'),
      api('GET', '/group-buy')
    ]);

    // Savings summary in Hero
    if (analyticsRes.success) {
      const s = analyticsRes.summary;
      const heroSum = document.querySelector('.hero-desc span');
      if (heroSum) heroSum.textContent = '₹' + s.weekly_savings.toLocaleString('en-IN');

      // KPI grid - NEW PREMIUM CARDS
      document.getElementById('kpi-grid').innerHTML = `
        <div class="kpi-card">
          <div class="kpi-icon blue"><span class="material-symbols-outlined">savings</span></div>
          <div class="kpi-label">Total Savings</div>
          <div class="kpi-value text-blue">₹${s.total_savings.toLocaleString('en-IN')}</div>
          <div class="kpi-sub">All time earnings preserved</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green"><span class="material-symbols-outlined">shopping_basket</span></div>
          <div class="kpi-label">Active Orders</div>
          <div class="kpi-value text-green">${s.total_orders}</div>
          <div class="kpi-sub">Avg ₹${s.avg_savings_per_order} saved/order</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon orange"><span class="material-symbols-outlined">groups</span></div>
          <div class="kpi-label">Group Savings</div>
          <div class="kpi-value" style="color:var(--warning);">₹${s.group_buy_savings.toLocaleString('en-IN')}</div>
          <div class="kpi-sub">Community bulk power</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green"><span class="material-symbols-outlined">eco</span></div>
          <div class="kpi-label">Waste Avoided</div>
          <div class="kpi-value text-green">${s.waste_avoided_kg}kg</div>
          <div class="kpi-sub">Eco impact this month</div>
        </div>
      `;
    }

    // Alerts
    if (alertsRes.success) {
      renderAlerts(alertsRes.alerts);
    }

    // Group buy teaser (Featured cards)
    if (groupRes.success) {
      state.allGroupBuys = groupRes.opportunities;
      const top3 = groupRes.opportunities.slice(0, 3);
      document.getElementById('group-teaser').innerHTML = top3.length
        ? top3.map(g => groupBuyMiniCard(g)).join('')
        : '<p class="text-muted text-sm">No active group buys right now.</p>';
    }

    // Demand trends
    if (demandRes.success) {
      const topDemand = demandRes.predictions
        .sort((a, b) => b.prediction.confidence - a.prediction.confidence)
        .slice(0, 5);
      document.getElementById('demand-teaser').innerHTML = topDemand.map(p => `
        <div class="product-row" onclick="navigate('products')">
          <span class="product-emoji">${p.emoji}</span>
          <div class="product-info">
            <div class="product-name">${p.name}</div>
            <div class="text-xs text-muted">${p.prediction.message}</div>
          </div>
          <span class="demand-badge ${p.prediction.level}">${p.prediction.level}</span>
        </div>
      `).join('');
    }

  } catch (e) {
    console.error('Dashboard load error:', e);
    renderDashboardOffline();
  }
}

function renderDashboardOffline() {
  // Render sample data when backend is offline
  document.getElementById('dash-savings').textContent     = '₹1,270';
  document.getElementById('dash-savings-sub').textContent = '3 orders · ₹450 saved this week · 1.5kg waste avoided';
  document.getElementById('kpi-grid').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-icon green"><span class="material-symbols-outlined" style="font-size:1.1rem;">savings</span></div>
      <div class="kpi-label">Total Savings</div>
      <div class="kpi-value green">₹1,270</div>
      <div class="kpi-sub">All time</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-icon blue"><span class="material-symbols-outlined" style="font-size:1.1rem;">shopping_bag</span></div>
      <div class="kpi-label">Total Orders</div>
      <div class="kpi-value blue">3</div>
      <div class="kpi-sub">Avg ₹423 saved/order</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-icon orange"><span class="material-symbols-outlined" style="font-size:1.1rem;">groups</span></div>
      <div class="kpi-label">Group Buys</div>
      <div class="kpi-value" style="color:#e65100;">₹650</div>
      <div class="kpi-sub">Bulk savings</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-icon green"><span class="material-symbols-outlined" style="font-size:1.1rem;">eco</span></div>
      <div class="kpi-label">Waste Avoided</div>
      <div class="kpi-value green">1.5kg</div>
      <div class="kpi-sub">This month</div>
    </div>
  `;
  renderAlerts(sampleAlerts());
  document.getElementById('group-teaser').innerHTML = sampleGroupBuys().map(g => groupBuyMiniCard(g)).join('');
  document.getElementById('demand-teaser').innerHTML = sampleDemand().map(p => `
    <div class="product-row">
      <span class="product-emoji">${p.emoji}</span>
      <div class="product-info">
        <div class="product-name">${p.name}</div>
        <div class="product-price text-sm text-muted" style="margin-top:0.15rem;">${p.message}</div>
      </div>
      <span class="demand-badge ${p.level}">${p.level}</span>
    </div>
  `).join('');
}

function renderAlerts(alerts) {
  const container = document.getElementById('alerts-container');
  if (!alerts || !alerts.length) {
    container.innerHTML = '<p class="text-muted text-sm">No alerts right now. All good! ✅</p>';
    return;
  }
  container.innerHTML = alerts.slice(0, 4).map(a => `
    <div class="alert-chip ${a.color}">
      <span class="material-symbols-outlined alert-icon">${a.icon}</span>
      <div style="flex:1;">
        <div class="alert-text">${a.message}</div>
        <div class="alert-time">${timeAgo(a.timestamp)}</div>
      </div>
    </div>
  `).join('');
}

function groupBuyMiniCard(g) {
  return `
    <div class="card" style="padding:0.875rem;" onclick="navigate('orders');setTimeout(()=>switchOrderTab('group'),100);" style="cursor:pointer;">
      <div class="flex justify-between items-center" style="margin-bottom:0.5rem;">
        <div class="flex items-center gap-sm">
          <span style="font-size:1.4rem;">${g.product_emoji || '📦'}</span>
          <div>
            <div class="fw-700" style="font-size:0.88rem;text-transform:capitalize;">${g.product}</div>
            <div class="text-xs text-muted">${g.vendors_joined || g.participants?.length || 0} vendors joined</div>
          </div>
        </div>
        <div style="text-align:right;">
          <div class="text-green fw-800" style="font-size:0.9rem;">Save ₹${g.savings_per_kg}/unit</div>
          <div class="text-xs text-muted">${g.time_left_hours || '?'}h left</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill green" style="width:${g.fill_pct || 60}%;"></div>
      </div>
      <div class="flex justify-between mt-sm">
        <span class="text-xs text-muted">${g.current_quantity}/${g.target_quantity} kg</span>
        <span class="text-xs text-green fw-700">${g.fill_pct || 60}% full</span>
      </div>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────
// PRODUCTS PAGE
// ─────────────────────────────────────────────────────────────
async function loadProducts() {
  try {
    const res = await api('GET', '/predict-demand/all');
    if (res.success) {
      state.products = res.predictions;
      renderProductList(res.predictions);
    }
  } catch (e) {
    renderProductList(sampleDemand().map(p => ({
      name: p.name, emoji: p.emoji, market_price: p.price,
      prediction: { level: p.level, message: p.message, confidence: 75, recommended_order: 20 }
    })));
  }
}

function renderProductList(products) {
  const container = document.getElementById('products-list');
  if (!container) return;
  if (!products || products.length === 0) {
    container.innerHTML = '<p class="text-muted">No products found matching your search.</p>';
    return;
  }

  container.innerHTML = products.map(p => `
    <div class="product-card" onclick="showProductDetail('${p.name}')" id="card-${p.name.replace(/\s+/g, '-')}">
      <div class="card-image-box">${p.emoji || '📦'}</div>
      <div class="card-meta">
        <div>
          <div class="card-title">${p.name}</div>
          <div class="card-subtitle">${p.category || 'General'}</div>
        </div>
        <span class="demand-badge ${p.prediction.level}">${p.prediction.level}</span>
      </div>
      <div class="text-xs text-muted" style="margin-top:auto;">
        ${p.prediction.message}
      </div>
    </div>
  `).join('');
}

function filterProducts(query) {
  const q = query.toLowerCase();
  const filtered = state.products.filter(p =>
    p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)
  );
  renderProductList(filtered);
  document.getElementById('product-detail').style.display = 'none';
}

async function showProductDetail(productName) {
  // Highlight selected card
  document.querySelectorAll('.product-card').forEach(c => c.classList.remove('selected'));
  const cardId = 'card-' + productName.replace(/\s+/g, '-');
  document.getElementById(cardId)?.classList.add('selected');

  const detailBox = document.getElementById('product-detail');
  const content = document.getElementById('product-detail-content');
  detailBox.style.display = 'block';
  content.innerHTML = '<div class="skel-stat skeleton" style="height:200px; width:100%;"></div>';

  try {
    const [demandRes, product] = await Promise.all([
      api('POST', '/predict-demand', { product: productName }),
      Promise.resolve(state.products.find(p => p.name === productName))
    ]);

    const d = demandRes.prediction;
    const p = product;

    content.innerHTML = `
      <div class="detail-img">${p.emoji || '📦'}</div>
      <div class="detail-info">
        <div class="flex justify-between items-center" style="margin-bottom:0.5rem;">
          <span class="badge ${d.level} badge-live">${d.level} Demand</span>
          <span class="text-muted text-xs">AI Forecast</span>
        </div>
        <h2>${productName} Analysis</h2>
        <p class="text-muted" style="margin-bottom:2rem; font-size:1.1rem;">
          Our AI predicts a <strong>${d.level}</strong> demand for this product. 
          ${d.message}
        </p>

        <div class="stats-grid" style="grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); margin-bottom: 2rem;">
          <div class="kpi-card" style="padding: 1rem;">
            <div class="kpi-label">Confidence</div>
            <div class="kpi-value">${d.confidence}%</div>
          </div>
          <div class="kpi-card" style="padding: 1rem;">
            <div class="kpi-label">Market Price</div>
            <div class="kpi-value">₹${p.market_price || '–'}</div>
          </div>
          <div class="kpi-card" style="padding: 1rem;">
            <div class="kpi-label">Recommended</div>
            <div class="kpi-value">${d.recommended_order || 20}kg</div>
          </div>
        </div>

        <div class="hero-actions">
          <button class="btn btn-primary" onclick="navigate('orders', {product: '${productName}'})">
            <span class="material-symbols-outlined">add_shopping_cart</span>
            Restock Now
          </button>
          <button class="btn btn-glass" onclick="document.getElementById('product-detail').style.display='none'">
            Close
          </button>
        </div>
      </div>
    `;
  } catch (e) {
    console.error('Detail load error:', e);
  }

  detailBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
          <div class="text-xs text-muted">Rec. Order (kg)</div>
        </div>
        <div style="text-align:center;background:var(--surface-low);padding:0.6rem;border-radius:var(--radius-md);">
          <div style="font-size:1rem;font-weight:800;color:${d.waste_risk === 'High' ? '#ba1a1a' : '#006e2c'};">${d.waste_risk || 'Low'}</div>
          <div class="text-xs text-muted">Waste Risk</div>
        </div>
      </div>

      ${s ? `
      <!-- Best Supplier -->
      <div style="background:rgba(0,110,44,0.06);border:1px solid rgba(0,110,44,0.2);border-radius:var(--radius-md);padding:0.875rem;margin-bottom:1rem;">
        <div class="flex justify-between items-center">
          <div>
            <div class="text-xs text-muted fw-700">🏆 Best Supplier</div>
            <div style="font-weight:700;font-size:0.9rem;margin-top:0.2rem;">${s.name}</div>
            <div class="text-xs text-muted" style="margin-top:0.15rem;">📍 ${s.distance}km · ⭐ ${s.rating} · 🚚 ${s.delivery_time}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.3rem;font-weight:900;color:var(--secondary);">₹${s.product_price}</div>
            <div class="text-xs text-green">Save ₹${s.savings_vs_market || s.estimated_savings || 0}</div>
          </div>
        </div>
      </div>
      ` : ''}

      <!-- Action Buttons -->
      <div style="display:flex;gap:0.5rem;">
        <button class="btn btn-primary" style="flex:1;" onclick="navigate('orders');setTimeout(()=>{document.getElementById('order-product').value='${productName.toLowerCase()}';loadBestSupplier();},200);">
          <span class="material-symbols-outlined" style="font-size:0.9rem;">shopping_cart</span> Order Now
        </button>
        <button class="btn btn-ghost" onclick="document.getElementById('product-detail').style.display='none'">
          Close
        </button>
      </div>
    `;
  } catch (e) {
    content.innerHTML = `<p class="text-muted text-sm" style="padding:1rem;">Could not load details. Start the backend server.</p>`;
  }
}

// ─────────────────────────────────────────────────────────────
// ORDERS PAGE
// ─────────────────────────────────────────────────────────────
function switchOrderTab(tab) {
  ['manual','voice','group'].forEach(t => {
    document.getElementById('tab-' + t).style.display = t === tab ? '' : 'none';
  });
  document.querySelectorAll('#order-tabs .tab').forEach((el, i) => {
    el.classList.toggle('active', ['manual','voice','group'][i] === tab);
  });
  if (tab === 'group') loadGroupBuys();
}

async function populateProductDropdown() {
  try {
    const res = await api('GET', '/products');
    if (res.success) {
      const sel = document.getElementById('order-product');
      if (!sel) return;
      sel.innerHTML = '<option value="">Select a product...</option>' +
        res.products.map(p => `<option value="${p.key}">${p.emoji} ${p.name} — ₹${p.market_price}/unit</option>`).join('');
    }
  } catch (e) {
    const products = ['tomato','onion','potato','rice','oil','wheat','sugar','dal'];
    const emojis   = ['🍅','🧅','🥔','🌾','🫙','🌾','🍬','🫘'];
    const sel = document.getElementById('order-product');
    if (!sel) return;
    sel.innerHTML = '<option value="">Select a product...</option>' +
      products.map((p,i) => `<option value="${p}">${emojis[i]} ${p.charAt(0).toUpperCase()+p.slice(1)}</option>`).join('');
  }
}

async function loadBestSupplier() {
  const product = document.getElementById('order-product').value;
  const qty     = parseInt(document.getElementById('order-qty').value) || 10;
  if (!product) {
    document.getElementById('supplier-result').style.display = 'none';
    return;
  }
  document.getElementById('supplier-result').style.display = '';
  document.getElementById('supplier-cards').innerHTML       = '<div class="skeleton skel-card" style="height:90px;"></div>';

  try {
    const res = await api('POST', '/get-best-supplier', { product, quantity: qty });
    if (res.success && res.all_suppliers) {
      document.getElementById('supplier-cards').innerHTML = res.all_suppliers.map((s, i) => `
        <div class="supplier-card ${i === 0 ? 'best' : ''}" style="margin-bottom:0.5rem;">
          <div class="flex justify-between items-center">
            <div>
              <div class="supplier-name">${s.name}</div>
              <div class="supplier-meta">
                <span class="supplier-tag">📍 ${s.distance}km</span>
                <span class="supplier-tag">⭐ ${s.rating}</span>
                <span class="supplier-tag">🚚 ${s.delivery_time}</span>
                <span class="supplier-tag">🎁 ${s.bulk_discount} bulk</span>
              </div>
              <div class="supplier-score">Score: ${s.score} (lower = better)</div>
            </div>
            <div style="text-align:right;">
              <div class="supplier-price">₹${s.price}</div>
              <div class="text-xs text-muted">per unit</div>
            </div>
          </div>
        </div>
      `).join('');

      if (res.best_supplier?.savings_vs_market > 0) {
        const banner = `
          <div style="background:rgba(0,110,44,0.08);border:1px solid rgba(0,110,44,0.25);border-radius:var(--radius-md);padding:0.75rem;margin-bottom:0.75rem;display:flex;align-items:center;gap:0.5rem;">
            <span class="material-symbols-outlined text-green">local_offer</span>
            <span class="text-sm fw-700 text-green">${res.recommendation}</span>
          </div>`;
        document.getElementById('supplier-cards').insertAdjacentHTML('afterbegin', banner);
      }
    }
  } catch (e) {
    document.getElementById('supplier-cards').innerHTML =
      '<p class="text-sm text-muted">Start backend to see live supplier scores.</p>';
  }
}

async function placeOrder() {
  const product  = document.getElementById('order-product').value;
  const quantity = parseInt(document.getElementById('order-qty').value) || 10;
  if (!product) { toast('Please select a product', 'error'); return; }

  const btn = document.getElementById('place-order-btn');
  btn.innerHTML = '<span class="spinner"></span> Placing...';
  btn.disabled  = true;

  try {
    const res = await api('POST', '/place-order', {
      vendor_id: state.user?.id || 'v001',
      product, quantity
    });
    if (res.success) {
      toast(res.receipt.savings + ' 🎉', 'success');
      loadOrderHistory();
    } else {
      toast(res.message || 'Order failed', 'error');
    }
  } catch (e) {
    // Offline demo mode
    toast(`✅ Demo: Ordered ${quantity}kg of ${product}! Save ₹${quantity * 10} vs market`, 'success');
  } finally {
    btn.innerHTML = '<span class="material-symbols-outlined">shopping_cart</span> Place Order';
    btn.disabled  = false;
  }
}

async function loadOrderHistory() {
  const container = document.getElementById('order-history');
  if (!container) return;
  container.innerHTML = '<div class="skeleton skel-card" style="height:60px;"></div>';

  try {
    const res = await api('GET', '/orders?vendor_id=' + (state.user?.id || 'v001'));
    if (res.success && res.orders.length) {
      container.innerHTML = res.orders.slice(0, 8).map(o => `
        <div class="card" style="padding:0.875rem;">
          <div class="flex justify-between items-center">
            <div>
              <div class="fw-700" style="font-size:0.88rem;text-transform:capitalize;">${o.product} · ${o.quantity}kg</div>
              <div class="text-xs text-muted">${o.supplier_name || o.supplier_id} · ${o.date}</div>
            </div>
            <div style="text-align:right;">
              <div class="fw-700">₹${o.total_price}</div>
              <div class="text-xs text-green">Saved ₹${o.savings}</div>
            </div>
          </div>
          <div style="margin-top:0.4rem;display:flex;gap:0.4rem;align-items:center;">
            <span style="width:6px;height:6px;border-radius:50%;background:${o.status==='delivered'?'#006e2c':'#1a73e8'};display:inline-block;"></span>
            <span class="text-xs text-muted" style="text-transform:capitalize;">${o.status}</span>
            ${o.is_group_buy ? '<span style="font-size:0.65rem;background:rgba(0,91,191,0.1);color:var(--primary);padding:0.1rem 0.35rem;border-radius:99px;font-weight:700;margin-left:auto;">GROUP BUY</span>' : ''}
          </div>
        </div>
      `).join('');
    } else {
      container.innerHTML = '<div class="empty-state"><span class="material-symbols-outlined">shopping_cart</span><p>No orders yet. Place your first order!</p></div>';
    }
  } catch (e) {
    container.innerHTML = sampleOrders().map(o => `
      <div class="card" style="padding:0.875rem;">
        <div class="flex justify-between items-center">
          <div>
            <div class="fw-700" style="font-size:0.88rem;">${o.product} · ${o.quantity}kg</div>
            <div class="text-xs text-muted">${o.supplier} · ${o.date}</div>
          </div>
          <div style="text-align:right;">
            <div class="fw-700">₹${o.total}</div>
            <div class="text-xs text-green">Saved ₹${o.savings}</div>
          </div>
        </div>
      </div>
    `).join('');
  }
}

// ─────────────────────────────────────────────────────────────
// GROUP BUY
// ─────────────────────────────────────────────────────────────
async function loadGroupBuys() {
  const container = document.getElementById('group-buy-list');
  if (!container) return;
  container.innerHTML = '<div class="skeleton skel-card" style="height:140px;"></div><div class="skeleton skel-card" style="height:140px;"></div>';

  try {
    const res = await api('GET', '/group-buy');
    if (res.success) {
      state.allGroupBuys = res.opportunities;
      renderGroupBuys(res.opportunities);
    }
  } catch (e) {
    renderGroupBuys(sampleGroupBuys());
  }
}

function renderGroupBuys(list) {
  const container = document.getElementById('group-buy-list');
  if (!container) return;
  if (!list.length) {
    container.innerHTML = '<div class="empty-state"><span class="material-symbols-outlined">groups</span><p>No active group buys right now.</p></div>';
    return;
  }
  container.innerHTML = list.map(g => `
    <div class="group-card">
      <div class="group-card-header">
        <div class="flex items-center gap-md">
          <span style="font-size:2rem;">${g.product_emoji || '📦'}</span>
          <div>
            <div style="font-weight:800;font-size:1rem;text-transform:capitalize;">${g.product}</div>
            <div class="text-xs text-muted">${g.vendors_joined || g.participants?.length || 0} vendors joined</div>
          </div>
        </div>
        <div style="text-align:right;">
          ${(g.time_left_hours || 0) < 8 ? '<span class="urgency-chip">⏰ Closing Soon</span>' : ''}
          <div class="text-xs text-muted" style="margin-top:0.3rem;">${g.time_left_hours || '?'}h remaining</div>
        </div>
      </div>
      <div class="group-card-body">
        <!-- Savings highlight -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:0.875rem;">
          <div style="background:rgba(0,110,44,0.06);border-radius:var(--radius-md);padding:0.6rem;text-align:center;">
            <div style="font-size:1.1rem;font-weight:800;color:var(--secondary);">₹${g.savings_per_kg}/unit</div>
            <div class="text-xs text-muted">You save</div>
          </div>
          <div style="background:rgba(0,91,191,0.06);border-radius:var(--radius-md);padding:0.6rem;text-align:center;">
            <div style="font-size:1.1rem;font-weight:800;color:var(--primary);">₹${g.bulk_price}</div>
            <div class="text-xs text-muted">Bulk price/unit</div>
          </div>
        </div>

        <!-- Progress -->
        <div style="margin-bottom:0.75rem;">
          <div class="flex justify-between" style="margin-bottom:0.3rem;">
            <span class="text-xs text-muted">Order filled</span>
            <span class="text-xs fw-700 text-green">${g.fill_pct || 60}%</span>
          </div>
          <div class="progress-bar"><div class="progress-fill green" style="width:${g.fill_pct || 60}%;"></div></div>
          <div class="flex justify-between mt-sm">
            <span class="text-xs text-muted">${g.current_quantity}kg collected</span>
            <span class="text-xs text-muted">Target: ${g.target_quantity}kg</span>
          </div>
        </div>

        <!-- Join form -->
        <div style="display:flex;gap:0.5rem;align-items:center;">
          <input class="form-input" id="join-qty-${g.group_id}" type="number" min="1" value="10" style="width:80px;padding:0.5rem;" placeholder="kg"/>
          <button class="btn btn-success" style="flex:1;" onclick="joinGroupBuy('${g.group_id}')">
            <span class="material-symbols-outlined" style="font-size:0.9rem;">groups</span> Join & Save
          </button>
        </div>
      </div>
    </div>
  `).join('');
}

async function joinGroupBuy(groupId) {
  const qtyEl = document.getElementById('join-qty-' + groupId);
  const qty   = parseInt(qtyEl?.value) || 10;

  try {
    const res = await api('POST', '/join-group/join', {
      group_id: groupId,
      vendor_id: state.user?.id || 'v001',
      quantity: qty
    });
    if (res.success) {
      toast(res.message, 'success');
      loadGroupBuys();
    } else {
      toast(res.message || 'Could not join', 'error');
    }
  } catch (e) {
    const g = sampleGroupBuys().find(x => x.group_id === groupId);
    const savings = (g?.savings_per_kg || 15) * qty;
    toast(`✅ Joined! You save ₹${savings} on ${qty}kg order`, 'success');
  }
}

// ─────────────────────────────────────────────────────────────
// VOICE ORDERING
// ─────────────────────────────────────────────────────────────
function toggleVoice() {
  if (state.isListening) {
    stopVoice();
  } else {
    startVoice();
  }
}

function startVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    toast('Voice not supported in this browser. Use Chrome.', 'error');
    return;
  }

  const rec = new SpeechRecognition();
  rec.lang = 'en-IN';
  rec.continuous = false;
  rec.interimResults = true;

  rec.onstart = () => {
    state.isListening = true;
    document.getElementById('voice-btn').classList.add('listening');
    document.getElementById('voice-icon').textContent = 'stop';
    document.getElementById('voice-status').textContent = '🎙️ Listening... Speak now';
  };

  rec.onresult = (event) => {
    const transcript = Array.from(event.results).map(r => r[0].transcript).join('');
    document.getElementById('voice-status').textContent = '"' + transcript + '"';
    if (event.results[0].isFinal) {
      document.getElementById('voice-text-input').value = transcript;
      processVoiceText(transcript);
    }
  };

  rec.onerror = () => {
    toast('Voice error. Try typing instead.', 'error');
    stopVoice();
  };

  rec.onend = () => stopVoice();

  state.recognition = rec;
  rec.start();
}

function stopVoice() {
  state.isListening = false;
  if (state.recognition) state.recognition.stop();
  document.getElementById('voice-btn').classList.remove('listening');
  document.getElementById('voice-icon').textContent = 'mic';
  document.getElementById('voice-status').textContent = 'Tap the mic to start';
}

function submitVoiceText() {
  const text = document.getElementById('voice-text-input').value.trim();
  if (!text) { toast('Please enter an order', 'error'); return; }
  processVoiceText(text);
}

async function processVoiceText(text) {
  document.getElementById('voice-status').textContent = '⚙️ Parsing: "' + text + '"';
  try {
    const res = await api('POST', '/voice-order', { text });
    if (res.success && res.items.length) {
      state.voiceParsed = res.items;
      renderVoiceResult(res);
    } else {
      toast('Could not parse order. Try: "Order 10 kg rice"', 'error');
    }
  } catch (e) {
    // Offline parse
    const items = parseOffline(text);
    if (items.length) { state.voiceParsed = items; renderVoiceResult({ items, total_estimated: items.reduce((s,i) => s+i.estimated_total,0) }); }
    else toast('Could not understand. Try: "Order 10 kg tomato"', 'error');
  }
}

function renderVoiceResult(res) {
  document.getElementById('voice-result').style.display = '';
  document.getElementById('voice-parsed-items').innerHTML = res.items.map(item => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;border-bottom:1px solid var(--outline-var);">
      <div>
        <span style="font-weight:700;text-transform:capitalize;">${item.product}</span>
        <span class="text-muted"> · ${item.quantity}${item.unit}</span>
      </div>
      <div style="text-align:right;">
        <div class="fw-700 text-green">₹${item.unit_price || 0}/unit</div>
        <div class="text-xs text-muted">Est. ₹${item.estimated_total || 0}</div>
      </div>
    </div>
  `).join('') + `
    <div class="flex justify-between" style="padding-top:0.6rem;">
      <span class="fw-700">Total Estimate</span>
      <span class="fw-800 text-green">₹${res.total_estimated || 0}</span>
    </div>
  `;
}

async function confirmVoiceOrder() {
  if (!state.voiceParsed.length) return;
  const btn = document.getElementById('voice-confirm-btn');
  btn.innerHTML = '<span class="spinner"></span>';
  btn.disabled = true;

  try {
    for (const item of state.voiceParsed) {
      await api('POST', '/place-order', {
        vendor_id: state.user?.id || 'v001',
        product: item.product,
        quantity: item.quantity
      });
    }
    toast(`✅ ${state.voiceParsed.length} item(s) ordered successfully!`, 'success');
    document.getElementById('voice-result').style.display = 'none';
    document.getElementById('voice-text-input').value = '';
    state.voiceParsed = [];
    loadOrderHistory();
  } catch (e) {
    toast(`✅ Demo: ${state.voiceParsed.length} item(s) queued!`, 'success');
  } finally {
    btn.innerHTML = '<span class="material-symbols-outlined">check_circle</span> Confirm & Place Order';
    btn.disabled = false;
  }
}

// ─────────────────────────────────────────────────────────────
// PROFIT PAGE
// ─────────────────────────────────────────────────────────────
async function loadProfit() {
  try {
    const res = await api('GET', '/analytics?vendor_id=' + (state.user?.id || 'v001'));
    if (res.success) {
      const s = res.summary;
      document.getElementById('profit-total-savings').textContent = '₹' + s.total_savings.toLocaleString('en-IN');
      document.getElementById('profit-weekly').textContent = '₹' + s.weekly_savings;
      document.getElementById('profit-group-buy').textContent = '₹' + s.group_buy_savings;
      document.getElementById('profit-orders').textContent = s.total_orders;
      document.getElementById('waste-total').textContent = s.waste_avoided_kg + ' kg';

      // Waste breakdown
      if (res.waste_reduction) {
        document.getElementById('waste-breakdown').innerHTML = res.waste_reduction.map(w => `
          <div class="flex justify-between items-center">
            <span class="text-sm">${w.product}</span>
            <span class="text-sm fw-700 text-green">${w.waste_avoided_kg}kg avoided</span>
          </div>
        `).join('');
      }

      // Top products
      if (res.top_products) {
        document.getElementById('top-products').innerHTML = res.top_products.map((p, i) => `
          <div style="display:flex;align-items:center;gap:0.75rem;">
            <div style="width:24px;height:24px;border-radius:50%;background:var(--gradient);color:white;font-size:0.65rem;font-weight:800;display:flex;align-items:center;justify-content:center;">${i+1}</div>
            <div style="flex:1;">
              <div class="text-sm fw-700" style="text-transform:capitalize;">${p.name}</div>
              <div class="progress-bar" style="height:5px;margin-top:0.2rem;">
                <div class="progress-fill" style="width:${Math.min(100, (p.qty/200)*100)}%;"></div>
              </div>
            </div>
            <div class="text-sm fw-700">${p.qty}kg</div>
          </div>
        `).join('');
      }

      // Savings breakdown
      if (res.recent_orders) {
        document.getElementById('savings-breakdown').innerHTML = res.recent_orders.map(o => `
          <div class="flex justify-between items-center" style="padding:0.4rem 0;border-bottom:1px solid var(--outline-var);">
            <div>
              <span class="text-sm fw-700" style="text-transform:capitalize;">${o.product}</span>
              <span class="text-xs text-muted"> · ${o.quantity}kg · ${o.date}</span>
            </div>
            <span class="text-sm fw-700 text-green">+₹${o.savings}</span>
          </div>
        `).join('');
      }

      // Bar chart
      renderSavingsChart(res.monthly_breakdown);
    }
  } catch (e) {
    renderProfitOffline();
  }
}

function renderSavingsChart(monthly) {
  if (!monthly) return;
  const months = Object.keys(monthly).slice(-6);
  const maxSav = Math.max(...months.map(m => monthly[m].savings)) || 1000;
  document.getElementById('savings-chart').innerHTML = months.map(m => {
    const pct = Math.round((monthly[m].savings / maxSav) * 100);
    const label = m.slice(5); // MM
    return `<div class="bar-wrap"><div class="bar green" style="height:${Math.max(pct,8)}%;"></div><div class="bar-label">${label}</div></div>`;
  }).join('');
}

function renderProfitOffline() {
  document.getElementById('profit-total-savings').textContent = '₹1,270';
  document.getElementById('profit-weekly').textContent = '₹450';
  document.getElementById('profit-group-buy').textContent = '₹650';
  document.getElementById('profit-orders').textContent = '3';
  document.getElementById('waste-total').textContent = '1.5 kg';
  document.getElementById('waste-breakdown').innerHTML = `
    <div class="flex justify-between items-center"><span class="text-sm">Tomato</span><span class="text-sm fw-700 text-green">0.8kg avoided</span></div>
    <div class="flex justify-between items-center"><span class="text-sm">Onion</span><span class="text-sm fw-700 text-green">0.7kg avoided</span></div>
  `;
  document.getElementById('top-products').innerHTML = ['Rice','Tomato','Onion'].map((p,i) => `
    <div style="display:flex;align-items:center;gap:0.75rem;">
      <div style="width:24px;height:24px;border-radius:50%;background:var(--gradient);color:white;font-size:0.65rem;font-weight:800;display:flex;align-items:center;justify-content:center;">${i+1}</div>
      <div style="flex:1;"><div class="text-sm fw-700">${p}</div><div class="progress-bar" style="height:5px;margin-top:0.2rem;"><div class="progress-fill" style="width:${90-i*25}%;"></div></div></div>
      <div class="text-sm fw-700">${50-i*15}kg</div>
    </div>
  `).join('');
}

function showAlerts() {
  navigate('dashboard');
  setTimeout(() => {
    const el = document.getElementById('alerts-container');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 200);
}

// ─────────────────────────────────────────────────────────────
// API HELPER
// ─────────────────────────────────────────────────────────────
async function api(method, path, body) {
  const opts = {
    method,
    headers: { 'Content-Type': 'application/json' }
  };
  if (state.token) opts.headers['Authorization'] = 'Bearer ' + state.token;
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(API + path, opts);
  return res.json();
}

// ─────────────────────────────────────────────────────────────
// TOAST
// ─────────────────────────────────────────────────────────────
let toastTimer;
function toast(msg, type = '') {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.className = 'show' + (type ? ' ' + type : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

// ─────────────────────────────────────────────────────────────
// SAMPLE DATA (offline fallback)
// ─────────────────────────────────────────────────────────────
function sampleAlerts() {
  return [
    { icon:'trending_down', color:'green',  message:'Tomato price dropped 28% at AgriConnect Hub', timestamp: new Date(Date.now()-30*60000).toISOString() },
    { icon:'trending_up',   color:'orange', message:'High demand expected for Onions this weekend', timestamp: new Date(Date.now()-2*3600000).toISOString() },
    { icon:'warning',       color:'red',    message:'Your Rice stock is critically low — order within 24h', timestamp: new Date(Date.now()-4*3600000).toISOString() },
    { icon:'groups',        color:'blue',   message:'Group order for Oil closing in 6 hours — saves ₹32/L', timestamp: new Date(Date.now()-6*3600000).toISOString() }
  ];
}

function sampleGroupBuys() {
  return [
    { group_id:'g001', product:'tomato', product_emoji:'🍅', target_quantity:100, current_quantity:60, participants:['v002','v003'], bulk_price:20, savings_per_kg:15, fill_pct:60, time_left_hours:22, vendors_joined:2 },
    { group_id:'g002', product:'rice', product_emoji:'🌾', target_quantity:200, current_quantity:120, participants:['v002'], bulk_price:38, savings_per_kg:17, fill_pct:60, time_left_hours:46, vendors_joined:1 },
    { group_id:'g003', product:'oil', product_emoji:'🫙', target_quantity:50, current_quantity:45, participants:['v002','v003'], bulk_price:108, savings_per_kg:32, fill_pct:90, time_left_hours:5, vendors_joined:2 }
  ];
}

function sampleDemand() {
  return [
    { name:'Tomato', emoji:'🍅', price:35, level:'High',   message:'📈 Demand for Tomato will spike +35% — stock up now!' },
    { name:'Onion',  emoji:'🧅', price:40, level:'High',   message:'🔼 Demand for Onion is slightly increasing' },
    { name:'Rice',   emoji:'🌾', price:55, level:'Medium', message:'✅ Demand for Rice is stable' },
    { name:'Oil',    emoji:'🫙', price:140,level:'Medium', message:'✅ Demand for Oil is stable — maintain current stock' },
    { name:'Potato', emoji:'🥔', price:30, level:'Low',    message:'📉 Demand for Potato is dropping — avoid overstocking' }
  ];
}

function sampleOrders() {
  return [
    { product:'Tomato · 20kg', quantity:20, supplier:'FreshMart Wholesale', date:'2024-04-10', total:500, savings:200 },
    { product:'Rice · 50kg',   quantity:50, supplier:'GreenLeaf Agro',      date:'2024-04-12', total:2100, savings:650 },
    { product:'Onion · 30kg',  quantity:30, supplier:'AgriConnect Hub',     date:'2024-04-14', total:780, savings:420 }
  ];
}

function parseOffline(text) {
  const products = ['tomato','onion','potato','rice','oil','wheat','sugar','dal'];
  const items = [];
  const lower = text.toLowerCase();
  const numMatch = lower.match(/(\d+)/g) || ['10'];
  let numIdx = 0;
  products.forEach(p => {
    if (lower.includes(p)) {
      items.push({ product:p, quantity: parseInt(numMatch[numIdx++]||10), unit:'kg', unit_price:40, estimated_total: parseInt(numMatch[numIdx-1]||10)*40 });
    }
  });
  return items;
}

// ─────────────────────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────────────────────
function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return mins + 'm ago';
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return hrs + 'h ago';
  return Math.floor(hrs / 24) + 'd ago';
}

// Keyboard shortcut: Enter on login
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const lf = document.getElementById('login-form');
    const sf = document.getElementById('signup-form');
    if (lf && lf.style.display !== 'none' && document.getElementById('auth-page').style.display !== 'none') handleLogin();
    if (sf && sf.style.display !== 'none') handleSignup();
  }
});
