export async function requestPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

export function scheduleAlarm(delayMs: number, hours: number): ReturnType<typeof setTimeout> {
  return setTimeout(() => {
    fireAlarm(hours);
  }, delayMs);
}

export function fireAlarm(hours: number): void {
  // Play beep via Web Audio API
  try {
    const ctx = new AudioContext();
    const playBeep = (freq: number, start: number, duration: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.4, ctx.currentTime + start);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + duration);
    };
    playBeep(880, 0,    0.25);
    playBeep(1047, 0.3, 0.25);
    playBeep(1319, 0.6, 0.5);
    playBeep(1047, 1.2, 0.3);
    playBeep(1319, 1.6, 0.8);
  } catch { /* audio not available */ }

  // Browser notification
  if (Notification.permission === 'granted') {
    new Notification('⏰ Fast Complete!', {
      body: `You completed your ${hours}h fast. Your eating window is now open!`,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: 'fast-complete',
    });
  }
}
