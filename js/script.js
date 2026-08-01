/* =============================================================
   EMBERDROP — app logic
   ============================================================= */

const CART_KEY = 'emberdrop_cart_v1';
const WISH_KEY = 'emberdrop_wishlist_v1';
const DROP_TARGET = new Date('2026-08-02T18:00:00').getTime();
const DISCOUNTS = { 'EMBER10': 0.10, 'WAVE20': 0.20 };

let state = {
  search: '',
  category: 'all',
  sort: 'featured',
  maxPrice: 99999,
  appliedDiscount: 0,
  appliedCode: ''
};

/* ---------------- deterministic PRNG (mulberry32) ---------------- */
function mulberry32(seed){
  return function(){
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------------- rarity system ---------------- */
function getRarity(price){
  if (price > 6500) return { key: 'legendary', label: 'Legendary', color: 'var(--r-legend)' };
  if (price > 3500) return { key: 'epic', label: 'Epic', color: 'var(--r-epic)' };
  if (price > 1500) return { key: 'rare', label: 'Rare', color: 'var(--r-rare)' };
  return { key: 'common', label: 'Common', color: 'var(--r-common)' };
}

/* ---------------- category icon glyphs (generic, original line-icons) ---------------- */
const ICONS = {
  figures: '<path d="M12 3a2.4 2.4 0 1 1 0 4.8A2.4 2.4 0 0 1 12 3Z"/><path d="M8 21v-6.4c0-1 .4-2 1.1-2.7L12 9l2.9 2.9c.7.7 1.1 1.7 1.1 2.7V21"/><path d="M6 21h12"/><path d="M9.5 13 7 21M14.5 13 17 21"/>',
  apparel: '<path d="M8.5 4 4 5.6a1.6 1.6 0 0 0-1 1.8l.5 2.7a.8.8 0 0 0 .8.7H6v9.4c0 .9.7 1.6 1.6 1.6h8.8c.9 0 1.6-.7 1.6-1.6v-9.4h1.7a.8.8 0 0 0 .8-.7l.5-2.7a1.6 1.6 0 0 0-1-1.8L15.5 4a3.2 3.2 0 0 1-7 0Z"/>',
  tech: '<rect x="2.5" y="7.5" width="19" height="10" rx="3"/><path d="M7 12.5h3M8.5 11v3"/><circle cx="15" cy="11.2" r=".9" fill="currentColor" stroke="none"/><circle cx="17.2" cy="13.4" r=".9" fill="currentColor" stroke="none"/>',
  posters: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><circle cx="8.7" cy="8.7" r="1.6"/><path d="m4 17 5-5 3.5 3.5L17 10l3 3.2"/>',
  accessories: '<path d="M12 2.6 14.6 9l6.8.5-5.2 4.4 1.7 6.6L12 17l-5.9 3.5 1.7-6.6L2.6 9.5 9.4 9Z"/>'
};

function iconFor(cat){ return ICONS[cat] || ICONS.accessories; }

/* ---------------- procedural badge art (SVG string) ---------------- */
function generateBadge(product){
  const rng = mulberry32(product.seed * 97 + product.id);
  const rarity = getRarity(product.price);
  const rot = Math.floor(rng() * 40) - 20;
  const shardCount = 5 + Math.floor(rng() * 4);
  const hueShift = Math.floor(rng() * 24) - 12;

  let shards = '';
  for (let i = 0; i < shardCount; i++){
    const a1 = (360 / shardCount) * i + rot;
    const a2 = a1 + (360 / shardCount) * (0.55 + rng() * 0.5);
    const r1 = 70 + rng() * 60;
    const r2 = 70 + rng() * 60;
    const x1 = 150 + r1 * Math.cos(a1 * Math.PI / 180);
    const y1 = 150 + r1 * Math.sin(a1 * Math.PI / 180);
    const x2 = 150 + r2 * Math.cos(a2 * Math.PI / 180);
    const y2 = 150 + r2 * Math.sin(a2 * Math.PI / 180);
    const op = (0.06 + rng() * 0.16).toFixed(2);
    shards += `<path d="M150,150 L${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} Z" fill="url(#shardGrad${product.id})" opacity="${op}"/>`;
  }

  const gid = `grad${product.id}`;
  const rid = `ring${product.id}`;

  return `
  <svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${product.name} badge art">
    <defs>
      <radialGradient id="${gid}" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stop-color="hsl(${18 + hueShift} 85% 62%)"/>
        <stop offset="45%" stop-color="var(--ember)"/>
        <stop offset="100%" stop-color="var(--void-2)"/>
      </radialGradient>
      <linearGradient id="shardGrad${product.id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="var(--gold)"/>
        <stop offset="100%" stop-color="var(--flame)"/>
      </linearGradient>
      <filter id="glow${product.id}" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4.5" result="b"/>
        <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
    <rect width="300" height="300" fill="url(#${gid})"/>
    <g>${shards}</g>
    <circle cx="150" cy="150" r="98" fill="none" stroke="${rarity.color}" stroke-width="1.2" opacity="0.55"/>
    <g class="badge-ring" style="transform-origin:150px 150px">
      <circle cx="150" cy="150" r="112" fill="none" stroke="${rarity.color}" stroke-width="1" stroke-dasharray="2 10" opacity="0.6"/>
    </g>
    <g transform="translate(107,107) scale(3.6)" fill="none" stroke="var(--parchment)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" ${product.price > 6500 ? `filter="url(#glow${product.id})"` : ''}>
      ${iconFor(product.category)}
    </g>
  </svg>`;
}

/* ---------------- storage helpers ---------------- */
function getCart(){ try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); }
function getWishlist(){ try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch { return []; } }
function saveWishlist(w){ localStorage.setItem(WISH_KEY, JSON.stringify(w)); }

function cartQtyFor(id){
  const item = getCart().find(i => i.id === id);
  return item ? item.qty : 0;
}
function remainingStock(product){
  return Math.max(0, product.stock - cartQtyFor(product.id));
}

/* ---------------- toasts ---------------- */
function showToast(message, icon = 'check'){
  const stack = document.getElementById('toastStack');
  const el = document.createElement('div');
  el.className = 'ed-toast';
  const icons = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 21s-7-4.7-9.5-9C.8 8.2 2 4.7 5.3 4c2-.4 3.9.5 5 2 1.1-1.5 3-2.4 5-2 3.3.7 4.5 4.2 2.8 8-2.5 4.3-9.6 9-9.6 9Z"/></svg>',
    error: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>'
  };
  el.innerHTML = `${icons[icon] || icons.check}<span>${message}</span>`;
  stack.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 2600);
}

/* ---------------- rendering: products ---------------- */
function renderProducts(){
  const grid = document.getElementById('productGrid');
  const empty = document.getElementById('emptyState');
  const list = getFilteredSorted();

  grid.innerHTML = '';
  if (!list.length){
    empty.classList.remove('d-none');
  } else {
    empty.classList.add('d-none');
  }

  list.forEach((p, idx) => {
    const remaining = remainingStock(p);
    const soldOut = remaining <= 0;
    const rarity = getRarity(p.price);
    const wished = getWishlist().includes(p.id);
    const pct = Math.max(0, Math.min(100, (remaining / p.stock) * 100));

    const col = document.createElement('div');
    col.className = 'col-6 col-md-4 col-lg-3 mb-4';
    col.innerHTML = `
      <div class="p-card reveal ${soldOut ? 'sold-out' : ''}" data-id="${p.id}" style="transition-delay:${(idx % 8) * 40}ms">
        <div class="p-art">
          ${soldOut ? '<div class="sold-badge">Sold Out</div>' : ''}
          <span class="rarity-pill rarity-${rarity.key}" style="color:${rarity.color}">${rarity.label}</span>
          <button class="wish-btn ${wished ? 'active' : ''}" data-wish="${p.id}" aria-label="Toggle wishlist">
            <svg viewBox="0 0 24 24" stroke-width="2"><path d="M12 21s-7-4.7-9.5-9C.8 8.2 2 4.7 5.3 4c2-.4 3.9.5 5 2 1.1-1.5 3-2.4 5-2 3.3.7 4.5 4.2 2.8 8-2.5 4.3-9.6 9-9.6 9Z"/></svg>
          </button>
          ${generateBadge(p)}
        </div>
        <div class="p-body">
          <span class="p-cat">${p.category}</span>
          <span class="p-name">${p.name}</span>
          <span class="p-tagline">${p.tagline}</span>
          <span class="p-rating">★ ${p.rating.toFixed(1)}</span>
          <div class="p-price-row">
            <span class="p-price">Rs ${p.price.toLocaleString()}</span>
          </div>
          <div class="stock-wrap">
            <div class="stock-meter"><div class="stock-meter-fill" style="width:${pct}%"></div></div>
            <div class="stock-text ${remaining <= 3 && !soldOut ? 'low' : 'ok'}">
              ${soldOut ? 'Restocking next wave' : remaining <= 3 ? `Only ${remaining} left` : `${remaining} in stock`}
            </div>
          </div>
          <button class="btn-add" data-add="${p.id}" ${soldOut ? 'disabled' : ''}>${soldOut ? 'Sold Out' : 'Add to Cart'}</button>
        </div>
      </div>`;
    grid.appendChild(col);
  });

  document.getElementById('resultsCount').textContent = `${list.length} item${list.length === 1 ? '' : 's'}`;
  document.getElementById('backToCatalogBtn').classList.add('d-none');
  observeReveals();
}

function getFilteredSorted(){
  let list = PRODUCTS.filter(p =>
    (p.name.toLowerCase().includes(state.search) ||
     p.tagline.toLowerCase().includes(state.search) ||
     p.category.toLowerCase().includes(state.search)) &&
    (state.category === 'all' || p.category === state.category) &&
    p.price <= state.maxPrice
  );

  switch (state.sort){
    case 'price-asc': list = list.slice().sort((a,b) => a.price - b.price); break;
    case 'price-desc': list = list.slice().sort((a,b) => b.price - a.price); break;
    case 'rating-desc': list = list.slice().sort((a,b) => b.rating - a.rating); break;
    default: break;
  }
  return list;
}

/* ---------------- scroll reveal ---------------- */
let revealObserver;
function observeReveals(){
  if (!revealObserver){
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in-view'); revealObserver.unobserve(e.target); } });
    }, { threshold: 0.12 });
  }
  document.querySelectorAll('.reveal:not(.in-view)').forEach(el => revealObserver.observe(el));
}

/* ---------------- cart ---------------- */
function addToCart(id, qty = 1){
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  if (remainingStock(product) < qty){ showToast('Not enough stock left', 'error'); return; }

  const cart = getCart();
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty; else cart.push({ id, qty });
  saveCart(cart);

  renderProducts();
  renderCart();
  bumpCount('cartCountPill');
  showToast(`${product.name} added to cart`);
}

function changeQty(id, delta){
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  const product = PRODUCTS.find(p => p.id === id);
  const newQty = item.qty + delta;

  if (newQty <= 0){
    saveCart(cart.filter(i => i.id !== id));
  } else {
    if (delta > 0 && remainingStock(product) <= 0){ showToast('Not enough stock left', 'error'); return; }
    item.qty = newQty;
    saveCart(cart);
  }
  renderProducts();
  renderCart();
}

function removeFromCart(id){
  saveCart(getCart().filter(i => i.id !== id));
  renderProducts();
  renderCart();
}

function bumpCount(elId){
  const el = document.getElementById(elId);
  el.classList.remove('bump');
  void el.offsetWidth;
  el.classList.add('bump');
}

function renderCart(){
  const cart = getCart();
  const list = document.getElementById('cartItems');
  const empty = document.getElementById('cartEmpty');
  list.innerHTML = '';
  let subtotal = 0;

  if (!cart.length){ empty.classList.remove('d-none'); } else { empty.classList.add('d-none'); }

  cart.forEach(item => {
    const p = PRODUCTS.find(pr => pr.id === item.id);
    if (!p) return;
    const lineTotal = p.price * item.qty;
    subtotal += lineTotal;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="cart-item-art">${generateBadge(p)}</div>
      <div class="flex-grow-1">
        <div class="cart-item-name">${p.name}</div>
        <div class="cart-item-meta mb-1">Rs ${p.price.toLocaleString()} each</div>
        <div class="d-flex align-items-center justify-content-between">
          <div class="qty-stepper">
            <button data-qty-minus="${p.id}">−</button>
            <span>${item.qty}</span>
            <button data-qty-plus="${p.id}">+</button>
          </div>
          <div class="d-flex align-items-center gap-2">
            <span class="cart-item-meta">Rs ${lineTotal.toLocaleString()}</span>
            <button class="remove-x" data-remove="${p.id}">Remove</button>
          </div>
        </div>
      </div>`;
    list.appendChild(row);
  });

  const discountAmount = subtotal * state.appliedDiscount;
  const total = subtotal - discountAmount;

  document.getElementById('cartSubtotal').textContent = `Rs ${subtotal.toLocaleString()}`;
  document.getElementById('cartCountPill').textContent = cart.reduce((s,i) => s + i.qty, 0);
  document.getElementById('checkoutBtn').disabled = cart.length === 0;

  const discountRow = document.getElementById('discountRow');
  if (state.appliedDiscount > 0){
    discountRow.classList.remove('d-none');
    document.getElementById('discountAmount').textContent = `− Rs ${discountAmount.toLocaleString()}`;
  } else {
    discountRow.classList.add('d-none');
  }

  syncCheckoutSummary(subtotal, discountAmount, total);
}

/* ---------------- wishlist ---------------- */
function toggleWishlist(id, btn){
  let wish = getWishlist();
  const has = wish.includes(id);
  wish = has ? wish.filter(w => w !== id) : [...wish, id];
  saveWishlist(wish);
  if (btn){
    btn.classList.toggle('active', !has);
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
  }
  document.getElementById('wishCountPill').textContent = wish.length;
  bumpCount('wishCountPill');
  showToast(has ? 'Removed from wishlist' : 'Saved to wishlist', 'heart');
}

/* ---------------- product detail modal ---------------- */
let activeProductId = null;
function openProductModal(id){
  const p = PRODUCTS.find(pr => pr.id === id);
  if (!p) return;
  activeProductId = id;
  const rarity = getRarity(p.price);
  const remaining = remainingStock(p);

  document.getElementById('detailArt').innerHTML = generateBadge(p);
  document.getElementById('detailRarity').textContent = rarity.label;
  document.getElementById('detailRarity').style.color = rarity.color;
  document.getElementById('detailRarity').style.borderColor = rarity.color;
  document.getElementById('detailCat').textContent = p.category;
  document.getElementById('detailName').textContent = p.name;
  document.getElementById('detailTagline').textContent = p.tagline;
  document.getElementById('detailDesc').textContent = p.description;
  document.getElementById('detailPrice').textContent = `Rs ${p.price.toLocaleString()}`;
  document.getElementById('detailStock').textContent = remaining > 0 ? `${remaining} in stock` : 'Sold out — restocking next wave';
  document.getElementById('detailQty').textContent = '1';
  document.getElementById('detailAddBtn').disabled = remaining <= 0;
  document.getElementById('detailAddBtn').textContent = remaining <= 0 ? 'Sold Out' : 'Add to Cart';

  const wished = getWishlist().includes(p.id);
  const wbtn = document.getElementById('detailWishBtn');
  wbtn.classList.toggle('active', wished);

  new bootstrap.Modal(document.getElementById('productModal')).show();
}

/* ---------------- countdown ---------------- */
function startCountdown(){
  const hEl = document.getElementById('cdHours');
  const mEl = document.getElementById('cdMins');
  const sEl = document.getElementById('cdSecs');
  const label = document.getElementById('cdLabel');

  function tick(){
    const diff = DROP_TARGET - Date.now();
    if (diff <= 0){
      hEl.textContent = '00'; mEl.textContent = '00'; sEl.textContent = '00';
      [hEl, mEl, sEl].forEach(el => el.classList.add('live'));
      label.textContent = 'Wave IV is live';
      clearInterval(timer);
      return;
    }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    hEl.textContent = String(h).padStart(2, '0');
    mEl.textContent = String(m).padStart(2, '0');
    sEl.textContent = String(s).padStart(2, '0');
  }
  tick();
  const timer = setInterval(tick, 1000);
}

/* ---------------- ember particles (hero canvas) ---------------- */
function startEmberParticles(){
  const canvas = document.getElementById('emberCanvas');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  let w, h, particles;

  function resize(){
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  function makeParticle(){
    return {
      x: Math.random() * w,
      y: h + Math.random() * 40,
      r: 1 + Math.random() * 2.4,
      speed: 0.3 + Math.random() * 0.9,
      drift: (Math.random() - 0.5) * 0.6,
      alpha: 0.12 + Math.random() * 0.3,
      hue: Math.random() < 0.5 ? '217,112,47' : '232,194,122'
    };
  }
  function init(){
    resize();
    particles = Array.from({ length: 46 }, makeParticle);
  }
  function frame(){
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => {
      p.y -= p.speed;
      p.x += p.drift;
      if (p.y < -10){ Object.assign(p, makeParticle(), { y: h + 10 }); }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.hue},${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(frame);
  }
  init();
  window.addEventListener('resize', () => { resize(); });
  requestAnimationFrame(frame);
}

/* ---------------- checkout ---------------- */
function syncCheckoutSummary(subtotal, discount, total){
  document.getElementById('summarySubtotal').textContent = `Rs ${subtotal.toLocaleString()}`;
  document.getElementById('summaryDiscount').textContent = `− Rs ${discount.toLocaleString()}`;
  document.getElementById('summaryTotal').textContent = `Rs ${total.toLocaleString()}`;
  document.getElementById('summaryDiscountRow').classList.toggle('d-none', state.appliedDiscount === 0);
}

function applyDiscount(){
  const input = document.getElementById('discountCode');
  const code = input.value.trim().toUpperCase();
  const msg = document.getElementById('discountMsg');
  if (!code){ return; }
  if (DISCOUNTS[code]){
    state.appliedDiscount = DISCOUNTS[code];
    state.appliedCode = code;
    msg.textContent = `Code applied — ${DISCOUNTS[code] * 100}% off`;
    msg.style.color = 'var(--gold)';
    showToast(`Promo ${code} applied`);
  } else {
    state.appliedDiscount = 0;
    state.appliedCode = '';
    msg.textContent = 'Invalid code';
    msg.style.color = 'var(--flame)';
  }
  renderCart();
}

function placeOrder(){
  const orderCode = 'ED-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  document.getElementById('checkoutFormWrap').classList.add('d-none');
  document.getElementById('checkoutSuccess').classList.remove('d-none');
  document.getElementById('orderCode').textContent = orderCode;

  saveCart([]);
  state.appliedDiscount = 0; state.appliedCode = '';
  renderCart();
  renderProducts();
}

function resetCheckoutModal(){
  document.getElementById('checkoutFormWrap').classList.remove('d-none');
  document.getElementById('checkoutSuccess').classList.add('d-none');
  const form = document.getElementById('checkoutForm');
  form.reset();
  form.classList.remove('was-validated');
  document.getElementById('discountCode').value = '';
  document.getElementById('discountMsg').textContent = '';
}

/* ---------------- init ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  // category chips
  const categories = ['all', ...new Set(PRODUCTS.map(p => p.category))];
  const chipRow = document.getElementById('categoryChips');
  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className = 'chip' + (cat === 'all' ? ' active' : '');
    btn.textContent = cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1);
    btn.dataset.chip = cat;
    chipRow.appendChild(btn);
  });

  const maxPriceInData = Math.max(...PRODUCTS.map(p => p.price));
  const priceSlider = document.getElementById('priceFilter');
  priceSlider.min = 500;
  priceSlider.max = maxPriceInData + 500;          // give a little headroom
  priceSlider.value = maxPriceInData + 500;
  state.maxPrice = maxPriceInData + 500;
  document.getElementById('priceValue').textContent = (maxPriceInData + 500).toLocaleString();

  renderProducts();
  renderCart();
  startCountdown();
  startEmberParticles();
  document.getElementById('wishCountPill').textContent = getWishlist().length;

  // page loader
  setTimeout(() => document.getElementById('pageLoader').classList.add('hidden'), 400);

  // navbar scroll state
  window.addEventListener('scroll', () => {
    document.querySelector('.ed-nav').classList.toggle('scrolled', window.scrollY > 30);
  });

  // search
  document.getElementById('search').addEventListener('input', (e) => {
    state.search = e.target.value.toLowerCase();
    renderProducts();
  });

  // sort
  document.getElementById('sortSelect').addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProducts();
  });

  // price
  priceSlider.addEventListener('input', (e) => {
    state.maxPrice = Number(e.target.value);
    document.getElementById('priceValue').textContent = state.maxPrice.toLocaleString();
    renderProducts();
  });

  // category chips
  chipRow.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    chipRow.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    state.category = chip.dataset.chip;
    renderProducts();
  });

  // grid interactions (delegated)
  document.getElementById('productGrid').addEventListener('click', (e) => {
    const wishBtn = e.target.closest('[data-wish]');
    if (wishBtn){ e.stopPropagation(); toggleWishlist(Number(wishBtn.dataset.wish), wishBtn); return; }

    const addBtn = e.target.closest('[data-add]');
    if (addBtn){
      e.stopPropagation();
      addToCart(Number(addBtn.dataset.add));
      addBtn.classList.add('added');
      const original = addBtn.textContent;
      addBtn.textContent = 'Added ✓';
      setTimeout(() => { addBtn.classList.remove('added'); addBtn.textContent = original; }, 1100);
      return;
    }

    const card = e.target.closest('.p-card');
    if (card) openProductModal(Number(card.dataset.id));
  });

  // product modal qty stepper + add
  document.getElementById('detailQtyMinus').addEventListener('click', () => {
    const el = document.getElementById('detailQty');
    el.textContent = Math.max(1, Number(el.textContent) - 1);
  });
  document.getElementById('detailQtyPlus').addEventListener('click', () => {
    const el = document.getElementById('detailQty');
    const p = PRODUCTS.find(pr => pr.id === activeProductId);
    const max = remainingStock(p);
    el.textContent = Math.min(max || 1, Number(el.textContent) + 1);
  });
  document.getElementById('detailAddBtn').addEventListener('click', () => {
    const qty = Number(document.getElementById('detailQty').textContent);
    addToCart(activeProductId, qty);
    bootstrap.Modal.getInstance(document.getElementById('productModal'))?.hide();
  });
  document.getElementById('detailWishBtn').addEventListener('click', function(){
    toggleWishlist(activeProductId, this);
  });

  // cart offcanvas interactions
  document.getElementById('cartItems').addEventListener('click', (e) => {
    const minus = e.target.closest('[data-qty-minus]');
    const plus = e.target.closest('[data-qty-plus]');
    const rm = e.target.closest('[data-remove]');
    if (minus) changeQty(Number(minus.dataset.qtyMinus), -1);
    if (plus) changeQty(Number(plus.dataset.qtyPlus), 1);
    if (rm) removeFromCart(Number(rm.dataset.remove));
  });

  document.getElementById('applyDiscountBtn').addEventListener('click', applyDiscount);
  document.getElementById('discountCode').addEventListener('keydown', (e) => { if (e.key === 'Enter'){ e.preventDefault(); applyDiscount(); } });

  // checkout modal open -> sync summary, reset on close
  document.getElementById('checkoutModal').addEventListener('show.bs.modal', () => {
    renderCart();
  });
  document.getElementById('checkoutModal').addEventListener('hidden.bs.modal', resetCheckoutModal);

  // checkout form submit
  document.getElementById('checkoutForm').addEventListener('submit', function(e){
    e.preventDefault();
    e.stopPropagation();
    if (!this.checkValidity()){
      this.classList.add('was-validated');
      return;
    }
    placeOrder();
  });

  function showWishlistView(){
    document.getElementById('productGrid').scrollIntoView({ behavior: 'smooth', block: 'start' });
    const wish = getWishlist();
    if (!wish.length){ showToast('Your wishlist is empty', 'error'); return; }

    // temporarily filter to wishlist items only
    const grid = document.getElementById('productGrid');
    document.getElementById('emptyState').classList.add('d-none');
    const list = PRODUCTS.filter(p => wish.includes(p.id));
    grid.innerHTML = '';
    list.forEach((p) => {
      const col = document.createElement('div');
      col.className = 'col-6 col-md-4 col-lg-3 mb-4';
      const rarity = getRarity(p.price);
      const remaining = remainingStock(p);
      col.innerHTML = `
        <div class="p-card reveal in-view" data-id="${p.id}">
          <div class="p-art">
            <span class="rarity-pill rarity-${rarity.key}" style="color:${rarity.color}">${rarity.label}</span>
            <button class="wish-btn active" data-wish="${p.id}"><svg viewBox="0 0 24 24" stroke-width="2"><path d="M12 21s-7-4.7-9.5-9C.8 8.2 2 4.7 5.3 4c2-.4 3.9.5 5 2 1.1-1.5 3-2.4 5-2 3.3.7 4.5 4.2 2.8 8-2.5 4.3-9.6 9-9.6 9Z"/></svg></button>
            ${generateBadge(p)}
          </div>
          <div class="p-body">
            <span class="p-cat">${p.category}</span>
            <span class="p-name">${p.name}</span>
            <span class="p-tagline">${p.tagline}</span>
            <div class="p-price-row"><span class="p-price">Rs ${p.price.toLocaleString()}</span></div>
            <button class="btn-add" data-add="${p.id}" ${remaining <= 0 ? 'disabled' : ''}>${remaining <= 0 ? 'Sold Out' : 'Add to Cart'}</button>
          </div>
        </div>`;
      grid.appendChild(col);
    });
    document.getElementById('resultsCount').textContent = `${list.length} wishlisted item${list.length === 1 ? '' : 's'}`;
    document.getElementById('backToCatalogBtn').classList.remove('d-none');
    showToast('Showing your wishlist');
  }

  document.getElementById('wishlistNavBtn').addEventListener('click', (e) => { e.preventDefault(); showWishlistView(); });
  document.getElementById('wishlistIconBtn').addEventListener('click', showWishlistView);
  document.getElementById('backToCatalogBtn').addEventListener('click', () => renderProducts());
});
