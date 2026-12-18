import Phaser from 'phaser';
import { robotCenterY } from './Player';
import { CEIL_Y, FLOOR_Y, GHOST, PLAYER } from '../config';

/**
 * Bölümlerde en iyi koşunun yarı saydam kopyası. Kayıt: her GHOST.sample saniyede
 * [mesafe, y] çifti. Oynatma: aynı andaki kayıtla robot arasındaki mesafe farkı kadar önde/arkada.
 */
export class Ghost {
  /** Bu turun kaydı: [dist, py, dist, py, ...] */
  readonly recording: number[] = [];
  private img?: Phaser.GameObjects.Image;
  private time = 0;
  private sampleTimer = 0;

  /** best: önceki en iyi koşunun kaydı (yoksa hayalet görünmez). */
  constructor(scene: Phaser.Scene, private best?: number[]) {
    if (best && best.length >= 4) {
      this.img = scene.add.image(PLAYER.x, FLOOR_Y - PLAYER.footOffset, 'robot').setAlpha(GHOST.alpha).setDepth(9);
    }
  }

  update(dt: number, dist: number, py: number) {
    this.time += dt;
    this.sampleTimer -= dt;
    if (this.sampleTimer <= 0) {
      this.sampleTimer += GHOST.sample;
      this.recording.push(Math.round(dist), Math.round(py));
    }
    if (!this.img || !this.best) return;

    const samples = this.best.length / 2;
    const at = Math.min(this.time / GHOST.sample, samples - 1);
    const i = Math.floor(at);
    const j = Math.min(i + 1, samples - 1);
    const f = at - i;
    const gDist = Phaser.Math.Linear(this.best[i * 2], this.best[j * 2], f);
    const gy = Phaser.Math.Linear(this.best[i * 2 + 1], this.best[j * 2 + 1], f);
    // Hayalet bittiyse (kapıya vardıysa) ileride kaybolur.
    this.img.setPosition(PLAYER.x + (gDist - dist), robotCenterY(gy));
    // Tavandaysa robot gibi 180° döner ve sağa bakmaya devam eder.
    const onCeiling = gy < (CEIL_Y + FLOOR_Y) / 2;
    this.img.setRotation(onCeiling ? Math.PI : 0).setFlipX(onCeiling);
    this.img.setVisible(at < samples - 1 || gDist > dist);
  }
}
