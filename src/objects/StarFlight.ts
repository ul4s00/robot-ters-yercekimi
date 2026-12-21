import Phaser from 'phaser';
import { UI } from '../config';
import type { Hud } from '../ui/Hud';

/**
 * Toplanan yıldız, toplandığı yerden üstteki yıldız sayacına uçar; varınca sayaç simgesi hafifçe büyüyüp söner.
 * Uçan yıldızlar baştan bir kez oluşturulur (havuz); hepsi uçuştaysa en eskisi yeniden kullanılır.
 */
export class StarFlight {
  private stars: Phaser.GameObjects.Image[] = [];
  private next = 0;

  constructor(private scene: Phaser.Scene, private hud: () => Hud) {
    const f = UI.hud.starFly;
    for (let i = 0; i < f.pool; i++) {
      this.stars.push(scene.add.image(0, 0, 'icons', 'count').setDisplaySize(f.size, f.size).setVisible(false).setDepth(f.depth));
    }
  }

  launch(x: number, y: number) {
    const f = UI.hud.starFly;
    const star = this.stars[this.next];
    this.next = (this.next + 1) % this.stars.length;
    this.scene.tweens.killTweensOf(star);
    const target = this.hud().starTarget();
    star.setPosition(x, y).setDisplaySize(f.size, f.size).setAlpha(1).setVisible(true);
    this.scene.tweens.add({
      targets: star, x: target.x, y: target.y, displayWidth: f.endSize, displayHeight: f.endSize,
      duration: f.duration, ease: 'Quad.In',
      onComplete: () => {
        star.setVisible(false);
        this.hud().pulseStars();
      },
    });
  }
}
