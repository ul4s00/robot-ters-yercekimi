import Phaser from 'phaser';
import { COLORS, COMBO, PLAYER, UI } from '../config';
import { label } from '../ui/elements';
import { sfx } from '../utils/sfx';
import { Obstacle, Rect, circleRectDist2 } from './ObstacleSpawner';

/**
 * Risk ve ödül: engelin yanından sıyrılınca (yakın kaçış) bonus puan ve artan kombo,
 * 3'lü yıldız sırasının hepsini toplayınca "tam sıra" bonusu. Puanlar `bonus`ta birikir.
 */
export class Combo {
  /** Skora eklenecek toplam bonus puan */
  bonus = 0;
  /** Şu anki kombo çarpanı (0 = yok) */
  count = 0;
  private timer = 0;
  private rows = new Map<number, number>();

  constructor(private scene: Phaser.Scene) {}

  /** Her karede: robotu geçen engellerde en yakın mesafeye bakar. */
  update(dt: number, obstacles: Obstacle[], hitbox: (o: Obstacle) => Rect, px: number, py: number) {
    for (const o of obstacles) {
      if (o.passed) continue;
      const box = hitbox(o);
      const gap = Math.sqrt(circleRectDist2(px, py, box)) - PLAYER.radius;
      o.closest = Math.min(o.closest, gap);
      if (box.x + box.w < px - PLAYER.radius) {
        o.passed = true;
        // Çarpışma çemberinin içine girdiyse (kalkanla ya da dokunulmazken) yakın kaçış sayılmaz.
        if (o.closest < COMBO.nearMiss && o.closest > -PLAYER.hitShrink) this.nearMiss(px, py);
      }
    }
    if (this.count > 0) {
      this.timer -= dt;
      if (this.timer <= 0) this.count = 0;
    }
  }

  /** Yıldız toplandı: aynı sıranın üçü de toplandıysa bonus. */
  onStar(row: number, x: number, y: number) {
    const n = (this.rows.get(row) ?? 0) + 1;
    this.rows.set(row, n);
    if (n === 3) {
      this.rows.delete(row);
      this.bonus += COMBO.rowBonus;
      this.popup(`Tam sıra! +${COMBO.rowBonus}`, x, y, COLORS.star);
    }
  }

  private nearMiss(px: number, py: number) {
    this.count = Math.min(this.count + 1, COMBO.max);
    this.timer = COMBO.window;
    const points = COMBO.points * this.count;
    this.bonus += points;
    sfx.near(this.count);
    this.scene.events.emit('nearMiss', this.count);
    this.popup(this.count > 1 ? `Yakın! +${points}  x${this.count}` : `Yakın! +${points}`, px, py, COLORS.cyan);
  }

  /** Robotun üstünde yükselip sönen yazı. */
  private popup(text: string, x: number, y: number, color: number) {
    const t = label(this.scene, x + PLAYER.radius * 2, y, text, UI.font.hint, color).setDepth(30).setOrigin(0, 0.5);
    t.setStroke(Phaser.Display.Color.IntegerToColor(UI.ink).rgba, 6);
    this.scene.tweens.add({
      targets: t, y: y - COMBO.popupRise, alpha: 0, duration: COMBO.popupTime, ease: 'Quad.Out',
      onComplete: () => t.destroy(),
    });
  }
}
