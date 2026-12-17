import Phaser from 'phaser';
import { CEIL_Y, FLOOR_Y, PLAYER } from '../config';

/**
 * Robot. Fiziği kendimiz hesaplıyoruz (Arcade Physics kullanmıyoruz) çünkü
 * tek eksende basit bir hareket var ve hissi tam kontrol etmek istiyoruz.
 *
 * dir = 1  → yerçekimi aşağı (zeminde)
 * dir = -1 → yerçekimi yukarı (tavanda)
 */
export class Player extends Phaser.GameObjects.Image {
  dir: 1 | -1 = 1;
  vy = 0;
  grounded = true;
  private coyote = 0;
  private buffer = 0;
  private squash = 0;
  private t = 0;
  /** Görselin sallanmadan önceki gerçek y konumu (çarpışma için bunu kullan). */
  py: number;

  constructor(scene: Phaser.Scene) {
    super(scene, PLAYER.x, FLOOR_Y - PLAYER.radius, 'robot');
    this.py = this.y;
    this.setOrigin(0.5, 0.625);
    scene.add.existing(this);
  }

  /** Dokunuş geldiğinde çağır. Çevirdiyse true döner. */
  requestFlip(): boolean {
    if (this.grounded || this.coyote > 0) {
      this.flip();
      return true;
    }
    this.buffer = PLAYER.flipBuffer;
    return false;
  }

  private flip() {
    this.dir = this.dir === 1 ? -1 : 1;
    this.grounded = false;
    this.coyote = 0;
    this.buffer = 0;
    this.vy = this.dir * PLAYER.flipKick;
    this.emit('flip', this.dir);
  }

  /** dt saniye cinsinden. */
  step(dt: number) {
    this.t += dt;
    this.vy += PLAYER.gravity * this.dir * dt;
    this.py += this.vy * dt;

    const r = PLAYER.radius;
    const wasGrounded = this.grounded;
    this.grounded = false;
    if (this.dir === 1 && this.py + r >= FLOOR_Y) {
      this.py = FLOOR_Y - r;
      this.vy = 0;
      this.grounded = true;
    } else if (this.dir === -1 && this.py - r <= CEIL_Y) {
      this.py = CEIL_Y + r;
      this.vy = 0;
      this.grounded = true;
    }

    if (this.grounded && !wasGrounded) {
      this.squash = 1;
      this.emit('land');
      if (this.buffer > 0) this.flip();
    }

    this.coyote = this.grounded ? PLAYER.coyoteTime : this.coyote - dt;
    this.buffer -= dt;
    this.squash *= Math.pow(0.85, dt * 60);

    // Görsel: dönüş, ezilme, yürürken hafif sallanma
    const target = this.dir === 1 ? 0 : Math.PI;
    this.rotation += (target - this.rotation) * Math.min(1, dt * 14);
    const s = this.squash * 0.25;
    this.setScale(1 + s, 1 - s);
    const bob = this.grounded ? Math.sin(this.t * 22) * 2.4 : 0;
    this.y = this.py + bob * this.dir;
  }
}
