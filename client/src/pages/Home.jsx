import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlay, FiZap, FiDatabase, FiAward, FiSave, FiDownload, FiCpu, FiArrowRight, FiCode } from 'react-icons/fi';

const DEMO_SQL = `SELECT name, salary
FROM employees
WHERE salary > 100000
ORDER BY salary DESC;`;

const DEMO_ROWS = [
  ['Aarav Sharma', '145000'],
  ['Priya Patel', '120000'],
  ['Meera Joshi', '112000'],
  ['Dev Malhotra', '105000'],
];

const features = [
  { icon: <FiZap />, title: 'Instant Execution', text: 'Real SQLite engine runs your queries in milliseconds with per-statement timing.' },
  { icon: <FiCode />, title: 'Smart Editor', text: 'Syntax highlighting, autocomplete for tables & columns, formatting and shortcuts.' },
  { icon: <FiDatabase />, title: 'Live Schema Explorer', text: 'See every table, column and key. Tables you CREATE appear instantly.' },
  { icon: <FiAward />, title: 'SQL Challenges', text: 'Practice with graded problems from easy to hard and earn points.' },
  { icon: <FiSave />, title: 'Save & History', text: 'Store favourite snippets in MongoDB and revisit every query you ran.' },
  { icon: <FiDownload />, title: 'Export Results', text: 'Download any result set as CSV with one click.' },
];

// Types the demo SQL letter by letter
function useTypewriter(text, speed = 35) {
  const [out, setOut] = useState('');
  useEffect(() => {
    let i = 0;
    let timer;
    const tick = () => {
      i++;
      setOut(text.slice(0, i));
      if (i < text.length) timer = setTimeout(tick, speed);
      else timer = setTimeout(() => { i = 0; tick(); }, 4000);
    };
    timer = setTimeout(tick, 600);
    return () => clearTimeout(timer);
  }, [text, speed]);
  return out;
}

const highlight = (code) =>
  code.split(/(\b(?:SELECT|FROM|WHERE|ORDER BY|DESC)\b|\d+)/g).map((part, i) =>
    /^(SELECT|FROM|WHERE|ORDER BY|DESC)$/.test(part) ? <span key={i} className="kw">{part}</span>
      : /^\d+$/.test(part) ? <span key={i} className="nm">{part}</span>
      : part
  );

export default function Home() {
  const typed = useTypewriter(DEMO_SQL);
  const done = typed.length === DEMO_SQL.length;

  return (
    <main className="home">
      <section className="hero">
        <motion.div className="hero-text" initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
          <motion.span className="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }}>
            <FiCpu /> Powered by MERN + SQLite
          </motion.span>
          <h1>
            Write. Run.<br />
            <span className="gradient-text">Master SQL.</span>
          </h1>
          <p className="lead">
            SQLForge is a blazing-fast online SQL compiler with a live sample database, smart editor,
            schema explorer and practice challenges — all in your browser.
          </p>
          <div className="hero-cta">
            <Link to="/compiler" className="btn btn-primary btn-lg pulse">
              <FiPlay /> Start Coding
            </Link>
            <Link to="/challenges" className="btn btn-outline btn-lg">
              Try Challenges <FiArrowRight />
            </Link>
          </div>
          <div className="stats">
            {[['6', 'Sample tables'], ['8', 'Challenges'], ['<5ms', 'Avg. run time']].map(([n, l], i) => (
              <motion.div key={l} className="stat" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.15 }}>
                <strong>{n}</strong>
                <span>{l}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div className="hero-demo" initial={{ opacity: 0, y: 40, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.8, delay: 0.2 }}>
          <div className="demo-window card">
            <div className="window-bar">
              <span className="dot-r" /><span className="dot-y" /><span className="dot-g" />
              <span className="window-title">query.sql</span>
            </div>
            <pre className="demo-code">{highlight(typed)}<span className="caret">▍</span></pre>
            <div className="demo-results">
              {done ? (
                <table>
                  <thead><tr><th>name</th><th>salary</th></tr></thead>
                  <tbody>
                    {DEMO_ROWS.map((r, i) => (
                      <motion.tr key={r[0]} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.12 }}>
                        <td>{r[0]}</td><td className="num-cell">{r[1]}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="demo-wait"><span className="spinner" /> waiting for query…</div>
              )}
            </div>
          </div>
          <motion.div className="floating-chip chip-1" animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 3 }}>⚡ 1.2 ms</motion.div>
          <motion.div className="floating-chip chip-2" animate={{ y: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 3.5 }}>✅ 4 rows</motion.div>
        </motion.div>
      </section>

      <section className="features">
        <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          Everything you need to <span className="gradient-text">learn & build</span>
        </motion.h2>
        <div className="feature-grid">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature card"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -8 }}
            >
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <motion.section className="cta-band" initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}>
        <h2>Ready to forge your first query?</h2>
        <p>No setup. No installation. Just SQL.</p>
        <Link to="/compiler" className="btn btn-white btn-lg"><FiPlay /> Open Compiler</Link>
      </motion.section>

      <footer className="footer">Built with ❤️ using MongoDB · Express · React · Node.js — SQLForge © {new Date().getFullYear()}</footer>
    </main>
  );
}
