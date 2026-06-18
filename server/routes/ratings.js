const { Router } = require('express');
const { Rating, Store } = require('../models');
const auth = require('../middleware/auth');

const router = Router();

router.post('/', auth(['normal', 'admin']), async (req, res) => {
  try {
    const { storeId, rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }
    const store = await Store.findByPk(storeId);
    if (!store) return res.status(404).json({ message: 'Store not found' });
    const existing = await Rating.findOne({ where: { storeId, userId: req.user.id } });
    if (existing) {
      existing.rating = rating;
      await existing.save();
      return res.json({ message: 'Rating updated' });
    }
    await Rating.create({ storeId, userId: req.user.id, rating });
    res.status(201).json({ message: 'Rating submitted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', auth(['normal', 'store_owner', 'admin']), async (req, res) => {
  try {
    const ratings = await Rating.findAll({
      where: { userId: req.user.id },
      include: [{ model: Store, attributes: ['name'] }],
    });
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
