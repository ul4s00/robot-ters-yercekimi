import type { Player } from '../objects/Player';
import { track } from './quests';

/**
 * Koşudan günlük görevlere ilerleme taşır: çevirmeler anında, yıldız/skor/bölüm koşu bitince.
 * Geliştirici hilesiyle oynanan koşular sayılmaz.
 */
export class QuestTracker {
  /** Yıldızla devam edilen koşuda aynı yıldızlar iki kez sayılmasın */
  private counted = 0;

  constructor(player: Player, private cheated: () => boolean) {
    player.on('flip', (_dir: number, inAir: boolean) => {
      if (this.cheated()) return;
      track('flips', 1);
      if (inAir) track('airFlips', 1);
    });
  }

  /** Koşu bitti (ölüm ya da kapı). rating yalnızca bölüm bitince verilir. */
  end(stars: number, score: number, endless: boolean, rating?: number) {
    if (this.cheated()) return;
    track('runs', 1);
    track('stars', stars - this.counted);
    this.counted = stars;
    track('runStars', stars);
    if (endless) track('endlessScore', score);
    if (rating !== undefined) track('levels', 1);
    if (rating === 3) track('threeStars', 1);
  }
}
