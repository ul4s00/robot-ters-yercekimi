import Phaser from 'phaser';
import { FONT, GAME_W, PLAYER, SCORE, SPEED, ZONES, Zone } from '../config';
import { Background } from '../objects/Background';
import { Player } from '../objects/Player';
import { ObstacleSpawner, circleHitsRect } from '../systems/ObstacleSpawner';
import { sfx, vibrate } from '../utils/sfx';
import { getBest, setBest } from '../utils/storage';

/** Game sahnesine scene.start('Game', data) ile verilen bilgiler. */
export interface GameData {
  /** ZONES içindeki sıra; verilmezse 0 (Kum Mağarası). */
  zoneIndex?: number;
}

export class GameScene extends Phaser.Scene {
  private zoneIndex = 0;
  private zone!: Zone;
  private bg!: Background;
  private player!: Player;
  private spawner!: ObstacleSpawner;
  private scoreText!: Phaser.GameObjects.Text;
  private subText!: Phaser.GameObjects.Text;
  private burstCream!: Phaser.GameObjects.Particles.ParticleEmitter;
  private burstStar!: Phaser.GameObjects.Particles.ParticleEmitter;
  private burstDeath!: Phaser.GameObjects.Particles.ParticleEmitter;

  private dist = 0;
  private speed = SPEED.start;
  private stars = 0;
  private best = 0;
  private dead = false;

  constructor() {
    super('Game');
  }

  create(data: GameData) {
    this.zoneIndex = Phaser.Math.Clamp(data.zoneIndex ?? 0, 0, ZONES.length - 1);
    this.zone = ZONES[this.zoneIndex];
    this.dist = 0;
    this.speed = SPEED.start;
    this.stars = 0;
    this.best = getBest();
    this.dead = false;

    this.bg = new Background(this, this.zone);
    this.spawner = new ObstacleSpawner(this, this.zone);
    this.player = new Player(this);
    this.player.setDepth(10);

    const burst = (key: string, cfg: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) =>
      this.add.particles(0, 0, key, { emitting: false, ...cfg }).setDepth(20);
    this.burstCream = burst('dotCream', { speed: { min: 80, max: 240 }, lifespan: { min: 250, max: 500 }, alpha: { start: 1, end: 0 } });
    this.burstStar = burst('dotStar', { speed: { min: 60, max: 180 }, lifespan: 350, alpha: { start: 1, end: 0 } });
    this.burstDeath = burst('dotRed', { speed: { min: 150, max: 520 }, lifespan: { min: 400, max: 900 }, scale: { start: 1.4, end: 0.2 } });

    this.player.on('flip', (dir: number) => {
      sfx.flip(dir === -1);
      this.burstCream.explode(10, this.player.x, this.player.py);
    });
    this.player.on('land', () => sfx.land());

    // Skor tavan şeridinin üstünde durur; yazı rengi bölgenin arka planı olur.
    const hudColor = Phaser.Display.Color.IntegerToColor(this.zone.palette.bg).rgba;
    this.scoreText = this.add
      .text(GAME_W / 2, 140, '0', { fontFamily: FONT, fontStyle: '800', fontSize: '68px', color: hudColor })
      .setOrigin(0.5)
      .setDepth(30);
    this.subText = this.add
      .text(GAME_W / 2, 192, '', { fontFamily: FONT, fontStyle: '500', fontSize: '28px', color: hudColor })
      .setOrigin(0.5)
      .setDepth(30);

    this.input.on('pointerdown', () => this.onTap());
    this.input.keyboard?.on('keydown-SPACE', () => this.onTap());
    this.input.keyboard?.on('keydown-UP', () => this.onTap());
    this.input.keyboard?.on('keydown-DOWN', () => this.onTap());

    sfx.start();
    this.updateHud();
  }

  private onTap() {
    sfx.unlock();
    if (!this.dead) this.player.requestFlip();
  }

  private get score() {
    return Math.floor(this.dist / SCORE.pxPerPoint) + this.stars * SCORE.starPoints;
  }

  update(_time: number, deltaMs: number) {
    if (this.dead) return;
    const dt = Math.min(deltaMs / 1000, 0.033);

    this.speed = Math.min(SPEED.max, SPEED.start + this.dist * SPEED.gainPerPx);
    const dx = this.speed * dt;
    this.dist += dx;

    this.player.step(dt);
    this.spawner.update(dx, this.speed);
    this.bg.update(this.dist);

    const px = this.player.x;
    const py = this.player.py;

    for (const o of this.spawner.obstacles) {
      if (circleHitsRect(px, py, PLAYER.radius - 4, this.spawner.hitbox(o))) {
        this.die();
        return;
      }
    }

    const reach = (PLAYER.radius + 20) ** 2;
    for (const s of [...this.spawner.stars]) {
      if ((s.x - px) ** 2 + (s.y - py) ** 2 < reach) {
        this.stars++;
        sfx.star();
        this.burstStar.explode(8, s.x, s.y);
        this.spawner.removeStar(s);
      }
    }

    this.updateHud();
  }

  private updateHud() {
    this.scoreText.setText(String(this.score));
    this.subText.setText(`★ ${this.stars}    en iyi ${Math.max(this.best, this.score)}`);
  }

  private die() {
    this.dead = true;
    this.player.setVisible(false);
    this.burstDeath.explode(18, this.player.x, this.player.py);
    this.burstCream.explode(10, this.player.x, this.player.py);
    this.cameras.main.shake(260, 0.014);
    sfx.die();
    vibrate(80);

    const score = this.score;
    const isRecord = score > this.best;
    if (isRecord) setBest(score);
    const best = Math.max(score, this.best);
    this.updateHud();

    this.time.delayedCall(650, () => this.scene.launch('GameOver', { score, best, isRecord, zoneIndex: this.zoneIndex }));
  }
}
