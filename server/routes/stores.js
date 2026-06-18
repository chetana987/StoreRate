const { Router } = require('express');
const { Store, Rating, User } = require('../models');
const { Op } = require('sequelize');
const auth = require('../middleware/auth');

const router = Router();

router.get('/', async (req, res) => {
  try {
    const { name, address, user, sortBy, sortOrder } = req.query;
    const where = {};
    if (name) where.name = { [Op.like]: `%${name}%` };
    if (address) where.address = { [Op.like]: `%${address}%` };
    if (user) {
      const matchingUsers = await User.findAll({
        where: { name: { [Op.like]: `%${user}%` } },
        attributes: ['id'],
      });
      const userIds = matchingUsers.map(u => u.id);
      where.ownerId = { [Op.in]: userIds };
    }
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

router.get('/owner/dashboard', auth(['store_owner']), async (req, res) => {
  try {
    const stores = await Store.findAll({ where: { ownerId: req.user.id }, raw: true });
    const storeIds = stores.map(s => s.id);
    const ratings = await Rating.findAll({
      where: { storeId: storeIds },
      include: [{ model: User, attributes: ['id', 'name', 'email', 'address'] }],
    });
    const avgMap = {};
    const userMap = {};
    ratings.forEach(r => {
      if (!avgMap[r.storeId]) avgMap[r.storeId] = { sum: 0, count: 0 };
      avgMap[r.storeId].sum += r.rating;
      avgMap[r.storeId].count += 1;
      if (!userMap[r.storeId]) userMap[r.storeId] = [];
      userMap[r.storeId].push({
        userId: r.userId,
        name: r.User?.name,
        email: r.User?.email,
        address: r.User?.address,
        rating: r.rating,
      });
    });
    const result = stores.map(s => ({
      id: s.id,
      name: s.name,
      email: s.email,
      address: s.address,
      averageRating: avgMap[s.id] ? (avgMap[s.id].sum / avgMap[s.id].count).toFixed(1) : null,
      totalRatings: avgMap[s.id]?.count || 0,
      users: userMap[s.id] || [],
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
