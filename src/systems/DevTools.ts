import Phaser from 'phaser';
import { CEIL_Y, COLORS, COMBO, DEV, FLOOR_Y, FONT, PLAYER, POWER, PowerKind, UI } from '../config';
import type { Player } from '../objects/Player';
import { Bot } from './Bot';
import type { ObstacleSpawner } from './ObstacleSpawner';
import type { DevMode } from './dev';
import { LEVELS } from './levels';
import { circleHitsRect, hitbox } from './obstacleTypes';

/** Geliştirici aracının baktığı tur. */
export interface DevRun {
  player: Player;
  spawner: ObstacleSpawner;
  /** Bölümlü modda bölüm; sonsuz modda undefined */
  levelId?: string;
}

/** Botun bir tur için yazdığı rapor satırı (konsolda tablo). */
interface BotRow {
  bölüm: string;
  sonuç: 'kapı' | 'öldü';
  yol: string;
  engel: string;
  yıldız: string;
  çevirme: number;
  havada: number;
  süre: number;
}

/** bot=all boyunca sahne yeniden başlasa da korunur; konsolda window.botReport. */
const report: BotRow[] = [];

/** Geliştirici aracının oyuna yaptırabildiği işler. */
export interface DevHooks {
  /** N: ileri atla (bölümde kapının önüne, sonsuz modda DEV.skip kadar). */
  skip(): void;
  /** K: turu bitir (ölüm ekranını denemek için). */
  kill(): void;
  power(kind: PowerKind): void;
}

const KEYS_HELP = 'G ölümsüz · B kutular · 1-3 güç · N atla · K öl · +/- hız';

/**
 * Oyun içindeki geliştirici araçları: ölümsüzlük, çarpışma kutuları, hız çarpanı,
 * güçlendirme verme ve ileri atlama. Hile yapılan turda sonuç ve rekor kaydedilmez.
 */
export class DevTools {
  god: boolean;
  speed: number;
  /** Tur kayda değmez: ölümsüzlük, atlama, hız, desen ya da güç verildi. */
  cheated: boolean;
  /** Bot varsa karede bu kadar adım, sabit 1/60 s ile oynanır. */
  readonly turbo: number;
  readonly bot?: Bot;
  private boxes: boolean;
  private gfx: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;
  private time = 0;
  private dist = 0;
  private length?: number;

  constructor(private scene: Phaser.Scene, private mode: DevMode, private run: DevRun, private hooks: DevHooks) {
    this.god = mode.god;
    this.boxes = mode.boxes;
    this.speed = mode.speed;
    this.bot = mode.bot && new Bot(run.player, run.spawner, mode.reaction);
    this.turbo = this.bot ? mode.turbo : 1;
    if (this.bot) (window as unknown as { botReport: BotRow[] }).botReport = report;
    this.cheated = mode.god || mode.speed !== 1 || mode.patterns !== undefined || mode.powers.length > 0 || !!this.bot;
    this.gfx = scene.add.graphics().setDepth(90);
    this.text = scene.add
      .text(DEV.textX, DEV.textY, '', { fontFamily: FONT, fontSize: `${DEV.textSize}px`, color: '#fff6e6' })
      .setStroke('#' + UI.ink.toString(16).padStart(6, '0'), 4)
      .setDepth(100);
    scene.input.keyboard?.on('keydown', (e: KeyboardEvent) => this.onKey(e));
    mode.powers.forEach((k) => hooks.power(k));
  }

  private onKey(e: KeyboardEvent) {
    const kinds = POWER.kinds;
    // Hız: + / = / - tuşları (her klavye düzeninde) ya da sayısal tuş takımındaki + / -.
    const faster = e.key === '+' || e.key === '=' || e.code === 'NumpadAdd';
    const slower = e.key === '-' || e.code === 'NumpadSubtract';
    const key = faster ? '+' : slower ? '-' : e.key.toLocaleLowerCase('tr');
    if (key === 'b') this.boxes = !this.boxes;
    else if (key === 'k') this.hooks.kill();
    else if (key === 'g') {
      this.god = !this.god;
      this.cheated ||= this.god;
    } else if (key === 'n') {
      this.hooks.skip();
      this.cheated = true;
    } else if (key === '+' || key === '-') {
      const step = key === '-' ? -DEV.speedStep : DEV.speedStep;
      this.speed = Phaser.Math.Clamp(this.speed + step, DEV.minSpeed, DEV.maxSpeed);
      this.cheated ||= this.speed !== 1;
    } else if (key >= '1' && key <= String(kinds.length)) {
      this.hooks.power(kinds[Number(key) - 1]);
      this.cheated = true;
    }
  }

  /** Her oyun adımında: bot oynar, bilgi satırı ve kutular güncellenir. */
  update(dt: number, speed: number, dist: number, length?: number) {
    this.time += dt;
    this.dist = dist;
    this.length = length;
    this.bot?.update(dt, speed);
    const { spawner, player } = this.run;
    const px = player.x;
    const py = player.py;
    const fps = Math.round(this.scene.game.loop.actualFps);
    const where = length === undefined ? `${Math.round(dist)} px` : `${Math.round(dist)} / ${length} px`;
    const flags = [this.bot && `BOT ${this.mode.reaction}s x${this.turbo}`, this.god && 'ölümsüz',
      `hız x${this.speed.toFixed(2)}`, this.cheated && 'kayıt kapalı'].filter(Boolean).join(' · ');
    this.text.setText(`DEV · ${flags}\n${fps} fps · ${where}\n${KEYS_HELP}`);

    this.gfx.clear();
    if (!this.boxes) return;
    this.gfx.lineStyle(3, COLORS.red, DEV.boxAlpha);
    for (const o of spawner.obstacles) {
      const b = spawner.hitbox(o);
      this.gfx.strokeRect(b.x, b.y, b.w, b.h);
    }
    this.gfx.lineStyle(3, COLORS.mushroom, DEV.boxAlpha);
    for (const p of spawner.pads) this.gfx.strokeRect(p.x, p.side === 1 ? FLOOR_Y - 6 : CEIL_Y, p.w, 6);
    this.gfx.lineStyle(2, COLORS.power, DEV.boxAlpha);
    for (const p of spawner.pickups) this.gfx.strokeCircle(p.x, p.y, POWER.reach);
    this.gfx.lineStyle(3, COLORS.cyan, DEV.boxAlpha).strokeCircle(px, py, PLAYER.radius - PLAYER.hitShrink);
    this.gfx.lineStyle(2, COLORS.star, DEV.nearAlpha).strokeCircle(px, py, PLAYER.radius + PLAYER.starReach);
    this.gfx.lineStyle(2, COLORS.cream, DEV.nearAlpha).strokeCircle(px, py, PLAYER.radius + COMBO.nearMiss);
  }

  /** Tur bitti (kapı ya da ölüm): botun raporuna yazar; bot=all ise sıradaki bölümü başlatır. */
  ended(finished: boolean, stars: number) {
    if (!this.bot) return;
    const { spawner, player, levelId } = this.run;
    const r = PLAYER.radius - PLAYER.hitShrink;
    const killer = spawner.obstacles.find((o) => circleHitsRect(player.x, player.py, r, hitbox(o)));
    if (killer) console.info('BOT çarptı', killer.kind, hitbox(killer), { py: player.py, dir: player.dir, grounded: player.grounded });
    report.push({
      bölüm: levelId ?? 'sonsuz',
      sonuç: finished ? 'kapı' : 'öldü',
      yol: this.length ? `%${Math.floor((this.dist / this.length) * 100)}` : `${Math.round(this.dist)} px`,
      engel: finished ? '' : (killer?.kind ?? 'göçük'),
      yıldız: `${stars}/${spawner.starsSpawned}`,
      çevirme: this.bot.flips,
      havada: this.bot.airFlips,
      süre: Math.round(this.time),
    });
    const i = LEVELS.findIndex((l) => l.id === levelId);
    const next = this.mode.bot === 'all' ? LEVELS[i + 1] : undefined;
    if (!next) {
      console.table(report);
      this.text.setText('BOT raporu hazır: konsolda window.botReport');
      return;
    }
    this.scene.time.delayedCall(DEV.bot.nextDelay, () => {
      this.scene.scene.stop('GameOver');
      this.scene.scene.stop('LevelComplete');
      this.scene.scene.start('Game', { levelId: next.id });
    });
  }
}
