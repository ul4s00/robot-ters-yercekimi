// Oyunun tüm ayar değerleri burada. Denge/his değişiklikleri için önce burayı düzenle.
// Koordinatlar 720x1280 sanal ekrana göredir (dikey, 9:16). Phaser bunu ekrana sığdırır.

export const GAME_W = 720;
export const GAME_H = 1280;

/** Koridorun tavan ve zemin çizgileri (y). */
export const CEIL_Y = 240;
export const FLOOR_Y = 1040;

export const PLAYER = {
  x: 180,
  radius: 30,
  /** px/s² — yerçekimi ivmesi */
  gravity: 5400,
  /** Çevirme anında verilen ilk hız (px/s) */
  flipKick: 360,
  /** Yüzeyden ayrıldıktan sonra hâlâ çevirmeye izin verilen süre (s) */
  coyoteTime: 0.08,
  /** Havada basılan dokunuşun hatırlandığı süre (s); yere inince çevirir */
  flipBuffer: 0.14,
};

export const SPEED = {
  start: 460,
  max: 940,
  /** Kat edilen her px için eklenen hız */
  gainPerPx: 0.012,
};

export const SPAWN = {
  firstGap: 840,
  spikeUnit: 52,
  spikeHeight: 60,
  pillarWidth: 68,
  pillarMinH: 280,
  pillarMaxH: 420,
  /** Engeller arası boşluk = hız * [min,max] + extra */
  gapMin: 0.95,
  gapMax: 1.5,
  gapExtra: 100,
  /** Bir engel grubunun yanına yıldız konma ihtimali */
  starChance: 0.65,
};

export const SCORE = {
  pxPerPoint: 20,
  starPoints: 10,
};

export const COLORS = {
  bg: 0x0c2e2d,
  bgPillar: 0x124241,
  sand: 0xf2a541,
  sandDark: 0xd98a2b,
  sandLight: 0xffc46b,
  red: 0xe63946,
  redDark: 0x6b2c3a,
  cream: 0xfff6e6,
  creamDark: 0xd9cdb8,
  cyan: 0x5ff2d6,
  star: 0xffd84d,
};

export const FONT = 'Rubik, system-ui, sans-serif';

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
export type PatternId = 'spikes' | 'pillar' | 'doubleSpike';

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
}

/** Bölgeler oyundaki sırayla. 2–4'ün yeni engelleri v0.3'te eklenecek; şimdilik Bölge 1'in desenlerini kullanırlar. */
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
  },
  {
    id: 'crystal',
    name: 'Kristal Mağara',
    shipPart: 'Kanat',
    palette: { bg: 0x1d1838, bgPillar: 0x2a2450, surface: 0xb59cff, surfaceDark: 0x8f74e6, surfaceLight: 0xd6c8ff },
    patterns: { spikes: 45, pillar: 30, doubleSpike: 25 },
  },
  {
    id: 'mushroom',
    name: 'Mantar Ormanı',
    shipPart: 'Anten',
    palette: { bg: 0x16261c, bgPillar: 0x213a2a, surface: 0xd98fd9, surfaceDark: 0xb56cb5, surfaceLight: 0xf2b8f2 },
    patterns: { spikes: 45, pillar: 30, doubleSpike: 25 },
  },
  {
    id: 'ice',
    name: 'Buz Çekirdeği',
    shipPart: 'Kokpit',
    palette: { bg: 0x0f2236, bgPillar: 0x173352, surface: 0xbfe6ff, surfaceDark: 0x8cc4e8, surfaceLight: 0xe6f6ff },
    patterns: { spikes: 45, pillar: 30, doubleSpike: 25 },
  },
];

/** Bölgenin tavan/zemin şeridinin görsel anahtarı (BootScene üretir, Background kullanır). */
export function bandKey(zone: Zone, side: 'top' | 'bottom'): string {
  return `band-${side}-${zone.id}`;
}
