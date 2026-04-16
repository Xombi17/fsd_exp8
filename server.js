const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');
const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log('Connection Error:', err));


// ─── CRUD ───────────────────────────────────────────

// POST - Add user
app.post('/addUser', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json({ message: 'User created', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET - All users
app.get('/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT - Update by ID
app.put('/updateUser/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: 'User updated', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE - Delete by ID
app.delete('/deleteUser/:id', async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ─── QUERYING & FILTERING ────────────────────────────

// Search by name
app.get('/users/search', async (req, res) => {
  try {
    const { name } = req.query;
    const users = await User.find({ name: new RegExp(name, 'i') });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filter by email and age
app.get('/users/filter', async (req, res) => {
  try {
    const { email, age } = req.query;
    const query = {};
    if (email) query.email = email;
    if (age) query.age = { $gt: Number(age) };
    const users = await User.find(query);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Filter by hobby
app.get('/users/hobby', async (req, res) => {
  try {
    const { hobby } = req.query;
    const users = await User.find({ hobbies: hobby });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Text search on bio
app.get('/users/bio-search', async (req, res) => {
  try {
    const { keyword } = req.query;
    const users = await User.find({ $text: { $search: keyword } });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Pagination + Sorting
app.get('/users/paginate', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 3;
    const skip = (page - 1) * limit;
    const users = await User.find().sort({ name: 1 }).skip(skip).limit(limit);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Q1 Post-Lab: Explain route
app.get('/explain', async (req, res) => {
  try {
    const { email, age } = req.query;
    const query = {};
    if (email) query.email = email;
    if (age) query.age = Number(age);
    const explainPlan = await User.find(query).explain('executionStats');
    res.json(explainPlan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => console.log('Server running on port 3000'));
