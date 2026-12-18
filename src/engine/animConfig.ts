import { clamp } from './spring';

export type AnimPresetId =
  | 'coloros17'
  | 'coloros_fast'
  | 'originos6'
  | 'hyperos'
  | 'ios_fluid'
  | 'ultra_165'
  | 'custom';

export interface AnimTuning {
  presetId: AnimPresetId;
  /** Spring response multiplier: < 1 = snappier/faster, > 1 = slower/cinematic (0.45 .. 1.80) */
  speedScale: number;
  /** Spring bounce multiplier: 0 = critically damped, 1 = ColorOS default, 2 = OriginOS elastic (0 .. 2.2) */
  bounceScale: number;
  /** Cascade wave delay multiplier for CC tiles, notifications & Recents stack (0 .. 1.8) */
  staggerScale: number;
  /** Background depth scale & frosted blur intensity multiplier (0 .. 1.5) */
  depthScale: number;
  /** 2D throw-velocity arc multiplier when swiping apps back into icons (0 .. 1.6) */
  arcScale: number;
  /** Subtle tactile icon settle pulse when an app lands back in its slot */
  iconLandBounce: boolean;
}

export interface AnimPresetDef {
  id: Exclude<AnimPresetId, 'custom'>;
  name: string;
  tag: string;
  desc: string;
  accent: string;
  tuning: Omit<AnimTuning, 'presetId'>;
}

export const ANIM_PRESETS: AnimPresetDef[] = [
  {
    id: 'coloros17',
    name: 'ColorOS 17',
    tag: 'Стандарт',
    desc: 'Точная физика OnePlus Nord 6 — сбалансированный отклик и мягкий каскад',
    accent: '#1a8cff',
    tuning: {
      speedScale: 1.0,
      bounceScale: 1.0,
      staggerScale: 1.0,
      depthScale: 1.0,
      arcScale: 1.0,
      iconLandBounce: true,
    },
  },
  {
    id: 'coloros_fast',
    name: 'ColorOS Быстро',
    tag: 'Быстро',
    desc: 'Ускоренный режим запуска из настроек ColorOS — резкий отклик без потери плавности',
    accent: '#28c76f',
    tuning: {
      speedScale: 0.72,
      bounceScale: 0.85,
      staggerScale: 0.72,
      depthScale: 0.92,
      arcScale: 0.95,
      iconLandBounce: true,
    },
  },
  {
    id: 'originos6',
    name: 'OriginOS 6',
    tag: 'Живые пружины',
    desc: 'Сочная упругая физика, выраженный отскок иконок и глубокий зум обоев',
    accent: '#ff6b4a',
    tuning: {
      speedScale: 1.12,
      bounceScale: 1.85,
      staggerScale: 1.28,
      depthScale: 1.28,
      arcScale: 1.42,
      iconLandBounce: true,
    },
  },
  {
    id: 'hyperos',
    name: 'HyperOS 2 / 3',
    tag: 'Мягкий шёлк',
    desc: 'Бархатное затухание почти без отскока и насыщенный эффект размытия',
    accent: '#9b72ff',
    tuning: {
      speedScale: 1.18,
      bounceScale: 0.35,
      staggerScale: 1.12,
      depthScale: 1.18,
      arcScale: 1.1,
      iconLandBounce: false,
    },
  },
  {
    id: 'ios_fluid',
    name: 'iOS 18 / 26',
    tag: 'Плавные',
    desc: 'Плотная тяжёлая инерция без перелёта и максимально собранные переходы',
    accent: '#5ac8fa',
    tuning: {
      speedScale: 1.14,
      bounceScale: 0.14,
      staggerScale: 0.58,
      depthScale: 1.05,
      arcScale: 1.25,
      iconLandBounce: false,
    },
  },
  {
    id: 'ultra_165',
    name: 'Ультра 165 Гц',
    tag: 'Спорт',
    desc: 'Мгновенный киберспортивный отклик 0.54× с минимальной задержкой кадров',
    accent: '#ffb300',
    tuning: {
      speedScale: 0.54,
      bounceScale: 0.45,
      staggerScale: 0.45,
      depthScale: 0.8,
      arcScale: 0.72,
      iconLandBounce: true,
    },
  },
];

const STORAGE_KEY = 'coloros17_anim_config_v1';

const DEFAULT_TUNING: AnimTuning = {
  presetId: 'coloros17',
  ...ANIM_PRESETS[0].tuning,
};

function loadInitial(): AnimTuning {
  try {
    if (typeof window === 'undefined') return { ...DEFAULT_TUNING };
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TUNING };
    const parsed = JSON.parse(raw) as Partial<AnimTuning>;
    return {
      presetId: parsed.presetId ?? 'coloros17',
      speedScale: clamp(Number(parsed.speedScale ?? 1), 0.45, 1.8),
      bounceScale: clamp(Number(parsed.bounceScale ?? 1), 0, 2.2),
      staggerScale: clamp(Number(parsed.staggerScale ?? 1), 0, 1.8),
      depthScale: clamp(Number(parsed.depthScale ?? 1), 0, 1.5),
      arcScale: clamp(Number(parsed.arcScale ?? 1), 0, 1.6),
      iconLandBounce: Boolean(parsed.iconLandBounce ?? true),
    };
  } catch {
    return { ...DEFAULT_TUNING };
  }
}

function syncCssCurves(cfg: AnimTuning) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const b = cfg.bounceScale;
  // Adapt CSS cubic-bezier curves so folders, settings push/pop, switches & overlays also match the preset!
  const softY2 = (1 + clamp((b - 0.8) * 0.08, 0, 0.14)).toFixed(3);
  const bouncyY2 = (1.03 + clamp(b * 0.16, 0, 0.34)).toFixed(3);
  root.style.setProperty('--coui-spring-soft', `cubic-bezier(0.22, ${softY2}, 0.36, 1)`);
  root.style.setProperty('--coui-spring-bouncy', `cubic-bezier(0.28, ${bouncyY2}, 0.24, 1)`);
  root.style.setProperty('--anim-speed-scale', cfg.speedScale.toFixed(3));
}

type Listener = (cfg: AnimTuning) => void;
type LandListener = (slotKey: string) => void;

class AnimConfigStore {
  private current: AnimTuning = loadInitial();
  private listeners = new Set<Listener>();
  private landListeners = new Set<LandListener>();

  constructor() {
    syncCssCurves(this.current);
  }

  get(): AnimTuning {
    return this.current;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  /** Notify resting AppIcon to play a crisp spring micro-settle pulse right on landing! */
  onIconLand(fn: LandListener): () => void {
    this.landListeners.add(fn);
    return () => {
      this.landListeners.delete(fn);
    };
  }

  emitIconLand(slotKey: string | null): void {
    if (!slotKey || !this.current.iconLandBounce) return;
    this.landListeners.forEach((fn) => fn(slotKey));
  }

  private commit(next: AnimTuning): void {
    this.current = next;
    syncCssCurves(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode
    }
    this.listeners.forEach((fn) => fn(next));
  }

  setPreset(id: Exclude<AnimPresetId, 'custom'>): void {
    const preset = ANIM_PRESETS.find((p) => p.id === id) ?? ANIM_PRESETS[0];
    this.commit({ presetId: preset.id, ...preset.tuning });
  }

  update(patch: Partial<Omit<AnimTuning, 'presetId'>>): void {
    const next: AnimTuning = {
      ...this.current,
      ...patch,
      presetId: 'custom',
    };
    next.speedScale = clamp(next.speedScale, 0.45, 1.8);
    next.bounceScale = clamp(next.bounceScale, 0, 2.2);
    next.staggerScale = clamp(next.staggerScale, 0, 1.8);
    next.depthScale = clamp(next.depthScale, 0, 1.5);
    next.arcScale = clamp(next.arcScale, 0, 1.6);
    this.commit(next);
  }

  reset(): void {
    this.setPreset('coloros17');
  }
}

export const animConfig = new AnimConfigStore();

/** Scale a base COUISpringForce response time (seconds) according to active preset */
export function animResp(baseSec: number, minSec = 0.06, maxSec = 0.95): number {
  return clamp(baseSec * animConfig.get().speedScale, minSec, maxSec);
}

/** Scale a base COUISpringForce bounce according to active preset (clamped safely <= 0.42 so dampingRatio >= 0.58) */
export function animBounce(baseBounce: number, maxBounce = 0.40): number {
  const b = animConfig.get().bounceScale;
  if (baseBounce <= 0) return 0;
  // When bounceScale > 1.2 (OriginOS 6), lift low base bounces slightly so icons & cards visibly breathe
  const extra = b > 1.2 ? (b - 1.2) * 0.08 : 0;
  return clamp(baseBounce * b + extra, 0, maxBounce);
}

/** Scale a stagger offset / threshold cleanly */
export function animStagger(baseValue: number): number {
  return clamp(baseValue * animConfig.get().staggerScale, 0, 0.85);
}

/** Scale wallpaper depth blur & workspace zoom */
export function animDepth(baseValue: number): number {
  return baseValue * animConfig.get().depthScale;
}

/** Scale 2D flick throw-arc velocity */
export function animArc(baseVel: number): number {
  return baseVel * animConfig.get().arcScale;
}

/** Simulate a real COUISpringForce step response curve for crisp SVG visualization inside preset cards! */
export function buildSpringPreviewPath(
  speedScale: number,
  bounceScale: number,
  width = 88,
  height = 30
): string {
  const resp = clamp(0.32 * speedScale, 0.14, 0.60);
  const bounce = clamp(0.14 * bounceScale + (bounceScale > 1.2 ? (bounceScale - 1.2) * 0.09 : 0), 0, 0.44);
  const omega = (2 * Math.PI) / resp;
  const stiffness = omega * omega;
  const damping = 2 * Math.max(0.16, 1 - bounce) * omega;

  let y = 0;
  let v = 0;
  const duration = 0.85;
  const steps = 44;
  const dt = duration / steps;
  const pts: string[] = [];

  for (let i = 0; i <= steps; i++) {
    const px = (i / steps) * width;
    // Map y ∈ [0, 1.3] -> vertical SVG coord [height - 4 .. 4]
    const py = height - 4 - clamp(y, -0.05, 1.32) * ((height - 9) / 1.15);
    pts.push(`${i === 0 ? 'M' : 'L'}${px.toFixed(1)},${py.toFixed(1)}`);

    const sub = 4;
    const h = dt / sub;
    for (let s = 0; s < sub; s++) {
      const a = -stiffness * (y - 1) - damping * v;
      v += a * h;
      y += v * h;
    }
  }
  return pts.join(' ');
}
