import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { format } from 'sql-formatter';
import {
  FiPlay, FiAlignLeft, FiSave, FiTrash2, FiRotateCcw, FiCopy, FiLayers, FiMinus, FiPlus, FiChevronDown,
} from 'react-icons/fi';
import api, { getSessionId, errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SqlEditor from '../components/SqlEditor';
import ResultsPanel from '../components/ResultsPanel';
import Sidebar from '../components/Sidebar';
import SaveModal from '../components/SaveModal';

const DEFAULT_SQL = `-- Welcome to SQLForge 🔥
-- Press Ctrl + Enter to run. Select some text to run only that part.

SELECT e.name, d.name AS department, e.salary
FROM employees e
JOIN departments d ON d.id = e.department_id
ORDER BY e.salary DESC
LIMIT 5;
`;

const LOCAL_HISTORY = 'sqlforge_local_history';
const readLocalHistory = () => {
  try { return JSON.parse(localStorage.getItem(LOCAL_HISTORY)) || []; } catch { return []; }
};

export default function Compiler() {
  const { user } = useAuth();
  const sessionId = getSessionId();
  const editorRef = useRef(null);

  const [sql, setSql] = useState(() => localStorage.getItem('sqlforge_draft') || DEFAULT_SQL);
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [schema, setSchema] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [history, setHistory] = useState([]);
  const [saved, setSaved] = useState([]);
  const [fontSize, setFontSize] = useState(15);
  const [saveOpen, setSaveOpen] = useState(false);
  const [tplOpen, setTplOpen] = useState(false);

  // Persist draft
  useEffect(() => { localStorage.setItem('sqlforge_draft', sql); }, [sql]);

  const loadSchema = useCallback(async () => {
    try {
      const { data } = await api.get('/sql/schema', { params: { sessionId } });
      setSchema(data);
    } catch {
      toast.error('Cannot reach the server. Is the backend running on port 5000?');
    }
  }, [sessionId]);

  const loadHistory = useCallback(async () => {
    if (!user) return setHistory(readLocalHistory());
    try { setHistory((await api.get('/history')).data); } catch { /* ignore */ }
  }, [user]);

  const loadSaved = useCallback(async () => {
    if (!user) return setSaved([]);
    try { setSaved((await api.get('/queries')).data); } catch { /* ignore */ }
  }, [user]);

  useEffect(() => {
    loadSchema();
    api.get('/sql/templates').then((r) => setTemplates(r.data)).catch(() => {});
  }, [loadSchema]);

  useEffect(() => { loadHistory(); loadSaved(); }, [loadHistory, loadSaved]);

  const getQueryToRun = () => {
    const ed = editorRef.current;
    if (ed) {
      const sel = ed.getSelection();
      const text = sel && ed.getModel().getValueInRange(sel);
      if (text && text.trim()) return text;
    }
    return sql;
  };

  const run = async () => {
    const query = getQueryToRun();
    if (!query.trim()) return toast.error('Write a query first');
    setRunning(true);
    try {
      const [{ data }] = await Promise.all([
        api.post('/sql/execute', { query, sessionId }),
        new Promise((r) => setTimeout(r, 350)), // tiny delay so the animation is visible
      ]);
      setOutput(data);
      if (data.success) toast.success(`Executed ${data.results.length} statement(s)`);
      else toast.error('Query failed');

      if (!user) {
        const entry = { sql: query, success: data.success, executionTime: data.totalTime, createdAt: new Date().toISOString() };
        const next = [entry, ...readLocalHistory()].slice(0, 30);
        localStorage.setItem(LOCAL_HISTORY, JSON.stringify(next));
        setHistory(next);
      } else {
        setTimeout(loadHistory, 300);
      }
      // schema may have changed (CREATE / DROP / INSERT)
      if (/\b(create|drop|alter|insert|delete|update)\b/i.test(query)) loadSchema();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setRunning(false);
    }
  };

  const formatSql = () => {
    try {
      setSql(format(sql, { language: 'sqlite', keywordCase: 'upper' }));
      toast.success('Formatted ✨');
    } catch {
      toast.error('Could not format — check your syntax');
    }
  };

  const resetDb = async () => {
    await api.post('/sql/reset', { sessionId });
    await loadSchema();
    setOutput(null);
    toast.success('Database reset to sample data');
  };

  const saveQuery = async ({ title, description }) => {
    try {
      await api.post('/queries', { title, description, sql });
      toast.success('Saved to your library');
      setSaveOpen(false);
      loadSaved();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const openSave = () => {
    if (!user) return toast('Log in to save queries', { icon: '🔒' });
    setSaveOpen(true);
  };

  const deleteSaved = async (id) => {
    await api.delete(`/queries/${id}`);
    setSaved((s) => s.filter((q) => q._id !== id));
    toast.success('Deleted');
  };

  const toggleFav = async (q) => {
    const { data } = await api.put(`/queries/${q._id}`, { isFavorite: !q.isFavorite });
    setSaved((s) => s.map((x) => (x._id === q._id ? data : x)));
  };

  const clearHistory = async () => {
    if (user) await api.delete('/history');
    else localStorage.removeItem(LOCAL_HISTORY);
    setHistory([]);
    toast.success('History cleared');
  };

  const copySql = () => {
    navigator.clipboard.writeText(sql);
    toast.success('Copied to clipboard');
  };

  return (
    <main className="compiler">
      <Sidebar
        schema={schema}
        history={history}
        saved={saved}
        user={user}
        onPickTable={(t) => setSql(`SELECT * FROM ${t} LIMIT 20;`)}
        onLoadSql={(s) => { setSql(s); toast('Loaded into editor', { icon: '📥' }); }}
        onDeleteSaved={deleteSaved}
        onToggleFav={toggleFav}
        onClearHistory={clearHistory}
        onRefreshSchema={loadSchema}
      />

      <section className="workspace">
        <div className="toolbar card">
          <motion.button className="btn btn-primary run-btn" onClick={run} disabled={running} whileTap={{ scale: 0.94 }} whileHover={{ scale: 1.03 }}>
            {running ? <span className="spinner white" /> : <FiPlay />} {running ? 'Running' : 'Run'}
          </motion.button>

          <div className="tpl-wrap">
            <button className="btn btn-ghost" onClick={() => setTplOpen((o) => !o)}>
              <FiLayers /> Templates <FiChevronDown />
            </button>
            <AnimatePresence>
              {tplOpen && (
                <motion.div className="tpl-menu card" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }}>
                  {templates.map((t) => (
                    <button key={t.name} onClick={() => { setSql(t.sql); setTplOpen(false); }}>
                      <span>{t.icon}</span> {t.name}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button className="btn btn-ghost" onClick={formatSql} title="Ctrl+Shift+F"><FiAlignLeft /> <span className="hide-sm">Format</span></button>
          <button className="btn btn-ghost" onClick={openSave}><FiSave /> <span className="hide-sm">Save</span></button>
          <button className="btn btn-ghost" onClick={copySql}><FiCopy /> <span className="hide-sm">Copy</span></button>
          <button className="btn btn-ghost" onClick={() => setSql('')}><FiTrash2 /> <span className="hide-sm">Clear</span></button>
          <button className="btn btn-ghost" onClick={resetDb} title="Restore sample database"><FiRotateCcw /> <span className="hide-sm">Reset DB</span></button>

          <div className="font-ctrl">
            <button className="icon-btn" onClick={() => setFontSize((f) => Math.max(11, f - 1))}><FiMinus /></button>
            <span>{fontSize}px</span>
            <button className="icon-btn" onClick={() => setFontSize((f) => Math.min(24, f + 1))}><FiPlus /></button>
          </div>
        </div>

        <div className="editor-card card">
          <div className="window-bar">
            <span className="dot-r" /><span className="dot-y" /><span className="dot-g" />
            <span className="window-title">playground.sql</span>
            <span className="kbd-hint right"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> run</span>
          </div>
          <div className="editor-body">
            <SqlEditor value={sql} onChange={setSql} onRun={run} onFormat={formatSql} schema={schema} fontSize={fontSize} editorRef={editorRef} />
          </div>
        </div>

        <div className="results-card card">
          <ResultsPanel output={output} running={running} />
        </div>
      </section>

      <SaveModal open={saveOpen} onClose={() => setSaveOpen(false)} onSave={saveQuery} />
    </main>
  );
}
