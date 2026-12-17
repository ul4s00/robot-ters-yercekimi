import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, OBSTACLE, SPAWN } from '../config';
import type { Obstacle, Pad } from './obstacleTypes';

// Engellerin çizimi. Tehlikeli olan her şey kırmızı (AGENTS/GAME_DESIGN kuralı).
// Grafikler engelin sol kenarı x=0 olacak şekilde çizilir; spawner gfx.x'i kaydırır.

/** Yüzeyden çıkan diken sırası (kum dikeni ya da buz sarkıtı). */
export function drawSpikes(g: Phaser.GameObjects.Graphics, w: number, h: number, side: 1 | -1) {
  const u = SPAWN.spikeUnit;
  const n = Math.round(w / u);
  g.fillStyle(COLORS.red);
  for (let i = 0; i < n; i++) {
    const x = i * u;
    if (side === 1) g.fillTriangle(x, FLOOR_Y, x + u / 2, FLOOR_Y - h, x + u, FLOOR_Y);
    else g.fillTriangle(x, CEIL_Y, x + u / 2, CEIL_Y + h, x + u, CEIL_Y);
  }
  g.fillStyle(0xffffff, 0.35);
  for (let i = 0; i < n; i++) {
    g.fillRect(i * u + u / 2 - 2, side === 1 ? FLOOR_Y - h + 12 : CEIL_Y + h - 28, 4, 16);
  }
}

export function drawPillar(g: Phaser.GameObjects.Graphics, o: Obstacle) {
  const y = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
  g.fillStyle(COLORS.redDark).fillRoundedRect(0, y, o.w, o.h, 12);
  g.fillStyle(COLORS.red).fillRoundedRect(-8, o.side === 1 ? y : y + o.h - 24, o.w + 16, 24, 8);
  g.fillStyle(0xffffff, 0.12).fillRect(12, y + 16, 10, o.h - 32);
}

/** Kristal: yüzeyleri parlayan, köşeleri kesik kırmızı blok. o.y üst kenardır. */
export function drawCrystal(g: Phaser.GameObjects.Graphics, o: Obstacle) {
  const { w, h, y } = o;
  const c = Math.min(28, w / 4, h / 4);
  const pts = [
    new Phaser.Math.Vector2(c, y), new Phaser.Math.Vector2(w - c, y), new Phaser.Math.Vector2(w, y + c),
    new Phaser.Math.Vector2(w, y + h - c), new Phaser.Math.Vector2(w - c, y + h), new Phaser.Math.Vector2(c, y + h),
    new Phaser.Math.Vector2(0, y + h - c), new Phaser.Math.Vector2(0, y + c),
  ];
  g.fillStyle(COLORS.redDark).fillPoints(pts, true);
  g.fillStyle(COLORS.red).fillTriangle(c, y, w - c, y, w / 2, y + h / 2);
  g.fillStyle(COLORS.red, 0.75).fillTriangle(c, y + h, w - c, y + h, w / 2, y + h / 2);
  g.fillStyle(0xffffff, 0.28).fillTriangle(c + 6, y + 6, w / 2 - 10, y + 6, c + 6, y + h / 3);
  g.lineStyle(3, COLORS.red).strokePoints(pts, true);
}

/** Testerenin rayı (sabit) — o.gfx'e çizilir. */
export function drawSawRail(g: Phaser.GameObjects.Graphics, o: Obstacle) {
  const s = OBSTACLE.saw;
  g.fillStyle(COLORS.redDark, 0.8).fillRoundedRect(o.w / 2 - s.rail / 2, CEIL_Y, s.rail, FLOOR_Y - CEIL_Y, s.rail / 2);
}

/** Testere bıçağı, merkez (0,0) — dönen ayrı grafik. */
export function drawSawBlade(g: Phaser.GameObjects.Graphics) {
  const s = OBSTACLE.saw;
  const pts: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < s.teeth * 2; i++) {
    const a = (i * Math.PI) / s.teeth;
    const r = i % 2 ? s.radius * 0.78 : s.radius;
    pts.push(new Phaser.Math.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  g.fillStyle(COLORS.red).fillPoints(pts, true);
  g.fillStyle(COLORS.redDark).fillCircle(0, 0, s.radius * 0.45);
  g.fillStyle(0xffffff, 0.5).fillCircle(0, 0, s.radius * 0.14);
}

/** Sarkıt: asılıyken yüzeye bağlı, düşerken o.y kadar kaymış uzun üçgen. */
export function drawIcicle(g: Phaser.GameObjects.Graphics, o: Obstacle) {
  g.clear();
  if (o.state === 3) {
    // Karşı yüzeye düşüp kırıldı: kısa diken olarak kalır.
    drawSpikes(g, o.w, o.h, o.side);
    return;
  }
  const base = o.side === -1 ? CEIL_Y + o.y : FLOOR_Y - o.y;
  const tip = base - o.side * o.h;
  g.fillStyle(COLORS.red).fillTriangle(0, base, o.w / 2, tip, o.w, base);
  g.fillStyle(0xffffff, 0.45).fillTriangle(o.w / 2 - 6, base - o.side * 10, o.w / 2, tip + o.side * 26, o.w / 2 + 2, base - o.side * 10);
}

/** Zıplatan mantar: pembe şapka, krem benekler. */
export function drawMushroom(g: Phaser.GameObjects.Graphics, p: Pad) {
  const { w, h } = OBSTACLE.mushroom;
  const base = p.side === 1 ? FLOOR_Y : CEIL_Y;
  const top = base - p.side * h;
  g.fillStyle(COLORS.creamDark).fillRect(w / 2 - 12, Math.min(base, top + p.side * h * 0.4), 24, h * 0.6);
  g.fillStyle(COLORS.mushroomDark).fillEllipse(w / 2, top + p.side * 10, w, h * 0.9);
  g.fillStyle(COLORS.mushroom).fillEllipse(w / 2, top + p.side * 6, w - 8, h * 0.8);
  g.fillStyle(COLORS.cream);
  for (const [dx, r] of [[-30, 7], [4, 9], [34, 6]]) g.fillCircle(w / 2 + dx, top + p.side * 4, r);
}
