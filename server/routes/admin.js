const { Router } = require('express');
const { User, Store, Rating } = require('../models');
const auth = require('../middleware/auth');
const { Op } = require('sequelize');
const { validateUserInput } = require('../utils/validation');

const router = Router();

router.use(auth(['admin']));

router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalStores = await Store.count();
    const totalRatings = await Rating.count();
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;
    const errors = validateUserInput({ name, email, password, address });
    if (errors.length) return res.status(400).json({ message: errors.join('; ') });
    const existing = await User.findOne({ where: { email } });
    if (existing) return res.status(400).json({ message: 'Email already exists' });
    const user = await User.create({ name, email, password, address, role: role || 'normal' });
    res.status(201).json({ message: 'User created', userId: user.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { name, email, address, role, sortBy, sortOrder } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (role) where.role = role;
    const allowedSortFields = ['name', 'email', 'address', 'role'];
    const order = [];
    if (sortBy && allowedSortFields.includes(sortBy)) {
      order.push([sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']);
    }
    const users = await User.findAll({ where, attributes: { exclude: ['password'] }, order });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, { attributes: { exclude: ['password'] } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    let result = { id: user.id, name: user.name, email: user.email, address: user.address, role: user.role };
    if (user.role === 'store_owner') {
      const stores = await Store.findAll({ where: { ownerId: user.id } });
      const storeRatings = await Rating.findAll({ where: { storeId: stores.map(s => s.id) } });
      const avgRating = storeRatings.length ? (storeRatings.reduce((a, r) => a + r.rating, 0) / storeRatings.length).toFixed(1) : null;
      result.rating = avgRating;
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;
    const store = await Store.create({ name, email, address, ownerId: ownerId || null });
    res.status(201).json({ message: 'Store created', storeId: store.id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/stores', async (req, res) => {
  try {
    const { name, email, address, sortBy, sortOrder } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (email) where.email = { [Op.like]: `%${email}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    const allowedSortFields = ['name', 'email', 'address'];
    const order = [];
    if (sortBy && allowedSortFields.includes(sortBy)) {
      order.push([sortBy, sortOrder === 'desc' ? 'DESC' : 'ASC']);
    }
    const stores = await Store.findAll({ where, order, raw: true });
    const storeIds = stores.map(s => s.id);
    const ratings = await Rating.findAll({ where: { storeId: storeIds }, raw: true });
    const avgMap = {};
    ratings.forEach(r => {
      if (!avgMap[r.storeId]) avgMap[r.storeId] = { sum: 0, count: 0 };
      avgMap[r.storeId].sum += r.rating;
      avgMap[r.storeId].count += 1;
    });
    const result = stores.map(s => ({
      ...s,
      rating: avgMap[s.id] ? (avgMap[s.id].sum / avgMap[s.id].count).toFixed(1) : null,
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
