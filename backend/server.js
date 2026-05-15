const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
const PORT = 5000;
const JWT_SECRET = 'invenpro_secret_key_2024';

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

// ─── AUTH MIDDLEWARE ───────────────────────────────────────────────
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token provided' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ─── AUTH ROUTES ──────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password required' });

  const user = db.get('users').find({ email }).value();
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ message: 'Invalid email or password' });

  const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = db.get('users').find({ id: req.user.id }).value();
  if (!user) return res.status(404).json({ message: 'User not found' });
  const { password, ...safeUser } = user;
  res.json(safeUser);
});

app.put('/api/auth/password', auth, (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = db.get('users').find({ id: req.user.id }).value();
  if (!bcrypt.compareSync(currentPassword, user.password))
    return res.status(400).json({ message: 'Current password is wrong' });
  db.get('users').find({ id: req.user.id }).assign({ password: bcrypt.hashSync(newPassword, 10) }).write();
  res.json({ message: 'Password updated' });
});

// ─── DASHBOARD ────────────────────────────────────────────────────
app.get('/api/dashboard', auth, (req, res) => {
  const products = db.get('products').value();
  const orders = db.get('orders').value();
  const customers = db.get('customers').value();

  const totalRevenue = orders
    .filter(o => o.status === 'Delivered' || o.status === 'Shipped')
    .reduce((s, o) => s + o.total, 0);

  const pendingRevenue = orders
    .filter(o => o.status === 'Pending' || o.status === 'Processing')
    .reduce((s, o) => s + o.total, 0);

  const statusCounts = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0 };
  orders.forEach(o => { if (statusCounts[o.status] !== undefined) statusCounts[o.status]++; });

  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10);
  const outOfStock = products.filter(p => p.stock === 0);

  const categoryCounts = {};
  products.forEach(p => { categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1; });

  const recentOrders = orders.slice(-5).reverse().map(o => ({
    ...o,
    customer: customers.find(c => c.id === o.customerId),
    product: products.find(p => p.id === o.productId)
  }));

  res.json({
    stats: {
      totalProducts: products.length,
      totalOrders: orders.length,
      totalCustomers: customers.length,
      totalRevenue,
      pendingRevenue,
      pendingOrders: statusCounts.Pending,
      lowStockCount: lowStock.length,
      outOfStockCount: outOfStock.length
    },
    statusCounts,
    lowStock,
    recentOrders,
    categoryCounts
  });
});

// ─── PRODUCTS ─────────────────────────────────────────────────────
app.get('/api/products', auth, (req, res) => {
  const { category, search } = req.query;
  let products = db.get('products').value();
  if (category && category !== 'All') products = products.filter(p => p.category === category);
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  res.json(products);
});

app.get('/api/products/:id', auth, (req, res) => {
  const product = db.get('products').find({ id: req.params.id }).value();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

app.post('/api/products', auth, (req, res) => {
  const { name, sku, category, price, stock, description } = req.body;
  if (!name || !category || price === undefined || stock === undefined)
    return res.status(400).json({ message: 'Name, category, price and stock are required' });

  const autoSku = sku || category.substring(0, 3).toUpperCase() + '-' + Date.now().toString().slice(-4);
  const product = {
    id: uuidv4(),
    name, sku: autoSku, category,
    price: parseFloat(price),
    stock: parseInt(stock),
    description: description || '',
    createdAt: new Date().toISOString()
  };
  db.get('products').push(product).write();
  res.status(201).json(product);
});

app.put('/api/products/:id', auth, (req, res) => {
  const product = db.get('products').find({ id: req.params.id }).value();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const { name, sku, category, price, stock, description } = req.body;
  const updated = { ...product, name, sku, category, price: parseFloat(price), stock: parseInt(stock), description };
  db.get('products').find({ id: req.params.id }).assign(updated).write();
  res.json(updated);
});

app.delete('/api/products/:id', auth, (req, res) => {
  const product = db.get('products').find({ id: req.params.id }).value();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  db.get('products').remove({ id: req.params.id }).write();
  res.json({ message: 'Product deleted' });
});

// ─── CUSTOMERS ────────────────────────────────────────────────────
app.get('/api/customers', auth, (req, res) => {
  const customers = db.get('customers').value();
  const orders = db.get('orders').value();
  const enriched = customers.map(c => {
    const custOrders = orders.filter(o => o.customerId === c.id);
    return { ...c, totalOrders: custOrders.length, totalSpent: custOrders.reduce((s, o) => s + o.total, 0) };
  });
  res.json(enriched);
});

app.post('/api/customers', auth, (req, res) => {
  const { firstName, lastName, email, phone, city, country } = req.body;
  if (!firstName || !lastName || !email)
    return res.status(400).json({ message: 'First name, last name and email are required' });
  const existing = db.get('customers').find({ email }).value();
  if (existing) return res.status(400).json({ message: 'Email already exists' });
  const customer = { id: uuidv4(), firstName, lastName, email, phone: phone || '', city: city || '', country: country || '', createdAt: new Date().toISOString() };
  db.get('customers').push(customer).write();
  res.status(201).json(customer);
});

app.put('/api/customers/:id', auth, (req, res) => {
  const customer = db.get('customers').find({ id: req.params.id }).value();
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  const { firstName, lastName, email, phone, city, country } = req.body;
  const updated = { ...customer, firstName, lastName, email, phone, city, country };
  db.get('customers').find({ id: req.params.id }).assign(updated).write();
  res.json(updated);
});

app.delete('/api/customers/:id', auth, (req, res) => {
  const customer = db.get('customers').find({ id: req.params.id }).value();
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  db.get('customers').remove({ id: req.params.id }).write();
  res.json({ message: 'Customer deleted' });
});

// ─── ORDERS ───────────────────────────────────────────────────────
app.get('/api/orders', auth, (req, res) => {
  const { status } = req.query;
  const customers = db.get('customers').value();
  const products = db.get('products').value();
  let orders = db.get('orders').value();
  if (status && status !== 'all') orders = orders.filter(o => o.status === status);
  const enriched = orders.map(o => ({
    ...o,
    customer: customers.find(c => c.id === o.customerId),
    product: products.find(p => p.id === o.productId)
  }));
  res.json(enriched);
});

app.post('/api/orders', auth, (req, res) => {
  const { customerId, productId, quantity, status, date } = req.body;
  if (!customerId || !productId || !quantity)
    return res.status(400).json({ message: 'Customer, product and quantity required' });

  const product = db.get('products').find({ id: productId }).value();
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (product.stock < quantity) return res.status(400).json({ message: 'Insufficient stock' });

  const total = product.price * quantity;
  const orderId = 'ORD-' + String(db.get('orders').value().length + 1).padStart(3, '0');
  const order = {
    id: orderId, customerId, productId,
    quantity: parseInt(quantity), total,
    status: status || 'Pending',
    date: date || new Date().toISOString().slice(0, 10),
    createdAt: new Date().toISOString()
  };
  db.get('orders').push(order).write();
  db.get('products').find({ id: productId }).assign({ stock: product.stock - parseInt(quantity) }).write();
  res.status(201).json(order);
});

app.put('/api/orders/:id', auth, (req, res) => {
  const order = db.get('orders').find({ id: req.params.id }).value();
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const { status } = req.body;
  db.get('orders').find({ id: req.params.id }).assign({ status }).write();
  res.json({ ...order, status });
});

app.delete('/api/orders/:id', auth, (req, res) => {
  const order = db.get('orders').find({ id: req.params.id }).value();
  if (!order) return res.status(404).json({ message: 'Order not found' });
  db.get('orders').remove({ id: req.params.id }).write();
  res.json({ message: 'Order deleted' });
});

// ─── REPORTS ──────────────────────────────────────────────────────
app.get('/api/reports', auth, (req, res) => {
  const products = db.get('products').value();
  const orders = db.get('orders').value();
  const customers = db.get('customers').value();

  const productRevenue = {};
  orders.forEach(o => { productRevenue[o.productId] = (productRevenue[o.productId] || 0) + o.total; });

  const topProducts = Object.entries(productRevenue)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([pid, revenue]) => {
      const p = products.find(p => p.id === pid) || {};
      const unitsSold = orders.filter(o => o.productId === pid).reduce((s, o) => s + o.quantity, 0);
      return { ...p, revenue, unitsSold };
    });

  const categoryRevenue = {};
  orders.forEach(o => {
    const p = products.find(p => p.id === o.productId);
    if (p) categoryRevenue[p.category] = (categoryRevenue[p.category] || 0) + o.total;
  });

  const months = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  const monthlyRevenue = [12400, 9800, 18200, 22100, 15600, 28400, 19800];

  res.json({ topProducts, categoryRevenue, months, monthlyRevenue });
});

// ─── STORE SETTINGS ───────────────────────────────────────────────
app.get('/api/settings', auth, (req, res) => {
  const settings = db.get('settings').value() || {
    name: 'InvenPro Store',
    email: 'admin@invenpro.com',
    phone: '+1 (555) 000-1234',
    currency: 'USD ($)',
    address: '123 Business Ave, New York, NY 10001'
  };
  res.json(settings);
});

app.put('/api/settings', auth, (req, res) => {
  const { name, email, phone, currency, address } = req.body;
  const settings = { name, email, phone, currency, address };
  db.set('settings', settings).write();
  res.json(settings);
});


// ─── START ────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ InvenPro Backend running on http://localhost:${PORT}`);
});
