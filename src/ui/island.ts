import Phaser from 'phaser';
import { COLORS, MAP, UI } from '../config';
import { Level } from '../systems/levels';
import { label, reducedMotion } from './elements';
import { floatNode, mapIcon, press, Progress } from './mapElements';

const n = MAP.node;
const m = MAP.motion;

/** Görsel, numara, kilit ve yıldızlar tek bir dokunma alanı ile süzülür. */
export function island(scene: Phaser.Scene, level: Level, progress: Progress, selected: boolean,
  celebrate: boolean, play?: () => void) {
  const i = level.number - 1;
  const p = MAP.islands[i];
  const node = scene.add.container(p.x, p.y).setSize(n.width, n.height);
  if (level.index === 0) {
    node.add(scene.add.image(n.wreckX, n.wreckY, 'ship').setAngle(n.wreckAngle).setScale(n.wreckScale));
  }
  const land = scene.add.image(0, 0, 'islands', `${level.zoneIndex}-${i}`)
    .setDisplaySize(n.width, n.height).setOrigin(.5, n.originY / n.height);
  node.add(land);
  const badge = scene.add.graphics();
  const text = label(scene, 0, 0, String(level.number), n.font, selected ? UI.ink : COLORS.cream);
  const highlight = (active: boolean) => {
    const x = -n.badgeW / 2, y = -n.badgeH / 2;
    badge.clear().fillStyle(active ? COLORS.star : UI.ink).fillRoundedRect(x, y, n.badgeW, n.badgeH, -y)
      .lineStyle(UI.border, UI.ink).strokeRoundedRect(x, y, n.badgeW, n.badgeH, -y);
    text.setTintFill(active ? UI.ink : COLORS.cream);
  };
  highlight(selected);
  node.add([badge, text]);
  if (!play) node.add(mapIcon(scene, 'lock', n.lockX, 0, n.lock));
  const result = progress[level.id];
  if (result) {
    const starsY = p.footY > 0 ? n.invertedStars : n.starsY;
    const tray = scene.add.graphics().fillStyle(UI.ink)
      .fillRoundedRect(-n.trayW / 2, starsY - n.trayH / 2, n.trayW, n.trayH, n.trayH / 2);
    node.add(tray);
    for (let j = 0; j < n.nStars; j++) {
      const star = mapIcon(scene, 'star', (j - 1) * n.gap, starsY, n.star);
      star.setTintFill(j < result.stars ? COLORS.star : n.empty);
      node.add(star);
      if (celebrate && j < result.stars && !reducedMotion()) {
        const scale = star.scale;
        star.setScale(0);
        scene.tweens.add({ targets: star, scale, delay: m.start + m.starDelay * j, duration: m.starPop, ease: 'Back.Out' });
      }
    }
  }
  press(scene, node, play);
  floatNode(scene, node, i);
  return { node, highlight, p };
}

export type Island = ReturnType<typeof island>;

/** Konum bot tabanlarından hesaplanır, ters adada da temas kaybolmaz. */
export function dock(scene: Phaser.Scene, target: Island, play?: () => void) {
  const { node, p } = target;
  const inverted = p.footY > 0;
  const pilot = scene.add.image(p.footX, p.footY, 'standing').setOrigin(.5, n.foot)
    .setAngle(inverted ? m.turn : 0).setScale(n.robot);
  const robot = scene.add.container(0, 0, [pilot]);
  const y = p.footY + (inverted ? 1 : -1) * n.arrowsY;
  for (const side of [-1, 1]) {
    const arrows = mapIcon(scene, 'arrows', p.footX + side * n.arrowsX, y, n.arrowsSize);
    robot.add(arrows);
    if (play && !reducedMotion()) scene.tweens.add({
      targets: arrows, y: y - m.drift, alpha: m.dim, duration: m.period / 2, yoyo: true, repeat: -1,
    });
  }
  node.add(robot);
  // Robotun başına dokunmak da adayı seçer.
  if (play) pilot.setInteractive({ useHandCursor: true }).on('pointerup', play);
  return pilot;
}

/** Kısa hazırlanma, yay çizerek takla, yeni adaya iniş ve yaylanma. */
export function leap(scene: Phaser.Scene, from: Island, to: Island, arrive: () => void) {
  const start = dock(scene, from);
  const inverted = from.p.footY > 0;
  const flip = inverted !== (to.p.footY > 0);
  const direction = Math.sign(to.node.x - from.node.x);
  const rotation = direction * m.turn * (flip ? 1 : 2);
  const offset = (n.foot - .5) * start.displayHeight;
  const camera = scene.cameras.main;
  const flyer = scene.add.image(0, 0, 'pilot').setDisplaySize(start.displayWidth, start.displayHeight).setVisible(false);
  scene.tweens.add({
    targets: start, scaleY: n.robot * m.squat, duration: m.bounce, delay: m.start,
    onComplete: () => {
      const originX = from.node.x + from.p.footX;
      const originY = from.node.y + from.p.footY + (inverted ? offset : -offset);
      start.parentContainer.destroy();
      flyer.setPosition(originX, originY).setAngle(inverted ? m.turn : 0).setVisible(true);
      from.highlight(false);
      scene.tweens.addCounter({
        from: 0, to: 1, duration: m.jump,
        onUpdate: tween => {
          const t = tween.getValue() ?? 0;
          const arc = 4 * t * (1 - t);
          // Ters yüzeye alttan yaklaş, tavandan ayrılırken de önce aşağı süzül.
          const x = Phaser.Math.Linear(originX, to.node.x + to.p.footX, t);
          const endY = to.node.y + to.p.footY + (to.p.footY > 0 ? offset : -offset);
          const y = Phaser.Math.Linear(originY, endY, t);
          const lift = inverted ? m.height * (1 - 2 * t) : flip ? m.flipHeight * (2 * t - 1) : -m.height;
          flyer.setPosition(x, y + lift * arc)
            .setAngle((inverted ? m.turn : 0) + rotation * Phaser.Math.Easing.Sine.InOut(t));
          camera.setZoom(1 + arc * (m.focus - 1)).setScroll(direction * m.follow * arc * (2 * t - 1), -arc * m.follow);
        },
        onComplete: () => {
          camera.setZoom(1).setScroll(0, 0);
          flyer.destroy();
          to.highlight(true);
          arrive();
        },
      });
    },
  });
}
