import type Phaser from 'phaser';
import { GAME_W, RESULT_CLIPS, RESULT_PILOT, UI, type Reaction } from '../config';
import { reducedMotion } from './elements';

const textureKey = (name: string) => `result-${name}`;

/** Sonuç sahneleri birbirini dışlar. Bellekte yalnızca son tepkinin karelerini tut. */
export function loadResultPilot(scene: Phaser.Scene, name: Reaction) {
  const key = textureKey(name);
  if (scene.textures.exists(key)) return;
  for (const other of Object.keys(RESULT_CLIPS)) {
    const oldKey = textureKey(other);
    if (scene.textures.exists(oldKey)) scene.textures.remove(oldKey);
  }
  const { width, height, last } = RESULT_CLIPS[name];
  scene.load.spritesheet(key, `ui/results/${name}.webp`, {
    frameWidth: width, frameHeight: height, endFrame: last,
  });
}

export function showResultPilot(scene: Phaser.Scene, name: Reaction) {
  const key = textureKey(name);
  if (!scene.textures.exists(key)) {
    scene.add.image(GAME_W / 2, UI.result.pilotY, 'pilot').setScale(UI.result.pilotScale);
    return;
  }
  const clip = RESULT_CLIPS[name];
  const { floorY, scale, fps } = RESULT_PILOT;
  const pilot = scene.add.sprite(GAME_W / 2, floorY, key)
    .setOrigin(clip.x / clip.width, clip.y / clip.height).setScale(scale);
  if (reducedMotion()) {
    pilot.setFrame(clip.loop === null ? clip.last : clip.still);
    return;
  }

  const { loop, last } = clip;
  const frames = (start: number, end: number) => scene.anims.generateFrameNumbers(key, { start, end });
  pilot.anims.create({
    key: 'intro', frames: frames(0, loop === null ? last : loop - 1), frameRate: fps,
  });
  pilot.play('intro');
  if (loop !== null) {
    pilot.anims.create({ key: 'hop', frames: frames(loop, last), frameRate: fps, repeat: -1 });
    pilot.chain('hop');
  }
}
