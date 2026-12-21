import Phaser from 'phaser';
import { PLAYER } from '../config';
import type { Player } from './Player';

/**
 * Çevirmede robotun arkasında kalan kısa, soluk iz. Kopyalar baştan bir kez oluşturulur (havuz);
 * çevirmeden sonra kısa bir süre robotun o anki görüntüsü bırakılır, dünya hızıyla geride kalır ve söner.
 */
export class FlipTrail {
  private ghosts: Phaser.GameObjects.Image[] = [];
  private ages: number[] = [];
  private next = 0;
  private emitting = 0;
  private timer = 0;

  constructor(scene: Phaser.Scene, private player: Player) {
    const t = PLAYER.trail;
    for (let i = 0; i < t.count; i++) {
      this.ghosts.push(scene.add.image(0, 0, 'robot').setVisible(false).setTint(t.tint).setDepth(player.depth - 1));
      this.ages.push(t.life);
    }
    player.on('flip', () => {
      this.emitting = t.life;
      this.timer = 0;
    });
  }

  /** Her karede: yeni kopya bırakır, eskileri kaydırır ve söndürür. dx: bu karede dünyanın kaydığı px. */
  update(dt: number, dx: number) {
    const t = PLAYER.trail;
    if (this.emitting > 0) {
      this.emitting -= dt;
      this.timer -= dt;
      if (this.timer <= 0) {
        this.timer = t.interval;
        this.drop();
      }
    }
    this.ghosts.forEach((g, i) => {
      if (!g.visible) return;
      this.ages[i] += dt;
      g.x -= dx;
      const left = 1 - this.ages[i] / t.life;
      if (left <= 0) g.setVisible(false);
      else g.setAlpha(t.alpha * left);
    });
  }

  private drop() {
    const p = this.player;
    const g = this.ghosts[this.next];
    this.ages[this.next] = 0;
    this.next = (this.next + 1) % this.ghosts.length;
    g.setTexture(p.texture.key, p.frame.name).setPosition(p.x, p.y).setRotation(p.rotation)
      .setScale(p.scaleX, p.scaleY).setFlipX(p.flipX).setAlpha(PLAYER.trail.alpha).setVisible(p.visible);
  }
}
