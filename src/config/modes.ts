// Bölümlü ve sonsuz modun ayarları.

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
  /** Bölgenin yeni engelini öğreten bölüm: Zone.intro desenleri kullanılır. */
  intro?: boolean;
  /** Desenler arası boşluk çarpanı (1 = normal; büyük = daha rahat). */
  gapScale?: number;
}

export const LEVEL = {
  /** Her bölgede bu bölümler sırayla oynanır. */
  shape: [
    { length: 14000, speed: 460, maxSpeed: 600, intro: true, gapScale: 1.3 },
    { length: 17000, speed: 480, maxSpeed: 660, gapScale: 1.1 },
    { length: 20000, speed: 500, maxSpeed: 720 },
    { length: 23000, speed: 520, maxSpeed: 780 },
    { length: 22000, speed: 600, maxSpeed: 880, escape: true, gapScale: 0.9 },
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
