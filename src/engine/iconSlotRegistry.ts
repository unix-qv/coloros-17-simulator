import type { SourceRect } from '../context/OSContext';

export type IconSlotKind = 'home' | 'dock' | 'folder2x2' | 'folder2x2-container';

export interface RegisteredIconSlot {
  slotKey: string;
  appId: string; // For folder2x2-container, this is folderId
  kind: IconSlotKind;
  pageIdx: 0 | 1 | null; // null for dock (always visible on both pages)
  folderId?: string;
  folderApps?: string[]; // Populated on folder2x2-container for fallback lookup
  getElement: () => HTMLElement | null;
  getRadius: () => number;
}

const SCREEN_W = 424;
const SCREEN_H = 924;

/**
 * Compute an element's EXACT resting SourceRect in 424x924 virtual screen coordinates,
 * completely immune to CSS `transform: scale(...)` on `.phone-scaler`, `HomeScreen` workspace,
 * `dockRef`, or `.oplus-pressable:active`!
 */
export function measureRestingRect(
  el: HTMLElement | null,
  borderRadius: number,
  activeHomePage: 0 | 1,
  kind: IconSlotKind
): SourceRect | null {
  if (!el) return null;
  const screenEl = el.closest('.phone-bezel-inner') as HTMLElement | null;
  if (!screenEl) return null;

  let x = 0;
  let y = 0;
  let cur: HTMLElement | null = el;
  let reachedScreen = false;

  while (cur && cur !== screenEl) {
    x += cur.offsetLeft - cur.scrollLeft;
    y += cur.offsetTop - cur.scrollTop;
    cur = cur.offsetParent as HTMLElement | null;
    if (cur === screenEl) {
      reachedScreen = true;
      break;
    }
  }

  if (!reachedScreen) {
    // Fallback to getBoundingClientRect if detached or outside offsetParent chain
    const r = el.getBoundingClientRect();
    const sr = screenEl.getBoundingClientRect();
    if (sr.width < 10 || sr.height < 10) return null;
    const sx = sr.width / SCREEN_W;
    const sy = sr.height / SCREEN_H;
    return {
      left: (r.left - sr.left) / sx,
      top: (r.top - sr.top) / sy,
      width: r.width / sx,
      height: r.height / sy,
      borderRadius,
    };
  }

  // Account for horizontal multi-page track translate3d(-homePage * 424, 0, 0)
  if (kind === 'home' || kind === 'folder2x2' || kind === 'folder2x2-container') {
    x -= activeHomePage * SCREEN_W;
  }

  const width = el.offsetWidth;
  const height = el.offsetHeight;
  if (width <= 0 || height <= 0) return null;

  return {
    left: x,
    top: y,
    width,
    height,
    borderRadius,
  };
}

/**
 * Measure a live on-screen rect (used for temporary overlays like OpenFolderOverlay or Recents cards
 * whose visual position includes transforms).
 */
export function measureVisualRect(el: HTMLElement | null, borderRadius: number): SourceRect | null {
  if (!el) return null;
  const screenEl = el.closest('.phone-bezel-inner') as HTMLElement | null;
  if (!screenEl) return null;
  const r = el.getBoundingClientRect();
  const sr = screenEl.getBoundingClientRect();
  if (sr.width < 10 || sr.height < 10 || r.width < 2 || r.height < 2) return null;
  const sx = sr.width / SCREEN_W;
  const sy = sr.height / SCREEN_H;
  return {
    left: (r.left - sr.left) / sx,
    top: (r.top - sr.top) / sy,
    width: r.width / sx,
    height: r.height / sy,
    borderRadius,
  };
}

export interface ResolvedTargetSlot {
  slotKey: string;
  rect: SourceRect;
  kind: IconSlotKind;
  isFolderFallback: boolean;
}

class IconSlotRegistry {
  private slots = new Map<string, RegisteredIconSlot>();

  register(entry: RegisteredIconSlot): () => void {
    this.slots.set(entry.slotKey, entry);
    return () => {
      if (this.slots.get(entry.slotKey) === entry) {
        this.slots.delete(entry.slotKey);
      }
    };
  }

  measureByKey(slotKey: string, activeHomePage: 0 | 1): ResolvedTargetSlot | null {
    const entry = this.slots.get(slotKey);
    if (!entry) return null;
    if (entry.pageIdx !== null && entry.pageIdx !== activeHomePage) return null;
    const rect = measureRestingRect(entry.getElement(), entry.getRadius(), activeHomePage, entry.kind);
    if (!rect) return null;
    if (rect.left + rect.width < -8 || rect.left > SCREEN_W + 8) return null;
    return {
      slotKey: entry.slotKey,
      rect,
      kind: entry.kind,
      isFolderFallback: entry.kind === 'folder2x2-container',
    };
  }

  /**
   * Resolve the best visible return target slot on the current Home screen / Dock / 2x2 Folder.
   * Priority:
   *  1. Exact original launch slotKey (if mounted & on current page / dock)
   *  2. Dock slot matching appId
   *  3. Home grid slot on activeHomePage matching appId
   *  4. Direct mini-icon slot inside a 2x2 LargeFolder on activeHomePage matching appId
   *  5. The 2x2 LargeFolder container itself on activeHomePage if the app belongs to that folder
   */
  resolveReturnTarget(
    preferredSlotKey: string | null,
    appId: string,
    activeHomePage: 0 | 1
  ): ResolvedTargetSlot | null {
    if (preferredSlotKey) {
      const exact = this.measureByKey(preferredSlotKey, activeHomePage);
      if (exact) return exact;
    }

    const candidates: RegisteredIconSlot[] = [];
    this.slots.forEach((slot) => {
      if (slot.pageIdx !== null && slot.pageIdx !== activeHomePage) return;
      if (slot.kind !== 'folder2x2-container' && slot.appId === appId) {
        candidates.push(slot);
      }
    });

    const priority: Record<IconSlotKind, number> = {
      dock: 0,
      home: 1,
      folder2x2: 2,
      'folder2x2-container': 3,
    };
    candidates.sort((a, b) => priority[a.kind] - priority[b.kind]);

    for (const c of candidates) {
      const resolved = this.measureByKey(c.slotKey, activeHomePage);
      if (resolved) return resolved;
    }

    // Check if app lives inside a visible 2x2 folder's overflow (e.g. 9th+ app)
    for (const slot of this.slots.values()) {
      if (slot.kind !== 'folder2x2-container') continue;
      if (slot.pageIdx !== null && slot.pageIdx !== activeHomePage) continue;
      if (slot.folderApps && slot.folderApps.includes(appId)) {
        const resolved = this.measureByKey(slot.slotKey, activeHomePage);
        if (resolved) return resolved;
      }
    }

    return null;
  }
}

export const iconSlotRegistry = new IconSlotRegistry();
