import Phaser from 'phaser';
import { PLAYER, SCENERY } from '../config';
import { reducedMotion } from '../ui/elements';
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
  private dust?: Burst;
  private travel = 0;

  trail(player: Player, dx: number) {
    if (!this.dust || !player.grounded) return;
    const trail = SCENERY.trail;
    this.travel += dx;
    if (this.travel < trail.spacing) return;
    this.travel %= trail.spacing;
    const y = player.py + (PLAYER.radius - trail.lift) * player.dir;
    const puff = this.dust.emitParticleAt(player.x - trail.behind, y, 1);
    if (puff) puff.velocityY = -player.dir * Phaser.Math.Between(trail.rise.min, trail.rise.max);
  }

  constructor(scene: Phaser.Scene, player: Player) {
    const burst = (key: string, cfg: BurstConfig) => scene.add.particles(0, 0, key, { emitting: false, ...cfg }).setDepth(20);
    this.cream = burst('dotCream', { speed: { min: 80, max: 240 }, lifespan: { min: 250, max: 500 }, alpha: { start: 1, end: 0 } });
    this.air = burst('dotCyan', { speed: { min: 120, max: 300 }, lifespan: { min: 200, max: 420 }, alpha: { start: 1, end: 0 } });
    this.star = burst('dotStar', { speed: { min: 60, max: 180 }, lifespan: 350, alpha: { start: 1, end: 0 } });
    this.death = burst('dotRed', { speed: { min: 150, max: 520 }, lifespan: { min: 400, max: 900 }, scale: { start: 1.4, end: 0.2 } });

    if (!reducedMotion()) {
      const trail = SCENERY.trail;
      this.dust = burst('puff', {
        speedX: trail.drift, speedY: 0, lifespan: trail.duration,
        scale: trail.scale, alpha: { start: 1, end: 0, ease: 'Cubic.easeIn' },
      }).setDepth(8);
    }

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
