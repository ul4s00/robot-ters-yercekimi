import Phaser from 'phaser';
import { COLORS, GAME_W, UI, Zone } from '../config';
import { capsule, counter, label, setNumber } from './elements';

/**
 * Oyun içi göstergeler. Tavanda: yıldız, skor, en iyi. Zeminde: bölge/bölüm adı,
 * ilerleme çubuğu ve altında sıradaki hedef ("Kapıya %60", "Sonraki: Kristal Mağara · 320 puan").
 */
export class Hud {
  private score: Phaser.GameObjects.Text;
  private stars: Phaser.GameObjects.Text;
  private best: Phaser.GameObjects.Text;
  private scoreLabel: Phaser.GameObjects.Text;
  private title: Phaser.GameObjects.Text;
  private next: Phaser.GameObjects.Text;
  private bar: Phaser.GameObjects.Graphics;
  private banner?: Phaser.GameObjects.Container;

  /** title: zeminde yazan ad (bölge adı ya da "Kum Mağarası · 3. Bölüm"). */
  constructor(
    private scene: Phaser.Scene,
    zone: Zone,
    title: string,
  ) {
    const h = UI.hud;
    const center = GAME_W / 2;
    this.stars = counter(scene, h.left, h.y, 'count');
    this.best = counter(scene, h.right, h.y, 'cup');
    this.scoreLabel = label(scene, center, h.labelY, 'Skor', UI.font.small);
    this.score = label(scene, center, h.scoreY, '', UI.font.score);
    this.title = label(scene, center, h.zoneY, title, UI.font.value);
    capsule(scene, center, h.barY, h.barWidth, h.barHeight);
    this.bar = scene.add.graphics();
    this.next = label(scene, center, h.nextY, '', UI.font.hint, COLORS.cream, '500');
    this.setZone(zone, title);
  }

  update(score: number, stars: number, best: number) {
    setNumber(this.score, score, UI.hud.maxScoreWidth);
    setNumber(this.stars, stars, UI.hud.maxValueWidth);
    setNumber(this.best, Math.max(best, score), UI.hud.maxValueWidth);
  }

  /** Yazılar şeridin üstünde durur; rengi bölgenin koyu arka plan rengi olur. */
  setZone(zone: Zone, title: string) {
    const color = Phaser.Display.Color.IntegerToColor(zone.palette.bg).rgba;
    for (const t of [this.scoreLabel, this.score, this.title, this.next]) t.setColor(color);
    this.title.setText(title);
  }

  /** İlerleme çubuğu (0–1) ve altındaki yazı. fraction null ise çubuk boş kalır. */
  setProgress(text: string, fraction: number | null) {
    const h = UI.hud;
    if (this.next.text !== text) this.next.setText(text);
    const inner = h.barWidth - h.barInset * 2;
    const w = Math.round(inner * Phaser.Math.Clamp(fraction ?? 0, 0, 1));
    this.bar.clear();
    if (w > 0) {
      const barH = h.barHeight - h.barInset * 2;
      this.bar.fillStyle(COLORS.cyan).fillRoundedRect(GAME_W / 2 - inner / 2, h.barY - barH / 2, Math.max(w, barH), barH, barH / 2);
    }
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
