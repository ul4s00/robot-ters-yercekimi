import Phaser from 'phaser';
import { COLORS, GAME_W, LEVEL, PLAYER, SCORE, SPEED, ZONES, Zone } from '../config';
import { Background } from '../objects/Background';
import { Gate } from '../objects/Gate';
import { Player } from '../objects/Player';
import { ObstacleSpawner, circleHitsRect } from '../systems/ObstacleSpawner';
import { EndlessRoute } from '../systems/endless';
import { Level, levelById, levelTitle, rateStars } from '../systems/levels';
import { Hud } from '../ui/Hud';
import { sfx, vibrate } from '../utils/sfx';
import { getBest, getProgress, saveLevelResult, setBest } from '../utils/storage';
import type { GameOverData } from './GameOverScene';
import type { LevelCompleteData } from './LevelCompleteScene';

/** Game sahnesine scene.start('Game', data) ile verilen bilgiler. */
export interface GameData {
  /** Verilirse bölümlü mod: bu bölüm oynanır. Verilmezse sonsuz mod. */
  levelId?: string;
}

export class GameScene extends Phaser.Scene {
  private zoneIndex = 0;
  private zone!: Zone;
  /** Bölümlü modda oynanan bölüm; sonsuz modda undefined. */
  private level?: Level;
  /** Sonsuz modda açık bölgelerin sırası; bölümlü modda undefined. */
  private route?: EndlessRoute;
  private gate?: Gate;
  private startSpeed = SPEED.start;
  private maxSpeed = SPEED.max;
  private bg!: Background;
  private player!: Player;
  private spawner!: ObstacleSpawner;
  private hud!: Hud;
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
    this.level = data.levelId === undefined ? undefined : levelById(data.levelId);
    this.route = this.level ? undefined : new EndlessRoute();
    this.zoneIndex = this.level?.zoneIndex ?? this.route?.zoneIndexAt(0) ?? 0;
    this.zone = ZONES[this.zoneIndex];
    this.gate = undefined;
    this.startSpeed = this.level?.speed ?? SPEED.start;
    this.maxSpeed = this.level?.maxSpeed ?? SPEED.max;
    this.dist = 0;
    this.speed = this.startSpeed;
    this.stars = 0;
    this.best = this.level ? (getProgress()[this.level.id]?.best ?? 0) : getBest();
    this.dead = false;

    this.bg = new Background(this, this.zone);
    // Bölümde tohum = bölüm kimliği: her denemede aynı engeller.
    this.spawner = new ObstacleSpawner(this, this.zone, this.level?.id);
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

    this.hud = new Hud(this, this.zone, this.level ? levelTitle(this.level) : this.zone.name);
    const host = this.game.canvas.parentElement;
    host?.classList.add('playing');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => host?.classList.remove('playing'));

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

    this.speed = Math.min(this.maxSpeed, this.startSpeed + this.dist * SPEED.gainPerPx);
    const dx = this.speed * dt;
    this.dist += dx;

    if (this.route) {
      const zoneIndex = this.route.zoneIndexAt(this.dist);
      if (zoneIndex !== this.zoneIndex) this.enterZone(zoneIndex);
    }

    if (this.level) {
      const remaining = this.level.length - this.dist;
      // Kapının önü boş kalsın: son desen en fazla ~1 saniyelik hız kadar uzun olabilir.
      this.spawner.spawning = remaining > LEVEL.gateClear + GAME_W + this.speed;
      const gateX = PLAYER.x + remaining;
      if (!this.gate && gateX < GAME_W + LEVEL.gateWidth) this.gate = new Gate(this, gateX);
      this.gate?.setX(gateX);
      if (remaining <= 0) {
        this.finishLevel(this.level);
        return;
      }
    }

    this.player.step(dt, this.speed);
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
    this.hud.update(this.score, this.stars, this.best);
    if (this.level) {
      const done = Math.min(1, this.dist / this.level.length);
      this.hud.setProgress(`Kapıya %${Math.floor(done * 100)}`, done);
    } else if (this.route) {
      const next = this.route.next(this.dist);
      if (next.locked) this.hud.setProgress(`Sonraki: ${next.zone.name} · bölümlerde açılır`, null);
      else this.hud.setProgress(`Sonraki: ${next.zone.name} · ${next.points} puan`, next.fraction);
    }
  }

  /** Sonsuz modda yeni bölgeye girildi: renkler, engel havuzu ve yazılar değişir, başlık belirir. */
  private enterZone(zoneIndex: number) {
    this.zoneIndex = zoneIndex;
    this.zone = ZONES[zoneIndex];
    this.bg.setZone(this.zone);
    this.spawner.setZone(this.zone);
    this.hud.setZone(this.zone, this.zone.name);
    this.hud.announce(this.zone.name);
    sfx.pop();
    const flash = Phaser.Display.Color.IntegerToRGB(this.zone.palette.surface);
    this.cameras.main.flash(260, flash.r, flash.g, flash.b);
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
    // Bölümlerde rekor yok; bölümün en iyisi sadece bitirince kaydedilir.
    const isRecord = !this.level && score > this.best;
    if (isRecord) setBest(score);
    const best = Math.max(score, this.best);
    this.updateHud();

    this.time.delayedCall(650, () => {
      // Sonuçların altında ikinci bir skor görünmesin.
      this.cameras.main.setVisible(false);
      const result: GameOverData = {
        score, best, isRecord, stars: this.stars,
        levelId: this.level?.id, progress: this.level ? this.dist / this.level.length : undefined,
      };
      this.scene.launch('GameOver', result);
    });
  }

  /** Kapıya varıldı: derece hesaplanır, kaydedilir, robot kapıdan geçer, sonuç ekranı açılır. */
  private finishLevel(level: Level) {
    this.dead = true;
    sfx.win();
    this.burstStar.explode(24, this.player.x, this.player.py);
    const flash = Phaser.Display.Color.IntegerToRGB(COLORS.cyan);
    this.cameras.main.flash(220, flash.r, flash.g, flash.b);

    const total = this.spawner.starsSpawned;
    const rating = rateStars(this.stars, total);
    const score = this.score;
    const before = saveLevelResult(level.id, rating, score);
    const result: LevelCompleteData = {
      levelId: level.id, rating, collected: this.stars, total, score,
      isRecord: before !== undefined && score > before.best,
    };
    this.tweens.add({ targets: this.player, x: GAME_W + PLAYER.radius * 4, duration: LEVEL.finishDelay, ease: 'Quad.In' });
    this.time.delayedCall(LEVEL.finishDelay, () => {
      this.cameras.main.setVisible(false);
      this.scene.launch('LevelComplete', result);
    });
  }
}
