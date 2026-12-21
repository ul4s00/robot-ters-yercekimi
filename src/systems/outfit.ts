import Phaser from 'phaser';
import { HATS, PLAYER, ROBOT_COLORS, SHOP, UI } from '../config';
import { worn } from './shop';

/** Robot çizimlerinin kaynakları; renk giyilince bu SVG'lerdeki boya kodları değiştirilip yeniden yüklenir. */
const ROBOT_ART = [
  { key: 'robot', text: 'robotSvg', size: () => PLAYER.spriteSize },
  { key: 'robotRun', text: 'robotRunSvg', size: () => ({ width: PLAYER.spriteSize.width * PLAYER.run.frames, height: PLAYER.spriteSize.height }) },
  { key: 'menuPilot', text: 'menuPilotSvg', size: () => ({ width: UI.menu.pilotWidth, height: HATS.baseHeight }) },
  // Giriş ve sonuç ekranlarındaki büyük duruş
  { key: 'pilot', text: 'robotSvg', size: () => ({ width: HATS.baseWidth, height: HATS.baseHeight }) },
] as const;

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
  for (const art of ROBOT_ART) scene.load.svg(`${art.key}~next`, blob(paintedSvg(scene, art.text, colorId)), art.size());
  for (const e of extra) {
    if (!scene.textures.exists(e.key)) scene.load.svg(e.key, blob(paintedSvg(scene, 'robotSvg', e.colorId)), { width: HATS.baseWidth, height: HATS.baseHeight });
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    urls.forEach((url) => URL.revokeObjectURL(url));
    for (const art of ROBOT_ART) {
      if (scene.textures.exists(art.key)) scene.textures.remove(art.key);
      scene.textures.renameTexture(`${art.key}~next`, art.key);
    }
    const run = scene.textures.get('robotRun');
    const { width, height } = PLAYER.spriteSize;
    for (let i = 0; i < PLAYER.run.frames; i++) run.add(i, 0, i * width, 0, width, height);
    done();
  });
  scene.load.start();
}
