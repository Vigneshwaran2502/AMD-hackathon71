// =============================================================
// SmartVendor AI — AI Engine
// Demand Prediction + Supplier Scoring + Voice Parsing
// =============================================================

const { salesHistory } = require('../data/mockData');

// ── 1. Demand Prediction ──────────────────────────────────────
// Uses moving average + trend detection
function predictDemand(productName) {
  const name = productName.toLowerCase();
  const history = salesHistory[name];

  if (!history || history.length < 4) {
    return { level: 'Medium', confidence: 50, trend: 'stable', message: `Moderate demand expected for ${productName}` };
  }

  const recent = history.slice(-7);     // last 7 days
  const older  = history.slice(-14, -7); // prior 7 days

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg  = older.reduce((a, b) => a + b, 0)  / older.length;

  const trendPct  = ((recentAvg - olderAvg) / olderAvg) * 100;
  const variance  = Math.max(...recent) - Math.min(...recent);
  const confidence = Math.min(95, 60 + Math.abs(trendPct));

  let level, trend, message;

  if (trendPct > 20) {
    level = 'High';
    trend = 'rising';
    message = `📈 Demand for ${productName} will spike +${trendPct.toFixed(0)}% — stock up now!`;
  } else if (trendPct > 5) {
    level = 'Medium';
    trend = 'rising';
    message = `🔼 Demand for ${productName} is slightly increasing — consider ordering more`;
  } else if (trendPct < -15) {
    level = 'Low';
    trend = 'falling';
    message = `📉 Demand for ${productName} is dropping — avoid overstocking`;
  } else {
    level = 'Medium';
    trend = 'stable';
    message = `✅ Demand for ${productName} is stable — maintain current stock`;
  }

  // Day-of-week boost (weekends spike for certain products)
  const today = new Date().getDay();
  const weekendProducts = ['tomato', 'onion', 'oil'];
  if ((today === 5 || today === 6) && weekendProducts.includes(name)) {
    if (level !== 'High') level = 'High';
    message += ' 🎉 Weekend demand boost expected!';
  }

  return {
    level,
    trend,
    confidence: Math.round(confidence),
    recentAvg: Math.round(recentAvg),
    message,
    recommended_order: Math.round(recentAvg * 2.5),  // 2.5 days stock
    waste_risk: level === 'Low' ? 'High' : level === 'High' ? 'Low' : 'Medium'
  };
}

// ── 2. Supplier Scoring ───────────────────────────────────────
// score = price + (distance * 0.5) — LOWER is better
function scoreSupplier(supplier, product) {
  const productKey = product.toLowerCase();
  const price = supplier.prices[productKey] ?? 999;
  const distancePenalty = supplier.distance * 0.5;
  const ratingBonus = (5 - supplier.rating) * 2;
  const score = price + distancePenalty + ratingBonus;

  return {
    ...supplier,
    product_price: price,
    score: parseFloat(score.toFixed(2)),
    can_supply: supplier.products.includes(productKey),
    estimated_savings_pct: null  // filled in after ranking
  };
}

function getBestSupplier(product, quantity = 10) {
  const { suppliers } = require('../data/mockData');
  const productKey = product.toLowerCase();

  const scored = suppliers
    .filter(s => s.products.includes(productKey))
    .map(s => scoreSupplier(s, product))
    .sort((a, b) => a.score - b.score);

  if (!scored.length) return null;

  const best = scored[0];
  const worstPrice = Math.max(...scored.map(s => s.product_price));
  const savingsPerUnit = worstPrice - best.product_price;
  const totalSavings = savingsPerUnit * quantity;

  return {
    best_supplier: {
      ...best,
      estimated_savings: totalSavings,
      savings_vs_market: null
    },
    all_suppliers: scored.map((s, i) => ({
      rank: i + 1,
      supplier_id: s.supplier_id,
      name: s.name,
      price: s.product_price,
      distance: s.distance,
      rating: s.rating,
      score: s.score,
      delivery_time: s.delivery_time,
      bulk_discount: `${(s.bulk_discount * 100).toFixed(0)}%`
    })),
    recommendation: `🏆 Best: ${best.name} at ₹${best.product_price}/unit — saves ₹${totalSavings} vs most expensive option`
  };
}

// ── 3. Voice Order Parser ─────────────────────────────────────
// Parses natural language like "Order 10 kg rice and 5 L oil"
function parseVoiceOrder(text) {
  const productAliases = {
    'tomato': ['tomato', 'tomatoes'],
    'onion':  ['onion', 'onions', 'vengayam'],
    'potato': ['potato', 'potatoes', 'urulaikizhangu'],
    'rice':   ['rice', 'arisi', 'basmati'],
    'oil':    ['oil', 'sunflower oil', 'coconut oil', 'ennai'],
    'wheat':  ['wheat', 'gothambu'],
    'sugar':  ['sugar', 'sakkarai'],
    'dal':    ['dal', 'dhal', 'lentils', 'parupu']
  };

  const oilUnits = ['l', 'ls', 'liter', 'liters', 'litre', 'litres', 'ltr'];
  const items = [];
  const lower = text.toLowerCase();
  const seenProducts = new Set();

  // Split on conjunctions to handle "10 kg rice and 5 L oil"
  // Pattern: (number) (unit?) (product)
  // We scan each known product individually to avoid false‐positive re‑matches
  for (const [product, aliases] of Object.entries(productAliases)) {
    for (const alias of aliases) {
      // Build a regex that looks for: NUMBER (UNIT)? ... ALIAS  or  ALIAS ... NUMBER (UNIT)?
      const aliasEsc = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      // Forward: "10 kg tomato" / "10 tomato"
      const fwd = new RegExp(`(\\d+(?:\.\\d+)?)\\s*(\\w+)?\\s+(?:\\w+\\s+)*${aliasEsc}`, 'i');
      // Backward: "tomato 10 kg"
      const bwd = new RegExp(`${aliasEsc}[^\\d]*(\\d+(?:\.\\d+)?)\\s*(\\w*)`, 'i');

      let qty = null, unit = 'kg';

      const mFwd = lower.match(fwd);
      const mBwd = lower.match(bwd);

      if (mFwd) {
        qty = parseFloat(mFwd[1]);
        const rawUnit = (mFwd[2] || '').toLowerCase();
        unit = oilUnits.includes(rawUnit) ? 'L' : 'kg';
      } else if (mBwd) {
        qty = parseFloat(mBwd[1]);
        const rawUnit = (mBwd[2] || '').toLowerCase();
        unit = oilUnits.includes(rawUnit) ? 'L' : 'kg';
      }

      // Special‑case: if the word before the product alias is a liter unit, flag it
      const litreNearby = new RegExp(`(\\d+(?:\.\\d+)?)\\s*(l|ltr|liters?|litres?)\\s+(?:\\w+\\s+)*${aliasEsc}`, 'i');
      if (litreNearby.test(lower)) unit = 'L';

      if (qty !== null && !seenProducts.has(product)) {
        seenProducts.add(product);
        items.push({ product, quantity: qty, unit });
        break; // matched this product, move to next
      }
    }
  }

  // Fallback: look for product names anywhere, grab first number in full text
  if (!items.length) {
    const numMatch = lower.match(/(\d+)/);
    for (const [product, aliases] of Object.entries(productAliases)) {
      for (const alias of aliases) {
        if (lower.includes(alias) && !seenProducts.has(product)) {
          seenProducts.add(product);
          items.push({
            product,
            quantity: numMatch ? parseInt(numMatch[1]) : 1,
            unit: 'kg'
          });
          break;
        }
      }
    }
  }

  return {
    parsed: items,
    success: items.length > 0,
    raw_text: text,
    message: items.length > 0
      ? `Understood: ${items.map(i => `${i.quantity}${i.unit} of ${i.product}`).join(', ')}`
      : 'Could not parse order. Please try again.'
  };
}

// ── 4. Waste Reduction Calculator ────────────────────────────
function calculateWasteReduction(orders, predictions) {
  let wasteAvoided = 0;
  orders.forEach(order => {
    const pred = predictions[order.product];
    if (pred && pred.level === 'Low' && order.quantity > pred.recommended_order) {
      wasteAvoided += (order.quantity - pred.recommended_order) * 0.3;
    }
  });
  return Math.round(wasteAvoided * 10) / 10;
}

module.exports = { predictDemand, getBestSupplier, parseVoiceOrder, scoreSupplier, calculateWasteReduction };
