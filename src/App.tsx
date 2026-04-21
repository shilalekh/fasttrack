import { useState, useEffect } from 'react';
import type { Protocol, AppTab, FastSession } from './types';
import { useFastTimer } from './hooks/useFastTimer';
import { getHistory, appendHistory, getStreakData, saveStreakData, updateStreakOnComplete } from './utils/storage';
import { requestPermission } from './utils/notifications';
import { supabase, fetchFasts } from './utils/supabase';
import type { User } from '@supabase/supabase-js';
import StreakBar from './components/StreakBar';
import ProtocolSelector from './components/ProtocolSelector';
import TimerRing from './components/TimerRing';
import PhaseCards from './components/PhaseCards';
import HistoryList from './components/HistoryList';
import CompleteModal from './components/CompleteModal';
import AuthScreen from './components/AuthScreen';

function pad(n: number) { return String(n).padStart(2, '0'); }

function formatEndsAt(session: { startTime: number; targetHours: number } | null): string {
  if (!session) return '—';
  const end = new Date(session.startTime + session.targetHours * 3600000);
  const h = end.getHours() % 12 || 12;
  const m = pad(end.getMinutes());
  const ampm = end.getHours() >= 12 ? 'PM' : 'AM';
  return `${h}:${m} ${ampm}`;
}

export default function App() {
  const [protocol, setProtocol] = useState<Protocol>(16);
  const [tab, setTab] = useState<AppTab>('timer');
  const [history, setHistory] = useState<FastSession[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const { isFasting, remainingSeconds, totalSeconds, session, streak, isComplete, startFast, stopFast, dismissComplete, refreshStreak } = useFastTimer(user?.id ?? null);

  // Resolve auth state on mount and listen for changes
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  // When user logs in, pull their history from Supabase and merge into localStorage
  useEffect(() => {
    if (!user) return;
    fetchFasts(user.id).then(dbFasts => {
      dbFasts.forEach(f => {
        const session: FastSession = {
          id: f.id,
          startTime: f.start_time,
          endTime: f.end_time ?? undefined,
          targetHours: f.target_hours as Protocol,
          completed: f.completed,
        };
        appendHistory(session);
        if (f.completed) {
          const newStreak = updateStreakOnComplete(getStreakData());
          saveStreakData(newStreak);
        }
      });
      setHistory(getHistory());
      refreshStreak();
    });
  }, [user, refreshStreak]);

  useEffect(() => {
    requestPermission();
    setHistory(getHistory());
  }, []);

  useEffect(() => {
    if (!isFasting) setHistory(getHistory());
  }, [isFasting]);

  const endsAt = formatEndsAt(session);

  const handleStop = () => {
    if (window.confirm('Stop your current fast? Progress will be saved.')) {
      stopFast();
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (authLoading) {
    return (
      <div className="phone" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--muted)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>⏱️</div>
          <div>Loading…</div>
        </div>
      </div>
    );
  }

  if (!user) return <AuthScreen />;

  const initials = (user.email ?? 'S').slice(0, 1).toUpperCase();

  return (
    <div className="phone">
      <div className="statusbar">
        <span>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        <div className="statusbar-right">
          <span style={{ fontSize: 11, letterSpacing: 1 }}>●●●●</span>
          <div className="battery"><div className="battery-fill" /></div>
        </div>
      </div>

      <div className="header">
        <div className="app-title">Fast<span>Track</span></div>
        <div className="avatar" title={user.email} onClick={handleSignOut} style={{ cursor: 'pointer' }}>
          {initials}
        </div>
      </div>

      <StreakBar streak={streak} />

      {tab === 'timer' && (
        <>
          <ProtocolSelector selected={protocol} disabled={isFasting} onChange={setProtocol} />
          <TimerRing
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            isFasting={isFasting}
            isComplete={isComplete}
            endsAt={endsAt}
          />
          <PhaseCards
            isFasting={isFasting}
            remainingSeconds={remainingSeconds}
            totalSeconds={totalSeconds}
            protocol={session ? session.targetHours as Protocol : protocol}
            endsAt={endsAt}
          />
          <div className="btn-wrap">
            {isFasting ? (
              <button className="btn-start fasting" onClick={handleStop}>
                <span className="btn-icon">⏹</span> Stop Fasting
              </button>
            ) : (
              <button className="btn-start" onClick={() => startFast(protocol)}>
                <span className="btn-icon">▶️</span> Start {protocol}h Fast
              </button>
            )}
          </div>
          <HistoryList history={history} />
        </>
      )}

      {tab === 'history' && (
        <div style={{ padding: '0 0 100px' }}>
          <HistoryList history={history} />
        </div>
      )}

      {tab === 'stats' && (
        <div className="stats-placeholder">
          <div className="stats-icon">📊</div>
          <div className="stats-title">Stats</div>
          <div className="stats-desc">Detailed charts coming soon.<br />Keep fasting to build your data!</div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="stats-placeholder">
          <div className="stats-icon">⚙️</div>
          <div className="stats-title">Settings</div>
          <div className="stats-desc">
            Signed in as<br /><strong style={{ color: 'var(--text)' }}>{user.email}</strong>
          </div>
          <button className="btn-start" style={{ marginTop: 24, background: 'var(--surface2)', boxShadow: 'none', color: 'var(--muted)' }} onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      )}

      <div className="bottom-nav">
        {([
          { id: 'timer', icon: '⏱️', label: 'Timer' },
          { id: 'stats', icon: '📊', label: 'Stats' },
          { id: 'history', icon: '📅', label: 'History' },
          { id: 'settings', icon: '⚙️', label: 'Settings' },
        ] as { id: AppTab; icon: string; label: string }[]).map(item => (
          <div key={item.id} className={`nav-item${tab === item.id ? ' active' : ''}`} onClick={() => setTab(item.id)}>
            <div className="nav-icon">{item.icon}</div>
            <div className="nav-label">{item.label}</div>
            {tab === item.id && <div className="nav-dot" />}
          </div>
        ))}
      </div>

      {isComplete && (
        <CompleteModal hours={session?.targetHours ?? protocol} onDismiss={dismissComplete} />
      )}
    </div>
  );
}
