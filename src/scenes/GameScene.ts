import Phaser from 'phaser';
import { COLORS, DEV, GAME_W, LEVEL, PLAYER, POWER, SCORE, SPEED, ZONES, Zone } from '../config';
import { Background } from '../objects/Background';
import { Effects } from '../objects/Effects';
import { Player } from '../objects/Player';
import { Combo } from '../systems/Combo';
import { DevTools } from '../systems/DevTools';
import { DEV_MODE } from '../systems/dev';
import { LevelRun } from '../systems/LevelRun';
import { ObstacleSpawner, circleHitsRect } from '../systems/ObstacleSpawner';
import { PowerUps } from '../systems/PowerUps';
import { EndlessRoute } from '../systems/endless';
import { levelById, levelTitle } from '../systems/levels';
import { Hud } from '../ui/Hud';
import { sfx, vibrate } from '../utils/sfx';
import { getBest, getProgress, setBest } from '../utils/storage';
import type { GameOverData } from './GameOverScene';

/** Game sahnesine scene.start('Game', data) ile verilen bilgiler. */
export interface GameData {
  /** Verilirse bölümlü mod: bu bölüm oynanır. Verilmezse sonsuz mod. */
  levelId?: string;
}

export class GameScene extends Phaser.Scene {
  private zoneIndex = 0;
  private zone!: Zone;
  /** Bölümlü modda kapı/hayalet/göçük; sonsuz modda undefined. */
  private run?: LevelRun;
  /** Sonsuz modda açık bölgelerin sırası; bölümlü modda undefined. */
  private route?: EndlessRoute;
  private startSpeed = SPEED.start;
  private maxSpeed = SPEED.max;
  private bg!: Background;
  private player!: Player;
  private spawner!: ObstacleSpawner;
  private hud!: Hud;
  private combo!: Combo;
  private powers!: PowerUps;
  private fx!: Effects;
  /** Yalnızca geliştirici modunda (?dev). */
  private dev?: DevTools;

  private dist = 0;
  private speed = SPEED.start;
  private stars = 0;
  private best = 0;
  private dead = false;

  constructor() {
    super('Game');
  }

  create(data: GameData) {
    const level = data.levelId === undefined ? undefined : levelById(data.levelId);
    this.route = level ? undefined : new EndlessRoute();
    this.zoneIndex = level?.zoneIndex ?? this.route?.zoneIndexAt(0) ?? 0;
    this.zone = ZONES[this.zoneIndex];
    this.startSpeed = level?.speed ?? SPEED.start;
    this.maxSpeed = level?.maxSpeed ?? SPEED.max;
    this.dist = 0;
    this.speed = this.startSpeed;
    this.stars = 0;
    this.best = level ? (getProgress()[level.id]?.best ?? 0) : getBest();
    this.dead = false;

    this.bg = new Background(this, this.zone);
    // Bölümde tohum = bölüm kimliği: her denemede aynı engeller.
    this.spawner = new ObstacleSpawner(this, level?.patterns ?? this.zone.patterns, level?.id);
    this.spawner.gapScale = level?.gapScale ?? 1;
    this.run = level ? new LevelRun(this, level, this.spawner) : undefined;
    this.player = new Player(this).setDepth(10);
    this.combo = new Combo(this);
    this.powers = new PowerUps(this);
    this.fx = new Effects(this, this.player);
    this.dev = DEV_MODE && new DevTools(this, DEV_MODE, { player: this.player, spawner: this.spawner, levelId: level?.id }, {
      skip: () => (this.dist = this.run ? Math.max(this.dist, this.run.level.length - DEV.gateLead) : this.dist + DEV.skip),
      kill: () => this.dead || this.die(),
      power: (kind) => this.powers.collect(kind),
    });

    this.hud = new Hud(this, this.zone, level ? levelTitle(level) : this.zone.name);
    const host = this.game.canvas.parentElement;
    host?.classList.add('playing');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => host?.classList.remove('playing'));

    this.input.on('pointerdown', () => this.onTap());
    for (const key of ['SPACE', 'UP', 'DOWN']) this.input.keyboard?.on(`keydown-${key}`, () => this.onTap());

    sfx.start();
    this.updateHud();
  }

  private onTap() {
    sfx.unlock();
    if (!this.dead) this.player.requestFlip();
  }

  private get score() {
    return Math.floor(this.dist / SCORE.pxPerPoint) + this.stars * SCORE.starPoints + this.combo.bonus;
  }

  update(_time: number, deltaMs: number) {
    // Geliştirici botu sabit adımla ve karede birkaç adım oynar (dev.turbo).
    const dt = this.dev?.bot ? 1 / 60 : Math.min(deltaMs / 1000, 0.033);
    for (let i = 0; i < (this.dev?.turbo ?? 1) && !this.dead; i++) this.tick(dt);
  }

  private tick(dt: number) {
    this.powers.update(dt, this.player.x, this.player.py, this.spawner.stars);
    const base = Math.min(this.maxSpeed, this.startSpeed + this.dist * SPEED.gainPerPx);
    this.speed = base * this.powers.speedFactor * (this.dev?.speed ?? 1);
    const dx = this.speed * dt;
    this.dist += dx;

    if (this.route) {
      const zoneIndex = this.route.zoneIndexAt(this.dist);
      if (zoneIndex !== this.zoneIndex) this.enterZone(zoneIndex);
    }
    if (this.run) {
      const state = this.run.update(dt, this.dist, this.speed, this.player.py);
      if (state === 'done') return this.finishLevel(this.run);
      if (state === 'caught' && !this.dev?.god) return this.die();
    }

    this.player.step(dt, this.speed);
    this.spawner.update(dx, this.speed, dt, PLAYER.x);
    // Zıplatan mantar: robot üstünden geçerken yerçekimini çevirir.
    if (this.player.grounded && this.spawner.padUnder(PLAYER.x, this.player.dir)) this.player.bounce();
    this.bg.update(this.dist);

    const px = this.player.x;
    const py = this.player.py;
    if (this.checkHits(px, py)) return;
    this.combo.update(dt, this.spawner.obstacles, (o) => this.spawner.hitbox(o), px, py);
    this.collect(px, py);
    this.updateHud();
    // Bot yavaşlatmanın bitişini bilemez; engelleri yavaşlatmasız hızla bekler (temkinli).
    this.dev?.update(dt, this.speed / this.powers.speedFactor, this.dist, this.run?.level.length);
  }

  /** Çarpışma: kalkan varsa engeli kırar, yoksa tur biter. Tur bittiyse true. */
  private checkHits(px: number, py: number): boolean {
    if (this.powers.invuln > 0 || this.dev?.god) return false;
    for (const o of this.spawner.obstacles) {
      if (!circleHitsRect(px, py, PLAYER.radius - PLAYER.hitShrink, this.spawner.hitbox(o))) continue;
      if (this.powers.absorb()) {
        this.fx.air.explode(24, px + PLAYER.radius, py);
        this.cameras.main.shake(160, 0.01);
        this.spawner.removeObstacle(o);
        return false;
      }
      this.die();
      return true;
    }
    return false;
  }

  /** Yıldızlar ve güçlendirmeler. */
  private collect(px: number, py: number) {
    const reach = (PLAYER.radius + PLAYER.starReach) ** 2;
    for (const s of [...this.spawner.stars]) {
      if ((s.x - px) ** 2 + (s.y - py) ** 2 >= reach) continue;
      this.stars++;
      sfx.star();
      this.fx.star.explode(8, s.x, s.y);
      this.combo.onStar(s.row, px, py);
      this.run?.onStar();
      this.spawner.removeStar(s);
    }
    const powerReach = POWER.reach ** 2;
    for (const p of [...this.spawner.pickups]) {
      if ((p.x - px) ** 2 + (p.y - py) ** 2 >= powerReach) continue;
      this.powers.collect(p.kind);
      this.fx.air.explode(16, p.x, p.y);
      this.spawner.removePickup(p);
    }
  }

  private updateHud() {
    this.hud.update(this.score, this.stars, this.best);
    if (this.run) {
      const done = this.run.progress(this.dist);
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
    this.dev?.ended(false, this.stars);
    this.player.setVisible(false);
    this.fx.death.explode(18, this.player.x, this.player.py);
    this.fx.cream.explode(10, this.player.x, this.player.py);
    this.cameras.main.shake(260, 0.014);
    sfx.die();
    vibrate(80);

    const score = this.score;
    // Bölümlerde rekor yok; bölümün en iyisi sadece bitirince kaydedilir.
    const isRecord = !this.run && !this.dev?.cheated && score > this.best;
    if (isRecord) setBest(score);
    const best = Math.max(score, this.best);
    this.updateHud();

    this.time.delayedCall(650, () => {
      // Sonuçların altında ikinci bir skor görünmesin.
      this.cameras.main.setVisible(false);
      const result: GameOverData = {
        score, best, isRecord, stars: this.stars,
        levelId: this.run?.level.id, progress: this.run?.progress(this.dist),
      };
      this.scene.launch('GameOver', result);
    });
  }

  /** Kapıya varıldı: derece kaydedilir, robot kapıdan geçer, sonuç ekranı açılır. */
  private finishLevel(run: LevelRun) {
    this.dead = true;
    sfx.win();
    this.dev?.ended(true, this.stars);
    this.fx.star.explode(24, this.player.x, this.player.py);
    const flash = Phaser.Display.Color.IntegerToRGB(COLORS.cyan);
    this.cameras.main.flash(220, flash.r, flash.g, flash.b);
    const result = run.finish(this.stars, this.score, !this.dev?.cheated);
    this.tweens.add({ targets: this.player, x: GAME_W + PLAYER.radius * 4, duration: LEVEL.finishDelay, ease: 'Quad.In' });
    this.time.delayedCall(LEVEL.finishDelay, () => {
      this.cameras.main.setVisible(false);
      this.scene.launch('LevelComplete', result);
    });
  }
}
