import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCheckCircle, FiAlertTriangle, FiClock, FiDownload, FiTerminal, FiZap } from 'react-icons/fi';
import ResultTable from './ResultTable';

const toCSV = (columns, rows) => {
  const esc = (v) => (v === null ? '' : `"${String(v).replace(/"/g, '""')}"`);
  return [columns.map(esc).join(','), ...rows.map((r) => r.map(esc).join(','))].join('\n');
};

export default function ResultsPanel({ output, running }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (output?.results?.length) {
      // jump to the last result that has rows
      const lastTable = output.results.map((r) => r.type).lastIndexOf('table');
      setActive(lastTable >= 0 ? lastTable : output.results.length - 1);
    } else setActive(0);
  }, [output]);

  const exportCSV = () => {
    const r = output.results[active];
    const blob = new Blob([toCSV(r.columns, r.rows)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `sqlforge-result-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (running) {
    return (
      <div className="results-empty">
        <div className="runner">
          {[0, 1, 2, 3].map((i) => (
            <motion.span key={i} className="runner-bar" animate={{ scaleY: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.12 }} />
          ))}
        </div>
        <p>Compiling & executing…</p>
      </div>
    );
  }

  if (!output) {
    return (
      <div className="results-empty">
        <motion.div className="empty-icon" animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 2.4 }}>
          <FiTerminal />
        </motion.div>
        <p>Run a query to see results here</p>
        <span className="kbd-hint"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> to run</span>
      </div>
    );
  }

  const current = output.results[active];

  return (
    <div className="results">
      <div className="results-head">
        <div className="results-tabs">
          {output.results.map((r, i) => (
            <button key={i} className={`res-tab ${i === active ? 'active' : ''}`} onClick={() => setActive(i)}>
              {r.type === 'table' ? `Result ${i + 1}` : `Msg ${i + 1}`}
              {r.type === 'table' && <span className="pill">{r.rowCount}</span>}
              {i === active && <motion.span layoutId="res-tab-bg" className="res-tab-bg" />}
            </button>
          ))}
          {output.error && <span className="res-tab error-tab"><FiAlertTriangle /> Error</span>}
        </div>
        <div className="results-meta">
          <span className="meta-chip"><FiClock /> {output.totalTime} ms</span>
          <span className={`meta-chip ${output.success ? 'ok' : 'bad'}`}>
            {output.success ? <FiCheckCircle /> : <FiAlertTriangle />} {output.success ? 'Success' : 'Failed'}
          </span>
          {current?.type === 'table' && (
            <button className="btn btn-ghost btn-xs" onClick={exportCSV}><FiDownload /> CSV</button>
          )}
        </div>
      </div>

      <div className="results-body">
        <AnimatePresence mode="wait">
          {output.error && (
            <motion.div
              key="err"
              className="error-card"
              initial={{ opacity: 0, x: 0 }}
              animate={{ opacity: 1, x: [0, -10, 10, -6, 6, 0] }}
              transition={{ duration: 0.45 }}
            >
              <FiAlertTriangle className="error-icon" />
              <div>
                <strong>SQL Error</strong>
                <p>{output.error.message}</p>
                {output.error.statement && <code>{output.error.statement}</code>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {current && (
          <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {current.type === 'table' ? (
              <>
                <div className="result-info">
                  <FiZap /> {current.rowCount} row(s) in {current.time} ms
                  {current.truncated && <span className="warn"> · showing first 1000 rows</span>}
                </div>
                <ResultTable columns={current.columns} rows={current.rows} />
              </>
            ) : (
              <div className="message-card">
                <FiCheckCircle /> {current.message} <span className="muted">({current.time} ms)</span>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
