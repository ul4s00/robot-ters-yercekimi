import Phaser from 'phaser';
import { COLORS, MAP } from '../config';
import { LEVELS, currentLevel, isUnlocked } from '../systems/levels';
import { label, reducedMotion } from '../ui/elements';
import { floatNode, mapBackground, mapHeader, mapIcon, press, route, zoomTo } from '../ui/mapElements';
import { sfx } from '../utils/sfx';
import { getProgress } from '../utils/storage';

interface PlanetData {
  /** Kaçış bölümünden sonra gemi bu gezegenden kalkar. */
  departure?: number;
  autoPlay?: boolean;
}

/** Gezegen seçimi ve iki bölge arasındaki uçuş. */
export class PlanetScene extends Phaser.Scene {
  constructor() {
    super('Planets');
  }

  create({ departure, autoPlay }: PlanetData) {
    const { worlds, route: r, motion: m } = MAP;
    const progress = getProgress();
    const current = currentLevel(progress).zoneIndex;
    const start = departure ?? current;
    const destination = start + 1;
    const flying = departure !== undefined;
    const finale = flying && destination === worlds.length;
    const firstLevel = (zone: number) => LEVELS.find(l => l.zoneIndex === zone)!;
    const enter = (zone: number, launch: boolean) => {
      if (launch) this.scene.start('Game', { levelId: firstLevel(zone).id });
      else this.scene.start('Map', { zone });
    };
    let busy = flying;
    let leaving = false;
    const open = (zone: number, launch = false) => {
      if (leaving) return;
      leaving = true;
      busy = true;
      sfx.pop();
      zoomTo(this, worlds[zone], () => enter(zone, launch));
    };
    const skip = () => {
      if (!flying || leaving) return;
      leaving = true;
      if (finale) this.scene.restart({});
      else enter(destination, !!autoPlay);
    };
    const home = () => { if (!busy) this.scene.start('Menu'); };
    mapBackground(this);
    const legs = worlds.slice(0, -1).map((p, i) => {
      const curve = route(this, p, worlds[i + 1], true);
      r.stops.forEach((t, side) => {
        const point = curve.getPointAt(t);
        const img = this.add.image(0, r.miniY, 'islands', `${i + side}-${MAP.islands.length}`).setScale(r.mini);
        floatNode(this, this.add.container(point.x, point.y, [img]), i + side);
      });
      return curve;
    });

    worlds.forEach((p, i) => {
      const first = firstLevel(i);
      const unlocked = isUnlocked(first, progress);
      const image = this.add.image(0, 0, 'worlds', i).setDisplaySize(p.size, p.size);
      const name = label(this, 0, r.nameOffset, p.name, r.nameSize, i === current ? COLORS.star : COLORS.cream);
      const node = this.add.container(p.x, p.y, [image, name]).setSize(r.hit, r.hit);
      if (!unlocked) node.add(mapIcon(this, 'lock', 0, 0, r.lock));
      floatNode(this, node, i);
      if (!flying) press(this, node, unlocked ? () => { if (!busy) open(i); } : undefined);
    });
    mapHeader(this, 'GEZEGENLER', LEVELS, progress, home, () => {
      if (flying) skip();
      else if (!busy) open(current);
    });
    const p = worlds[start];
    const ship = this.add.image(p.x + r.shipX, p.y + r.shipY, 'ship').setScale(r.shipSize).setAngle(r.shipAngle);
    if (!flying) {
      if (!reducedMotion()) this.tweens.add({
        targets: ship, y: ship.y - m.drift * 2, angle: 0, ease: 'Sine.InOut', duration: m.period, repeat: -1, yoyo: true,
      });
      return;
    }
    if (reducedMotion()) return skip();
    this.input.once('pointerdown', skip);
    if (finale) {
      sfx.win();
      this.tweens.add({
        targets: ship, x: r.launchX, y: r.launchY, scale: 0, duration: m.flight, delay: m.start,
        ease: 'Quad.In', onComplete: skip,
      });
      return;
    }
    const pos = new Phaser.Math.Vector2();
    const curve = legs[start];
    ship.setFlipX(p.x > worlds[destination].x);
    this.tweens.addCounter({
      from: 0, to: 1, duration: m.flight, delay: m.start, ease: 'Sine.InOut',
      onStart: () => sfx.power(),
      onUpdate: tween => {
        const t = tween.getValue() ?? 0;
        curve.getPointAt(t, pos);
        ship.setPosition(pos.x + r.shipX, pos.y + r.shipY + r.flightLift * Math.sin(Math.PI * t)).setAngle(r.shipAngle * (ship.flipX ? -1 : 1));
      },
      onComplete: () => open(destination, autoPlay),
    });
  }
}
