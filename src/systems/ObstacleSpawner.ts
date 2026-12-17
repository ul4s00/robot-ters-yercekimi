import Phaser from 'phaser';
import { CEIL_Y, COLORS, FLOOR_Y, GAME_W, PatternId, SPAWN, Zone } from '../config';

export type Side = 1 | -1; // 1 = zemin, -1 = tavan

export interface Obstacle {
  kind: 'spike' | 'pillar';
  x: number;
  w: number;
  h: number;
  side: Side;
  gfx: Phaser.GameObjects.Graphics;
}

export interface Star {
  x: number;
  y: number;
  img: Phaser.GameObjects.Image;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/**
 * Engelleri ve yıldızları üretir, kaydırır ve temizler.
 * Yeni bir engel tipi eklemek için: kind'a ekle, spawn() içinde bir desen yaz,
 * draw() ve hitbox() içinde nasıl çizileceğini/çarpışacağını tanımla.
 */
export class ObstacleSpawner {
  obstacles: Obstacle[] = [];
  stars: Star[] = [];
  /** false olunca yeni engel/yıldız üretilmez (bölüm sonunda kapı önü boş kalsın diye). */
  spawning = true;
  /** Bu turda üretilen yıldız sayısı (bölüm derecesi için). */
  starsSpawned = 0;
  private next: number = SPAWN.firstGap;
  /** Bölümlerde tohumlu: aynı bölüm her denemede aynı engelleri üretir. */
  private rnd: Phaser.Math.RandomDataGenerator;
  /** Bölgenin desen ağırlıkları, seçim için önceden listeye çevrilir. */
  private weights: [PatternId, number][];
  private totalWeight: number;

  constructor(
    private scene: Phaser.Scene,
    zone: Zone,
    seed?: string,
  ) {
    this.rnd = new Phaser.Math.RandomDataGenerator(seed === undefined ? undefined : [seed]);
    this.weights = [];
    this.totalWeight = 0;
    this.setZone(zone);
  }

  /** Engel havuzunu bölgeninkiyle değiştirir (sonsuz modda bölge geçişi). */
  setZone(zone: Zone) {
    this.weights = (Object.keys(zone.patterns) as PatternId[]).map((id) => [id, zone.patterns[id] ?? 0]);
    this.totalWeight = this.weights.reduce((sum, [, w]) => sum + w, 0);
  }

  /** Ağırlığa göre rastgele bir desen seçer. */
  private pickPattern(): PatternId {
    let r = this.rnd.frac() * this.totalWeight;
    for (const [id, w] of this.weights) {
      r -= w;
      if (r < 0) return id;
    }
    return this.weights[this.weights.length - 1][0];
  }

  update(dx: number, speed: number) {
    this.next -= dx;
    if (this.next <= 0 && this.spawning) this.spawn(speed);

    for (const o of this.obstacles) {
      o.x -= dx;
      o.gfx.x = o.x;
    }
    this.obstacles = this.obstacles.filter((o) => {
      if (o.x + o.w > -40) return true;
      o.gfx.destroy();
      return false;
    });

    for (const s of this.stars) {
      s.x -= dx;
      s.img.x = s.x;
    }
    this.stars = this.stars.filter((s) => {
      if (s.x > -40) return true;
      s.img.destroy();
      return false;
    });
  }

  removeStar(star: Star) {
    star.img.destroy();
    this.stars = this.stars.filter((s) => s !== star);
  }

  private spawn(speed: number) {
    const x = GAME_W + 80;
    const side: Side = this.rnd.frac() < 0.5 ? 1 : -1;
    let w: number;

    switch (this.pickPattern()) {
      case 'spikes': {
        // 1-3 dikenlik sıra
        w = this.rnd.between(1, 3) * SPAWN.spikeUnit;
        this.add('spike', x, w, SPAWN.spikeHeight, side);
        break;
      }
      case 'pillar': {
        // uzun sütun
        w = SPAWN.pillarWidth;
        this.add('pillar', x, w, this.rnd.realInRange(SPAWN.pillarMinH, SPAWN.pillarMaxH), side);
        break;
      }
      case 'doubleSpike': {
        // önce bir taraf, sonra diğer taraf: zamanlama testi
        const off = speed * 0.8;
        const sw = SPAWN.spikeUnit * 2;
        this.add('spike', x, sw, SPAWN.spikeHeight, side);
        this.add('spike', x + off, sw, SPAWN.spikeHeight, side === 1 ? -1 : 1);
        w = off + sw;
        break;
      }
    }

    if (this.rnd.frac() < SPAWN.starChance) {
      this.starsSpawned += 3;
      const starSide = side === 1 ? -1 : 1;
      const y = starSide === 1 ? FLOOR_Y - 30 : CEIL_Y + 30;
      for (let i = 0; i < 3; i++) {
        const img = this.scene.add.image(x + i * 60, y, 'star');
        this.scene.tweens.add({ targets: img, scaleX: 0.4, duration: 320, yoyo: true, repeat: -1, delay: i * 80 });
        this.stars.push({ x: x + i * 60, y, img });
      }
    }

    this.next = w + speed * this.rnd.realInRange(SPAWN.gapMin, SPAWN.gapMax) + SPAWN.gapExtra;
  }

  private add(kind: Obstacle['kind'], x: number, w: number, h: number, side: Side) {
    const gfx = this.scene.add.graphics({ x });
    const o: Obstacle = { kind, x, w, h, side, gfx };
    this.draw(o);
    this.obstacles.push(o);
  }

  /** Grafik, engelin sol kenarı x=0 olacak şekilde çizilir; sonra gfx.x kaydırılır. */
  private draw(o: Obstacle) {
    const g = o.gfx;
    if (o.kind === 'spike') {
      const n = Math.round(o.w / SPAWN.spikeUnit);
      const u = SPAWN.spikeUnit;
      g.fillStyle(COLORS.red);
      for (let i = 0; i < n; i++) {
        const x = i * u;
        if (o.side === 1) g.fillTriangle(x, FLOOR_Y, x + u / 2, FLOOR_Y - o.h, x + u, FLOOR_Y);
        else g.fillTriangle(x, CEIL_Y, x + u / 2, CEIL_Y + o.h, x + u, CEIL_Y);
      }
      g.fillStyle(0xffffff, 0.35);
      for (let i = 0; i < n; i++) {
        const x = i * u + u / 2 - 2;
        g.fillRect(x, o.side === 1 ? FLOOR_Y - o.h + 12 : CEIL_Y + o.h - 28, 4, 16);
      }
    } else {
      const y = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
      g.fillStyle(COLORS.redDark).fillRoundedRect(0, y, o.w, o.h, 12);
      g.fillStyle(COLORS.red).fillRoundedRect(-8, o.side === 1 ? y : y + o.h - 24, o.w + 16, 24, 8);
      g.fillStyle(0xffffff, 0.12).fillRect(12, y + 16, 10, o.h - 32);
    }
  }

  /** Çarpışma kutusu — dikenlerde affedici olsun diye biraz küçültülmüş. */
  hitbox(o: Obstacle): Rect {
    const top = o.side === 1 ? FLOOR_Y - o.h : CEIL_Y;
    if (o.kind === 'spike') {
      return { x: o.x + 12, y: top + (o.side === 1 ? 16 : 0), w: o.w - 24, h: o.h - 16 };
    }
    return { x: o.x, y: top, w: o.w, h: o.h };
  }
}

export function circleHitsRect(cx: number, cy: number, r: number, b: Rect): boolean {
  const nx = Phaser.Math.Clamp(cx, b.x, b.x + b.w);
  const ny = Phaser.Math.Clamp(cy, b.y, b.y + b.h);
  return (cx - nx) ** 2 + (cy - ny) ** 2 < r * r;
}
