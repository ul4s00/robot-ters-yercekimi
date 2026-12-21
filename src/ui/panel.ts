import Phaser from 'phaser';
import { COLORS, UI } from '../config';
import { icon, label, overlayDim } from './elements';

export interface PanelOptions {
  title: string;
  subtitle: string;
  /** Başlığın sağındaki resim */
  art: 'robot' | 'cup';
  onDone: () => void;
}

/**
 * Görevler ve Başarımlar için ortak panel (Codex tasarımı): karartma, gölgeli kenarlıklı panel, mağara başlık şeridi,
 * başlık + alt başlık, sağda robot ya da kupa, başlık altında ve altta ayırıcı çizgi, en altta "Tamam".
 */
export function panelFrame(scene: Phaser.Scene, options: PanelOptions) {
  const p = UI.panel;
  overlayDim(scene, p.dim);
  scene.add.graphics()
    .fillStyle(p.shadow).fillRoundedRect(p.shadowX, p.shadowY, p.shadowWidth, p.shadowHeight, p.shadowRadius)
    .fillStyle(p.fill).fillRoundedRect(p.x, p.y, p.width, p.height, p.radius)
    .lineStyle(p.line, p.stroke).strokeRoundedRect(p.x, p.y, p.width, p.height, p.radius);
  scene.add.image(p.headX, p.headY, 'panelHead').setOrigin(0).setDisplaySize(p.headWidth, p.headHeight);
  label(scene, p.titleX, p.titleY, options.title, p.titleSize).setOrigin(0, 0.5);
  label(scene, p.subtitleX, p.subtitleY, options.subtitle, p.subtitleSize, p.subtitleColor, '700').setOrigin(0, 0.5);
  if (options.art === 'robot') scene.add.image(p.robotX, p.robotY, 'pilot').setScale(p.robotScale);
  else icon(scene, p.cupX, p.cupY, 'cup', p.cupSize);
  scene.add.graphics().fillStyle(p.rule)
    .fillRoundedRect(p.ruleX, p.ruleY, p.ruleWidth, p.ruleHeight, p.ruleHeight / 2)
    .fillRect(p.bottomRuleX, p.bottomRuleY, p.bottomRuleWidth, p.ruleHeight / 2);
  doneButton(scene, options.onDone);
}

/** Bölüm başlığı ("Günlük seri"); verilirse sağında küçük not ("1 / 7 gün"). */
export function panelSection(scene: Phaser.Scene, y: number, title: string, note?: string) {
  const p = UI.panel;
  label(scene, p.sectionX, y, title, p.sectionSize).setOrigin(0, 0.5);
  if (note) label(scene, p.sectionRight, y, note, p.sectionNoteSize, p.muted, '700').setOrigin(1, 0.5);
}

/** Yükselip sönen "+N" yazısı; bitince verilen iş yapılır (genelde sahneyi yenilemek). */
export function rewardPop(scene: Phaser.Scene, x: number, y: number, text: string, color: number, then: () => void) {
  const p = UI.panel;
  const pop = label(scene, x, y, text, UI.font.heading, color).setDepth(1);
  scene.tweens.add({
    targets: pop, y: y - p.popRise, alpha: { start: 1, to: 0 }, duration: p.popHold, onComplete: then,
  });
}

/** Simgesiz sarı "Tamam" düğmesi (tasarımdaki boyutta). */
function doneButton(scene: Phaser.Scene, onDone: () => void) {
  const p = UI.panel;
  const shadow = scene.add.graphics().fillStyle(UI.ink)
    .fillRoundedRect(-p.doneWidth / 2, -p.doneHeight / 2 + p.doneShadow, p.doneWidth, p.doneHeight, p.doneHeight / 2);
  const face = scene.add.image(0, 0, 'action').setDisplaySize(p.doneWidth, p.doneHeight);
  const text = label(scene, 0, 0, 'Tamam', p.doneSize, UI.ink);
  const top = scene.add.container(0, 0, [face, text]);
  const button = scene.add.container(UI.panel.x + UI.panel.width / 2, p.doneY, [shadow, top])
    .setSize(p.doneWidth, p.doneHeight).setInteractive({ useHandCursor: true });
  button.on('pointerdown', () => (top.y = p.donePress));
  button.on('pointerout', () => (top.y = 0));
  button.on('pointerup', () => {
    if (!top.y) return;
    top.y = 0;
    onDone();
  });
  return button;
}

/** Sarı ödül hapı: "Al · 10" ya da "Al · 2 💎"; yazının yanına isteğe bağlı simge. */
export function claimPill(scene: Phaser.Scene, x: number, y: number, width: number, height: number, text: string,
  size: number, glyph?: (scene: Phaser.Scene, x: number, y: number) => Phaser.GameObjects.Image, color = COLORS.star) {
  const face = scene.add.graphics().fillStyle(color).fillRoundedRect(-width / 2, -height / 2, width, height, height / 2);
  const words = label(scene, 0, 0, text, size, UI.ink);
  const parts: Phaser.GameObjects.GameObject[] = [face, words];
  if (glyph) {
    const image = glyph(scene, 0, 0);
    const total = words.width + UI.quests.pillGap + image.displayWidth;
    words.x = -total / 2 + words.width / 2;
    image.x = total / 2 - image.displayWidth / 2;
    parts.push(image);
  }
  return scene.add.container(x, y, parts).setSize(width, height).setInteractive({ useHandCursor: true });
}
