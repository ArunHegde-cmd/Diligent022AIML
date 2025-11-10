const express = require('express');
const path = require('path');
const fs = require('fs-extra');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const CARTS_FILE = path.join(DATA_DIR, 'carts.json');
const JWT_SECRET = process.env.JWT_SECRET || 'replace-me-with-secure-secret';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ensure data folder
fs.ensureDirSync(DATA_DIR);
if (!fs.existsSync(USERS_FILE)) fs.writeJsonSync(USERS_FILE, []);
if (!fs.existsSync(CARTS_FILE)) fs.writeJsonSync(CARTS_FILE, {});

// Sample in-memory product data (static)
const PRODUCTS = [
  { id: 1, name: 'Slim Fit T-Shirt', price: 19.99, description: 'Comfortable cotton tee, slim fit.', image: 'https://images.unsplash.com/photo-1520975698515-0e9e6d9d4c5b?auto=format&fit=crop&w=800&q=60' },
  { id: 2, name: 'Running Shoes', price: 79.99, description: 'Lightweight running shoes for everyday training.', image: 'https://images.unsplash.com/photo-1600180758890-2f1f7fca1d1a?auto=format&fit=crop&w=800&q=60' },
  { id: 3, name: 'Classic Jeans', price: 49.99, description: 'Durable denim with a comfortable cut.', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=60' },
  { id: 4, name: 'Leather Wallet', price: 29.99, description: 'Genuine leather wallet with multiple slots.', image: 'https://images.unsplash.com/photo-1592878849123-d3b1de5b7f63?auto=format&fit=crop&w=800&q=60' },
  { id: 5, name: 'Smart Watch', price: 199.99, description: 'Track your health and notifications on the go.', image: 'https://images.unsplash.com/photo-1519744792095-2f2205e87b6f?auto=format&fit=crop&w=800&q=60' },
  { id: 6, name: 'Backpack', price: 59.99, description: 'Water-resistant backpack with laptop compartment.', image: 'https://images.unsplash.com/photo-1505576391880-94d5f6b36f61?auto=format&fit=crop&w=800&q=60' }
];

// Helpers for data
async function readUsers(){ return fs.readJson(USERS_FILE); }
async function writeUsers(data){ return fs.writeJson(USERS_FILE, data, { spaces: 2 }); }
async function readCarts(){ return fs.readJson(CARTS_FILE); }
async function writeCarts(data){ return fs.writeJson(CARTS_FILE, data, { spaces: 2 }); }

function generateToken(user){
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}

async function authMiddleware(req, res, next){
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  const token = auth.slice(7);
  try{
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // {id, username}
    next();
  }catch(err){
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Public product endpoints
app.get('/api/products', (req, res) => {
  const q = (req.query.q || '').toLowerCase();
  if (!q) return res.json(PRODUCTS);
  const filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const prod = PRODUCTS.find(p => p.id === id);
  if (!prod) return res.status(404).json({ error: 'Product not found' });
  res.json(prod);
});

// Auth endpoints: register / login
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = await readUsers();
  if (users.find(u => u.username === username)) return res.status(400).json({ error: 'username already exists' });
  const id = users.length ? Math.max(...users.map(u=>u.id)) + 1 : 1;
  const hash = await bcrypt.hash(password, 10);
  const user = { id, username, passwordHash: hash };
  users.push(user);
  await writeUsers(users);
  // initialize cart
  const carts = await readCarts();
  carts[user.id] = [];
  await writeCarts(carts);
  const token = generateToken(user);
  res.json({ token, user: { id: user.id, username: user.username } });
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });
  const users = await readUsers();
  const user = users.find(u => u.username === username);
  if (!user) return res.status(400).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(400).json({ error: 'invalid credentials' });
  const token = generateToken(user);
  res.json({ token, user: { id: user.id, username: user.username } });
});

// Cart endpoints (authenticated)
app.get('/api/cart', authMiddleware, async (req, res) => {
  const carts = await readCarts();
  const userCart = carts[req.user.id] || [];
  res.json({ cart: userCart });
});

app.post('/api/cart', authMiddleware, async (req, res) => {
  const newCart = req.body.cart || [];
  const carts = await readCarts();
  carts[req.user.id] = newCart;
  await writeCarts(carts);
  res.json({ cart: newCart });
});

app.post('/api/cart/add', authMiddleware, async (req, res) => {
  const { productId, qty } = req.body || {};
  const prod = PRODUCTS.find(p => p.id === productId);
  if (!prod) return res.status(400).json({ error: 'invalid product' });
  const carts = await readCarts();
  const userCart = carts[req.user.id] || [];
  const existing = userCart.find(i => i.id === productId);
  if (existing) existing.qty += (qty || 1); else userCart.push({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, qty: qty || 1 });
  carts[req.user.id] = userCart;
  await writeCarts(carts);
  res.json({ cart: userCart });
});

app.post('/api/cart/update', authMiddleware, async (req, res) => {
  const { productId, qty } = req.body || {};
  const carts = await readCarts();
  const userCart = carts[req.user.id] || [];
  const it = userCart.find(i => i.id === productId);
  if (!it) return res.status(400).json({ error: 'item not in cart' });
  it.qty = qty;
  carts[req.user.id] = userCart;
  await writeCarts(carts);
  res.json({ cart: userCart });
});

app.post('/api/cart/remove', authMiddleware, async (req, res) => {
  const { productId } = req.body || {};
  const carts = await readCarts();
  let userCart = carts[req.user.id] || [];
  userCart = userCart.filter(i => i.id !== productId);
  carts[req.user.id] = userCart;
  await writeCarts(carts);
  res.json({ cart: userCart });
});

// Checkout: prefer server-side cart if authenticated, otherwise accept body
app.post('/api/checkout', authMiddleware, async (req, res) => {
  const carts = await readCarts();
  const userCart = carts[req.user.id] || [];
  console.log('Checkout for user', req.user.username, userCart);
  // Simulate creating an order and clear cart
  carts[req.user.id] = [];
  await writeCarts(carts);
  res.json({ success: true, message: 'Checkout complete (server-side). Thank you!' });
});

// Fallback for unauthenticated checkout (keeps previous behavior)
app.post('/api/guest-checkout', async (req, res) => {
  const cart = req.body.cart || [];
  console.log('Guest checkout:', cart);
  res.json({ success: true, message: 'Guest checkout simulated. Thank you!' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
