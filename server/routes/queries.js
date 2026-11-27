const router = require('express').Router();
const { protect } = require('../middleware/auth');
const Query = require('../models/Query');

router.use(protect);

// GET /api/queries  - all saved queries of the user
router.get('/', async (req, res, next) => {
  try {
    const list = await Query.find({ user: req.user._id }).sort({ isFavorite: -1, updatedAt: -1 });
    res.json(list);
  } catch (err) { next(err); }
});

// POST /api/queries  { title, sql, description }
router.post('/', async (req, res, next) => {
  try {
    const { title, sql, description } = req.body;
    if (!title || !sql) return res.status(400).json({ message: 'Title and SQL are required' });
    const q = await Query.create({ user: req.user._id, title, sql, description });
    res.status(201).json(q);
  } catch (err) { next(err); }
});

// PUT /api/queries/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { title, sql, description, isFavorite } = req.body;
    const q = await Query.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { ...(title !== undefined && { title }), ...(sql !== undefined && { sql }),
                ...(description !== undefined && { description }), ...(isFavorite !== undefined && { isFavorite }) } },
      { new: true }
    );
    if (!q) return res.status(404).json({ message: 'Query not found' });
    res.json(q);
  } catch (err) { next(err); }
});

// DELETE /api/queries/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const q = await Query.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!q) return res.status(404).json({ message: 'Query not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
