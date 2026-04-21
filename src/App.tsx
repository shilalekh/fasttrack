import { useState, useEffect } from 'react';
import type { Protocol, AppTab } from './types';
import { useFastTimer } from './hooks/useFastTimer';
import { getHistory } from './utils/storage';
import { requestPermission } from './utils/notifications';
import StreakBar from './components/StreakBar';
import ProtocolSelector from './components/ProtocolSelector';
import TimerRing from './components/TimerRing';
import PhaseCards from './components/PhaseCards';
import HistoryList from './components/HistoryList';
import CompleteModal from './components/CompleteModal';
import type { FastSession } from './types';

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

  const { isFasting, remainingSeconds, totalSeconds, session, streak, isComplete, startFast, stopFast, dismissComplete } = useFastTimer();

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
        <div className="avatar">S</div>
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
          <div className="stats-desc">Notification preferences,<br />theme, and more coming soon.</div>
        </div>
      )}

      <div className="bottom-nav">
        {([
          { id: 'timer', icon: '⏱️', label: 'Timer' },
          { id: 'stats', icon: '📊', label: 'Stats' },
          { id: 'history', icon: '📅', label: 'History' },
          { id: 'settings', icon: '⚙️', label: 'Settings' },
        ] as { id: AppTab; icon: string; label: string }[]).map(item => (
          <div
            key={item.id}
            className={`nav-item${tab === item.id ? ' active' : ''}`}
            onClick={() => setTab(item.id)}
          >
            <div className="nav-icon">{item.icon}</div>
            <div className="nav-label">{item.label}</div>
            {tab === item.id && <div className="nav-dot" />}
          </div>
        ))}
      </div>

      {isComplete && (
        <CompleteModal
          hours={session?.targetHours ?? protocol}
          onDismiss={dismissComplete}
        />
      )}
    </div>
  );
}
