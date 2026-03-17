let audioCtx: AudioContext | null = null;

let lastPlayed = 0;
const THROTTLE_MS = 2000; // حداقل فاصله بین صداها

function createContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(freq: number, time: number, ctx: AudioContext) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.value = freq;

  gain.gain.setValueAtTime(0.12, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(time);
  osc.stop(time + 0.15);
}

export function playNotificationSound() {
  const now = Date.now();

  // throttle
  if (now - lastPlayed < THROTTLE_MS) {
    return;
  }

  lastPlayed = now;

  const ctx = createContext();
  const current = ctx.currentTime;

  // two tone sound (pleasant notification)
  playTone(880, current, ctx);
  playTone(1320, current + 0.12, ctx);
}
