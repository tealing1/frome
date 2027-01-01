/**
 * Port of "apple-buttons" (MIT, https://github.com/millkivey/apple-buttons) in TypeScript.
 *
 * Buttons answer the finger: they grow under it, glow where it touched, lean after it and
 * stretch, then spring back when released. One set of listeners serves the whole page, so
 * buttons rendered later by React work automatically.
 *
 * Add class `apple-button` to any button or link.
 */

class Spring {
  at = 0;
  to = 0;
  speed = 0;

  /**
   * Exact position after `dt` seconds, so 60 Hz and 240 Hz screens look the same.
   * `bounce` 1 stops dead, lower values swing.
   */
  step(dt: number, tempo: number, bounce: number) {
    const k = bounce * tempo;
    const w = tempo * Math.sqrt(1 - bounce * bounce);
    const a = this.at - this.to;
    const b = (this.speed + k * a) / w;
    const fade = Math.exp(-k * dt);
    const c = Math.cos(w * dt);
    const s = Math.sin(w * dt);
    this.at = this.to + fade * (a * c + b * s);
    this.speed = fade * ((b * w - a * k) * c - (a * w + b * k) * s);
  }

  get still() {
    return Math.abs(this.at - this.to) < 0.002 && Math.abs(this.speed) < 0.04;
  }
}

type Entry = {
  el: HTMLElement;
  press: Spring;
  x: Spring;
  y: Spring;
  box?: DOMRect;
  from?: [number, number];
};

type Settings = {
  /** how many pixels the button grows on each side */
  grow: number;
  /** how far it follows the finger, px */
  lean: number;
  /** 1 is the intended speed */
  speed: number;
};

const SETTINGS: Settings = { grow: 10, lean: 8, speed: 1 };

const PROPS = ["translate", "scale", "--press", "--finger-x", "--finger-y"] as const;

class AppleButtons {
  private settings = SETTINGS;
  private calm =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : ({ matches: false } as MediaQueryList);
  private all = new WeakMap<HTMLElement, Entry>();
  private held = new Map<number | "key", Entry>();
  private moving = new Set<Entry>();
  private last = 0;
  private raf = 0;

  private readonly onPointerDown = (e: PointerEvent) => {
    if (e.button) return;
    const el = this.target(e);
    if (el) this.down(el, e.pointerId, e);
  };

  private readonly onPointerMove = (e: PointerEvent) => this.move(e.pointerId, e);

  private readonly onPointerUp = (e: PointerEvent) => this.up(e.pointerId);

  private readonly onKeyDown = (e: KeyboardEvent) => {
    if (e.repeat || (e.key !== " " && e.key !== "Enter")) return;
    const el = this.target(e);
    if (el && !this.held.has("key")) this.down(el, "key");
  };

  private readonly onKeyUp = () => this.up("key");

  private readonly onBlur = () => [...this.held.keys()].forEach((id) => this.up(id));

  private readonly frame = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - this.last) / 1000)) * this.settings.speed;
    this.last = now;

    for (const b of this.moving) {
      const { el, press, x, y } = b;
      const on = press.to === 1;
      // a firm push, a loose way back
      for (const s of [press, x, y]) s.step(dt, on ? 20 : 15, on ? 0.7 : 0.36);

      const rest = press.still && x.still && y.still;
      if (rest) this.moving.delete(b);
      if (rest && !on) {
        for (const p of PROPS) el.style.removeProperty(p);
        continue;
      }

      el.style.setProperty("--press", Math.max(0, Math.min(1, press.at)).toFixed(3));
      if (this.calm.matches) continue; // reduced motion: light only

      const w = el.offsetWidth || 1;
      const grow = 1 + Math.min(0.25, (this.settings.grow * 2) / w) * press.at;
      // pulled aside it gets longer, and by as much lower
      const long = 1 + (1.2 * (Math.abs(x.at) - Math.abs(y.at))) / w;
      el.style.translate = `${x.at.toFixed(2)}px ${y.at.toFixed(2)}px`;
      el.style.scale = `${(grow * long).toFixed(4)} ${(grow / long).toFixed(4)}`;
    }

    if (this.moving.size) this.raf = requestAnimationFrame(this.frame);
  };

  mount() {
    window.addEventListener("pointerdown", this.onPointerDown, { passive: true });
    window.addEventListener("pointermove", this.onPointerMove, { passive: true });
    window.addEventListener("pointerup", this.onPointerUp);
    window.addEventListener("pointercancel", this.onPointerUp);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
    return () => this.destroy();
  }

  destroy() {
    window.removeEventListener("pointerdown", this.onPointerDown);
    window.removeEventListener("pointermove", this.onPointerMove);
    window.removeEventListener("pointerup", this.onPointerUp);
    window.removeEventListener("pointercancel", this.onPointerUp);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    cancelAnimationFrame(this.raf);
    this.moving.clear();
    this.held.clear();
  }

  private target(e: Event) {
    const el = (e.target as HTMLElement | null)?.closest?.(".apple-button");
    if (!el || (el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") return null;
    return el as HTMLElement;
  }

  private entry(el: HTMLElement) {
    let b = this.all.get(el);
    if (!b) {
      b = { el, press: new Spring(), x: new Spring(), y: new Spring() };
      this.all.set(el, b);
    }
    return b;
  }

  private wake(b: Entry) {
    if (!this.moving.size) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
    this.moving.add(b);
  }

  private down(el: HTMLElement, id: number | "key", e?: PointerEvent) {
    const b = this.entry(el);
    b.box = el.getBoundingClientRect();
    b.from = e ? [e.clientX, e.clientY] : undefined;
    b.press.to = 1;
    this.held.set(id, b);
    if (e) this.move(id, e);
    else {
      el.style.removeProperty("--finger-x");
      el.style.removeProperty("--finger-y");
    }
    this.wake(b);
  }

  private move(id: number | "key", e: PointerEvent) {
    const b = this.held.get(id);
    if (!b || !b.box || !b.from) return;
    const { x, y, width, height } = b.box;
    const pull = (d: number) => this.settings.lean * Math.tanh(d / 90); // the further, the less willingly
    if (width && height) {
      b.el.style.setProperty("--finger-x", `${(((e.clientX - x) / width) * 100).toFixed(2)}%`);
      b.el.style.setProperty("--finger-y", `${(((e.clientY - y) / height) * 100).toFixed(2)}%`);
    }
    b.x.to = pull(e.clientX - b.from[0]);
    b.y.to = pull(e.clientY - b.from[1]);
    this.wake(b);
  }

  private up(id: number | "key") {
    const b = this.held.get(id);
    if (!b) return;
    this.held.delete(id);
    b.press.to = b.x.to = b.y.to = 0;
    this.wake(b);
  }
}

let instance: (() => void) | null = null;

/** Idempotent: safe to call from React StrictMode effects. */
export function initAppleButtons() {
  if (typeof window === "undefined") return () => {};
  if (!instance) instance = new AppleButtons().mount();
  return () => {
    /* listeners live for the app lifetime; teardown on page unload */
  };
}
