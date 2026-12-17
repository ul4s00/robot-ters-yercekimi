// Ses dosyası olmadan, WebAudio ile üretilen basit efektler.
// İleride gerçek ses dosyalarına geçilirse (public/audio) bu modülün arayüzü aynı kalabilir.

let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function beep(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.06) {
  const a = audio();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  const t = a.currentTime;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur);
}

export function vibrate(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* desteklenmiyor */
  }
}

export const sfx = {
  /** İlk kullanıcı dokunuşunda çağır: mobil tarayıcılar sesi ancak bundan sonra açar. */
  unlock: () => void audio(),
  start: () => beep(440, 0.1, 'triangle'),
  flip: (up: boolean) => beep(up ? 520 : 330, 0.08),
  land: () => beep(200, 0.04, 'triangle', 0.04),
  star: () => beep(880, 0.07, 'triangle', 0.05),
  die: () => beep(120, 0.35, 'sawtooth', 0.08),
};
