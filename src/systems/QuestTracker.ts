import type { Player } from '../objects/Player';
import { record } from './achievements';
import { track } from './quests';

/**
 * Koşudan günlük görevlere ve başarım sayaçlarına ilerleme taşır: çevirmeler ve yakın kaçışlar anında,
 * yıldız/skor/bölüm koşu bitince.
 * Geliştirici hilesiyle oynanan koşular sayılmaz.
 */
export class QuestTracker {
  /** Yıldızla devam edilen koşuda aynı yıldızlar iki kez sayılmasın */
  private counted = 0;
  /** Devam edilen koşu tek koşu sayılır */
  private ended = false;

  constructor(player: Player, private cheated: () => boolean) {
    player.on('flip', (_dir: number, inAir: boolean) => {
      if (this.cheated()) return;
      track('flips', 1);
      record('flips', 1);
      if (!inAir) return;
      track('airFlips', 1);
      record('airFlips', 1);
    });
    player.scene.events.on('nearMiss', (combo: number) => {
      if (this.cheated()) return;
      record('nearMiss', 1);
      record('bestCombo', combo);
    });
  }

  /** Koşu bitti (ölüm ya da kapı). rating yalnızca bölüm bitince verilir. */
  end(stars: number, score: number, endless: boolean, rating?: number) {
    if (this.cheated()) return;
    if (!this.ended) {
      track('runs', 1);
      record('runs', 1);
    }
    this.ended = true;
    track('stars', stars - this.counted);
    record('stars', stars - this.counted);
    this.counted = stars;
    track('runStars', stars);
    if (endless) {
      track('endlessScore', score);
      record('bestEndless', score);
    }
    if (rating !== undefined) track('levels', 1);
    if (rating === 3) track('threeStars', 1);
  }
}
