import { COLORS } from './game';

// ---------------------------------------------------------------------------
// Bölgeler. Ayrıntılar için GAME_DESIGN.md → "Bölgeler".
// ---------------------------------------------------------------------------

/**
 * Bir bölgenin ortam renkleri. Kırmızı (tehlike) ve sarı (yıldız) burada yok:
 * onlar her bölgede aynıdır ve COLORS'tan gelir.
 */
export interface ZonePalette {
  /** Koridorun arka planı */
  bg: number;
  /** Arka plandaki paralaks sütunlar */
  bgPillar: number;
  /** Tavan ve zemin */
  surface: number;
  surfaceDark: number;
  surfaceLight: number;
}

/** Engel desenleri. Yeni bir desen eklenince buraya ve ObstacleSpawner.spawn()'a eklenir. */
export const PATTERN_IDS = [
  'spikes', 'pillar', 'doubleSpike',
  'crystal', 'crystalGate',
  'saw', 'bouncer',
  'stalactite', 'icicles',
] as const;
export type PatternId = (typeof PATTERN_IDS)[number];

export interface Zone {
  /** Kayıt ve görsel anahtarlarında kullanılır; yayından sonra değiştirme. */
  id: string;
  /** Ekranda görünen ad */
  name: string;
  /** Bölge bitince gemiye takılan parça */
  shipPart: string;
  palette: ZonePalette;
  /** Desen ağırlıkları: sayı büyüdükçe desen daha sık çıkar. Yazılmayan desen bu bölgede çıkmaz. */
  patterns: Partial<Record<PatternId, number>>;
  /** Bölgenin 1. bölümü: yeni engeli tek başına, geniş aralıklarla öğretir. */
  intro: Partial<Record<PatternId, number>>;
}

/** Bölgeler oyundaki sırayla. Her bölge bir yeni engel getirir; öncekiler daha seyrek çıkmaya devam eder. */
export const ZONES: readonly Zone[] = [
  {
    id: 'sand',
    name: 'Kum Mağarası',
    shipPart: 'Motor',
    palette: {
      bg: COLORS.bg,
      bgPillar: COLORS.bgPillar,
      surface: COLORS.sand,
      surfaceDark: COLORS.sandDark,
      surfaceLight: COLORS.sandLight,
    },
    patterns: { spikes: 45, pillar: 30, doubleSpike: 25 },
    intro: { spikes: 60, pillar: 40 },
  },
  {
    id: 'crystal',
    name: 'Kristal Mağara',
    shipPart: 'Kanat',
    palette: { bg: 0x1d1838, bgPillar: 0x2a2450, surface: 0xb59cff, surfaceDark: 0x8f74e6, surfaceLight: 0xd6c8ff },
    patterns: { spikes: 25, pillar: 15, doubleSpike: 15, crystal: 28, crystalGate: 17 },
    intro: { crystal: 65, spikes: 20, crystalGate: 15 },
  },
  {
    id: 'mushroom',
    name: 'Mantar Ormanı',
    shipPart: 'Anten',
    palette: { bg: 0x16261c, bgPillar: 0x213a2a, surface: 0xd98fd9, surfaceDark: 0xb56cb5, surfaceLight: 0xf2b8f2 },
    patterns: { spikes: 18, pillar: 10, doubleSpike: 10, crystal: 12, crystalGate: 8, saw: 25, bouncer: 17 },
    intro: { saw: 55, bouncer: 25, spikes: 20 },
  },
  {
    id: 'ice',
    name: 'Buz Çekirdeği',
    shipPart: 'Kokpit',
    palette: { bg: 0x0f2236, bgPillar: 0x173352, surface: 0xbfe6ff, surfaceDark: 0x8cc4e8, surfaceLight: 0xe6f6ff },
    patterns: { spikes: 10, pillar: 8, doubleSpike: 8, crystal: 10, crystalGate: 8, saw: 14, bouncer: 10, stalactite: 20, icicles: 12 },
    intro: { stalactite: 60, icicles: 20, spikes: 20 },
  },
];

/** Bölgenin tavan/zemin şeridinin görsel anahtarı (BootScene üretir, Background kullanır). */
export function bandKey(zone: Zone, side: 'top' | 'bottom'): string {
  return `band-${side}-${zone.id}`;
}
