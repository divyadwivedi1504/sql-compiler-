import { Navigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiAward, FiPlay, FiCalendar, FiMail } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, loading } = useAuth();
  if (loading) return <div className="center-page"><span className="spinner" /></div>;
  if (!user) return <Navigate to="/login" />;

  const cards = [
    { icon: <FiPlay />, label: 'Queries run', value: user.queriesRun || 0 },
    { icon: <FiAward />, label: 'Challenges solved', value: user.solvedChallenges?.length || 0 },
    { icon: <FiCalendar />, label: 'Member since', value: new Date(user.createdAt).toLocaleDateString() },
  ];

  return (
    <main className="profile">
      <motion.div className="profile-head card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <motion.div className="big-avatar" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
          {user.name[0].toUpperCase()}
        </motion.div>
        <div>
          <h2>{user.name}</h2>
          <p className="muted"><FiMail /> {user.email}</p>
        </div>
      </motion.div>

      <div className="profile-stats">
        {cards.map((c, i) => (
          <motion.div key={c.label} className="card stat-card" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i + 0.2 }} whileHover={{ y: -6 }}>
            <div className="feature-icon">{c.icon}</div>
            <strong>{c.value}</strong>
            <span>{c.label}</span>
          </motion.div>
        ))}
      </div>

      <div className="profile-actions">
        <Link to="/compiler" className="btn btn-primary">Open Compiler</Link>
        <Link to="/challenges" className="btn btn-outline">Continue Challenges</Link>
      </div>
    </main>
  );
}
