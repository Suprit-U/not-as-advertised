import Phaser from "phaser";
import { ROOM_HEIGHT, ROOM_WIDTH } from "../../sim/constants";
import type { FlowSnapshot, RoomResult } from "../../sim/flow";

const INK = "#101820";
const PAPER = "#F4EBDD";
const SUN = "#F2C14E";
const HAZARD = "#D1495B";
const MUTED = "#9FB0B8";

function formatTicks(ticks: number): string {
  const totalSeconds = Math.max(0, ticks) / 60;
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds - minutes * 60;
  return `${minutes}:${seconds.toFixed(1).padStart(4, "0")}`;
}

function formatSeconds(seconds: number): string {
  return `${Math.round(seconds)}s`;
}

function resultLine(result: RoomResult): string {
  const deaths = result.deaths === 1 ? "1 death" : `${result.deaths} deaths`;
  return `${result.title} — ${result.grade} · ${formatTicks(result.timeTicks)} · ${deaths}`;
}

export class UiScene extends Phaser.Scene {
  private cardBg!: Phaser.GameObjects.Rectangle;
  private cardTitle!: Phaser.GameObjects.Text;
  private cardBody!: Phaser.GameObjects.Text;
  private cardHint!: Phaser.GameObjects.Text;
  private roomTitle!: Phaser.GameObjects.Text;
  private prompt!: Phaser.GameObjects.Text;
  private deathBg!: Phaser.GameObjects.Rectangle;
  private deathTitle!: Phaser.GameObjects.Text;
  private deathBody!: Phaser.GameObjects.Text;
  private pauseBg!: Phaser.GameObjects.Rectangle;
  private pauseText!: Phaser.GameObjects.Text;

  constructor() {
    super("Ui");
  }

  create(): void {
    this.cardBg = this.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 360, 150, 0x101820, 0.94)
      .setStrokeStyle(1, 0xf2c14e, 0.85);

    this.cardTitle = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT / 2 - 48, "", {
        fontFamily: "monospace",
        fontSize: "17px",
        fontStyle: "bold",
        color: PAPER,
        align: "center",
      })
      .setOrigin(0.5);

    this.cardBody = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT / 2 - 10, "", {
        fontFamily: "monospace",
        fontSize: "9px",
        color: PAPER,
        align: "center",
        lineSpacing: 5,
      })
      .setOrigin(0.5);

    this.cardHint = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT / 2 + 52, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: SUN,
        align: "center",
      })
      .setOrigin(0.5);

    this.roomTitle = this.add
      .text(ROOM_WIDTH / 2, 14, "", {
        fontFamily: "monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: PAPER,
        align: "center",
      })
      .setOrigin(0.5, 0);

    this.prompt = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT - 18, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: PAPER,
        align: "center",
      })
      .setOrigin(0.5, 1);

    this.deathBg = this.add
      .rectangle(ROOM_WIDTH / 2, 52, 330, 54, 0x101820, 0.92)
      .setStrokeStyle(1, 0xd1495b, 0.9);

    this.deathTitle = this.add
      .text(ROOM_WIDTH / 2, 40, "STAY INTERRUPTED", {
        fontFamily: "monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: HAZARD,
        align: "center",
      })
      .setOrigin(0.5);

    this.deathBody = this.add
      .text(ROOM_WIDTH / 2, 58, "", {
        fontFamily: "monospace",
        fontSize: "8px",
        color: PAPER,
        align: "center",
      })
      .setOrigin(0.5);

    this.pauseBg = this.add
      .rectangle(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 210, 74, 0x101820, 0.95)
      .setStrokeStyle(1, 0x8e7dbe, 0.9);

    this.pauseText = this.add
      .text(ROOM_WIDTH / 2, ROOM_HEIGHT / 2, "PAUSED\nESC / P to resume", {
        fontFamily: "monospace",
        fontSize: "11px",
        color: PAPER,
        align: "center",
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    this.hideCard();
    this.hideDeath();
    this.roomTitle.setVisible(false);
    this.prompt.setVisible(false);
    this.pauseBg.setVisible(false);
    this.pauseText.setVisible(false);
  }

  update(): void {
    const state = window.__NAA_STATE__;
    const flow = state?.flow;
    if (!state || !flow) {
      this.hideAll();
      return;
    }

    if (flow.paused) {
      this.hideCard();
      this.hideDeath();
      this.roomTitle.setVisible(false);
      this.prompt.setVisible(false);
      this.pauseBg.setVisible(true);
      this.pauseText.setVisible(true);
      return;
    }

    this.pauseBg.setVisible(false);
    this.pauseText.setVisible(false);

    const playing = flow.state === "playing" || flow.state === "dead";
    this.updateRoomTitle(flow, playing);
    this.updatePrompt(flow, playing);
    this.updateDeath(flow, playing);

    switch (flow.state) {
      case "title":
        this.showCard(
          "NOT AS ADVERTISED",
          "A three-room stay.\nThe brochure is not to scale.",
          "SPACE / JUMP to check in",
          18,
        );
        break;
      case "intro":
        this.showCard(
          flow.title,
          `Room ${flow.roomIndex + 1} of ${flow.roomCount}\nPar ${formatSeconds(flow.par)} · Press SPACE to skip`,
          flow.roomIndex === 0 ? "A/D move · SPACE jump · X brochure" : "",
          15,
        );
        break;
      case "complete": {
        const grade = (flow.grade ?? "Verified Stay").toUpperCase();
        const next =
          flow.roomIndex < flow.roomCount - 1
            ? "SPACE: next room    R: replay room"
            : "SPACE: review stay    R: replay room";
        this.showCard(
          grade,
          `${flow.title}\nTime ${formatTicks(flow.elapsedTicks)} · Par ${formatSeconds(flow.par)} · Deaths ${flow.deaths}`,
          next,
          16,
        );
        break;
      }
      case "review": {
        const results = flow.results.map(resultLine).join("\n");
        const totalTicks = flow.results.reduce((sum, result) => sum + result.timeTicks, 0);
        const totalDeaths = flow.results.reduce((sum, result) => sum + result.deaths, 0);
        this.showCard(
          "STAY REVIEW",
          `${results || "No rooms completed."}\n\nTotal ${formatTicks(totalTicks)} · ${totalDeaths} deaths`,
          "SPACE: restart the slice",
          13,
        );
        break;
      }
      default:
        this.hideCard();
        break;
    }
  }

  private updateRoomTitle(flow: FlowSnapshot, playing: boolean): void {
    const visible = playing && flow.titleTicks > 0;
    this.roomTitle.setVisible(visible);
    if (!visible) return;
    this.roomTitle.setText(flow.title.toUpperCase());
    this.roomTitle.setAlpha(Math.min(1, flow.titleTicks / 45));
  }

  private updatePrompt(flow: FlowSnapshot, playing: boolean): void {
    const visible = playing && flow.promptTicks > 0;
    this.prompt.setVisible(visible);
    if (!visible) return;
    this.prompt.setText("A/D move   SPACE jump   X brochure   ESC pause");
    this.prompt.setAlpha(Math.min(1, flow.promptTicks / 45));
  }

  private updateDeath(flow: FlowSnapshot, playing: boolean): void {
    const visible = playing && flow.deathCardTicks > 0;
    this.deathBg.setVisible(visible);
    this.deathTitle.setVisible(visible);
    this.deathBody.setVisible(visible);
    if (!visible) return;
    this.deathBody.setText(flow.deathCause || "unadvertised hazard");
  }

  private showCard(title: string, body: string, hint: string, size: number): void {
    this.cardBg.setVisible(true);
    this.cardTitle.setVisible(true).setFontSize(size).setText(title);
    this.cardBody.setVisible(true).setText(body);
    this.cardHint.setVisible(hint.length > 0).setText(hint);
  }

  private hideCard(): void {
    this.cardBg.setVisible(false);
    this.cardTitle.setVisible(false);
    this.cardBody.setVisible(false);
    this.cardHint.setVisible(false);
  }

  private hideDeath(): void {
    this.deathBg.setVisible(false);
    this.deathTitle.setVisible(false);
    this.deathBody.setVisible(false);
  }

  private hideAll(): void {
    this.hideCard();
    this.hideDeath();
    this.roomTitle.setVisible(false);
    this.prompt.setVisible(false);
    this.pauseBg.setVisible(false);
    this.pauseText.setVisible(false);
  }
}
