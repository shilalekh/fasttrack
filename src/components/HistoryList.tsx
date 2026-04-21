import type { FastSession } from '../types';

interface Props {
  history: FastSession[];
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_LABELS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function formatDate(ms: number): string {
  const d = new Date(ms);
  return `${DAY_LABELS[d.getDay()]} ${d.getDate()} ${MONTH_LABELS[d.getMonth()]}`;
}

function formatTime(ms: number): string {
  const d = new Date(ms);
  const h = d.getHours() % 12 || 12;
  const m = String(d.getMinutes()).padStart(2, '0');
  const ampm = d.getHours() >= 12 ? 'PM' : 'AM';
  return `${h}:${m} ${ampm}`;
}

function actualDuration(session: FastSession): string {
  if (!session.endTime) return 'In Progress';
  const diffH = Math.floor((session.endTime - session.startTime) / 3600000);
  const diffM = Math.floor(((session.endTime - session.startTime) % 3600000) / 60000);
  return diffM > 0 ? `${diffH}h ${diffM}m` : `${diffH}h`;
}

export default function HistoryList({ history }: Props) {
  if (history.length === 0) {
    return (
      <div className="history-section">
        <div className="history-header">Recent Fasts</div>
        <div className="history-empty">No fasts yet — start your first one above!</div>
      </div>
    );
  }

  return (
    <div className="history-section">
      <div className="history-header">Recent Fasts</div>
      {history.slice(0, 10).map(session => (
        <div key={session.id} className="history-item">
          <div className={`history-dot${session.completed ? '' : ' miss'}`} />
          <div className="history-info">
            <div className="history-date">{formatDate(session.startTime)}</div>
            <div className="history-meta">
              {session.targetHours}h target · Started {formatTime(session.startTime)}
            </div>
          </div>
          <div className={`history-badge${session.completed ? '' : ' miss'}`}>
            {session.endTime
              ? session.completed ? `✓ ${actualDuration(session)}` : `⏹ ${actualDuration(session)}`
              : 'Active'}
          </div>
        </div>
      ))}
    </div>
  );
}
