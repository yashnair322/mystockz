import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlayCircle, Loader, X } from 'lucide-react';

/**
 * Asks for the TradingView ID before a demo request is sent. The backend
 * requires it (demo access is granted to that ID only), so every "Request
 * Demo" button goes through this dialog.
 *
 * Props:
 *   open         — show/hide
 *   title        — what the demo is for (script name or "the platform")
 *   initialTvId  — prefill from the user's profile
 *   submitting   — disables the form while the request is in flight
 *   error        — message to show under the input
 *   onSubmit(id) — called with the trimmed TradingView ID
 *   onClose()    — dismiss
 */
const DemoRequestModal = ({ open, title, initialTvId = '', submitting = false, error = '', onSubmit, onClose }) => {
  const [tvId, setTvId] = useState(initialTvId);
  const [localError, setLocalError] = useState('');

  // Reset the field each time the dialog opens.
  useEffect(() => {
    if (open) {
      setTvId(initialTvId || '');
      setLocalError('');
    }
  }, [open, initialTvId]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape' && !submitting) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, submitting, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const value = tvId.trim();
    if (!value) {
      setLocalError('Please enter your TradingView ID to request a demo.');
      return;
    }
    setLocalError('');
    onSubmit(value);
  };

  const shownError = localError || error;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => { if (!submitting) onClose(); }}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1600, padding: '1rem',
          }}
        >
          <motion.form
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            style={{
              width: '100%', maxWidth: '440px', background: 'rgba(15, 23, 42, 0.98)',
              border: '1px solid rgba(139, 92, 246, 0.35)', borderRadius: '16px',
              padding: '1.5rem', boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              color: 'var(--text-primary)', position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Close"
              style={{
                position: 'absolute', top: '0.9rem', right: '0.9rem', background: 'none',
                border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: 0,
              }}
            >
              <X size={20} />
            </button>

            <h3 id="demo-modal-title" style={{ margin: '0 0 0.35rem', fontWeight: 700, paddingRight: '1.5rem' }}>
              Request a free demo
            </h3>
            <p style={{ margin: '0 0 1.1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              {title ? <>For <strong style={{ color: 'var(--text-primary)' }}>{title}</strong></> : 'For the platform'}
            </p>

            <label
              htmlFor="demo-modal-tv-id"
              style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.35rem' }}
            >
              TradingView ID <span style={{ color: '#f9a8d4' }}>*</span>
            </label>
            <input
              id="demo-modal-tv-id"
              type="text"
              value={tvId}
              autoFocus
              maxLength={128}
              onChange={(e) => { setTvId(e.target.value); if (e.target.value.trim()) setLocalError(''); }}
              placeholder="e.g. your_tradingview_username"
              autoComplete="off"
              style={{
                width: '100%', padding: '0.65rem 0.85rem', borderRadius: '10px',
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${shownError ? 'rgba(239,68,68,0.6)' : 'rgba(255,255,255,0.15)'}`,
                color: 'var(--text-primary)', fontSize: '0.9rem',
              }}
            />
            {shownError && (
              <div style={{ marginTop: '0.35rem', color: '#fca5a5', fontSize: '0.8rem' }}>{shownError}</div>
            )}
            <div
              style={{
                marginTop: '0.6rem', padding: '0.6rem 0.8rem', background: 'rgba(234, 179, 8, 0.08)',
                border: '1px solid rgba(234, 179, 8, 0.3)', borderRadius: '10px',
                fontSize: '0.76rem', lineHeight: 1.5, color: '#fde68a',
              }}
            >
              ⚠️ The demo/trial is granted <strong>only to this TradingView ID</strong> and
              <strong> cannot be changed later</strong>. Please enter it carefully.
            </div>

            <button
              type="submit"
              className="btn-shine"
              disabled={submitting}
              style={{
                marginTop: '1.1rem', width: '100%', display: 'inline-flex',
                alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
              }}
            >
              {submitting
                ? <><Loader className="spin" size={18} /> Sending...</>
                : <><PlayCircle size={18} /> Send demo request</>}
            </button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DemoRequestModal;
