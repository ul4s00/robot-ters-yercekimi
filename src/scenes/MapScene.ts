import Phaser from 'phaser';
import { MAP } from '../config';
import { LEVELS, Level, currentLevel, isUnlocked, levelById } from '../systems/levels';
import { reducedMotion } from '../ui/elements';
import { dock, island, leap } from '../ui/island';
import { mapBackground, mapHeader, route } from '../ui/mapElements';
import { sfx } from '../utils/sfx';
import { getProgress } from '../utils/storage';

interface MapData {
  zone?: number;
  completed?: string;
  focus?: string;
  autoPlay?: boolean;
}

/** Seçilen gezegenin beş adası. Sonuçtan gelindiyse robot önce yeni adaya atlar. */
export class MapScene extends Phaser.Scene {
  constructor() {
    super('Map');
  }

  create({ zone, completed, focus, autoPlay }: MapData) {
    const progress = getProgress();
    const current = currentLevel(progress);
    const previous = completed && levelById(completed);
    const next = previous ? LEVELS[previous.index + 1] : undefined;
    const index = zone ?? next?.zoneIndex ?? current.zoneIndex;
    const levels = LEVELS.filter(l => l.zoneIndex === index);
    const target = next ?? levels.find(l => l.id === focus) ?? levels.find(l => !progress[l.id]) ?? levels[levels.length - 1];
    const jumping = previous && next && previous.zoneIndex === index && !reducedMotion();
    const active = jumping ? previous : target;
    let busy = Boolean(jumping);
    let leaving = false;
    const play = (level: Level) => {
      if (leaving || !isUnlocked(level, progress)) return;
      leaving = true;
      sfx.unlock();
      this.scene.start('Game', { levelId: level.id });
    };
    const choose = (level: Level) => { if (!busy) play(level); };
    const back = () => {
      if (leaving) return;
      leaving = true;
      this.scene.start('Planets', {});
    };
    if (autoPlay && !jumping) return play(target);

    const { islands, worlds, motion: m } = MAP;
    mapBackground(this, index);
    levels.slice(1).forEach((level, i) => route(this, islands[i], islands[i + 1], isUnlocked(level, progress)));
    const nodes = levels.map(level => island(this, level, progress, level === active, previous === level,
      isUnlocked(level, progress) ? () => choose(level) : undefined));
    const goal = nodes[target.number - 1];
    const land = () => {
      const pilot = dock(this, goal, () => choose(target));
      if (!jumping) return;
      sfx.land();
      this.tweens.add({
        targets: pilot, scaleY: pilot.scaleY * m.squat, duration: m.bounce, yoyo: true,
      });
      busy = !!autoPlay;
      if (autoPlay) this.time.delayedCall(m.pause, () => play(target));
    };
    const skip = () => {
      if (leaving) return;
      if (autoPlay) play(target);
      else {
        leaving = true;
        this.scene.restart({ zone: index, focus: target.id });
      }
    };
    mapHeader(this, worlds[index].name.toLocaleUpperCase('tr-TR'), levels, progress, back,
      () => busy ? skip() : play(target));
    if (jumping) {
      const from = nodes[previous.number - 1];
      const interrupt = () => { if (busy) skip(); };
      this.input.once('pointerdown', interrupt);
      this.time.delayedCall(m.start + m.bounce, () => sfx.flip(goal.p.footY > 0));
      leap(this, from, goal, land);
    } else land();
  }
}
