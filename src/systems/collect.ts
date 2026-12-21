import { PLAYER, POWER } from '../config';
import type { Effects } from '../objects/Effects';
import { sfx } from '../utils/sfx';
import type { Combo } from './Combo';
import type { LevelRun } from './LevelRun';
import type { ObstacleSpawner } from './ObstacleSpawner';
import type { PowerUps } from './PowerUps';
import type { StarFlight } from '../objects/StarFlight';

export interface CollectParts {
  spawner: ObstacleSpawner;
  powers: PowerUps;
  fx: Effects;
  combo: Combo;
  run?: LevelRun;
  /** Toplanan yıldız sayaca uçar */
  flight?: StarFlight;
}

/** Robotun (px, py) yakınındaki yıldızları ve güçlendirmeleri toplar. Toplanan yıldız sayısını döner. */
export function collect({ spawner, powers, fx, combo, run, flight }: CollectParts, px: number, py: number): number {
  let stars = 0;
  const reach = (PLAYER.radius + PLAYER.starReach) ** 2;
  for (const s of [...spawner.stars]) {
    if ((s.x - px) ** 2 + (s.y - py) ** 2 >= reach) continue;
    stars++;
    sfx.star();
    fx.star.explode(8, s.x, s.y);
    flight?.launch(s.x, s.y);
    combo.onStar(s.row, px, py);
    run?.onStar();
    spawner.removeStar(s);
  }
  const powerReach = POWER.reach ** 2;
  for (const p of [...spawner.pickups]) {
    if ((p.x - px) ** 2 + (p.y - py) ** 2 >= powerReach) continue;
    powers.collect(p.kind);
    fx.air.explode(16, p.x, p.y);
    spawner.removePickup(p);
  }
  return stars;
}
