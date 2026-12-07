const express = require('express');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const SECRET = 'lab-only-secret';

const users = [
  { id: 1, username: 'alice', password: 'alice123' },
  { id: 2, username: 'bob', password: 'bob123' },
];

const orders = [
  { id: 101, ownerId: 1, item: 'Laptop', total: 1200, address: 'Alice, 12 Lake Rd' },
  { id: 102, ownerId: 2, item: 'Phone', total: 800, address: 'Bob, 5 Hill St' },
  { id: 103, ownerId: 1, item: 'Headphones', total: 150, address: 'Alice, 12 Lake Rd' },
  { id: 104, ownerId: 2, item: 'Monitor', total: 300, address: 'Bob, 5 Hill St' },
];

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, username: user.username }, SECRET, { expiresIn: '1h' });
  res.json({ token });
});

function auth(req, res, next) {
  try {
    req.user = jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

// FIXED: ownership is part of the lookup; 404 hides whether the ID exists
app.get('/api/orders/:id', auth, (req, res) => {
  const order = orders.find(
    o => o.id === Number(req.params.id) && o.ownerId === req.user.id
  );
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});

app.listen(3000, '127.0.0.1', () => console.log('Fixed lab app on http://127.0.0.1:3000'));
