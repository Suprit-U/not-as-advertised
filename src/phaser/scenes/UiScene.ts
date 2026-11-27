import Phaser from "phaser";

export class UiScene extends Phaser.Scene {
  private status!: Phaser.GameObjects.Text;
  private pausedText!: Phaser.GameObjects.Text;

  constructor() {
    super("Ui");
  }

  create(): void {
    this.add.rectangle(4, 4, 472, 30, 0x101820, 0.72).setOrigin(0, 0);
    this.status = this.add.text(8, 8, "", {
      fontFamily: "monospace",
      fontSize: "8px",
      color: "#F4EBDD",
      lineSpacing: 3,
    });

    this.pausedText = this.add
      .text(240, 135, "PAUSED\nESC / P to resume", {
        fontFamily: "monospace",
        fontSize: "12px",
        color: "#F4EBDD",
        align: "center",
        backgroundColor: "#101820",
        padding: { x: 10, y: 8 },
      })
      .setOrigin(0.5)
      .setVisible(false);
  }

  update(): void {
    const state = window.__NAA_STATE__;
    if (!state) return;

    this.status.setText(
      [
        "GREYBOX 01   A/D move   SPACE jump   X/SHIFT brochure   R restart   ESC pause",
        `TICK ${state.tick}   DEATHS ${state.deaths}   ${state.lifeState.toUpperCase()}   ${state.layer.toUpperCase()}   METER ${state.meter.toFixed(1)}`,
      ].join("\n"),
    );
    this.pausedText.setVisible(state.paused);
  }
}
