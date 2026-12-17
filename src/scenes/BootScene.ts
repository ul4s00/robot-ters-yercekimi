import Phaser from 'phaser';
import { CEIL_Y, COLORS, GAME_H, FLOOR_Y, PLAYER, UI, ZONES, bandKey } from '../config';
import { reducedMotion } from '../ui/elements';
import { getIntroSeen } from '../utils/storage';
import type { MenuData } from './MenuScene';

/** Menü çizimlerini yükler ve oyun içindeki görselleri üretir. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // Aynı çizimi koridorda ayaklar y=90, dönüş merkezi (40, 60) olacak şekilde yükle.
    this.load.svg('robot', 'ui/pilot.svg', PLAYER.spriteSize);
    this.load.svg('robotRun', 'ui/run.svg');
    for (const key of UI.artwork) this.load.svg(key, `ui/${key}.svg`);
  }

  create() {
    const icons = this.textures.get('icons');
    const size = UI.iconSize;
    UI.icons.forEach((name, i) => icons.add(name, 0, i * size, 0, size, size));
    const run = this.textures.get('robotRun');
    const { width, height } = PLAYER.spriteSize;
    for (let i = 0; i < PLAYER.run.frames; i++) run.add(i, 0, i * width, 0, width, height);
    this.makeStar();
    this.makeBands();
    this.makeDots();
    // Gemi çakılma girişi ilk açılışta bir kez oynar; sonra menü kısa girişle açılır.
    const menu: MenuData = { entrance: true };
    if (getIntroSeen() || reducedMotion()) this.scene.start('Menu', menu);
    else this.scene.start('Intro');
  }

  private makeStar() {
    const g = this.make.graphics({}, false);
    const pts: Phaser.Math.Vector2[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 9 : 20;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      pts.push(new Phaser.Math.Vector2(22 + Math.cos(a) * r, 22 + Math.sin(a) * r));
    }
    g.fillStyle(COLORS.star);
    g.fillPoints(pts, true);
    g.generateTexture('star', 44, 44);
    g.destroy();
  }

  /** Her bölge için tavan ve zemin şeridi: yatay tekrarlanır (80 px genişlik). */
  private makeBands() {
    for (const zone of ZONES) {
      const p = zone.palette;
      const top = this.make.graphics({}, false);
      top.fillStyle(p.surface).fillRect(0, 0, 80, CEIL_Y);
      top.fillStyle(p.surfaceDark).fillRect(0, CEIL_Y - 32, 44, 20);
      top.fillStyle(p.surfaceLight).fillRect(0, CEIL_Y - 8, 80, 8);
      top.generateTexture(bandKey(zone, 'top'), 80, CEIL_Y);
      top.destroy();

      const h = GAME_H - FLOOR_Y;
      const bot = this.make.graphics({}, false);
      bot.fillStyle(p.surface).fillRect(0, 0, 80, h);
      bot.fillStyle(p.surfaceDark).fillRect(0, 12, 44, 20);
      bot.fillStyle(p.surfaceLight).fillRect(0, 0, 80, 8);
      bot.generateTexture(bandKey(zone, 'bottom'), 80, h);
      bot.destroy();
    }
  }

  /** Parçacıklar için küçük kareler. */
  private makeDots() {
    const colors: Record<string, number> = {
      dotCream: COLORS.cream,
      dotSand: COLORS.sand,
      dotRed: COLORS.red,
      dotStar: COLORS.star,
    };
    for (const [key, color] of Object.entries(colors)) {
      const g = this.make.graphics({}, false);
      g.fillStyle(color).fillRect(0, 0, 8, 8);
      g.generateTexture(key, 8, 8);
      g.destroy();
    }
  }
}
