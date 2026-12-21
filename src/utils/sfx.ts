// Ses dosyası olmadan, WebAudio ile üretilen basit efektler.
// İleride gerçek ses dosyalarına geçilirse (public/audio) bu modülün arayüzü aynı kalabilir.

import { SFX } from '../config';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { getMuted, getVibration, setMuted, setVibration } from './storage';

const native = Capacitor.isNativePlatform();

let muted = getMuted();
let vibration = getVibration();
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
  if (muted) return;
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
  if (!vibration) return;
  // iOS'ta web titreşimi yok: uygulamada yerel dokunsal geri bildirim (uzun titreşim = güçlü darbe).
  if (native) {
    void Haptics.impact({ style: ms >= SFX.death ? ImpactStyle.Heavy : ImpactStyle.Medium }).catch(() => undefined);
    return;
  }
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* desteklenmiyor */
  }
}

export const sfx = {
  /** Kayıtlar geri yüklendikten sonra ses/titreşim ayarını yeniden okur. */
  reload() {
    muted = getMuted();
    vibration = getVibration();
  },
  get muted() {
    return muted;
  },
  toggle() {
    muted = !muted;
    setMuted(muted);
    if (!muted) sfx.start();
  },
  get vibration() {
    return vibration;
  },
  /** Titreşimi açıp kapatır; açılınca kısa bir titreşimle haber verir. */
  toggleVibration() {
    vibration = !vibration;
    setVibration(vibration);
    vibrate(SFX.vibrateTest);
  },
  /** İlk kullanıcı dokunuşunda çağır: mobil tarayıcılar sesi ancak bundan sonra açar. */
  unlock: () => void audio(),
  start: () => beep(440, 0.1, 'triangle'),
  /** Havadaki çevirme bir oktav yukarıda: oyuncu hakkını kullandığını duyar. */
  flip: (up: boolean, inAir = false) => beep((up ? 520 : 330) * (inAir ? 2 : 1), 0.08),
  land: () => beep(200, 0.04, 'triangle', 0.04),
  star: () => beep(880, 0.07, 'triangle', 0.05),
  die: () => beep(120, 0.35, 'sawtooth', 0.08),
  /** Giriş sahnesi: gemi yere çakılır, robot fırlar. */
  crash: () => {
    beep(70, 0.5, 'sawtooth', 0.1);
    beep(160, 0.25, 'square', 0.05);
  },
  pop: () => beep(620, 0.12, 'triangle', 0.06),
  bounce: () => beep(260, 0.16, 'sine', 0.08),
  /** Yakın kaçış: kombo arttıkça ses incelir. */
  near: (combo: number) => beep(700 + combo * 90, 0.06, 'triangle', 0.05),
  power: () => [520, 780].forEach((f, i) => setTimeout(() => beep(f, 0.1, 'sine', 0.07), i * 90)),
  shieldBreak: () => beep(180, 0.25, 'square', 0.07),
  rumble: () => beep(55, 0.3, 'sawtooth', 0.05),
  /** Devam geri sayımı: her sayıda kısa bip, son sayı daha ince. */
  count: (last: boolean) => beep(last ? 880 : 440, 0.09, 'triangle', 0.06),
  /** Bölüm bitti: yükselen üç nota. */
  win: () => [660, 880, 1320].forEach((f, i) => setTimeout(() => beep(f, 0.14, 'triangle', 0.06), i * 110)),
};
