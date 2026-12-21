// iOS/Android uygulamasında kayıtların kalıcı kopyası (Capacitor Preferences).
// WebView'in localStorage'ı yer darlığında sistem tarafından silinebilir; oyun yine
// localStorage'dan okur, her yazma ayrıca yerel depoya yansıtılır. Tarayıcıda hiçbir şey yapmaz.

import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

/** Oyunun kayıt anahtarlarının ortak öneki */
const PREFIX = 'ty-';
const native = Capacitor.isNativePlatform();

/** Bir kaydı yerel depoya da yazar (sonucu beklenmez). */
export function mirror(key: string, value: string): void {
  if (native) void Preferences.set({ key, value }).catch(() => undefined);
}

/**
 * Açılışta, oyun başlamadan çağrılır: localStorage'da olmayan kayıtları yerel depodan geri yükler,
 * yerel depoda olmayanları oraya kopyalar (uygulamanın ilk sürümünden kalan kayıtlar için).
 */
export async function restoreSave(): Promise<void> {
  if (!native) return;
  try {
    const { keys } = await Preferences.keys();
    const stored = new Set(keys);
    for (const key of keys) {
      if (!key.startsWith(PREFIX) || localStorage.getItem(key) !== null) continue;
      const { value } = await Preferences.get({ key });
      if (value !== null) localStorage.setItem(key, value);
    }
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const value = key === null ? null : localStorage.getItem(key);
      if (key?.startsWith(PREFIX) && value !== null && !stored.has(key)) mirror(key, value);
    }
  } catch {
    /* Yerel depo yoksa localStorage ile devam edilir. */
  }
}
