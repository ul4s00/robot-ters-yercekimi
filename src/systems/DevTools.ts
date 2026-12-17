import Phaser from 'phaser';
import { CEIL_Y, COLORS, COMBO, DEV, FLOOR_Y, FONT, PLAYER, POWER, PowerKind, UI } from '../config';
import type { ObstacleSpawner } from './ObstacleSpawner';
import type { DevMode } from './dev';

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
  private boxes: boolean;
  private gfx: Phaser.GameObjects.Graphics;
  private text: Phaser.GameObjects.Text;

  constructor(private scene: Phaser.Scene, mode: DevMode, private hooks: DevHooks) {
    this.god = mode.god;
    this.boxes = mode.boxes;
    this.speed = mode.speed;
    this.cheated = mode.god || mode.speed !== 1 || mode.patterns !== undefined || mode.powers.length > 0;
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

  update(spawner: ObstacleSpawner, px: number, py: number, dist: number, length?: number) {
    const fps = Math.round(this.scene.game.loop.actualFps);
    const where = length === undefined ? `${Math.round(dist)} px` : `${Math.round(dist)} / ${length} px`;
    const flags = [this.god && 'ölümsüz', `hız x${this.speed.toFixed(2)}`, this.cheated && 'kayıt kapalı']
      .filter(Boolean).join(' · ');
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
}
