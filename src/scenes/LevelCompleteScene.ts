import Phaser from 'phaser';
import { COLORS, GAME_W, LEVEL, UI, ZONES, type Reaction } from '../config';
import { LEVELS, levelById, levelTitle } from '../systems/levels';
import { Button, keyboardActions } from '../ui/Button';
import { loadResultPilot, showResultPilot } from '../ui/resultPilot';
import { counter, label, link, reducedMotion, setNumber } from '../ui/elements';
import { sfx } from '../utils/sfx';
import type { GameData } from './GameScene';

export interface LevelCompleteData {
  levelId: string;
  /** 0–3 yıldız derecesi */
  rating: number;
  /** Toplanan / bölümde çıkan yıldız */
  collected: number;
  total: number;
  score: number;
  /** Bölüm daha önce bitirilmişti ve bu skor daha yüksek */
  isRecord: boolean;
}

/** Çıkış kapısına varınca GameScene'in üstünde açılan ekran. */
export class LevelCompleteScene extends Phaser.Scene {
  private reaction!: Reaction;

  constructor() {
    super('LevelComplete');
  }

  init(data: LevelCompleteData) {
    this.reaction = data.isRecord ? 'trophy' : data.rating === LEVEL.starThresholds.length ? 'flip' : 'jump';
  }

  preload() {
    loadResultPilot(this, this.reaction);
  }

  create(data: LevelCompleteData) {
    const level = levelById(data.levelId);
    if (!level) {
      this.scene.stop('Game');
      this.scene.start('Planets', {});
      return;
    }
    const r = UI.result;
    const d = UI.levelDone;
    const center = GAME_W / 2;
    const motion = !reducedMotion();

    showResultPilot(this, this.reaction);
    label(this, center, r.titleY, level.escape ? 'Bölge tamam!' : 'Bölüm tamam!', UI.font.heading, COLORS.star);
    const sub = level.escape ? `Gemiye ${ZONES[level.zoneIndex].shipPart.toLowerCase()} takıldı!` : levelTitle(level);
    label(this, center, d.partY, sub, UI.font.small, COLORS.cyan);

    // Üç büyük yıldız: kazanılanlar sırayla belirir, kalanlar sönük.
    for (let i = 0; i < 3; i++) {
      const star = this.add.image(center + (i - 1) * d.starGap, d.starsY, 'star').setScale(d.starScale);
      if (i >= data.rating) {
        star.setTint(UI.rim).setAlpha(0.5);
      } else if (motion) {
        star.setScale(0);
        this.tweens.add({
          targets: star, scale: d.starScale, duration: 320, delay: 200 + i * d.starDelay, ease: 'Back.Out',
          onStart: () => sfx.star(),
        });
      }
    }

    const collected = counter(this, center - r.offset, r.statsY, 'count');
    collected.setText(`${data.collected}/${data.total}`);
    setNumber(counter(this, center + r.offset, r.statsY, 'cup'), data.score, UI.hud.maxValueWidth);
    if (data.isRecord) label(this, center + r.offset, r.statsY - UI.hud.height, 'Yeni en iyi!', UI.font.hint, COLORS.star);

    const play = (id: string) => {
      const game: GameData = { levelId: id };
      this.scene.start('Game', game);
    };
    const next = LEVELS[level.index + 1];
    // Sonraki bölüm kendiliğinden başlamaz: robot haritada sıradaki adaya atlar, oyuncu dokununca başlar.
    const travel = () => {
      this.scene.stop('Game');
      if (level.escape) this.scene.start('Planets', { departure: level.zoneIndex });
      else this.scene.start('Map', { zone: level.zoneIndex, completed: level.id });
    };
    const toMap = () => {
      if (next) return travel();
      this.scene.stop('Game');
      this.scene.start('Map', { zone: level.zoneIndex });
    };
    const goNext = () => travel();
    const primary = new Button(this, center, r.retryY, next ? 'Sonraki' : 'Kalkış', goNext);
    link(this, center - d.linkOffset, r.menuY, 'retry', 'Tekrar', () => play(level.id)).setSize(d.linkWidth, r.menuHeight);
    const map = link(this, center + d.linkOffset, r.menuY, 'home', 'Harita', toMap).setSize(d.linkWidth, r.menuHeight);
    keyboardActions(this, primary, map, goNext, toMap);
  }
}
