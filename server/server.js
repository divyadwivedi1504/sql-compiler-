require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { initEngine } = require('./utils/sqlEngine');

const app = express();

// CLIENT_URL can hold several origins, comma separated (no trailing slash)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''));
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      cb(new Error(`CORS blocked: ${origin}`));
    },
  })
);
app.use(express.json({ limit: '1mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/sql', require('./routes/sql'));
app.use('/api/queries', require('./routes/queries'));
app.use('/api/history', require('./routes/history'));
app.use('/api/challenges', require('./routes/challenges'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));

// 404
app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;

(async () => {
  await initEngine();
  console.log('⚡ SQL engine (SQLite via sql.js) ready');
  await connectDB();
  app.listen(PORT, () => console.log(`🚀 SQLForge server running on http://localhost:${PORT}`));
})();
