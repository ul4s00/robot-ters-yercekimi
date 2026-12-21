import Phaser from 'phaser';
import { ACHIEVEMENT_TIERS, COLORS, GAME_W, UI } from '../config';
import { AchievementView, achievements, claimAchievement } from '../systems/achievements';
import { Button } from '../ui/Button';
import { capsule, label, overlayDim } from '../ui/elements';
import { gem } from '../ui/gem';
import { sfx } from '../utils/sfx';

/** Menünün üstünde açılan başarımlar: her satırda ilerleme ve bronz/gümüş/altın madalya; dolan kademe elmas verir. */
export class AchievementsScene extends Phaser.Scene {
  constructor() {
    super('Achievements');
  }

  create() {
    const a = UI.achievements;
    const center = GAME_W / 2;
    overlayDim(this, a.dim);
    label(this, center, a.titleY, 'Başarımlar', UI.font.heading);
    achievements().forEach((item, i) => this.row(item, a.listY + i * a.rowGap));
    new Button(this, center, a.doneY, 'Tamam', () => this.scene.stop().stop('Menu').start('Menu', {}));
  }

  /** Satır: ad, sıradaki kademeye ilerleme; sağda madalyalar ve alınacak ödül varsa "Al" düğmesi. */
  private row(item: AchievementView, y: number) {
    const a = UI.achievements;
    const left = (GAME_W - a.rowWidth) / 2;
    const right = left + a.rowWidth - a.pad;
    capsule(this, GAME_W / 2, y, a.rowWidth, a.rowHeight);
    label(this, left + a.pad, y + a.nameY, item.name, a.nameSize).setOrigin(0, 0.5);
    const done = item.reached === item.tiers.length;
    const text = done
      ? `Tamamlandı · ${item.value} ${item.unit}`
      : `${Math.min(item.value, item.tiers[item.reached])}/${item.tiers[item.reached]} ${item.unit}`;
    label(this, left + a.pad, y + a.infoY, text, a.infoSize, COLORS.creamDark, '500').setOrigin(0, 0.5);

    item.tiers.forEach((_, tier) => {
      const x = right - a.medal / 2 - (item.tiers.length - 1 - tier) * a.medalGap;
      this.medal(x, y, tier, tier < item.reached, tier >= item.claimed && tier < item.reached);
    });
    if (item.reached > item.claimed) {
      const gems = ACHIEVEMENT_TIERS.gems.slice(item.claimed, item.reached).reduce((s, g) => s + g, 0);
      const medalsLeft = right - (item.tiers.length - 1) * a.medalGap - a.medal;
      this.claimButton(medalsLeft - a.claimGap - a.claimWidth / 2, y, item.id, gems);
    }
  }

  /** Madalya: ulaşılmadıysa soluk halka; ulaşılıp alınmadıysa nabız gibi atar. GEÇİCİ çizim. */
  private medal(x: number, y: number, tier: number, reached: boolean, waiting: boolean) {
    const a = UI.achievements;
    const color = ACHIEVEMENT_TIERS.colors[tier];
    const g = this.add.graphics({ x, y });
    if (reached) {
      g.fillStyle(UI.ink).fillCircle(0, 0, a.medal / 2 + UI.border);
      g.fillStyle(color).fillCircle(0, 0, a.medal / 2);
      g.fillStyle(COLORS.cream, a.shine).fillCircle(-a.medal / 8, -a.medal / 8, a.medal / 6);
    } else {
      g.lineStyle(UI.border, color, a.lockedAlpha).strokeCircle(0, 0, a.medal / 2 - UI.border);
    }
    if (waiting) this.tweens.add({ targets: g, scale: a.pulse, duration: a.pulseTime, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  /** Sarı "Al · N elmas" düğmesi. */
  private claimButton(x: number, y: number, id: string, gems: number) {
    const a = UI.achievements;
    const face = this.add.graphics().fillStyle(COLORS.star)
      .fillRoundedRect(-a.claimWidth / 2, -a.claimHeight / 2, a.claimWidth, a.claimHeight, a.claimHeight / 2);
    const text = label(this, -a.claimIcon / 2, 0, `Al · ${gems}`, a.claimSize, UI.ink);
    const glyph = gem(this, text.x + text.width / 2 + a.claimIconGap + a.claimIcon / 2, 0, a.claimIcon);
    const button = this.add.container(x, y, [face, text, glyph]).setSize(a.claimWidth, a.claimHeight)
      .setInteractive({ useHandCursor: true });
    button.on('pointerup', () => {
      const got = claimAchievement(id);
      if (!got) return;
      sfx.win();
      const pop = label(this, x, y, `+${got}`, UI.font.heading, COLORS.gem);
      this.tweens.add({
        targets: pop, y: y - a.popRise, alpha: { start: 1, to: 0 }, duration: a.popHold,
        onComplete: () => this.scene.restart(),
      });
    });
  }
}
