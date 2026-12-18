import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, GAME_W, SCENERY, Zone, bandKey } from '../config';

/** Uzak kemer ufukta kalır. İki kaya katmanı ve yüzeyler kesintisiz kayar. */
export class Background {
  private far: { rect: Phaser.GameObjects.Rectangle; top: Phaser.GameObjects.Rectangle; base: number }[] = [];
  private dust: { dot: Phaser.GameObjects.Rectangle; base: number }[] = [];
  private arch: Phaser.GameObjects.Image;
  private ridges: Phaser.GameObjects.TileSprite;
  private ledges: Phaser.GameObjects.TileSprite;
  private bandTop: Phaser.GameObjects.TileSprite;
  private bandBottom: Phaser.GameObjects.TileSprite;

  constructor(private scene: Phaser.Scene, zone: Zone) {
    const corridor = FLOOR_Y - CEIL_Y;
    this.arch = scene.add.image(GAME_W / 2, CEIL_Y, 'kumora').setOrigin(0.5, 0);
    this.ridges = scene.add.tileSprite(0, FLOOR_Y + SCENERY.ridgeInset, GAME_W, 0, 'ridges').setOrigin(0, 1);
    this.ledges = scene.add.tileSprite(0, FLOOR_Y + SCENERY.ledgeInset, GAME_W, 0, 'ledges').setOrigin(0, 1);
    for (let i = 0; i < 8; i++) {
      const w = Phaser.Math.Between(52, 92);
      const h = corridor * Phaser.Math.FloatBetween(0.35, 0.8);
      const rect = scene.add.rectangle(0, FLOOR_Y, w, h, zone.palette.bgPillar).setOrigin(0, 1);
      const top = scene.add.rectangle(0, CEIL_Y, w * 0.6, h * 0.4, zone.palette.bgPillar).setOrigin(0, 0);
      this.far.push({ rect, top, base: i * 120 });
    }
    for (let i = 0; i < 12; i++) {
      const dot = scene.add.rectangle(0, CEIL_Y + 60 + ((i * 194) % 660), 4, 4, COLORS.cream, 0.18);
      this.dust.push({ dot, base: i * SCENERY.motes.spacing });
    }
    scene.add.image(0, CEIL_Y, 'basalt').setOrigin(0, 1);
    scene.add.image(0, FLOOR_Y, 'basalt').setOrigin(0).setFlipY(true);
    this.bandTop = scene.add.tileSprite(0, CEIL_Y, GAME_W, SCENERY.bandHeight, bandKey(zone)).setOrigin(0, 1).setFlipY(true);
    this.bandBottom = scene.add.tileSprite(0, FLOOR_Y, GAME_W, SCENERY.bandHeight, bandKey(zone)).setOrigin(0);
    this.setZone(zone);
    this.update(0);

    const host = scene.game.canvas.parentElement;
    host?.classList.add('playing', 'running');
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => host?.classList.remove('playing', 'running'));
  }

  hideRun() {
    this.scene.cameras.main.setVisible(false);
    this.scene.game.canvas.parentElement?.classList.remove('running');
  }

  /** Sonsuz modda devam edilince koşu yeniden görünür. */
  showRun() {
    this.scene.cameras.main.setVisible(true);
    this.scene.game.canvas.parentElement?.classList.add('running');
  }

  setZone(zone: Zone) {
    const sand = zone.id === 'sand';
    this.scene.cameras.main.setBackgroundColor(zone.palette.bg);
    this.arch.setVisible(sand);
    this.ridges.setVisible(sand);
    this.ledges.setVisible(sand);
    for (const p of this.far) {
      p.rect.setFillStyle(zone.palette.bgPillar).setVisible(!sand);
      p.top.setFillStyle(zone.palette.bgPillar).setVisible(!sand);
    }
    for (const d of this.dust) d.dot.setVisible(!sand);
    this.bandTop.setTexture(bandKey(zone));
    this.bandBottom.setTexture(bandKey(zone));
  }

  update(dist: number) {
    if (this.arch.visible) {
      this.arch.x = GAME_W / 2 - SCENERY.archTravel * Math.sin(dist * Math.PI * 2 / SCENERY.archPeriod);
      this.ridges.tilePositionX = dist * SCENERY.ridgeSpeed;
      this.ledges.tilePositionX = dist * SCENERY.ledgeSpeed;
    } else {
      const { pillars, motes } = SCENERY;
      for (const p of this.far) {
        p.rect.x = Phaser.Math.Wrap(p.base - dist * pillars.speed, 0, pillars.loop) - pillars.inset;
        p.top.x = p.rect.x + pillars.shift;
      }
      for (const d of this.dust) d.dot.x = Phaser.Math.Wrap(d.base - dist * motes.speed, 0, motes.loop) - motes.inset;
    }
    this.bandTop.tilePositionX = dist + SCENERY.topOffset;
    this.bandBottom.tilePositionX = dist;
  }
}
