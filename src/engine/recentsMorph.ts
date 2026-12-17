import type { SourceRect } from '../context/OSContext';

// Direct 120Hz RecentsView <-> HomeScreen blur/scale/opacity sync channel
// + optional live handoff rect when entering Recents by holding an open app!

export interface RecentsMorphFrame {
  active: boolean;
  /** 0 = fully closed on Home, 1 = fully open in Recents */
  p: number;
}

type Listener = (frame: RecentsMorphFrame) => void;

class RecentsMorphCoordinator {
  state: RecentsMorphFrame = { active: false, p: 0 };
  entryFromAppRect: SourceRect | null = null;
  entryInstantClose = false;
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  setEntryFromAppRect(rect: SourceRect | null): void {
    this.entryFromAppRect = rect;
  }

  consumeEntryFromAppRect(): SourceRect | null {
    const r = this.entryFromAppRect;
    this.entryFromAppRect = null;
    return r;
  }

  emit(active: boolean, p: number): void {
    const clamped = Math.max(0, Math.min(1, p));
    if (this.state.active === active && Math.abs(this.state.p - clamped) < 0.0004) return;
    this.state = { active, p: clamped };
    this.listeners.forEach((fn) => fn(this.state));
  }

  reset(): void {
    this.entryFromAppRect = null;
    if (!this.state.active && this.state.p === 0) return;
    this.state = { active: false, p: 0 };
    this.listeners.forEach((fn) => fn(this.state));
  }
}

export const recentsMorph = new RecentsMorphCoordinator();
