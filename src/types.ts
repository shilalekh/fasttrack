export type Protocol = 12 | 16 | 18 | 20 | 24;

export interface FastSession {
  id: string;
  startTime: number; // epoch ms
  targetHours: Protocol;
  endTime?: number;   // epoch ms, set when stopped/completed
  completed: boolean;
}

export interface StreakData {
  currentStreak: number;
  bestStreak: number;
  totalFasts: number;
  lastFastDate: string | null; // ISO date string YYYY-MM-DD
}

export const PROTOCOL_LABELS: Record<Protocol, { label: string; sub: string; eatWindow: number }> = {
  12: { label: '12:12', sub: 'Beginner', eatWindow: 12 },
  16: { label: '16:8',  sub: 'Popular',  eatWindow: 8  },
  18: { label: '18:6',  sub: 'Intermediate', eatWindow: 6 },
  20: { label: '20:4',  sub: 'Advanced', eatWindow: 4  },
  24: { label: '24h',   sub: 'Expert',   eatWindow: 0  },
};

export const PROTOCOLS: Protocol[] = [12, 16, 18, 20, 24];

export type AppTab = 'timer' | 'stats' | 'history' | 'settings';
