import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, GAME_H, GAME_W, Zone, bandKey } from '../config';

/** Paralaks mağara sütunları, toz zerreleri ve kayan tavan/zemin şeritleri. Renkler bölgeden gelir. */
export class Background {
  private far: { rect: Phaser.GameObjects.Rectangle; top: Phaser.GameObjects.Rectangle; base: number }[] = [];
  private dust: { dot: Phaser.GameObjects.Rectangle; base: number }[] = [];
  private bandTop: Phaser.GameObjects.TileSprite;
  private bandBottom: Phaser.GameObjects.TileSprite;
  private camera: Phaser.Cameras.Scene2D.Camera;

  private static readonly FAR_LOOP = 960;
  private static readonly DUST_LOOP = 480;

  constructor(scene: Phaser.Scene, zone: Zone) {
    this.camera = scene.cameras.main;
    this.camera.setBackgroundColor(zone.palette.bg);
    const corridor = FLOOR_Y - CEIL_Y;
    for (let i = 0; i < 8; i++) {
      const w = Phaser.Math.Between(52, 92);
      const h = corridor * Phaser.Math.FloatBetween(0.35, 0.8);
      const rect = scene.add.rectangle(0, FLOOR_Y, w, h, zone.palette.bgPillar).setOrigin(0, 1);
      const top = scene.add.rectangle(0, CEIL_Y, w * 0.6, h * 0.4, zone.palette.bgPillar).setOrigin(0, 0);
      this.far.push({ rect, top, base: i * 120 });
    }
    for (let i = 0; i < 12; i++) {
      const dot = scene.add.rectangle(0, CEIL_Y + 60 + ((i * 194) % 660), 4, 4, COLORS.cream, 0.18);
      this.dust.push({ dot, base: i * 106 });
    }
    this.bandTop = scene.add.tileSprite(0, 0, GAME_W, CEIL_Y, bandKey(zone, 'top')).setOrigin(0);
    this.bandBottom = scene.add.tileSprite(0, FLOOR_Y, GAME_W, GAME_H - FLOOR_Y, bandKey(zone, 'bottom')).setOrigin(0);
    this.update(0);
  }

  /** Sonsuz modda bölge değişince renkleri ve şeritleri değiştirir. */
  setZone(zone: Zone) {
    this.camera.setBackgroundColor(zone.palette.bg);
    for (const p of this.far) {
      p.rect.setFillStyle(zone.palette.bgPillar);
      p.top.setFillStyle(zone.palette.bgPillar);
    }
    this.bandTop.setTexture(bandKey(zone, 'top'));
    this.bandBottom.setTexture(bandKey(zone, 'bottom'));
  }

  /** dist: toplam kat edilen mesafe (px). */
  update(dist: number) {
    const wrap = (v: number, m: number) => ((v % m) + m) % m;
    const farOff = dist * 0.25;
    for (const p of this.far) {
      const x = wrap(p.base - farOff, Background.FAR_LOOP) - 80;
      p.rect.x = x;
      p.top.x = x + 24;
    }
    const dustOff = dist * 0.5;
    for (const d of this.dust) d.dot.x = wrap(d.base * 1.6 - dustOff * 1.6, Background.DUST_LOOP * 1.6) - 40;
    this.bandTop.tilePositionX = dist;
    this.bandBottom.tilePositionX = dist;
  }
}
