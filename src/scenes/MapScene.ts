import Phaser from 'phaser';
import { COLORS, GAME_H, GAME_W, UI, ZONES } from '../config';
import { LEVELS, Level, currentLevel, isUnlocked } from '../systems/levels';
import { capsule, icon, label } from '../ui/elements';
import { sfx } from '../utils/sfx';
import { LevelResult, getProgress } from '../utils/storage';
import type { GameData } from './GameScene';

/** Yıldız görselinin kenar uzunluğu (BootScene.makeStar). */
const STAR_TEXTURE = 44;

/**
 * Bölüm seçme ekranı: aşağıdan yukarı kıvrılan bir yol. Her bölge kendi renk bandında,
 * bitirilen bölümlerin altında 1–3 yıldız, robot sıradaki bölümün üstünde durur.
 * Parmakla yukarı-aşağı kaydırılır; açık bir bölüme dokununca oyun başlar.
 */
export class MapScene extends Phaser.Scene {
  private dragging = false;
  private dragged = false;
  private dragStartY = 0;
  private scrollStart = 0;

  constructor() {
    super('Map');
  }

  create() {
    const m = UI.map;
    const progress = getProgress();
    const current = currentLevel(progress);
    const height = m.header + m.top + (LEVELS.length - 1) * m.gap + m.bottom;
    const pos = (l: Level) =>
      new Phaser.Math.Vector2(GAME_W / 2 + Math.sin(l.index * m.swayFreq) * m.sway, height - m.bottom - l.index * m.gap);

    this.drawZones(height, pos);
    this.drawPath(pos, current);
    // Yolun dibinde çakılmış gemi: hikâyenin başladığı yer.
    this.add.image(GAME_W / 2, height - m.bottom / 2 + m.node, 'ship').setScale(m.ship * 2).setAngle(12);
    for (const level of LEVELS) this.drawNode(level, pos(level), progress, level === current);
    this.drawHeader(progress);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, GAME_W, height);
    cam.setScroll(0, pos(current).y - GAME_H * m.focus);

    this.dragging = false;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      this.dragging = true;
      this.dragged = false;
      this.dragStartY = p.y;
      this.scrollStart = cam.scrollY;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.dragging) return;
      const dy = p.y - this.dragStartY;
      if (Math.abs(dy) > m.dragThreshold) this.dragged = true;
      if (this.dragged) cam.setScroll(0, this.scrollStart - dy);
    });
    this.input.on('pointerup', () => (this.dragging = false));
    this.input.on('wheel', (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      cam.setScroll(0, cam.scrollY + dy);
    });
    this.input.keyboard?.on('keydown-ESC', () => this.scene.start('Menu'));
    this.input.keyboard?.on('keydown-ENTER', () => this.play(current));
    this.input.keyboard?.on('keydown-SPACE', () => this.play(current));
  }

  private play(level: Level) {
    sfx.unlock();
    const game: GameData = { levelId: level.id };
    this.scene.start('Game', game);
  }

  /** Her bölge için yarı saydam renk bandı ve adı. */
  private drawZones(height: number, pos: (l: Level) => Phaser.Math.Vector2) {
    const m = UI.map;
    ZONES.forEach((zone, zi) => {
      const levels = LEVELS.filter((l) => l.zoneIndex === zi);
      const first = pos(levels[0]);
      const last = pos(levels[levels.length - 1]);
      const bottom = zi === 0 ? height : first.y + m.gap / 2;
      const top = zi === ZONES.length - 1 ? 0 : last.y - m.gap / 2;
      this.add.rectangle(0, top, GAME_W, bottom - top, zone.palette.bg, m.bandAlpha).setOrigin(0);
      this.add.rectangle(0, top, GAME_W, UI.border * 2, zone.palette.surface).setOrigin(0);

      // Ad, bölgeye girilen yere (bandın altı) ve ilk düğümün karşı tarafına yazılır.
      const text = label(this, 0, 0, zone.name, UI.font.small, zone.palette.surface);
      const w = text.width + m.zonePadX * 2;
      const x = first.x > GAME_W / 2 ? UI.menu.inset + w / 2 : GAME_W - UI.menu.inset - w / 2;
      const y = (zi === 0 ? first.y + m.gap / 2 : bottom) - m.zoneLabelHeight;
      this.add.container(x, y, [capsule(this, 0, 0, w, m.zoneLabelHeight), text]);
    });
  }

  /** Düğümleri birleştiren kıvrımlı yol; sıradaki bölüme kadar olan kısım turkuaz. */
  private drawPath(pos: (l: Level) => Phaser.Math.Vector2, current: Level) {
    const m = UI.map;
    const steps = 12;
    const spline = new Phaser.Curves.Spline(LEVELS.map(pos));
    const points = spline.getPoints((LEVELS.length - 1) * steps);
    const g = this.add.graphics();
    g.lineStyle(m.path, UI.ink).strokePoints(points);
    g.lineStyle(m.pathInner, UI.rim).strokePoints(points);
    if (current.index > 0) g.lineStyle(m.pathInner, COLORS.cyan).strokePoints(points.slice(0, current.index * steps + 1));
  }

  private drawNode(level: Level, p: Phaser.Math.Vector2, progress: Record<string, LevelResult>, isCurrent: boolean) {
    const m = UI.map;
    const zone = ZONES[level.zoneIndex];
    const unlocked = isUnlocked(level, progress);
    const result = progress[level.id];
    const r = level.escape ? m.escapeNode : m.node;

    const g = this.add.graphics();
    g.fillStyle(result ? zone.palette.surface : UI.ink, unlocked ? 1 : 0.75).fillCircle(0, 0, r);
    g.lineStyle(UI.border * 2, isCurrent ? COLORS.cyan : UI.rim).strokeCircle(0, 0, r);
    const numberColor = result ? zone.palette.bg : unlocked ? COLORS.cream : UI.rim;
    const parts: Phaser.GameObjects.GameObject[] = [g, label(this, 0, 0, String(level.number), UI.font.value, numberColor)];

    if (result) {
      for (let i = 0; i < 3; i++) {
        const star = this.add.image((i - 1) * m.starsGap, m.starsY, 'star').setScale(m.stars / STAR_TEXTURE);
        if (i >= result.stars) star.setTint(UI.rim).setAlpha(0.5);
        parts.push(star);
      }
    }
    const node = this.add.container(p.x, p.y, parts).setSize(r * 2, r * 2).setInteractive({ useHandCursor: true });

    // Kaçış bölümü: yanında takılacak gemi parçasını temsil eden küçük gemi.
    if (level.escape) {
      const side = p.x > GAME_W / 2 ? -1 : 1;
      this.add.image(p.x + side * (r + m.shipX), p.y, 'ship').setScale(m.ship).setFlipX(side < 0);
    }

    if (isCurrent) {
      const ring = this.add.graphics({ x: p.x, y: p.y }).lineStyle(UI.border * 2, COLORS.cyan).strokeCircle(0, 0, r);
      this.tweens.add({ targets: ring, scale: 1.35, alpha: 0, duration: 900, repeat: -1 });
      const pilot = this.add.image(p.x, p.y - m.pilotY, 'pilot').setScale(m.pilotScale);
      this.tweens.add({ targets: pilot, y: pilot.y - 10, duration: 600, ease: 'Sine.InOut', yoyo: true, repeat: -1 });
    }

    node.on('pointerup', () => {
      if (this.dragged) return;
      if (!unlocked) {
        sfx.land();
        this.tweens.add({ targets: node, x: p.x + 8, duration: 50, yoyo: true, repeat: 2 });
        return;
      }
      this.play(level);
    });
  }

  /** Ekranın üstüne sabit başlık: geri, başlık, toplam yıldız. */
  private drawHeader(progress: Record<string, LevelResult>) {
    const m = UI.map;
    const mm = UI.menu;
    const depth = 50;
    const fixed = <T extends Phaser.GameObjects.GameObject & Phaser.GameObjects.Components.ScrollFactor &
      Phaser.GameObjects.Components.Depth>(o: T) => o.setScrollFactor(0).setDepth(depth);

    // Arka plan dokunuşları da tutar: başlığın altındaki düğümlere basılmasın.
    fixed(this.add.rectangle(0, 0, GAME_W, m.header, UI.ink, 0.92).setOrigin(0).setInteractive());
    fixed(this.add.rectangle(0, m.header, GAME_W, UI.border, UI.rim).setOrigin(0, 1));
    fixed(label(this, GAME_W / 2 - UI.tool.size / 4, m.headerY, 'Bölümler', m.title));

    const { size, icon: iconSize } = UI.tool;
    const back = fixed(this.add.container(mm.inset + size / 2, m.headerY, [
      capsule(this, 0, 0, size, size), icon(this, 0, 0, 'home', iconSize),
    ]).setSize(size, size).setInteractive({ useHandCursor: true }));
    back.on('pointerup', () => this.scene.start('Menu'));

    const earned = Object.values(progress).reduce((sum, r) => sum + r.stars, 0);
    const x = GAME_W - mm.inset - m.total / 2;
    fixed(capsule(this, x, m.headerY, m.total, UI.hud.height));
    fixed(icon(this, x - UI.hud.iconOffset, m.headerY, 'count', UI.hud.icon));
    fixed(label(this, x + UI.hud.numberOffset, m.headerY, `${earned}/${LEVELS.length * 3}`, UI.font.value));
  }
}
