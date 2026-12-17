import Phaser from 'phaser';
import { sfx } from '../utils/sfx';
import type { Player } from './Player';

type Burst = Phaser.GameObjects.Particles.ParticleEmitter;
type BurstConfig = Phaser.Types.GameObjects.Particles.ParticleEmitterConfig;

/**
 * Oyun içindeki parçacık patlamaları. Hepsi bir kez oluşturulur, olay anında patlatılır.
 * Robotun çevirme, iniş ve mantar olaylarına ses ve kıvılcımla karşılık verir.
 */
export class Effects {
  /** Çevirme, iniş, mantar */
  readonly cream: Burst;
  /** Havadaki çevirme, güçlendirme, kalkan */
  readonly air: Burst;
  readonly star: Burst;
  readonly death: Burst;

  constructor(scene: Phaser.Scene, player: Player) {
    const burst = (key: string, cfg: BurstConfig) => scene.add.particles(0, 0, key, { emitting: false, ...cfg }).setDepth(20);
    this.cream = burst('dotCream', { speed: { min: 80, max: 240 }, lifespan: { min: 250, max: 500 }, alpha: { start: 1, end: 0 } });
    this.air = burst('dotCyan', { speed: { min: 120, max: 300 }, lifespan: { min: 200, max: 420 }, alpha: { start: 1, end: 0 } });
    this.star = burst('dotStar', { speed: { min: 60, max: 180 }, lifespan: 350, alpha: { start: 1, end: 0 } });
    this.death = burst('dotRed', { speed: { min: 150, max: 520 }, lifespan: { min: 400, max: 900 }, scale: { start: 1.4, end: 0.2 } });

    player.on('flip', (dir: number, inAir: boolean) => {
      sfx.flip(dir === -1, inAir);
      // Havadaki çevirme turkuaz kıvılcımla ayrılır.
      (inAir ? this.air : this.cream).explode(inAir ? 14 : 10, player.x, player.py);
    });
    player.on('land', () => sfx.land());
    player.on('bounce', () => {
      sfx.bounce();
      this.cream.explode(12, player.x, player.py);
    });
  }
}
