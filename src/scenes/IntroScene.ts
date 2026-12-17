import Phaser from 'phaser';
import { COLORS, GAME_W, UI } from '../config';
import { capsule, label } from '../ui/elements';
import { sfx } from '../utils/sfx';
import { setIntroSeen } from '../utils/storage';
import type { MenuData } from './MenuScene';

/**
 * İlk açılışta oynayan kısa hikâye girişi: robotun gemisi mağaraya çakılır,
 * yıldız parçaları etrafa saçılır, robot gemiden fırlar. Dokununca geçilir.
 */
export class IntroScene extends Phaser.Scene {
  private done = false;

  constructor() {
    super('Intro');
  }

  create() {
    this.done = false;
    const c = UI.intro;

    const ship = this.add.image(c.startX, c.startY, 'ship').setScale(c.shipScale).setAngle(c.startAngle).setDepth(5);
    const trail = this.add
      .particles(0, 0, 'dotStar', {
        follow: ship,
        frequency: c.trailEvery,
        lifespan: 420,
        speed: { min: 10, max: 60 },
        scale: { start: 1.6, end: 0 },
        alpha: { start: 0.9, end: 0 },
      })
      .setDepth(4);

    this.tweens.add({
      targets: ship,
      x: c.crashX,
      y: c.crashY,
      duration: c.fall,
      ease: 'Quad.In',
      onComplete: () => {
        trail.stop();
        this.crash(ship);
      },
    });

    label(this, GAME_W / 2, c.skipY, 'Geçmek için dokun', UI.font.hint, COLORS.cream, '500').setAlpha(0.7);
    this.input.once('pointerdown', () => {
      sfx.unlock();
      this.finish();
    });
    this.input.keyboard?.once('keydown-SPACE', () => this.finish());
    this.input.keyboard?.once('keydown-ENTER', () => this.finish());
  }

  private crash(ship: Phaser.GameObjects.Image) {
    const c = UI.intro;
    // Titreşim yok: ilk açılışta kullanıcı henüz dokunmadığı için tarayıcı engeller.
    sfx.crash();
    const flash = Phaser.Display.Color.IntegerToRGB(COLORS.cream);
    this.cameras.main.shake(c.shake, c.shakeStrength).flash(c.flash, flash.r, flash.g, flash.b);
    this.tweens.add({ targets: ship, angle: c.settleAngle, duration: 320, ease: 'Back.Out' });

    // Toz bulutu
    this.add
      .particles(0, 0, 'dotCream', {
        emitting: false,
        speed: { min: 120, max: 360 },
        angle: { min: 200, max: 340 },
        lifespan: 650,
        gravityY: 700,
        scale: { start: 1.8, end: 0 },
      })
      .setDepth(6)
      .explode(24, c.crashX, c.crashY + 40);

    // Yıldız parçaları kavis çizerek mağaraya dağılır
    for (let i = 0; i < c.shards; i++) {
      const side = (i % 2 === 0 ? -1 : 1) * (1 - Math.floor(i / 2) / c.shards);
      const dx = side * Phaser.Math.Between(c.shardMin, c.shardMax);
      const drop = Phaser.Math.Between(-c.shardRise / 2, c.shardRise);
      const rise = Phaser.Math.Between(c.shardRise, c.shardRise * 2);
      const shard = this.add.image(c.crashX, c.crashY, 'star').setScale(c.shardScale).setDepth(7);
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: c.shardDuration + i * 40,
        onUpdate: (tw) => {
          const t = tw.getValue() ?? 0;
          shard.setPosition(c.crashX + dx * t, c.crashY - rise * Math.sin(Math.PI * t) + drop * t);
          shard.setAngle(t * 540 * side).setAlpha(1 - t * t * t);
        },
        onComplete: () => shard.destroy(),
      });
    }

    this.time.delayedCall(c.popDelay, () => this.popPilot());
  }

  private popPilot() {
    const c = UI.intro;
    sfx.pop();
    const pilot = this.add.image(c.crashX, c.crashY, 'pilot').setScale(0).setDepth(8);
    this.tweens.add({
      targets: pilot,
      x: c.pilotX,
      y: c.crashY - c.pilotRise,
      scale: c.pilotScale,
      angle: -UI.pilotAngle,
      duration: c.pilotDuration,
      ease: 'Back.Out',
      onComplete: () => {
        this.tweens.add({ targets: pilot, y: pilot.y - 12, duration: 700, ease: 'Sine.InOut', yoyo: true, repeat: -1 });
      },
    });

    this.time.delayedCall(c.bubbleDelay, () => {
      const text = label(this, 0, 0, 'Eyvah! Yıldızlarım dağıldı!', UI.font.value);
      const bubble = this.add
        .container(GAME_W / 2, c.bubbleY, [capsule(this, 0, 0, text.width + c.bubblePadX * 2, c.bubbleHeight), text])
        .setDepth(9)
        .setScale(0.6)
        .setAlpha(0);
      this.tweens.add({ targets: bubble, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
    });

    this.time.delayedCall(c.hold, () => this.finish());
  }

  /** Sahneyi soldurup menüye geçer. Arka plandaki mağara (CSS) yerinde kalır. */
  private finish() {
    if (this.done) return;
    this.done = true;
    setIntroSeen();
    this.tweens.killAll();
    this.time.removeAllEvents();
    const menu: MenuData = { entrance: true };
    this.tweens.add({
      targets: this.children.list,
      alpha: 0,
      duration: UI.intro.fade,
      onComplete: () => this.scene.start('Menu', menu),
    });
  }
}
