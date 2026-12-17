import { PATTERN_IDS, PatternId, POWER, PowerKind } from '../config';

/**
 * Geliştirici modu ayarları. Yalnızca geliştirme sunucusunda (`npm run dev`) ve adreste
 * `?dev` varken açılır; üretim derlemesinde DEV_MODE her zaman undefined olur.
 *
 * Adres parametreleri (hepsi isteğe bağlı, & ile birleştirilir):
 *   god                 ölümsüz başla (G tuşu da açar/kapatır)
 *   box                 çarpışma kutularını göster (B tuşu)
 *   level=crystal-3     menüyü atlayıp bu bölümü başlat
 *   endless             menüyü atlayıp sonsuz modu başlat
 *   pattern=saw,bouncer yalnızca bu engel desenleri gelsin
 *   speed=0.5           hız çarpanı (+ / - tuşları)
 *   power=shield,magnet başta bu güçlendirmeleri ver (1 / 2 / 3 tuşları)
 * Örnek: http://localhost:5173/?dev&level=ice-1&pattern=stalactite&god&box
 */
export interface DevMode {
  god: boolean;
  boxes: boolean;
  levelId?: string;
  endless: boolean;
  patterns?: Partial<Record<PatternId, number>>;
  speed: number;
  powers: PowerKind[];
}

function list(value: string | null): string[] {
  return (value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
}

function parse(params: URLSearchParams): DevMode {
  const patternIds = list(params.get('pattern')).filter((p): p is PatternId =>
    (PATTERN_IDS as readonly string[]).includes(p));
  const speed = Number(params.get('speed'));
  return {
    god: params.has('god'),
    boxes: params.has('box'),
    levelId: params.get('level') ?? undefined,
    endless: params.has('endless'),
    patterns: patternIds.length ? Object.fromEntries(patternIds.map((p) => [p, 1])) : undefined,
    speed: Number.isFinite(speed) && speed > 0 ? speed : 1,
    powers: list(params.get('power')).filter((p): p is PowerKind =>
      (POWER.kinds as readonly string[]).includes(p)),
  };
}

export const DEV_MODE: DevMode | undefined =
  import.meta.env.DEV && new URLSearchParams(location.search).has('dev')
    ? parse(new URLSearchParams(location.search))
    : undefined;
