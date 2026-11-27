import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiDatabase, FiMenu, FiX, FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/', label: 'Home' },
  { to: '/compiler', label: 'Compiler' },
  { to: '/challenges', label: 'Challenges' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <motion.nav className="navbar" initial={{ y: -70 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 120 }}>
      <Link to="/" className="brand">
        <motion.span className="brand-icon" whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }}>
          <FiDatabase />
        </motion.span>
        SQL<span className="text-orange">Forge</span>
      </Link>

      <div className={`nav-links ${open ? 'open' : ''}`}>
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end onClick={() => setOpen(false)} className="nav-link">
            {({ isActive }) => (
              <>
                {l.label}
                {isActive && <motion.span layoutId="nav-underline" className="nav-underline" />}
              </>
            )}
          </NavLink>
        ))}

        {user ? (
          <div className="nav-user">
            <Link to="/profile" className="avatar" title="Profile" onClick={() => setOpen(false)}>
              {user.name?.[0]?.toUpperCase() || <FiUser />}
            </Link>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <FiLogOut /> Logout
            </button>
          </div>
        ) : (
          <div className="nav-user">
            <Link to="/login" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setOpen(false)}>Sign up</Link>
          </div>
        )}
      </div>

      <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Menu">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={open ? 'x' : 'm'} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
            {open ? <FiX /> : <FiMenu />}
          </motion.span>
        </AnimatePresence>
      </button>
    </motion.nav>
  );
}
