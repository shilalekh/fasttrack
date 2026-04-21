import type { StreakData } from '../types';

export default function StreakBar({ streak }: { streak: StreakData }) {
  return (
    <div className="streak-bar">
      <div className="streak-item">
        <div className="val fire">🔥 {streak.currentStreak}</div>
        <div className="lbl">Day Streak</div>
      </div>
      <div className="streak-divider" />
      <div className="streak-item">
        <div className="val green">{streak.totalFasts}</div>
        <div className="lbl">Total Fasts</div>
      </div>
      <div className="streak-divider" />
      <div className="streak-item">
        <div className="val purple">{streak.bestStreak}</div>
        <div className="lbl">Best Streak</div>
      </div>
    </div>
  );
}
