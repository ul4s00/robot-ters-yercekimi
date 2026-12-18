import Phaser from 'phaser';
import type { PauseData } from '../scenes/PauseScene';

/**
 * Koşuyu duraklatma: ESC/P tuşu, uygulamanın arka plana geçmesi (arama, ana ekran)
 * ve pencerenin odağı kaybetmesi Pause sahnesini açar. Android geri tuşu da ileride bunu çağırır.
 * canPause false iken (ölüm, bölüm sonu, ölçüm botu) hiçbir şey yapılmaz. Dönen işlev elle duraklatır.
 */
export function bindPause(scene: Phaser.Scene, data: PauseData, canPause: () => boolean): () => void {
  const pause = () => {
    if (!canPause() || !scene.scene.isActive()) return;
    scene.scene.launch('Pause', data);
    scene.scene.pause();
  };
  for (const key of ['ESC', 'P']) scene.input.keyboard?.on(`keydown-${key}`, pause);
  const events = scene.game.events;
  events.on(Phaser.Core.Events.BLUR, pause);
  events.on(Phaser.Core.Events.HIDDEN, pause);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    events.off(Phaser.Core.Events.BLUR, pause);
    events.off(Phaser.Core.Events.HIDDEN, pause);
  });
  return pause;
}
