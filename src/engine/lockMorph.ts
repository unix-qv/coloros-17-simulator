import { SpringDriver, SpringConfig, clamp } from './spring';
import { animConfig } from './animConfig';

// Smooth cubic Hermite interpolation for soft, non-abrupt transitions
export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// ColorOS 17 silky, critically-damped Lock <-> Home springs (zero harsh snap, zero sluggish creep tail!)
export const LOCK_UNLOCK_SPRING: SpringConfig = {
  stiffness: 215,
  damping: 29.2,
  mass: 1,
  precision: 0.006,
};

export const LOCK_CANCEL_SPRING: SpringConfig = {
  stiffness: 240,
  damping: 30.8,
  mass: 1,
  precision: 0.005,
};

export interface LockMorphFrame {
  p: number;       // Continuous progress 0 (Lock) .. 1 (Home)
  active: boolean; // True while dragging or mid-spring flight
  dragging: boolean;
}

type Listener = (frame: LockMorphFrame) => void;

class LockMorphController {
  private p = 0;
  private active = false;
  private dragging = false;
  private listeners = new Set<Listener>();
  private driver: SpringDriver;
  private completeCb: (() => void) | null = null;

  constructor() {
    this.driver = new SpringDriver(
      0,
      LOCK_UNLOCK_SPRING,
      (v) => {
        this.p = clamp(v, 0, 1);
        this.emit();
      },
      () => {
        this.p = clamp(this.driver.target, 0, 1);
        this.active = false;
        this.dragging = false;
        this.emit();
        const cb = this.completeCb;
        this.completeCb = null;
        cb?.();
      }
    );
  }

  get state(): LockMorphFrame {
    return { p: this.p, active: this.active, dragging: this.dragging };
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    const frame: LockMorphFrame = {
      p: this.p,
      active: this.active,
      dragging: this.dragging,
    };
    this.listeners.forEach((fn) => fn(frame));
  }

  // Catch smoothly mid-flight if user touches again during spring return!
  beginDrag() {
    this.driver.stop();
    this.completeCb = null;
    this.dragging = true;
    this.active = true;
    this.emit();
  }

  // Direct 120Hz DOM update while finger drags (ZERO React re-renders!)
  setDragProgress(nextP: number) {
    this.driver.stop();
    this.p = clamp(nextP, 0, 1);
    this.driver.value = this.p;
    this.driver.target = this.p;
    this.driver.velocity = 0;
    this.dragging = true;
    this.active = true;
    this.emit();
  }

  // Release finger: spring smoothly to 1 (Home) or 0 (Lock) carrying real finger momentum!
  springTo(target: 0 | 1, initialVelocity = 0, onComplete?: () => void) {
    this.dragging = false;
    this.active = true;
    this.completeCb = onComplete ?? null;
    const base = target === 1 ? LOCK_UNLOCK_SPRING : LOCK_CANCEL_SPRING;
    const anim = animConfig.get();
    const speedInv = 1 / clamp(anim.speedScale, 0.45, 1.8);
    const stiffness = base.stiffness * speedInv * speedInv;
    const baseRatio = base.damping / (2 * Math.sqrt(base.stiffness));
    const ratio = clamp(baseRatio - (anim.bounceScale - 1) * 0.14, 0.64, 1.05);
    const cfg: SpringConfig = {
      ...base,
      stiffness,
      damping: 2 * ratio * Math.sqrt(stiffness),
    };
    this.driver.value = this.p;
    this.driver.animateTo(target, cfg, initialVelocity);
  }

  // Instant clean reset (e.g., when locking screen, sleeping to AOD, or launching shortcut app)
  reset(value = 0) {
    this.driver.stop();
    this.completeCb = null;
    this.p = clamp(value, 0, 1);
    this.driver.value = this.p;
    this.driver.target = this.p;
    this.driver.velocity = 0;
    this.dragging = false;
    this.active = false;
    this.emit();
  }
}

export const lockMorph = new LockMorphController();
