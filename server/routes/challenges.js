const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const challenges = require('../data/challenges');
const { freshDb, execute } = require('../utils/sqlEngine');
const User = require('../models/User');

// GET /api/challenges - list without solutions
router.get('/', (req, res) => {
  res.json(challenges.map(({ solution, ...rest }) => rest));
});

// Turn a result into comparable rows (column names ignored, values compared)
const normalize = (result, ordered) => {
  const rows = result.rows.map((r) => JSON.stringify(r.map((v) => (typeof v === 'number' ? +v.toFixed(4) : v))));
  return ordered ? rows : rows.sort();
};

// POST /api/challenges/:id/check { query }
router.post('/:id/check', optionalAuth, async (req, res, next) => {
  try {
    const ch = challenges.find((c) => c.id === req.params.id);
    if (!ch) return res.status(404).json({ message: 'Challenge not found' });
    const { query } = req.body;
    if (!query || !query.trim()) return res.status(400).json({ message: 'Write a query first' });

    const userDb = freshDb();
    const solDb = freshDb();
    const userOut = execute(userDb, query);
    const solOut = execute(solDb, ch.solution);
    userDb.close();
    solDb.close();

    if (!userOut.success) {
      return res.json({ correct: false, error: userOut.error, message: 'Your query has an error.' });
    }
    const userTable = [...userOut.results].reverse().find((r) => r.type === 'table');
    const expected = solOut.results.find((r) => r.type === 'table');
    if (!userTable) return res.json({ correct: false, message: 'Your query did not return any rows. Use SELECT.' });

    let correct = userTable.columns.length === expected.columns.length;
    if (correct) {
      const a = normalize(userTable, ch.ordered);
      const b = normalize(expected, ch.ordered);
      correct = a.length === b.length && a.every((row, i) => row === b[i]);
    }

    if (correct && req.user && !req.user.solvedChallenges.includes(ch.id)) {
      req.user.solvedChallenges.push(ch.id);
      await req.user.save();
    }

    res.json({
      correct,
      message: correct ? `Correct! +${ch.points} points 🎉` : 'Not quite — compare your output with the expected output.',
      yourResult: userTable,
      expected: correct ? null : { columns: expected.columns, rows: expected.rows.slice(0, 20), rowCount: expected.rowCount },
    });
  } catch (err) { next(err); }
});

module.exports = router;
