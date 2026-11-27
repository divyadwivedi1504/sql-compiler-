import { motion } from 'framer-motion';

// Animated data grid used by the compiler and the challenges page
export default function ResultTable({ columns, rows, maxAnimated = 40 }) {
  return (
    <div className="table-wrap">
      <table className="result-table">
        <thead>
          <tr>
            <th className="row-num">#</th>
            {columns.map((c, i) => <th key={i}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <motion.tr
              key={i}
              initial={i < maxAnimated ? { opacity: 0, x: -12 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: Math.min(i, maxAnimated) * 0.02 }}
            >
              <td className="row-num">{i + 1}</td>
              {row.map((v, j) => (
                <td key={j} className={v === null ? 'null-cell' : typeof v === 'number' ? 'num-cell' : ''}>
                  {v === null ? 'NULL' : String(v)}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div className="empty-rows">Query returned 0 rows</div>}
    </div>
  );
}
