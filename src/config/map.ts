/** Harita konumları sanal ekranda, animasyon süreleri ms. */
export const MAP = {
  worlds: [
    { name: 'Kumora', x: 168, y: 974, size: 216, bend: 54 },
    { name: 'Kristalya', x: 551, y: 703, size: 204, bend: -67 },
    { name: 'Mantaros', x: 174, y: 459, size: 204, bend: 52 },
    { name: 'Buzora', x: 556, y: 256, size: 202, bend: 0 },
  ],
  islands: [
    { x: 211, y: 1065, bend: 126, footX: 38, footY: -16 },
    { x: 510, y: 875, bend: -115, footX: 47, footY: -14 },
    { x: 237, y: 606, bend: 87, footX: 0, footY: 25 },
    { x: 526, y: 438, bend: -104, footX: 37, footY: -21 },
    { x: 208, y: 292, bend: 0, footX: 55, footY: -15 },
  ],
  atlas: { worlds: 360, islandW: 300, islandH: 240, skyW: 360, skyH: 640, glyph: 128 },
  header: {
    y: 71, backX: 64, backSize: 78, arrow: 44, center: 313, width: 366, size: 66,
    angle: -4, edge: 6, shadow: 11, stroke: 9, mint: 0x57dfd7,
    counterX: 610, counterW: 174, height: 64, starX: 558, countX: 631, star: 40, font: 33,
  },
  route: {
    dash: 12, gap: 11, width: 6, active: 0x68f9eb, idle: 0x99cedd, alpha: .61,
    stops: [.36, .66], mini: .22, miniY: 3, shipSize: .19, shipX: -24, shipY: -109,
    shipAngle: -18, nameSize: 30, nameOffset: 108, lock: 46, hit: 254,
    launchX: 810, launchY: -56, flightLift: 66,
  },
  node: {
    width: 200, height: 160, originY: 103, badgeW: 60, badgeH: 42, font: 34, lockX: 49, lock: 36,
    starsY: 29, invertedStars: -36, gap: 27, star: 24, trayW: 90, trayH: 32, empty: 0x597992, nStars: 3,
    robot: .69, foot: 90 / 96, arrowsX: 77, arrowsY: 78, arrowsSize: 39,
    wreckX: -41, wreckY: -39, wreckScale: .2, wreckAngle: 27,
  },
  motion: {
    drift: 6, period: 1660, stagger: 151, nudge: 8, shake: 52, dim: .55, press: .95,
    zoom: 3.7, zoomTime: 430, fade: 175, enter: 230, bounce: 112, squat: .78,
    jump: 780, height: 128, flipHeight: 39, pause: 275, flight: 1190, start: 175, turn: 180,
    starDelay: 85, starPop: 245, focus: 1.09, follow: 29,
  },
};
