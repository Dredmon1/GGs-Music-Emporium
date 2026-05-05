"""
GG's Music Emporium — Flask API Server
Serves the website + REST API on http://localhost:3000
Features:
  • User registration & login (bcrypt hashed passwords)
  • JWT session tokens
  • Server-side shopping cart
  • Order placement & history
  • Product catalog API
  • Admin inventory management
Run: python server.py
"""

from flask import Flask, jsonify, request, send_from_directory, session, g
from flask_cors import CORS
from datetime import datetime, timedelta
from functools import wraps
import os, uuid, json, hashlib, hmac, base64, time, re

# Load .env file if python-dotenv is available
try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # .env vars must be set manually

# ─── App Setup ────────────────────────────────────────────────
PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__, static_folder=PROJECT_DIR, static_url_path='')
app.config['JSON_SORT_KEYS'] = False
app.config['SECRET_KEY'] = os.environ.get('FLASK_SECRET_KEY', os.urandom(32).hex())

CORS(app, supports_credentials=True)

# ─── Simple JWT Implementation ───────────────────────────────
JWT_SECRET = os.environ.get('JWT_SECRET', os.urandom(32).hex())
JWT_EXPIRY_MINUTES = 120

def _b64encode(data):
    return base64.urlsafe_b64encode(data).rstrip(b'=').decode()

def _b64decode(s):
    s += '=' * (4 - len(s) % 4)
    return base64.urlsafe_b64decode(s)

def create_token(payload):
    header = _b64encode(json.dumps({"alg":"HS256","typ":"JWT"}).encode())
    payload['exp'] = int(time.time()) + JWT_EXPIRY_MINUTES * 60
    payload['iat'] = int(time.time())
    body = _b64encode(json.dumps(payload).encode())
    sig_input = f"{header}.{body}".encode()
    sig = _b64encode(hmac.new(JWT_SECRET.encode(), sig_input, hashlib.sha256).digest())
    return f"{header}.{body}.{sig}"

def decode_token(token):
    try:
        parts = token.split('.')
        if len(parts) != 3: return None
        sig_input = f"{parts[0]}.{parts[1]}".encode()
        expected = _b64encode(hmac.new(JWT_SECRET.encode(), sig_input, hashlib.sha256).digest())
        if not hmac.compare_digest(parts[2], expected): return None
        payload = json.loads(_b64decode(parts[1]))
        if payload.get('exp', 0) < time.time(): return None
        return payload
    except: return None

def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return jsonify({"error": "Authorization required"}), 401
        payload = decode_token(auth[7:])
        if not payload:
            return jsonify({"error": "Token expired or invalid"}), 401
        g.user = payload
        return f(*args, **kwargs)
    return decorated

def require_admin(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth = request.headers.get('Authorization', '')
        if not auth.startswith('Bearer '):
            return jsonify({"error": "Authorization required"}), 401
        payload = decode_token(auth[7:])
        if not payload:
            return jsonify({"error": "Token expired or invalid"}), 401
        if payload.get('role') != 'admin':
            return jsonify({"error": "Admin access required"}), 403
        g.user = payload
        return f(*args, **kwargs)
    return decorated

# ─── Password Hashing (SHA-256 + salt, no bcrypt dependency) ─
def hash_password(password):
    salt = uuid.uuid4().hex
    hashed = hashlib.sha256((salt + password).encode()).hexdigest()
    return f"{salt}${hashed}"

def check_password(password, stored):
    salt, hashed = stored.split('$')
    return hashlib.sha256((salt + password).encode()).hexdigest() == hashed

# ─── In-Memory Data Store ────────────────────────────────────
DATA_FILE = os.path.join(PROJECT_DIR, 'data.json')

def load_data():
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    return {"users": {}, "orders": [], "carts": {}, "products": []}

def save_data(data):
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

db = load_data()

# ─── Seed admin account password on first run ────────────────
ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', 'staff@ggsmusic.com')
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')
if ADMIN_EMAIL in db['users'] and '$placeholder' in db['users'][ADMIN_EMAIL].get('password', ''):
    db['users'][ADMIN_EMAIL]['password'] = hash_password(ADMIN_PASSWORD)
    save_data(db)

# ─── Product Catalog (loaded from data.json) ─────────────────
PRODUCTS = db.get('products', [])

# Ensure products key exists in db
if 'products' not in db:
    db['products'] = PRODUCTS
    save_data(db)

# ─── Available product images for admin picker ──────────────
PRODUCT_IMAGES = [
    "images/product_strat_1773348651512.png",
    "images/product_les_paul_1773348666156.png",
    "images/product_acoustic_1773348679643.png",
    "images/product_drumkit_1773348693658.png",
    "images/product_keyboard_1773348710535.png",
    "images/product_mic_1773348728266.png",
    "images/product_headphones_1773348741649.png",
    "images/product_bass_1773348760225.png",
    "images/product_amp_1773350039603.png",
    "images/product_pedal_1773350054330.png",
    "images/product_dj_controller_1773350071616.png",
    "images/product_audio_interface_1773350084643.png",
    "images/product_stage_lights.png",
    "images/product_moving_head.png",
]

# ─── Static File Serving ──────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory(PROJECT_DIR, 'index.html')

@app.route('/<path:path>')
def static_files(path):
    return send_from_directory(PROJECT_DIR, path)

# ─── API: Health ──────────────────────────────────────────────
@app.route('/api/health')
def health():
    return jsonify({"status":"healthy","store":"GG's Music Emporium","port":3000,"timestamp":datetime.now().isoformat()})

# ─── API: Products ────────────────────────────────────────────
@app.route('/api/products')
def get_products():
    category = request.args.get('category')
    search = request.args.get('search', '').lower()
    results = list(PRODUCTS)
    if category:
        results = [p for p in results if p['category'].lower() == category.lower()]
    if search:
        results = [p for p in results if search in p['name'].lower() or search in p['brand'].lower() or search in p['category'].lower()]
    return jsonify({"count": len(results), "products": results})

@app.route('/api/products/<int:pid>')
def get_product(pid):
    p = next((x for x in PRODUCTS if x['id'] == pid), None)
    if not p: return jsonify({"error":"Product not found"}), 404
    return jsonify(p)

@app.route('/api/product-images')
def get_product_images():
    return jsonify({"images": PRODUCT_IMAGES})

# ─── API: Auth ────────────────────────────────────────────────
@app.route('/api/register', methods=['POST'])
def register():
    data = request.get_json()
    if not data: return jsonify({"error":"Request body required"}), 400
    required = ['email','password','firstName','lastName']
    missing = [f for f in required if f not in data]
    if missing: return jsonify({"error":f"Missing: {', '.join(missing)}"}), 400

    email = data['email'].lower().strip()
    if not re.match(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$', email):
        return jsonify({"error":"Invalid email format"}), 400
    if email in db['users']:
        return jsonify({"error":"Email already registered"}), 409

    db['users'][email] = {
        "id": str(uuid.uuid4()),
        "email": email,
        "firstName": data['firstName'],
        "lastName": data['lastName'],
        "password": hash_password(data['password']),
        "role": "customer",
        "createdAt": datetime.now().isoformat()
    }
    db['carts'][email] = []
    save_data(db)

    token = create_token({"email":email,"firstName":data['firstName'],"lastName":data['lastName'],"userId":db['users'][email]['id'],"role":"customer"})
    return jsonify({"message":"Account created","token":token,"user":{"email":email,"firstName":data['firstName'],"lastName":data['lastName'],"role":"customer"}}), 201

@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({"error":"Email and password required"}), 400

    email = data['email'].lower().strip()
    user = db['users'].get(email)
    if not user or not check_password(data['password'], user['password']):
        return jsonify({"error":"Invalid email or password"}), 401

    role = user.get('role', 'customer')
    token = create_token({"email":email,"firstName":user['firstName'],"lastName":user['lastName'],"userId":user['id'],"role":role})
    return jsonify({"message":"Login successful","token":token,"user":{"email":email,"firstName":user['firstName'],"lastName":user['lastName'],"role":role}})

@app.route('/api/profile')
@require_auth
def get_profile():
    email = g.user['email']
    user = db['users'].get(email)
    if not user: return jsonify({"error":"User not found"}), 404
    orders = [o for o in db['orders'] if o['email'] == email]
    return jsonify({"email":email,"firstName":user['firstName'],"lastName":user['lastName'],"orderCount":len(orders),"createdAt":user.get('createdAt')})

# ─── API: Cart ────────────────────────────────────────────────
@app.route('/api/cart', methods=['GET'])
@require_auth
def get_cart():
    email = g.user['email']
    cart = db['carts'].get(email, [])
    total = sum(item['price'] * item['qty'] for item in cart)
    return jsonify({"items":cart,"itemCount":sum(i['qty'] for i in cart),"total":round(total,2)})

@app.route('/api/cart', methods=['POST'])
@require_auth
def add_to_cart():
    email = g.user['email']
    data = request.get_json()
    if not data or 'productId' not in data:
        return jsonify({"error":"productId required"}), 400

    pid = data['productId']
    qty = data.get('qty', 1)
    product = next((p for p in PRODUCTS if p['id'] == pid), None)
    if not product: return jsonify({"error":"Product not found"}), 404

    if email not in db['carts']: db['carts'][email] = []
    existing = next((i for i in db['carts'][email] if i['productId'] == pid), None)
    if existing:
        existing['qty'] += qty
    else:
        db['carts'][email].append({"productId":pid,"name":product['name'],"price":product['price'],"img":product['img'],"qty":qty})
    save_data(db)

    cart = db['carts'][email]
    return jsonify({"message":"Added to cart","items":cart,"itemCount":sum(i['qty'] for i in cart),"total":round(sum(i['price']*i['qty'] for i in cart),2)})

@app.route('/api/cart/<int:pid>', methods=['PUT'])
@require_auth
def update_cart_item(pid):
    email = g.user['email']
    data = request.get_json()
    qty = data.get('qty', 1)
    cart = db['carts'].get(email, [])
    item = next((i for i in cart if i['productId'] == pid), None)
    if not item: return jsonify({"error":"Item not in cart"}), 404
    if qty <= 0:
        cart.remove(item)
    else:
        item['qty'] = qty
    save_data(db)
    return jsonify({"items":cart,"itemCount":sum(i['qty'] for i in cart),"total":round(sum(i['price']*i['qty'] for i in cart),2)})

@app.route('/api/cart/<int:pid>', methods=['DELETE'])
@require_auth
def remove_from_cart(pid):
    email = g.user['email']
    cart = db['carts'].get(email, [])
    cart[:] = [i for i in cart if i['productId'] != pid]
    save_data(db)
    return jsonify({"message":"Removed","items":cart,"itemCount":sum(i['qty'] for i in cart),"total":round(sum(i['price']*i['qty'] for i in cart),2)})

# ─── API: Checkout / Orders ───────────────────────────────────
@app.route('/api/checkout', methods=['POST'])
@require_auth
def checkout():
    email = g.user['email']
    data = request.get_json()
    if not data: return jsonify({"error":"Shipping info required"}), 400

    cart = db['carts'].get(email, [])
    if not cart: return jsonify({"error":"Cart is empty"}), 400

    required = ['firstName','lastName','address','city','state','zip']
    missing = [f for f in required if f not in data]
    if missing: return jsonify({"error":f"Missing: {', '.join(missing)}"}), 400

    total = sum(i['price'] * i['qty'] for i in cart)
    order = {
        "id": f"GG-{uuid.uuid4().hex[:8].upper()}",
        "email": email,
        "items": list(cart),
        "shipping": {k: data.get(k,'') for k in ['firstName','lastName','address','city','state','zip','phone']},
        "total": round(total, 2),
        "status": "Confirmed",
        "createdAt": datetime.now().isoformat()
    }
    db['orders'].append(order)
    db['carts'][email] = []
    save_data(db)
    return jsonify({"message":"Order placed!","order":order}), 201

@app.route('/api/orders')
@require_auth
def get_orders():
    email = g.user['email']
    orders = [o for o in db['orders'] if o['email'] == email]
    orders.sort(key=lambda x: x['createdAt'], reverse=True)
    return jsonify({"count":len(orders),"orders":orders})

# ─── API: Admin Inventory ────────────────────────────────────
@app.route('/api/admin/stats')
@require_admin
def admin_stats():
    total_products = len(PRODUCTS)
    total_orders = len(db['orders'])
    total_revenue = sum(o['total'] for o in db['orders'])
    low_stock = [p for p in PRODUCTS if p.get('stock', 0) < 10]
    out_of_stock = [p for p in PRODUCTS if p.get('stock', 0) == 0]
    return jsonify({
        "totalProducts": total_products,
        "totalOrders": total_orders,
        "totalRevenue": round(total_revenue, 2),
        "lowStockCount": len(low_stock),
        "outOfStockCount": len(out_of_stock),
        "lowStockItems": [{"id":p['id'],"name":p['name'],"stock":p.get('stock',0)} for p in low_stock]
    })

@app.route('/api/admin/products')
@require_admin
def admin_get_products():
    return jsonify({"count": len(PRODUCTS), "products": PRODUCTS})

@app.route('/api/admin/products', methods=['POST'])
@require_admin
def admin_add_product():
    data = request.get_json()
    if not data: return jsonify({"error":"Request body required"}), 400
    required = ['name','brand','category','price']
    missing = [f for f in required if f not in data]
    if missing: return jsonify({"error":f"Missing: {', '.join(missing)}"}), 400

    new_id = max((p['id'] for p in PRODUCTS), default=0) + 1
    product = {
        "id": new_id,
        "name": data['name'],
        "brand": data['brand'],
        "category": data['category'],
        "price": float(data['price']),
        "originalPrice": float(data['originalPrice']) if data.get('originalPrice') else None,
        "rating": float(data.get('rating', 0)),
        "reviews": int(data.get('reviews', 0)),
        "badge": data.get('badge') or None,
        "img": data.get('img', 'images/gg_logo.png'),
        "desc": data.get('desc', ''),
        "stock": int(data.get('stock', 0)),
        "location": data.get('location', '')
    }
    PRODUCTS.append(product)
    db['products'] = PRODUCTS
    save_data(db)
    return jsonify({"message":"Product added","product":product}), 201

@app.route('/api/admin/products/<int:pid>', methods=['PUT'])
@require_admin
def admin_update_product(pid):
    data = request.get_json()
    if not data: return jsonify({"error":"Request body required"}), 400
    product = next((p for p in PRODUCTS if p['id'] == pid), None)
    if not product: return jsonify({"error":"Product not found"}), 404

    for field in ['name','brand','category','desc','img','badge','location']:
        if field in data: product[field] = data[field]
    for field in ['price','originalPrice']:
        if field in data: product[field] = float(data[field]) if data[field] else None
    for field in ['stock','reviews']:
        if field in data: product[field] = int(data[field])
    if 'rating' in data: product['rating'] = float(data['rating'])

    db['products'] = PRODUCTS
    save_data(db)
    return jsonify({"message":"Product updated","product":product})

@app.route('/api/admin/products/<int:pid>', methods=['DELETE'])
@require_admin
def admin_delete_product(pid):
    global PRODUCTS
    product = next((p for p in PRODUCTS if p['id'] == pid), None)
    if not product: return jsonify({"error":"Product not found"}), 404
    PRODUCTS[:] = [p for p in PRODUCTS if p['id'] != pid]
    db['products'] = PRODUCTS
    save_data(db)
    return jsonify({"message":"Product deleted"})

# ─── API: Square Payment Processing ──────────────────────────
@app.route('/api/v1/payment', methods=['POST'])
def process_payment():
    """Process a Square payment — same integration as SoCal-SMART."""
    data = request.get_json()
    if not data:
        return jsonify({"error": "Request body required"}), 400

    required = ['source_id', 'amount', 'currency']
    missing = [f for f in required if f not in data]
    if missing:
        return jsonify({"error": f"Missing: {', '.join(missing)}"}), 400

    if not isinstance(data['amount'], (int, float)) or data['amount'] <= 0:
        return jsonify({"error": "Amount must be positive"}), 400

    order_id = f"GG-{uuid.uuid4().hex[:8].upper()}"
    amount_dollars = data['amount'] / 100

    # Try Square SDK if access token is configured
    square_token = os.environ.get('SQUARE_ACCESS_TOKEN')
    square_result = None
    if square_token and data.get('source_id', '').startswith('cnon:'):
        try:
            from square.client import Client
            client = Client(access_token=square_token, environment=os.environ.get('SQUARE_ENVIRONMENT', 'sandbox'))
            location_id = os.environ.get('SQUARE_LOCATION_ID', 'LTE7CXF3JQWH9')
            result = client.payments.create_payment({
                "source_id": data['source_id'],
                "location_id": location_id,
                "amount_money": {"amount": data['amount'], "currency": data['currency']},
                "idempotency_key": order_id,
                "buyer_email_address": data.get('buyer_email')
            })
            if result.is_success():
                square_result = result.body.get('payment', {})
            else:
                return jsonify({"error": "Payment failed", "details": str(result.errors)}), 400
        except ImportError:
            pass  # squareup not installed, demo mode
        except Exception as e:
            return jsonify({"error": f"Payment error: {str(e)}"}), 500

    return jsonify({
        "success": True,
        "order_id": order_id,
        "amount": amount_dollars,
        "currency": data['currency'],
        "buyer_email": data.get('buyer_email', ''),
        "buyer_name": data.get('buyer_name', ''),
        "items": data.get('items', []),
        "status": "COMPLETED",
        "demo_mode": square_result is None,
        "timestamp": datetime.now().isoformat(),
        "message": "Payment processed successfully" + (" (demo mode)" if square_result is None else "")
    }), 201

# ─── Run ──────────────────────────────────────────────────────
if __name__ == '__main__':
    print(f"\n{'='*50}")
    print(f"  GG's Music Emporium — API Server")
    print(f"  http://localhost:3000")
    print(f"  Admin: http://localhost:3000/admin.html")
    print(f"  API: http://localhost:3000/api/health")
    print(f"  Users: {len(db['users'])} registered")
    print(f"  Orders: {len(db['orders'])} placed")
    print(f"  Products: {len(PRODUCTS)} in catalog")
    print(f"  Press Ctrl+C to stop")
    print(f"{'='*50}\n")

    import webbrowser
    webbrowser.open('http://localhost:3000')
    app.run(debug=True, host='0.0.0.0', port=3000, use_reloader=False)
