// Procedural Web Audio API sound engine for Coy.
// Produces zero-dependency bouncy "twerk" swipe sounds, Apple-like glass nav chimes,
// network flowchart bloom chimes, Thanos snap/dust dissolve, and match fanfare.

const MUTE_STORAGE_KEY = 'coy_sound_muted';

let audioCtx: AudioContext | null = null;
let muted = false;

try {
  muted = localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
} catch {
  muted = false;
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(next: boolean): void {
  muted = next;
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(next));
  } catch {
    // ignore storage errors
  }
}

/**
 * Play a playful, rubbery "twerk" bounce sound on swipe.
 */
export function playTwerkSwipeSound(direction: 'like' | 'pass'): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const isLike = direction === 'like';

  const bounceOffsets = [0, 0.115];
  bounceOffsets.forEach((offset, idx) => {
    const start = now + offset;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    sub.type = 'sine';
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isLike ? 920 : 640, start);
    filter.Q.setValueAtTime(5.5, start);

    const peakFreq = isLike ? (idx === 0 ? 195 : 235) : idx === 0 ? 165 : 135;
    const dipFreq = isLike ? 82 : 62;
    const endFreq = isLike ? (idx === 0 ? 150 : 210) : 54;

    osc.frequency.setValueAtTime(dipFreq, start);
    osc.frequency.exponentialRampToValueAtTime(peakFreq, start + 0.042);
    osc.frequency.exponentialRampToValueAtTime(endFreq, start + 0.125);

    sub.frequency.setValueAtTime(dipFreq * 0.65, start);
    sub.frequency.exponentialRampToValueAtTime(peakFreq * 0.6, start + 0.045);
    sub.frequency.exponentialRampToValueAtTime(endFreq * 0.55, start + 0.125);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(idx === 0 ? 0.34 : 0.28, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

    osc.connect(filter);
    sub.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    sub.start(start);
    osc.stop(start + 0.15);
    sub.stop(start + 0.15);
  });

  const pop = ctx.createOscillator();
  const popGain = ctx.createGain();
  pop.type = 'sine';
  pop.frequency.setValueAtTime(isLike ? 310 : 260, now + 0.02);
  pop.frequency.exponentialRampToValueAtTime(isLike ? 680 : 120, now + 0.11);
  popGain.gain.setValueAtTime(0.001, now + 0.02);
  popGain.gain.linearRampToValueAtTime(0.18, now + 0.032);
  popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  pop.connect(popGain);
  popGain.connect(ctx.destination);
  pop.start(now + 0.02);
  pop.stop(now + 0.13);

  if (isLike) {
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(880, now + 0.14);
    chime.frequency.exponentialRampToValueAtTime(1318.5, now + 0.24);
    chimeGain.gain.setValueAtTime(0.001, now + 0.14);
    chimeGain.gain.linearRampToValueAtTime(0.11, now + 0.155);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now + 0.14);
    chime.stop(now + 0.35);
  }
}

/**
 * Apple-style liquid glass chime when switching between Home and Discover.
 */
export function playNavSwitchSound(target: 'home' | 'discover'): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = target === 'discover' ? [587.33, 880, 1174.66] : [783.99, 523.25];

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.045;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    overtone.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    overtone.frequency.setValueAtTime(freq * 2, start);

    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.15, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.13, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    overtone.start(start);
    osc.stop(start + 0.26);
    overtone.stop(start + 0.26);
  });
}

/**
 * Crisp micro-taptic glass click for segmented controls and UI pills.
 */
export function playGlassTapSound(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(1150, now);
  osc.frequency.exponentialRampToValueAtTime(480, now + 0.03);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.04);
}

/**
 * Crystalline constellation bloom sound when pressing & holding to open the Network Flow Chart.
 */
export function playNetworkBloomSound(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Dreamy rising fifths/ninths constellation cascade
  const notes = [440, 659.25, 830.61, 1108.73, 1318.51];

  notes.forEach((freq, idx) => {
    const start = now + idx * 0.038;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();
    const hGain = ctx.createGain();

    osc.type = 'sine';
    harmonic.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 0.96, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + 0.07);
    harmonic.frequency.setValueAtTime(freq * 2, start);

    hGain.gain.setValueAtTime(0.1, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.095, start + 0.024);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.42);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    harmonic.start(start);
    osc.stop(start + 0.45);
    harmonic.stop(start + 0.45);
  });
}

/**
 * Calm, warm pad-exhale sound when releasing the profile hold.
 */
export function playThanosSnapSound(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Warm, gentle low-mid sine chord (C4 - G4 - B4 - D5) with slow soft fade
  const calmChord = [261.63, 392.0, 493.88, 587.33];

  calmChord.forEach((freq, i) => {
    const start = now + i * 0.03;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.985, start + 0.65);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.042, start + 0.11);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.68);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.7);
  });
}

/**
 * Euphoric glass-bell arpeggio when a mutual match is created.
 */
export function playMatchFanfareSound(): void {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const chord = [523.25, 659.25, 783.99, 987.77, 1318.51];

  chord.forEach((freq, idx) => {
    const start = now + idx * 0.065;
    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    osc.type = 'sine';
    shimmer.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);
    shimmer.frequency.setValueAtTime(freq * 1.5, start);

    shimmerGain.gain.setValueAtTime(0.12, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.58);

    osc.connect(gain);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    shimmer.start(start);
    osc.stop(start + 0.62);
    shimmer.stop(start + 0.62);
  });
}
