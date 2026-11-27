import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiCheck, FiPlay, FiHelpCircle, FiAward, FiX } from 'react-icons/fi';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SqlEditor from '../components/SqlEditor';
import ResultTable from '../components/ResultTable';
import Confetti from '../components/Confetti';

const LOCAL_SOLVED = 'sqlforge_solved';

export default function Challenges() {
  const { user, refreshUser } = useAuth();
  const [list, setList] = useState([]);
  const [current, setCurrent] = useState(null);
  const [code, setCode] = useState({});
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const [localSolved, setLocalSolved] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LOCAL_SOLVED)) || []; } catch { return []; }
  });

  const solved = user ? user.solvedChallenges || [] : localSolved;

  useEffect(() => {
    api.get('/challenges')
      .then(({ data }) => { setList(data); setCurrent(data[0]); })
      .catch(() => toast.error('Cannot load challenges — is the server running?'));
  }, []);

  const select = (c) => {
    setCurrent(c);
    setResult(null);
    setShowHint(false);
  };

  const query = current ? code[current.id] ?? '-- Write your answer here\n' : '';

  const check = async () => {
    if (!current) return;
    setChecking(true);
    try {
      const { data } = await api.post(`/challenges/${current.id}/check`, { query });
      setResult(data);
      if (data.correct) {
        setCelebrate(true);
        setTimeout(() => setCelebrate(false), 2600);
        toast.success(data.message);
        if (user) refreshUser();
        else if (!localSolved.includes(current.id)) {
          const next = [...localSolved, current.id];
          setLocalSolved(next);
          localStorage.setItem(LOCAL_SOLVED, JSON.stringify(next));
        }
      }
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setChecking(false);
    }
  };

  const totalPoints = list.filter((c) => solved.includes(c.id)).reduce((s, c) => s + c.points, 0);
  const progress = list.length ? (solved.filter((id) => list.some((c) => c.id === id)).length / list.length) * 100 : 0;

  return (
    <main className="challenges">
      {celebrate && <Confetti />}

      <aside className="ch-list card">
        <div className="ch-score">
          <FiAward className="text-orange" />
          <div>
            <strong>{totalPoints} pts</strong>
            <span>{solved.length} / {list.length} solved</span>
          </div>
        </div>
        <div className="progress"><motion.div className="progress-fill" animate={{ width: `${progress}%` }} transition={{ duration: 0.8 }} /></div>

        {list.map((c, i) => (
          <motion.button
            key={c.id}
            className={`ch-item ${current?.id === c.id ? 'active' : ''}`}
            onClick={() => select(c)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ x: 4 }}
          >
            <span className={`ch-check ${solved.includes(c.id) ? 'done' : ''}`}>{solved.includes(c.id) ? <FiCheck /> : i + 1}</span>
            <span className="ch-name">{c.title}</span>
            <span className={`diff diff-${c.difficulty.toLowerCase()}`}>{c.difficulty}</span>
          </motion.button>
        ))}
      </aside>

      {current && (
        <section className="ch-main">
          <AnimatePresence mode="wait">
            <motion.div key={current.id} className="ch-prompt card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
              <div className="ch-prompt-head">
                <h2>{current.title}</h2>
                <span className={`diff diff-${current.difficulty.toLowerCase()}`}>{current.difficulty}</span>
                <span className="pill">{current.points} pts</span>
              </div>
              <p>{current.prompt}</p>
              <p className="muted small">Tables: employees, departments, customers, products, orders, order_items</p>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowHint((h) => !h)}><FiHelpCircle /> {showHint ? 'Hide hint' : 'Show hint'}</button>
              <AnimatePresence>
                {showHint && (
                  <motion.div className="hint" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    💡 {current.hint}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          <div className="editor-card card ch-editor">
            <div className="window-bar">
              <span className="dot-r" /><span className="dot-y" /><span className="dot-g" />
              <span className="window-title">challenge-{current.id}.sql</span>
              <motion.button className="btn btn-primary btn-sm right" onClick={check} disabled={checking} whileTap={{ scale: 0.94 }}>
                {checking ? <span className="spinner white" /> : <FiPlay />} Submit
              </motion.button>
            </div>
            <div className="editor-body">
              <SqlEditor value={query} onChange={(v) => setCode((c) => ({ ...c, [current.id]: v }))} onRun={check} />
            </div>
          </div>

          <AnimatePresence>
            {result && (
              <motion.div
                className={`ch-result card ${result.correct ? 'correct' : 'wrong'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={result.correct ? { opacity: 1, y: 0, scale: [1, 1.03, 1] } : { opacity: 1, y: 0, x: [0, -8, 8, -4, 4, 0] }}
                exit={{ opacity: 0 }}
              >
                <h3>{result.correct ? <FiCheck /> : <FiX />} {result.message}</h3>
                {result.error && <p className="error-text">{result.error.message}</p>}
                <div className="compare">
                  {result.yourResult && (
                    <div>
                      <h4>Your output</h4>
                      <ResultTable columns={result.yourResult.columns} rows={result.yourResult.rows.slice(0, 20)} maxAnimated={10} />
                    </div>
                  )}
                  {result.expected && (
                    <div>
                      <h4>Expected output</h4>
                      <ResultTable columns={result.expected.columns} rows={result.expected.rows} maxAnimated={10} />
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      )}
    </main>
  );
}
