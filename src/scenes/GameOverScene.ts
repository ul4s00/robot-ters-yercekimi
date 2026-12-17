import Phaser from 'phaser';
import { COLORS, GAME_W, UI } from '../config';
import { levelById, levelTitle } from '../systems/levels';
import type { GameData } from './GameScene';
import { Button, keyboardActions } from '../ui/Button';
import { counter, label, link, reducedMotion, setNumber } from '../ui/elements';

export interface GameOverData {
  score: number;
  stars: number;
  /** Sonsuz modda rekor, bölümde o bölümün en iyi skoru */
  best: number;
  isRecord: boolean;
  /** Bölümlü modda oynanan bölüm */
  levelId?: string;
  /** Bölümlü modda yolun ne kadarının geçildiği (0–1) */
  progress?: number;
}

/** GameScene'in üstünde açılan sonuç ekranı (çarpınca). */
export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOver');
  }

  create(data: GameOverData) {
    const r = UI.result;
    const center = GAME_W / 2;
    const level = data.levelId === undefined ? undefined : levelById(data.levelId);

    if (data.isRecord) this.add.image(center, r.pilotY, 'orbit').setScale(r.pilotScale);
    this.add.image(center, r.pilotY, 'pilot').setScale(r.pilotScale).setAngle(UI.pilotAngle);
    const title = level ? 'Olmadı!' : data.isRecord ? 'Yeni rekor!' : 'Tur bitti';
    label(this, center, r.titleY, title, UI.font.heading, data.isRecord ? COLORS.star : COLORS.cream);
    const sub = level ? `${levelTitle(level)} · %${Math.floor((data.progress ?? 0) * 100)}` : 'Skor';
    label(this, center, r.labelY, sub, UI.font.small, COLORS.cyan);
    const score = label(this, center, r.scoreY, '', UI.font.score);
    setNumber(score, data.score, r.maxScoreWidth);
    setNumber(counter(this, center - r.offset, r.statsY, 'count'), data.stars, UI.hud.maxValueWidth);
    setNumber(counter(this, center + r.offset, r.statsY, 'cup'), data.best, UI.hud.maxValueWidth);
    if (!reducedMotion()) {
      const scale = score.scale;
      score.setScale(scale * r.scoreScale);
      this.tweens.add({ targets: score, scale, duration: r.duration, ease: 'Back.Out' });
    }

    const restart = () => {
      const game: GameData = level ? { levelId: level.id } : {};
      this.scene.start('Game', game);
    };
    // Bölümden çıkınca haritaya, sonsuz moddan çıkınca ana menüye dönülür.
    const back = () => {
      this.scene.stop('Game');
      if (level) this.scene.start('Map', { zone: level.zoneIndex });
      else this.scene.start('Menu');
    };
    const retry = new Button(this, center, r.retryY, 'Tekrar', restart, 'retry');
    const menu = link(this, center, r.menuY, 'home', level ? 'Harita' : 'Ana menü', back);
    keyboardActions(this, retry, menu, restart, back);
  }
}
