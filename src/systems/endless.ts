import { ENDLESS, SCORE, ZONES, Zone } from '../config';
import { isZoneComplete } from './levels';

/** Göstergede yazacak "sıradaki" bilgisi. */
export type NextZone =
  | { zone: Zone; locked: false; points: number; fraction: number }
  | { zone: Zone; locked: true };

/**
 * Sonsuz modun bölge sırası. Kum Mağarası her zaman açıktır; diğer bölgeler
 * bölümlü modda bitirilince eklenir. Her ENDLESS.zoneLength px'te bir sonraki açık
 * bölgeye geçilir, sonuncudan sonra başa dönülür.
 */
export class EndlessRoute {
  private open: number[];

  constructor() {
    this.open = ZONES.map((_, i) => i).filter((i) => i === 0 || isZoneComplete(i));
  }

  /** dist mesafesinde bulunulan bölgenin ZONES içindeki sırası. */
  zoneIndexAt(dist: number): number {
    return this.open[Math.floor(dist / ENDLESS.zoneLength) % this.open.length];
  }

  /** Sıradaki açık bölge ve ona kalan puan; tek bölge açıksa kilitli ilk bölge. */
  next(dist: number): NextZone {
    if (this.open.length === 1) {
      const locked = ZONES.findIndex((_, i) => !this.open.includes(i));
      if (locked >= 0) return { zone: ZONES[locked], locked: true };
    }
    const slot = Math.floor(dist / ENDLESS.zoneLength);
    const into = dist - slot * ENDLESS.zoneLength;
    return {
      zone: ZONES[this.open[(slot + 1) % this.open.length]],
      locked: false,
      points: Math.ceil((ENDLESS.zoneLength - into) / SCORE.pxPerPoint),
      fraction: into / ENDLESS.zoneLength,
    };
  }
}
