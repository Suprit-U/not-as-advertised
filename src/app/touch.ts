export type TouchAction = "left" | "right" | "jump" | "brochure" | "pause";

export interface TouchDetail {
  action: TouchAction;
  down: boolean;
}

export const TOUCH_EVENT = "naa:touch";

interface ButtonSpec {
  action: TouchAction;
  label: string;
  aria: string;
  group: "left" | "right";
  className?: string;
}

const BUTTONS: ButtonSpec[] = [
  { action: "left", label: "◀", aria: "Move left", group: "left" },
  { action: "right", label: "▶", aria: "Move right", group: "left" },
  { action: "jump", label: "JUMP", aria: "Jump", group: "right", className: "touch-btn--jump" },
  {
    action: "brochure",
    label: "BROCHURE",
    aria: "Raise or lower brochure",
    group: "right",
    className: "touch-btn--brochure",
  },
  { action: "pause", label: "PAUSE", aria: "Pause", group: "right" },
];

export function isTouchPrimary(): boolean {
  if (typeof window === "undefined") return false;
  const coarse =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  const points = typeof navigator === "undefined" ? 0 : navigator.maxTouchPoints ?? 0;
  return coarse || points > 0;
}

/**
 * Creates a DOM-only touch pad. Buttons dispatch a window event so the Phaser
 * scene can feed the same ActionMap used by keyboard, gamepad, and debug input.
 * The overlay is inert outside its buttons, so menus keep their pointer targets.
 */
export function createTouchControls(): () => void {
  if (!isTouchPrimary() || typeof document === "undefined") return () => {};

  const root = document.createElement("div");
  root.className = "touch-controls is-touch";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Touch controls");

  const groups = {
    left: document.createElement("div"),
    right: document.createElement("div"),
  };
  groups.left.className = "touch-group touch-group--left";
  groups.right.className = "touch-group touch-group--right";

  const send = (action: TouchAction, down: boolean): void => {
    window.dispatchEvent(
      new CustomEvent<TouchDetail>(TOUCH_EVENT, { detail: { action, down } }),
    );
  };

  for (const spec of BUTTONS) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `touch-btn${spec.className ? ` ${spec.className}` : ""}`;
    button.textContent = spec.label;
    button.setAttribute("aria-label", spec.aria);
    button.dataset.action = spec.action;

    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      try {
        button.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is best-effort; pointerup still lands on the button.
      }
      send(spec.action, true);
    });

    const release = (event: PointerEvent): void => {
      event.preventDefault();
      send(spec.action, false);
    };
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("pointerleave", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());

    groups[spec.group].append(button);
  }

  root.append(groups.left, groups.right);

  const mount = (): void => {
    if (document.body && !root.isConnected) document.body.append(root);
  };
  if (document.body) mount();
  else window.addEventListener("DOMContentLoaded", mount, { once: true });

  return () => {
    window.removeEventListener("DOMContentLoaded", mount);
    root.remove();
  };
}
