interface Props {
  remainingSeconds: number;
  totalSeconds: number;
  isFasting: boolean;
  isComplete: boolean;
  endsAt: string;
}

const RADIUS = 105;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function pad(n: number) { return String(n).padStart(2, '0'); }

export default function TimerRing({ remainingSeconds, totalSeconds, isFasting, isComplete, endsAt }: Props) {
  const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const offset = CIRCUMFERENCE * (1 - progress);

  const h = Math.floor(remainingSeconds / 3600);
  const m = Math.floor((remainingSeconds % 3600) / 60);
  const s = remainingSeconds % 60;

  let statusText = 'READY';
  let statusColor = 'var(--muted)';
  if (isComplete) { statusText = '🎉 COMPLETE'; statusColor = 'var(--green)'; }
  else if (isFasting) { statusText = 'FASTING'; statusColor = 'var(--accent)'; }

  return (
    <div className="ring-container">
      <div className="ring-wrap">
        <svg className="ring" viewBox="0 0 240 240" width="240" height="240">
          <defs>
            <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7c5cfc" />
              <stop offset="100%" stopColor="#5c8afc" />
            </linearGradient>
          </defs>
          <circle className="ring-track" cx="120" cy="120" r={RADIUS} />
          <circle
            className="ring-progress"
            cx="120" cy="120" r={RADIUS}
            style={{ strokeDasharray: CIRCUMFERENCE, strokeDashoffset: offset }}
          />
        </svg>
        <div className="ring-center">
          <div className="ring-status" style={{ color: statusColor }}>{statusText}</div>
          {isFasting || isComplete ? (
            <div className="ring-time">
              <span>{pad(h)}</span><span className="unit">h</span>
              <span>{pad(m)}</span><span className="unit">m</span>
              {!isFasting ? null : <><span>{pad(s)}</span><span className="unit">s</span></>}
            </div>
          ) : (
            <div className="ring-time ring-time--idle">Start<br/>your fast</div>
          )}
          <div className="ring-label">
            {isComplete ? 'Eat window open!' : isFasting ? `ends at ${endsAt}` : 'tap below to begin'}
          </div>
        </div>
      </div>
    </div>
  );
}
