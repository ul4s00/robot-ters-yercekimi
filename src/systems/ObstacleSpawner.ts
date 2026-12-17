import Phaser from 'phaser';
import { CEIL_Y, FLOOR_Y, GAME_W, OBSTACLE, POWER, PatternId, SPAWN, Zone } from '../config';
import { DEV_MODE } from './dev';
import { Obstacle, ObstacleKind, Pad, Pickup, Rect, Side, Star, animate, hitbox } from './obstacleTypes';
import { drawCrystal, drawIcicle, drawMushroom, drawPillar, drawSawBlade, drawSawRail, drawSpikes } from './obstacleArt';

const MID_Y = (CEIL_Y + FLOOR_Y) / 2;

/**
 * Engelleri, mantarları, yıldızları ve güçlendirmeleri üretir, kaydırır ve temizler.
 * Yeni bir engel: ObstacleKind'a ve PatternId'ye ekle, spawn()'a bir desen yaz,
 * obstacleArt.ts'de çiz, gerekiyorsa animate() ve hitbox()'ta hareketini/çarpışmasını tanımla.
 */
export class ObstacleSpawner {
  obstacles: Obstacle[] = [];
  pads: Pad[] = [];
  stars: Star[] = [];
  pickups: Pickup[] = [];
  /** false olunca yeni engel/yıldız üretilmez (bölüm sonunda kapı önü boş kalsın diye). */
  spawning = true;
  /** Bu turda üretilen yıldız sayısı (bölüm derecesi için). */
  starsSpawned = 0;
  /** Desenler arası boşluk çarpanı (bölgenin ilk bölümünde daha geniş). */
  gapScale = 1;
  private next: number = SPAWN.firstGap;
  private groups = 0;
  /** Bir önceki engel grubunun tarafı (sıradaki çoğunlukla karşıya gelir). */
  private lastSide: Side = 1;
  private rows = 0;
  /** Bölümlerde tohumlu: aynı bölüm her denemede aynı engelleri üretir. */
  private rnd: Phaser.Math.RandomDataGenerator;
  /** Desen ağırlıkları, seçim için önceden listeye çevrilir. */
  private weights: [PatternId, number][] = [];
  private totalWeight = 0;

  constructor(
    private scene: Phaser.Scene,
    patterns: Partial<Record<PatternId, number>>,
    seed?: string,
  ) {
    this.rnd = new Phaser.Math.RandomDataGenerator(seed === undefined ? undefined : [seed]);
    this.setPatterns(patterns);
  }

  /** Engel havuzunu değiştirir (sonsuz modda bölge geçişi). */
  setZone(zone: Zone) {
    this.setPatterns(zone.patterns);
  }

  setPatterns(patterns: Partial<Record<PatternId, number>>) {
    // Geliştirici modunda ?pattern= verildiyse her bölgede yalnızca o desenler gelir.
    patterns = DEV_MODE?.patterns ?? patterns;
    this.weights = (Object.keys(patterns) as PatternId[]).map((id) => [id, patterns[id] ?? 0]);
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

  /** dx: bu karede kayılan mesafe, dt: saniye, playerX: sarkıtların tetiklenmesi için. */
  update(dx: number, speed: number, dt: number, playerX: number) {
    this.next -= dx;
    if (this.next <= 0 && this.spawning) this.spawn(speed);

    for (const o of this.obstacles) {
      o.x -= dx;
      animate(o, dt, speed, playerX);
    }
    this.obstacles = this.obstacles.filter((o) => o.x + o.w > -40 || (this.destroy(o), false));
    for (const p of this.pads) p.gfx.x = p.x -= dx;
    this.pads = this.pads.filter((p) => p.x + p.w > -40 || (p.gfx.destroy(), false));
    for (const s of this.stars) s.img.x = s.x -= dx;
    this.stars = this.stars.filter((s) => s.x > -40 || (s.img.destroy(), false));
    for (const p of this.pickups) p.img.x = p.x -= dx;
    this.pickups = this.pickups.filter((p) => p.x > -40 || (p.img.destroy(), false));
  }

  /** x'te, robotun bulunduğu yüzeyde (side) mantar var mı. */
  padUnder(x: number, side: Side): boolean {
    return this.pads.some((p) => p.side === side && x > p.x && x < p.x + p.w);
  }

  removeStar(star: Star) {
    star.img.destroy();
    this.stars = this.stars.filter((s) => s !== star);
  }

  removePickup(pickup: Pickup) {
    pickup.img.destroy();
    this.pickups = this.pickups.filter((p) => p !== pickup);
  }

  /** Kalkan bir engeli kırınca. */
  removeObstacle(o: Obstacle) {
    this.destroy(o);
    this.obstacles = this.obstacles.filter((other) => other !== o);
  }

  private destroy(o: Obstacle) {
    o.gfx.destroy();
    o.part?.destroy();
  }

  private spawn(speed: number) {
    const x = GAME_W + 80;
    // Engeller çoğunlukla bir öncekinin karşısına gelir: çevir-çevir ritmi.
    const side: Side = this.rnd.frac() < SPAWN.alternate ? (this.lastSide === 1 ? -1 : 1) : this.lastSide;
    this.lastSide = side;
    const other: Side = side === 1 ? -1 : 1;
    const unit = SPAWN.spikeUnit;
    let w: number;
    let starSide: Side = other;
    let starX = x;

    switch (this.pickPattern()) {
      case 'spikes':
        w = this.rnd.between(1, 3) * unit;
        this.addSurface('spike', x, w, SPAWN.spikeHeight, side);
        break;
      case 'icicles':
        w = this.rnd.between(OBSTACLE.icicleRow.min, OBSTACLE.icicleRow.max) * unit;
        this.addSurface('spike', x, w, SPAWN.spikeHeight, side);
        break;
      case 'pillar':
        w = SPAWN.pillarWidth;
        this.addSurface('pillar', x, w, this.rnd.realInRange(SPAWN.pillarMinH, SPAWN.pillarMaxH), side);
        break;
      case 'doubleSpike': {
        // önce bir taraf, sonra diğer taraf: zamanlama testi
        const off = speed * 0.8;
        this.addSurface('spike', x, unit * 2, SPAWN.spikeHeight, side);
        this.addSurface('spike', x + off, unit * 2, SPAWN.spikeHeight, other);
        w = off + unit * 2;
        break;
      }
      case 'crystal': {
        // Ortada asılı blok: yanından geçerken çevrilemez. Hangi yüzeye yakınsa yıldızlar uzak tarafta.
        const c = OBSTACLE.crystal;
        w = this.rnd.realInRange(c.minW, c.maxW);
        const h = this.rnd.realInRange(c.minH, c.maxH);
        const off = side * this.rnd.realInRange(0, c.maxOffset);
        this.add('crystal', x, w, h, side, MID_Y + off - h / 2);
        break;
      }
      case 'crystalGate': {
        // Bir yüzeyde kristal, hemen ardından karşı yüzeyde: arada çevirmek gerekir.
        const g = OBSTACLE.crystalGate;
        const h = (FLOOR_Y - CEIL_Y) * g.height;
        const off = speed * g.gap;
        this.add('crystal', x, g.w, h, side, side === 1 ? FLOOR_Y - h : CEIL_Y);
        this.add('crystal', x + off, g.w, h, other, other === 1 ? FLOOR_Y - h : CEIL_Y);
        w = off + g.w;
        break;
      }
      case 'saw': {
        const s = OBSTACLE.saw;
        w = s.radius * 2;
        const o = this.add('saw', x, w, w, side, MID_Y);
        o.phase = this.rnd.realInRange(0, s.period);
        o.part = this.scene.add.graphics().setDepth(1);
        drawSawBlade(o.part);
        animate(o, 0, speed, 0);
        starSide = this.rnd.frac() < 0.5 ? 1 : -1;
        break;
      }
      case 'bouncer': {
        // Mantar seni karşıya atar; orada diken bekler. Havada geri çevirmek ya da mantardan kaçınmak gerekir.
        const m = OBSTACLE.mushroom;
        const off = speed * m.trapGap;
        const gfx = this.scene.add.graphics({ x });
        const pad: Pad = { x, w: m.w, side, gfx };
        drawMushroom(gfx, pad);
        this.pads.push(pad);
        this.addSurface('spike', x + off, unit * 2, SPAWN.spikeHeight, other);
        w = off + unit * 2;
        // Yıldızlar dikenlerin karşısında, mantar tarafında: mantardan sonra havada geri çevirenin ödülü.
        starSide = side;
        starX = x + off - SPAWN.starGap;
        break;
      }
      case 'stalactite': {
        const ic = OBSTACLE.icicle;
        w = ic.w;
        const o = this.add('icicle', x, w, ic.h, side, 0);
        drawIcicle(o.gfx, o);
        // Sarkıt karşı yüzeye düşüp orada diken kalır; yıldızlar sarkıtın asıldığı tarafta.
        starSide = side;
        break;
      }
    }

    if (this.rnd.frac() < SPAWN.starChance) {
      this.starsSpawned += 3;
      const row = ++this.rows;
      const y = starSide === 1 ? FLOOR_Y - 30 : CEIL_Y + 30;
      for (let i = 0; i < 3; i++) {
        const sx = starX + i * SPAWN.starGap;
        const img = this.scene.add.image(sx, y, 'star');
        this.scene.tweens.add({ targets: img, scaleX: 0.4, duration: 320, yoyo: true, repeat: -1, delay: i * 80 });
        this.stars.push({ x: sx, y, img, row });
      }
    }

    const gap = (speed * this.rnd.realInRange(SPAWN.gapMin, SPAWN.gapMax) + SPAWN.gapExtra) * this.gapScale;
    this.groups++;
    if (this.groups > POWER.minGroups && this.rnd.frac() < POWER.chance) {
      // Güçlendirme iki engel grubunun tam arasında, rastgele bir yüzeyde.
      const kind = POWER.kinds[this.rnd.between(0, POWER.kinds.length - 1)];
      const px = x + w + gap / 2;
      const py = this.rnd.frac() < 0.5 ? FLOOR_Y - 44 : CEIL_Y + 44;
      const img = this.scene.add.image(px, py, `power-${kind}`).setDepth(2);
      this.scene.tweens.add({ targets: img, scale: 1.15, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.pickups.push({ kind, x: px, y: py, img });
    }
    this.next = w + gap;
  }

  /** Yüzeye bağlı diken/sütun. */
  private addSurface(kind: 'spike' | 'pillar', x: number, w: number, h: number, side: Side) {
    const o = this.add(kind, x, w, h, side, 0);
    if (kind === 'spike') drawSpikes(o.gfx, w, h, side);
    else drawPillar(o.gfx, o);
  }

  private add(kind: ObstacleKind, x: number, w: number, h: number, side: Side, y: number): Obstacle {
    const gfx = this.scene.add.graphics({ x });
    const o: Obstacle = { kind, x, w, h, side, y, gfx, phase: 0, state: 0, vy: 0, closest: Infinity, passed: false };
    if (kind === 'crystal') drawCrystal(gfx, o);
    if (kind === 'saw') drawSawRail(gfx, o);
    this.obstacles.push(o);
    return o;
  }

  /** Çarpışma kutusu (obstacleTypes.hitbox). */
  hitbox(o: Obstacle): Rect {
    return hitbox(o);
  }
}

export { circleHitsRect, circleRectDist2 } from './obstacleTypes';
export type { Obstacle, Pad, Pickup, Rect, Side, Star } from './obstacleTypes';
