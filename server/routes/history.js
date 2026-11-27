const router = require('express').Router();
const { protect } = require('../middleware/auth');
const History = require('../models/History');

router.use(protect);

// GET /api/history  - last 50 runs
router.get('/', async (req, res, next) => {
  try {
    const list = await History.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json(list);
  } catch (err) { next(err); }
});

// DELETE /api/history  - clear all
router.delete('/', async (req, res, next) => {
  try {
    await History.deleteMany({ user: req.user._id });
    res.json({ message: 'History cleared' });
  } catch (err) { next(err); }
});

module.exports = router;
