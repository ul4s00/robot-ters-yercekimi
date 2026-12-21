import Phaser from 'phaser';
import { ACHIEVEMENT_TIERS, COLORS, UI } from '../config';
import { AchievementView, achievements, claimAchievement } from '../systems/achievements';
import { label } from '../ui/elements';
import { gem } from '../ui/gem';
import { claimPill, panelFrame, panelSection, rewardPop } from '../ui/panel';
import { sfx } from '../utils/sfx';

export interface AchievementsData {
  /** Ödül alınınca ekran yenilenir; liste aynı yerde kalsın */
  scroll?: number;
}

/**
 * Menünün üstünde açılan başarımlar paneli: kaydırılan madalya listesi. Her satırda ad, sıradaki kademeye ilerleme
 * ve kurdeleli bronz/gümüş/altın madalya; dolan kademe "Al" ile elmas verir.
 */
export class AchievementsScene extends Phaser.Scene {
  private list!: Phaser.GameObjects.Container;
  private thumb!: Phaser.GameObjects.Graphics;
  private scroll = 0;
  private maxScroll = 0;
  /** Bu dokunuşta liste kaydırıldıysa "Al" düğmesi çalışmaz */
  private dragged = false;

  constructor() {
    super('Achievements');
  }

  create(data: AchievementsData) {
    const a = UI.achievements;
    const items = achievements();
    const earned = items.reduce((sum, item) => sum + item.reached, 0);
    panelFrame(this, {
      title: 'Başarımlar',
      subtitle: `${earned} / ${items.length * ACHIEVEMENT_TIERS.gems.length} madalya kazanıldı`,
      art: 'cup',
      onDone: () => this.scene.stop().stop('Menu').start('Menu', {}),
    });
    panelSection(this, a.titleY, 'Madalya koleksiyonu');
    this.add.graphics().fillStyle(a.boxFill).fillRoundedRect(a.boxX, a.boxY, a.boxWidth, a.boxHeight, a.boxRadius);

    this.list = this.add.container(0, a.boxY);
    items.forEach((item, i) => this.row(item, i * a.rowHeight, i < items.length - 1));
    const mask = this.make.graphics({}, false).fillStyle(COLORS.cream)
      .fillRoundedRect(a.boxX, a.boxY, a.boxWidth, a.boxHeight, a.boxRadius);
    this.list.setMask(mask.createGeometryMask());

    this.maxScroll = Math.max(0, items.length * a.rowHeight - a.boxHeight);
    this.add.graphics().fillStyle(a.track).fillRoundedRect(a.trackX, a.trackY, a.trackWidth, a.trackHeight, a.trackWidth / 2);
    this.thumb = this.add.graphics();
    this.setScroll(data.scroll ?? 0);
    this.dragScroll();
  }

  /** Satır: ad, ilerleme; sağda madalyalar, alınacak ödül varsa solunda "Al · N elmas". */
  private row(item: AchievementView, top: number, separator: boolean) {
    const a = UI.achievements;
    const parts: Phaser.GameObjects.GameObject[] = [];
    parts.push(label(this, a.nameX, top + a.nameY, item.name, a.nameSize).setOrigin(0, 0.5));
    const done = item.reached === item.tiers.length;
    const info = done
      ? `Tamamlandı · ${item.value} ${item.unit}`
      : `${Math.min(item.value, item.tiers[item.reached])}/${item.tiers[item.reached]} ${item.unit}`;
    parts.push(label(this, a.nameX, top + a.infoY, info, a.infoSize, UI.panel.muted, '700').setOrigin(0, 0.5));
    if (separator) {
      parts.push(this.add.graphics().fillStyle(a.separator).fillRect(a.separatorX, top + a.rowHeight, a.separatorWidth, 1));
    }
    a.medalX.forEach((x, tier) => {
      const reached = tier < item.reached;
      parts.push(this.medal(x, top + a.medalY, tier, reached, reached && tier >= item.claimed));
    });
    if (item.reached > item.claimed) {
      const gems = ACHIEVEMENT_TIERS.gems.slice(item.claimed, item.reached).reduce((s, g) => s + g, 0);
      const y = top + a.medalY;
      const pill = claimPill(this, a.claimX, y, a.claimWidth, a.claimHeight, `Al · ${gems}`, a.claimSize,
        (s, gx, gy) => gem(s, gx, gy, a.claimIcon));
      pill.on('pointerup', (pointer: Phaser.Input.Pointer) => {
        // Kutunun dışında kalan (maskelenmiş) düğmeye ya da kaydırma sonunda dokunma sayılmaz.
        if (this.dragged || pointer.y < a.boxY || pointer.y > a.boxY + a.boxHeight) return;
        const got = claimAchievement(item.id);
        if (!got) return;
        sfx.win();
        rewardPop(this, a.claimX, y + this.list.y, `+${got}`, COLORS.gem, () => this.scene.restart({ scroll: this.scroll }));
      });
      parts.push(pill);
    }
    this.list.add(parts);
  }

  /** Kurdeleli madalya (Codex tasarımı, 1,6 ölçek): kazanılınca dolu ve onaylı, alınmayı bekliyorsa nabız gibi atar. */
  private medal(x: number, y: number, tier: number, reached: boolean, waiting: boolean) {
    const a = UI.achievements;
    const m = ACHIEVEMENT_TIERS.medals[tier];
    const g = this.add.graphics({ x, y }).setScale(a.medalScale);
    const ribbon = [{ x: -6, y: 4 }, { x: -6, y: 16 }, { x: 0, y: 13 }, { x: 6, y: 16 }, { x: 6, y: 4 }];
    g.fillStyle(reached ? m.ribbon : ACHIEVEMENT_TIERS.lockedRibbon).fillPoints(ribbon, true)
      .lineStyle(1.2, reached ? m.face : m.locked).strokePoints(ribbon, false);
    g.fillStyle(reached ? m.face : ACHIEVEMENT_TIERS.lockedFace).fillCircle(0, 0, 10)
      .lineStyle(2, reached ? m.rim : m.locked).strokeCircle(0, 0, 10);
    if (reached) g.lineStyle(2.4, m.check).strokePoints([{ x: -4, y: 0 }, { x: -1, y: 3 }, { x: 4, y: -3 }], false);
    if (waiting) {
      this.tweens.add({
        targets: g, scale: a.medalScale * a.pulse, duration: a.pulseTime, yoyo: true, repeat: -1, ease: 'Sine.InOut',
      });
    }
    return g;
  }

  /** Listeyi verilen yere kaydırır ve kaydırma çubuğunu günceller. */
  private setScroll(value: number) {
    const a = UI.achievements;
    this.scroll = Phaser.Math.Clamp(value, 0, this.maxScroll);
    this.list.y = a.boxY - this.scroll;
    const total = this.maxScroll + a.boxHeight;
    const length = a.trackHeight * (a.boxHeight / total);
    const offset = this.maxScroll ? (a.trackHeight - length) * (this.scroll / this.maxScroll) : 0;
    this.thumb.clear().fillStyle(a.thumb).fillRoundedRect(a.trackX, a.trackY + offset, a.trackWidth, length, a.trackWidth / 2);
  }

  /** Parmakla sürükleme ve fare tekerleği; parmak az oynadıysa dokunma sayılır. */
  private dragScroll() {
    const a = UI.achievements;
    let startY = 0;
    let startScroll = 0;
    let active = false;
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      active = pointer.y >= a.boxY && pointer.y <= a.boxY + a.boxHeight;
      this.dragged = false;
      startY = pointer.y;
      startScroll = this.scroll;
    });
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!active || !pointer.isDown) return;
      if (Math.abs(pointer.y - startY) > a.dragSlop) this.dragged = true;
      if (this.dragged) this.setScroll(startScroll - (pointer.y - startY));
    });
    this.input.on('pointerup', () => (active = false));
    this.input.on('wheel', (_p: Phaser.Input.Pointer, _o: Phaser.GameObjects.GameObject[], _dx: number, dy: number) =>
      this.setScroll(this.scroll + dy));
  }
}
