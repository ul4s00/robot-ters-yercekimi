import { GAME_W } from './game';

/** Arayüz yerleşimi 720×1280 sanal ekrana göre. */
export const UI = {
  ink: 0x061b32,
  rim: 0x33818b,
  border: 3,
  iconSize: 64,
  pilotAngle: 0,
  icons: ['cup', 'sound', 'mute', 'play', 'retry', 'home', 'tap', 'count', 'pause', 'vibrate', 'still'] as const,
  artwork: ['icons', 'action', 'title', 'orbit', 'ship', 'standing', 'space', 'worlds', 'islands', 'mapIcons', 'horizons'],
  font: { hint: 29, small: 30, value: 37, action: 60, heading: 62, score: 98 },
  button: { width: 444, height: 132, press: 8, labelOffset: 40, gap: 16, shadow: 12, radius: 45 },
  tool: { size: 96, icon: 52, pressScale: 0.91 },
  /** Geçici dişli simgesi (Codex simgesi gelene kadar) */
  gear: { teeth: 8, toothDistance: 17, tooth: 6, radius: 17, hole: 7 },
  /** Geçici çizim simgeleri (Codex/GPT simgeleri gelince icons.svg kareleriyle değişecek) */
  glyph: { line: 6, infinityWidth: 22, infinityHeight: 12, steps: 40, sheetWidth: 36, sheetHeight: 44, sheetRadius: 7, check: 5, rows: 3, rowGap: 11 },
  menu: {
    top: 90, inset: 42, recordWidth: 214, recordHeight: 84, recordIcon: 56,
    recordOffset: 49, labelOffset: 85, labelSize: 24, recordGap: 16, maxValueWidth: 112,
    titleY: 317, orbitY: 664, playY: 934,
    pilotScale: 1, pilotAngle: 0, pilotWidth: 600, drift: 8, duration: 1850, tilt: 2,
    /** Sağ üst: ayarlar düğmesi, yıldız bakiyesi ve solunda elmas bakiyesi */
    walletWidth: 150, walletGap: 16, walletIconOffset: 40, walletIcon: 46, walletPad: 22, walletMax: 70,
    gemWidth: 128, gemGap: 12, gemIcon: 44,
    /** Oyna'nın altındaki ikon düğmeleri sırası (düzen A) */
    dockY: 1118, dockSpacing: 150, dockSize: 108, dockIcon: 56, dockLabelGap: 20, dockLabelSize: 25,
    /** Henüz hazır olmayan düğme soluk görünür, dokununca "Yakında" yazar */
    dockSoonAlpha: 0.45, badge: 14, soonHold: 1200, soonRise: 40,
  },
  hud: {
    y: 97, left: 116, right: GAME_W - 196, width: 212, height: 80,
    iconOffset: 66, icon: 50, numberOffset: 28, labelY: 49, scoreY: 112,
    scoreSize: 78, sideSize: 48, glyph: 60, gap: 10, titleWidth: 560, titleSize: 30, targetSize: 27,
    maxScoreWidth: 222, maxValueWidth: 122, zoneY: 1116,
    /** Zemindeki ilerleme çubuğu ve altındaki "Sonraki: ..." yazısı */
    barY: 1158, barWidth: 380, barHeight: 18, barStroke: 2, nextY: 1198, mint: 0x42f6d5,
    /** Bölgeye girerken koridorda beliren büyük başlık (ms) */
    bannerY: 560, bannerPadX: 44, bannerHeight: 108, bannerHold: 1300, bannerFade: 300,
    /** Hiç bölüm bitirmemiş oyuncuya ilk çevirmeye kadar gösterilen ipucu */
    tutorialIcon: 56, tutorialGap: 14, tutorialPulse: 1.2, tutorialBeat: 420,
    /** İpucu kapsülü: yeri (bölge başlığının altında), yüksekliği, yazı boyu, en geniş yazı */
    hintY: 700, hintHeight: 92, hintSize: 34, hintWidth: 560,
    /** Sağ üstteki durdurma düğmesi: görünen kapsül, simge ve dokunma alanı */
    pauseX: GAME_W - 58, pauseSize: 80, pauseIcon: 46, pauseHit: 116,
    /** Etkin güçlendirme simgeleri (tavan şeridinin altı); bitmeden powerWarn sn önce yanıp söner */
    powerY: 163, powerX: 60, powerGap: 64, powerScale: 0.7, powerWarn: 1,
  },
  result: {
    pilotY: 292, pilotScale: 0.54, titleY: 447, labelY: 548, scoreY: 632,
    statsY: 751, offset: 118, retryY: 920, menuY: 1073, menuHeight: 100, menuWidth: 328,
    homeOffset: 102, textOffset: 31, homeSize: 44, linkGap: 14, duration: 260, scoreScale: 0.6, maxScoreWidth: 550,
    /** Sonsuz modda yıldızla devam varken Tekrar ve Ana menü aşağı kayar; yıldız yetmezse altta ipucu çıkar */
    continueRetryY: 1048, continueMenuY: 1160, continueHintY: 1180,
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
  /** Yıldız mağazası (Codex tasarımı: designs/pending/shop/shop.md, 720×1280). Çizimler public/ui/shop/. */
  shop: {
    art: ['backdrop', 'title', 'card', 'cardWorn', 'tabHat', 'tabPaint', 'tick'],
    headerY: 69, backX: 67, backSize: 76, backIcon: 52,
    walletX: 614, walletWidth: 154, walletHeight: 70, walletIconX: 576, walletIcon: 51, walletRight: 674,
    /** Elmas bakiyesi ve "1 elmas → 20 yıldız" düğmesi: önizlemenin sağında, yıldız bakiyesinin altında */
    gemY: 270, exchangeX: 602, exchangeY: 350, exchangeWidth: 184, exchangeHeight: 62, exchangeIcon: 32, exchangeFont: 26, exchangeGap: 6,
    tabsY: 173, tabsWidth: 510, tabsHeight: 82, tabWidth: 253, tabHeight: 80, tabIconOffset: -62, tabLabelOffset: 22, tabFont: 30,
    dark: 0x09253a,
    /** Kart çizimi gölgesiyle birlikte kartın 2 px solundan başlar */
    cardShadow: 2,
    /** Robot önizlemesi: duruş çiziminin merkezi ve ölçeği */
    preview: { x: 355, y: 430, scale: 0.615 },
    /** Kart ızgarası (iki sekmede aynı): sol üst, kart boyutu, aralıklar */
    grid: { x: 30, y: 655, width: 208, height: 278, gapX: 18, gapY: 20, columns: 3 },
    /** Kart içi (kartın sol üstüne göre). Renk kartında robot, ad ve düğme aşağıdadır. */
    card: {
      itemY: 79, itemScale: 1.08, nameY: 173, nameFont: 27, nameWidth: 190, pillY: 230, pillWidth: 172, pillHeight: 58,
      tickRadius: 15, tickScale: 0.8, tickColor: 0x62ffe6, statusFont: 28, priceIcon: 38, priceGap: 8,
      wornStroke: 0x339f9d, wornLine: 2, buyStroke: 0xefa832, buyLine: 2.5, poorStroke: 0x21435a, poorAlpha: 0.62, lockedAlpha: 0.84,
      lockWidth: 184, lockHeight: 70, lockRadius: 24, lockIcon: 30, lockFont: 21, lockColor: 0xb5d7e0, lockGap: 6, lockPad: 10,
      giveWidth: 174, giveHeight: 66,
    },
    /** Renk kartında şapka yerine o renkteki robot */
    colorCard: { robotY: 84, robotScale: 0.28 },
  },
  /** Ayarlar (menünün üstünde açılır) */
  /** Görevler ekranı: üstte günlük seri (7 gün), altında bugünün 3 görevi */
  quests: {
    dim: 0.9, titleY: 150, streakLabelY: 240, streakY: 352, daySpacing: 92, daySize: 78, dayNumberY: -62,
    dayLabelSize: 22, dayRewardSize: 22, dayRewardGap: 3,
    /** Gün rozetleri (Codex, ui/streak/*.svg): 156×156 çizimde rozet 128 px, oyunda 78 px görünsün diye 95 px gösterilir */
    dayArt: ['day', 'dayToday', 'dayClaimed', 'daySpecial'], dayArtSize: 95, dayArtPx: 156, streakButtonY: 485, streakNoteSize: 27,
    listLabelY: 610, listY: 705, rowGap: 142, rowWidth: 640, rowHeight: 130, pad: 34, textY: -22, textSize: 30,
    barY: 28, barWidth: 380, barHeight: 16, barRadius: 8, countGap: 16, countSize: 24,
    claimWidth: 132, claimHeight: 64, claimSize: 30, rewardIcon: 34, rewardGap: 8,
    noteY: 1092, doneY: 1180, popRise: 70, popHold: 900, gemLine: 20,
    rescueY: 462, rescueWidth: 400, rescueNoteY: 410, skipY: 528,
  },
  /** Başarımlar ekranı: 11 satır, sağda bronz/gümüş/altın madalyalar */
  achievements: {
    dim: 0.92, titleY: 130, listY: 230, rowGap: 82, rowWidth: 660, rowHeight: 74, pad: 28,
    nameY: -14, nameSize: 26, infoY: 17, infoSize: 20,
    medal: 36, medalGap: 46, shine: 0.55, lockedAlpha: 0.45, pulse: 1.15, pulseTime: 500,
    claimWidth: 128, claimHeight: 50, claimSize: 24, claimIcon: 26, claimIconGap: 6, claimGap: 14,
    doneY: 1185, popRise: 60, popHold: 800,
  },
  settings: { dim: 0.85, titleY: 380, listY: 540, rowGap: 124, rowWidth: 600, rowHeight: 100, pad: 40, iconX: 62, icon: 52, labelX: 112, doneY: 900 },
  /** Duraklatma ekranı ve devam ederken 3-2-1 geri sayımı (ms). */
  pause: {
    dim: 0.78, titleY: 420, labelY: 510, resumeY: 690, restartY: 850, menuY: 970,
    countY: 600, countSize: 220, countFrom: 3, step: 500, pop: 1.6,
  },
  /** Bölüm sonu ekranı. Diğer yerleşim UI.result ile ortak. */
  levelDone: { starsY: 590, starScale: 2.4, starGap: 150, starDelay: 180, partY: 512, linkOffset: 160, linkWidth: 280 },
  /** Menü açılışındaki kısa giriş (intro'dan sonra ya da tekrar açılışta). */
  menuEntrance: { drop: 260, rise: 220, duration: 620, stagger: 120 },
};
