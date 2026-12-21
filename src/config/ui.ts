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
    /** Toplanan yıldızın sayaca uçuşu (ms) ve varınca sayaç simgesinin büyüyüp sönmesi */
    starFly: { pool: 10, size: 44, endSize: 30, duration: 380, depth: 40, pulse: 1.35, pulseTime: 90 },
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
  /**
   * Görevler ve Başarımlar paneli (Codex tasarımı, designs/approved/ekranlar/): mağaranın üstünde kenarlıklı panel,
   * başlık şeridi (ui/panel/head.svg), başlık, alt başlık, sağda resim, ayırıcı çizgiler ve altta "Tamam".
   * Ölçüler tasarımın 1,6 katı (tasarım 390 genişliğinde çizildi).
   */
  panel: {
    dim: 0.78,
    x: 64, y: 59, width: 592, height: 1149, radius: 37, line: 2.4,
    shadowX: 61, shadowY: 67, shadowWidth: 598, shadowHeight: 1152, shadowRadius: 40,
    fill: 0x082639, stroke: 0x2c5769, shadow: 0x031526,
    headX: 65.6, headY: 60.8, headWidth: 589, headHeight: 200, headPx: { width: 589, height: 200 },
    titleX: 94, titleY: 142, titleSize: 58, subtitleX: 98, subtitleY: 203, subtitleSize: 24, subtitleColor: 0xb5dad7,
    /** Başlığın sağındaki resim: Görevler'de robot (pilot), Başarımlar'da kupa */
    robotX: 559, robotY: 159, robotScale: 0.3, cupX: 562, cupY: 158, cupSize: 101,
    ruleX: 90, ruleWidth: 541, ruleY: 261, ruleHeight: 3, rule: 0x245064,
    sectionX: 94, sectionSize: 35, sectionRight: 624, sectionNoteSize: 22,
    muted: 0xacc5c9,
    bottomRuleY: 1083, bottomRuleX: 88, bottomRuleWidth: 544,
    doneY: 1141, doneWidth: 288, doneHeight: 86, doneShadow: 6, doneSize: 34, donePress: 4,
    popRise: 70, popHold: 900,
  },
  /** Görevler ekranı: üstte günlük seri kutusu (7 gün), altında bugünün 3 görevi */
  quests: {
    streakTitleY: 305, listTitleY: 577,
    boxX: 86.4, boxY: 344, boxWidth: 547.2, boxHeight: 171, boxRadius: 26, boxFill: 0x061d30, boxStroke: 0x183e51,
    dayX: 129.6, daySpacing: 76.8, dayLabelY: 377, dayLabelSize: 19, dayY: 432, dayRewardSize: 21, dayRewardGap: 2,
    /** Gün rozetleri (Codex, ui/streak/*.svg, 156×156 çizim) */
    dayArt: ['day', 'dayToday', 'dayClaimed', 'daySpecial'], dayArtSize: 83, dayArtPx: 156,
    streakNoteY: 482, streakNoteSize: 21,
    /** Seri "Al" / kurtarma düğmeleri kutunun alt satırında */
    pillHeight: 46, pillSize: 24, pillIcon: 24, pillGap: 6, claimWidth: 220, rescueWidth: 270, rescueX: 250, skipX: 492,
    listY: 614.4, rowGap: 131.2, rowX: 86.4, rowWidth: 547.2, rowHeight: 116.8, rowRadius: 21, rowFill: 0x103449,
    textX: 110, textY: 37, textSize: 27,
    barX: 110.4, barY: 83, barWidth: 270, barHeight: 9.6, barFill: 0x051a30, countX: 363, countSize: 21,
    dividerX: 502.4, dividerY: 19, dividerHeight: 78, divider: 0x275062,
    rewardRight: 606, rewardIcon: 30, rewardGap: 10, rewardSize: 27, gemLine: 21, gemSize: 22, gemColor: 0x92e4ee,
    claimPillWidth: 104, claimPillX: 568,
    noteY: 1036, noteSize: 21,
  },
  /** Başarımlar ekranı: kaydırılan madalya listesi (11 satır, 7'si görünür) */
  achievements: {
    titleY: 305,
    boxX: 86.4, boxY: 344, boxWidth: 547.2, boxHeight: 715, boxRadius: 24, boxFill: 0x0c2e42,
    rowHeight: 102.4, nameX: 112, nameY: 34, nameSize: 27, infoY: 63, infoSize: 21,
    separatorX: 112, separatorWidth: 486, separator: 0x234355,
    medalX: [477, 526, 576], medalY: 46, medalScale: 1.6, pulse: 1.12, pulseTime: 500,
    claimX: 392, claimWidth: 118, claimHeight: 44, claimSize: 22, claimIcon: 22, claimIconGap: 5,
    trackX: 621, trackY: 371, trackWidth: 3.2, trackHeight: 650, track: 0x15394c, thumb: 0x426575,
    /** Parmak bu kadar oynarsa dokunma değil kaydırma sayılır */
    dragSlop: 12,
  },
  settings: { dim: 0.85, titleY: 380, listY: 540, rowGap: 124, rowWidth: 600, rowHeight: 100, pad: 40, iconX: 62, icon: 52, labelX: 112, doneY: 900,
    /** Altta gizlilik bağlantısı ve sürüm yazısı; bağlantının dokunma alanı yazıdan geniş */
    privacyY: 1030, versionY: 1095, linkPad: 24 },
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
