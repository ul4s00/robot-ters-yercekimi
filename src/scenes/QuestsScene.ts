import Phaser from 'phaser';
import { COLORS, GAME_W, GEMS, STREAK_REWARDS, UI } from '../config';
import { Button } from '../ui/Button';
import { capsule, icon, label, overlayDim } from '../ui/elements';
import { sfx } from '../utils/sfx';
import { QuestView, claimQuest, claimStreak, questText, rescuable, rescueStreak, streak, todayQuests } from '../systems/quests';
import { gem } from '../ui/gem';
import { getGems } from '../utils/wallet';

/** Menünün üstünde açılan görevler ekranı: günlük seri ödülü ve bugünün üç görevi. Tamam menüyü yeniler. */
export class QuestsScene extends Phaser.Scene {
  constructor() {
    super('Quests');
  }

  create() {
    const q = UI.quests;
    const center = GAME_W / 2;
    overlayDim(this, q.dim);
    label(this, center, q.titleY, 'Görevler', UI.font.heading);
    this.streakRow();
    label(this, center, q.listLabelY, 'Bugünün görevleri', UI.font.value, COLORS.cyan);
    todayQuests().forEach((quest, i) => this.questRow(quest, q.listY + i * q.rowGap));
    label(this, center, q.noteY, 'Yeni görevler her gün gece yarısı gelir', UI.font.hint, COLORS.creamDark, '500');
    new Button(this, center, q.doneY, 'Tamam', () => this.scene.stop().stop('Menu').start('Menu', {}));
  }

  /** 7 günlük seri: alınan günler soluk, bugünkü turkuaz çerçeveli; bugün alınmadıysa "Al" düğmesi. */
  private streakRow() {
    const q = UI.quests;
    const center = GAME_W / 2;
    const { day, claimed } = streak();
    label(this, center, q.streakLabelY, 'Günlük ödül', UI.font.value, COLORS.cyan);
    const first = center - ((STREAK_REWARDS.length - 1) * q.daySpacing) / 2;
    STREAK_REWARDS.forEach((reward, i) => {
      const x = first + i * q.daySpacing;
      const n = i + 1;
      const past = n < day || (n === day && claimed);
      // Rozet: alınmış, bugün, 7. gün ya da sıradaki gün.
      const art = past ? 'dayClaimed' : n === day ? 'dayToday' : n === STREAK_REWARDS.length ? 'daySpecial' : 'day';
      this.add.image(x, q.streakY, `streak-${art}`).setDisplaySize(q.dayArtSize, q.dayArtSize);
      // Ödül: küçük sayı ve yanında aynı boyda yıldız, birlikte ortalanır.
      const amount = label(this, 0, q.streakY, String(reward), q.dayRewardSize, COLORS.star);
      const star = icon(this, 0, q.streakY, 'count', q.dayRewardSize);
      const width = amount.width + q.dayRewardGap + star.displayWidth;
      amount.x = x - width / 2 + amount.width / 2;
      star.x = x + width / 2 - star.displayWidth / 2;
      const parts = [
        label(this, x, q.streakY + q.dayNumberY, `${n}. gün`, q.dayLabelSize, COLORS.creamDark, '500'),
        amount, star,
      ];
      if (past) parts.forEach((p) => p.setAlpha(UI.menu.dockSoonAlpha));
    });
    if (claimed) {
      const next = STREAK_REWARDS[day % STREAK_REWARDS.length];
      label(this, center, q.streakButtonY, `Yarın gel: ${next} yıldız`, q.streakNoteSize, COLORS.creamDark, '500');
      return;
    }
    if (rescuable()) return this.rescueRow(center);
    new Button(this, center, q.streakButtonY, `Al · ${STREAK_REWARDS[day - 1]}`, () => {
      const got = claimStreak();
      if (got) this.reward(center, q.streakButtonY, got);
    });
  }

  /** Dün kaçırıldı: "Seriyi kurtar · 3 elmas" ya da kurtarmadan 1. günden başla. */
  private rescueRow(center: number) {
    const q = UI.quests;
    const poor = getGems() < GEMS.rescueCost;
    const face = this.add.graphics().fillStyle(COLORS.gemDark)
      .fillRoundedRect(-q.rescueWidth / 2, -q.claimHeight / 2, q.rescueWidth, q.claimHeight, q.claimHeight / 2);
    const text = label(this, -q.rewardIcon / 2, 0, `Seriyi kurtar · ${GEMS.rescueCost}`, q.claimSize, UI.ink);
    const glyph = gem(this, text.x + text.width / 2 + q.rewardGap + q.rewardIcon / 2, 0, q.rewardIcon);
    const button = this.add.container(center, q.rescueY, [face, text, glyph]).setSize(q.rescueWidth, q.claimHeight)
      .setInteractive({ useHandCursor: true }).setAlpha(poor ? UI.menu.dockSoonAlpha : 1);
    button.on('pointerup', () => {
      if (rescueStreak()) {
        sfx.power();
        this.scene.restart();
      }
    });
    label(this, center, q.rescueNoteY, poor ? 'Elmasın yetmiyor' : 'Dünü kaçırdın!', q.streakNoteSize, COLORS.creamDark, '500');
    label(this, center, q.skipY, 'Kurtarmadan al (1. gün)', q.streakNoteSize, COLORS.cyan)
      .setInteractive({ useHandCursor: true }).on('pointerup', () => {
        const got = claimStreak();
        if (got) this.reward(center, q.skipY, got);
      });
  }

  /** Görev satırı: metin, ilerleme çubuğu; sağda ödül, "Al" ya da alındı işareti. */
  private questRow(quest: QuestView, y: number) {
    const q = UI.quests;
    const left = (GAME_W - q.rowWidth) / 2;
    const right = left + q.rowWidth - q.pad;
    capsule(this, GAME_W / 2, y, q.rowWidth, q.rowHeight);
    label(this, left + q.pad, y + q.textY, questText(quest), q.textSize).setOrigin(0, 0.5);
    const barX = left + q.pad;
    this.add.graphics().fillStyle(COLORS.bg).fillRoundedRect(barX, y + q.barY - q.barHeight / 2, q.barWidth, q.barHeight, q.barRadius)
      .fillStyle(quest.done ? COLORS.star : COLORS.cyan)
      .fillRoundedRect(barX, y + q.barY - q.barHeight / 2, Math.max(q.barHeight, q.barWidth * (quest.value / quest.target)), q.barHeight, q.barRadius);
    label(this, barX + q.barWidth + q.countGap, y + q.barY, `${quest.value}/${quest.target}`, q.countSize, COLORS.creamDark, '500')
      .setOrigin(0, 0.5);

    if (quest.claimed) {
      label(this, right, y, 'Alındı', q.claimSize, COLORS.cyan).setOrigin(1, 0.5);
    } else if (quest.done) {
      this.claimButton(right - q.claimWidth / 2, y, quest);
    } else {
      // Zor görev: yıldızın altında elmas ödülü.
      const line = quest.gems ? q.gemLine : 0;
      const amount = label(this, right, y - line, String(quest.reward), q.claimSize, COLORS.star).setOrigin(1, 0.5);
      icon(this, right - amount.width - q.rewardGap - q.rewardIcon / 2, y - line, 'count', q.rewardIcon);
      if (quest.gems) {
        const gems = label(this, right, y + line, `+${quest.gems}`, q.claimSize, COLORS.gem).setOrigin(1, 0.5);
        gem(this, right - gems.width - q.rewardGap - q.rewardIcon / 2, y + line, q.rewardIcon);
      }
    }
  }

  /** Sarı "Al" düğmesi: ödül toplanabilir olduğu için sarı. */
  private claimButton(x: number, y: number, quest: QuestView) {
    const q = UI.quests;
    const face = this.add.graphics().fillStyle(COLORS.star)
      .fillRoundedRect(-q.claimWidth / 2, -q.claimHeight / 2, q.claimWidth, q.claimHeight, q.claimHeight / 2);
    const text = label(this, 0, 0, quest.gems ? 'Al' : `Al · ${quest.reward}`, q.claimSize, UI.ink);
    const button = this.add.container(x, y, [face, text]).setSize(q.claimWidth, q.claimHeight)
      .setInteractive({ useHandCursor: true });
    button.on('pointerup', () => {
      const got = claimQuest(quest.id);
      if (got) this.reward(x, y, got);
    });
  }

  /** "+N" yazısı yükselir, ekran yeniden çizilir. */
  private reward(x: number, y: number, amount: number) {
    const q = UI.quests;
    sfx.win();
    const pop = label(this, x, y, `+${amount}`, UI.font.heading, COLORS.star);
    this.tweens.add({
      targets: pop, y: y - q.popRise, alpha: { start: 1, to: 0 }, duration: q.popHold,
      onComplete: () => this.scene.restart(),
    });
  }
}
