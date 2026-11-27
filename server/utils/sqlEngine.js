// SQL engine: real SQLite compiled to WebAssembly (sql.js), running inside Node.
// Each browser gets its own "playground session" so tables you CREATE persist
// between runs until you reset (or 30 minutes of inactivity).
const initSqlJs = require('sql.js');
const { performance } = require('perf_hooks');
const { SEED_SQL } = require('../data/seed');

let SQL = null;
const sessions = new Map(); // sessionId -> { db, lastUsed }

const MAX_ROWS = 1000;
const SESSION_TTL = 30 * 60 * 1000;
const MAX_SESSIONS = 500;

async function initEngine() {
  SQL = await initSqlJs();
  // Clean up idle sessions every 5 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [id, s] of sessions) {
      if (now - s.lastUsed > SESSION_TTL) {
        s.db.close();
        sessions.delete(id);
      }
    }
  }, 5 * 60 * 1000).unref();
}

function freshDb() {
  const db = new SQL.Database();
  db.run(SEED_SQL);
  return db;
}

function getSessionDb(sessionId) {
  if (!sessionId) return freshDb();
  let s = sessions.get(sessionId);
  if (!s) {
    if (sessions.size >= MAX_SESSIONS) {
      // evict the oldest session
      const oldest = [...sessions.entries()].sort((a, b) => a[1].lastUsed - b[1].lastUsed)[0];
      oldest[1].db.close();
      sessions.delete(oldest[0]);
    }
    s = { db: freshDb(), lastUsed: Date.now() };
    sessions.set(sessionId, s);
  }
  s.lastUsed = Date.now();
  return s.db;
}

function resetSession(sessionId) {
  const s = sessions.get(sessionId);
  if (s) {
    s.db.close();
    sessions.delete(sessionId);
  }
}

// Runs every statement in `sql` one by one and collects a result for each.
function execute(db, sql) {
  const results = [];
  const start = performance.now();
  let error = null;
  let currentSql = '';

  try {
    for (const stmt of db.iterateStatements(sql)) {
      const t0 = performance.now();
      currentSql = stmt.getSQL();
      const columns = stmt.getColumnNames();
      const rows = [];
      let truncated = false;

      while (stmt.step()) {
        if (rows.length >= MAX_ROWS) {
          truncated = true;
          break;
        }
        if (columns.length) rows.push(stmt.get());
      }
      stmt.free();

      const time = +(performance.now() - t0).toFixed(2);
      if (columns.length) {
        results.push({ type: 'table', sql: currentSql, columns, rows, rowCount: rows.length, truncated, time });
      } else {
        const affected = db.getRowsModified();
        const verb = currentSql.trim().split(/\s+/)[0].toUpperCase();
        results.push({
          type: 'message',
          sql: currentSql,
          message: ['INSERT', 'UPDATE', 'DELETE', 'REPLACE'].includes(verb)
            ? `${verb} OK — ${affected} row(s) affected`
            : `${verb} executed successfully`,
          time,
        });
      }
    }
  } catch (e) {
    error = { message: e.message, statement: currentSql || null };
  }

  return {
    success: !error,
    results,
    error,
    totalTime: +(performance.now() - start).toFixed(2),
  };
}

function getSchema(db) {
  const tables = db.exec(
    "SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name"
  );
  if (!tables.length) return [];
  return tables[0].values.map(([name, type]) => {
    const safe = String(name).replace(/"/g, '""');
    const info = db.exec(`PRAGMA table_info("${safe}")`);
    const count = db.exec(`SELECT COUNT(*) FROM "${safe}"`);
    const columns = info.length
      ? info[0].values.map((c) => ({ name: c[1], type: c[2] || 'ANY', notNull: !!c[3], pk: !!c[5] }))
      : [];
    return { name, type, columns, rowCount: count.length ? count[0].values[0][0] : 0 };
  });
}

module.exports = { initEngine, freshDb, getSessionDb, resetSession, execute, getSchema };
