import Phaser from 'phaser';
import { COLORS, GAME_H, GAME_W, UI } from '../config';
import { levelById, levelTitle } from '../systems/levels';
import { Button } from '../ui/Button';
import { label, link, reducedMotion } from '../ui/elements';
import { sfx } from '../utils/sfx';
import type { GameData } from './GameScene';

/** Duraklatılan koşu: sonsuz modda undefined, bölümde bölüm kimliği. */
export type PauseData = GameData;

/**
 * Duraklatılmış GameScene'in üstünde açılır. Devam'a basınca 3-2-1 sayar, sonra koşu kaldığı yerden sürer.
 * Uygulama arka plana geçerse geri sayım iptal olur ve menü yeniden görünür.
 */
export class PauseScene extends Phaser.Scene {
  private menu!: Phaser.GameObjects.Container;
  private count!: Phaser.GameObjects.Text;
  private counting?: Phaser.Time.TimerEvent;

  constructor() {
    super('Pause');
  }

  create(data: PauseData) {
    const p = UI.pause;
    const center = GAME_W / 2;
    const level = data.levelId === undefined ? undefined : levelById(data.levelId);
    this.add.rectangle(0, 0, GAME_W, GAME_H, UI.ink, p.dim).setOrigin(0).setInteractive();

    const restart = () => {
      this.scene.start('Game', data);
    };
    const back = () => {
      this.scene.stop('Game');
      if (level) this.scene.start('Map', { zone: level.zoneIndex });
      else this.scene.start('Menu');
    };
    this.menu = this.add.container(0, 0, [
      label(this, center, p.titleY, 'Duraklatıldı', UI.font.heading),
      label(this, center, p.labelY, level ? levelTitle(level) : 'Sonsuz mod', UI.font.small, COLORS.cyan),
      new Button(this, center, p.resumeY, 'Devam', () => this.countdown()),
      link(this, center, p.restartY, 'retry', 'Baştan başla', restart),
      link(this, center, p.menuY, 'home', level ? 'Harita' : 'Ana menü', back),
    ]);
    this.count = label(this, center, p.countY, '', p.countSize).setVisible(false);

    const keyboard = this.input.keyboard;
    for (const key of ['ESC', 'P', 'ENTER', 'SPACE']) keyboard?.on(`keydown-${key}`, () => this.countdown());
    // Geri sayım sırasında uygulama arka plana geçerse menüye dön.
    const interrupt = () => this.showMenu();
    this.game.events.on(Phaser.Core.Events.BLUR, interrupt);
    this.game.events.on(Phaser.Core.Events.HIDDEN, interrupt);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.game.events.off(Phaser.Core.Events.BLUR, interrupt);
      this.game.events.off(Phaser.Core.Events.HIDDEN, interrupt);
    });
  }

  private showMenu() {
    this.counting?.remove();
    this.counting = undefined;
    this.count.setVisible(false);
    this.menu.setVisible(true);
  }

  /** 3-2-1: her adımda sayı büyükten küçülerek belirir; sonunda koşu sürer. */
  private countdown() {
    if (this.counting) return;
    const p = UI.pause;
    this.menu.setVisible(false);
    let n = p.countFrom;
    const tick = () => {
      if (n === 0) {
        this.counting = undefined;
        this.scene.resume('Game');
        this.scene.stop();
        return;
      }
      this.count.setText(String(n)).setVisible(true);
      sfx.count(n === 1);
      if (!reducedMotion()) {
        this.count.setScale(p.pop);
        this.tweens.add({ targets: this.count, scale: 1, duration: p.step, ease: 'Back.Out' });
      }
      n--;
    };
    tick();
    this.counting = this.time.addEvent({ delay: p.step, repeat: p.countFrom - 1, callback: tick });
  }
}
