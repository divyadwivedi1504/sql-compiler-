import { useMemo } from 'react';
import { motion } from 'framer-motion';

const colors = ['#FF6B00', '#FF9A4D', '#FFC08A', '#FFFFFF', '#FDBA74', '#EA580C'];

// Lightweight confetti burst shown when a challenge is solved
export default function Confetti() {
  const pieces = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        x: (Math.random() - 0.5) * 900,
        y: Math.random() * -500 - 100,
        rotate: Math.random() * 720,
        color: colors[i % colors.length],
        round: i % 3 === 0,
      })),
    []
  );

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="confetti-piece"
          style={{ background: p.color, borderRadius: p.round ? '50%' : '2px' }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 900], opacity: [1, 1, 0], rotate: p.rotate }}
          transition={{ duration: 2.4, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
