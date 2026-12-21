// Günlük görevler ve günlük seri: bugünün görevleri, ilerleme, ödül alma. Kayıt: ty-quests, ty-streak.
// Gün, cihazın yerel tarihine göredir (gece yarısı yenilenir).

import Phaser from 'phaser';
import { GEMS, QUEST_MAX_METRICS, QUEST_TIERS, QuestDef, QuestMetric, STREAK_REWARDS } from '../config';
import { mirror } from '../utils/persist';
import { record } from './achievements';
import { addGems, addStars, spendGems } from '../utils/wallet';

const QUESTS_KEY = 'ty-quests';
const STREAK_KEY = 'ty-streak';

interface QuestState {
  date: string;
  ids: string[];
  progress: Partial<Record<QuestMetric, number>>;
  claimed: string[];
}

interface StreakState {
  /** Son ödülün alındığı gün */
  last: string;
  /** O gün alınan ödülün sırası (1–7) */
  day: number;
}

export interface QuestView extends QuestDef {
  value: number;
  done: boolean;
  claimed: boolean;
}

/** Yerel tarih: YYYY-MM-DD */
export function today(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function read<T>(key: string): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : undefined;
  } catch {
    return undefined;
  }
}

function write(key: string, value: object): void {
  const text = JSON.stringify(value);
  try {
    localStorage.setItem(key, text);
  } catch {
    /* depolama kapalı: bu oturumda geçerli */
  }
  mirror(key, text);
}

/** Bugünün görevleri: tarihle tohumlanmış seçim, her zorluktan bir tane. */
function pick(date: string): string[] {
  const rng = new Phaser.Math.RandomDataGenerator([date]);
  return QUEST_TIERS.map((tier) => rng.pick(tier).id);
}

function state(): QuestState {
  const date = today();
  const saved = read<QuestState>(QUESTS_KEY);
  if (saved && saved.date === date && Array.isArray(saved.ids)) return saved;
  return { date, ids: pick(date), progress: {}, claimed: [] };
}

function definition(id: string): QuestDef | undefined {
  for (const tier of QUEST_TIERS) for (const q of tier) if (q.id === id) return q;
  return undefined;
}

export function questText(q: QuestDef): string {
  return q.text.replace('{n}', String(q.target));
}

export function todayQuests(): QuestView[] {
  const s = state();
  return s.ids.flatMap((id) => {
    const q = definition(id);
    if (!q) return [];
    const value = Math.min(q.target, s.progress[q.metric] ?? 0);
    return [{ ...q, value, done: value >= q.target, claimed: s.claimed.includes(id) }];
  });
}

/** Oyundan gelen ilerleme. 'add' ölçüler birikir, 'max' ölçüler en iyiyi tutar. */
export function track(metric: QuestMetric, amount: number): void {
  if (amount <= 0) return;
  const s = state();
  const before = s.progress[metric] ?? 0;
  s.progress[metric] = QUEST_MAX_METRICS.includes(metric) ? Math.max(before, amount) : before + amount;
  write(QUESTS_KEY, s);
}

/** Tamamlanmış görevin ödülünü cüzdana ekler. Verilen ödülü döner (0: alınamadı). */
export function claimQuest(id: string): number {
  const q = todayQuests().find((v) => v.id === id);
  if (!q || !q.done || q.claimed) return 0;
  const s = state();
  s.claimed.push(id);
  write(QUESTS_KEY, s);
  addStars(q.reward);
  addGems(q.gems ?? 0);
  return q.reward;
}

/** Seri durumu: bugünün sırası, bugün alındı mı. */
export function streak(): { day: number; claimed: boolean } {
  const saved = read<StreakState>(STREAK_KEY);
  if (saved?.last === today()) return { day: saved.day, claimed: true };
  const continues = saved?.last === today(-1);
  const day = continues ? (saved.day % STREAK_REWARDS.length) + 1 : 1;
  return { day, claimed: false };
}

/** Tam bir gün kaçırıldıysa seri elmasla kurtarılabilir (dün alınmış sayılır). */
export function rescuable(): boolean {
  const saved = read<StreakState>(STREAK_KEY);
  return saved?.last === today(-2);
}

/** Seriyi kurtarır: elmas düşer, dünkü gün alınmış sayılır. Başarılıysa true. */
export function rescueStreak(): boolean {
  const saved = read<StreakState>(STREAK_KEY);
  if (!saved || saved.last !== today(-2) || !spendGems(GEMS.rescueCost)) return false;
  write(STREAK_KEY, { last: today(-1), day: saved.day });
  return true;
}

/** Bugünün seri ödülünü verir. Verilen ödülü döner (0: bugün zaten alındı). */
export function claimStreak(): number {
  const { day, claimed } = streak();
  if (claimed) return 0;
  write(STREAK_KEY, { last: today(), day });
  const reward = STREAK_REWARDS[day - 1];
  addStars(reward);
  if (day === STREAK_REWARDS.length) record('weeks', 1);
  return reward;
}

/** Menüdeki işaret: alınmayı bekleyen ödül var mı. */
export function rewardWaiting(): boolean {
  return !streak().claimed || todayQuests().some((q) => q.done && !q.claimed);
}
