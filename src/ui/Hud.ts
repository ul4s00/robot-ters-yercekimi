import Phaser from 'phaser';
import { COLORS, GAME_W, UI } from '../config';
import type { EndlessRoute } from '../systems/endless';
import type { LevelRun } from '../systems/LevelRun';
import { capsule, icon, label, setNumber } from './elements';

/**
 * Oyun içi göstergeler. Tavanda: yıldız, skor, en iyi. Zeminde: bölge/bölüm adı,
 * ilerleme çubuğu ve altında sıradaki hedef ("Kapıya %60", "Sonraki: Kristal Mağara · 320 puan").
 */
export class Hud {
  private score: Phaser.GameObjects.Text;
  private stars: (value: number) => void;
  private best: (value: number) => void;
  private barPixels = -1;
  private title: Phaser.GameObjects.Text;
  private next: Phaser.GameObjects.Text;
  private bar: Phaser.GameObjects.Graphics;
  private banner?: Phaser.GameObjects.Container;

  /** title: zeminde yazan ad (bölge adı ya da "Kum Mağarası · 3. Bölüm"). */
  constructor(
    private scene: Phaser.Scene,
    title: string,
    onPause: () => void,
  ) {
    const h = UI.hud;
    const center = GAME_W / 2;
    this.stars = this.stat(h.left, 'count');
    this.best = this.stat(h.right, 'cup');
    label(scene, center, h.labelY, 'Skor', UI.font.value);
    this.score = label(scene, center, h.scoreY, '', h.scoreSize);
    this.title = label(scene, center, h.zoneY, '', h.titleSize);
    scene.add.graphics().lineStyle(h.barStroke, COLORS.cream)
      .strokeRoundedRect(center - h.barWidth / 2, h.barY - h.barHeight / 2, h.barWidth, h.barHeight, h.barHeight / 2);
    this.bar = scene.add.graphics();
    this.next = label(scene, center, h.nextY, '', h.targetSize);
    this.setTitle(title);
    this.pauseButton(onPause);
  }

  /** Sağ üstte durdurma düğmesi. Dokunuşu robota geçmez (yerçekimi çevrilmez). */
  private pauseButton(onPause: () => void) {
    const h = UI.hud;
    const glyph = icon(this.scene, 0, 0, 'pause', h.pauseIcon);
    const button = this.scene.add.container(h.pauseX, h.y, [capsule(this.scene, 0, 0, h.pauseSize, h.pauseSize), glyph])
      .setSize(h.pauseHit, h.pauseHit).setInteractive({ useHandCursor: true });
    button.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      onPause();
    });
  }

  private stat(x: number, frame: 'count' | 'cup') {
    const h = UI.hud;
    const glyph = icon(this.scene, x, h.y, frame, h.glyph);
    const text = label(this.scene, x + (h.glyph + h.gap) / 2, h.y, '', h.sideSize);
    return (value: number) => {
      setNumber(text, value, h.maxValueWidth);
      glyph.x = x - (text.displayWidth + h.gap) / 2;
    };
  }

  update(score: number, stars: number, best: number) {
    setNumber(this.score, score, UI.hud.maxScoreWidth);
    this.stars(stars);
    this.best(Math.max(best, score));
  }

  setTitle(title: string) {
    this.title.setText(title);
    this.title.setScale(Math.min(1, UI.hud.titleWidth / this.title.width));
  }

  /** Bölümde kapıya kalan yol, sonsuz modda sıradaki bölge. */
  showProgress(dist: number, run?: LevelRun, route?: EndlessRoute) {
    if (run) {
      const done = run.progress(dist);
      this.setProgress(`Kapıya %${Math.floor(done * 100)}`, done);
    } else if (route) {
      const next = route.next(dist);
      if (next.locked) this.setProgress(`Sonraki: ${next.zone.name} · bölümlerde açılır`, null);
      else this.setProgress(`Sonraki: ${next.zone.name} · ${next.points} puan`, next.fraction);
    }
  }

  setProgress(text: string, fraction: number | null) {
    const h = UI.hud;
    if (this.next.text !== text) {
      this.next.setText(text);
      this.next.setScale(Math.min(1, h.titleWidth / this.next.width));
    }
    const width = Math.round(h.barWidth * Phaser.Math.Clamp(fraction ?? 0, 0, 1));
    if (width === this.barPixels) return;
    this.barPixels = width;
    this.bar.clear();
    if (width > 0) {
      // İlk birkaç pikselde dolgu, çerçevenin sol yuvarlağının içinde büyür.
      const height = Math.min(width, h.barHeight);
      const x = (GAME_W - h.barWidth + h.barHeight - height) / 2;
      this.bar.fillStyle(h.mint).fillRoundedRect(x, h.barY - height / 2, width, height, height / 2);
    }
  }

  /** İlk oyun ipucu: koridorun ortasında dokunma simgesi ve yazı; until olayı gelince söner. */
  tutorial(target: Phaser.Events.EventEmitter, until: string) {
    const h = UI.hud;
    const text = label(this.scene, h.tutorialIcon / 2 + h.tutorialGap / 2, 0, 'Dokun, yerçekimini çevir!', UI.font.value);
    const glyph = icon(this.scene, -text.width / 2 - h.tutorialGap / 2, 0, 'tap', h.tutorialIcon);
    const width = text.width + h.tutorialIcon + h.tutorialGap + h.bannerPadX * 2;
    const tip = this.scene.add.container(GAME_W / 2, h.bannerY, [capsule(this.scene, 0, 0, width, h.bannerHeight), glyph, text]).setDepth(40);
    this.scene.tweens.add({ targets: glyph, scale: glyph.scale * h.tutorialPulse, duration: h.tutorialBeat, yoyo: true, repeat: -1 });
    target.once(until, () => this.scene.tweens.add({ targets: tip, alpha: 0, duration: h.bannerFade, onComplete: () => tip.destroy() }));
  }

  /** Bölgeye girerken koridorun ortasında büyük başlık: büyüyerek gelir, bekler, söner. */
  announce(text: string) {
    const h = UI.hud;
    this.banner?.destroy();
    const title = label(this.scene, 0, 0, text.toLocaleUpperCase('tr-TR'), UI.font.action);
    const banner = this.scene.add
      .container(GAME_W / 2, h.bannerY, [capsule(this.scene, 0, 0, title.width + h.bannerPadX * 2, h.bannerHeight), title])
      .setDepth(40).setScale(0.6).setAlpha(0);
    this.banner = banner;
    this.scene.tweens.chain({
      targets: banner,
      tweens: [
        { scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' },
        { alpha: 0, delay: h.bannerHold, duration: h.bannerFade, onComplete: () => banner.destroy() },
      ],
    });
  }
}
