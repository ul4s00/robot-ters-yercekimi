import Phaser from 'phaser';
import { FLOOR_Y, FONT, GAME_H, GAME_W, PLAYER, ZONES } from '../config';
import { Background } from '../objects/Background';
import { Button } from '../ui/Button';
import { sfx } from '../utils/sfx';
import { getBest } from '../utils/storage';

export class MenuScene extends Phaser.Scene {
  private bg!: Background;
  private dist = 0;

  constructor() {
    super('Menu');
  }

  create() {
    this.dist = 0;
    this.bg = new Background(this, ZONES[0]);

    const robot = this.add.image(PLAYER.x, FLOOR_Y - PLAYER.radius, 'robot').setOrigin(0.5, 0.625);
    this.tweens.add({ targets: robot, y: robot.y - 6, duration: 180, yoyo: true, repeat: -1 });

    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x081e1d, 0.55).setOrigin(0);

    this.add
      .text(GAME_W / 2, 440, 'Ters\nYerçekimi', {
        fontFamily: FONT,
        fontStyle: '800',
        fontSize: '104px',
        color: '#f2a541',
        align: 'center',
        lineSpacing: -16,
      })
      .setOrigin(0.5);

    this.add
      .text(GAME_W / 2, 640, 'Ekrana dokun, robotun yerçekimi\nters dönsün. Dikenlerden kaç,\nyıldızları topla.', {
        fontFamily: FONT,
        fontStyle: '500',
        fontSize: '32px',
        color: '#fff6e6',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5);

    new Button(this, GAME_W / 2, 800, 'Oyna', () => this.play());

    const best = getBest();
    this.add
      .text(GAME_W / 2, 900, best ? `En iyi: ${best}` : 'Klavyede: Boşluk tuşu', {
        fontFamily: FONT,
        fontStyle: '500',
        fontSize: '28px',
        color: '#fff6e6',
      })
      .setOrigin(0.5)
      .setAlpha(0.8);

    this.input.keyboard?.once('keydown-SPACE', () => this.play());
  }

  private play() {
    sfx.unlock();
    this.scene.start('Game');
  }

  update(_t: number, deltaMs: number) {
    this.dist += deltaMs * 0.12;
    this.bg.update(this.dist);
  }
}
