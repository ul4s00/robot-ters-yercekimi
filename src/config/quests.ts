// Günlük görevler ve günlük seri. Her gün her zorluktan bir görev seçilir (tarihle tohumlanır, herkese aynı).

/** Görevin ölçtüğü şey. add: gün boyu birikir, max: tek koşudaki en iyi değer. */
export type QuestMetric = 'flips' | 'airFlips' | 'stars' | 'runStars' | 'endlessScore' | 'levels' | 'threeStars' | 'runs';
export const QUEST_MAX_METRICS: readonly QuestMetric[] = ['runStars', 'endlessScore'];

export interface QuestDef {
  id: string;
  /** Türkçe görev metni; {n} hedefle değişir */
  text: string;
  metric: QuestMetric;
  target: number;
  /** Ödül (yıldız) */
  reward: number;
  /** Ek ödül (elmas): yalnızca zor görevlerde */
  gems?: number;
}

/** Üç zorluk; her gün her birinden bir görev. */
export const QUEST_TIERS: QuestDef[][] = [
  [
    { id: 'flips20', text: '{n} kez yerçekimini çevir', metric: 'flips', target: 20, reward: 10 },
    { id: 'stars30', text: 'Toplam {n} yıldız topla', metric: 'stars', target: 30, reward: 10 },
    { id: 'runs5', text: '{n} koşu oyna', metric: 'runs', target: 5, reward: 10 },
    { id: 'endless300', text: 'Sonsuz modda {n} puan yap', metric: 'endlessScore', target: 300, reward: 10 },
  ],
  [
    { id: 'air5', text: 'Havada {n} kez çevir', metric: 'airFlips', target: 5, reward: 15 },
    { id: 'runStars15', text: 'Tek koşuda {n} yıldız topla', metric: 'runStars', target: 15, reward: 15 },
    { id: 'levels2', text: '{n} bölüm bitir', metric: 'levels', target: 2, reward: 15 },
    { id: 'flips60', text: '{n} kez yerçekimini çevir', metric: 'flips', target: 60, reward: 15 },
  ],
  [
    { id: 'air15', text: 'Havada {n} kez çevir', metric: 'airFlips', target: 15, reward: 25, gems: 2 },
    { id: 'stars80', text: 'Toplam {n} yıldız topla', metric: 'stars', target: 80, reward: 25, gems: 2 },
    { id: 'endless800', text: 'Sonsuz modda {n} puan yap', metric: 'endlessScore', target: 800, reward: 25, gems: 2 },
    { id: 'threeStar1', text: 'Bir bölümü 3 yıldızla bitir', metric: 'threeStars', target: 1, reward: 25, gems: 2 },
  ],
];

/** Günlük seri: art arda her gün alınan ödül (1.–7. gün); bir gün kaçarsa 1. güne döner, 7'den sonra başa sarar. */
export const STREAK_REWARDS = [5, 10, 15, 20, 25, 30, 60];
