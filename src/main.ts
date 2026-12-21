import Phaser from 'phaser';
import { Capacitor } from '@capacitor/core';
// Rubik uygulamanın içinde (internetsiz de çalışsın); Türkçe harfler latin-ext'te.
import '@fontsource/rubik/latin-500.css';
import '@fontsource/rubik/latin-ext-500.css';
import '@fontsource/rubik/latin-800.css';
import '@fontsource/rubik/latin-ext-800.css';
import { restoreSave } from './utils/persist';
import { sfx } from './utils/sfx';
import { GAME_H, GAME_W } from './config';
import { migrateSave } from './utils/wallet';
import { BootScene } from './scenes/BootScene';
import { IntroScene } from './scenes/IntroScene';
import { MenuScene } from './scenes/MenuScene';
import { PlanetScene } from './scenes/PlanetScene';
import { MapScene } from './scenes/MapScene';
import { LevelCompleteScene } from './scenes/LevelCompleteScene';
import { GameScene } from './scenes/GameScene';
import { GameOverScene } from './scenes/GameOverScene';
import { PauseScene } from './scenes/PauseScene';
import { ShopScene } from './scenes/ShopScene';
import { SettingsScene } from './scenes/SettingsScene';
import { QuestsScene } from './scenes/QuestsScene';
import { AchievementsScene } from './scenes/AchievementsScene';

async function start() {
  await restoreSave();
  sfx.reload();
  migrateSave();
  // Metinler doğru fontla çizilsin diye fontu bekle (en fazla 1.5 sn).
  try {
    await Promise.race([
      Promise.all([document.fonts.load('800 40px Rubik'), document.fonts.load('500 20px Rubik')]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {
    /* font yüklenemezse sistem fontu kullanılır */
  }

  new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: GAME_W,
    height: GAME_H,
    transparent: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: { activePointers: 2 },
    scene: [BootScene, IntroScene, MenuScene, PlanetScene, MapScene, LevelCompleteScene, GameScene, GameOverScene, PauseScene, ShopScene, SettingsScene, QuestsScene, AchievementsScene],
  });
}

start();

// Web yayınında çevrimdışı önbellek (ana ekrana eklenen oyun internetsiz de açılır).
// Uygulamada gerekmez: dosyalar zaten paketin içinde.
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => undefined);
}
