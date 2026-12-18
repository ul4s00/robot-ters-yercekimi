/** Koşu sahnesi. Hız çarpanları koşulan mesafeye göre uygulanır. */
export const SCENERY = {
  artwork: ['kumora', 'ridges', 'ledges', 'basalt', 'sandstone', 'runStar', 'puff', 'rubyPillars'],
  // Sütun karesindeki kırmızı gövde. Çevredeki küçük süsler bu ölçüye dahil değil.
  rubyPillar: { frameW: 272, frameH: 576, left: 84, foot: 556, width: 104, height: 540 },
  archTravel: 38, archPeriod: 24000, ridgeSpeed: 0.085, ledgeSpeed: 0.22,
  ridgeInset: 38, ledgeInset: 12,
  pillars: { loop: 960, speed: 0.25, inset: 80, shift: 24 },
  motes: { loop: 768, speed: 0.8, inset: 40, spacing: 169.6 },
  bandHeight: 64, bandWidth: 256, topOffset: 308,
  trail: {
    spacing: 29, behind: 51, lift: 10, duration: 230, drift: -342,
    rise: { min: 38, max: 104 }, scale: { start: 0.94, end: 0.28 },
  },
  ruby: {
    crack: 0x580c18, base: 0x85001d, shadow: 0xab0121, side: 0xd00222,
    face: 0xff1930, light: 0xff5453, glint: 0xfffaff,
  },
};
