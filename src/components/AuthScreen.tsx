import { useState } from 'react';
import { supabase } from '../utils/supabase';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      },
    });
    setLoading(false);
    if (error) { setError(error.message); return; }
    setSent(true);
  };

  return (
    <div className="auth-screen">
      <div className="auth-logo">
        <div className="auth-ring">
          <svg viewBox="0 0 80 80" width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="40" cy="40" r="34" fill="none" stroke="#1e2330" strokeWidth="7" />
            <circle cx="40" cy="40" r="34" fill="none" stroke="url(#ag)" strokeWidth="7"
              strokeLinecap="round" strokeDasharray="213" strokeDashoffset="53" />
            <defs>
              <linearGradient id="ag" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c5cfc" />
                <stop offset="100%" stopColor="#5c8afc" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div className="auth-app-name">Fast<span>Track</span></div>
        <div className="auth-tagline">Sync your fasts across all your devices</div>
      </div>

      {sent ? (
        <div className="auth-card">
          <div style={{ fontSize: 48, marginBottom: 12 }}>📬</div>
          <div className="auth-sent-title">Check your email</div>
          <div className="auth-sent-desc">
            We sent a magic link to <strong>{email}</strong>.<br />
            Click it to sign in — no password needed.
          </div>
          <button className="auth-resend" onClick={() => setSent(false)}>
            Use a different email
          </button>
        </div>
      ) : (
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-card-title">Sign in to sync</div>
          <div className="auth-card-desc">Enter your email — we'll send you a magic link. No password needed.</div>
          <input
            className="auth-input"
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
          {error && <div className="auth-error">{error}</div>}
          <button className="btn-start" type="submit" disabled={loading}>
            {loading ? 'Sending…' : '✉️  Send Magic Link'}
          </button>
        </form>
      )}
    </div>
  );
}
