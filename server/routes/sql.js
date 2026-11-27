const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const { getSessionDb, resetSession, execute, getSchema } = require('../utils/sqlEngine');
const { TEMPLATES } = require('../data/seed');
const History = require('../models/History');
const User = require('../models/User');

// POST /api/sql/execute  { query, sessionId }
router.post('/execute', optionalAuth, async (req, res, next) => {
  try {
    const { query, sessionId } = req.body;
    if (!query || !query.trim()) return res.status(400).json({ message: 'Query is empty' });
    if (query.length > 50000) return res.status(400).json({ message: 'Query is too long' });

    const db = getSessionDb(sessionId);
    const output = execute(db, query);

    // Save to history for logged-in users (never block the response on it)
    if (req.user) {
      History.create({
        user: req.user._id,
        sql: query,
        success: output.success,
        error: output.error?.message || null,
        executionTime: output.totalTime,
        statementCount: output.results.length,
      }).catch(() => {});
      User.updateOne({ _id: req.user._id }, { $inc: { queriesRun: 1 } }).catch(() => {});
    }

    res.json(output);
  } catch (err) {
    next(err);
  }
});

// GET /api/sql/schema?sessionId=...
router.get('/schema', (req, res) => {
  const db = getSessionDb(req.query.sessionId);
  res.json(getSchema(db));
});

// POST /api/sql/reset { sessionId }
router.post('/reset', (req, res) => {
  resetSession(req.body.sessionId);
  res.json({ message: 'Database reset to sample data' });
});

// GET /api/sql/templates
router.get('/templates', (req, res) => res.json(TEMPLATES));

module.exports = router;
