/**
 * Başarımlar: her birinde bronz, gümüş, altın kademesi. Kademe dolunca "Al" ile elmas verilir.
 * Sayaçlar kalıcıdır (ty-stats); bölüm, bölge ve ürün sayıları kayıttan hesaplanır.
 */
export type AchievementStat =
  | 'flips' | 'airFlips' | 'stars' | 'runs' | 'nearMiss' | 'bestCombo' | 'bestEndless' | 'weeks'
  | 'zones' | 'threeStars' | 'owned';

/** Kalıcı sayaçlarda en yüksek değer tutulanlar (toplanmaz). */
export const ACHIEVEMENT_MAX_STATS: AchievementStat[] = ['bestCombo', 'bestEndless'];

export type AchievementGroup = 'İlerleme' | 'Beceri' | 'Biriktirme' | 'Koleksiyon';

export interface AchievementDef {
  /** Kayıtta kullanılır; değiştirilirse alınan kademeler kaybolur. */
  id: string;
  group: AchievementGroup;
  name: string;
  stat: AchievementStat;
  /** Bronz, gümüş, altın eşikleri */
  tiers: [number, number, number];
  /** İlerleme yazısı: "120/150 havada çevirme" */
  unit: string;
}

export const ACHIEVEMENT_TIERS = {
  /** Kademe başına elmas ödülü: bronz, gümüş, altın */
  gems: [1, 2, 4],
  colors: [0xd98a4b, 0xc9dbe6, 0xffd84d],
  names: ['Bronz', 'Gümüş', 'Altın'],
};

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'explorer', group: 'İlerleme', name: 'Gezegen kâşifi', stat: 'zones', tiers: [1, 2, 4], unit: 'gezegen' },
  { id: 'perfect', group: 'İlerleme', name: 'Kusursuz', stat: 'threeStars', tiers: [3, 10, 20], unit: '3 yıldızlı bölüm' },
  { id: 'acrobat', group: 'Beceri', name: 'Havada akrobat', stat: 'airFlips', tiers: [25, 150, 500], unit: 'havada çevirme' },
  { id: 'close', group: 'Beceri', name: 'Kıl payı', stat: 'nearMiss', tiers: [20, 100, 400], unit: 'yakın kaçış' },
  { id: 'combo', group: 'Beceri', name: 'Kombo ustası', stat: 'bestCombo', tiers: [3, 4, 5], unit: 'kombo' },
  { id: 'collector', group: 'Biriktirme', name: 'Yıldız toplayıcı', stat: 'stars', tiers: [200, 1000, 5000], unit: 'yıldız' },
  { id: 'flipper', group: 'Biriktirme', name: 'Ters düz', stat: 'flips', tiers: [300, 2000, 10000], unit: 'çevirme' },
  { id: 'runner', group: 'Biriktirme', name: 'Koşucu', stat: 'runs', tiers: [25, 100, 500], unit: 'koşu' },
  { id: 'endless', group: 'Biriktirme', name: 'Sonsuzluk', stat: 'bestEndless', tiers: [500, 1500, 3000], unit: 'sonsuz skoru' },
  { id: 'stylish', group: 'Koleksiyon', name: 'Şık robot', stat: 'owned', tiers: [1, 3, 6], unit: 'ürün' },
  { id: 'loyal', group: 'Koleksiyon', name: 'Sadık', stat: 'weeks', tiers: [1, 3, 10], unit: 'tam hafta seri' },
];
