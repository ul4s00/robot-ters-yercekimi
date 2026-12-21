import type Phaser from 'phaser';
import { PLAYER } from '../config';
import type { CollectParts } from './collect';
import { circleHitsRect } from './ObstacleSpawner';

/** Robot bir engele çarptı mı: kalkan varsa engeli kırar ve false döner; ölümcülse true. */
export function fatalHit({ spawner, powers, fx }: CollectParts, px: number, py: number, camera: Phaser.Cameras.Scene2D.Camera): boolean {
  for (const o of spawner.obstacles) {
    if (!circleHitsRect(px, py, PLAYER.radius - PLAYER.hitShrink, spawner.hitbox(o))) continue;
    if (!powers.absorb()) return true;
    fx.air.explode(24, px + PLAYER.radius, py);
    camera.shake(160, 0.01);
    spawner.removeObstacle(o);
    return false;
  }
  return false;
}
