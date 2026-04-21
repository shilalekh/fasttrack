import { useState, useEffect, useRef, useCallback } from 'react';
import type { FastSession, Protocol, StreakData } from '../types';
import {
  getActiveFast, saveActiveFast, clearActiveFast,
  appendHistory, getStreakData, saveStreakData, updateStreakOnComplete,
} from '../utils/storage';
import { scheduleAlarm, fireAlarm } from '../utils/notifications';

interface TimerState {
  isFasting: boolean;
  remainingSeconds: number;
  totalSeconds: number;
  session: FastSession | null;
  streak: StreakData;
  isComplete: boolean;
}

export function useFastTimer() {
  const [state, setState] = useState<TimerState>(() => {
    const session = getActiveFast();
    const streak = getStreakData();
    if (session) {
      const totalSeconds = session.targetHours * 3600;
      const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
      const remaining = Math.max(0, totalSeconds - elapsed);
      return { isFasting: true, remainingSeconds: remaining, totalSeconds, session, streak, isComplete: remaining === 0 };
    }
    return { isFasting: false, remainingSeconds: 0, totalSeconds: 0, session: null, streak, isComplete: false };
  });

  const alarmRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimers = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (alarmRef.current) clearTimeout(alarmRef.current);
  }, []);

  const handleComplete = useCallback((session: FastSession, hours: Protocol) => {
    clearTimers();
    const completed: FastSession = { ...session, endTime: Date.now(), completed: true };
    clearActiveFast();
    appendHistory(completed);
    const newStreak = updateStreakOnComplete(getStreakData());
    saveStreakData(newStreak);
    fireAlarm(hours);
    setState(s => ({ ...s, isFasting: false, remainingSeconds: 0, isComplete: true, session: null, streak: newStreak }));
  }, [clearTimers]);

  // Tick every second
  useEffect(() => {
    if (!state.isFasting || state.isComplete) return;

    intervalRef.current = setInterval(() => {
      setState(prev => {
        if (!prev.session) return prev;
        const elapsed = Math.floor((Date.now() - prev.session.startTime) / 1000);
        const remaining = Math.max(0, prev.totalSeconds - elapsed);
        if (remaining === 0) {
          handleComplete(prev.session, prev.session.targetHours as Protocol);
          return prev;
        }
        return { ...prev, remainingSeconds: remaining };
      });
    }, 1000);

    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [state.isFasting, state.isComplete, handleComplete]);

  const startFast = useCallback((protocol: Protocol) => {
    clearTimers();
    const session: FastSession = {
      id: Date.now().toString(),
      startTime: Date.now(),
      targetHours: protocol,
      completed: false,
    };
    const totalSeconds = protocol * 3600;
    saveActiveFast(session);

    const remaining = Math.max(0, totalSeconds - Math.floor((Date.now() - session.startTime) / 1000));
    alarmRef.current = scheduleAlarm(remaining * 1000, protocol);

    setState(s => ({
      ...s,
      isFasting: true,
      remainingSeconds: totalSeconds,
      totalSeconds,
      session,
      isComplete: false,
    }));
  }, [clearTimers]);

  const stopFast = useCallback(() => {
    clearTimers();
    setState(prev => {
      if (prev.session) {
        const stopped: FastSession = { ...prev.session, endTime: Date.now(), completed: false };
        clearActiveFast();
        appendHistory(stopped);
      }
      return { ...prev, isFasting: false, session: null, isComplete: false };
    });
  }, [clearTimers]);

  const dismissComplete = useCallback(() => {
    setState(s => ({ ...s, isComplete: false }));
  }, []);

  return { ...state, startFast, stopFast, dismissComplete };
}
