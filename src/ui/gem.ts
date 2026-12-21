import Phaser from 'phaser';
import { COLORS, UI } from '../config';

/** Elmas dokusunun çizim boyutu (px); kullanırken setDisplaySize ile ölçeklenir. */
const SIZE = 96;

/**
 * 'gem' dokusunu üretir. GEÇİCİ çizim: gerçek elmas simgesi gelince yalnızca bu dosya (ya da BootScene'de
 * aynı anahtarla yükleme) değişir, kullanan yerler aynı kalır.
 */
export function makeGemTexture(scene: Phaser.Scene) {
  if (scene.textures.exists('gem')) return;
  const s = SIZE;
  const p = (x: number, y: number) => new Phaser.Math.Vector2(s / 2 + x * s, s / 2 + y * s);
  const outline = [p(-0.3, -0.3), p(0.3, -0.3), p(0.46, -0.08), p(0, 0.42), p(-0.46, -0.08)];
  const top = [p(-0.3, -0.3), p(0.3, -0.3), p(0.46, -0.08), p(-0.46, -0.08)];
  const g = scene.make.graphics({}, false);
  g.fillStyle(COLORS.gemDark).fillPoints(outline, true);
  g.fillStyle(COLORS.gem).fillPoints(top, true);
  g.fillStyle(COLORS.cream, 0.85).fillPoints([p(-0.2, -0.24), p(-0.06, -0.24), p(-0.14, -0.1), p(-0.3, -0.1)], true);
  g.lineStyle(UI.border * 2, UI.ink).strokePoints(outline, true);
  g.lineStyle(UI.border, UI.ink).lineBetween(p(-0.46, -0.08).x, p(-0.46, -0.08).y, p(0.46, -0.08).x, p(0.46, -0.08).y)
    .lineBetween(p(-0.1, -0.3).x, p(-0.1, -0.3).y, p(0, 0.42).x, p(0, 0.42).y)
    .lineBetween(p(0.1, -0.3).x, p(0.1, -0.3).y, p(0, 0.42).x, p(0, 0.42).y);
  g.generateTexture('gem', s, s);
  g.destroy();
}

/** Elmas görseli. */
export function gem(scene: Phaser.Scene, x: number, y: number, size: number) {
  return scene.add.image(x, y, 'gem').setDisplaySize(size, size);
}
