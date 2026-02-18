const express = require('express');
const User = require('../models/User');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

const router = express.Router();

// GET /api/users - Get all users with pagination and search
router.get('/', async (req, res) => {
  try {
    let { page = 1, limit = 10, search = '' } = req.query;
    page = parseInt(page) || 1;
    limit = parseInt(limit) || 10;
    limit = Math.min(Math.max(limit, 1), 100); // Enforce min 1, max 100 to prevent buffer errors
    page = Math.max(page, 1);
    const query = search ? { name: { $regex: search, $options: 'i' } } : {};
    const users = await User.find(query)
      .limit(limit)
      .skip((page - 1) * limit)
      .exec();
    const count = await User.countDocuments(query);
    res.json({
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/:id - Get single user
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/users - Create user
router.post('/', async (req, res) => {
  if (!req.body || !req.body.name || !req.body.email || !req.body.age) {
    return res.status(400).json({ message: 'Name, email, and age are required' });
  }
  const user = new User({
    name: req.body.name,
    email: req.body.email,
    age: parseInt(req.body.age), // Ensure age is a number
  });
  try {
    const newUser = await user.save();
    res.status(201).json(newUser);
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate key error
      res.status(400).json({ message: 'Email already exists' });
    } else if (err.name === 'ValidationError') {
      // Mongoose validation error
      if (err.errors) {
        const messages = Object.values(err.errors).map(e => e.message);
        res.status(400).json({ message: messages.join(', ') });
      } else {
        res.status(400).json({ message: err.message });
      }
    } else {
      res.status(400).json({ message: err.message });
    }
  }
});

// PUT /api/users/:id - Update user
router.put('/:id', async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ message: 'Request body is required' });
  }
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.age = parseInt(req.body.age) || user.age;
    const updatedUser = await user.save();
    res.json(updatedUser);
  } catch (err) {
    if (err.code === 11000) {
      // Duplicate key error
      res.status(400).json({ message: 'Email already exists' });
    } else if (err.name === 'ValidationError') {
      // Mongoose validation error
      if (err.errors) {
        const messages = Object.values(err.errors).map(e => e.message);
        res.status(400).json({ message: messages.join(', ') });
      } else {
        res.status(400).json({ message: err.message });
      }
    } else {
      res.status(400).json({ message: err.message });
    }
  }
});

// DELETE /api/users/:id - Delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/users/export/csv - Export to CSV
router.get('/export/csv', async (req, res) => {
  try {
    const users = await User.find();
    const csvWriter = createCsvWriter({
      path: 'users.csv',
      header: [
        { id: 'name', title: 'Name' },
        { id: 'email', title: 'Email' },
        { id: 'age', title: 'Age' },
        { id: 'createdAt', title: 'Created At' },
      ],
    });
    await csvWriter.writeRecords(users);
    res.download('users.csv');
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
