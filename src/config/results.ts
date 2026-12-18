export const RESULT_PILOT = {
  floorY: 380, scale: 1.4, fps: 24,
  closeAt: 0.9, tiredEvery: 3,
};

// Her karede robotun zemine göre sabit referans noktası (x, y).
// Sadece sevinç zıplamasında girişten sonraki kareler tekrarlanır.
export const RESULT_CLIPS = {
  shrug:  { width: 172, height: 194, x: 85,  y: 184, last: 35, loop: null },
  close:  { width: 170, height: 200, x: 71,  y: 189, last: 40, loop: null },
  tired:  { width: 240, height: 184, x: 116, y: 174, last: 35, loop: null },
  jump:   { width: 200, height: 224, x: 101, y: 213, last: 80, loop: 45, still: 18 },
  trophy: { width: 222, height: 208, x: 111, y: 198, last: 64, loop: null },
  flip:   { width: 206, height: 232, x: 103, y: 221, last: 53, loop: null },
} as const;

export type Reaction = keyof typeof RESULT_CLIPS;
