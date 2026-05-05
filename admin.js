/* ═══════════════════════════════════════════════════════════════
   GG's Music Emporium — Admin Dashboard JavaScript
   ═══════════════════════════════════════════════════════════════ */

const API = '';
let adminToken = localStorage.getItem('gg-token') || null;
let adminUser = JSON.parse(localStorage.getItem('gg-user') || 'null');
let allProducts = [];
let productImages = [];
let deleteTargetId = null;

/* ── Auth ─────────────────────────────────────────────── */
function checkAuth() {
    if (adminToken && adminUser && adminUser.role === 'admin') {
        showDashboard();
    } else {
        document.getElementById('loginScreen').style.display = 'flex';
        document.getElementById('dashboard').classList.remove('active');
    }
}

async function handleLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    const btn = document.getElementById('loginBtn');
    errEl.style.display = 'none';
    btn.textContent = 'Signing in…';
    btn.disabled = true;

    try {
        const res = await fetch(API + '/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) { throw new Error(data.error || 'Login failed'); }
        if (data.user.role !== 'admin') { throw new Error('This account does not have admin access.'); }

        adminToken = data.token;
        adminUser = data.user;
        localStorage.setItem('gg-token', adminToken);
        localStorage.setItem('gg-user', JSON.stringify(adminUser));
        showDashboard();
    } catch (e) {
        errEl.textContent = e.message;
        errEl.style.display = 'block';
    }
    btn.textContent = 'Sign In';
    btn.disabled = false;
}

function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('dashboard').classList.add('active');
    document.getElementById('userBadge').textContent = '👤 ' + (adminUser.firstName || 'Staff');
    loadStats();
    loadProducts();
    loadImages();
}

function signOut() {
    adminToken = null;
    adminUser = null;
    localStorage.removeItem('gg-token');
    localStorage.removeItem('gg-user');
    location.reload();
}

function apiHeaders() {
    return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + adminToken };
}

/* ── Stats ────────────────────────────────────────────── */
async function loadStats() {
    try {
        const res = await fetch(API + '/api/admin/stats', { headers: apiHeaders() });
        if (res.status === 401 || res.status === 403) { signOut(); return; }
        const d = await res.json();
        document.getElementById('statProducts').textContent = d.totalProducts;
        document.getElementById('statOrders').textContent = d.totalOrders;
        document.getElementById('statRevenue').textContent = '$' + d.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 });
        document.getElementById('statLowStock').textContent = d.lowStockCount;
    } catch (e) { console.error('Stats error:', e); }
}

/* ── Products ─────────────────────────────────────────── */
async function loadProducts() {
    try {
        const res = await fetch(API + '/api/admin/products', { headers: apiHeaders() });
        if (res.status === 401 || res.status === 403) { signOut(); return; }
        const d = await res.json();
        allProducts = d.products || [];
        renderTable(allProducts);
    } catch (e) { console.error('Products error:', e); }
}

async function loadImages() {
    try {
        const res = await fetch(API + '/api/product-images');
        const d = await res.json();
        productImages = d.images || [];
    } catch (e) { productImages = []; }
}

function renderTable(products) {
    const tbody = document.getElementById('productTableBody');
    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8"><div class="empty-state"><span class="empty-icon">📦</span>No products found</div></td></tr>';
        return;
    }
    tbody.innerHTML = products.map(p => {
        const stockClass = p.stock === 0 ? 'out' : p.stock < 10 ? 'low' : p.stock < 25 ? 'medium' : 'high';
        const stockLabel = p.stock === 0 ? 'Out' : p.stock;
        const salePrice = p.originalPrice ? `<span style="text-decoration:line-through;color:var(--text-muted);font-size:0.75rem">$${p.originalPrice.toLocaleString()}</span>` : '—';
        const loc = p.location ? `<span class="location-badge">📍 ${p.location}</span>` : '<span style="color:var(--text-muted);font-size:0.75rem">—</span>';
        return `<tr>
            <td><img class="prod-thumb" src="${p.img}" alt="${p.name}" onerror="this.src='images/gg_logo.png'"></td>
            <td><div class="prod-name">${p.name}</div><div class="prod-brand">${p.brand}</div></td>
            <td>${p.category}</td>
            <td style="font-weight:700">$${p.price.toLocaleString()}</td>
            <td>${salePrice}</td>
            <td><span class="stock-badge ${stockClass}">${stockLabel}</span></td>
            <td>${loc}</td>
            <td><div class="action-cell">
                <button class="action-btn edit" title="Edit" onclick="openEditModal(${p.id})">✏️</button>
                <button class="action-btn delete" title="Delete" onclick="openDeleteModal(${p.id})">🗑️</button>
            </div></td>
        </tr>`;
    }).join('');
}

function filterTable() {
    const q = document.getElementById('searchInput').value.toLowerCase();
    const cat = document.getElementById('categoryFilter').value;
    let filtered = allProducts;
    if (cat) filtered = filtered.filter(p => p.category === cat);
    if (q) filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    renderTable(filtered);
}

/* ── Add / Edit Modal ─────────────────────────────────── */
function buildImagePicker(selectedImg) {
    const picker = document.getElementById('imgPicker');
    picker.innerHTML = productImages.map(img =>
        `<div class="img-picker-item ${img === selectedImg ? 'selected' : ''}" onclick="selectImage('${img}', this)">
            <img src="${img}" alt="Product image">
        </div>`
    ).join('');
    document.getElementById('fImg').value = selectedImg || productImages[0] || '';
}

function selectImage(img, el) {
    document.querySelectorAll('.img-picker-item').forEach(i => i.classList.remove('selected'));
    el.classList.add('selected');
    document.getElementById('fImg').value = img;
}

function openAddModal() {
    document.getElementById('productModalTitle').textContent = 'Add Product';
    document.getElementById('productModalSub').textContent = 'Add a new item to the inventory';
    document.getElementById('saveBtn').textContent = 'Add Product';
    document.getElementById('editProductId').value = '';
    document.getElementById('productForm').reset();
    document.getElementById('fRating').value = '0';
    buildImagePicker(productImages[0] || '');
    document.getElementById('productModalOverlay').classList.add('open');
}

function openEditModal(id) {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;
    document.getElementById('productModalTitle').textContent = 'Edit Product';
    document.getElementById('productModalSub').textContent = 'Update "' + p.name + '"';
    document.getElementById('saveBtn').textContent = 'Save Changes';
    document.getElementById('editProductId').value = id;
    document.getElementById('fName').value = p.name;
    document.getElementById('fBrand').value = p.brand;
    document.getElementById('fCategory').value = p.category;
    document.getElementById('fBadge').value = p.badge || '';
    document.getElementById('fPrice').value = p.price;
    document.getElementById('fOriginalPrice').value = p.originalPrice || '';
    document.getElementById('fStock').value = p.stock;
    document.getElementById('fRating').value = p.rating || 0;
    document.getElementById('fDesc').value = p.desc || '';
    document.getElementById('fLocation').value = p.location || '';
    buildImagePicker(p.img);
    document.getElementById('productModalOverlay').classList.add('open');
}

function closeProductModal(e) {
    if (e && e.target !== document.getElementById('productModalOverlay')) return;
    document.getElementById('productModalOverlay').classList.remove('open');
}

async function saveProduct() {
    const editId = document.getElementById('editProductId').value;
    const body = {
        name: document.getElementById('fName').value,
        brand: document.getElementById('fBrand').value,
        category: document.getElementById('fCategory').value,
        badge: document.getElementById('fBadge').value || null,
        price: parseFloat(document.getElementById('fPrice').value),
        originalPrice: document.getElementById('fOriginalPrice').value ? parseFloat(document.getElementById('fOriginalPrice').value) : null,
        stock: parseInt(document.getElementById('fStock').value),
        rating: parseFloat(document.getElementById('fRating').value) || 0,
        desc: document.getElementById('fDesc').value,
        img: document.getElementById('fImg').value,
        location: document.getElementById('fLocation').value
    };

    const btn = document.getElementById('saveBtn');
    btn.disabled = true;
    btn.textContent = 'Saving…';

    try {
        const isEdit = !!editId;
        const url = isEdit ? API + '/api/admin/products/' + editId : API + '/api/admin/products';
        const method = isEdit ? 'PUT' : 'POST';
        const res = await fetch(url, { method, headers: apiHeaders(), body: JSON.stringify(body) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to save');

        closeProductModal();
        showToast(isEdit ? 'Product updated successfully!' : 'Product added to inventory!', 'success');
        loadProducts();
        loadStats();
    } catch (e) {
        showToast(e.message, 'error');
    }
    btn.disabled = false;
    btn.textContent = editId ? 'Save Changes' : 'Add Product';
}

/* ── Delete Modal ─────────────────────────────────────── */
function openDeleteModal(id) {
    const p = allProducts.find(x => x.id === id);
    if (!p) return;
    deleteTargetId = id;
    document.getElementById('deleteProductName').textContent = '"' + p.name + '"';
    document.getElementById('confirmDeleteBtn').onclick = () => confirmDelete();
    document.getElementById('deleteModalOverlay').classList.add('open');
}

function closeDeleteModal(e) {
    if (e && e.target !== document.getElementById('deleteModalOverlay')) return;
    document.getElementById('deleteModalOverlay').classList.remove('open');
    deleteTargetId = null;
}

async function confirmDelete() {
    if (!deleteTargetId) return;
    try {
        const res = await fetch(API + '/api/admin/products/' + deleteTargetId, { method: 'DELETE', headers: apiHeaders() });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Delete failed');

        closeDeleteModal();
        showToast('Product deleted', 'success');
        loadProducts();
        loadStats();
    } catch (e) {
        showToast(e.message, 'error');
    }
}

/* ── Toast ────────────────────────────────────────────── */
function showToast(msg, type) {
    const el = document.getElementById('toast');
    el.textContent = (type === 'success' ? '✅ ' : '❌ ') + msg;
    el.className = 'toast ' + (type || '');
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => { el.classList.remove('show'); }, 3000);
}

/* ── Init ─────────────────────────────────────────────── */
checkAuth();
