// Direct 120Hz StatusBar <-> NotificationShade handoff channel.
// Keeps the global StatusBar hidden for the ENTIRE NotificationShade open/drag/close
// animation so the small 14.6px clock and big 43px shade clock NEVER duplicate or flicker!

type Listener = (captured: boolean) => void;

class ShadeStatusHandoff {
  capturedByNotif = false;
  private listeners = new Set<Listener>();

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  setCapturedByNotif(captured: boolean): void {
    if (this.capturedByNotif === captured) return;
    this.capturedByNotif = captured;
    this.listeners.forEach((fn) => fn(captured));
  }
}

export const shadeStatusHandoff = new ShadeStatusHandoff();
