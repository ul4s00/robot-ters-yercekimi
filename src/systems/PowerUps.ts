import Phaser from 'phaser';
import { COLORS, POWER, PowerKind, UI } from '../config';
import { sfx } from '../utils/sfx';
import type { Star } from './ObstacleSpawner';

/**
 * Güçlendirmeler: kalkan bir çarpmayı affeder, mıknatıs yıldızları çeker,
 * yavaşlatma hızı kısa süre düşürür. Etkinler tavan şeridinde simge olarak görünür.
 */
export class PowerUps {
  /** Hıza uygulanan çarpan (yavaşlatmada yumuşakça düşer ve döner). */
  speedFactor = 1;
  /** Kalkan kırıldıktan sonraki dokunulmazlık (s). */
  invuln = 0;
  private shield = false;
  private magnet = 0;
  private slow = 0;
  private bubble: Phaser.GameObjects.Graphics;
  private icons: Record<PowerKind, Phaser.GameObjects.Image>;

  constructor(scene: Phaser.Scene) {
    this.bubble = scene.add.graphics().setDepth(11).setVisible(false);
    this.bubble.fillStyle(COLORS.power, 0.18).fillCircle(0, 0, POWER.shield.bubbleRadius);
    this.bubble.lineStyle(4, COLORS.power, 0.9).strokeCircle(0, 0, POWER.shield.bubbleRadius);
    const h = UI.hud;
    const make = (kind: PowerKind, i: number) =>
      scene.add.image(h.powerX + i * h.powerGap, h.powerY, `power-${kind}`).setScale(h.powerScale).setDepth(30).setVisible(false);
    this.icons = { shield: make('shield', 0), magnet: make('magnet', 1), slow: make('slow', 2) };
  }

  collect(kind: PowerKind) {
    sfx.power();
    if (kind === 'shield') this.shield = true;
    if (kind === 'magnet') this.magnet = POWER.magnet.time;
    if (kind === 'slow') this.slow = POWER.slow.time;
  }

  /** Çarpışmada çağır: kalkan varsa harcar, dokunulmazlık başlatır ve true döner. */
  absorb(): boolean {
    if (!this.shield) return false;
    this.shield = false;
    this.invuln = POWER.shield.invuln;
    sfx.shieldBreak();
    return true;
  }

  update(dt: number, px: number, py: number, stars: Star[]) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.magnet = Math.max(0, this.magnet - dt);
    this.slow = Math.max(0, this.slow - dt);

    const target = this.slow > 0 ? POWER.slow.factor : 1;
    this.speedFactor += (target - this.speedFactor) * Math.min(1, dt * POWER.slow.ease);

    if (this.magnet > 0) {
      const { range, pull } = POWER.magnet;
      for (const s of stars) {
        const dx = px - s.x;
        const dy = py - s.y;
        const d = Math.hypot(dx, dy);
        if (d < range && d > 1) {
          const step = Math.min(d, pull * dt);
          s.x += (dx / d) * step;
          s.y += (dy / d) * step;
          s.img.setPosition(s.x, s.y);
        }
      }
    }

    this.showIcon('shield', this.shield ? Infinity : 0);
    this.showIcon('magnet', this.magnet);
    this.showIcon('slow', this.slow);
  }

  positionShield(x: number, y: number) {
    this.bubble.setVisible(this.shield || this.invuln > 0).setPosition(x, y);
    if (this.invuln > 0) this.bubble.setAlpha(Math.sin(this.invuln * 40) > 0 ? 0.9 : 0.2);
    else this.bubble.setAlpha(1);
  }

  private showIcon(kind: PowerKind, left: number) {
    const icon = this.icons[kind];
    icon.setVisible(left > 0);
    if (left > 0) icon.setAlpha(left < UI.hud.powerWarn && Math.sin(left * 30) < 0 ? 0.35 : 1);
  }
}
