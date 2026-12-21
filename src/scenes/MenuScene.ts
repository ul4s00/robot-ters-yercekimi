import Phaser from 'phaser';
import { achievementWaiting } from '../systems/achievements';
import { COLORS, GAME_W, UI } from '../config';
import { wearHat } from '../objects/Hat';
import { Button, keyboardActions } from '../ui/Button';
import { capsule, icon, infinityGlyph, label, questsGlyph, reducedMotion, setNumber, settingsGlyph } from '../ui/elements';
import { menuDock } from '../ui/MenuDock';
import { rewardWaiting } from '../systems/quests';
import { sfx } from '../utils/sfx';
import { getBest, getProgress } from '../utils/storage';
import { LEVELS } from '../systems/levels';
import { getGems, getWallet } from '../utils/wallet';
import { gem } from '../ui/gem';

/** Menu sahnesine scene.start('Menu', data) ile verilen bilgiler. */
export interface MenuData {
  /** Uygulama açılışında true: logo, robot ve düğmeler sırayla belirir. */
  entrance?: boolean;
}

export class MenuScene extends Phaser.Scene {
  constructor() {
    super('Menu');
  }

  create(data: MenuData) {
    const m = UI.menu;
    const center = GAME_W / 2;
    const title = this.add.image(center, m.titleY, 'title');
    const orbit = this.add.image(center, m.orbitY, 'orbit');
    const pilot = this.add.image(center, m.orbitY, 'menuPilot').setScale(m.pilotScale).setAngle(m.pilotAngle);
    wearHat(this, pilot);
    if (!reducedMotion()) {
      this.tweens.add({
        targets: pilot, y: m.orbitY - m.drift, angle: m.pilotAngle - m.tilt, duration: m.duration,
        ease: 'Sine.InOut', yoyo: true, repeat: -1,
      });
    }

    capsule(this, m.inset + m.recordWidth / 2, m.top, m.recordWidth, m.recordHeight);
    icon(this, m.inset + m.recordOffset, m.top, 'cup', m.recordIcon);
    const recordX = m.inset + m.labelOffset;
    label(this, recordX, m.top - m.recordGap, 'Rekor', m.labelSize, COLORS.cyan).setOrigin(0, 0.5);
    const best = label(this, recordX, m.top + m.recordGap, '', UI.font.value).setOrigin(0, 0.5);
    setNumber(best, getBest(), m.maxValueWidth);

    // Sağ üstte ayarlar düğmesi; solunda yıldız bakiyesi.
    const { size } = UI.tool;
    this.toolButton(GAME_W - m.inset - size / 2, settingsGlyph(this), () => this.scene.launch('Settings', { from: 'Menu' }));
    const walletX = GAME_W - m.inset - size - m.walletGap - m.walletWidth / 2;
    capsule(this, walletX, m.top, m.walletWidth, m.recordHeight);
    icon(this, walletX - m.walletWidth / 2 + m.walletIconOffset, m.top, 'count', m.walletIcon);
    const stars = label(this, walletX + m.walletWidth / 2 - m.walletPad, m.top, '', UI.font.value).setOrigin(1, 0.5);
    setNumber(stars, getWallet(), m.walletMax);
    const gemX = walletX - m.walletWidth / 2 - m.gemGap - m.gemWidth / 2;
    capsule(this, gemX, m.top, m.gemWidth, m.recordHeight);
    gem(this, gemX - m.gemWidth / 2 + m.walletIconOffset, m.top, m.gemIcon);
    const gems = label(this, gemX + m.gemWidth / 2 - m.walletPad, m.top, '', UI.font.value).setOrigin(1, 0.5);
    setNumber(gems, getGems(), m.gemWidth - m.walletIconOffset * 2);

    // Oyna → bölüm haritası; hiç bölüm bitirmemiş oyuncu doğrudan ilk bölüme (öğretici) girer.
    const play = () => {
      sfx.unlock();
      if (Object.keys(getProgress()).length === 0) this.scene.start('Game', { levelId: LEVELS[0].id });
      else this.scene.start('Planets', {});
    };
    const endless = () => {
      sfx.unlock();
      this.scene.start('Game', {});
    };
    const start = new Button(this, center, m.playY, 'Oyna', play);
    // Düzen A: büyük "Oyna", altında eşit ikon düğmeleri.
    const [endlessButton] = menuDock(this, center, [
      { text: 'Sonsuz', glyph: infinityGlyph, onPress: endless },
      { text: 'Mağaza', glyph: (s) => icon(s, 0, 0, 'count', m.dockIcon), onPress: () => this.scene.start('Shop', {}) },
      { text: 'Görevler', glyph: questsGlyph, onPress: () => this.scene.launch('Quests'), badge: rewardWaiting() },
      {
        text: 'Başarımlar', glyph: (s) => icon(s, 0, 0, 'cup', m.dockIcon),
        onPress: () => this.scene.launch('Achievements'), badge: achievementWaiting(),
      },
    ]);
    keyboardActions(this, start, endlessButton, play, endless);

    if (data.entrance && !reducedMotion()) {
      const rest = this.children.list.filter((o) => o !== title && o !== orbit && o !== pilot && o !== start);
      this.playEntrance(title, [orbit, pilot], start, rest);
    }
  }

  /** Yuvarlak araç düğmesi: basılı tutunca küçülür, bırakınca çalışır. */
  private toolButton(x: number, glyph: Phaser.GameObjects.GameObject, onPress: () => void) {
    const { size, pressScale } = UI.tool;
    const button = this.add.container(x, UI.menu.top, [capsule(this, 0, 0, size, size), glyph])
      .setSize(size, size).setInteractive({ useHandCursor: true });
    button.on('pointerdown', () => button.setScale(pressScale));
    button.on('pointerout', () => button.setScale(1));
    button.on('pointerup', () => {
      if (button.scale === 1) return;
      button.setScale(1);
      onPress();
    });
  }

  /** Logo yukarıdan düşer, robot büyüyerek belirir, düğme aşağıdan gelir, geri kalanı solarak açılır. */
  private playEntrance(title: Phaser.GameObjects.Image, art: Phaser.GameObjects.Image[], button: Button,
    rest: Phaser.GameObjects.GameObject[]) {
    const e = UI.menuEntrance;
    this.tweens.add({
      targets: title, y: { start: title.y - e.drop, to: title.y }, alpha: { start: 0, to: 1 },
      duration: e.duration, ease: 'Back.Out',
    });
    for (const img of art) {
      this.tweens.add({
        targets: img, scale: { start: 0, to: img.scale }, duration: e.duration, delay: e.stagger, ease: 'Back.Out',
      });
    }
    this.tweens.add({
      targets: button, y: { start: button.y + e.rise, to: button.y }, alpha: { start: 0, to: 1 },
      duration: e.duration, delay: e.stagger * 2, ease: 'Back.Out',
    });
    // Her nesne kendi saydamlığına döner (yapım aşamasındaki düğmeler soluk kalır).
    for (const obj of rest) {
      const target = obj as unknown as { alpha: number };
      this.tweens.add({ targets: obj, alpha: { start: 0, to: target.alpha }, duration: e.duration, delay: e.stagger * 3 });
    }
  }
}
