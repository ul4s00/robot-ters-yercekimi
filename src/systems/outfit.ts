import Phaser from 'phaser';
import { HATS, PLAYER, ROBOT_COLORS, SHOP, UI } from '../config';
import { worn } from './shop';

/** Robot çizimlerinin kaynakları; renk giyilince bu SVG'lerdeki boya kodları değiştirilip yeniden yüklenir. */
const ROBOT_ART = [
  { key: 'robot', text: 'robotSvg', size: () => PLAYER.spriteSize },
  { key: 'robotRun', text: 'robotRunSvg', size: () => ({ width: PLAYER.spriteSize.width * PLAYER.run.frames, height: PLAYER.spriteSize.height }) },
  // Göz kırpma: aynı çizimler, gözler kapalı (Player birkaç saniyede bir kısa süre bunları kullanır)
  { key: 'robotBlink', text: 'robotSvg', blink: true, size: () => PLAYER.spriteSize },
  { key: 'robotRunBlink', text: 'robotRunSvg', blink: true, size: () => ({ width: PLAYER.spriteSize.width * PLAYER.run.frames, height: PLAYER.spriteSize.height }) },
  { key: 'menuPilot', text: 'menuPilotSvg', size: () => ({ width: UI.menu.pilotWidth, height: HATS.baseHeight }) },
  // Giriş ve sonuç ekranlarındaki büyük duruş
  { key: 'pilot', text: 'robotSvg', size: () => ({ width: HATS.baseWidth, height: HATS.baseHeight }) },
] as const;

/** Robot çizimindeki açık gözler (iki dikey turkuaz çizgi ve parıltısı) ve yerine konan kapalı gözler. */
const OPEN_EYES = '<path d="M38 36V44M55 36V44" stroke="#62ffe6" stroke-width="6.4" />';
const EYE_SHINE = '<path d="M38 35.5V37M55 35.5V37" stroke="#e4fffd" stroke-width="3.5" />';
const CLOSED_EYES = '<path d="M34.5 41H41.5M51.5 41H58.5" stroke="#62ffe6" stroke-width="3.2" stroke-linecap="round" />';

/** BootScene.preload içinde: robot SVG metinleri ve şapka çizimleri. */
export function preloadOutfits(scene: Phaser.Scene) {
  scene.load.text('robotSvg', 'ui/pilot.svg');
  scene.load.text('menuPilotSvg', 'ui/menuPilot.svg');
  scene.load.text('robotRunSvg', 'ui/run.svg');
  // Mağaza ekranının parçaları: anahtar 'shop-<ad>'
  for (const name of UI.shop.art) scene.load.svg(`shop-${name}`, `ui/shop/${name}.svg`);
  const size = { width: HATS.width * HATS.resolution, height: HATS.height * HATS.resolution };
  for (const item of SHOP.items) {
    if (item.slot !== 'hat') continue;
    scene.load.svg(`hat-${item.id}`, `ui/shop/${item.id}.svg`, size);
    scene.load.svg(`hatItem-${item.id}`, `ui/shop/${item.id}Item.svg`, size);
  }
}

/** Robot SVG'sini verilen renk eşlemesiyle boyar (renk yoksa olduğu gibi). */
export function paintedSvg(scene: Phaser.Scene, text: string, colorId?: string): string {
  let svg = String(scene.cache.text.get(text));
  const map = colorId === undefined ? undefined : ROBOT_COLORS[colorId];
  for (const [from, to] of Object.entries(map ?? {})) svg = svg.replace(new RegExp(from, 'gi'), to);
  return svg;
}

/**
 * Robot dokularını (robot, robotRun, pilot) giyilen renkle yeniden üretir; bitince done çağrılır.
 * Yeni dokular önce geçici adla yüklenir, sonra eskilerinin yerine geçer: ekrandaki görüntü bozulmaz.
 * extra: aynı yüklemede üretilecek ek dokular (ör. mağaza kartlarındaki renkli robotlar).
 */
export function paintRobot(scene: Phaser.Scene, done: () => void, extra: { key: string; colorId: string }[] = []) {
  const colorId = worn('color')?.id;
  const urls: string[] = [];
  const blob = (svg: string) => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    urls.push(url);
    return url;
  };
  for (const art of ROBOT_ART) {
    let svg = paintedSvg(scene, art.text, colorId);
    if ('blink' in art) svg = svg.replace(OPEN_EYES, CLOSED_EYES).replace(EYE_SHINE, '');
    scene.load.svg(`${art.key}~next`, blob(svg), art.size());
  }
  for (const e of extra) {
    if (!scene.textures.exists(e.key)) scene.load.svg(e.key, blob(paintedSvg(scene, 'robotSvg', e.colorId)), { width: HATS.baseWidth, height: HATS.baseHeight });
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    urls.forEach((url) => URL.revokeObjectURL(url));
    for (const art of ROBOT_ART) {
      if (scene.textures.exists(art.key)) scene.textures.remove(art.key);
      scene.textures.renameTexture(`${art.key}~next`, art.key);
    }
    const { width, height } = PLAYER.spriteSize;
    for (const key of ['robotRun', 'robotRunBlink']) {
      const run = scene.textures.get(key);
      for (let i = 0; i < PLAYER.run.frames; i++) run.add(i, 0, i * width, 0, width, height);
    }
    done();
  });
  scene.load.start();
}
