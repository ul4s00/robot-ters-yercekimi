import Phaser from 'phaser';
import { COLORS, GAME_W, RESULT_PILOT, UI, type Reaction } from '../config';
import { levelById, levelTitle } from '../systems/levels';
import type { GameData } from './GameScene';
import { Button, keyboardActions } from '../ui/Button';
import { loadResultPilot, showResultPilot } from '../ui/resultPilot';
import { counter, label, link, reducedMotion, setNumber } from '../ui/elements';
import { getWallet } from '../utils/wallet';

export interface GameOverData {
  score: number;
  stars: number;
  /** Sonsuz modda rekor, bölümde o bölümün en iyi skoru */
  best: number;
  isRecord: boolean;
  losses: number;
  /** Bölümlü modda oynanan bölüm */
  levelId?: string;
  /** Bölümlü modda yolun ne kadarının geçildiği (0–1) */
  progress?: number;
  /** Verilirse sonsuz modda bu kadar yıldızla kalınan yerden devam edilebilir */
  continueCost?: number;
}

/** GameScene'in üstünde açılan sonuç ekranı (çarpınca). */
export class GameOverScene extends Phaser.Scene {
  private reaction!: Reaction;

  constructor() {
    super('GameOver');
  }

  init(data: GameOverData) {
    if (data.isRecord) this.reaction = 'trophy';
    else if (data.losses % RESULT_PILOT.tiredEvery === 0) this.reaction = 'tired';
    else if ((data.progress ?? 0) >= RESULT_PILOT.closeAt) this.reaction = 'close';
    else this.reaction = 'shrug';
  }

  preload() {
    loadResultPilot(this, this.reaction);
  }

  create(data: GameOverData) {
    const r = UI.result;
    const center = GAME_W / 2;
    const level = data.levelId === undefined ? undefined : levelById(data.levelId);

    showResultPilot(this, this.reaction);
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
      const game: GameData = { levelId: level?.id, losses: data.losses };
      this.scene.start('Game', game);
    };
    // Bölümden çıkınca haritaya, sonsuz moddan çıkınca ana menüye dönülür.
    const back = () => {
      this.scene.stop('Game');
      if (level) this.scene.start('Map', { zone: level.zoneIndex });
      else this.scene.start('Menu');
    };
    const cost = data.continueCost;
    const wallet = getWallet();
    if (cost !== undefined && wallet >= cost) {
      // Yıldızla devam: GameScene koşuyu kaldığı yerden sürdürür ve bu ekranı kapatır.
      const resume = () => this.scene.get('Game').events.emit('revive');
      const primary = new Button(this, center, r.retryY, `Devam · ${cost}`, resume);
      const again = link(this, center, r.continueRetryY, 'retry', 'Tekrar', restart);
      link(this, center, r.continueMenuY, 'home', 'Ana menü', back);
      keyboardActions(this, primary, again, resume, restart);
      return;
    }
    const retry = new Button(this, center, r.retryY, 'Tekrar', restart, 'retry');
    const menu = link(this, center, r.menuY, 'home', level ? 'Harita' : 'Ana menü', back);
    keyboardActions(this, retry, menu, restart, back);
    if (cost !== undefined) {
      label(this, center, r.continueHintY, `${cost} yıldızla devam edebilirsin · cüzdanda ${wallet}`, UI.font.hint, COLORS.cyan, '500');
    }
  }
}
