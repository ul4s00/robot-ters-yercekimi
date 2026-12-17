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
