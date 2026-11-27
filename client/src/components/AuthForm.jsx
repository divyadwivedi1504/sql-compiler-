import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser, FiDatabase } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api/axios';

// Shared form for Login and Register pages
export default function AuthForm({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
      toast.success(isLogin ? 'Welcome back! 👋' : 'Account created 🎉');
      navigate('/compiler');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <motion.form
        className="auth-card card"
        onSubmit={submit}
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      >
        <motion.div className="auth-logo" animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
          <FiDatabase />
        </motion.div>
        <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
        <p className="muted">{isLogin ? 'Log in to sync your queries & progress' : 'Save queries, track history and earn points'}</p>

        {!isLogin && (
          <div className="input-icon">
            <FiUser />
            <input className="input" placeholder="Full name" value={form.name} onChange={set('name')} required />
          </div>
        )}
        <div className="input-icon">
          <FiMail />
          <input className="input" type="email" placeholder="Email" value={form.email} onChange={set('email')} required />
        </div>
        <div className="input-icon">
          <FiLock />
          <input className="input" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set('password')} required minLength={6} />
        </div>

        <motion.button className="btn btn-primary full btn-lg" disabled={loading} whileTap={{ scale: 0.97 }}>
          {loading ? <span className="spinner white" /> : isLogin ? 'Log in' : 'Sign up'}
        </motion.button>

        <p className="auth-switch">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link to={isLogin ? '/register' : '/login'}>{isLogin ? 'Sign up' : 'Log in'}</Link>
        </p>
      </motion.form>
    </main>
  );
}
