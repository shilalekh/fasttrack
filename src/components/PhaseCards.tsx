import type { Protocol } from '../types';
import { PROTOCOL_LABELS } from '../types';

interface Props {
  isFasting: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  protocol: Protocol;
  endsAt: string;
}

function getPhase(elapsed: number): { icon: string; name: string } {
  const h = elapsed / 3600;
  if (h < 4)  return { icon: '🍬', name: 'Fed State' };
  if (h < 8)  return { icon: '🔋', name: 'Early Fast' };
  if (h < 12) return { icon: '🔥', name: 'Fat Burn' };
  if (h < 18) return { icon: '⚡', name: 'Ketosis' };
  return { icon: '🧬', name: 'Autophagy' };
}

export default function PhaseCards({ isFasting, remainingSeconds, totalSeconds, protocol, endsAt }: Props) {
  const elapsed = totalSeconds - remainingSeconds;
  const phase = getPhase(elapsed);
  const eatWindow = PROTOCOL_LABELS[protocol].eatWindow;

  return (
    <div className="phase-row">
      <div className={`phase-card${isFasting ? ' active-phase' : ''}`}>
        <div className="phase-icon">{isFasting ? phase.icon : '💤'}</div>
        <div className="phase-name">Phase</div>
        <div className="phase-val">{isFasting ? phase.name : 'Not Fasting'}</div>
      </div>
      <div className="phase-card">
        <div className="phase-icon">⏰</div>
        <div className="phase-name">Ends At</div>
        <div className="phase-val">{isFasting ? endsAt : '—'}</div>
      </div>
      <div className="phase-card">
        <div className="phase-icon">🍽️</div>
        <div className="phase-name">Eat Window</div>
        <div className="phase-val">{eatWindow > 0 ? `${eatWindow} hrs` : 'Full day'}</div>
      </div>
    </div>
  );
}
