import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, GAME_W, SPAWN } from '../config';

export type Side = 1 | -1; // 1 = zemin, -1 = tavan

export interface Obstacle {
  kind: 'spike' | 'pillar';
  x: number;
  w: number;
  h: number;
  side: Side;
  gfx: Phaser.GameObjects.Graphics;
}

export interface Star {
  x: number;
  y: number;
  img: Phaser.GameObjects.Image;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Engelleri ve yıldızları üretir, kaydırır ve temizler.
 * Yeni bir engel tipi eklemek için: kind'a ekle, spawn() içinde bir desen yaz,
 * draw() ve hitbox() içinde nasıl çizileceğini/çarpışacağını tanımla.
 */
export class ObstacleSpawner {
  obstacles: Obstacle[] = [];
  stars: Star[] = [];
  private next: number = SPAWN.firstGap;

  constructor(private scene: Phaser.Scene) {}

  update(dx: number, speed: number) {
    this.next -= dx;
    if (this.next <= 0) this.spawn(speed);

    for (const o of this.obstacles) {
      o.x -= dx;
      o.gfx.x = o.x;
    }
    this.obstacles = this.obstacles.filter((o) => {
      if (o.x + o.w > -40) return true;
      o.gfx.destroy();
      return false;
    });

    for (const s of this.stars) {
      s.x -= dx;
      s.img.x = s.x;
    }
    this.stars = this.stars.filter((s) => {
      if (s.x > -40) return true;
      s.img.destroy();
      return false;
    });
  }

  removeStar(star: Star) {
    star.img.destroy();
    this.stars = this.stars.filter((s) => s !== star);
  }

  private spawn(speed: number) {
    const x = GAME_W + 80;
    const side: Side = Math.random() < 0.5 ? 1 : -1;
    const k = Math.random();
    let w: number;

    if (k < 0.45) {
      // 1-3 dikenlik sıra
      w = Phaser.Math.Between(1, 3) * SPAWN.spikeUnit;
      this.add('spike', x, w, SPAWN.spikeHeight, side);
    } else if (k < 0.75) {
      // uzun sütun
      w = SPAWN.pillarWidth;
      this.add('pillar', x, w, Phaser.Math.FloatBetween(SPAWN.pillarMinH, SPAWN.pillarMaxH), side);
    } else {
      // önce bir taraf, sonra diğer taraf: zamanlama testi
      const off = speed * 0.8;
      const sw = SPAWN.spikeUnit * 2;
      this.add('spike', x, sw, SPAWN.spikeHeight, side);
      this.add('spike', x + off, sw, SPAWN.spikeHeight, side === 1 ? -1 : 1);
      w = off + sw;
    }

    if (Math.random() < SPAWN.starChance) {
      const starSide = side === 1 ? -1 : 1;
      const y = starSide === 1 ? FLOOR_Y - 30 : CEIL_Y + 30;
      for (let i = 0; i < 3; i++) {
        const img = this.scene.add.image(x + i * 60, y, 'star');
        this.scene.tweens.add({ targets: img, scaleX: 0.4, duration: 320, yoyo: true, repeat: -1, delay: i * 80 });
        this.stars.push({ x: x + i * 60, y, img });
      }
    }

    this.next = w + speed * Phaser.Math.FloatBetween(SPAWN.gapMin, SPAWN.gapMax) + SPAWN.gapExtra;
  }

  private add(kind: Obstacle['kind'], x: number, w: number, h: number, side: Side) {
    const gfx = this.scene.add.graphics({ x });
    const o: Obstacle = { kind, x, w, h, side, gfx };
    this.draw(o);
    this.obstacles.push(o);
  }

  /** Grafik, engelin sol kenarı x=0 olacak şekilde çizilir; sonra gfx.x kaydırılır. */
  private draw(o: Obstacle) {
    const g = o.gfx;
    if (o.kind === 'spike') {
      const n = Math.round(o.w / SPAWN.spikeUnit);
      const u = SPAWN.spikeUnit;
      g.fillStyle(COLORS.red);
      for (let i = 0; i < n; i++) {
        const x = i * u;
        if (o.side === 1) g.fillTriangle(x, FLOOR_Y, x + u / 2, FLOOR_Y - o.h, x + u, FLOOR_Y);
        else g.fillTriangle(x, CEIL_Y, x + u / 2, CEIL_Y + o.h, x + u, CEIL_Y);
      }
      g.fillStyle(0xffffff, 0.35);
      for (let i = 0; i < n; i++) {
        const x = i * u + u / 2 - 2;
        g.fillRect(x, o.side === 1 ? FLOOR_Y - o.h + 12 : CEIL_Y + o.h - 28, 4, 16);
      }
    } else {
      const y = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
      g.fillStyle(COLORS.redDark).fillRoundedRect(0, y, o.w, o.h, 12);
      g.fillStyle(COLORS.red).fillRoundedRect(-8, o.side === 1 ? y : y + o.h - 24, o.w + 16, 24, 8);
      g.fillStyle(0xffffff, 0.12).fillRect(12, y + 16, 10, o.h - 32);
    }
  }

  /** Çarpışma kutusu — dikenlerde affedici olsun diye biraz küçültülmüş. */
  hitbox(o: Obstacle): Rect {
    const top = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
    if (o.kind === 'spike') {
      return { x: o.x + 12, y: top + (o.side === 1 ? 16 : 0), w: o.w - 24, h: o.h - 16 };
    }
    return { x: o.x, y: top, w: o.w, h: o.h };
  }
}

export function circleHitsRect(cx: number, cy: number, r: number, b: Rect): boolean {
  const nx = Phaser.Math.Clamp(cx, b.x, b.x + b.w);
  const ny = Phaser.Math.Clamp(cy, b.y, b.y + b.h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}
