import Phaser from 'phaser';
import { CEIL_Y, FLOOR_Y, OBSTACLE, PowerKind } from '../config';
import { drawIcicle } from './obstacleArt';

const MID_Y = (CEIL_Y + FLOOR_Y) / 2;

// Engel, mantar, yıldız ve güçlendirme tipleri ile çarpışma geometrisi.

export type Side = 1 | -1; // 1 = zemin, -1 = tavan

export type ObstacleKind = 'spike' | 'pillar' | 'crystal' | 'saw' | 'icicle';

export type Obstacle = (
  | { kind: 'pillar'; gfx: Phaser.GameObjects.Image }
  | { kind: Exclude<ObstacleKind, 'pillar'>; gfx: Phaser.GameObjects.Graphics }
) & {
  x: number;
  w: number;
  h: number;
  side: Side;
  /** crystal: üst kenar; saw: merkez; icicle: yüzeyden düşülen mesafe */
  y: number;
  /** Ayrı hareket eden parça (testere bıçağı) */
  part?: Phaser.GameObjects.Graphics;
  /** Hareketli engellerin evresi/zamanlayıcısı (s) */
  phase: number;
  /** icicle: 0 asılı, 1 titriyor, 2 düşüyor, 3 karşı yüzeyde kısa diken */
  state: number;
  vy: number;
  /** Yakın kaçış: robota en çok ne kadar yaklaştı (px) ve robotu geçti mi */
  closest: number;
  passed: boolean;
};

/** Zıplatan mantar: tehlike değil, üstünden geçen robotun yerçekimini çevirir. */
export interface Pad {
  x: number;
  w: number;
  side: Side;
  gfx: Phaser.GameObjects.Graphics;
}

export interface Star {
  x: number;
  y: number;
  img: Phaser.GameObjects.Image;
  /** Aynı 3'lü sıradaki yıldızlar aynı numarayı taşır (tam sıra bonusu için) */
  row: number;
}

export interface Pickup {
  kind: PowerKind;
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

/** Çarpışma kutusu — dikenlerde ve testerede affedici olsun diye küçültülmüş. */
export function hitbox(o: Obstacle): Rect {
  switch (o.kind) {
    case 'crystal': {
      const i = OBSTACLE.crystal.inset;
      return { x: o.x + i, y: o.y + i, w: o.w - i * 2, h: o.h - i * 2 };
    }
    case 'saw': {
      const r = OBSTACLE.saw.radius * 0.8;
      return { x: o.x + o.w / 2 - r, y: o.y - r, w: r * 2, h: r * 2 };
    }
    case 'icicle':
      if (o.state < 3) {
        const base = o.side === -1 ? CEIL_Y + o.y : FLOOR_Y - o.y;
        const tip = base - o.side * o.h;
        return { x: o.x + 12, y: Math.min(base, tip) + (o.side === -1 ? 0 : 16), w: o.w - 24, h: o.h - 16 };
      }
      return spikeBox(o);
    case 'spike':
      return spikeBox(o);
    case 'pillar':
      return { x: o.x, y: o.side === 1 ? FLOOR_Y - o.h : CEIL_Y, w: o.w, h: o.h };
  }
}

function spikeBox(o: Obstacle): Rect {
  const top = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
  return { x: o.x + 12, y: top + (o.side === 1 ? 16 : 0), w: o.w - 24, h: o.h - 16 };
}

/** Çember ile dikdörtgen arasındaki en kısa mesafenin karesi (0 = iç içe). */
export function circleRectDist2(cx: number, cy: number, b: Rect): number {
  const nx = Phaser.Math.Clamp(cx, b.x, b.x + b.w);
  const ny = Phaser.Math.Clamp(cy, b.y, b.y + b.h);
  return (cx - nx) ** 2 + (cy - ny) ** 2;
}

export function circleHitsRect(cx: number, cy: number, r: number, b: Rect): boolean {
  return circleRectDist2(cx, cy, b) < r * r;
}

/**
 * Hareketli engellerin konumunu ilerletir; çizime dokunmaz (bot da kopyalar üzerinde kullanır).
 * Testere gidip gelir; sarkıt yaklaşınca titrer, düşer ve karşı yüzeyde kısa diken kalır.
 */
export function advance(o: Obstacle, dt: number, speed: number, playerX: number) {
  if (o.kind === 'saw') {
    const s = OBSTACLE.saw;
    o.phase += dt;
    o.y = MID_Y + Math.sin((o.phase / s.period) * Math.PI * 2) * (MID_Y - CEIL_Y - s.radius);
  } else if (o.kind === 'icicle' && o.state < 3) {
    const ic = OBSTACLE.icicle;
    if (o.state === 0 && o.x - playerX < speed * ic.trigger) o.state = 1;
    if (o.state === 1) {
      o.phase += dt;
      if (o.phase >= ic.shake) o.state = 2;
    } else if (o.state === 2) {
      o.vy += ic.gravity * dt;
      o.y += o.vy * dt;
      if (o.y + o.h >= FLOOR_Y - CEIL_Y) {
        // Karşı yüzeye çarptı: orada kısa diken olarak kalır.
        o.state = 3;
        o.side = o.side === 1 ? -1 : 1;
        o.h = ic.stubH;
      }
    }
  }
}

/** advance() + çizim: testere bıçağı döner, sarkıt titrer ve düşerken yeniden çizilir. */
export function animate(o: Obstacle, dt: number, speed: number, playerX: number) {
  const wasState = o.state;
  advance(o, dt, speed, playerX);
  let jitter = 0;
  if (o.kind === 'saw') {
    o.part?.setPosition(o.x + o.w / 2, o.y).setRotation(o.part.rotation + OBSTACLE.saw.spin * dt);
  } else if (o.kind === 'icicle') {
    if (o.state === 1) jitter = Math.sin(o.phase * 90) * OBSTACLE.icicle.jitter;
    if (o.state === 2 || (o.state === 3 && wasState === 2)) drawIcicle(o.gfx, o);
  }
  o.gfx.x = o.x + jitter;
}
