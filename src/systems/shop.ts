import { SHOP, ShopItem, ShopSlot, ZONES } from '../config';
import { addOwned, getEquipped, getOwned, getWallet, setEquipped, spendStars } from '../utils/wallet';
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
  return getWallet() >= item.price ? 'buyable' : 'poor';
}

/** Alınabilirse yıldızı düşer, ürünü verir ve hemen giydirir. Başarılıysa true. */
export function buy(item: ShopItem): boolean {
  if (itemState(item) !== 'buyable' || !spendStars(item.price)) return false;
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
