import Phaser from 'phaser';
import { COLORS, UI } from '../config';
import { capsule, label } from './elements';

/** Menüdeki ikon düğmesi: simge, altında yazı; hazır değilse soluk ve "Yakında" der. */
export interface DockItem {
  text: string;
  glyph: (scene: Phaser.Scene) => Phaser.GameObjects.GameObject;
  onPress?: () => void;
  /** Sağ üstte sarı nokta: alınmayı bekleyen ödül */
  badge?: boolean;
}

/** "Oyna"nın altında eşit aralıklı yuvarlak ikon düğmeleri (menü düzeni A). Düğme kapsayıcılarını döndürür. */
export function menuDock(scene: Phaser.Scene, x: number, items: DockItem[]): Phaser.GameObjects.Container[] {
  const m = UI.menu;
  const first = x - ((items.length - 1) * m.dockSpacing) / 2;
  return items.map((item, i) => {
    const bx = first + i * m.dockSpacing;
    const ring = capsule(scene, 0, 0, m.dockSize, m.dockSize);
    const caption = label(scene, 0, m.dockSize / 2 + m.dockLabelGap, item.text, m.dockLabelSize);
    const button = scene.add.container(bx, m.dockY, [ring, item.glyph(scene), caption])
      .setSize(m.dockSize, m.dockSize).setInteractive({ useHandCursor: true });
    if (!item.onPress) button.setAlpha(m.dockSoonAlpha);
    if (item.badge) {
      const offset = m.dockSize / 2 - m.badge;
      button.add(scene.add.graphics().fillStyle(COLORS.star).lineStyle(UI.border, UI.ink)
        .fillCircle(offset, -offset, m.badge).strokeCircle(offset, -offset, m.badge));
    }
    button.on('pointerdown', () => button.setScale(UI.tool.pressScale));
    button.on('pointerout', () => button.setScale(1));
    button.on('pointerup', () => {
      if (button.scale === 1) return;
      button.setScale(1);
      if (item.onPress) item.onPress();
      else soon(scene, bx, m.dockY - m.dockSize / 2);
    });
    return button;
  });
}

/** Hazır olmayan düğmenin üstünde kısa "Yakında" yazısı. */
function soon(scene: Phaser.Scene, x: number, y: number) {
  const m = UI.menu;
  const text = label(scene, x, y, 'Yakında', m.dockLabelSize, COLORS.cyan);
  scene.tweens.add({
    targets: text, y: y - m.soonRise, alpha: { start: 1, to: 0 }, duration: m.soonHold,
    onComplete: () => text.destroy(),
  });
}
