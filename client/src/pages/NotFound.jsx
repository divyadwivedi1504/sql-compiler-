import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <main className="center-page">
      <motion.h1 className="gradient-text huge" animate={{ rotate: [0, -3, 3, 0] }} transition={{ repeat: Infinity, duration: 3 }}>404</motion.h1>
      <p className="muted">SELECT page FROM site WHERE exists = true; → 0 rows</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </main>
  );
}
