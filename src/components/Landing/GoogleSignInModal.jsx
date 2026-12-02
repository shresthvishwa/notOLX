import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, ShieldCheck, AlertCircle, ArrowRight, Mail } from 'lucide-react';
import { signInWithGoogle, isThaparEmail, isSupabaseConfigured } from '../../lib/supabase';

export const GoogleSignInModal = ({ isOpen, onClose, onAuthenticated }) => {
  const { handleLogin } = useApp();
  const [errorMsg, setErrorMsg] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  if (!isOpen) return null;

  const handleOAuthLogin = async () => {
    setErrorMsg('');
    if (isSupabaseConfigured) {
      setIsSigningIn(true);
      const { error } = await signInWithGoogle();
      if (error) {
        setIsSigningIn(false);
        setErrorMsg(error.message || 'Google OAuth Sign-In failed.');
      }
    } else {
      setErrorMsg('Google OAuth is not configured in this environment. Sign in with your @thapar.edu email below.');
    }
  };

  const handleEmailSignIn = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const clean = (emailInput || '').trim().toLowerCase();

    if (!isThaparEmail(clean)) {
      setErrorMsg('Access Denied: Only @thapar.edu email accounts are permitted.');
      return;
    }

    setIsSigningIn(true);
    const success = await handleLogin(clean);
    setIsSigningIn(false);

    if (success) {
      onClose();
      if (onAuthenticated) onAuthenticated();
    } else {
      setErrorMsg('Unable to sign in with that @thapar.edu email.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content" 
        style={{ 
          maxWidth: '460px', 
          backgroundColor: 'var(--bg-card)', 
          border: '1px solid var(--border-color)',
          borderRadius: 'var(--radius-lg)' 
        }} 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="modal-header" style={{ borderColor: 'var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <svg width="22" height="22" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"/>
            </svg>
            <h2 className="modal-title" style={{ fontSize: '1.15rem' }}>Sign in with Google</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          
          <div style={{
            padding: '0.8rem 1rem',
            backgroundColor: 'rgba(94, 36, 36, 0.08)',
            color: 'var(--text-main)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(94, 36, 36, 0.22)',
            marginBottom: '1.25rem',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem'
          }}>
            <ShieldCheck size={18} color="var(--primary)" style={{ flexShrink: 0 }} />
            <span>Only <strong>@thapar.edu</strong> Google accounts are authorized for access.</span>
          </div>

          {errorMsg && (
            <div style={{
              padding: '0.75rem',
              backgroundColor: '#7f1d1d',
              color: '#fca5a5',
              borderRadius: 'var(--radius-md)',
              border: '1px solid #991b1b',
              marginBottom: '1rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem'
            }}>
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Primary Google OAuth Sign-In Button */}
          <button
            type="button"
            onClick={handleOAuthLogin}
            disabled={isSigningIn}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)',
              backgroundColor: '#ffffff',
              color: '#111827',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: isSigningIn ? 'wait' : 'pointer',
              opacity: isSigningIn ? 0.75 : 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.6rem',
              marginBottom: isSupabaseConfigured ? '0.5rem' : '1.25rem',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"/>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.15C3.26 21.3 7.31 24 12 24z"/>
              <path fill="#FBBC05" d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.99-3.15z"/>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.99 3.15c.95-2.85 3.6-4.96 6.72-4.96z"/>
            </svg>
            <span>{isSigningIn ? 'Signing in...' : 'Sign in with @thapar.edu Google Account'}</span>
          </button>

          {/* Local / Fallback @thapar.edu Email Verification when Supabase OAuth is not configured */}
          {!isSupabaseConfigured && (
            <form onSubmit={handleEmailSignIn} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                Direct Thapar Email Sign-In
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ position: 'relative', flex: 1 }}>
                  <Mail size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }} />
                  <input
                    type="email"
                    className="form-input"
                    style={{ paddingLeft: '2.25rem', width: '100%' }}
                    placeholder="yourname@thapar.edu"
                    value={emailInput}
                    onChange={(e) => {
                      setEmailInput(e.target.value);
                      setErrorMsg('');
                    }}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={isSigningIn}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}
                >
                  <span>Continue</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
