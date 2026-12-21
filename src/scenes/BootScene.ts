import Phaser from 'phaser';
import { makeGemTexture } from '../ui/gem';
import { COLORS, SCENERY, MAP, POWER, PowerKind, SHOP, UI, ZONES, bandKey } from '../config';
import { paintRobot, preloadOutfits } from '../systems/outfit';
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
    // Açılış ekranındaki çubuk yükleme ilerlemesini gösterir.
    const splash = document.getElementById('splash');
    this.load.on(Phaser.Loader.Events.PROGRESS, (value: number) => splash?.style.setProperty('--load', String(value)));
    // Robot dokuları giyilen renkle create() içinde üretilir.
    preloadOutfits(this);
    for (const key of SCENERY.artwork) this.load.svg(key, `ui/run/${key}.svg`);
    for (const key of UI.artwork) this.load.svg(key, `ui/${key}.svg`);
    this.load.svg('panelHead', 'ui/panel/head.svg', UI.panel.headPx);
    const q = UI.quests;
    for (const key of q.dayArt) this.load.svg(`streak-${key}`, `ui/streak/${key}.svg`, { width: q.dayArtPx, height: q.dayArtPx });
  }

  create() {
    makeGemTexture(this);
    // Robot (giyilen renkle) ve mağaza kartlarındaki renk örnekleri hazır olunca devam edilir.
    const samples = SHOP.items.filter((i) => i.slot === 'color').map((i) => ({ key: `robot-${i.id}`, colorId: i.id }));
    paintRobot(this, () => this.ready(), samples);
  }

  private ready() {
    const icons = this.textures.get('icons');
    const size = UI.iconSize;
    UI.icons.forEach((name, i) => icons.add(name, 0, i * size, 0, size, size));
    const pillars = this.textures.get('rubyPillars');
    const { frameW, frameH } = SCENERY.rubyPillar;
    ZONES.forEach((zone, i) => pillars.add(zone.id, 0, i * frameW, 0, frameW, frameH));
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
    hideSplash();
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

  /** Kumora'nın çizilmiş kumtaşı dışında şeritler bölge paletinden üretilir. */
  private makeBands() {
    const { bandWidth: w, bandHeight: h } = SCENERY;
    for (const zone of ZONES) {
      if (zone.id === 'sand') continue;
      const p = zone.palette;
      const g = this.make.graphics({}, false);
      g.fillStyle(p.surfaceDark).fillRect(0, 0, w, h * 0.68);
      g.fillTriangle(0, h * 0.67, w * 0.6, h * 0.86, w, h * 0.67);
      g.fillStyle(p.surface).fillRect(0, 0, w, h * 0.42);
      g.fillTriangle(0, h * 0.41, w * 0.3, h * 0.6, w, h * 0.41);
      g.fillStyle(p.surfaceLight).fillRect(0, 0, w, h * 0.15);
      g.generateTexture(bandKey(zone), w, h);
      g.destroy();
    }
  }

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

/** Açılış ekranını yavaşça gizler ve kaldırır. */
function hideSplash() {
  const splash = document.getElementById('splash');
  if (!splash) return;
  splash.classList.add('done');
  splash.addEventListener('transitionend', () => splash.remove(), { once: true });
}
