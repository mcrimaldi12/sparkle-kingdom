let audioCtx: AudioContext | null = null;
let selectedVoice: SpeechSynthesisVoice | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function pickBestVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  const all = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  const us = all.filter((v) => /^en[-_]us/i.test(v.lang));
  const pool = us.length ? us : all;
  return (
    pool.find((x) => /natural|neural|aria|jenny|ava|emma|samantha|google us english/i.test(x.name)) ||
    pool.find((x) => /female|zira|karen|tessa|victoria/i.test(x.name)) ||
    pool[0] ||
    null
  );
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  selectedVoice = pickBestVoice();
  window.speechSynthesis.onvoiceschanged = () => {
    selectedVoice = pickBestVoice();
  };
}

export function speakText(text: string, voiceEnabled: boolean, rate = 0.94): void {
  if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (!selectedVoice) selectedVoice = pickBestVoice();
    if (selectedVoice) utterance.voice = selectedVoice;
    utterance.rate = rate * 0.94;
    utterance.pitch = 1.06;
    utterance.volume = 1;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Speech synthesis unavailable
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  delay = 0,
  volume = 0.14,
  sfxEnabled = true
): void {
  if (!sfxEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = ctx.currentTime + delay;
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  } catch {
    // Audio playback blocked
  }
}

export function playChime(sfxEnabled = true): void {
  [784, 988, 1175, 1568].forEach((f, i) => playTone(f, 0.32, 'triangle', i * 0.075, 0.15, sfxEnabled));
}

export function playGentleOops(sfxEnabled = true): void {
  playTone(260, 0.16, 'sine', 0, 0.12, sfxEnabled);
  playTone(215, 0.22, 'sine', 0.11, 0.12, sfxEnabled);
}

export function playStarPing(sfxEnabled = true): void {
  playTone(1046.5, 0.14, 'triangle', 0, 0.12, sfxEnabled);
  playTone(1318.5, 0.2, 'triangle', 0.06, 0.13, sfxEnabled);
}

export function playJumpSfx(sfxEnabled = true): void {
  if (!sfxEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t = ctx.currentTime;
    osc.frequency.setValueAtTime(340, t);
    osc.frequency.exponentialRampToValueAtTime(760, t + 0.16);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.18);
  } catch {
    // Ignore
  }
}

export function playTurboBoost(sfxEnabled = true): void {
  [523, 659, 784, 1046, 1318, 1568].forEach((f, i) =>
    playTone(f, 0.22, 'triangle', i * 0.05, 0.14, sfxEnabled)
  );
}

export function playFanfare(sfxEnabled = true): void {
  const notes = [
    { f: 523.25, d: 0.16, t: 0 },
    { f: 659.25, d: 0.16, t: 0.14 },
    { f: 783.99, d: 0.16, t: 0.28 },
    { f: 1046.5, d: 0.5, t: 0.42 },
  ];
  notes.forEach((n) => playTone(n.f, n.d, 'triangle', n.t, 0.17, sfxEnabled));
}

export function playCountdownBeep(isGo: boolean, sfxEnabled = true): void {
  playTone(isGo ? 1046.5 : 587.33, isGo ? 0.35 : 0.16, 'triangle', 0, 0.15, sfxEnabled);
}
