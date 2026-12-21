// localStorage bazı tarayıcılarda (gizli mod, iframe) hata fırlatabilir; her zaman try/catch.

import { mirror } from './persist';

/** localStorage'a yazar; uygulamada kalıcı yerel depoya da yansıtır. Hata fırlatabilir (çağıran yakalar). */
function save(key: string, value: string): void {
  localStorage.setItem(key, value);
  mirror(key, value);
}

const BEST_KEY = 'ty-best';

export function getBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

export function setBest(score: number): void {
  try {
    save(BEST_KEY, String(score));
  } catch {
    /* yoksay */
  }
}

const MUTED_KEY = 'ty-muted';

export function getMuted(): boolean {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    save(MUTED_KEY, muted ? '1' : '0');
  } catch {
    /* Tercih bu oturumda geçerli kalır. */
  }
}

const VIBRATION_KEY = 'ty-vibration';

/** Titreşim varsayılan olarak açık; yalnızca '0' kaydı kapatır. */
export function getVibration(): boolean {
  try {
    return localStorage.getItem(VIBRATION_KEY) !== '0';
  } catch {
    return true;
  }
}

export function setVibration(on: boolean): void {
  try {
    save(VIBRATION_KEY, on ? '1' : '0');
  } catch {
    /* Tercih bu oturumda geçerli kalır. */
  }
}

const TIPS_KEY = 'ty-tips';

/** Gösterilmiş ipuçları (engel/güçlendirme ilk görülünce bir kez). */
export function getSeenTips(): Set<string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(TIPS_KEY) ?? '[]');
    return new Set(Array.isArray(raw) ? raw.filter((t): t is string => typeof t === 'string') : []);
  } catch {
    return new Set();
  }
}

export function markTipSeen(id: string): void {
  const seen = getSeenTips();
  seen.add(id);
  try {
    save(TIPS_KEY, JSON.stringify([...seen]));
  } catch {
    /* İpucu bir sonraki açılışta yeniden görünebilir. */
  }
}

const INTRO_KEY = 'ty-intro-seen';

/** Gemi çakılma girişi bir kez tam oynar; sonra menü kısa girişle açılır. */
export function getIntroSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === '1';
  } catch {
    return false;
  }
}

export function setIntroSeen(): void {
  try {
    save(INTRO_KEY, '1');
  } catch {
    /* Bir sonraki açılışta giriş yeniden oynar. */
  }
}

const PROGRESS_KEY = 'ty-progress';

/** Bitirilen bir bölümün en iyi sonucu. Kayıtta olmayan bölüm bitirilmemiştir. */
export interface LevelResult {
  /** 0–3 yıldız derecesi */
  stars: number;
  /** En yüksek skor */
  best: number;
}

// Depolama kapalı veya doluysa yeni açılan ada bu oturumda erişilebilir kalsın.
let sessionProgress: Record<string, LevelResult> | undefined;

/** Bölüm kimliği → en iyi sonuç. Bozuk kayıt sessizce yok sayılır. */
export function getProgress(): Record<string, LevelResult> {
  if (sessionProgress) return { ...sessionProgress };
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}');
    const out: Record<string, LevelResult> = {};
    if (typeof raw !== 'object' || raw === null) return out;
    for (const [id, value] of Object.entries(raw)) {
      const r = value as Partial<LevelResult>;
      if (typeof r.stars === 'number' && typeof r.best === 'number') out[id] = { stars: r.stars, best: r.best };
    }
    return out;
  } catch {
    return {};
  }
}

/** Bölüm sonucunu kaydeder; yıldız ve skor ayrı ayrı en iyisiyle birleşir. Önceki en iyiyi döner. */
export function saveLevelResult(id: string, stars: number, score: number): LevelResult | undefined {
  const progress = getProgress();
  const before = progress[id];
  progress[id] = { stars: Math.max(stars, before?.stars ?? 0), best: Math.max(score, before?.best ?? 0) };
  try {
    save(PROGRESS_KEY, JSON.stringify(progress));
    sessionProgress = undefined;
  } catch {
    sessionProgress = progress;
  }
  return before;
}

const GHOST_PREFIX = 'ty-ghost-';

/** Bölümün en iyi koşusunun kaydı ([dist, y, dist, y, ...]); yoksa undefined. */
export function getGhost(levelId: string): number[] | undefined {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(GHOST_PREFIX + levelId) ?? 'null');
    return Array.isArray(raw) && raw.every((n) => typeof n === 'number') ? raw : undefined;
  } catch {
    return undefined;
  }
}

export function saveGhost(levelId: string, recording: number[]): void {
  try {
    save(GHOST_PREFIX + levelId, JSON.stringify(recording));
  } catch {
    /* Depolama doluysa hayalet kaydedilmez. */
  }
}
