import Phaser from 'phaser';
import type { Player } from '../objects/Player';
import { record } from './achievements';
import { track } from './quests';

/**
 * Koşudan günlük görevlere ve başarım sayaçlarına ilerleme taşır.
 * Çevirme ve yakın kaçış her karede olabildiği için koşu boyunca bellekte toplanır ve koşu bitince
 * (ya da koşudan çıkılınca) tek seferde yazılır; her dokunuşta kayıt yazılmaz.
 * Geliştirici hilesiyle oynanan koşular sayılmaz.
 */
export class QuestTracker {
  /** Yıldızla devam edilen koşuda aynı yıldızlar iki kez sayılmasın */
  private counted = 0;
  /** Devam edilen koşu tek koşu sayılır */
  private ended = false;
  /** Henüz yazılmamış sayaçlar */
  private flips = 0;
  private airFlips = 0;
  private nearMiss = 0;
  private bestCombo = 0;

  constructor(player: Player, private cheated: () => boolean) {
    const scene = player.scene;
    player.on('flip', (_dir: number, inAir: boolean) => {
      this.flips++;
      if (inAir) this.airFlips++;
    });
    const onNearMiss = (combo: number) => {
      this.nearMiss++;
      this.bestCombo = Math.max(this.bestCombo, combo);
    };
    // Sahne olayları yeniden başlatmada silinmez: dinleyici her koşuda eklenip sahne kapanınca kaldırılır.
    scene.events.on('nearMiss', onNearMiss);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.events.off('nearMiss', onNearMiss);
      this.flush();
    });
  }

  /** Koşu bitti (ölüm ya da kapı). rating yalnızca bölüm bitince verilir. */
  end(stars: number, score: number, endless: boolean, rating?: number) {
    this.flush();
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

  /** Bellekte biriken çevirme ve yakın kaçışları yazar. */
  private flush() {
    if (!this.cheated()) {
      track('flips', this.flips);
      record('flips', this.flips);
      track('airFlips', this.airFlips);
      record('airFlips', this.airFlips);
      record('nearMiss', this.nearMiss);
      record('bestCombo', this.bestCombo);
    }
    this.flips = this.airFlips = this.nearMiss = this.bestCombo = 0;
  }
}
