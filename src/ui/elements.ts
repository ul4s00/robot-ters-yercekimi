import Phaser from 'phaser';
import { COLORS, FONT, UI } from '../config';

export type Icon = typeof UI.icons[number];

export function icon(scene: Phaser.Scene, x: number, y: number, frame: Icon, size = UI.iconSize) {
  return scene.add.image(x, y, 'icons', frame).setDisplaySize(size, size);
}

export function label(scene: Phaser.Scene, x: number, y: number, value: string, size: number, color = COLORS.cream, weight = '800') {
  return scene.add.text(x, y, value, {
    fontFamily: FONT, fontStyle: weight, fontSize: `${size}px`,
    color: Phaser.Display.Color.IntegerToColor(color).rgba,
  }).setOrigin(0.5);
}

export function capsule(scene: Phaser.Scene, x: number, y: number, width: number, height: number) {
  return scene.add.graphics()
    .fillStyle(UI.ink).fillRoundedRect(x - width / 2, y - height / 2, width, height, height / 2)
    .lineStyle(UI.border, UI.rim).strokeRoundedRect(x - width / 2, y - height / 2, width, height, height / 2);
}

export function setNumber(text: Phaser.GameObjects.Text, value: number, maxWidth: number) {
  const next = String(value);
  if (text.text === next) return;
  text.setText(next).setScale(Math.min(1, maxWidth / text.width));
}

export function counter(scene: Phaser.Scene, x: number, y: number, frame: 'cup' | 'count') {
  const h = UI.hud;
  capsule(scene, x, y, h.width, h.height);
  icon(scene, x - h.iconOffset, y, frame, h.icon);
  return label(scene, x + h.numberOffset, y, '', UI.font.value);
}

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Simge + yazıdan oluşan, dokunulabilir ikincil eylem (ör. "Ana menü", "Harita"). */
export function link(scene: Phaser.Scene, x: number, y: number, frame: Icon, text: string, onClick: () => void) {
  const r = UI.result;
  const title = label(scene, r.textOffset, 0, text, UI.font.value);
  const glyph = icon(scene, r.textOffset - title.width / 2 - r.homeSize / 2 - r.linkGap, 0, frame, r.homeSize);
  // Oynat/tekrar simgeleri turuncu düğme için koyu çizilmiş; koyu zeminde açık renge boyanır.
  if (frame === 'play' || frame === 'retry') glyph.setTintFill(COLORS.cream);
  const button = scene.add.container(x, y, [glyph, title])
    .setSize(r.menuWidth, r.menuHeight).setInteractive({ useHandCursor: true });
  button.on('pointerup', onClick);
  return button;
}

/**
 * Ayarlar düğmesinin dişli simgesi. GEÇİCİ: Codex'in simgesi onaylanınca icons.svg'deki 'settings' karesiyle değişecek.
 */
export function settingsGlyph(scene: Phaser.Scene) {
  const g = UI.gear;
  const gear = scene.add.graphics().fillStyle(COLORS.cream);
  for (let i = 0; i < g.teeth; i++) {
    const a = (i / g.teeth) * Math.PI * 2;
    gear.fillCircle(Math.cos(a) * g.toothDistance, Math.sin(a) * g.toothDistance, g.tooth);
  }
  gear.fillCircle(0, 0, g.radius).fillStyle(UI.ink).fillCircle(0, 0, g.hole);
  return gear;
}
