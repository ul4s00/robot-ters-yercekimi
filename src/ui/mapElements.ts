import Phaser from 'phaser';
import { COLORS, GAME_W, MAP, UI } from '../config';
import { Level } from '../systems/levels';
import type { LevelResult } from '../utils/storage';
import { sfx } from '../utils/sfx';
import { capsule, label, reducedMotion } from './elements';

export type Progress = Record<string, LevelResult>;
type Point = { x: number; y: number };

export function mapIcon(scene: Phaser.Scene, frame: string, x: number, y: number, size: number) {
  return scene.add.image(x, y, 'mapIcons', frame).setDisplaySize(size, size);
}

/** Kesikli rota ve ara duraklar aynı eğrinin yay uzunluğunu kullanır. */
export function route(scene: Phaser.Scene, a: Point & { bend: number }, b: Point, lit: boolean) {
  const r = MAP.route;
  const mid = new Phaser.Math.Vector2((a.x + b.x) / 2 + a.bend, (a.y + b.y) / 2);
  const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(a), mid, new Phaser.Math.Vector2(b));
  const length = curve.getLength();
  const g = scene.add.graphics().setAlpha(lit ? 1 : r.alpha);
  const color = lit ? r.active : r.idle;
  g.lineStyle(r.width, color).fillStyle(color);
  for (let d = 0; d < length; d += r.dash + r.gap) {
    const p = curve.getPointAt(d / length);
    const q = curve.getPointAt(Math.min(1, (d + r.dash) / length));
    g.lineBetween(p.x, p.y, q.x, q.y).fillCircle(p.x, p.y, r.width / 2).fillCircle(q.x, q.y, r.width / 2);
  }
  return curve;
}

export function floatNode(scene: Phaser.Scene, node: Phaser.GameObjects.Container, index: number) {
  if (reducedMotion()) return;
  const m = MAP.motion;
  scene.tweens.add({
    targets: node, y: node.y - m.drift, duration: m.period, delay: index * m.stagger,
    yoyo: true, repeat: -1, ease: 'Sine.InOut',
  });
}

export function press(scene: Phaser.Scene, node: Phaser.GameObjects.Container, action?: () => void) {
  const m = MAP.motion;
  let down = false;
  const restX = node.x;
  node.setInteractive({ useHandCursor: true });
  node.on('pointerdown', () => {
    down = true;
    if (!reducedMotion()) node.setScale(m.press);
  });
  node.on('pointerout', () => { down = false; node.setScale(1); });
  node.on('pointerup', () => {
    if (!down) return;
    down = false;
    node.setScale(1);
    if (action) return action();
    sfx.land();
    if (reducedMotion()) {
      scene.tweens.add({ targets: node, alpha: m.dim, duration: m.shake, yoyo: true });
    } else {
      if (node.x !== restX) return;
      scene.tweens.add({ targets: node, x: restX + m.nudge, duration: m.shake, yoyo: true, repeat: 2 });
    }
  });
}

export function mapHeader(scene: Phaser.Scene, title: string, levels: readonly Level[], progress: Progress,
  back: () => void, select: () => void) {
  const h = MAP.header;
  const host = scene.game.canvas.parentElement;
  host?.classList.add('mapping');
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => host?.classList.remove('mapping'));
  const button = scene.add.container(h.backX, h.y, [
    capsule(scene, 0, 0, h.backSize, h.backSize), mapIcon(scene, 'back', 0, 0, h.arrow),
  ]).setSize(UI.tool.size, UI.tool.size);
  press(scene, button, back);

  const heading = scene.add.container(h.center, h.y).setAngle(h.angle);
  const layer = (y: number, color: number) => label(scene, 0, y, title, h.size, color, 'italic 800');
  const shadow = layer(h.shadow, UI.ink).setStroke('#04142a', h.stroke);
  const edge = layer(h.edge, h.mint);
  const face = layer(0, COLORS.cream);
  const gradient = face.context.createLinearGradient(0, 0, 0, face.height);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(.6, '#fff8df');
  gradient.addColorStop(1, '#86f8ea');
  face.setFill(gradient);
  heading.add([shadow, edge, face]).setScale(Math.min(1, h.width / shadow.width), 1);
  const total = levels.reduce((sum, level) => sum + (progress[level.id]?.stars ?? 0), 0);
  capsule(scene, h.counterX, h.y, h.counterW, h.height);
  mapIcon(scene, 'star', h.starX, h.y, h.star).setTintFill(COLORS.star);
  label(scene, h.countX, h.y, `${total}/${levels.length * MAP.node.nStars}`, h.font);
  scene.input.keyboard?.on('keydown-ESC', back);
  scene.input.keyboard?.on('keydown-SPACE', select);
  scene.input.keyboard?.on('keydown-ENTER', select);
}

/** Seçilen gezegeni ekran merkezine doğru büyüt. */
export function zoomTo(scene: Phaser.Scene, target: Point, finish: () => void) {
  if (reducedMotion()) return finish();
  const m = MAP.motion;
  const cam = scene.cameras.main;
  cam.pan(target.x, target.y, m.zoomTime, Phaser.Math.Easing.Quadratic.In);
  cam.zoomTo(m.zoom, m.zoomTime, Phaser.Math.Easing.Quadratic.In);
  scene.time.delayedCall(m.zoomTime - m.fade, () => cam.fadeOut(m.fade));
  scene.time.delayedCall(m.zoomTime, finish);
}

export function mapBackground(scene: Phaser.Scene, zone?: number) {
  const sky = zone === undefined ? scene.add.image(0, 0, 'space') : scene.add.image(0, 0, 'horizons', zone);
  sky.setOrigin(0).setScale(GAME_W / sky.width);
  if (!reducedMotion()) scene.cameras.main.fadeIn(MAP.motion.enter);
}
