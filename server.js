const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'data', 'database.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to read database
function readDB() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database:", err);
    return { products: [], users: [], orders: [] };
  }
}

// Helper to write database
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing database:", err);
  }
}

// REST API ROUTES

// Get all products (with optional search and category filter)
app.get('/api/products', (req, res) => {
  const db = readDB();
  let { category, search } = req.query;
  let results = db.products;

  if (category && category !== 'All') {
    results = results.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
  }

  res.json({ success: true, count: results.length, products: results });
});

// Get single product details
app.get('/api/products/:id', (req, res) => {
  const db = readDB();
  const product = db.products.find(p => p.id === parseInt(req.params.id));
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, product });
});

// User Registration
app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  const db = readDB();
  const existingUser = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'An account with this email already exists' });
  }

  const newUser = {
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    password, // In production, hash passwords using bcrypt
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDB(db);

  res.status(201).json({
    success: true,
    message: 'Account created successfully! Please log in.',
    user: { id: newUser.id, name: newUser.name, email: newUser.email }
  });
});

// User Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide email and password' });
  }

  const db = readDB();
  const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  res.json({
    success: true,
    message: 'Login successful!',
    user: { id: user.id, name: user.name, email: user.email }
  });
});

// Create / Process Order
app.post('/api/orders', (req, res) => {
  const { userEmail, userName, items, totalAmount, shippingAddress, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Your shopping cart is empty' });
  }

  const db = readDB();
  const newOrder = {
    orderId: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    userEmail: userEmail || 'guest@example.com',
    userName: userName || 'Valued Customer',
    items,
    totalAmount,
    shippingAddress: shippingAddress || 'Standard Shipping',
    paymentMethod: paymentMethod || 'Credit Card',
    status: 'Processing',
    createdAt: new Date().toISOString()
  };

  db.orders.push(newOrder);
  writeDB(db);

  res.status(201).json({
    success: true,
    message: 'Order processed successfully!',
    order: newOrder
  });
});

// Fetch user orders
app.get('/api/orders/:email', (req, res) => {
  const db = readDB();
  const email = req.params.email.toLowerCase();
  const userOrders = db.orders.filter(o => o.userEmail.toLowerCase() === email);
  res.json({ success: true, orders: userOrders });
});

// Fallback to index.html for unknown routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`================================================`);
  console.log(`🚀 AlphaStore Server is running on port ${PORT}`);
  console.log(`👉 Access App: http://localhost:${PORT}`);
  console.log(`================================================`);
});
