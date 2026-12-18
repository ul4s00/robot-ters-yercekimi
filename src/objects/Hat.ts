import Phaser from 'phaser';
import { HATS, HatFit } from '../config';
import { worn } from '../systems/shop';

/**
 * Robotun giydiği şapka. Hedef robot görüntüsünü (robot, robotRun ya da pilot) her karenin sonunda izler:
 * konum, ölçek, dönüş, aynalama ve görünürlük robotla birlikte değişir. Koşu karelerinde kask hafifçe iner-kalkar.
 */
export class Hat extends Phaser.GameObjects.Image {
  constructor(scene: Phaser.Scene, private target: Phaser.GameObjects.Image, private fit: HatFit, id: string) {
    super(scene, target.x, target.y, `hat-${id}`);
    scene.add.existing(this);
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.follow, this);
    target.once(Phaser.GameObjects.Events.DESTROY, () => this.destroy());
    this.once(Phaser.GameObjects.Events.DESTROY, () => scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.follow, this));
    this.follow();
  }

  follow() {
    const t = this.target;
    // Konumlar duruş çiziminin genişliğine göre; koşu karesi aynı çizimin beşte biri ölçeğinde.
    const unit = t.width / HATS.baseWidth;
    const frame = t.texture.key === 'robotRun' ? Number(t.frame.name) : -1;
    const bob = frame >= 0 ? (HATS.runOffsets[frame] ?? 0) * (t.width / HATS.runWidth) : 0;
    let lx = (this.fit.x - HATS.baseWidth / 2) * unit;
    const ly = ((this.fit.y - HATS.baseHeight / 2) * unit + bob) * t.scaleY;
    if (t.flipX) lx = -lx;
    lx *= t.scaleX;
    const cos = Math.cos(t.rotation);
    const sin = Math.sin(t.rotation);
    this.setPosition(t.x + lx * cos - ly * sin, t.y + lx * sin + ly * cos)
      .setRotation(t.rotation + Phaser.Math.DegToRad(this.fit.angle) * (t.flipX ? -1 : 1))
      .setFlipX(t.flipX)
      .setDisplaySize(HATS.width * this.fit.scale * unit * Math.abs(t.scaleX), HATS.height * this.fit.scale * unit * Math.abs(t.scaleY))
      .setVisible(t.visible)
      .setAlpha(t.alpha)
      .setDepth(t.depth);
  }
}

/** Giyili şapka varsa hedef robotun üstüne takar. */
export function wearHat(scene: Phaser.Scene, target: Phaser.GameObjects.Image): Hat | undefined {
  const item = worn('hat');
  const fit = item && HATS.fit[item.id];
  return item && fit ? new Hat(scene, target, fit, item.id) : undefined;
}
