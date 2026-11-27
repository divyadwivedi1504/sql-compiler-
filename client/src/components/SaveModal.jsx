import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSave, FiX } from 'react-icons/fi';

export default function SaveModal({ open, onClose, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title, description });
    setTitle('');
    setDescription('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.form
            className="modal card"
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.8, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            <div className="modal-head">
              <h3><FiSave className="text-orange" /> Save query</h3>
              <button type="button" className="icon-btn" onClick={onClose}><FiX /></button>
            </div>
            <label>Title</label>
            <input className="input" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Top paid employees" />
            <label>Description (optional)</label>
            <textarea className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What does this query do?" />
            <button className="btn btn-primary full" type="submit">Save to my library</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
