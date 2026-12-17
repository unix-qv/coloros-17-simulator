// Direct 120Hz AppWindow <-> HomeScreen depth/scale/blur synchronization channel.
// Zero React re-renders per frame during app open, interactive swipe-up drag, and return-to-icon spring!

export interface AppMorphFrame {
  /** True while AppWindow actively owns HomeScreen depth/scale/blur transforms. */
  active: boolean;
  /** 0 = collapsed on Home/icon, 1 = fully open fullscreen app. */
  p: number;
}

type Listener = (frame: AppMorphFrame) => void;

class AppMorphCoordinator {
  state: AppMorphFrame = { active: false, p: 0 };
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  emit(active: boolean, p: number): void {
    const clamped = Math.max(0, Math.min(1, p));
    if (this.state.active === active && Math.abs(this.state.p - clamped) < 0.0004) return;
    this.state = { active, p: clamped };
    this.listeners.forEach((fn) => fn(this.state));
  }

  reset(): void {
    if (!this.state.active && this.state.p === 0) return;
    this.state = { active: false, p: 0 };
    this.listeners.forEach((fn) => fn(this.state));
  }
}

export const appMorph = new AppMorphCoordinator();
