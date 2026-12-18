import Phaser from 'phaser';
import { COLORS, GAME_H, GAME_W, UI } from '../config';
import { Button } from '../ui/Button';
import { Icon, capsule, icon, label } from '../ui/elements';
import { sfx } from '../utils/sfx';

/** Settings sahnesine scene.launch('Settings', data) ile verilen bilgiler. */
export interface SettingsData {
  /** Kapanınca yeniden başlatılacak sahne (ör. Menu: düğmeler güncellensin); verilmezse yalnızca kapanır. */
  from?: string;
}

interface Toggle {
  title: string;
  on: () => boolean;
  flip: () => void;
  icons: [Icon, Icon];
}

const TOGGLES: Toggle[] = [
  { title: 'Ses efektleri', on: () => !sfx.muted, flip: () => sfx.toggle(), icons: ['sound', 'mute'] },
  { title: 'Titreşim', on: () => sfx.vibration, flip: () => sfx.toggleVibration(), icons: ['vibrate', 'still'] },
];

/** Menünün (ya da başka bir sahnenin) üstünde açılan ayarlar: her satır dokununca açılıp kapanır. */
export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }

  create(data: SettingsData) {
    const s = UI.settings;
    const center = GAME_W / 2;
    this.add.rectangle(0, 0, GAME_W, GAME_H, UI.ink, s.dim).setOrigin(0).setInteractive();
    label(this, center, s.titleY, 'Ayarlar', UI.font.heading);
    TOGGLES.forEach((toggle, i) => this.row(toggle, s.listY + i * s.rowGap));
    new Button(this, center, s.doneY, 'Tamam', () => {
      if (data.from) this.scene.stop(data.from).start(data.from, {});
      else this.scene.stop();
    });
  }

  /** Solda simge ve ad, sağda Açık/Kapalı. Satırın tamamı dokunulabilir. */
  private row(toggle: Toggle, y: number) {
    const s = UI.settings;
    const left = (GAME_W - s.rowWidth) / 2;
    capsule(this, GAME_W / 2, y, s.rowWidth, s.rowHeight);
    const glyph = icon(this, left + s.iconX, y, toggle.icons[0], s.icon);
    label(this, left + s.labelX, y, toggle.title, UI.font.value).setOrigin(0, 0.5);
    const state = label(this, left + s.rowWidth - s.pad, y, '', UI.font.small).setOrigin(1, 0.5);
    const show = () => {
      const on = toggle.on();
      glyph.setFrame(toggle.icons[on ? 0 : 1]);
      state.setText(on ? 'Açık' : 'Kapalı').setColor(Phaser.Display.Color.IntegerToColor(on ? COLORS.cyan : COLORS.creamDark).rgba);
    };
    show();
    this.add.zone(GAME_W / 2, y, s.rowWidth, s.rowHeight).setInteractive({ useHandCursor: true })
      .on('pointerup', () => {
        toggle.flip();
        sfx.pop();
        show();
      });
  }
}
