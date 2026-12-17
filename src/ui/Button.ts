import Phaser from 'phaser';
import { COLORS, UI } from '../config';
import { icon, label } from './elements';

export class Button extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, title: string, onClick: () => void, frame: 'play' | 'retry' = 'play') {
    super(scene, x, y);
    const b = UI.button;
    const shadow = scene.add.graphics().fillStyle(UI.ink)
      .fillRoundedRect(-b.width / 2, -b.height / 2 + b.shadow, b.width, b.height, b.radius);
    const face = scene.add.image(0, 0, 'action');
    const text = label(scene, b.labelOffset, 0, title, UI.font.action, UI.ink);
    const glyph = icon(scene, -text.width / 2 - b.gap / 2, 0, frame);
    const top = scene.add.container(0, 0, [face, text, glyph]);
    this.add([shadow, top]);
    this.setSize(b.width, b.height);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      top.y = b.press;
    });
    this.on('pointerout', () => (top.y = 0));
    this.on('pointerup', () => {
      if (!top.y) return;
      top.y = 0;
      onClick();
    });
    scene.add.existing(this);
  }
}

/** İki eylemli sahnelerde Tab odağı değiştirir, Enter odaktaki düğmeyi seçer. */
export function keyboardActions(scene: Phaser.Scene, primary: Button, secondary: Phaser.GameObjects.Container,
  confirm: () => void, alternate: () => void) {
  const focus = scene.add.graphics();
  const keyboard = scene.input.keyboard;
  let selected: Phaser.GameObjects.Container | undefined;
  keyboard?.on('keydown-TAB', (event: KeyboardEvent) => {
    event.preventDefault();
    selected = selected === primary || (!selected && event.shiftKey) ? secondary : primary;
    const { x, y, width, height } = selected;
    const pad = UI.button.shadow;
    focus.clear().lineStyle(UI.border, COLORS.cyan)
      .strokeRoundedRect(x - width / 2 - pad, y - height / 2 - pad, width + pad * 2, height + pad * 2, UI.button.radius);
  });
  keyboard?.on('keydown-ENTER', () => selected === secondary ? alternate() : confirm());
  keyboard?.on('keydown-SPACE', () => selected === secondary ? alternate() : confirm());
}
