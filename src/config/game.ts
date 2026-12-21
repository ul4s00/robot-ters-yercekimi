// Oyunun temel ayarları: ekran, robot, hız, engel boyutları, skor, renkler.
// Tüm ayarlar src/config/ altında; her yerden '../config' ile içe aktarılır.
// Koordinatlar 720x1280 sanal ekrana göredir (dikey, 9:16). Phaser bunu ekrana sığdırır.

export const GAME_W = 720;
export const GAME_H = 1280;

/** Koridorun tavan ve zemin çizgileri (y). */
export const CEIL_Y = 240;
export const FLOOR_Y = 1040;

export const PLAYER = {
  x: 180,
  radius: 30,
  /** Çarpışma çemberi görselden bu kadar küçük (affedici) */
  hitShrink: 4,
  /** Yıldız toplama çemberi robottan bu kadar büyük */
  starReach: 20,
  spriteSize: { width: 120, height: 144 },
  /** İki çizimde de taban çizgisi, 96 birimlik görünümün 90. biriminde. */
  get footOffset() { return (90 / 96 - 0.5) * this.spriteSize.height; },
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
  /** Havadayken yapılabilen ek çevirme sayısı; yüzeye değince yenilenir. */
  airFlips: 1,
  /** Takla: her çevirmede robot hep ileri doğru yarım tur döner; bu hızla hedef açıya yaklaşır (1/s) */
  spin: 14,
  /** Çevirmede arkada kalan soluk iz: kopya sayısı, aralık (s), ömür (s), başlangıç saydamlığı, rengi */
  trail: { count: 6, interval: 0.03, life: 0.2, alpha: 0.4, tint: 0x62ffe6 },
  /** Göz kırpma: rastgele aralık (s) ve kapalı kalma süresi (s) */
  blink: { min: 2.2, max: 5.5, duration: 0.12 },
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
  gapMin: 0.75,
  gapMax: 1.15,
  gapExtra: 100,
  /** Sıradaki engelin bir öncekinin karşı tarafına gelme ihtimali (0.5 = tamamen rastgele) */
  alternate: 0.7,
  /** Bir engel grubunun yanına yıldız konma ihtimali ve sıradaki yıldızların aralığı (px) */
  starChance: 0.65,
  starGap: 60,
};

/** Yeni engel tiplerinin ölçüleri ve hareketleri. Süreler saniye. */
export const OBSTACLE = {
  /** Kristal: koridorun ortasında asılı blok; içinden çevrilemez. */
  crystal: { minW: 170, maxW: 300, minH: 150, maxH: 230, maxOffset: 140, inset: 8 },
  /** Kristal geçit: önce bir yüzeyde, kısa süre sonra diğerinde kristal; arada çevirmek gerekir. */
  crystalGate: { w: 90, height: 0.42, gap: 0.8 },
  /** Testere: yukarı-aşağı gidip gelir; bütün koridoru tarar. */
  saw: { radius: 44, period: 1.9, teeth: 10, spin: 9, rail: 6 },
  /** Sarkıt: robot yaklaşınca titrer, karşı yüzeye düşer ve orada kısa diken olarak kalır. */
  icicle: { w: 56, h: 130, trigger: 0.85, shake: 0.32, jitter: 4, gravity: 4200, stubH: 58 },
  /** Buz sarkıtı sırası: uzun diken sırası */
  icicleRow: { min: 4, max: 6 },
  /** Zıplatan mantar: üstünden geçerken yerçekimini çevirir. Tehlike değil (pembe). */
  mushroom: { w: 128, h: 44, trapGap: 0.6 },
};

/** Güçlendirmeler (iki modda da). Süreler saniye. */
export type PowerKind = 'shield' | 'magnet' | 'slow';
export const POWER = {
  kinds: ['shield', 'magnet', 'slow'] as readonly PowerKind[],
  /** Bir engel grubunun ardına güçlendirme konma ihtimali */
  chance: 0.08,
  /** İlk bu kadar engel grubunda güçlendirme çıkmaz */
  minGroups: 4,
  /** Toplama yarıçapı (px) */
  reach: 58,
  /** Kalkan: bir çarpmayı affeder, ardından kısa süre dokunulmazlık */
  shield: { invuln: 1, bubbleRadius: 72 },
  /** Mıknatıs: yakındaki yıldızlar robota uçar */
  magnet: { time: 8, range: 340, pull: 1200 },
  /** Yavaşlatma: hız bu oranla çarpılır; geçişler yumuşak */
  slow: { time: 4.5, factor: 0.6, ease: 4 },
};

/** Yakın kaçış ve kombo. Süreler saniye. */
export const COMBO = {
  /** Engele bu kadar px'ten yakın geçince yakın kaçış sayılır */
  nearMiss: 26,
  /** Yakın kaçış puanı × kombo çarpanı */
  points: 10,
  max: 5,
  /** Bu süre içinde yeni yakın kaçış olmazsa kombo sıfırlanır */
  window: 2.5,
  /** 3'lü yıldız sırasının hepsini toplayınca */
  rowBonus: 15,
  popupRise: 90,
  popupTime: 700,
};

/** Kaçış bölümünde soldan yaklaşan göçük. */
export const ESCAPE = {
  /** Göçüğün sağ kenarının başlangıç x'i (baştan görünür) ve ilerleme hızı (px/s).
   *  Robot x=180'de: ~30 sn'lik kaçışta yıldız toplamadan yetişir, birkaç yıldız yeter. */
  startX: 30,
  creep: 6,
  /** Her yıldız göçüğü bu kadar geri iter (px) */
  pushBack: 20,
  shake: 0.0018,
  /** Göçük çizimi: genişlik, kenar çıkıntılarının derinliği ve sayısı; gürültü aralığı (s) */
  width: 420,
  jag: 34,
  steps: 14,
  rumbleEvery: 1.2,
};

/** Bölümlerde en iyi koşunun yarı saydam kopyası. */
export const GHOST = {
  /** Kayıt aralığı (s) */
  sample: 0.05,
  alpha: 0.32,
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
  /** Elmas: değerli para birimi (sarı yıldızdan ve mavi güçlendirmeden ayrı, açık camgöbeği) */
  gem: 0x8af3ff,
  gemDark: 0x2bb7d6,
  /** Zıplatan mantar: tehlike değil, yardım/tuzak → pembe */
  mushroom: 0xff8fd8,
  mushroomDark: 0xc45fa8,
  /** Güçlendirmeler: kırmızı ve sarıdan ayrı → mavi */
  power: 0x4da3ff,
  powerDark: 0x1f5fae,
};

/**
 * Öğretici. İlk bölümde (hiç bitirilmemişse) robotun yüzeyindeki ilk engel yaklaşınca oyun ağır çekime girer,
 * oyuncu dokununca normale döner. Engel ve güçlendirmeler ilk ekrana girdiklerinde bir kez tanıtılır.
 */
export const TUTORIAL = {
  /** Ağır çekimde zaman çarpanı ve geçiş hızı (1/sn) */
  slow: 0.25, ease: 8,
  /** Engel robotun bu kadar önündeyken (px) ağır çekim başlar, stop kadar yakınken oyun durur */
  lead: 380, stop: 220,
  /** Bu kadar engel yönlendirmeyle geçilir */
  dodges: 2,
  /** Kısa ipuçlarının ekranda kalma süresi (ms) */
  hold: 2600, praiseHold: 900,
};

/** Sonsuz modda yıldızla devam: fiyat, koruma süresi (sn), robotun önünde temizlenen yol (px). */
export const CONTINUE = { cost: 25, invuln: 2, clear: 700 };

/** Titreşim süreleri (ms). */
export const SFX = { death: 80, vibrateTest: 40 };

export const FONT = 'Rubik, system-ui, sans-serif';

/** Geliştirici modu (yalnızca `npm run dev` ile, adrese ?dev eklenince). */
export const DEV = {
  /** N tuşu: bölümde kapıya bu kadar kala atlar, sonsuz modda bu kadar ileri gider (px) */
  gateLead: 1400,
  skip: 4000,
  /** + / - tuşlarıyla hız çarpanı */
  speedStep: 0.25,
  minSpeed: 0.25,
  maxSpeed: 3,
  /** Bilgi satırı (sol üst köşe) ve çarpışma kutuları */
  textX: 12,
  textY: 8,
  textSize: 20,
  boxAlpha: 0.9,
  nearAlpha: 0.35,
  /**
   * Ölçüm botu (?dev&bot). reaction: dokunuşun gecikmesi (insan ~0.15–0.25 s),
   * grid: düşündüğü dokunuş anlarının aralığı, horizon: ne kadar ileriyi düşündüğü (s),
   * margin: engellerden bıraktığı pay (px), turbo: karede kaç adım oynadığı.
   */
  bot: { reaction: 0.18, grid: 0.1, horizon: 1.3, margin: 4, turbo: 3, nextDelay: 900 },
};
