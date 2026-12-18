import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, OBSTACLE, SCENERY, SPAWN } from '../config';
import type { Obstacle, Pad } from './obstacleTypes';

// Engellerin çizimi. Tehlikeli olan her şey kırmızı (AGENTS/GAME_DESIGN kuralı).
// Grafikler engelin sol kenarı x=0 olacak şekilde çizilir; spawner gfx.x'i kaydırır.

/** Uzun buz sıralarında birden fazla küme kullan. Taban ve uçlar engel ölçülerine bağlı. */
export function drawSpikes(g: Phaser.GameObjects.Graphics, w: number, h: number, side: 1 | -1) {
  const count = Math.ceil(w / (SPAWN.spikeUnit * 3));
  const width = w / count;
  const y = side === 1 ? FLOOR_Y : CEIL_Y;
  for (let i = 0; i < count; i++) drawRuby(g, i * width, y, width, -side * h);
}

/** Tek parça ana kristal, iki yana açılan küçük parçalar ve kayadaki çatlaklar. */
function drawRuby(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) {
  const c = SCENERY.ruby;
  const facet = (color: number, ax: number, ay: number, bx: number, by: number, cx: number, cy: number) =>
    g.fillStyle(color).fillTriangle(x + ax * w, y + ay * h, x + bx * w, y + by * h, x + cx * w, y + cy * h);

  facet(c.crack, -0.06, 0, 0.48, 0.14, 1.07, 0);
  facet(c.crack, 0.34, 0.03, 0.47, 0.05, 0.19, -0.15);
  facet(c.crack, 0.54, 0.02, 0.68, 0.03, 0.85, -0.12);
  facet(c.shadow, 0.14, 0.01, 0.46, 0.16, 0.85, 0);
  // Işık sol üst yüzden gelir. Her uç, omuz ve taban farklı açılarda kırılır.
  const shard = (left: number, right: number, shoulder: number, tip: number, height: number) => {
    const width = right - left;
    const mid = shoulder + width * 0.48;
    const far = shoulder + width * 0.94;
    const root = left + width * 0.42;
    const knee = height * 0.5;
    facet(c.base, left, 0, right, 0, far, knee);
    facet(c.side, left, 0, shoulder, knee * 1.14, far, knee);
    facet(c.face, left, 0, root, 0, mid, knee * 1.04);
    facet(c.face, left, 0, shoulder, knee * 1.14, mid, knee * 1.04);
    facet(c.light, shoulder, knee * 1.14, tip, height, mid, knee * 1.04);
    facet(c.side, mid, knee * 1.04, tip, height, far, knee);
    facet(c.glint, tip, height, mid, knee * 1.04, tip + (shoulder - tip) * 0.25, height * 0.86);
  };
  shard(0.18, 0.41, 0.07, 0, 0.59);
  shard(0.59, 0.81, 0.73, 1, 0.65);
  shard(0.33, 0.62, 0.41, 0.66, 1);
  const chip = Math.min(w * 0.05, Math.abs(h) * 0.074);
  for (const edge of [0.06, 0.94]) {
    const cx = x + w * edge;
    const cy = y + h * 0.055;
    g.fillStyle(c.side).fillCircle(cx, cy, chip);
    g.fillStyle(c.glint).fillCircle(cx - chip * 0.32, cy - chip * 0.4, chip * 0.29);
  }
}

export function drawPillar(g: Phaser.GameObjects.Graphics, o: Obstacle) {
  const c = SCENERY.ruby;
  const y = o.side === 1 ? FLOOR_Y : CEIL_Y;
  const tip = y - o.side * o.h;
  const cut = o.w * 0.23;
  const shoulder = tip + o.side * cut;
  const mid = o.w * 0.62;
  g.fillStyle(c.base).fillRect(0, Math.min(shoulder, y), o.w, Math.abs(shoulder - y));
  g.fillStyle(c.side).fillRect(0, Math.min(tip, y), mid, o.h);
  g.fillStyle(c.face).fillTriangle(0, y, 0, shoulder, mid, shoulder);
  g.fillStyle(c.shadow).fillTriangle(mid, y, o.w, shoulder, mid, shoulder);
  g.fillStyle(c.light).fillTriangle(0, shoulder, 0, tip, mid, shoulder);
  g.fillStyle(c.face).fillTriangle(0, tip, o.w, tip, mid, shoulder);
  g.fillStyle(c.side).fillTriangle(mid, shoulder, o.w, tip, o.w, shoulder);
  g.fillStyle(c.glint).fillTriangle(0, tip, mid, tip, 0, tip + o.side * cut * 0.24);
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
