import Phaser from 'phaser';
import { CEIL_Y, COLORS, GAME_H, FLOOR_Y } from '../config';

/**
 * Oyundaki tüm görselleri kodla üretir (henüz resim dosyası yok).
 * Gerçek çizimlere geçerken: dosyaları public/assets altına koy, burada
 * this.load.image('robot', 'assets/robot.png') ile yükle ve aynı anahtarları kullan.
 */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  create() {
    this.makeRobot();
    this.makeStar();
    this.makeBands();
    this.makeDots();
    this.scene.start('Menu');
  }

  /** 72x96 robot. Gövde merkezi (36,60) → orijin (0.5, 0.625). */
  private makeRobot() {
    const g = this.make.graphics({}, false);
    // anten
    g.lineStyle(5, COLORS.cream);
    g.lineBetween(40, 32, 46, 14);
    g.fillStyle(COLORS.red);
    g.fillCircle(46, 11, 7);
    // gövde
    g.fillStyle(COLORS.cream);
    g.fillRoundedRect(6, 30, 60, 60, 18);
    // vizör
    g.fillStyle(COLORS.bg);
    g.fillRoundedRect(16, 44, 44, 24, 12);
    // gözler
    g.fillStyle(COLORS.cyan);
    g.fillRoundedRect(32, 50, 10, 12, 4);
    g.fillRoundedRect(50, 50, 10, 12, 4);
    // ayaklar
    g.fillStyle(COLORS.creamDark);
    g.fillRoundedRect(12, 78, 16, 12, 4);
    g.fillRoundedRect(44, 78, 16, 12, 4);
    g.generateTexture('robot', 72, 96);
    g.destroy();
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

  /** Tavan ve zemin için yatay tekrarlanan şeritler (80 px genişlik). */
  private makeBands() {
    const top = this.make.graphics({}, false);
    top.fillStyle(COLORS.sand).fillRect(0, 0, 80, CEIL_Y);
    top.fillStyle(COLORS.sandDark).fillRect(0, CEIL_Y - 32, 44, 20);
    top.fillStyle(COLORS.sandLight).fillRect(0, CEIL_Y - 8, 80, 8);
    top.generateTexture('bandTop', 80, CEIL_Y);
    top.destroy();

    const h = GAME_H - FLOOR_Y;
    const bot = this.make.graphics({}, false);
    bot.fillStyle(COLORS.sand).fillRect(0, 0, 80, h);
    bot.fillStyle(COLORS.sandDark).fillRect(0, 12, 44, 20);
    bot.fillStyle(COLORS.sandLight).fillRect(0, 0, 80, 8);
    bot.generateTexture('bandBottom', 80, h);
    bot.destroy();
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
