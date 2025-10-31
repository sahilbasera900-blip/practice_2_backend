const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());

// ===========================
// Simulated User & Account
// ===========================
const USER = { username: 'user1', password: 'password123' };
let accountBalance = 1000; // initial balance

// ===========================
// 1️⃣ Login Route - Public
// ===========================
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username !== USER.username || password !== USER.password) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Create a JWT token
  const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, token });
});

// ===========================
// 2️⃣ Middleware to Verify JWT
// ===========================
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ success: false, message: 'Missing token' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    req.user = user;
    next();
  });
};

// ===========================
// 3️⃣ Protected Banking Routes
// ===========================

// View Balance
app.get('/balance', authenticateToken, (req, res) => {
  res.json({
    success: true,
    username: req.user.username,
    balance: accountBalance
  });
});

// Deposit Money
app.post('/deposit', authenticateToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid deposit amount' });
  }

  accountBalance += amount;
  res.json({
    success: true,
    message: `Deposited $${amount} successfully`,
    newBalance: accountBalance
  });
});

// Withdraw Money
app.post('/withdraw', authenticateToken, (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid withdrawal amount' });
  }

  if (amount > accountBalance) {
    return res.status(400).json({ success: false, message: 'Insufficient balance' });
  }

  accountBalance -= amount;
  res.json({
    success: true,
    message: `Withdrew $${amount} successfully`,
    newBalance: accountBalance
  });
});

// ===========================
// 4️⃣ Start the Server
// ===========================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Banking API running on port ${PORT}`));
