import Phaser from 'phaser';
import { COLORS, GEMS, STREAK_REWARDS, UI } from '../config';
import { icon, label } from '../ui/elements';
import { claimPill, panelFrame, panelSection, rewardPop } from '../ui/panel';
import { sfx } from '../utils/sfx';
import { QuestView, claimQuest, claimStreak, questText, rescuable, rescueStreak, streak, todayQuests } from '../systems/quests';
import { gem } from '../ui/gem';
import { getGems } from '../utils/wallet';

/** Menünün üstünde açılan görevler paneli: günlük seri kutusu ve bugünün üç görevi. Tamam menüyü yeniler. */
export class QuestsScene extends Phaser.Scene {
  constructor() {
    super('Quests');
  }

  create() {
    const quests = todayQuests();
    const done = quests.filter((q) => q.done).length;
    panelFrame(this, {
      title: 'Görevler',
      subtitle: `Bugün ${done}/${quests.length} görev tamam`,
      art: 'robot',
      onDone: () => this.scene.stop().stop('Menu').start('Menu', {}),
    });
    this.streakBox();
    panelSection(this, UI.quests.listTitleY, 'Bugünün görevleri');
    const q = UI.quests;
    quests.forEach((quest, i) => this.questRow(quest, q.listY + i * q.rowGap));
    label(this, UI.panel.x + UI.panel.width / 2, q.noteY, 'Yeni görevler gece yarısı gelir', q.noteSize, UI.panel.muted, '700');
  }

  /** Seri kutusu: 7 gün rozeti; altında "Yarın gel", "Al" ya da seriyi kurtarma. */
  private streakBox() {
    const q = UI.quests;
    const { day, claimed } = streak();
    panelSection(this, q.streakTitleY, 'Günlük seri', `${day} / ${STREAK_REWARDS.length} gün`);
    this.add.graphics().fillStyle(q.boxFill).fillRoundedRect(q.boxX, q.boxY, q.boxWidth, q.boxHeight, q.boxRadius)
      .lineStyle(UI.panel.line, q.boxStroke).strokeRoundedRect(q.boxX, q.boxY, q.boxWidth, q.boxHeight, q.boxRadius);
    STREAK_REWARDS.forEach((reward, i) => {
      const x = q.dayX + i * q.daySpacing;
      const n = i + 1;
      const past = n < day || (n === day && claimed);
      // Rozet: alınmış, bugün, 7. gün ya da sıradaki gün.
      const art = past ? 'dayClaimed' : n === day ? 'dayToday' : n === STREAK_REWARDS.length ? 'daySpecial' : 'day';
      this.add.image(x, q.dayY, `streak-${art}`).setDisplaySize(q.dayArtSize, q.dayArtSize);
      label(this, x, q.dayLabelY, `${n}. gün`, q.dayLabelSize, UI.panel.muted, '700');
      // Ödül: küçük sayı ve yanında aynı boyda yıldız, birlikte ortalanır; alınmış günde soluk.
      const amount = label(this, 0, q.dayY, String(reward), q.dayRewardSize, past ? UI.panel.muted : COLORS.cream);
      const star = icon(this, 0, q.dayY, 'count', q.dayRewardSize);
      const width = amount.width + q.dayRewardGap + star.displayWidth;
      amount.x = x - width / 2 + amount.width / 2;
      star.x = x + width / 2 - star.displayWidth / 2;
      if (past) star.setAlpha(UI.menu.dockSoonAlpha);
    });
    const center = UI.panel.x + UI.panel.width / 2;
    if (claimed) {
      const next = STREAK_REWARDS[day % STREAK_REWARDS.length];
      label(this, center, q.streakNoteY, `Yarın gel: ${next} yıldız`, q.streakNoteSize, UI.panel.muted, '700');
    } else if (rescuable()) {
      this.rescueRow();
    } else {
      const pill = claimPill(this, center, q.streakNoteY, q.claimWidth, q.pillHeight, `Al · ${STREAK_REWARDS[day - 1]}`,
        q.pillSize, (s, x, y) => icon(s, x, y, 'count', q.pillIcon));
      pill.on('pointerup', () => {
        const got = claimStreak();
        if (got) this.reward(center, q.streakNoteY, got, COLORS.star);
      });
    }
  }

  /** Dün kaçırıldı: "Seriyi kurtar · 3 elmas" ya da kurtarmadan 1. günden al. */
  private rescueRow() {
    const q = UI.quests;
    const poor = getGems() < GEMS.rescueCost;
    const rescue = claimPill(this, q.rescueX, q.streakNoteY, q.rescueWidth, q.pillHeight, `Seriyi kurtar · ${GEMS.rescueCost}`,
      q.pillSize, (s, x, y) => gem(s, x, y, q.pillIcon), COLORS.gemDark).setAlpha(poor ? UI.menu.dockSoonAlpha : 1);
    rescue.on('pointerup', () => {
      if (!rescueStreak()) return;
      sfx.power();
      this.scene.restart();
    });
    label(this, q.skipX, q.streakNoteY, 'Kurtarmadan al', q.streakNoteSize, COLORS.cyan)
      .setInteractive({ useHandCursor: true }).on('pointerup', () => {
        const got = claimStreak();
        if (got) this.reward(q.skipX, q.streakNoteY, got, COLORS.star);
      });
  }

  /** Görev kartı: metin, ilerleme çubuğu ve sayı; ince çizginin sağında ödül, "Al" ya da "Alındı". */
  private questRow(quest: QuestView, top: number) {
    const q = UI.quests;
    const mid = top + q.rowHeight / 2;
    this.add.graphics().fillStyle(q.rowFill).fillRoundedRect(q.rowX, top, q.rowWidth, q.rowHeight, q.rowRadius)
      .fillStyle(q.divider).fillRect(q.dividerX, top + q.dividerY, 1, q.dividerHeight);
    label(this, q.textX, top + q.textY, questText(quest), q.textSize).setOrigin(0, 0.5);
    const barY = top + q.barY - q.barHeight / 2;
    const fill = Math.max(q.barHeight, q.barWidth * Math.min(1, quest.value / quest.target));
    this.add.graphics().fillStyle(q.barFill).fillRoundedRect(q.barX, barY, q.barWidth, q.barHeight, q.barHeight / 2)
      .fillStyle(quest.done ? COLORS.star : COLORS.cyan).fillRoundedRect(q.barX, barY, fill, q.barHeight, q.barHeight / 2);
    label(this, q.countX, top + q.barY, `${Math.min(quest.value, quest.target)}/${quest.target}`, q.countSize, UI.panel.muted, '700')
      .setOrigin(0, 0.5);

    if (quest.claimed) {
      label(this, q.claimPillX, mid, 'Alındı', q.rewardSize, COLORS.cyan);
    } else if (quest.done) {
      const pill = claimPill(this, q.claimPillX, mid, q.claimPillWidth, q.pillHeight, 'Al', q.pillSize);
      pill.on('pointerup', () => {
        const got = claimQuest(quest.id);
        if (got) this.reward(q.claimPillX, mid, got, COLORS.star);
      });
    } else {
      // Zor görev: yıldızın altında elmas ödülü.
      const line = quest.gems ? q.gemLine : 0;
      const amount = label(this, q.rewardRight, mid - line, String(quest.reward), q.rewardSize, COLORS.star).setOrigin(1, 0.5);
      icon(this, q.rewardRight - amount.width - q.rewardGap - q.rewardIcon / 2, mid - line, 'count', q.rewardIcon);
      if (quest.gems) {
        const gems = label(this, q.rewardRight, mid + line, `+${quest.gems}`, q.gemSize, q.gemColor).setOrigin(1, 0.5);
        gem(this, q.rewardRight - amount.width - q.rewardGap - q.rewardIcon / 2, mid + line, q.rewardIcon);
        gems.x = q.rewardRight;
      }
    }
  }

  private reward(x: number, y: number, amount: number, color: number) {
    sfx.win();
    rewardPop(this, x, y, `+${amount}`, color, () => this.scene.restart());
  }
}
