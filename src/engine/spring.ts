// Real interruptible damped harmonic oscillator spring physics engine
// Modeled after ColorOS 17 Trinity Engine / OplusLauncher Parallel Animation physics

export interface SpringConfig {
  stiffness: number;
  damping: number;
  mass?: number;
  precision?: number;
}

export const COLOROS_SPRINGS = {
  // Snappy, zero-overshoot-or-micro-bounce app icon -> fullscreen launch
  APP_OPEN: { stiffness: 360, damping: 32, mass: 1, precision: 0.001 },
  // Slightly tighter return into home icon with subtle kinetic settle
  APP_CLOSE: { stiffness: 390, damping: 34, mass: 1, precision: 0.001 },
  // Folder expand/collapse blur transition
  FOLDER: { stiffness: 380, damping: 31, mass: 1, precision: 0.001 },
  // Lock screen -> Home Flux clock morph & icon fly-in
  UNLOCK_FLUX: { stiffness: 280, damping: 28, mass: 1, precision: 0.001 },
  // Control Center & Notification Shade release settle
  SHADE: { stiffness: 340, damping: 31, mass: 1, precision: 0.001 },
  // Home page horizontal swipe snap
  PAGE_SNAP: { stiffness: 320, damping: 30, mass: 1, precision: 0.002 },
  // Recents stacked carousel snap
  RECENTS: { stiffness: 310, damping: 29, mass: 1, precision: 0.002 },
} as const;

export class SpringDriver {
  value: number;
  velocity: number;
  target: number;
  private rafId: number | null = null;
  private lastTime = 0;
  private config: SpringConfig;
  private onUpdate: (v: number) => void;
  private onComplete?: () => void;

  constructor(
    initial: number,
    config: SpringConfig,
    onUpdate: (v: number) => void,
    onComplete?: () => void
  ) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.config = config;
    this.onUpdate = onUpdate;
    this.onComplete = onComplete;
  }

  setImmediate(v: number) {
    this.stop();
    this.value = v;
    this.target = v;
    this.velocity = 0;
    this.onUpdate(v);
  }

  animateTo(target: number, config?: SpringConfig, initialVelocity?: number, onComplete?: () => void) {
    this.target = target;
    if (config) this.config = config;
    if (initialVelocity !== undefined) this.velocity = initialVelocity;
    if (onComplete !== undefined) this.onComplete = onComplete;

    if (this.rafId === null) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number) => {
    const dt = Math.min(0.032, Math.max(0.001, (now - this.lastTime) / 1000));
    this.lastTime = now;

    const { stiffness, damping, mass = 1, precision = 0.001 } = this.config;
    // Substep RK2 / semi-implicit Euler at 240Hz for ultra-stable 120Hz+ animation
    const steps = 2;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const displacement = this.value - this.target;
      const springForce = -stiffness * displacement;
      const dampingForce = -damping * this.velocity;
      const accel = (springForce + dampingForce) / mass;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }

    const done =
      Math.abs(this.value - this.target) < precision &&
      Math.abs(this.velocity) < precision * 10;

    if (done) {
      this.value = this.target;
      this.velocity = 0;
      this.rafId = null;
      this.onUpdate(this.value);
      this.onComplete?.();
      return;
    }

    this.onUpdate(this.value);
    this.rafId = requestAnimationFrame(this.tick);
  };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ColorOS rubber-band overscroll curve
export function rubberBand(offset: number, dimension: number, coeff = 0.42): number {
  const abs = Math.abs(offset);
  const res = (1 - 1 / ((abs * coeff) / dimension + 1)) * dimension;
  return offset < 0 ? -res : res;
}
