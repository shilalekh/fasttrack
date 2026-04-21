import type { FastSession, StreakData } from '../types';

const KEYS = {
  activeFast: 'ft_active_fast',
  history: 'ft_history',
  streak: 'ft_streak',
};

export function getActiveFast(): FastSession | null {
  try {
    const raw = localStorage.getItem(KEYS.activeFast);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveActiveFast(session: FastSession): void {
  localStorage.setItem(KEYS.activeFast, JSON.stringify(session));
}

export function clearActiveFast(): void {
  localStorage.removeItem(KEYS.activeFast);
}

export function getHistory(): FastSession[] {
  try {
    const raw = localStorage.getItem(KEYS.history);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export function appendHistory(session: FastSession): void {
  const history = getHistory();
  history.unshift(session);
  localStorage.setItem(KEYS.history, JSON.stringify(history.slice(0, 100)));
}

export function getStreakData(): StreakData {
  try {
    const raw = localStorage.getItem(KEYS.streak);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through */ }
  return { currentStreak: 0, bestStreak: 0, totalFasts: 0, lastFastDate: null };
}

export function saveStreakData(data: StreakData): void {
  localStorage.setItem(KEYS.streak, JSON.stringify(data));
}

export function toDateString(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function updateStreakOnComplete(streak: StreakData): StreakData {
  const today = toDateString(Date.now());
  const yesterday = toDateString(Date.now() - 86400000);

  let { currentStreak, bestStreak, totalFasts, lastFastDate } = streak;

  if (lastFastDate === today) {
    // Already counted today
    return streak;
  } else if (lastFastDate === yesterday) {
    currentStreak += 1;
  } else {
    currentStreak = 1;
  }

  totalFasts += 1;
  bestStreak = Math.max(bestStreak, currentStreak);
  return { currentStreak, bestStreak, totalFasts, lastFastDate: today };
}
