import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, LEVEL, UI } from '../config';

/**
 * Bölüm sonundaki çıkış kapısı: tavandan zemine uzanan turkuaz ışık perdesi.
 * Turkuaz seçildi: kırmızı tehlike, sarı toplanabilir için ayrılmış.
 */
export class Gate {
  private gfx: Phaser.GameObjects.Graphics;
  private glow: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene, x: number) {
    const w = LEVEL.gateWidth;
    const h = FLOOR_Y - CEIL_Y;
    const post = w * 0.22;

    this.glow = scene.add.graphics({ x }).setDepth(5);
    this.glow.fillStyle(COLORS.cyan, 0.22).fillRect(post, CEIL_Y, w - post * 2, h);
    for (let y = CEIL_Y + 30; y < FLOOR_Y; y += 70) {
      this.glow.fillStyle(COLORS.cream, 0.5).fillCircle(w / 2, y, 4);
    }
    scene.tweens.add({ targets: this.glow, alpha: 0.45, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    this.gfx = scene.add.graphics({ x }).setDepth(6);
    for (const px of [0, w - post]) {
      this.gfx.fillStyle(UI.ink).fillRoundedRect(px, CEIL_Y, post, h, post / 2);
      this.gfx.lineStyle(UI.border * 2, COLORS.cyan).strokeRoundedRect(px, CEIL_Y, post, h, post / 2);
    }
  }

  /** Kapının sol kenarını x'e taşır. */
  setX(x: number) {
    this.gfx.x = x;
    this.glow.x = x;
  }
}
