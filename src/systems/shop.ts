import { GEMS, SHOP, ShopItem, ShopSlot, ZONES } from '../config';
import { addOwned, addStars, getEquipped, getGems, getOwned, getWallet, setEquipped, spendGems, spendStars } from '../utils/wallet';
import { isZoneComplete } from './levels';

/**
 * Bir ürünün mağazadaki durumu:
 * owned: alındı (worn: şu an giyiliyor) · locked: bölge bitmedi · poor: yıldız yetmiyor · buyable: alınabilir
 */
export type ItemState = 'worn' | 'owned' | 'locked' | 'poor' | 'buyable';

export function shopItem(id: string): ShopItem | undefined {
  return SHOP.items.find((i) => i.id === id);
}

export function itemState(item: ShopItem): ItemState {
  if (item.basic) return getEquipped()[item.slot] === undefined ? 'worn' : 'owned';
  if (getOwned().has(item.id)) return getEquipped()[item.slot] === item.id ? 'worn' : 'owned';
  const zone = item.unlock === undefined ? -1 : ZONES.findIndex((z) => z.id === item.unlock);
  if (zone >= 0 && !isZoneComplete(zone)) return 'locked';
  const balance = item.currency === 'gem' ? getGems() : getWallet();
  return balance >= item.price ? 'buyable' : 'poor';
}

/** Alınabilirse yıldızı düşer, ürünü verir ve hemen giydirir. Başarılıysa true. */
export function buy(item: ShopItem): boolean {
  if (itemState(item) !== 'buyable') return false;
  if (!(item.currency === 'gem' ? spendGems(item.price) : spendStars(item.price))) return false;
  addOwned(item.id);
  equip(item);
  return true;
}

/** Sahip olunan ürünü giydirir; zaten giyiliyorsa çıkarır. */
export function equip(item: ShopItem): void {
  const equipped = getEquipped();
  if (item.basic) delete equipped[item.slot];
  else if (!getOwned().has(item.id)) return;
  else if (equipped[item.slot] === item.id) delete equipped[item.slot];
  else equipped[item.slot] = item.id;
  setEquipped(equipped);
}

/** Robot çizilirken kullanılır: türe göre giyilen ürün. */
export function worn(slot: ShopSlot): ShopItem | undefined {
  const id = getEquipped()[slot];
  return id === undefined ? undefined : shopItem(id);
}

/** 1 elması yıldıza çevirir (GEMS.exchange). Başarılıysa true. */
export function exchangeGem(): boolean {
  if (!spendGems(1)) return false;
  addStars(GEMS.exchange);
  return true;
}
