// Pure Web Audio procedural Venetian stealth foley synthesizer (zero external audio files).

export function createAudioEngine() {
  let ctx = null;
  let muted = false;
  let noiseBuffer = null;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
        const sampleRate = ctx.sampleRate;
        const len = sampleRate * 1.0;
        noiseBuffer = ctx.createBuffer(1, len, sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'sine', gainPeak = 0.08, endFreq = freq) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playFilteredNoise(filterFreq, q, duration, gainPeak) {
    const c = ensureContext();
    if (!c || !noiseBuffer) return;
    const now = c.currentTime;
    const src = c.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  return {
    isMuted: () => muted,
    setMuted: (val) => {
      muted = Boolean(val);
    },
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    unlock: () => ensureContext(),
    playStep: (sprinting = false) => {
      playFilteredNoise(sprinting ? 440 : 280, 2.4, 0.07, sprinting ? 0.05 : 0.025);
    },
    playMarbleClink: () => {
      playTone(1760, 0.35, 'sine', 0.09, 1740);
      playTone(2637, 0.28, 'triangle', 0.06, 2610);
    },
    playSconceSnuff: () => {
      playFilteredNoise(720, 1.3, 0.24, 0.08);
      playTone(210, 0.14, 'sine', 0.04, 95);
    },
    playSteamVent: () => {
      playFilteredNoise(1450, 0.9, 0.85, 0.11);
    },
    playBellToll: () => {
      playTone(196, 1.4, 'sine', 0.12, 194);
      playTone(392, 1.1, 'triangle', 0.06, 390);
      playTone(587, 0.8, 'sine', 0.04, 584);
    },
    playRelicChime: () => {
      playTone(587.3, 0.32, 'triangle', 0.08);
      setTimeout(() => playTone(880, 0.36, 'sine', 0.07), 70);
      setTimeout(() => playTone(1174.7, 0.45, 'sine', 0.08), 140);
    },
    playWary: () => {
      playTone(311, 0.22, 'sawtooth', 0.04, 349);
    },
    playAlert: () => {
      playTone(466, 0.35, 'sawtooth', 0.07, 523);
    },
    playVictory: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        setTimeout(() => playTone(f, 0.5, 'triangle', 0.07), idx * 90);
      });
    },
    playCaught: () => {
      playTone(185, 0.48, 'sawtooth', 0.09, 98);
    },
  };
}
