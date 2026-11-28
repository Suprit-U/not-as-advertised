import Phaser from "phaser";
import type { AudioEngine } from "../../audio/AudioEngine";
import type { BestRun } from "../../save/schema";
import { ROOM_HEIGHT, ROOM_WIDTH } from "../../sim/constants";
import {
  menuItemsFor,
  type FlowSnapshot,
  type MenuItem,
  type MenuScreen,
  type RoomResult,
} from "../../sim/flow";

const INK = "#101820";
const PAPER = "#F4EBDD";
const SUN = "#F2C14E";
const HAZARD = "#D1495B";
const MUTED = "#9FB0B8";
const MAX_MENU_ROWS = 10;

/** A one-pixel hard shadow keeps small monospace labels legible over play. */
const TEXT_SHADOW = { offsetX: 0, offsetY: 1, color: "#000000", blur: 0, fill: true };

const CREDITS_TEXT = [
  "Design, code, and traps",
  "Level Devil Blueprint",
  "",
  "Engine: Phaser 3.90",
  "Simulation: TypeScript",
  "",
  "Inspired by the design grammar of",
  "Level Devil (Unept, 2025).",
  "No Level Devil character, palette,",
  "audio, or code is used.",
].join("\n");

function formatTicks(ticks: number): string {
  const totalSeconds = Math.max(0, ticks) / 60;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(1).padStart(4, "0")}`;
}

function formatSeconds(seconds: number): string {
  return `${Math.round(seconds)}s`;
}

function resultLine(result: RoomResult, best?: BestRun): string {
  const deaths = result.deaths === 1 ? "1 death" : `${result.deaths} deaths`;
  const base = `${result.title} — ${result.grade} · ${formatTicks(result.timeTicks)} · ${deaths}`;
  return best ? `${base} · Best ${best.grade}` : base;
}

function menuTitle(menu: MenuScreen): string {
  switch (menu) {
    case "title":
      return "NOT AS ADVERTISED";
    case "pause":
      return "PAUSED";
    case "settings":
      return "SETTINGS";
    case "credits":
      return "CREDITS";
  }
}

function menuHint(menu: MenuScreen): string {
  switch (menu) {
    case "title":
      return "UP/DOWN move · ENTER select";
    case "pause":
      return "UP/DOWN move · ESC resume";
    case "settings":
      return "LEFT/RIGHT adjust · ESC back";
    case "credits":
      return "ESC back";
  }
}

export class UiScene extends Phaser.Scene {
  private cardShadow!: Phaser.GameObjects.Rectangle;
  private cardBg!: Phaser.GameObjects.Rectangle;
  private cardTitle!: Phaser.GameObjects.Text;
  private cardBody!: Phaser.GameObjects.Text;
  private cardHint!: Phaser.GameObjects.Text;
  private roomTitle!: Phaser.GameObjects.Text;
  private roomRule!: Phaser.GameObjects.Rectangle;
  private promptBg!: Phaser.GameObjects.Rectangle;
  private prompt!: Phaser.GameObjects.Text;
  private deathShadow!: Phaser.GameObjects.Rectangle;
  private deathBg!: Phaser.GameObjects.Rectangle;
  private deathTitle!: Phaser.GameObjects.Text;
  private deathBody!: Phaser.GameObjects.Text;
  private deathDuckActive = false;
  private reprintSign!: Phaser.GameObjects.Text;
  private focusRing!: Phaser.GameObjects.Rectangle;
  private focusBar!: Phaser.GameObjects.Rectangle;
  private readonly menuRows: Array<{ text: Phaser.GameObjects.Text; zone: Phaser.GameObjects.Zone }> =
    [];

  constructor(private readonly audio: AudioEngine) {
    super("Ui");
  }

  create(): void {
    const cx = ROOM_WIDTH / 2;
    const cy = ROOM_HEIGHT / 2;
    this.scene.get("Game").events.on("menu-cancel", this.handleMenuCancel);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scene.get("Game").events.off("menu-cancel", this.handleMenuCancel);
    });

    this.cardShadow = this.add.rectangle(cx + 3, cy + 4, 360, 150, 0x000000, 0.35);
    this.cardBg = this.add
      .rectangle(cx, cy, 360, 150, 0x101820, 0.94)
      .setStrokeStyle(1, 0xf4ebdd, 0.35);
    this.cardTitle = this.add
      .text(cx, cy - 48, "", {
        fontFamily: "monospace",
        fontSize: "18px",
        color: PAPER,
        align: "center",
        letterSpacing: 1,
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);
    this.cardBody = this.add
      .text(cx, cy - 10, "", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: PAPER,
        align: "center",
        lineSpacing: 4,
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);
    this.cardHint = this.add
      .text(cx, cy + 52, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: SUN,
        align: "center",
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);

    this.roomTitle = this.add
      .text(cx, 14, "", {
        fontFamily: "monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: PAPER,
        align: "center",
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);
    this.roomRule = this.add
      .rectangle(cx, 22, 72, 1, 0xf2c14e, 1)
      .setOrigin(0.5)
      .setVisible(false);
    this.promptBg = this.add
      .rectangle(cx, ROOM_HEIGHT - 18, 300, 14, 0x101820, 0.72)
      .setVisible(false);
    this.prompt = this.add
      .text(cx, ROOM_HEIGHT - 18, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: MUTED,
        align: "center",
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);

    this.deathShadow = this.add.rectangle(cx + 2, 54, 330, 54, 0x000000, 0.3);
    this.deathBg = this.add
      .rectangle(cx, 52, 330, 54, 0x101820, 0.9)
      .setStrokeStyle(1, 0xd1495b, 0.65);
    this.deathTitle = this.add
      .text(cx, 40, "STAY INTERRUPTED", {
        fontFamily: "monospace",
        fontSize: "9px",
        fontStyle: "bold",
        color: HAZARD,
        letterSpacing: 1,
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);
    this.deathBody = this.add
      .text(cx, 56, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: PAPER,
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5);

    this.reprintSign = this.add
      .text(cx, 30, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        fontStyle: "bold",
        color: SUN,
        align: "center",
        shadow: TEXT_SHADOW,
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.focusRing = this.add
      .rectangle(cx, 0, 300, 16, 0xf2c14e, 0.08)
      .setStrokeStyle(1, 0xf2c14e, 0.9)
      .setVisible(false);
    this.focusBar = this.add
      .rectangle(cx - 148, 0, 3, 16, 0xf2c14e, 1)
      .setVisible(false);

    for (let index = 0; index < MAX_MENU_ROWS; index += 1) {
      const text = this.add
        .text(cx, 0, "", {
          fontFamily: "monospace",
          fontSize: "9px",
          color: PAPER,
          align: "center",
          shadow: TEXT_SHADOW,
        })
        .setOrigin(0.5)
        .setVisible(false);
      const zone = this.add.zone(cx, 0, 300, 14).setOrigin(0.5);
      zone.setInteractive({ useHandCursor: true });
      zone.on("pointerover", () => this.emitMenu("menu-focus", index));
      zone.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
        const delta = pointer.x < ROOM_WIDTH / 2 ? -1 : 1;
        this.emitMenu("menu-activate", index, delta);
      });
      zone.setVisible(false);
      this.menuRows.push({ text, zone });
    }

    this.hideAll();
  }

  update(): void {
    const state = window.__NAA_STATE__;
    const flow = state?.flow;
    if (!flow) {
      this.hideAll();
      return;
    }

    const menu = flow.menu;
    if (menu) {
      this.hideDeath();
      this.roomTitle.setVisible(false);
      this.roomRule.setVisible(false);
      this.promptBg.setVisible(false);
      this.prompt.setVisible(false);
      this.reprintSign.setVisible(false);
      this.renderMenu(flow, menu);
      return;
    }

    this.hideMenuRows();
    this.renderGame(flow, state?.reprintTicks ?? 0);
  }

  private renderGame(flow: FlowSnapshot, reprintTicks: number): void {
    const playing = flow.state === "playing" || flow.state === "dead";
    const reducedMotion = flow.settings.reducedMotion;

    const showReprint = playing && reprintTicks > 0;
    this.reprintSign.setVisible(showReprint);
    if (showReprint) {
      const seconds = (reprintTicks / 60).toFixed(1);
      this.reprintSign.setText(`WET PAINT · REPRINT IN ${seconds}s`);
      this.reprintSign.setAlpha(
        reducedMotion ? 1 : 0.65 + Math.abs(Math.sin(reprintTicks * 0.12)) * 0.35,
      );
    }

    const showRoomTitle = playing && flow.titleTicks > 0;
    this.roomTitle.setVisible(showRoomTitle);
    this.roomRule.setVisible(showRoomTitle);
    if (showRoomTitle) {
      const titleAlpha = reducedMotion ? 1 : Math.min(1, flow.titleTicks / 45);
      this.roomTitle.setText(flow.title).setAlpha(titleAlpha);
      this.roomRule.setAlpha(titleAlpha * 0.55);
    }

    const showPrompt = playing && flow.roomIndex === 0 && flow.promptTicks > 0;
    const promptAlpha = reducedMotion ? 1 : Math.min(1, flow.promptTicks / 45);
    this.promptBg.setVisible(showPrompt).setAlpha(promptAlpha);
    this.prompt.setVisible(showPrompt);
    if (showPrompt) {
      this.prompt.setText("A/D move · SPACE jump · X brochure · ESC pause");
      this.prompt.setAlpha(promptAlpha);
    }

    const showDeath = playing && flow.deathCardTicks > 0;
    this.deathShadow.setVisible(showDeath);
    this.deathBg.setVisible(showDeath);
    this.deathTitle.setVisible(showDeath);
    this.deathBody.setVisible(showDeath);
    if (showDeath) this.deathBody.setText(flow.deathCause.toUpperCase());
    if (showDeath && !this.deathDuckActive) {
      this.deathDuckActive = true;
      this.audio.duck(700);
    } else if (!showDeath) {
      this.deathDuckActive = false;
    }

    switch (flow.state) {
      case "title":
        this.showCard(
          "NOT AS ADVERTISED",
          flow.hasProgress
            ? "An eight-room stay.\nContinue where you left off."
            : "An eight-room stay.\nThe brochure is not to scale.",
          "SPACE / JUMP to check in",
          18,
        );
        break;
      case "intro":
        this.showCard(
          `ROOM ${flow.roomIndex + 1} OF ${flow.roomCount}`,
          `${flow.title}\nPar ${formatSeconds(flow.par)}`,
          "SPACE / JUMP to skip",
          14,
        );
        break;
      case "complete":
        this.showCard(
          "STAY COMPLETE",
          `${flow.title}\n${flow.grade ?? "Verified Stay"} · ${formatTicks(flow.elapsedTicks)} · Par ${formatSeconds(flow.par)} · ${flow.deaths} deaths`,
          flow.roomIndex < flow.roomCount - 1
            ? "SPACE next · R replay"
            : "SPACE review · R replay",
          15,
        );
        break;
      case "review": {
        const body = [
          ...flow.results.map((result) => resultLine(result, flow.bestRuns[result.roomId])),
          "",
          `Total: ${flow.results.length} rooms · ${formatTicks(flow.results.reduce((sum, result) => sum + result.timeTicks, 0))}`,
        ].join("\n");
        this.showCard("STAY REVIEW", body, "SPACE / R to check in again", 15, 190);
        break;
      }
      default:
        this.hideCard();
        break;
    }
  }

  private renderMenu(flow: FlowSnapshot, menu: MenuScreen): void {
    const items = menuItemsFor(menu, flow.hasProgress);
    const isCredits = menu === "credits";
    const height = isCredits ? 210 : menu === "title" ? 170 : Math.max(150, 86 + items.length * 16);
    const titleY = ROOM_HEIGHT / 2 - height / 2 + 24;
    const hintY = ROOM_HEIGHT / 2 + height / 2 - 16;

    this.cardShadow
      .setVisible(true)
      .setSize(360, height)
      .setPosition(ROOM_WIDTH / 2 + 3, ROOM_HEIGHT / 2 + 4);
    this.cardBg.setVisible(true).setSize(360, height).setPosition(ROOM_WIDTH / 2, ROOM_HEIGHT / 2);
    this.cardTitle
      .setVisible(true)
      .setFontSize(menu === "title" ? 18 : 15)
      .setLetterSpacing(menu === "title" ? 2 : 1)
      .setText(menuTitle(menu))
      .setPosition(ROOM_WIDTH / 2, titleY);
    this.cardHint
      .setVisible(true)
      .setText(menuHint(menu))
      .setPosition(ROOM_WIDTH / 2, hintY);

    if (isCredits) {
      this.cardBody
        .setVisible(true)
        .setFontSize(8)
        .setText(CREDITS_TEXT)
        .setPosition(ROOM_WIDTH / 2, ROOM_HEIGHT / 2 - 4);
    } else if (menu === "title") {
      this.cardBody
        .setVisible(true)
        .setFontSize(9)
        .setText(
          flow.hasProgress
            ? "An eight-room stay.\nContinue where you left off."
            : "An eight-room stay.\nThe brochure is not to scale.",
        )
        .setPosition(ROOM_WIDTH / 2, titleY + 22);
    } else {
      this.cardBody.setVisible(false);
    }

    const rowStart = isCredits
      ? ROOM_HEIGHT / 2 + 62
      : menu === "title"
        ? titleY + 52
        : titleY + 30;

    for (let index = 0; index < MAX_MENU_ROWS; index += 1) {
      const row = this.menuRows[index];
      const item = items[index];
      if (!row) continue;

      if (!item) {
        row.text.setVisible(false);
        row.zone.setVisible(false);
        continue;
      }

      row.text
        .setVisible(true)
        .setText(this.formatItem(flow, item))
        .setColor(index === flow.menuIndex ? SUN : PAPER)
        .setAlpha(index === flow.menuIndex ? 1 : 0.88)
        .setPosition(ROOM_WIDTH / 2, rowStart + index * 16);
      row.zone.setVisible(true).setPosition(ROOM_WIDTH / 2, rowStart + index * 16);
    }

    const pulse = flow.settings.reducedMotion
      ? 1
      : 0.84 + Math.sin(this.time.now * 0.005) * 0.16;
    const focusY = rowStart + flow.menuIndex * 16;
    this.focusRing
      .setVisible(items.length > 0)
      .setSize(300, 16)
      .setPosition(ROOM_WIDTH / 2, focusY)
      .setAlpha(pulse);
    this.focusBar
      .setVisible(items.length > 0)
      .setPosition(ROOM_WIDTH / 2 - 148, focusY)
      .setAlpha(pulse);
  }

  private formatItem(flow: FlowSnapshot, item: MenuItem): string {
    if (!item.key) return item.label;
    const value = flow.settings[item.key];

    if (item.kind === "slider") return `${item.label}  < ${value} >`;
    if (item.kind === "toggle") return `${item.label}  [ ${value ? "ON" : "OFF"} ]`;
    if (item.kind === "choice") return `${item.label}  [ ${String(value).toUpperCase()} ]`;
    return item.label;
  }

  private showCard(
    title: string,
    body: string,
    hint: string,
    titleSize: number,
    height = 150,
  ): void {
    const cx = ROOM_WIDTH / 2;
    const cy = ROOM_HEIGHT / 2;
    this.cardShadow.setVisible(true).setSize(360, height).setPosition(cx + 3, cy + 4);
    this.cardBg.setVisible(true).setSize(360, height).setPosition(cx, cy);
    this.cardTitle
      .setVisible(true)
      .setFontSize(titleSize)
      .setLetterSpacing(1)
      .setText(title)
      .setPosition(cx, cy - height / 2 + 22);
    this.cardBody.setVisible(true).setFontSize(9).setText(body).setPosition(cx, cy + 2);
    this.cardHint
      .setVisible(hint.length > 0)
      .setText(hint)
      .setPosition(cx, cy + height / 2 - 16);
  }

  private readonly handleMenuCancel = (): void => {
    this.audio.unlock();
    this.audio.playSfx("ui");
  };

  private emitMenu(event: "menu-focus" | "menu-activate", index: number, delta = 1): void {
    if (event === "menu-activate") {
      this.audio.unlock();
      this.audio.playSfx("ui");
    }
    this.scene.get("Game").events.emit(event, index, delta);
  }

  private hideMenuRows(): void {
    for (const row of this.menuRows) {
      row.text.setVisible(false);
      row.zone.setVisible(false);
    }
    this.focusRing.setVisible(false);
    this.focusBar.setVisible(false);
  }

  private hideCard(): void {
    this.cardShadow.setVisible(false);
    this.cardBg.setVisible(false);
    this.cardTitle.setVisible(false);
    this.cardBody.setVisible(false);
    this.cardHint.setVisible(false);
  }

  private hideDeath(): void {
    this.deathShadow.setVisible(false);
    this.deathBg.setVisible(false);
    this.deathTitle.setVisible(false);
    this.deathBody.setVisible(false);
  }

  private hideAll(): void {
    this.hideCard();
    this.hideDeath();
    this.hideMenuRows();
    this.roomTitle.setVisible(false);
    this.roomRule.setVisible(false);
    this.promptBg.setVisible(false);
    this.prompt.setVisible(false);
    this.reprintSign.setVisible(false);
  }
}
