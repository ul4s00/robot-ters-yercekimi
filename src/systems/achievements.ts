import {
  ACHIEVEMENTS, ACHIEVEMENT_MAX_STATS, ACHIEVEMENT_TIERS, AchievementDef, AchievementStat, SHOP, ZONES,
} from '../config';
import { mirror } from '../utils/persist';
import { getBest, getProgress } from '../utils/storage';
import { addGems, getOwned } from '../utils/wallet';
import { isZoneComplete } from './levels';

const STATS_KEY = 'ty-stats';
const CLAIMED_KEY = 'ty-achievements';

type Saved = Partial<Record<string, number>>;

function read(key: string): Saved {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as Saved) : {};
  } catch {
    return {};
  }
}

function write(key: string, value: Saved): void {
  const text = JSON.stringify(value);
  try {
    localStorage.setItem(key, text);
  } catch {
    /* depolama kapalı: bu oturumda geçerli */
  }
  mirror(key, text);
}

/** Kalıcı sayaca ekler (en yüksek tutulanlarda büyükse yazar). */
export function record(stat: AchievementStat, amount: number): void {
  if (amount <= 0) return;
  const stats = read(STATS_KEY);
  const old = stats[stat] ?? 0;
  stats[stat] = ACHIEVEMENT_MAX_STATS.includes(stat) ? Math.max(old, amount) : old + amount;
  write(STATS_KEY, stats);
}

/** Sayacın şimdiki değeri: bölge, bölüm ve ürün sayıları kayıttan hesaplanır. */
function value(stat: AchievementStat, stats: Saved): number {
  if (stat === 'zones') return ZONES.filter((_, i) => isZoneComplete(i)).length;
  if (stat === 'threeStars') return Object.values(getProgress()).filter((r) => r.stars === 3).length;
  if (stat === 'owned') return SHOP.items.filter((i) => !i.basic && getOwned().has(i.id)).length;
  if (stat === 'bestEndless') return Math.max(stats[stat] ?? 0, getBest());
  return stats[stat] ?? 0;
}

export interface AchievementView extends AchievementDef {
  value: number;
  /** Ulaşılan kademe sayısı (0–3) */
  reached: number;
  /** Ödülü alınan kademe sayısı (0–3) */
  claimed: number;
}

export function achievements(): AchievementView[] {
  const stats = read(STATS_KEY);
  const claimed = read(CLAIMED_KEY);
  return ACHIEVEMENTS.map((a) => {
    const v = value(a.stat, stats);
    return { ...a, value: v, reached: a.tiers.filter((t) => v >= t).length, claimed: claimed[a.id] ?? 0 };
  });
}

/** Ulaşılmış ama alınmamış kademelerin elmasını verir. Verilen elmas sayısını döner. */
export function claimAchievement(id: string): number {
  const view = achievements().find((a) => a.id === id);
  if (!view || view.reached <= view.claimed) return 0;
  const gems = ACHIEVEMENT_TIERS.gems.slice(view.claimed, view.reached).reduce((s, g) => s + g, 0);
  const claimed = read(CLAIMED_KEY);
  claimed[id] = view.reached;
  write(CLAIMED_KEY, claimed);
  addGems(gems);
  return gems;
}

/** Menüdeki işaret: alınmayı bekleyen başarım var mı. */
export function achievementWaiting(): boolean {
  return achievements().some((a) => a.reached > a.claimed);
}
