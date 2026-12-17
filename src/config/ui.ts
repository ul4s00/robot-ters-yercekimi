import { GAME_W } from './game';

/** Arayüz yerleşimi 720×1280 sanal ekrana göre. */
export const UI = {
  ink: 0x061b32,
  rim: 0x33818b,
  border: 3,
  iconSize: 64,
  pilotAngle: 0,
  icons: ['cup', 'sound', 'mute', 'play', 'retry', 'home', 'tap', 'count'] as const,
  artwork: ['icons', 'action', 'title', 'orbit', 'pilot', 'ship'],
  font: { hint: 29, small: 30, value: 37, action: 60, heading: 62, score: 98 },
  button: { width: 444, height: 132, press: 8, labelOffset: 40, gap: 16, shadow: 12, radius: 45 },
  tool: { size: 96, icon: 52, pressScale: 0.91 },
  menu: {
    top: 90, inset: 42, recordWidth: 228, recordHeight: 84, recordIcon: 56,
    recordOffset: 49, labelOffset: 85, labelSize: 24, recordGap: 16, maxValueWidth: 128,
    titleY: 317, orbitY: 678, playY: 978, endlessY: 1112, tipY: 1206, tipX: 33, tap: 46,
    pilotScale: 0.85, drift: 10, duration: 1650, tilt: 4,
  },
  hud: {
    y: 113, left: 135, right: GAME_W - 135, width: 212, height: 80,
    iconOffset: 66, icon: 50, numberOffset: 28, labelY: 51, scoreY: 128,
    maxScoreWidth: 222, maxValueWidth: 122, zoneY: 1112,
    /** Zemindeki ilerleme çubuğu ve altındaki "Sonraki: ..." yazısı */
    barY: 1166, barWidth: 440, barHeight: 22, barInset: 4, nextY: 1218,
    /** Bölgeye girerken koridorda beliren büyük başlık (ms) */
    bannerY: 560, bannerPadX: 44, bannerHeight: 108, bannerHold: 1300, bannerFade: 300,
    /** Etkin güçlendirme simgeleri (tavan şeridinin altı); bitmeden powerWarn sn önce yanıp söner */
    powerY: 205, powerX: 60, powerGap: 64, powerScale: 0.7, powerWarn: 1,
  },
  result: {
    pilotY: 292, pilotScale: 0.54, titleY: 447, labelY: 548, scoreY: 632,
    statsY: 751, offset: 118, retryY: 920, menuY: 1073, menuHeight: 100, menuWidth: 328,
    homeOffset: 102, textOffset: 31, homeSize: 44, linkGap: 14, duration: 260, scoreScale: 0.6, maxScoreWidth: 550,
  },
  /** İlk açılıştaki gemi çakılma sahnesi. Süreler ms. */
  intro: {
    /** Gemi ekran dışından buraya düşer */
    startX: -180, startY: -220, startAngle: 38,
    crashX: 390, crashY: 900, fall: 1150, settleAngle: 16, shipScale: 0.62,
    /** Etrafa saçılan yıldız parçaları */
    shards: 8, shardMin: 360, shardMax: 640, shardRise: 260, shardDuration: 1000, shardScale: 1.4,
    trailEvery: 18, shake: 320, shakeStrength: 0.02, flash: 180,
    /** Robot gemiden fırlar */
    popDelay: 500, pilotScale: 0.4, pilotX: 300, pilotRise: 200, pilotDuration: 520,
    bubbleY: 560, bubblePadX: 34, bubbleHeight: 84, bubbleDelay: 380,
    hold: 1700, fade: 380, skipY: 1190,
  },
  /** Yol haritası (bölüm seçme). Yol aşağıdan yukarı çıkar. */
  map: {
    gap: 200, sway: 180, swayFreq: 0.95, bottom: 330, top: 330,
    node: 50, escapeNode: 62, path: 26, pathInner: 12,
    header: 186, headerY: 92, total: 220, title: 44,
    stars: 24, starsY: 74, starsGap: 30, pilotScale: 0.3, pilotY: 104, ship: 0.16, shipX: 84,
    zoneLabelHeight: 60, zonePadX: 30, bandAlpha: 0.8, dragThreshold: 12, focus: 0.62,
  },
  /** Bölüm sonu ekranı. Diğer yerleşim UI.result ile ortak. */
  levelDone: { starsY: 590, starScale: 2.4, starGap: 150, starDelay: 180, partY: 512, linkOffset: 160, linkWidth: 280 },
  /** Menü açılışındaki kısa giriş (intro'dan sonra ya da tekrar açılışta). */
  menuEntrance: { drop: 260, rise: 220, duration: 620, stagger: 120 },
};
