const express = require('express');
const User = require('../models/User');
const router = express.Router();

// ─── CREATE ───────────────────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// ─── READ ─────────────────────────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const {
      name,
      email,
      hobby,
      minAge,
      maxAge,
      sortBy = 'createdAt',
      order = 'desc',
      page = 1,
      limit = 8
    } = req.query;

    const query = {};

    if (name) query.name = { $regex: name, $options: 'i' };
    if (email) query.email = { $regex: email, $options: 'i' };
    if (hobby) query.hobbies = hobby;
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = parseInt(minAge);
      if (maxAge) query.age.$lte = parseInt(maxAge);
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ [sortBy]: order === 'asc' ? 1 : -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      data: users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ $or: [{ _id: req.params.id }, { userId: req.params.id }] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── UPDATE ───────────────────────────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { $or: [{ _id: req.params.id }, { userId: req.params.id }] },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// ─── DELETE ───────────────────────────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findOneAndDelete({ $or: [{ _id: req.params.id }, { userId: req.params.id }] });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── SEARCH ───────────────────────────────────────────────────────────────────
router.get('/search/bio', async (req, res) => {
  try {
    const { q } = req.query;
    const users = await User.find({ $text: { $search: q } })
      .sort({ score: { $meta: 'textScore' } });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get('/search/hobbies', async (req, res) => {
  try {
    const { hobbies } = req.query;
    const hobbyArray = hobbies.split(',');
    const users = await User.find({ hobbies: { $all: hobbyArray } });
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

