import { CEIL_Y, DEV, FLOOR_Y, GAME_W, PLAYER } from '../config';
import type { Player } from '../objects/Player';
import type { ObstacleSpawner } from './ObstacleSpawner';
import { Obstacle, advance, circleHitsRect, hitbox } from './obstacleTypes';

/** Robotun fiziğinin sade kopyası (Player.step ile aynı kurallar). */
interface Body {
  py: number;
  vy: number;
  dir: 1 | -1;
  grounded: boolean;
  air: number;
}

const SIM_DT = 1 / 60;
const STAR_POINTS = 10;

function flipBody(b: Body): boolean {
  if (!b.grounded) {
    if (b.air <= 0) return false;
    b.air--;
  }
  b.dir = b.dir === 1 ? -1 : 1;
  b.grounded = false;
  b.vy = b.dir * PLAYER.flipKick;
  return true;
}

function stepBody(b: Body, dt: number) {
  b.vy += PLAYER.gravity * b.dir * dt;
  b.py += b.vy * dt;
  const r = PLAYER.radius;
  const touching = b.dir === 1 ? b.py + r >= FLOOR_Y : b.py - r <= CEIL_Y;
  if (touching) {
    b.py = b.dir === 1 ? FLOOR_Y - r : CEIL_Y + r;
    b.vy = 0;
    if (!b.grounded) b.air = PLAYER.airFlips;
  }
  b.grounded = touching;
}

/**
 * Bölümleri ölçmek için oynayan bot. Yalnızca ekrandakini görür ve bir insan gibi
 * gecikmeyle dokunur: her karede olası dokunuş planlarını kısa bir süre ileriye
 * benzetip ölmeyen ve en çok yıldız toplayanı seçer; ilk dokunuş gecikmeyle uygulanır.
 */
export class Bot {
  flips = 0;
  airFlips = 0;
  /** Verilmiş ama henüz uygulanmamış dokunuşlar (kalan süre, s) */
  private pending: number[] = [];
  private readonly slots: number[] = [];

  constructor(private player: Player, private spawner: ObstacleSpawner, private reaction: number) {
    for (let t = reaction; t < DEV.bot.horizon; t += DEV.bot.grid) this.slots.push(t);
    player.on('flip', (_dir: number, inAir: boolean) => {
      this.flips++;
      if (inAir) this.airFlips++;
    });
  }

  update(dt: number, speed: number) {
    this.pending = this.pending.map((t) => t - dt);
    while (this.pending.length && this.pending[0] <= 0) {
      this.pending.shift();
      this.player.requestFlip();
    }
    if (this.best(speed)[0] === this.slots[0]) this.pending.push(this.reaction);
  }

  /** En iyi plandaki yeni dokunuş anları. Eşitlikte dokunmamayı ve geç dokunmayı seçer. */
  private best(speed: number): number[] {
    const plans: number[][] = [[]];
    const late = [...this.slots].reverse();
    for (const a of late) plans.push([a]);
    for (const a of late) for (const b of late) if (b > a) plans.push([a, b]);
    let best = plans[0];
    let bestScore = -Infinity;
    for (const plan of plans) {
      const score = this.simulate(plan, speed);
      if (score > bestScore) {
        best = plan;
        bestScore = score;
      }
    }
    return best;
  }

  /** Planı ufuk boyunca oynar: ölürse çok düşük (geç ölüm daha iyi), yoksa yıldız puanı. */
  private simulate(plan: number[], speed: number): number {
    const p = this.player;
    const b: Body = { py: p.py, vy: p.vy, dir: p.dir, grounded: p.grounded, air: p.canAirFlip ? PLAYER.airFlips : 0 };
    const flips = [...this.pending.map((t) => ({ t, must: false })), ...plan.map((t) => ({ t, must: true }))]
      .sort((x, y) => x.t - y.t);
    const obstacles: Obstacle[] = this.spawner.obstacles.filter((o) => o.x < GAME_W).map((o) => ({ ...o }));
    const stars = this.spawner.stars.filter((s) => s.x < GAME_W).map((s) => ({ x: s.x, y: s.y, taken: false }));
    const pads = this.spawner.pads;
    const r = PLAYER.radius - PLAYER.hitShrink + DEV.bot.margin;
    const reach = (PLAYER.radius + PLAYER.starReach) ** 2;
    let score = 0;
    let next = 0;
    for (let t = 0; t <= DEV.bot.horizon; t += SIM_DT) {
      while (next < flips.length && flips[next].t <= t) {
        if (!flipBody(b) && flips[next].must) return -Infinity;
        next++;
      }
      stepBody(b, SIM_DT);
      const moved = speed * (t + SIM_DT);
      for (const o of obstacles) {
        o.x -= speed * SIM_DT;
        advance(o, SIM_DT, speed, PLAYER.x);
      }
      if (b.grounded && pads.some((pad) => pad.side === b.dir && PLAYER.x > pad.x - moved && PLAYER.x < pad.x - moved + pad.w)) {
        b.air = PLAYER.airFlips;
        b.grounded = true;
        flipBody(b);
      }
      for (const o of obstacles) if (circleHitsRect(PLAYER.x, b.py, r, hitbox(o))) return -1000 + t * 100 + score;
      for (const s of stars) {
        if (!s.taken && (s.x - moved - PLAYER.x) ** 2 + (s.y - b.py) ** 2 < reach) {
          s.taken = true;
          score += STAR_POINTS;
        }
      }
    }
    return score - plan.length + (b.grounded ? 1 : 0);
  }
}
