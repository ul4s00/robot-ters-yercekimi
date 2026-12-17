import Phaser from 'phaser';
import { FONT, GAME_H, GAME_W } from '../config';
import type { GameData } from './GameScene';
import { Button } from '../ui/Button';

interface GameOverData {
  score: number;
  best: number;
  isRecord: boolean;
  /** Tekrar'a basınca aynı bölge yeniden açılsın diye. */
  zoneIndex: number;
}

/** GameScene'in üstünde açılan sonuç ekranı. */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  private zoneIndex = 0;

  create(data: GameOverData) {
    this.zoneIndex = data.zoneIndex;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x081e1d, 0.6).setOrigin(0);

    const text = (y: number, s: string, size: number, weight = '500', color = '#fff6e6') =>
      this.add.text(GAME_W / 2, y, s, { fontFamily: FONT, fontStyle: weight, fontSize: `${size}px`, color }).setOrigin(0.5);

    text(560, 'Skor', 30).setAlpha(0.8);
    const score = text(640, String(data.score), 104, '800');
    text(730, data.isRecord ? 'Yeni rekor!' : `En iyi: ${data.best}`, 30, '500', data.isRecord ? '#ffd84d' : '#fff6e6');

    score.setScale(0.6);
    this.tweens.add({ targets: score, scale: 1, duration: 260, ease: 'Back.Out' });

    new Button(this, GAME_W / 2, 860, 'Tekrar', () => this.restart());

    const menu = text(970, 'Ana menü', 30).setAlpha(0.8).setInteractive({ useHandCursor: true });
    menu.on('pointerup', () => {
      this.scene.stop('Game');
      this.scene.start('Menu');
    });

    this.input.keyboard?.once('keydown-SPACE', () => this.restart());
  }

  private restart() {
    const game: GameData = { zoneIndex: this.zoneIndex };
    this.scene.start('Game', game);
  }
}
