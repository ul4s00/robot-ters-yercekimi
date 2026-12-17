import Phaser from 'phaser';
import { CEIL_Y, COLORS, ESCAPE, FLOOR_Y, UI } from '../config';
import { sfx } from '../utils/sfx';

/**
 * Kaçış bölümünde soldan yaklaşan göçük. Yavaşça ilerler, her yıldız onu biraz geri iter;
 * robota yetişirse tur biter. Kenarı kırmızı: tehlike.
 */
export class Collapse {
  /** Göçüğün sağ kenarı (x) */
  edge = ESCAPE.startX;
  private gfx: Phaser.GameObjects.Graphics;
  private dust: Phaser.GameObjects.Particles.ParticleEmitter;
  private rumbleTimer = 0;

  constructor(private scene: Phaser.Scene) {
    this.gfx = scene.add.graphics().setDepth(15);
    const { width, jag, steps } = ESCAPE;
    const pts: Phaser.Math.Vector2[] = [new Phaser.Math.Vector2(-width, CEIL_Y)];
    for (let i = 0; i <= steps; i++) {
      const y = CEIL_Y + ((FLOOR_Y - CEIL_Y) * i) / steps;
      pts.push(new Phaser.Math.Vector2(i % 2 ? -jag : 0, y));
    }
    pts.push(new Phaser.Math.Vector2(-width, FLOOR_Y));
    this.gfx.fillStyle(UI.ink).fillPoints(pts, true);
    this.gfx.lineStyle(6, COLORS.red).strokePoints(pts.slice(1, -1));

    this.dust = scene.add
      .particles(0, CEIL_Y, 'dotCream', {
        x: { min: -60, max: 40 },
        speedY: { min: 200, max: 420 },
        lifespan: 1400,
        frequency: 90,
        alpha: { start: 0.8, end: 0 },
        scale: { min: 0.8, max: 1.8 },
      })
      .setDepth(14);
    this.draw();
  }

  update(dt: number) {
    this.edge += ESCAPE.creep * dt;
    this.scene.cameras.main.shake(100, ESCAPE.shake, false);
    this.rumbleTimer -= dt;
    if (this.rumbleTimer <= 0) {
      sfx.rumble();
      this.rumbleTimer = ESCAPE.rumbleEvery;
    }
    this.draw();
  }

  /** Yıldız toplandı: göçük geri çekilir. */
  push() {
    this.edge = Math.max(ESCAPE.startX - ESCAPE.jag, this.edge - ESCAPE.pushBack);
  }

  /** Göçük robota yetişti mi. */
  reaches(px: number, radius: number): boolean {
    return this.edge - ESCAPE.jag / 2 >= px - radius;
  }

  private draw() {
    this.gfx.x = this.edge;
    this.dust.setX(this.edge);
  }
}
