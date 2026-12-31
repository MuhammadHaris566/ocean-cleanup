/**
 * Lightweight Web Audio API sound effects for Ocean Cleanup.
 * Generates pleasant underwater chimes and explosion booms procedurally
 * with zero external audio files. Complies with browser autoplay rules by
 * creating/resuming AudioContext only after a user gesture.
 */

let audioCtx: AudioContext | null = null;
let muted = false;

function getOrCreateContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) return null;

  if (!audioCtx) {
    try {
      audioCtx = new AudioContextCtor();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

/**
 * Unlocks and resumes the AudioContext after a user gesture
 * (such as clicking Start Game, Restart Game, or pressing an arrow key).
 */
export function unlockAudio(): void {
  const ctx = getOrCreateContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {
      // Ignore resume rejection in restricted environments
    });
  }
}

export function isSoundMuted(): boolean {
  return muted;
}

export function setSoundMuted(nextMuted: boolean): void {
  muted = nextMuted;
}

/**
 * Pleasant, sparkling underwater chime when a plastic bottle is collected.
 */
export function playCollectSound(): void {
  if (muted) return;
  const ctx = getOrCreateContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;

    // Gentle upward bubbly chime arpeggio (E5 -> A5 -> C6)
    const notes = [659.25, 880, 1046.5];
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq * 0.96, start);
      osc.frequency.exponentialRampToValueAtTime(freq, start + 0.035);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(idx === 2 ? 0.11 : 0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });

    // Subtle soft bubble pop accent
    const popOsc = ctx.createOscillator();
    const popGain = ctx.createGain();
    popOsc.type = 'sine';
    popOsc.frequency.setValueAtTime(340, now);
    popOsc.frequency.exponentialRampToValueAtTime(720, now + 0.09);

    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.06, now + 0.012);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);

    popOsc.connect(popGain);
    popGain.connect(ctx.destination);
    popOsc.start(now);
    popOsc.stop(now + 0.12);
  } catch {
    // Ignore transient audio scheduling errors
  }
}

/**
 * Distinct, punchy muffled underwater explosion when hitting a sea mine.
 */
export function playExplosionSound(): void {
  if (muted) return;
  const ctx = getOrCreateContext();
  if (!ctx || ctx.state !== 'running') return;

  try {
    const now = ctx.currentTime;

    // 1. Deep underwater sub-bass thump
    const bassOsc = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bassOsc.type = 'sine';
    bassOsc.frequency.setValueAtTime(145, now);
    bassOsc.frequency.exponentialRampToValueAtTime(34, now + 0.42);

    bassGain.gain.setValueAtTime(0.0001, now);
    bassGain.gain.linearRampToValueAtTime(0.28, now + 0.012);
    bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    bassOsc.connect(bassGain);
    bassGain.connect(ctx.destination);
    bassOsc.start(now);
    bassOsc.stop(now + 0.48);

    // 2. Filtered noise burst for muffled blast rumble
    const duration = 0.44;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(95, now + duration);
    filter.Q.value = 1.4;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.014);
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  } catch {
    // Ignore transient audio scheduling errors
  }
}
