import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDatabase, FiClock, FiBookmark, FiChevronRight, FiKey, FiTrash2, FiStar, FiRefreshCw } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const tabs = [
  { id: 'schema', label: 'Schema', icon: <FiDatabase /> },
  { id: 'history', label: 'History', icon: <FiClock /> },
  { id: 'saved', label: 'Saved', icon: <FiBookmark /> },
];

const timeAgo = (d) => {
  const s = Math.floor((Date.now() - new Date(d)) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

export default function Sidebar({
  schema, history, saved, user,
  onPickTable, onLoadSql, onDeleteSaved, onToggleFav, onClearHistory, onRefreshSchema,
}) {
  const [tab, setTab] = useState('schema');
  const [expanded, setExpanded] = useState({});

  return (
    <aside className="sidebar card">
      <div className="side-tabs">
        {tabs.map((t) => (
          <button key={t.id} className={`side-tab ${tab === t.id ? 'active' : ''}`} onClick={() => setTab(t.id)}>
            {t.icon} <span>{t.label}</span>
            {tab === t.id && <motion.span layoutId="side-tab-ind" className="side-tab-ind" />}
          </button>
        ))}
      </div>

      <div className="side-body">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}>
            {tab === 'schema' && (
              <>
                <div className="side-title">
                  Tables <span className="pill">{schema.length}</span>
                  <button className="icon-btn" title="Refresh" onClick={onRefreshSchema}><FiRefreshCw /></button>
                </div>
                {schema.map((t, i) => (
                  <motion.div key={t.name} className="table-item" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
                    <div className="table-row">
                      <button className="table-toggle" onClick={() => setExpanded((e) => ({ ...e, [t.name]: !e[t.name] }))}>
                        <motion.span animate={{ rotate: expanded[t.name] ? 90 : 0 }}><FiChevronRight /></motion.span>
                        <FiDatabase className="text-orange" /> {t.name}
                      </button>
                      <span className="row-count" title="Run SELECT *" onClick={() => onPickTable(t.name)}>{t.rowCount} ▶</span>
                    </div>
                    <AnimatePresence>
                      {expanded[t.name] && (
                        <motion.ul className="col-list" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                          {t.columns.map((c) => (
                            <li key={c.name}>
                              {c.pk ? <FiKey className="pk" /> : <span className="dot" />}
                              <span>{c.name}</span>
                              <em>{c.type}</em>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </>
            )}

            {tab === 'history' && (
              <>
                <div className="side-title">
                  Recent runs
                  {history.length > 0 && <button className="icon-btn" title="Clear" onClick={onClearHistory}><FiTrash2 /></button>}
                </div>
                {!user && <p className="side-note">Guest history is kept in this browser. <Link to="/login">Log in</Link> to sync it.</p>}
                {history.length === 0 && <p className="side-empty">No queries yet ✨</p>}
                {history.map((h, i) => (
                  <motion.button key={h._id || i} className="hist-item" onClick={() => onLoadSql(h.sql)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <span className={`status-dot ${h.success ? 'ok' : 'bad'}`} />
                    <code>{h.sql.replace(/\s+/g, ' ').slice(0, 70)}</code>
                    <small>{timeAgo(h.createdAt)} · {h.executionTime} ms</small>
                  </motion.button>
                ))}
              </>
            )}

            {tab === 'saved' && (
              <>
                <div className="side-title">Saved queries <span className="pill">{saved.length}</span></div>
                {!user ? (
                  <p className="side-note"><Link to="/login">Log in</Link> to save your favourite queries to the cloud ☁️</p>
                ) : saved.length === 0 ? (
                  <p className="side-empty">Click “Save” in the toolbar to store a query.</p>
                ) : (
                  saved.map((q) => (
                    <motion.div key={q._id} className="saved-item" layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                      <div className="saved-top">
                        <button className="saved-title" onClick={() => onLoadSql(q.sql)}>{q.title}</button>
                        <button className={`icon-btn ${q.isFavorite ? 'fav' : ''}`} onClick={() => onToggleFav(q)}><FiStar /></button>
                        <button className="icon-btn" onClick={() => onDeleteSaved(q._id)}><FiTrash2 /></button>
                      </div>
                      {q.description && <p>{q.description}</p>}
                      <code>{q.sql.replace(/\s+/g, ' ').slice(0, 60)}</code>
                    </motion.div>
                  ))
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </aside>
  );
}
