import Phaser from 'phaser';
import { COLORS, CONTINUE, DEV, GAME_W, LEVEL, PLAYER, SCORE, SFX, SPEED, ZONES, Zone } from '../config';
import { Background } from '../objects/Background';
import { FlipTrail } from '../objects/FlipTrail';
import { StarFlight } from '../objects/StarFlight';
import { Effects } from '../objects/Effects';
import { Player } from '../objects/Player';
import { wearHat } from '../objects/Hat';
import { Combo } from '../systems/Combo';
import { DevTools } from '../systems/DevTools';
import { DEV_MODE } from '../systems/dev';
import { LevelRun } from '../systems/LevelRun';
import { bindPause } from '../systems/pause';
import { Tutorial } from '../systems/Tutorial';
import { CollectParts, collect } from '../systems/collect';
import { ObstacleSpawner } from '../systems/ObstacleSpawner';
import { fatalHit } from '../systems/hits';
import { QuestTracker } from '../systems/QuestTracker';
import { PowerUps } from '../systems/PowerUps';
import { EndlessRoute } from '../systems/endless';
import { levelById, levelTitle } from '../systems/levels';
import { Hud } from '../ui/Hud';
import { sfx, vibrate } from '../utils/sfx';
import { getBest, getProgress, setBest } from '../utils/storage';
import { addStars, spendStars } from '../utils/wallet';
import type { GameOverData } from './GameOverScene';

/** Game sahnesine scene.start('Game', data) ile verilen bilgiler. */
export interface GameData {
  /** Verilirse bölümlü mod: bu bölüm oynanır. Verilmezse sonsuz mod. */
  levelId?: string;
  losses?: number;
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
  private flipTrail!: FlipTrail;
  private powers!: PowerUps;
  private fx!: Effects;
  private parts!: CollectParts;
  private tutor!: Tutorial;
  private quests!: QuestTracker;
  /** Yalnızca geliştirici modunda (?dev). */
  private dev?: DevTools;

  private dist = 0;
  private speed = SPEED.start;
  private stars = 0;
  private best = 0;
  private dead = false;
  private losses = 0;
  /** Cüzdana eklenmiş yıldız sayısı ve sonsuz modda yıldızla devam edildi mi */
  private credited = 0;
  private continued = false;

  constructor() { super('Game'); }
  create(data: GameData) {
    this.losses = data.losses ?? 0;
    const level = data.levelId === undefined ? undefined : levelById(data.levelId);
    this.route = level ? undefined : new EndlessRoute();
    this.zoneIndex = level?.zoneIndex ?? this.route?.zoneIndexAt(0) ?? 0;
    this.zone = ZONES[this.zoneIndex];
    this.startSpeed = level?.speed ?? SPEED.start;
    this.maxSpeed = level?.maxSpeed ?? SPEED.max;
    this.dist = 0;
    this.speed = this.startSpeed;
    this.stars = this.credited = 0;
    this.best = level ? (getProgress()[level.id]?.best ?? 0) : getBest();
    this.dead = this.continued = false;

    this.bg = new Background(this, this.zone);
    // Bölümde tohum = bölüm kimliği: her denemede aynı engeller.
    this.spawner = new ObstacleSpawner(this, this.zone, level?.patterns, level?.id);
    this.spawner.gapScale = level?.gapScale ?? 1;
    this.run = level ? new LevelRun(this, level, this.spawner) : undefined;
    this.player = new Player(this).setDepth(10);
    this.flipTrail = new FlipTrail(this, this.player);
    wearHat(this, this.player);
    this.combo = new Combo(this);
    this.powers = new PowerUps(this);
    this.fx = new Effects(this, this.player);
    this.parts = {
      spawner: this.spawner, powers: this.powers, fx: this.fx, combo: this.combo, run: this.run,
      flight: new StarFlight(this, () => this.hud),
    };
    this.dev = DEV_MODE && new DevTools(this, DEV_MODE, { player: this.player, spawner: this.spawner, levelId: level?.id }, {
      skip: () => (this.dist = this.run ? Math.max(this.dist, this.run.level.length - DEV.gateLead) : this.dist + DEV.skip),
      kill: () => this.dead || this.die(),
      power: (kind) => this.powers.collect(kind),
    });

    // Ölçüm botu odak kaybında durmasın; ölünce ya da kapıdan geçerken duraklatılmaz.
    const pause = bindPause(this, data, () => !this.dead && !this.dev?.bot);
    this.hud = new Hud(this, level ? levelTitle(level) : this.zone.name, pause);
    this.tutor = new Tutorial(this.hud, this.player, this.spawner, level?.index === 0 && !getProgress()[level.id] && !this.dev?.bot);

    this.input.on('pointerdown', () => this.onTap());
    for (const key of ['SPACE', 'UP', 'DOWN']) this.input.keyboard?.on(`keydown-${key}`, () => this.onTap());
    // Sahne olayları yeniden başlatmada silinmez: her koşuda eklenen dinleyici sahne kapanınca kaldırılır.
    const revive = () => this.revive();
    this.events.on('revive', revive);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.events.off('revive', revive));
    this.quests = new QuestTracker(this.player, () => !!this.dev?.cheated);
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
    const frame = Math.min(deltaMs / 1000, 0.033);
    this.tutor.update(frame, this.dead);
    const dt = (this.dev?.bot ? 1 / 60 : frame) * this.tutor.timeScale;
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
    this.powers.positionShield(this.player.x, this.player.y);
    if (this.zone.id === 'sand') this.fx.trail(this.player, dx);
    this.flipTrail.update(dt, dx);

    const { x: px, py } = this.player;
    if (this.powers.invuln <= 0 && !this.dev?.god && fatalHit(this.parts, px, py, this.cameras.main)) return this.die();
    this.combo.update(dt, this.spawner.obstacles, (o) => this.spawner.hitbox(o), px, py);
    this.stars += collect(this.parts, px, py);
    this.updateHud();
    // Bot yavaşlatmanın bitişini bilemez; engelleri yavaşlatmasız hızla bekler (temkinli).
    this.dev?.update(dt, this.speed / this.powers.speedFactor, this.dist, this.run?.level.length);
  }

  private updateHud() {
    this.hud.update(this.score, this.stars, this.best);
    this.hud.showProgress(this.dist, this.run, this.route);
  }

  /** Sonsuz modda yeni bölgeye girildi: renkler, engel havuzu ve yazılar değişir, başlık belirir. */
  private enterZone(zoneIndex: number) {
    this.zoneIndex = zoneIndex;
    this.zone = ZONES[zoneIndex];
    this.bg.setZone(this.zone);
    this.spawner.setZone(this.zone);
    this.hud.setTitle(this.zone.name);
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
    vibrate(SFX.death);
    const score = this.score;
    this.quests.end(this.stars, score, !this.run);
    // Bölümde rekor yok (en iyisi bitirince kaydedilir). Yıldızlar iki modda da cüzdana girer.
    const isRecord = !this.run && !this.dev?.cheated && score > this.best;
    if (isRecord) setBest(score);
    if (!this.dev?.cheated) addStars(this.stars - this.credited);
    this.credited = this.stars;
    const best = (this.best = Math.max(score, this.best));
    this.updateHud();

    this.time.delayedCall(650, () => {
      // Sonuçların altında ikinci bir skor görünmesin.
      this.bg.hideRun();
      const result: GameOverData = {
        score, best, isRecord, stars: this.stars, losses: isRecord ? 0 : this.losses + 1,
        levelId: this.run?.level.id, progress: this.run?.progress(this.dist),
        continueCost: this.run || this.continued || this.dev?.cheated ? undefined : CONTINUE.cost,
      };
      this.scene.launch('GameOver', result);
    });
  }

  /** Sonsuz modda yıldızla devam (koşu başına bir kez): robot aynı yerden, önü temizlenmiş ve kısa süre korumalı sürer. */
  private revive() {
    if (!this.dead || this.run || this.continued || !spendStars(CONTINUE.cost)) return;
    this.scene.stop('GameOver');
    this.continued = true;
    this.dead = false;
    for (const o of [...this.spawner.obstacles]) if (o.x < PLAYER.x + CONTINUE.clear) this.spawner.removeObstacle(o);
    this.powers.invuln = CONTINUE.invuln;
    this.player.setVisible(true);
    this.bg.showRun();
    sfx.power();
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
    this.quests.end(this.stars, this.score, false, result.rating);
    this.tweens.add({ targets: this.player, x: GAME_W + PLAYER.radius * 4, duration: LEVEL.finishDelay, ease: 'Quad.In' });
    this.time.delayedCall(LEVEL.finishDelay, () => {
      this.bg.hideRun();
      this.scene.launch('LevelComplete', result);
    });
  }
}
