import { LEVEL, PatternId, ZONES } from '../config';
import { LevelResult, getProgress } from '../utils/storage';

/** Bölümlü moddaki tek bir bölüm. LEVEL.shape ve ZONES'tan üretilir. */
export interface Level {
  /** Kayıt anahtarı, ör. 'sand-3'. Yayından sonra değiştirme. */
  id: string;
  /** Tüm bölümler içindeki sıra (0'dan) */
  index: number;
  zoneIndex: number;
  /** Bölge içindeki numara (1'den) */
  number: number;
  length: number;
  speed: number;
  maxSpeed: number;
  escape: boolean;
  /** Engel desenleri: öğretme bölümünde bölgenin intro karışımı, sonra tam karışım. */
  patterns: Partial<Record<PatternId, number>>;
  gapScale: number;
}

export const LEVELS: readonly Level[] = ZONES.flatMap((zone, zoneIndex) =>
  LEVEL.shape.map((shape, i) => ({
    id: `${zone.id}-${i + 1}`,
    index: zoneIndex * LEVEL.shape.length + i,
    zoneIndex,
    number: i + 1,
    length: shape.length,
    speed: shape.speed + zoneIndex * LEVEL.zoneSpeedBonus,
    maxSpeed: shape.maxSpeed + zoneIndex * LEVEL.zoneSpeedBonus,
    escape: shape.escape ?? false,
    patterns: shape.intro ? zone.intro : zone.patterns,
    gapScale: shape.gapScale ?? 1,
  })),
);

export function levelById(id: string): Level | undefined {
  return LEVELS.find((l) => l.id === id);
}

/** Bölümün adı, ör. "Kum Mağarası · 3. Bölüm". */
export function levelTitle(level: Level): string {
  return `${ZONES[level.zoneIndex].name} · ${level.escape ? 'Kaçış' : `${level.number}. Bölüm`}`;
}

/** Toplanan yıldız oranına göre 0–3 yıldız. Hiç yıldız çıkmadıysa 3. */
export function rateStars(collected: number, spawned: number): number {
  const ratio = spawned === 0 ? 1 : collected / spawned;
  return LEVEL.starThresholds.filter((t) => ratio >= t).length;
}

/** Bir bölüm, ilk bölümse ya da bir önceki bitirildiyse açıktır. */
export function isUnlocked(level: Level, progress: Record<string, LevelResult> = getProgress()): boolean {
  return level.index === 0 || progress[LEVELS[level.index - 1].id] !== undefined;
}

/** Sıradaki oynanacak bölüm: açık olup henüz bitirilmemiş ilk bölüm (hepsi bittiyse sonuncusu). */
export function currentLevel(progress: Record<string, LevelResult> = getProgress()): Level {
  return LEVELS.find((l) => progress[l.id] === undefined) ?? LEVELS[LEVELS.length - 1];
}

/** Bölgenin kaçış bölümü bitirildiyse bölge tamamlanmıştır (sonsuz modda açılır). */
export function isZoneComplete(zoneIndex: number, progress: Record<string, LevelResult> = getProgress()): boolean {
  const last = LEVELS.find((l) => l.zoneIndex === zoneIndex && l.escape);
  return last !== undefined && progress[last.id] !== undefined;
}
