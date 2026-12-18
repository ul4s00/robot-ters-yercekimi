import { GAME_W, PLAYER, PowerKind, TUTORIAL } from '../config';
import type { Player } from '../objects/Player';
import type { Hud } from '../ui/Hud';
import type { Icon } from '../ui/elements';
import { getSeenTips, markTipSeen } from '../utils/storage';
import type { ObstacleSpawner } from './ObstacleSpawner';
import type { ObstacleKind } from './obstacleTypes';

type TipId = ObstacleKind | PowerKind | 'pad' | 'star';

/** Bir şey ilk kez ekrana girince bir kez gösterilen kısa açıklamalar. */
const TIPS: Partial<Record<TipId, { text: string; icon?: Icon }>> = {
  spike: { text: 'Kırmızı olan her şey tehlikeli!' },
  star: { text: 'Yıldızları topla, mağazada harca!', icon: 'count' },
  crystal: { text: 'Kristal blok ortada: doğru tarafta kal' },
  saw: { text: 'Testere iner kalkar: zamanını kolla' },
  icicle: { text: 'Sarkıt titreyince düşer: hızlı geç' },
  pad: { text: 'Mantar seni karşı tarafa fırlatır' },
  shield: { text: 'Kalkan bir çarpmayı affeder' },
  magnet: { text: 'Mıknatıs yıldızları sana çeker' },
  slow: { text: 'Kum saati oyunu bir süre yavaşlatır' },
};

/**
 * Öğretici. guided ise (ilk bölüm, henüz bitirilmemiş) robotun yüzeyindeki ilk engel yaklaşınca oyun ağır çekime
 * girer ve oyuncu dokunana kadar öyle kalır; sonra havada ikinci çevirme anlatılır. Her modda yeni engel ve
 * güçlendirmeler ilk ekrana girdiklerinde bir kez tanıtılır.
 */
export class Tutorial {
  /** GameScene adım süresini bununla çarpar (ağır çekim). */
  timeScale = 1;
  private step: 'flip' | 'air' | 'done';
  private seen = getSeenTips();
  /** Kısa ipucu ekrandayken yenisi beklesin (sn). */
  private quiet = 0;
  /** Yönlendirmeyle geçilen engel sayısı ve ekrandaki "Dokun" ipucunu söndüren işlev */
  private dodges = 0;
  private dismiss?: () => void;

  constructor(private hud: Hud, private player: Player, private spawner: ObstacleSpawner, guided: boolean) {
    this.step = guided ? 'flip' : 'done';
    if (!guided) return;
    this.prompt();
    player.on('flip', () => {
      if (this.step !== 'flip') return;
      this.dismiss?.();
      this.dismiss = undefined;
      // İlk engellerde yönlendirme sürer; sonra havada ikinci çevirme anlatılır.
      this.hud.hint('Harika!', undefined, TUTORIAL.praiseHold);
      this.quiet = TUTORIAL.praiseHold / 1000;
      if (++this.dodges < TUTORIAL.dodges) return;
      this.step = 'air';
      player.once('land', () => {
        this.step = 'done';
        this.hud.hint('Havadayken bir kez daha dokunabilirsin', 'tap', TUTORIAL.hold);
        this.quiet = TUTORIAL.hold / 1000;
      });
    });
  }

  /** "Dokun" ipucu: oyuncu çevirene kadar ekranda kalır. */
  private prompt() {
    this.dismiss = this.hud.hint('Dokun, yerçekimini çevir!', 'tap');
    this.quiet = Infinity;
  }

  /** dt: gerçek kare süresi (sn), ağır çekimden etkilenmez. */
  update(dt: number, dead: boolean) {
    // İlk adımda: robotun durduğu yüzeyde bir engel yaklaşıyorsa ağır çekim.
    // Engel yaklaşınca yavaşlar, iyice yakınken durur: oyuncu dokunmadan robot çarpmaz.
    let target = 1;
    if (this.step === 'flip' && !dead && this.player.grounded) {
      for (const o of this.spawner.obstacles) {
        const gap = o.x - PLAYER.x;
        if (o.side !== this.player.dir || gap > TUTORIAL.lead || o.x + o.w < PLAYER.x) continue;
        target = Math.min(target, gap > TUTORIAL.stop ? TUTORIAL.slow : 0);
      }
      // Yeni bir engel için yeniden "Dokun" de.
      if (target < 1 && !this.dismiss) this.prompt();
    }
    this.timeScale += (target - this.timeScale) * Math.min(1, dt * TUTORIAL.ease);
    this.quiet -= dt;
    if (!dead && this.quiet <= 0) this.introduce();
  }

  /** Ekrana yeni giren ve daha önce tanıtılmamış ilk şeyi tanıtır (her karede yeni dizi oluşturmadan). */
  private introduce() {
    const s = this.spawner;
    for (const o of s.obstacles) if (this.offer(o.kind, o.x)) return;
    for (const o of s.pads) if (this.offer('pad', o.x)) return;
    for (const o of s.pickups) if (this.offer(o.kind, o.x)) return;
    for (const o of s.stars) if (this.offer('star', o.x)) return;
  }

  private offer(id: TipId, x: number): boolean {
    const tip = TIPS[id];
    if (!tip || x >= GAME_W || this.seen.has(id)) return false;
    this.seen.add(id);
    markTipSeen(id);
    this.hud.hint(tip.text, tip.icon, TUTORIAL.hold);
    this.quiet = TUTORIAL.hold / 1000;
    return true;
  }
}
