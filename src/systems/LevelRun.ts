import Phaser from 'phaser';
import { GAME_W, LEVEL, PLAYER } from '../config';
import { Collapse } from '../objects/Collapse';
import { Gate } from '../objects/Gate';
import { Ghost } from '../objects/Ghost';
import type { LevelCompleteData } from '../scenes/LevelCompleteScene';
import { getGhost, saveGhost, saveLevelResult } from '../utils/storage';
import { addStars } from '../utils/wallet';
import { Level, rateStars } from './levels';
import type { ObstacleSpawner } from './ObstacleSpawner';

/**
 * Bölümlü moddaki bir koşu: kapıya kalan mesafe, çıkış kapısı, en iyi koşunun hayaleti
 * ve kaçış bölümündeki göçük. Bitince derece hesaplanır, sonuç ve hayalet kaydedilir.
 */
export class LevelRun {
  private gate?: Gate;
  private ghost: Ghost;
  private collapse?: Collapse;

  constructor(
    private scene: Phaser.Scene,
    readonly level: Level,
    private spawner: ObstacleSpawner,
  ) {
    this.ghost = new Ghost(scene, getGhost(level.id));
    if (level.escape) this.collapse = new Collapse(scene);
  }

  /** Kapıya varınca 'done', göçük yetişince 'caught' döner. */
  update(dt: number, dist: number, speed: number, py: number): 'done' | 'caught' | undefined {
    const remaining = this.level.length - dist;
    // Kapının önü boş kalsın: son desen en fazla ~1 saniyelik hız kadar uzun olabilir.
    this.spawner.spawning = remaining > LEVEL.gateClear + GAME_W + speed;
    const gateX = PLAYER.x + remaining;
    if (!this.gate && gateX < GAME_W + LEVEL.gateWidth) this.gate = new Gate(this.scene, gateX);
    this.gate?.setX(gateX);
    this.ghost.update(dt, dist, py);
    if (remaining <= 0) return 'done';
    if (this.collapse) {
      this.collapse.update(dt);
      if (this.collapse.reaches(PLAYER.x, PLAYER.radius)) return 'caught';
    }
    return undefined;
  }

  /** Yolun geçilen kısmı (0–1). */
  progress(dist: number): number {
    return Math.min(1, dist / this.level.length);
  }

  /** Yıldız toplandı: kaçış bölümünde göçüğü geri iter. */
  onStar() {
    this.collapse?.push();
  }

  /** Kapıya varıldı: derece, en iyi sonuç ve (rekorsa) hayalet kaydedilir. save=false: geliştirici hilesi. */
  finish(collected: number, score: number, save = true): LevelCompleteData {
    const id = this.level.id;
    const total = this.spawner.starsSpawned;
    const rating = rateStars(collected, total);
    if (!save) return { levelId: id, rating, collected, total, score, isRecord: false };
    addStars(collected);
    const before = saveLevelResult(id, rating, score);
    if (!before || score > before.best || !getGhost(id)) saveGhost(id, this.ghost.recording);
    return { levelId: id, rating, collected, total, score, isRecord: before !== undefined && score > before.best };
  }
}
