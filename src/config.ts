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
  spriteSize: { width: 80, height: 96 },
  /** Bir döngü iki adım. Hız arttıkça adım sıklığı da artar. */
  run: { frames: 12, cyclesPerSecond: 2.8, maxCyclesPerSecond: 4.2 },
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

// ---------------------------------------------------------------------------
// Bölümlü mod. Ayrıntılar için GAME_DESIGN.md → "Modlar".
// ---------------------------------------------------------------------------

/** Bir bölgedeki tek bölümün şekli. */
export interface LevelShape {
  /** Kapıya kadar mesafe (px). ~500 px/s hızda 14000 px ≈ 28 sn. */
  length: number;
  /** Başlangıç ve en yüksek hız (px/s); arada SPEED.gainPerPx ile artar. */
  speed: number;
  maxSpeed: number;
  /** Bölgenin son, hızlı ve gergin bölümü. Bitince gemiye parça takılır. */
  escape?: boolean;
}

export const LEVEL = {
  /** Her bölgede bu bölümler sırayla oynanır. */
  shape: [
    { length: 14000, speed: 460, maxSpeed: 600 },
    { length: 17000, speed: 480, maxSpeed: 660 },
    { length: 20000, speed: 500, maxSpeed: 720 },
    { length: 23000, speed: 520, maxSpeed: 780 },
    { length: 22000, speed: 600, maxSpeed: 880, escape: true },
  ] as readonly LevelShape[],
  /** Her sonraki bölgede bölümler bu kadar daha hızlı (px/s). */
  zoneSpeedBonus: 40,
  /** Toplanan yıldız oranı → derece: en az %50 = 1, %80 = 2, %100 = 3 yıldız. */
  starThresholds: [0.5, 0.8, 1],
  /** Kapıdan önce engelsiz bırakılan mesafe (px). */
  gateClear: 700,
  gateWidth: 110,
  /** Kapıya varınca sonuç ekranı açılmadan önceki bekleme (ms). */
  finishDelay: 750,
};

/** Sonsuz mod: açık bölgeler arasında sırayla geçilir. */
export const ENDLESS = {
  /** Her bölgede kalınan mesafe (px). SCORE.pxPerPoint = 20 ile 1000 puan. */
  zoneLength: 20000,
};

/** Bölgenin tavan/zemin şeridinin görsel anahtarı (BootScene üretir, Background kullanır). */
export function bandKey(zone: Zone, side: 'top' | 'bottom'): string {
  return `band-${side}-${zone.id}`;
}

/** Arayüz yerleşimi 720×1280 sanal ekrana göre. */
export const UI = {
  ink: 0x061b32,
  rim: 0x33818b,
  border: 3,
  iconSize: 64,
  pilotAngle: 0,
  icons: ['cup', 'sound', 'mute', 'play', 'retry', 'home', 'tap', 'count'] as const,
  artwork: ['icons', 'action', 'title', 'orbit', 'pilot', 'ship'],
  font: { hint: 29, small: 30, value: 37, action: 60, heading: 62, score: 98 },
  button: { width: 444, height: 132, press: 8, labelOffset: 40, gap: 16, shadow: 12, radius: 45 },
  tool: { size: 96, icon: 52, pressScale: 0.91 },
  menu: {
    top: 90, inset: 42, recordWidth: 228, recordHeight: 84, recordIcon: 56,
    recordOffset: 49, labelOffset: 85, labelSize: 24, recordGap: 16, maxValueWidth: 128,
    titleY: 317, orbitY: 678, playY: 978, endlessY: 1112, tipY: 1206, tipX: 33, tap: 46,
    pilotScale: 0.85, drift: 10, duration: 1650, tilt: 4,
  },
  hud: {
    y: 113, left: 135, right: GAME_W - 135, width: 212, height: 80,
    iconOffset: 66, icon: 50, numberOffset: 28, labelY: 51, scoreY: 128,
    maxScoreWidth: 222, maxValueWidth: 122, zoneY: 1112,
    /** Zemindeki ilerleme çubuğu ve altındaki "Sonraki: ..." yazısı */
    barY: 1166, barWidth: 440, barHeight: 22, barInset: 4, nextY: 1218,
    /** Bölgeye girerken koridorda beliren büyük başlık (ms) */
    bannerY: 560, bannerPadX: 44, bannerHeight: 108, bannerHold: 1300, bannerFade: 300,
  },
  result: {
    pilotY: 292, pilotScale: 0.54, titleY: 447, labelY: 548, scoreY: 632,
    statsY: 751, offset: 118, retryY: 920, menuY: 1073, menuHeight: 100, menuWidth: 328,
    homeOffset: 102, textOffset: 31, homeSize: 44, linkGap: 14, duration: 260, scoreScale: 0.6, maxScoreWidth: 550,
  },
  /** İlk açılıştaki gemi çakılma sahnesi. Süreler ms. */
  intro: {
    /** Gemi ekran dışından buraya düşer */
    startX: -180, startY: -220, startAngle: 38,
    crashX: 390, crashY: 900, fall: 1150, settleAngle: 16, shipScale: 0.62,
    /** Etrafa saçılan yıldız parçaları */
    shards: 8, shardMin: 360, shardMax: 640, shardRise: 260, shardDuration: 1000, shardScale: 1.4,
    trailEvery: 18, shake: 320, shakeStrength: 0.02, flash: 180,
    /** Robot gemiden fırlar */
    popDelay: 500, pilotScale: 0.4, pilotX: 300, pilotRise: 200, pilotDuration: 520,
    bubbleY: 560, bubblePadX: 34, bubbleHeight: 84, bubbleDelay: 380,
    hold: 1700, fade: 380, skipY: 1190,
  },
  /** Yol haritası (bölüm seçme). Yol aşağıdan yukarı çıkar. */
  map: {
    gap: 200, sway: 180, swayFreq: 0.95, bottom: 330, top: 330,
    node: 50, escapeNode: 62, path: 26, pathInner: 12,
    header: 186, headerY: 92, total: 220, title: 44,
    stars: 24, starsY: 74, starsGap: 30, pilotScale: 0.3, pilotY: 104, ship: 0.16, shipX: 84,
    zoneLabelHeight: 60, zonePadX: 30, bandAlpha: 0.8, dragThreshold: 12, focus: 0.62,
  },
  /** Bölüm sonu ekranı. Diğer yerleşim UI.result ile ortak. */
  levelDone: { starsY: 590, starScale: 2.4, starGap: 150, starDelay: 180, partY: 512, linkOffset: 160, linkWidth: 280 },
  /** Menü açılışındaki kısa giriş (intro'dan sonra ya da tekrar açılışta). */
  menuEntrance: { drop: 260, rise: 220, duration: 620, stagger: 120 },
};
