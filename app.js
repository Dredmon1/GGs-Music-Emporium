/* ═══════════════════════════════════════════════════════════════
   GG's Music Emporium — App JavaScript
   Features: 16-product catalog, localStorage + API cart,
   user auth, checkout, search, carousel, ticker
   ═══════════════════════════════════════════════════════════════ */

const API = '';  // same origin

/* ── Product Data (16 products) ──────────────────────────────── */
const products = [
    { id:1, name:"Fender Player Stratocaster", brand:"Fender", category:"Guitars", price:849, originalPrice:null, rating:4.8, reviews:342, badge:"new", img:"images/product_strat_1773348651512.png", desc:"The Player Stratocaster delivers authentic Fender tone with modern features. Three Player Series single-coil pickups, a Modern C-shaped neck profile, and 22 medium jumbo frets make this guitar versatile for any genre." },
    { id:2, name:"Gibson Les Paul Standard '60s", brand:"Gibson", category:"Guitars", price:2499, originalPrice:null, rating:4.9, reviews:189, badge:"pick", img:"images/product_les_paul_1773348666156.png", desc:"The Les Paul Standard '60s delivers the iconic Les Paul experience with a slim taper neck, Burstbucker 61 pickups, and handcrafted quality. A guitar built for the ages." },
    { id:3, name:"Taylor 214ce Acoustic-Electric", brand:"Taylor", category:"Guitars", price:1199, originalPrice:1399, rating:4.7, reviews:256, badge:"sale", img:"images/product_acoustic_1773348679643.png", desc:"Taylor's 214ce combines Sitka spruce top with layered rosewood back and sides. Grand Auditorium body, built-in ES2 electronics." },
    { id:4, name:"Pearl Export EXX 5-Piece Kit", brand:"Pearl", category:"Drums", price:799, originalPrice:999, rating:4.6, reviews:178, badge:"sale", img:"images/product_drumkit_1773348693658.png", desc:"Pearl's best-selling drum kit with poplar shells, 830 Series hardware, and a complete stage-ready configuration." },
    { id:5, name:"Roland RD-88 Stage Piano", brand:"Roland", category:"Keyboards", price:1299, originalPrice:null, rating:4.8, reviews:94, badge:"new", img:"images/product_keyboard_1773348710535.png", desc:"Roland's flagship stage piano with SuperNATURAL sounds, PHA-4 Standard 88 weighted keys, and Bluetooth." },
    { id:6, name:"Audio-Technica AT2020 Condenser", brand:"Audio-Technica", category:"Pro Audio", price:99, originalPrice:null, rating:4.7, reviews:1203, badge:"hot", img:"images/product_mic_1773348728266.png", desc:"Industry standard studio condenser. Custom low-mass diaphragm for extended frequency response." },
    { id:7, name:"Audio-Technica ATH-M50x", brand:"Audio-Technica", category:"Pro Audio", price:149, originalPrice:null, rating:4.8, reviews:2847, badge:null, img:"images/product_headphones_1773348741649.png", desc:"Critically acclaimed studio monitors with 45mm drivers, exceptional clarity, and rich bass." },
    { id:8, name:"Fender Player Jazz Bass", brand:"Fender", category:"Bass", price:849, originalPrice:999, rating:4.7, reviews:167, badge:"sale", img:"images/product_bass_1773348760225.png", desc:"Iconic jazz bass tone with two Alnico 5 single-coil pickups, slim Modern C neck, 9.5-inch radius fingerboard." },
    { id:9, name:"Fender Blues Junior IV Amp", brand:"Fender", category:"Guitars", price:699, originalPrice:null, rating:4.7, reviews:523, badge:"hot", img:"images/product_amp_1773350039603.png", desc:"15-watt all-tube combo amp with Celestion A-Type speaker. The go-to gigging amp for blues, rock, and country." },
    { id:10, name:"Boss DS-1 Distortion Pedal", brand:"Boss", category:"Accessories", price:59, originalPrice:null, rating:4.5, reviews:4210, badge:null, img:"images/product_pedal_1773350054330.png", desc:"The world's most popular distortion pedal. Hard-edged distortion with Level, Tone, and Dist controls." },
    { id:11, name:"Pioneer DDJ-400 DJ Controller", brand:"Pioneer DJ", category:"DJ Equipment", price:249, originalPrice:299, rating:4.6, reviews:891, badge:"sale", img:"images/product_dj_controller_1773350071616.png", desc:"2-channel performance with jog wheels, performance pads, and rekordbox integration." },
    { id:12, name:"Focusrite Scarlett 2i2 Interface", brand:"Focusrite", category:"Pro Audio", price:169, originalPrice:null, rating:4.8, reviews:3102, badge:"new", img:"images/product_audio_interface_1773350084643.png", desc:"3rd gen USB-C audio interface with two Scarlett mic preamps, Air mode, and ultra-low latency." },
    { id:13, name:"Yamaha FG800 Acoustic Guitar", brand:"Yamaha", category:"Guitars", price:219, originalPrice:null, rating:4.6, reviews:1847, badge:null, img:"images/product_acoustic_1773348679643.png", desc:"Solid Sitka spruce top with nato/okume back and sides. Scalloped bracing for a warm, vibrant sound." },
    { id:14, name:"Korg Minilogue XD Synth", brand:"Korg", category:"Keyboards", price:649, originalPrice:749, rating:4.7, reviews:312, badge:"sale", img:"images/product_keyboard_1773348710535.png", desc:"4-voice analog polyphonic synthesizer with multi-engine digital oscillator, 16-step sequencer, and effects." },
    { id:15, name:"Shure SM58 Dynamic Mic", brand:"Shure", category:"Pro Audio", price:99, originalPrice:null, rating:4.9, reviews:8421, badge:"hot", img:"images/product_mic_1773348728266.png", desc:"The legendary SM58 — the industry standard for live vocal performance." },
    { id:16, name:"Roland TD-17KVX E-Drum Kit", brand:"Roland", category:"Drums", price:1599, originalPrice:1799, rating:4.8, reviews:234, badge:"sale", img:"images/product_drumkit_1773348693658.png", desc:"Premium electronic drum kit with mesh-head pads, Prismatic Sound Modeling, Bluetooth, and coaching." },
    { id:17, name:"Chauvet DJ SlimPAR Pro LED", brand:"Chauvet DJ", category:"Lighting", price:199, originalPrice:249, rating:4.6, reviews:412, badge:"sale", img:"images/product_stage_lights.png", desc:"High-output RGBA LED par can with built-in power linking, DMX control, and flicker-free operation. Slim design mounts anywhere." },
    { id:18, name:"ADJ Inno Pocket Spot Moving Head", brand:"ADJ", category:"Lighting", price:349, originalPrice:null, rating:4.7, reviews:187, badge:"new", img:"images/product_moving_head.png", desc:"Compact yet powerful moving head fixture with 12W LED, 7 colors, 7 gobos, DMX control, and sound-activated mode." },
];

const categories = [
    { name:"Guitars & Amps", icon:"🎸", img:"images/product_strat_1773348651512.png" },
    { name:"Bass Guitars", icon:"🎸", img:"images/product_bass_1773348760225.png" },
    { name:"Drums & Percussion", icon:"🥁", img:"images/product_drumkit_1773348693658.png" },
    { name:"Keyboards & Pianos", icon:"🎹", img:"images/product_keyboard_1773348710535.png" },
    { name:"Pro Audio & Recording", icon:"🎤", img:"images/product_mic_1773348728266.png" },
    { name:"Headphones & Monitors", icon:"🎧", img:"images/product_headphones_1773348741649.png" },
    { name:"DJ Equipment", icon:"💿", img:"images/product_dj_controller_1773350071616.png" },
    { name:"Lighting", icon:"💡", img:"images/product_stage_lights.png" },
    { name:"Accessories", icon:"🎒", img:"images/product_pedal_1773350054330.png" },
];

const tickerData = [
    { name:"Fender Stratocaster", price:"$849", loc:"Los Angeles, CA", img:"images/product_strat_1773348651512.png" },
    { name:"Pearl Drum Kit", price:"$799", loc:"San Diego, CA", img:"images/product_drumkit_1773348693658.png" },
    { name:"AT2020 Microphone", price:"$99", loc:"Austin, TX", img:"images/product_mic_1773348728266.png" },
    { name:"Roland RD-88", price:"$1,299", loc:"Nashville, TN", img:"images/product_keyboard_1773348710535.png" },
    { name:"Gibson Les Paul", price:"$2,499", loc:"New York, NY", img:"images/product_les_paul_1773348666156.png" },
    { name:"Jazz Bass", price:"$849", loc:"Chicago, IL", img:"images/product_bass_1773348760225.png" },
    { name:"Blues Junior IV", price:"$699", loc:"Denver, CO", img:"images/product_amp_1773350039603.png" },
    { name:"Pioneer DDJ-400", price:"$249", loc:"Miami, FL", img:"images/product_dj_controller_1773350071616.png" },
    { name:"Scarlett 2i2", price:"$169", loc:"Portland, OR", img:"images/product_audio_interface_1773350084643.png" },
    { name:"Taylor 214ce", price:"$1,199", loc:"Seattle, WA", img:"images/product_acoustic_1773348679643.png" },
];

/* ── State ──────────────────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem('gg-cart') || '[]');
let currentSlide = 0;
let authToken = localStorage.getItem('gg-token') || null;
let currentUser = JSON.parse(localStorage.getItem('gg-user') || 'null');
let authMode = 'login'; // 'login' or 'register'

/* ── Helpers ────────────────────────────────────────────────── */
function saveCart() { localStorage.setItem('gg-cart', JSON.stringify(cart)); }
function apiHeaders() { const h = {'Content-Type':'application/json'}; if (authToken) h['Authorization'] = 'Bearer ' + authToken; return h; }

/* ── Loading Screen ─────────────────────────────────────────── */
window.addEventListener('load', () => {
    setTimeout(() => { document.getElementById('loading-screen').classList.add('hidden'); }, 2200);
    renderCart();
    updateAccountUI();
    // Set Staff Pick date to today
    const pickDateEl = document.getElementById('staffPickDate');
    if (pickDateEl) pickDateEl.textContent = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
});

/* ── Promo Bar Rotation ─────────────────────────────────────── */
let promoIndex = 0;
setInterval(() => {
    document.getElementById('promo' + promoIndex).classList.add('hidden');
    promoIndex = (promoIndex + 1) % 3;
    document.getElementById('promo' + promoIndex).classList.remove('hidden');
}, 4000);

/* ── Hero Carousel ──────────────────────────────────────────── */
function goToSlide(n) {
    document.querySelectorAll('.hero-slide').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.hero-dot').forEach(d => d.classList.remove('active'));
    currentSlide = n;
    document.getElementById('slide' + n).classList.add('active');
    document.querySelectorAll('.hero-dot')[n].classList.add('active');
}
setInterval(() => { goToSlide((currentSlide + 1) % 3); }, 6000);

/* ── Render Products ────────────────────────────────────────── */
function getCartQty(productId) {
    const item = cart.find(i => i.productId === productId);
    return item ? item.qty : 0;
}

function renderProductCard(p) {
    const stars = '★'.repeat(Math.floor(p.rating)) + (p.rating % 1 >= 0.5 ? '½' : '');
    const badgeHtml = p.badge ? `<span class="card-badge ${p.badge}">${{new:'New!',sale:'Sale',pick:'Staff Pick',hot:'🔥 Hot'}[p.badge]}</span>` : '';
    const origPrice = p.originalPrice ? `<span class="original">$${p.originalPrice.toLocaleString()}</span><span class="discount">-${Math.round((1 - p.price/p.originalPrice)*100)}%</span>` : '';
    const inCart = getCartQty(p.id);
    const cartControls = inCart > 0
        ? `<div class="card-qty-controls" onclick="event.stopPropagation()">
               <button class="qty-btn" onclick="cardChangeQty(${p.id},-1)">−</button>
               <span class="qty-num">${inCart}</span>
               <button class="qty-btn" onclick="cardChangeQty(${p.id},1)">+</button>
           </div>`
        : `<button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart('${p.name.replace(/'/g,"\\'")}', ${p.price}, '${p.img}', ${p.id})">
               Add to Cart
           </button>`;
    return `<div class="product-card" onclick="openModal(${p.id})">
        ${badgeHtml}
        <div class="card-img"><img src="${p.img}" alt="${p.name}" loading="lazy" onerror="this.onerror=null;this.src='images/gg_logo.png';this.style.objectFit='contain';this.style.padding='24px';"><img src="images/gg_logo.png" alt="GG's" class="card-store-badge"></div>
        <div class="card-body">
            <div class="card-title">${p.name}</div>
            <div class="card-brand">${p.brand} • ${p.category}</div>
            <div class="card-rating"><span class="stars">${stars}</span><span class="count">(${p.reviews})</span></div>
            <div class="card-price"><span class="current">$${p.price.toLocaleString()}</span>${origPrice}</div>
            ${cartControls}
        </div>
    </div>`;
}

function cardChangeQty(productId, delta) {
    const idx = cart.findIndex(i => i.productId === productId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) { cart.splice(idx, 1); }
    saveCart();
    renderCart();
    renderAllProducts();
    if (authToken && productId) {
        if (cart.find(i => i.productId === productId)) {
            fetch(API + '/api/cart/' + productId, { method:'PUT', headers:apiHeaders(), body:JSON.stringify({qty:cart.find(i=>i.productId===productId).qty}) }).catch(()=>{});
        } else {
            fetch(API + '/api/cart/' + productId, { method:'DELETE', headers:apiHeaders() }).catch(()=>{});
        }
    }
}

let activeFilter = null;

function renderAllProducts(category) {
    activeFilter = category || null;
    const grid = document.getElementById('productGrid');
    const filtered = category ? products.filter(p => p.category === category) : products;
    grid.innerHTML = filtered.map(renderProductCard).join('');
    document.getElementById('dealsGrid').innerHTML = products.filter(p => p.originalPrice || p.badge === 'hot').map(renderProductCard).join('');

    // Update section title to show active filter
    const titleEl = document.querySelector('#featured .section-title');
    const linkEl = document.querySelector('#featured .section-link');
    if (category) {
        titleEl.innerHTML = `<span class="accent">${category}</span>`;
        linkEl.innerHTML = '✕ Show All Products';
        linkEl.onclick = function(e) { e.preventDefault(); filterByCategory(null); };
    } else {
        titleEl.innerHTML = 'Featured <span class="accent">Products</span>';
        linkEl.innerHTML = 'View All <i class="ph-bold ph-arrow-right"></i>';
        linkEl.onclick = null;
    }
}
renderAllProducts();

function filterByCategory(category) {
    renderAllProducts(category);
    // Update active state on category bar
    document.querySelectorAll('.cat-link').forEach(l => l.classList.remove('active'));
    if (category) {
        document.querySelectorAll('.cat-link').forEach(l => {
            if (l.dataset.category === category) l.classList.add('active');
        });
    }
    // Scroll to products
    document.querySelector('#featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Clear search
    document.getElementById('searchInput').value = '';
}

/* ── Render Category Tiles ──────────────────────────────────── */
const catToFilter = {
    'Guitars & Amps': 'Guitars',
    'Bass Guitars': 'Bass',
    'Drums & Percussion': 'Drums',
    'Keyboards & Pianos': 'Keyboards',
    'Pro Audio & Recording': 'Pro Audio',
    'Headphones & Monitors': 'Pro Audio',
    'DJ Equipment': 'DJ Equipment',
    'Accessories': 'Accessories',
};
document.getElementById('categoryGrid').innerHTML = categories.map(c => `
    <a class="category-tile" href="#featured" onclick="event.preventDefault(); filterByCategory('${catToFilter[c.name] || c.name}')">
        <div class="tile-img"><img src="${c.img}" alt="${c.name}" loading="lazy"></div>
        <div class="tile-label">${c.icon} ${c.name}</div>
    </a>
`).join('');

/* ── Ticker ──────────────────────────────────────────────────── */
const tickerHTML = tickerData.concat(tickerData).map(t =>
    `<div class="ticker-item"><img src="${t.img}" alt="${t.name}"> ${t.name} — <strong>${t.price}</strong> <span style="color:var(--text-muted)">from ${t.loc}</span></div>`
).join('');
document.getElementById('tickerTrack').innerHTML = tickerHTML;

/* ── Countdown Timer ────────────────────────────────────────── */
function updateCountdown() {
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    const diff = end - now;
    if (diff <= 0) return;
    document.getElementById('cdDays').textContent = String(Math.floor(diff / 86400000)).padStart(2,'0');
    document.getElementById('cdHours').textContent = String(Math.floor((diff % 86400000) / 3600000)).padStart(2,'0');
    document.getElementById('cdMins').textContent = String(Math.floor((diff % 3600000) / 60000)).padStart(2,'0');
    document.getElementById('cdSecs').textContent = String(Math.floor((diff % 60000) / 1000)).padStart(2,'0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

/* ═══════════════════════════════════════════════════════════════
   CART — localStorage + optional server sync
   ═══════════════════════════════════════════════════════════════ */
function toggleCart() {
    document.getElementById('cartOverlay').classList.toggle('open');
    document.getElementById('cartDrawer').classList.toggle('open');
}

function addToCart(name, price, img, productId) {
    const existing = cart.find(i => i.name === name);
    if (existing) { existing.qty++; } else { cart.push({ name, price, img, qty: 1, productId: productId || null }); }
    saveCart();
    renderCart();
    renderAllProducts();
    if (authToken && productId) {
        fetch(API + '/api/cart', { method:'POST', headers:apiHeaders(), body:JSON.stringify({productId, qty:1}) }).catch(()=>{});
    }
    document.getElementById('cartOverlay').classList.add('open');
    document.getElementById('cartDrawer').classList.add('open');
}

function removeFromCart(idx) {
    const item = cart[idx];
    cart.splice(idx, 1);
    saveCart();
    renderCart();
    renderAllProducts();
    if (authToken && item.productId) {
        fetch(API + '/api/cart/' + item.productId, { method:'DELETE', headers:apiHeaders() }).catch(()=>{});
    }
}

function changeQty(idx, delta) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) { removeFromCart(idx); return; }
    saveCart();
    renderCart();
    renderAllProducts();
    const item = cart[idx];
    if (authToken && item.productId) {
        fetch(API + '/api/cart/' + item.productId, { method:'PUT', headers:apiHeaders(), body:JSON.stringify({qty:item.qty}) }).catch(()=>{});
    }
}

function renderCart() {
    const el = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    const countEl = document.getElementById('cartCount');
    const totalQty = cart.reduce((s, i) => s + i.qty, 0);
    const totalPrice = cart.reduce((s, i) => s + i.price * i.qty, 0);
    countEl.textContent = totalQty;
    totalEl.textContent = '$' + totalPrice.toLocaleString(undefined, {minimumFractionDigits:2});
    if (cart.length === 0) {
        el.innerHTML = '<div class="cart-empty"><span class="empty-icon">🛒</span>Your cart is empty<br><small style="color:var(--text-muted)">Add some gear to get started!</small></div>';
        return;
    }
    el.innerHTML = cart.map((item, i) => `
        <div class="cart-item">
            <img src="${item.img}" alt="${item.name}">
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">$${item.price.toLocaleString()}</div>
                <div class="cart-item-qty">
                    <button onclick="changeQty(${i},-1)">−</button>
                    <span>${item.qty}</span>
                    <button onclick="changeQty(${i},1)">+</button>
                </div>
                <button class="cart-item-remove" onclick="removeFromCart(${i})">✕ Remove</button>
            </div>
        </div>
    `).join('');
}

/* ═══════════════════════════════════════════════════════════════
   AUTH — Login / Register via API
   ═══════════════════════════════════════════════════════════════ */
function updateAccountUI() {
    const label = document.getElementById('accountLabel');
    if (currentUser) {
        label.textContent = currentUser.firstName;
    } else {
        label.textContent = 'Sign In';
    }
}

function showAuthModal() {
    if (currentUser) {
        // Show account menu with options
        let menuText = `👤 ${currentUser.firstName} ${currentUser.lastName}\n📧 ${currentUser.email}\n\nType a number:\n1 — View My Orders\n2 — Sign Out`;
        if (currentUser.role === 'admin') menuText += '\n3 — Staff Portal (Admin)';
        menuText += '\n0 — Cancel';
        const choice = prompt(menuText);
        if (choice === '1') { showOrders(); }
        else if (choice === '2') { signOut(); }
        else if (choice === '3' && currentUser.role === 'admin') { window.location.href = 'admin.html'; }
        return;
    }
    authMode = 'login';
    document.getElementById('authTitle').textContent = 'Sign In';
    document.getElementById('authSubtitle').textContent = 'Access your cart, orders, and account';
    document.getElementById('authSubmitBtn').textContent = 'Sign In';
    document.getElementById('authNameFields').style.display = 'none';
    document.getElementById('authToggleLink').textContent = 'Create one';
    document.getElementById('authError').style.display = 'none';
    document.getElementById('authOverlay').classList.add('open');
}

function closeAuthModal(e) {
    if (e && e.target !== document.getElementById('authOverlay')) return;
    document.getElementById('authOverlay').classList.remove('open');
}

function toggleAuthMode() {
    authMode = authMode === 'login' ? 'register' : 'login';
    if (authMode === 'register') {
        document.getElementById('authTitle').textContent = 'Create Account';
        document.getElementById('authSubtitle').textContent = 'Join GG\'s to save your cart and track orders';
        document.getElementById('authSubmitBtn').textContent = 'Create Account';
        document.getElementById('authNameFields').style.display = 'flex';
        document.getElementById('authToggleLink').textContent = 'Sign in instead';
    } else {
        document.getElementById('authTitle').textContent = 'Sign In';
        document.getElementById('authSubtitle').textContent = 'Access your cart, orders, and account';
        document.getElementById('authSubmitBtn').textContent = 'Sign In';
        document.getElementById('authNameFields').style.display = 'none';
        document.getElementById('authToggleLink').textContent = 'Create one';
    }
    document.getElementById('authError').style.display = 'none';
}

async function handleAuth() {
    const email = document.getElementById('authEmail').value;
    const password = document.getElementById('authPassword').value;
    const errEl = document.getElementById('authError');
    errEl.style.display = 'none';

    try {
        let url = API + (authMode === 'login' ? '/api/login' : '/api/register');
        let body = { email, password };
        if (authMode === 'register') {
            body.firstName = document.getElementById('authFirstName').value;
            body.lastName = document.getElementById('authLastName').value;
            if (!body.firstName || !body.lastName) { errEl.textContent = 'Please fill in your name.'; errEl.style.display = 'block'; return; }
        }
        const res = await fetch(url, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error || 'Something went wrong'; errEl.style.display = 'block'; return; }

        authToken = data.token;
        currentUser = data.user;
        localStorage.setItem('gg-token', authToken);
        localStorage.setItem('gg-user', JSON.stringify(currentUser));
        updateAccountUI();
        document.getElementById('authOverlay').classList.remove('open');

        // Sync local cart to server
        for (const item of cart) {
            if (item.productId) {
                await fetch(API + '/api/cart', { method:'POST', headers:apiHeaders(), body:JSON.stringify({productId:item.productId, qty:item.qty}) }).catch(()=>{});
            }
        }
    } catch(e) {
        errEl.textContent = 'Cannot connect to server. Cart still saved locally.';
        errEl.style.display = 'block';
    }
}

function signOut() {
    authToken = null;
    currentUser = null;
    localStorage.removeItem('gg-token');
    localStorage.removeItem('gg-user');
    updateAccountUI();
}

/* ═══════════════════════════════════════════════════════════════
   CHECKOUT
   ═══════════════════════════════════════════════════════════════ */
function openCheckout() {
    if (cart.length === 0) { alert('Your cart is empty!'); return; }
    toggleCart(); // close cart drawer
    // Build order summary
    const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
    let html = '<div style="font-size:0.85rem;color:var(--text-secondary)">';
    cart.forEach(item => {
        html += `<div style="display:flex;justify-content:space-between;padding:4px 0"><span>${item.name} × ${item.qty}</span><span>$${(item.price*item.qty).toLocaleString()}</span></div>`;
    });
    html += `<div style="display:flex;justify-content:space-between;padding:8px 0 0;border-top:1px solid var(--border-color);font-weight:700;color:var(--text-primary);font-size:1rem;margin-top:8px"><span>Total</span><span>$${total.toLocaleString(undefined,{minimumFractionDigits:2})}</span></div></div>`;
    document.getElementById('orderSummary').innerHTML = html;
    document.getElementById('checkoutError').style.display = 'none';
    document.getElementById('sq-card-errors').style.display = 'none';
    document.getElementById('checkoutOverlay').classList.add('open');
    // Initialize Square card form
    setTimeout(() => initSquareCard(), 300);
}

function closeCheckout(e) {
    if (e && e.target !== document.getElementById('checkoutOverlay')) return;
    document.getElementById('checkoutOverlay').classList.remove('open');
}

async function placeOrder() {
    const errEl = document.getElementById('checkoutError');
    const cardErrEl = document.getElementById('sq-card-errors');
    const btn = document.getElementById('sq-pay-btn');
    const shipData = {
        firstName: document.getElementById('shipFirst').value,
        lastName: document.getElementById('shipLast').value,
        address: document.getElementById('shipAddress').value,
        city: document.getElementById('shipCity').value,
        state: document.getElementById('shipState').value,
        zip: document.getElementById('shipZip').value,
        phone: document.getElementById('shipPhone').value
    };

    const orderItems = [...cart];
    const total = cart.reduce((s,i) => s + i.price * i.qty, 0);
    let orderId = '';

    // Tokenize card via Square
    btn.disabled = true;
    btn.textContent = 'Processing…';
    errEl.style.display = 'none';
    cardErrEl.style.display = 'none';

    let paymentToken = null;
    try {
        paymentToken = await tokenizeSquareCard();
    } catch(e) {
        cardErrEl.textContent = e.message || 'Card validation failed';
        cardErrEl.style.display = 'block';
        btn.disabled = false;
        btn.textContent = '🔒 Place Order';
        return;
    }

    // Send payment to backend
    try {
        const payRes = await fetch(API + '/api/v1/payment', {
            method: 'POST',
            headers: apiHeaders(),
            body: JSON.stringify({
                source_id: paymentToken,
                amount: Math.round(total * 100),
                currency: 'USD',
                buyer_email: currentUser?.email || shipData.firstName + '@guest.gg',
                buyer_name: shipData.firstName + ' ' + shipData.lastName,
                items: orderItems.map(i => i.name + ' × ' + i.qty)
            })
        });
        const payData = await payRes.json();
        if (payRes.ok) {
            orderId = payData.order_id;
        }
    } catch(e) { /* fall through */ }

    // Also place server order if logged in
    if (authToken) {
        try {
            const res = await fetch(API + '/api/checkout', { method:'POST', headers:apiHeaders(), body:JSON.stringify(shipData) });
            const data = await res.json();
            if (res.ok && !orderId) {
                orderId = data.order.id;
            }
        } catch(e) { /* fall through */ }
    }

    if (!orderId) {
        orderId = 'GG-' + Math.random().toString(36).substring(2,10).toUpperCase();
    }

    // Clear cart
    cart = [];
    saveCart();
    renderCart();
    renderAllProducts();
    document.getElementById('checkoutOverlay').classList.remove('open');
    btn.disabled = false;
    btn.textContent = '🔒 Place Order';

    // Show order confirmation modal
    showConfirmation(orderId, total, orderItems, shipData);
}

/* ═══════════════════════════════════════════════════════════════
   ORDER CONFIRMATION
   ═══════════════════════════════════════════════════════════════ */
function showConfirmation(orderId, total, items, ship) {
    document.getElementById('confirmOrderId').textContent = orderId;
    document.getElementById('confirmTotal').textContent = '$' + total.toLocaleString(undefined, {minimumFractionDigits:2});

    let itemsHtml = '';
    items.forEach(item => {
        itemsHtml += `<div style="display:flex;align-items:center;gap:10px;padding:6px 0">
            <img src="${item.img}" alt="${item.name}" style="width:40px;height:40px;object-fit:cover;border-radius:4px">
            <div style="flex:1">
                <div style="font-size:0.85rem">${item.name}</div>
                <div style="font-size:0.75rem;color:var(--text-muted)">Qty: ${item.qty}</div>
            </div>
            <div style="font-weight:600;font-size:0.85rem">$${(item.price * item.qty).toLocaleString()}</div>
        </div>`;
    });
    document.getElementById('confirmItems').innerHTML = itemsHtml;

    document.getElementById('confirmShipping').innerHTML = `
        <div style="font-size:0.8rem;color:var(--text-muted)">Shipping to:</div>
        <div style="font-size:0.85rem;margin-top:4px">${ship.firstName} ${ship.lastName}</div>
        <div style="font-size:0.85rem;color:var(--text-secondary)">${ship.address}, ${ship.city}, ${ship.state} ${ship.zip}</div>
    `;

    document.getElementById('confirmOverlay').classList.add('open');
}

function closeConfirmation(e) {
    if (e && e.target !== document.getElementById('confirmOverlay')) return;
    document.getElementById('confirmOverlay').classList.remove('open');
}

/* ═══════════════════════════════════════════════════════════════
   ORDER HISTORY
   ═══════════════════════════════════════════════════════════════ */
async function showOrders() {
    const content = document.getElementById('ordersContent');
    const subtitle = document.getElementById('ordersSubtitle');

    if (!authToken) {
        content.innerHTML = '<p style="text-align:center;color:var(--text-muted)">Sign in to view your orders.</p>';
        subtitle.textContent = '';
        document.getElementById('ordersOverlay').classList.add('open');
        return;
    }

    content.innerHTML = '<p style="text-align:center;color:var(--text-muted)">Loading orders...</p>';
    document.getElementById('ordersOverlay').classList.add('open');

    try {
        const res = await fetch(API + '/api/orders', { headers:apiHeaders() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);

        subtitle.textContent = `${data.count} order${data.count !== 1 ? 's' : ''} placed`;

        if (data.orders.length === 0) {
            content.innerHTML = '<p style="text-align:center;color:var(--text-muted);padding:20px">No orders yet. Start shopping! 🎸</p>';
            return;
        }

        let html = '';
        data.orders.forEach(order => {
            const date = new Date(order.createdAt).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'});
            let itemsList = '';
            order.items.forEach(item => {
                itemsList += `<div style="display:flex;align-items:center;gap:8px;padding:4px 0">
                    <img src="${item.img}" style="width:32px;height:32px;object-fit:cover;border-radius:4px">
                    <span style="flex:1;font-size:0.8rem">${item.name} × ${item.qty}</span>
                    <span style="font-size:0.8rem;font-weight:600">$${(item.price*item.qty).toLocaleString()}</span>
                </div>`;
            });
            html += `<div style="background:var(--bg-surface);padding:16px;border-radius:var(--radius-sm);margin-bottom:12px">
                <div style="display:flex;justify-content:space-between;margin-bottom:8px">
                    <span style="font-weight:700;color:var(--accent-gold)">${order.id}</span>
                    <span style="color:#4ade80;font-size:0.8rem;font-weight:600">${order.status}</span>
                </div>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:8px">${date}</div>
                ${itemsList}
                <div style="display:flex;justify-content:space-between;padding-top:8px;border-top:1px solid var(--border-color);margin-top:8px">
                    <span style="font-size:0.85rem;color:var(--text-muted)">Total</span>
                    <span style="font-weight:800">$${order.total.toLocaleString(undefined,{minimumFractionDigits:2})}</span>
                </div>
            </div>`;
        });
        content.innerHTML = html;
    } catch(e) {
        content.innerHTML = '<p style="color:var(--accent-pink)">Could not load orders.</p>';
    }
}

function closeOrders(e) {
    if (e && e.target !== document.getElementById('ordersOverlay')) return;
    document.getElementById('ordersOverlay').classList.remove('open');
}

/* ── Product Modal ──────────────────────────────────────────── */
function openModal(id) {
    const p = products.find(x => x.id === id);
    if (!p) return;
    document.getElementById('modalImg').src = p.img;
    document.getElementById('modalBrand').textContent = p.brand + ' • ' + p.category;
    document.getElementById('modalTitle').textContent = p.name;
    const stars = '★'.repeat(Math.floor(p.rating)) + (p.rating % 1 >= 0.5 ? '½' : '');
    document.getElementById('modalRating').innerHTML = `<span class="stars" style="color:var(--accent-gold)">${stars}</span><span style="font-size:0.8rem;color:var(--text-muted)">${p.rating} (${p.reviews} reviews)</span>`;
    let priceHTML = `<span style="font-weight:800;font-size:1.8rem">$${p.price.toLocaleString()}</span>`;
    if (p.originalPrice) priceHTML += ` <span style="text-decoration:line-through;color:var(--text-muted);font-size:1rem">$${p.originalPrice.toLocaleString()}</span>`;
    document.getElementById('modalPrice').innerHTML = priceHTML;
    document.getElementById('modalDesc').textContent = p.desc;
    document.getElementById('modalAddBtn').onclick = () => { addToCart(p.name, p.price, p.img, p.id); closeModal(); };
    document.getElementById('modalOverlay').classList.add('open');
}
function closeModal(e) {
    if (e && e.target !== document.getElementById('modalOverlay')) return;
    document.getElementById('modalOverlay').classList.remove('open');
}

/* ── Theme Toggle ───────────────────────────────────────────── */
function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('gg-theme', next);
    document.getElementById('themeBtn').innerHTML = next === 'dark' ? '<i class="ph-bold ph-moon"></i>' : '<i class="ph-bold ph-sun"></i>';
}
(function() { const s = localStorage.getItem('gg-theme'); if (s) document.documentElement.setAttribute('data-theme', s); })();

/* ── Search ─────────────────────────────────────────────────── */
document.getElementById('searchInput').addEventListener('input', function() {
    const q = this.value.toLowerCase();
    const cards = document.querySelectorAll('#productGrid .product-card');
    cards.forEach((card, i) => {
        if (i >= products.length) { card.style.display = 'none'; return; }
        const p = products[i];
        card.style.display = (!q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) ? '' : 'none';
    });
});

/* ── Scroll Animations ──────────────────────────────────────── */
const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

/* ── Smooth Scroll ──────────────────────────────────────────── */
function scrollTo(sel) { document.querySelector(sel)?.scrollIntoView({ behavior: 'smooth' }); }

/* ── Newsletter ─────────────────────────────────────────────── */
function subscribeNewsletter() {
    const email = document.getElementById('nlEmail').value;
    if (email) { alert('🎶 Welcome to the GG\'s VIP Club! Check your inbox for your 10% off code.'); document.getElementById('nlEmail').value = ''; }
}

/* ── Phone ──────────────────────────────────────────────────── */
function callStore() { alert('📞 Call us at (800) 555-MUSIC\nMon-Sat 9AM-9PM | Sun 10AM-7PM'); }

/* ── Category bar active state & filtering ─────────────────── */
document.querySelectorAll('.cat-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const cat = this.dataset.category;
        filterByCategory(cat);
    });
});

/* ═══════════════════════════════════════════════════════════════
   SQUARE WEB PAYMENTS SDK
   Same sandbox keys as SoCal-SMART project
   ═══════════════════════════════════════════════════════════════ */
let squareCard = null;
let squarePayments = null;
let squareInitialized = false;

const SQUARE_APP_ID = 'sandbox-sq0idb-01vNvGY3276PzvemlFT2kg';
const SQUARE_LOCATION_ID = 'LTE7CXF3JQWH9';

async function initSquareCard() {
    if (squareInitialized) return;
    squareInitialized = true;

    const container = document.getElementById('sq-card-container');
    if (!container) return;

    // Clear everything inside the container first
    container.innerHTML = '';

    try {
        if (typeof Square !== 'undefined') {
            if (squareCard) { try { await squareCard.destroy(); } catch(e){} squareCard = null; }
            squarePayments = Square.payments(SQUARE_APP_ID, SQUARE_LOCATION_ID);
            squareCard = await squarePayments.card();
            await squareCard.attach('#sq-card-container');
            console.log('[Square] Card form initialized');
        } else {
            // Demo mode fallback
            container.innerHTML =
                '<div style="width:100%">' +
                '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px">' +
                '<i class="ph-bold ph-credit-card" style="font-size:16px;color:var(--accent-gold)"></i>' +
                '<span style="font-size:0.82rem;font-weight:700;color:var(--text-primary)">Card Details</span>' +
                '<span style="font-size:0.6rem;background:var(--accent-gold);color:#0a0a0f;padding:2px 8px;border-radius:4px;font-weight:800;margin-left:auto">DEMO MODE</span></div>' +
                '<input id="sq-demo-card" type="text" placeholder="4111 1111 1111 1111" maxlength="19" oninput="formatCardInput(this)" style="width:100%;padding:10px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-card);color:var(--text-primary);font-size:0.85rem;font-family:monospace;outline:none;margin-bottom:8px;box-sizing:border-box">' +
                '<div style="display:flex;gap:8px">' +
                '<input id="sq-demo-exp" type="text" placeholder="MM / YY" maxlength="7" style="flex:1;padding:10px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-card);color:var(--text-primary);font-size:0.85rem;font-family:monospace;outline:none">' +
                '<input id="sq-demo-cvv" type="text" placeholder="CVV" maxlength="4" style="flex:1;padding:10px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-card);color:var(--text-primary);font-size:0.85rem;font-family:monospace;outline:none">' +
                '<input id="sq-demo-zip" type="text" placeholder="ZIP" maxlength="5" style="flex:1;padding:10px;border:1px solid var(--border-color);border-radius:var(--radius-sm);background:var(--bg-card);color:var(--text-primary);font-size:0.85rem;font-family:monospace;outline:none">' +
                '</div></div>';
        }
    } catch (err) {
        console.log('[Square] Init error:', err);
        squareInitialized = false; // Allow retry on error
    }
}

function formatCardInput(el) {
    const val = el.value.replace(/\D/g, '');
    const formatted = val.match(/.{1,4}/g);
    el.value = formatted ? formatted.join(' ') : '';
}

async function tokenizeSquareCard() {
    if (squareCard) {
        // Real Square SDK tokenization
        const result = await squareCard.tokenize();
        if (result.status === 'OK') {
            return result.token;
        } else {
            throw new Error(result.errors ? result.errors[0].message : 'Card validation failed');
        }
    } else {
        // Demo mode — validate and simulate
        const cardNum = (document.getElementById('sq-demo-card') || {}).value || '';
        const exp = (document.getElementById('sq-demo-exp') || {}).value || '';
        const cvv = (document.getElementById('sq-demo-cvv') || {}).value || '';
        if (!cardNum || cardNum.replace(/\s/g, '').length < 15 || !exp || !cvv) {
            throw new Error('Please enter valid card details (use test card: 4111 1111 1111 1111)');
        }
        return 'DEMO_TOKEN_' + Date.now();
    }
}
