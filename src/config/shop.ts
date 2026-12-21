/** Robotun giyebileceği ürün türleri. Her türden aynı anda bir ürün giyilir. */
export const SHOP_SLOTS = ['hat', 'color'] as const;
export type ShopSlot = (typeof SHOP_SLOTS)[number];

export interface ShopItem {
  /** Kayıtta ve çizim anahtarında kullanılır; değiştirilirse satın alınan ürün kaybolur. */
  id: string;
  slot: ShopSlot;
  /** Mağazada görünen Türkçe ad */
  name: string;
  /** Yıldız fiyatı. 0 ise bedava; almak için dokunmak yeter. */
  price: number;
  /** Verilirse bu bölgenin kaçış bölümü bitmeden satın alınamaz (ZONES[].id). */
  unlock?: string;
  /** Varsayılan görünüm: her zaman sahip olunur, giyilince o türdeki ürün çıkarılır (ör. robotun kendi rengi). */
  basic?: boolean;
  /** 'gem': nadir ürün, fiyat elmas cinsinden */
  currency?: 'gem';
}

/** Elmas: zor görevlerden (ileride satın alarak) kazanılır; nadir ürün, yıldıza çevirme ve seri kurtarmada harcanır. */
export const GEMS = {
  /** 1 elmas kaç yıldız eder */
  exchange: 20,
  /** Tek gün kaçırılan seriyi kurtarma bedeli */
  rescueCost: 3,
};

/**
 * Yıldız mağazası. Ürünler yalnızca görünümü değiştirir, oyunu kolaylaştırmaz.
 * Ucuz ürünler 2–3 iyi bölüme, pahalılar uzun süreli birikime denk gelir (iyi bir bölüm ~15–25 yıldız).
 */
export const SHOP = {
  /** Kayıt sürümü 0 → 1 geçişinde (cüzdan yokken) bitirilmiş her bölüm için verilen hoş geldin yıldızı */
  welcomePerLevel: 10,
  items: [
    { id: 'cap', slot: 'hat', name: 'Kep', price: 40 },
    { id: 'beanie', slot: 'hat', name: 'Bere', price: 60 },
    { id: 'cowboy', slot: 'hat', name: 'Kovboy şapkası', price: 150 },
    { id: 'crown', slot: 'hat', name: 'Taç', price: 400 },
    { id: 'mushroomCap', slot: 'hat', name: 'Mantar şapka', price: 0, unlock: 'mushroom' },
    { id: 'iceCrown', slot: 'hat', name: 'Buz tacı', price: 0, unlock: 'ice' },
    { id: 'classic', slot: 'color', name: 'Kendi rengi', price: 0, basic: true },
    { id: 'mint', slot: 'color', name: 'Nane', price: 30 },
    { id: 'sunset', slot: 'color', name: 'Gün batımı', price: 80 },
    { id: 'midnight', slot: 'color', name: 'Gece mavisi', price: 200 },
    { id: 'gold', slot: 'color', name: 'Altın', price: 8, currency: 'gem' },
  ] satisfies ShopItem[] as ShopItem[],
};

/** Şapkanın robottaki yeri: merkez (x, y) 400×480 duruş çizimine (pilot.svg) göre; ölçek 160×120 şapka çizimine göre. */
export interface HatFit {
  x: number;
  y: number;
  scale: number;
  angle: number;
}

/** Şapka yerleşimi (Codex, designs/pending/shop/hats.json). Koşu karelerinde y'ye runOffsets eklenir (80×96 kare birimi). */
export const HATS = {
  /** Şapka çiziminin boyutu */
  width: 160, height: 120,
  /** Büyük robotta da keskin kalsın diye çizim bu kat büyük yüklenir */
  resolution: 3,
  /** Duruş çiziminin boyutu; konumlar buna göre */
  baseWidth: 400, baseHeight: 480,
  /** Koşu karesinin genişliği (run.svg birimi) */
  runWidth: 80,
  fit: {
    cap: { x: 231.52, y: 42.33, scale: 2.31, angle: 0 },
    beanie: { x: 214.85, y: 14.78, scale: 2.2, angle: 0 },
    cowboy: { x: 214.42, y: 19.76, scale: 2.48, angle: 0 },
    crown: { x: 214.59, y: 17.76, scale: 2.15, angle: 0 },
    mushroomCap: { x: 214.77, y: 15.77, scale: 2.2, angle: 0 },
    iceCrown: { x: 215.03, y: 12.78, scale: 2.18, angle: 0 },
  } as Record<string, HatFit>,
  runOffsets: [1, 4, 4, 1, -1, -1, 1, 4, 4, 1, -1, -1],
  /**
   * Menüdeki uçan robotun (menuPilot.svg, 600×480) kafası: şapka konumları pilot.svg kafasına göre
   * yazıldığı için oradan buraya taşınır. from: pilot.svg yüz merkezi, to: menuPilot yüz merkezi (px),
   * angle: iki kafa arasındaki eğim farkı (derece), scale: kafa boyu oranı.
   */
  menuHead: { from: { x: 216.4, y: 198.1 }, to: { x: 282, y: 178 }, angle: -21, scale: 0.8, width: 600 },
};

/** Gövde renkleri: pilot.svg ve run.svg içindeki boya kodu → yeni renk (Codex, colors.json). Vizör, gözler ve anten değişmez. */
export const ROBOT_COLORS: Record<string, Record<string, string>> = {
  mint: {
    '#fffef3': '#dafff0',
    '#ffefcf': '#60efbe',
    '#b9d3cf': '#25b49e',
    '#8eabb4': '#37aa98',
    '#ffe2b7': '#63dcb4',
    '#3a536e': '#23756e',
  },
  sunset: {
    '#fffef3': '#fff0bf',
    '#ffefcf': '#ffac6a',
    '#b9d3cf': '#d76d88',
    '#8eabb4': '#c86d81',
    '#ffe2b7': '#ff9863',
    '#3a536e': '#934b6b',
  },
  gold: {
    '#fffef3': '#fff7c2',
    '#ffefcf': '#ffd24a',
    '#b9d3cf': '#d99a1e',
    '#8eabb4': '#c58a1c',
    '#ffe2b7': '#ffc93d',
    '#3a536e': '#7a5a1c',
  },
  midnight: {
    '#fffef3': '#b3d6ff',
    '#ffefcf': '#5978d4',
    '#b9d3cf': '#4851a2',
    '#8eabb4': '#5f76ba',
    '#ffe2b7': '#7b97eb',
    '#3a536e': '#415792',
  },
};
