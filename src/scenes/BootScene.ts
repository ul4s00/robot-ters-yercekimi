import Phaser from 'phaser';
import { CEIL_Y, COLORS, GAME_H, FLOOR_Y, MAP, PLAYER, POWER, PowerKind, UI, ZONES, bandKey } from '../config';
import { reducedMotion } from '../ui/elements';
import { DEV_MODE } from '../systems/dev';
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
    const a = MAP.atlas;
    const islands = this.textures.get('islands');
    MAP.worlds.forEach((_, row) => {
      this.textures.get('worlds').add(row, 0, row * a.worlds, 0, a.worlds, a.worlds);
      this.textures.get('horizons').add(row, 0, row * a.skyW, 0, a.skyW, a.skyH);
      for (let col = 0; col <= MAP.islands.length; col++) {
        islands.add(`${row}-${col}`, 0, col * a.islandW, row * a.islandH, a.islandW, a.islandH);
      }
    });
    ['back', 'lock', 'star', 'arrows'].forEach((name, i) =>
      this.textures.get('mapIcons').add(name, 0, i * a.glyph, 0, a.glyph, a.glyph));
    this.makeStar();
    this.makeBands();
    this.makeDots();
    this.makePowers();
    // Geliştirici modu: ?dev&level=... ya da ?dev&endless menüyü atlar.
    if (DEV_MODE?.levelId || DEV_MODE?.endless) {
      this.scene.start('Game', { levelId: DEV_MODE.levelId });
      return;
    }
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
  /** Güçlendirmeler: mavi kabarcık içinde krem simge (64x64). Anahtar: power-<tür>. */
  private makePowers() {
    const size = 64;
    const c = size / 2;
    const draw: Record<PowerKind, (g: Phaser.GameObjects.Graphics) => void> = {
      // Kalkan
      shield: (g) => {
        g.fillPoints([
          new Phaser.Math.Vector2(c, 14), new Phaser.Math.Vector2(c + 15, 20), new Phaser.Math.Vector2(c + 13, 36),
          new Phaser.Math.Vector2(c, 48), new Phaser.Math.Vector2(c - 13, 36), new Phaser.Math.Vector2(c - 15, 20),
        ], true);
      },
      // Mıknatıs (U)
      magnet: (g) => {
        g.lineStyle(9, COLORS.cream).beginPath().arc(c, c - 2, 12, Math.PI, 0, true).strokePath();
        g.fillRect(c - 16.5, c - 18, 9, 16).fillRect(c + 7.5, c - 18, 9, 16);
        g.fillStyle(COLORS.powerDark).fillRect(c - 16.5, c - 18, 9, 5).fillRect(c + 7.5, c - 18, 9, 5);
      },
      // Saat
      slow: (g) => {
        g.lineStyle(5, COLORS.cream).strokeCircle(c, c, 15);
        g.lineBetween(c, c, c, c - 10).lineBetween(c, c, c + 8, c + 4);
      },
    };
    for (const kind of POWER.kinds) {
      const g = this.make.graphics({}, false);
      g.fillStyle(COLORS.power).fillCircle(c, c, c - 3);
      g.lineStyle(4, UI.ink).strokeCircle(c, c, c - 3);
      g.fillStyle(0xffffff, 0.35).fillCircle(c - 10, c - 12, 6);
      g.fillStyle(COLORS.cream);
      draw[kind](g);
      g.generateTexture(`power-${kind}`, size, size);
      g.destroy();
    }
  }

  private makeDots() {
    const colors: Record<string, number> = {
      dotCream: COLORS.cream,
      dotSand: COLORS.sand,
      dotRed: COLORS.red,
      dotStar: COLORS.star,
      dotCyan: COLORS.cyan,
    };
    for (const [key, color] of Object.entries(colors)) {
      const g = this.make.graphics({}, false);
      g.fillStyle(color).fillRect(0, 0, 8, 8);
      g.generateTexture(key, 8, 8);
      g.destroy();
    }
  }
}
