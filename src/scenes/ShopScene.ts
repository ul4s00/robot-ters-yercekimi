import Phaser from 'phaser';
import { COLORS, GEMS, HATS, MAP, SHOP, ShopItem, ShopSlot, UI, ZONES, GAME_W } from '../config';
import { wearHat } from '../objects/Hat';
import { paintRobot } from '../systems/outfit';
import { ItemState, buy, equip, exchangeGem, itemState } from '../systems/shop';
import { capsule, icon, label } from '../ui/elements';
import { sfx } from '../utils/sfx';
import { getGems, getWallet } from '../utils/wallet';
import { gem } from '../ui/gem';

/** Shop sahnesine scene.start('Shop', data) ile verilen bilgiler. */
export interface ShopData {
  /** Açık sekme; verilmezse şapkalar */
  slot?: ShopSlot;
}

const TABS: { slot: ShopSlot; title: string; art: string }[] = [
  { slot: 'hat', title: 'Şapka', art: 'shop-tabHat' },
  { slot: 'color', title: 'Renk', art: 'shop-tabPaint' },
];

/**
 * Yıldız mağazası: üstte bakiye ve sekmeler, ortada giyili ürünlerle robot, altta ürün kartları.
 * Karta dokununca ürün alınır (hemen giyilir), giyilir ya da giyiliyse çıkarılır.
 */
export class ShopScene extends Phaser.Scene {
  private busy = false;
  private slot: ShopSlot = 'hat';

  constructor() {
    super('Shop');
  }

  create(data: ShopData) {
    const s = UI.shop;
    const slot = (this.slot = data.slot ?? 'hat');
    this.busy = false;
    this.add.image(0, 0, 'shop-backdrop').setOrigin(0);
    // Uzun ekranlarda oyun alanının dışındaki şeritler mağaza arka planıyla aynı renge boyanır.
    const host = this.game.canvas.parentElement;
    host?.classList.add('shopping');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => host?.classList.remove('shopping'));
    this.add.image(0, 0, 'shop-title').setOrigin(0);

    const back = this.add.container(s.backX, s.headerY, [
      capsule(this, 0, 0, s.backSize, s.backSize),
      this.add.image(0, 0, 'mapIcons', 'back').setDisplaySize(s.backIcon, s.backIcon),
    ]).setSize(s.backSize, s.backSize).setInteractive({ useHandCursor: true });
    back.on('pointerup', () => this.scene.start('Menu'));
    capsule(this, s.walletX, s.headerY, s.walletWidth, s.walletHeight);
    icon(this, s.walletIconX, s.headerY, 'count', s.walletIcon);
    label(this, s.walletRight, s.headerY, String(getWallet()), UI.font.value).setOrigin(1, 0.5);
    capsule(this, s.walletX, s.gemY, s.walletWidth, s.walletHeight);
    gem(this, s.walletIconX, s.gemY, s.walletIcon);
    label(this, s.walletRight, s.gemY, String(getGems()), UI.font.value).setOrigin(1, 0.5);
    this.exchange();

    this.tabs(slot);
    wearHat(this, this.add.image(s.preview.x, s.preview.y, 'pilot').setScale(s.preview.scale));

    const grid = s.grid;
    SHOP.items.filter((item) => item.slot === slot).forEach((item, i) => {
      const x = grid.x + (i % grid.columns) * (grid.width + grid.gapX);
      const y = grid.y + Math.floor(i / grid.columns) * (grid.height + grid.gapY);
      this.card(item, x, y);
    });
  }

  /** "1 elmas → 20 yıldız" düğmesi; elmas yoksa soluk. */
  private exchange() {
    const s = UI.shop;
    const face = this.add.graphics().fillStyle(COLORS.gemDark)
      .fillRoundedRect(-s.exchangeWidth / 2, -s.exchangeHeight / 2, s.exchangeWidth, s.exchangeHeight, s.exchangeHeight / 2);
    const text = label(this, 0, 0, `1 → ${GEMS.exchange}`, s.exchangeFont, UI.ink);
    const left = gem(this, -text.width / 2 - s.exchangeGap - s.exchangeIcon / 2, 0, s.exchangeIcon);
    const right = icon(this, text.width / 2 + s.exchangeGap + s.exchangeIcon / 2, 0, 'count', s.exchangeIcon);
    const button = this.add.container(s.exchangeX, s.exchangeY, [face, left, text, right])
      .setSize(s.exchangeWidth, s.exchangeHeight).setInteractive({ useHandCursor: true })
      .setAlpha(getGems() > 0 ? 1 : UI.menu.dockSoonAlpha);
    button.on('pointerup', () => {
      if (!exchangeGem()) return;
      sfx.power();
      this.scene.restart({ slot: this.slot });
    });
  }

  /** Sekme kapsülü: açık sekme turuncu düğmeyle vurgulanır, diğerine dokununca geçilir. */
  private tabs(slot: ShopSlot) {
    const s = UI.shop;
    const center = GAME_W / 2;
    capsule(this, center, s.tabsY, s.tabsWidth, s.tabsHeight);
    TABS.forEach((tab, i) => {
      const x = center + (i - 0.5) * s.tabWidth;
      const active = tab.slot === slot;
      if (active) this.add.image(x, s.tabsY, 'action').setDisplaySize(s.tabWidth, s.tabHeight);
      // Şapka simgesi koyu çizildi; kapalı sekmede krem boyanır. Palet her iki zeminde okunur.
      const art = this.add.image(x + s.tabIconOffset, s.tabsY, tab.art);
      if (tab.slot === 'hat' && !active) art.setTintFill(COLORS.cream);
      label(this, x + s.tabLabelOffset, s.tabsY, tab.title, s.tabFont, active ? s.dark : COLORS.cream);
      if (active) return;
      this.add.zone(x, s.tabsY, s.tabWidth, s.tabsHeight).setInteractive({ useHandCursor: true })
        .on('pointerup', () => this.scene.restart({ slot: tab.slot }));
    });
  }

  private card(item: ShopItem, x: number, y: number) {
    const s = UI.shop;
    const c = s.card;
    const hat = item.slot === 'hat';
    const grid = s.grid;
    const state = itemState(item);
    const worn = state === 'worn';
    const mid = x + grid.width / 2;
    const bg = worn ? 'shop-cardWorn' : 'shop-card';
    // Kart çizimi gölge için 2 px solda başlar.
    this.add.image(x - s.cardShadow, y, bg).setOrigin(0);

    const art = hat
      ? this.add.image(mid, y + c.itemY, `hatItem-${item.id}`).setDisplaySize(HATS.width * c.itemScale, HATS.height * c.itemScale)
      : this.add.image(mid, y + s.colorCard.robotY, `robot-${item.id}`).setScale(s.colorCard.robotScale);
    if (state === 'locked') art.setAlpha(c.lockedAlpha);
    const name = label(this, mid, y + c.nameY, item.name, c.nameFont);
    name.setScale(Math.min(1, c.nameWidth / name.width));
    this.status(item, state, mid, y + c.pillY);

    this.add.zone(mid, y + grid.height / 2, grid.width, grid.height).setInteractive({ useHandCursor: true })
      .on('pointerup', () => this.choose(item, state));
  }

  /** Kartın altındaki durum: fiyat, Giy, Giyili ya da kilit. */
  private status(item: ShopItem, state: ItemState, x: number, y: number) {
    const c = UI.shop.card;
    const pill = (stroke: number, width: number) => this.add.graphics()
      .fillStyle(UI.ink).fillRoundedRect(x - c.pillWidth / 2, y - c.pillHeight / 2, c.pillWidth, c.pillHeight, c.pillHeight / 2)
      .lineStyle(width, stroke).strokeRoundedRect(x - c.pillWidth / 2, y - c.pillHeight / 2, c.pillWidth, c.pillHeight, c.pillHeight / 2);
    // Simge + yazı ikilisini birlikte ortalar.
    const pair = (glyph: Phaser.GameObjects.Components.Transform & { displayWidth: number }, text: Phaser.GameObjects.Text, gap: number) => {
      const width = glyph.displayWidth + gap + text.displayWidth;
      glyph.x = x - width / 2 + glyph.displayWidth / 2;
      text.x = x + width / 2 - text.displayWidth / 2;
    };
    if (state === 'worn') {
      pill(c.wornStroke, c.wornLine);
      const tick = this.add.circle(0, y, c.tickRadius, c.tickColor);
      const mark = this.add.image(0, y, 'shop-tick').setScale(c.tickScale);
      pair(tick, label(this, 0, y, 'Giyili', c.statusFont, c.tickColor), c.priceGap);
      mark.x = tick.x;
    } else if (state === 'owned') {
      this.add.image(x, y, 'action').setDisplaySize(c.giveWidth, c.giveHeight);
      label(this, x, y, 'Giy', c.statusFont, UI.shop.dark);
    } else if (state === 'locked') {
      this.add.graphics().fillStyle(UI.ink)
        .fillRoundedRect(x - c.lockWidth / 2, y - c.lockHeight / 2, c.lockWidth, c.lockHeight, c.lockRadius);
      // Gezegen adı kısa: "Mantaros bitince".
      const world = MAP.worlds[ZONES.findIndex((z) => z.id === item.unlock)];
      const lock = this.add.image(0, y, 'mapIcons', 'lock').setDisplaySize(c.lockIcon, c.lockIcon);
      const text = label(this, 0, y, `${world?.name ?? 'Bölge'} bitince`, c.lockFont, c.lockColor, '500');
      text.setScale(Math.min(1, (c.lockWidth - c.lockIcon - c.lockGap - c.lockPad * 2) / text.width));
      pair(lock, text, c.lockGap);
    } else {
      const poor = state === 'poor';
      pill(poor ? c.poorStroke : c.buyStroke, c.buyLine);
      const rare = item.currency === 'gem';
      const text = label(this, 0, y, item.price === 0 ? 'Bedava' : String(item.price), c.statusFont, rare ? COLORS.gem : COLORS.star);
      const glyph = rare ? gem(this, 0, y, c.priceIcon) : icon(this, 0, y, 'count', c.priceIcon);
      if (item.price === 0) {
        text.x = x;
        glyph.destroy();
      } else pair(glyph.setAlpha(poor ? c.poorAlpha : 1), text, c.priceGap);
      if (poor) text.setAlpha(c.poorAlpha);
    }
  }

  private choose(item: ShopItem, state: ItemState) {
    if (this.busy) return;
    if (state === 'buyable') {
      if (!buy(item)) return;
      sfx.power();
    } else if (state === 'owned' || state === 'worn') {
      equip(item);
      sfx.pop();
    } else {
      return;
    }
    const slot = item.slot;
    if (slot === 'hat') return this.scene.restart({ slot });
    // Renk değişti: robot dokuları yeni renkle üretilir, sonra ekran yenilenir.
    this.busy = true;
    paintRobot(this, () => this.scene.restart({ slot }));
  }
}
