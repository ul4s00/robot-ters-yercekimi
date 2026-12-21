// Yıldız cüzdanı, satın alınan ve giyilen ürünler, kayıt sürümü.
// localStorage bazı tarayıcılarda (gizli mod, iframe) hata fırlatabilir; her zaman try/catch.

import { SHOP, SHOP_SLOTS, ShopSlot } from '../config';
import { getProgress } from './storage';
import { mirror } from './persist';

const VERSION_KEY = 'ty-save-version';
const WALLET_KEY = 'ty-wallet';
const OWNED_KEY = 'ty-owned';
const EQUIPPED_KEY = 'ty-equipped';
const GEMS_KEY = 'ty-gems';
/** Kayıt biçimi değişince artır ve migrateSave'e bir adım ekle. */
const SAVE_VERSION = 1;

// Depolama kapalıysa değerler bu oturumda geçerli kalsın.
const session = new Map<string, string>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? session.get(key) ?? null;
  } catch {
    return session.get(key) ?? null;
  }
}

function write(key: string, value: string): void {
  session.set(key, value);
  try {
    localStorage.setItem(key, value);
    mirror(key, value);
    session.delete(key);
  } catch {
    /* Oturumda saklanır. */
  }
}

function readJson(key: string): unknown {
  try {
    return JSON.parse(read(key) ?? 'null');
  } catch {
    return null;
  }
}

/**
 * Açılışta bir kez çağrılır. Sürüm 0 (cüzdandan önceki kayıtlar): bitirilmiş her bölüm için hoş geldin yıldızı.
 * Kayıt oyunun bildiğinden yeniyse dokunulmaz.
 */
export function migrateSave(): void {
  let version = Number(read(VERSION_KEY)) || 0;
  if (version >= SAVE_VERSION) return;
  if (version === 0) {
    const finished = Object.keys(getProgress()).length;
    if (finished > 0 && read(WALLET_KEY) === null) write(WALLET_KEY, String(finished * SHOP.welcomePerLevel));
    version = 1;
  }
  write(VERSION_KEY, String(version));
}

export function getWallet(): number {
  return Math.max(0, Math.floor(Number(read(WALLET_KEY)) || 0));
}

export function getGems(): number {
  return Math.max(0, Math.floor(Number(read(GEMS_KEY)) || 0));
}

export function addGems(count: number): void {
  if (count > 0) write(GEMS_KEY, String(getGems() + Math.floor(count)));
}

/** Yeterli elmas varsa harcar ve true döner. */
export function spendGems(count: number): boolean {
  const gems = getGems();
  if (count < 0 || gems < count) return false;
  write(GEMS_KEY, String(gems - count));
  return true;
}

/** Koşuda toplanan yıldızları cüzdana ekler (iki modda da). */
export function addStars(count: number): void {
  if (count > 0) write(WALLET_KEY, String(getWallet() + Math.floor(count)));
}

/** Yeterli yıldız varsa harcar ve true döner. */
export function spendStars(count: number): boolean {
  const wallet = getWallet();
  if (count < 0 || wallet < count) return false;
  write(WALLET_KEY, String(wallet - count));
  return true;
}

/** Satın alınmış ürün kimlikleri. Katalogda olmayanlar yok sayılır. */
export function getOwned(): Set<string> {
  const raw = readJson(OWNED_KEY);
  const known = new Set(SHOP.items.map((i) => i.id));
  return new Set(Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string' && known.has(id)) : []);
}

export function addOwned(id: string): void {
  const owned = getOwned();
  owned.add(id);
  write(OWNED_KEY, JSON.stringify([...owned]));
}

/** Tür → giyilen ürün kimliği. Sahip olunmayan ya da türü tutmayan kayıtlar yok sayılır. */
export function getEquipped(): Partial<Record<ShopSlot, string>> {
  const raw = readJson(EQUIPPED_KEY);
  const out: Partial<Record<ShopSlot, string>> = {};
  if (typeof raw !== 'object' || raw === null) return out;
  const owned = getOwned();
  for (const slot of SHOP_SLOTS) {
    const id = (raw as Record<string, unknown>)[slot];
    const item = SHOP.items.find((i) => i.id === id);
    if (item && item.slot === slot && owned.has(item.id)) out[slot] = item.id;
  }
  return out;
}

export function setEquipped(equipped: Partial<Record<ShopSlot, string>>): void {
  write(EQUIPPED_KEY, JSON.stringify(equipped));
}
