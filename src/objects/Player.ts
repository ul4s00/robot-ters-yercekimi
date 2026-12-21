import Phaser from 'phaser';
import { CEIL_Y, FLOOR_Y, PLAYER, SPEED } from '../config';

/** Çizimde botlar yüzeye oturur. Fizik ve hayalet kayıtları aynı koordinatlarda kalır. */
export function robotCenterY(py: number, scaleY = 1) {
  const mid = (CEIL_Y + FLOOR_Y) / 2;
  const half = (FLOOR_Y - CEIL_Y) / 2;
  const travel = (half - PLAYER.footOffset * scaleY) / (half - PLAYER.radius);
  return mid + (py - mid) * travel;
}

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
  private runPhase = 0;
  /** Bu havada kalışta kalan ek çevirme hakkı (PLAYER.airFlips) */
  private airFlipsLeft = PLAYER.airFlips;
  /** Robotun fiziksel y konumu (çarpışma için bunu kullan). */
  py: number;
  /** Takla: hedef açı her çevirmede yarım tur ileri gider; görünen açı ona yaklaşır (Phaser açıyı sardığı için ayrı tutulur). */
  private turn = 0;
  private spin = 0;
  /** Göz kırpma: sıradaki kırpmaya kalan süre ve gözlerin kapalı kalacağı süre (s) */
  private blinkIn = Phaser.Math.FloatBetween(PLAYER.blink.min, PLAYER.blink.max);
  private blinking = 0;

  constructor(scene: Phaser.Scene) {
    super(scene, PLAYER.x, FLOOR_Y - PLAYER.footOffset, 'robot');
    this.py = FLOOR_Y - PLAYER.radius;
    scene.add.existing(this);
  }

  /**
   * Dokunuş geldiğinde çağır. Yüzeydeyse çevirir; havadaysa ek çevirme hakkı varsa
   * onu kullanır, yoksa dokunuşu hatırlar ve yere inince çevirir. Çevirdiyse true döner.
   */
  requestFlip(): boolean {
    if (this.grounded || this.coyote > 0) {
      this.flip(false);
      return true;
    }
    if (this.airFlipsLeft > 0) {
      this.airFlipsLeft--;
      this.flip(true);
      return true;
    }
    this.buffer = PLAYER.flipBuffer;
    return false;
  }

  /** Havada ek çevirme hakkı kaldı mı (göstergeler için). */
  get canAirFlip(): boolean {
    return this.airFlipsLeft > 0;
  }

  /** Zıplatan mantar: yüzeydeyken zorla çevirir; havadaki hak yenilenir. */
  bounce() {
    this.airFlipsLeft = PLAYER.airFlips;
    this.flip(false);
    this.emit('bounce', this.dir);
  }

  private flip(inAir: boolean) {
    this.dir = this.dir === 1 ? -1 : 1;
    this.grounded = false;
    this.coyote = 0;
    this.buffer = 0;
    this.vy = this.dir * PLAYER.flipKick;
    this.turn += Math.PI;
    this.emit('flip', this.dir, inAir);
  }

  /** dt saniye cinsinden. */
  step(dt: number, speed: number) {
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
      this.airFlipsLeft = PLAYER.airFlips;
      this.emit('land');
      if (this.buffer > 0) this.flip(false);
    }

    this.coyote = this.grounded ? PLAYER.coyoteTime : this.coyote - dt;
    this.buffer -= dt;
    this.squash *= Math.pow(0.85, dt * 60);

    // Ezilme sırasında botları yüzeyde tut. Çarpışma merkezi değişmez.
    this.spin += (this.turn - this.spin) * Math.min(1, dt * PLAYER.spin);
    this.rotation = this.spin;
    this.updateBlink(dt);
    const s = this.squash * 0.25;
    this.setScale(1 + s, 1 - s);
    this.y = robotCenterY(this.py, this.scaleY);
    this.updateStride(dt, speed);
  }

  /** Birkaç saniyede bir kısa süre gözleri kapalı doku kullanılır. */
  private updateBlink(dt: number) {
    const b = PLAYER.blink;
    if (this.blinking > 0) {
      this.blinking -= dt;
      if (this.blinking <= 0) this.blinkIn = Phaser.Math.FloatBetween(b.min, b.max);
      return;
    }
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) this.blinking = b.duration;
  }

  private updateStride(dt: number, speed: number) {
    const closed = this.blinking > 0;
    if (!this.grounded) {
      const key = closed ? 'robotBlink' : 'robot';
      if (this.texture.key !== key) this.setTexture(key).setFlipX(false);
      this.runPhase = 0;
      return;
    }

    const run = PLAYER.run;
    const progress = (speed - SPEED.start) / (SPEED.max - SPEED.start);
    const cadence = Phaser.Math.Linear(run.cyclesPerSecond, run.maxCyclesPerSecond, progress);
    const frame = Math.floor(this.runPhase * run.frames);
    const runKey = closed ? 'robotRunBlink' : 'robotRun';
    if (this.texture.key !== runKey) {
      // 180° dönmüş robot tavanda da sağa koşsun.
      this.setTexture(runKey, frame).setFlipX(this.dir === -1);
    } else if (Number(this.frame.name) !== frame) {
      this.setFrame(frame);
    }
    this.runPhase = (this.runPhase + cadence * dt) % 1;
  }
}
