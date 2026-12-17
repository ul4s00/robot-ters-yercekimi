import Phaser from 'phaser';
import { COLORS, FONT } from '../config';

/** Basılınca aşağı inen, turuncu yuvarlak köşeli düğme. */
export class Button extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, label: string, onClick: () => void) {
    super(scene, x, y);
    const w = 300;
    const h = 100;
    const shadow = scene.add.graphics().fillStyle(0xb86f12).fillRoundedRect(-w / 2, -h / 2 + 10, w, h, 28);
    const face = scene.add.graphics().fillStyle(COLORS.sand).fillRoundedRect(-w / 2, -h / 2, w, h, 28);
    const text = scene.add
      .text(0, 0, label, { fontFamily: FONT, fontStyle: '800', fontSize: '40px', color: '#0c2e2d' })
      .setOrigin(0.5);
    const top = scene.add.container(0, 0, [face, text]);
    this.add([shadow, top]);

    this.setSize(w, h + 10);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => {
      e.stopPropagation();
      top.y = 6;
    });
    this.on('pointerout', () => (top.y = 0));
    this.on('pointerup', () => {
      top.y = 0;
      onClick();
    });
    scene.add.existing(this);
  }
}
