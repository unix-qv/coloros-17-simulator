import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  useOS,
  SnapKeyActionId,
  SnapKeyCameraMode,
  SnapKeyTranslateMode,
} from '../context/OSContext';
import { clamp, rubberBand } from '../engine/spring';

export interface SnapKeyOptionDef {
  id: SnapKeyActionId;
  title: string;
  shortLabel: string;
  summary: string;
  ringGradient: string;
  ringGlowColor: string;
  ambientBtnGlow: string;
  iconColor: string;
  isRainbowIcon?: boolean;
  hasDropdown?: 'camera' | 'translate';
  scrollableSummary?: boolean;
  rotateRing?: boolean;
}

// ALL 10 EXACT OnePlus Nord 6 ColorOS 17 Snap Key actions captured directly via ADB (ska_0..ska_9.png) & video!
export const SNAP_KEY_OPTIONS: SnapKeyOptionDef[] = [
  {
    id: 'mind_space',
    title: 'Сохранить в\nMind Space',
    shortLabel: 'Сохранить в Mind Space',
    summary:
      'Нажатие: распознать и сохранить контент на экране.\nНажатие с удержанием: сохранить аудио.\nДважды коснитесь, чтобы открыть Mind Space.',
    ringGradient:
      'conic-gradient(from 205deg at 50% 50%, #75b8ff 0deg, #b292ff 64deg, #ff9ab8 130deg, #ffe49c 204deg, #b8f5a8 268deg, #70e8dc 316deg, #75b8ff 360deg)',
    ringGlowColor: 'rgba(148, 198, 255, 0.42)',
    ambientBtnGlow: 'rgba(130, 195, 255, 0.55)',
    iconColor: '#88c0ff',
    isRainbowIcon: true,
    scrollableSummary: true,
    rotateRing: true,
  },
  {
    id: 'sound',
    title: 'Звук и вибрация',
    shortLabel: 'Звук и вибрация',
    summary:
      'Нажмите и удерживайте, чтобы переключить устройство в режим звонка, вибрации или режима без звука.',
    ringGradient:
      'conic-gradient(from 195deg at 50% 50%, #f25440 0deg, #c23325 96deg, #94261c 176deg, #d93f2f 256deg, #f55a45 326deg, #f25440 360deg)',
    ringGlowColor: 'rgba(236, 70, 52, 0.42)',
    ambientBtnGlow: 'rgba(238, 86, 68, 0.56)',
    iconColor: '#ef4437',
    rotateRing: true,
  },
  {
    id: 'dnd',
    title: 'Не беспокоить',
    shortLabel: 'Не беспокоить',
    summary: 'Нажмите и удерживайте, чтобы включить или выключить режим "Не беспокоить".',
    ringGradient:
      'conic-gradient(from 200deg at 50% 50%, #d6c5eb 0deg, #9d8bb5 102deg, #b7a4ce 200deg, #dfd0f2 300deg, #d6c5eb 360deg)',
    ringGlowColor: 'rgba(196, 174, 224, 0.36)',
    ambientBtnGlow: 'rgba(196, 174, 228, 0.48)',
    iconColor: '#7b68ff',
    rotateRing: true,
  },
  {
    id: 'camera',
    title: 'Камера',
    shortLabel: 'Камера',
    summary: 'Нажмите и удерживайте, чтобы открыть приложение "Камера".',
    ringGradient:
      'conic-gradient(from 210deg at 50% 50%, #ebb034 0deg, #a6721a 115deg, #cf8f22 220deg, #f2ba40 315deg, #ebb034 360deg)',
    ringGlowColor: 'rgba(226, 160, 38, 0.38)',
    ambientBtnGlow: 'rgba(232, 168, 48, 0.54)',
    iconColor: '#f4861f',
    hasDropdown: 'camera',
    rotateRing: true,
  },
  {
    id: 'osee',
    title: 'OSee',
    shortLabel: 'OSee',
    summary: 'Нажмите и удерживайте, чтобы использовать сервис "OSee"',
    ringGradient:
      'conic-gradient(from 185deg at 50% 50%, #f38c3c 0deg, #f5ba4a 110deg, #f0e474 205deg, #f6a442 290deg, #f38c3c 360deg)',
    ringGlowColor: 'rgba(244, 172, 62, 0.40)',
    ambientBtnGlow: 'rgba(244, 194, 78, 0.55)',
    iconColor: '#f4963c',
    isRainbowIcon: true,
    rotateRing: true,
  },
  {
    id: 'flashlight',
    title: 'Фонарик',
    shortLabel: 'Фонарик',
    summary: 'Нажмите и удерживайте, чтобы включить или выключить фонарик.',
    ringGradient:
      'conic-gradient(from 205deg at 50% 50%, #e5deae 0deg, #9d9776 115deg, #c2bc92 225deg, #ece6b8 320deg, #e5deae 360deg)',
    ringGlowColor: 'rgba(222, 212, 158, 0.34)',
    ambientBtnGlow: 'rgba(224, 214, 162, 0.46)',
    iconColor: '#f7d082',
    rotateRing: true,
  },
  {
    id: 'recorder',
    title: 'Диктофон',
    shortLabel: 'Диктофон',
    summary: 'Нажмите и удерживайте, чтобы начать или закончить аудиозапись.',
    ringGradient:
      'conic-gradient(from 195deg at 50% 50%, #f24d3d 0deg, #b82f22 105deg, #d83a2b 220deg, #f55545 325deg, #f24d3d 360deg)',
    ringGlowColor: 'rgba(236, 66, 50, 0.42)',
    ambientBtnGlow: 'rgba(240, 78, 62, 0.56)',
    iconColor: '#eb4335',
    rotateRing: true,
  },
  {
    id: 'translate',
    title: 'Перевести',
    shortLabel: 'Перевести',
    summary: 'Нажмите и удерживайте, чтобы использовать функцию перевода.',
    ringGradient:
      'conic-gradient(from 200deg at 50% 50%, #88c8ec 0deg, #5489aa 115deg, #6baad0 225deg, #92d0f2 320deg, #88c8ec 360deg)',
    ringGlowColor: 'rgba(118, 188, 228, 0.38)',
    ambientBtnGlow: 'rgba(124, 196, 238, 0.52)',
    iconColor: '#1f7bff',
    hasDropdown: 'translate',
    rotateRing: true,
  },
  {
    id: 'screenshot',
    title: 'Снимок экрана',
    shortLabel: 'Снимок экрана',
    summary: 'Нажмите и удерживайте, чтобы сделать снимок экрана.',
    ringGradient:
      'conic-gradient(from 190deg at 50% 50%, #62dad4 0deg, #4b748e 115deg, #54dfd8 225deg, #74e8e2 310deg, #62dad4 360deg)',
    ringGlowColor: 'rgba(92, 218, 212, 0.38)',
    ambientBtnGlow: 'rgba(96, 222, 216, 0.52)',
    iconColor: '#25b7d3',
    rotateRing: true,
  },
  {
    id: 'none',
    title: 'Действие не\nназначено',
    shortLabel: 'Действие не назначено',
    summary: 'Нажатие с удержанием не приведет к выполнению никаких действий.',
    ringGradient:
      'conic-gradient(from 180deg at 50% 50%, #6e6e74 0deg, #4e4e54 140deg, #64646a 250deg, #6e6e74 360deg)',
    ringGlowColor: 'rgba(120, 120, 128, 0.14)',
    ambientBtnGlow: 'rgba(255, 255, 255, 0.24)',
    iconColor: '#d4d4d8',
    rotateRing: false,
  },
];

// Real OnePlus Nord 6 S0.mp4 3D side-profile entrance sprite sheet (28 frames, 7x4 @ 360x784, extracted from OplusGesture.apk!)
const SPRITE_COLS = 7;
const SPRITE_FRAME_W = 360;
const SPRITE_FRAME_H = 784;
const SPRITE_FRAMES = 28;
const SPRITE_URL = 'assets/snap_key/nord6_edge_sprite.webp';
const F0_URL = 'assets/snap_key/nord6_edge_f0.webp';

// Preload both assets immediately at module load so Frame 0 is instant on first open!
let preloadedSprite: HTMLImageElement | null = null;
let preloadedF0: HTMLImageElement | null = null;
if (typeof window !== 'undefined') {
  preloadedF0 = new Image();
  preloadedF0.src = F0_URL;
  preloadedSprite = new Image();
  preloadedSprite.src = SPRITE_URL;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 4.2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const smoothstep = (t: number) => t * t * (3 - 2 * t);

// Crisp Snap Key Icons (exact silhouettes from live_adb_snap.png & ska_1..ska_9.png)
export const SnapKeyGlyph: React.FC<{
  id: SnapKeyActionId;
  size: number;
  color: string;
  hero?: boolean;
}> = ({ id, size, color, hero = false }) => {
  const gradId = `skg_${id}_${hero ? 'h' : 't'}`;
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 48 48',
    fill: 'none',
    style: { display: 'block', flexShrink: 0 } as React.CSSProperties,
  };

  switch (id) {
    case 'mind_space':
      return (
        <svg {...common}>
          {hero && (
            <defs>
              <linearGradient id={gradId} x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffdc58" />
                <stop offset="28%" stopColor="#ff7466" />
                <stop offset="56%" stopColor="#d16bff" />
                <stop offset="80%" stopColor="#4bb4ff" />
                <stop offset="100%" stopColor="#42e6a4" />
              </linearGradient>
            </defs>
          )}
          <path
            d="M21 41C21 37.8 18.6 35.8 15.8 34.4C13.6 33.3 12.2 31.6 12.6 29.4C11.1 28.9 10.2 27.6 10.6 26.2L12.0 22.8C11.1 22.0 10.8 20.6 11.7 19.4L14.2 16.0C15.5 11.6 19.6 8.8 24.8 8.8C27.2 8.8 29.4 9.5 31.2 10.6"
            stroke={hero ? `url(#${gradId})` : color}
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M36.8 23.4C36.8 28.4 33.8 32.5 29.8 34.8C28.5 35.6 28.0 37.2 28.0 39.8"
            stroke={hero ? `url(#${gradId})` : color}
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M32.6 8.2C33.2 12.6 35.8 15.2 40.2 15.8C35.8 16.4 33.2 19.0 32.6 23.4C32.0 19.0 29.4 16.4 25.0 15.8C29.4 15.2 32.0 12.6 32.6 8.2Z"
            fill={hero ? '#42c4c8' : color}
            stroke={hero ? `url(#${gradId})` : 'none'}
            strokeWidth={hero ? '1.2' : '0'}
          />
        </svg>
      );

    case 'sound':
      return (
        <svg {...common}>
          <path
            d="M24 8.5C17.4 8.5 12.5 13.6 12.5 20.2V28.4L9.2 33.0C8.6 33.8 9.2 35.0 10.2 35.0H37.8C38.8 35.0 39.4 33.8 38.8 33.0L35.5 28.4V20.2C35.5 13.6 30.6 8.5 24 8.5Z"
            fill={color}
          />
          <path d="M19.2 37.5C20.2 40.2 22.0 41.6 24 41.6C26.0 41.6 27.8 40.2 28.8 37.5H19.2Z" fill={color} />
        </svg>
      );

    case 'dnd':
      return (
        <svg {...common}>
          <path
            d="M25.6 8.5C16.2 9.1 9.0 16.9 9.0 26.4C9.0 36.2 17.0 44.0 26.8 44.0C33.0 44.0 38.4 40.8 41.6 36.0C32.6 36.4 25.2 29.0 25.2 20.0C25.2 15.6 26.8 11.6 29.4 8.6C28.2 8.5 26.9 8.4 25.6 8.5Z"
            fill={color}
          />
        </svg>
      );

    case 'camera':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M17.8 10.5L15.0 14.2H10.5C7.9 14.2 5.8 16.3 5.8 18.9V34.6C5.8 37.2 7.9 39.3 10.5 39.3H37.5C40.1 39.3 42.2 37.2 42.2 34.6V18.9C42.2 16.3 40.1 14.2 37.5 14.2H33.0L30.2 10.5H17.8ZM24 20.2C20.4 20.2 17.5 23.1 17.5 26.7C17.5 30.3 20.4 33.2 24 33.2C27.6 33.2 30.5 30.3 30.5 26.7C30.5 23.1 27.6 20.2 24 20.2Z"
            fill={color}
          />
        </svg>
      );

    case 'osee':
      return (
        <svg {...common}>
          {hero && (
            <defs>
              <linearGradient id={gradId} x1="8" y1="8" x2="40" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#d8f042" />
                <stop offset="28%" stopColor="#3de0a8" />
                <stop offset="56%" stopColor="#5c8cff" />
                <stop offset="82%" stopColor="#d46aff" />
                <stop offset="100%" stopColor="#ff6454" />
              </linearGradient>
            </defs>
          )}
          <path
            d="M10 18.5V14.2C10 11.9 11.9 10 14.2 10H18.5M29.5 10H33.8C36.1 10 38 11.9 38 14.2V18.5M38 29.5V33.8C38 36.1 36.1 38 33.8 38H29.5M18.5 38H14.2C11.9 38 10 36.1 10 33.8V29.5"
            stroke={hero ? `url(#${gradId})` : color}
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="8.2" stroke={hero ? `url(#${gradId})` : color} strokeWidth="3.8" />
        </svg>
      );

    case 'flashlight':
      return (
        <svg {...common}>
          <rect x="14.2" y="6.8" width="19.6" height="5.0" rx="2.0" fill={color} />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M14.6 14.2H33.4L29.6 21.0V39.2C29.6 40.9 28.2 42.2 26.5 42.2H21.5C19.8 42.2 18.4 40.9 18.4 39.2V21.0L14.6 14.2ZM24 23.0C22.6 23.0 21.5 24.1 21.5 25.5V29.5C21.5 30.9 22.6 32.0 24 32.0C25.4 32.0 26.5 30.9 26.5 29.5V25.5C26.5 24.1 25.4 23.0 24 23.0Z"
            fill={color}
          />
        </svg>
      );

    case 'recorder':
      return (
        <svg {...common}>
          <rect x="17.5" y="7.5" width="13.0" height="21.5" rx="6.5" fill={color} />
          <path d="M12.2 24.0C12.2 30.5 17.5 35.5 24 35.5C30.5 35.5 35.8 30.5 35.8 24.0M24 35.5V41.5M18 41.5H30" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
        </svg>
      );

    case 'translate':
      return (
        <svg {...common}>
          <path d="M15.8 9.2V12.6M9.5 14.2H22.2M19.8 14.2C18.5 19.2 15.5 23.6 10.6 26.8M12.8 18.2C14.8 21.2 17.8 24.2 21.6 26.4" stroke={color} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M29.4 10.0L17.4 38.6" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M26.8 37.8L32.8 22.2L38.8 37.8M29.0 33.0H36.6" stroke={color} strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'screenshot':
      return (
        <svg {...common}>
          <path d="M9.5 25.5V13.2C9.5 10.8 11.4 8.8 13.8 8.8H34.2C36.6 8.8 38.5 10.8 38.5 13.2V25.5" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="16.8" cy="34.6" r="4.6" stroke={color} strokeWidth="3.4" />
          <circle cx="31.2" cy="34.6" r="4.6" stroke={color} strokeWidth="3.4" />
          <path d="M19.6 30.6L31.4 15.2M28.4 30.6L16.6 15.2" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );

    case 'none':
    default:
      return (
        <svg {...common}>
          <circle cx="24" cy="24" r="15.5" stroke={color} strokeWidth="3.4" />
          <path d="M13.2 34.8L34.8 13.2" stroke={color} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );
  }
};

const CAMERA_MODES: SnapKeyCameraMode[] = ['Фото', 'Видео', 'Портрет'];
const TRANSLATE_MODES: SnapKeyTranslateMode[] = ['Текст', 'Голос', 'Экран'];

// Rotating GPU gradient fill layer (clipped cleanly by stadium ring or blurred halo!)
const RingGradientLayer: React.FC<{
  opt: SnapKeyOptionDef;
  opacity: number;
  transitionMs?: number;
}> = ({ opt, opacity, transitionMs = 420 }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      opacity,
      transition: `opacity ${transitionMs}ms cubic-bezier(0.32, 0.1, 0.25, 1)`,
      pointerEvents: 'none',
    }}
  >
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width: '680px',
        height: '680px',
        marginLeft: '-340px',
        marginTop: '-340px',
        background: opt.ringGradient,
        animation: opt.rotateRing ? 'snapRingSpin 7.5s linear infinite' : undefined,
        willChange: opt.rotateRing ? 'transform' : undefined,
      }}
    />
  </div>
);

// 1:1 Authentic OnePlus Nord 6 ColorOS 17 Snap Key Full-Screen Studio Carousel
// Complete with real OplusGesture.apk S0.mp4 3D side-profile zoom -> physical button bloom -> rotating gradient crossfade!
export const SnapKeyScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const os = useOS();
  const initialIdx = Math.max(
    0,
    SNAP_KEY_OPTIONS.findIndex((o) => o.id === os.snapKeyAction)
  );

  const [selectedIndex, setSelectedIndex] = useState<number>(initialIdx);
  // Displayed inner content swaps cleanly after a brief 145ms fade-out beat (exact match to 5.45s..6.56s in video!)
  const [contentIdx, setContentIdx] = useState<number>(initialIdx);
  const [contentPhase, setContentPhase] = useState<'idle' | 'out' | 'in'>('idle');
  // Dual-layer ring gradient crossfade so conic-gradients morph smoothly (never snap!)
  const [prevRingIdx, setPrevRingIdx] = useState<number | null>(null);
  const [ringFadeActive, setRingFadeActive] = useState<boolean>(false);
  // Subtle circular ripple on tapped bottom tab icon (exact match to 5.45s & 6.00s in video!)
  const [rippleTabIdx, setRippleTabIdx] = useState<number | null>(null);

  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  // Direct-DOM refs for 120Hz zero-re-render 2-stage entrance choreography
  const introWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ambientGlowRef = useRef<HTMLDivElement | null>(null);
  const ringShellRef = useRef<HTMLDivElement | null>(null);
  const ringHaloRef = useRef<HTMLDivElement | null>(null);
  const ringInnerMaskRef = useRef<HTMLDivElement | null>(null);
  const ringInnerContentRef = useRef<HTMLDivElement | null>(null);
  const tabItemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const actionBtnRef = useRef<HTMLButtonElement | null>(null);
  const actionBtnLabelRef = useRef<HTMLSpanElement | null>(null);

  const dragRef = useRef({ active: false, startX: 0, startY: 0, t: 0, locked: 'none' as 'none' | 'h' | 'v' });
  const swapTimerRef = useRef<number | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const rippleTimerRef = useRef<number | null>(null);

  const current = SNAP_KEY_OPTIONS[selectedIndex] ?? SNAP_KEY_OPTIONS[0];
  const displayed = SNAP_KEY_OPTIONS[contentIdx] ?? current;
  const prevRingOpt = prevRingIdx !== null ? SNAP_KEY_OPTIONS[prevRingIdx] : null;
  const isApplied = os.snapKeyAction === current.id;

  const selectOption = (nextIdx: number, fromTabTap = false) => {
    const clamped = clamp(nextIdx, 0, SNAP_KEY_OPTIONS.length - 1);
    if (clamped === selectedIndex) return;

    if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
    if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);

    // Crossfade stadium ring gradient from old color to new color
    setPrevRingIdx(selectedIndex);
    setRingFadeActive(false);
    setSelectedIndex(clamped);

    requestAnimationFrame(() => {
      setRingFadeActive(true);
    });
    ringTimerRef.current = window.setTimeout(() => {
      setPrevRingIdx(null);
      setRingFadeActive(false);
    }, 450);

    // Subtle circular touch ripple on bottom tab icon (5.45s / 6.00s in video)
    if (fromTabTap) {
      if (rippleTimerRef.current) window.clearTimeout(rippleTimerRef.current);
      setRippleTabIdx(clamped);
      rippleTimerRef.current = window.setTimeout(() => setRippleTabIdx(null), 320);
    }

    // Two-stage inner fade-out -> brief glowing empty ring beat -> icon+text fade-in
    setContentPhase('out');
    swapTimerRef.current = window.setTimeout(() => {
      setContentIdx(clamped);
      setContentPhase('in');
      swapTimerRef.current = window.setTimeout(() => {
        setContentPhase('idle');
      }, 320);
    }, 145);
  };

  useEffect(() => {
    return () => {
      if (swapTimerRef.current) window.clearTimeout(swapTimerRef.current);
      if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
      if (rippleTimerRef.current) window.clearTimeout(rippleTimerRef.current);
    };
  }, []);

  // 120Hz Direct-DOM Snap Key Entrance Choreography (matches user video snap_entrance_fine.png 1:1!)
  // Phase 1 (0..720ms): Real Nord 6 S0.mp4 3D side-profile holds briefly during Settings push-in, then zooms directly into the physical oval Snap Key button while chassis dims into obsidian.
  // Phase 2 (580..1420ms): Physical oval button (44x136px @ cy=456px) ignites & blooms smoothly into the full 310x586px glowing stadium ring (@ cy=426px), inner icon/title scale up inside, tab icons ripple outward from center, bottom pill rises in.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const sprite = preloadedSprite ?? new Image();
    if (!preloadedSprite) {
      sprite.src = SPRITE_URL;
      preloadedSprite = sprite;
    }
    const f0 = preloadedF0 ?? new Image();
    if (!preloadedF0) {
      f0.src = F0_URL;
      preloadedF0 = f0;
    }

    const drawFrame = (idx: number) => {
      if (!ctx) return;
      if (sprite.complete && sprite.naturalWidth > 0) {
        const col = idx % SPRITE_COLS;
        const row = Math.floor(idx / SPRITE_COLS);
        ctx.drawImage(
          sprite,
          col * SPRITE_FRAME_W,
          row * SPRITE_FRAME_H,
          SPRITE_FRAME_W,
          SPRITE_FRAME_H,
          0,
          0,
          SPRITE_FRAME_W,
          SPRITE_FRAME_H
        );
      } else if (f0.complete && f0.naturalWidth > 0) {
        ctx.drawImage(f0, 0, 0, SPRITE_FRAME_W, SPRITE_FRAME_H);
      } else {
        ctx.fillStyle = '#18181a';
        ctx.fillRect(0, 0, SPRITE_FRAME_W, SPRITE_FRAME_H);
      }
    };

    const applyEntranceAt = (tMs: number) => {
      // 1. 3D Phone Side-Profile Zoom (S0.mp4 frames 0..27)
      // Hold frame 0 for 220ms while Settings push-in lands, then play 28 frames over 500ms (220..720ms)
      const videoProgress = clamp((tMs - 220) / 500, 0, 1);
      const frameIdx = Math.min(SPRITE_FRAMES - 1, Math.floor(videoProgress * SPRITE_FRAMES));
      if (tMs < 780) {
        drawFrame(frameIdx);
        if (introWrapRef.current) {
          const fadeOut = 1 - smoothstep(clamp((tMs - 650) / 120, 0, 1));
          introWrapRef.current.style.opacity = String(fadeOut);
          introWrapRef.current.style.display = 'block';
        }
      } else if (introWrapRef.current) {
        introWrapRef.current.style.opacity = '0';
        introWrapRef.current.style.display = 'none';
      }

      // 2. Glowing Oval Ignition (570..710ms) & Stadium Ring Bloom (650..1400ms)
      const igniteP = smoothstep(clamp((tMs - 570) / 145, 0, 1));
      const bloomRaw = clamp((tMs - 650) / 750, 0, 1);
      const b = easeOutQuint(bloomRaw);

      const w = lerp(44, 310, b);
      const h = lerp(136, 586, b);
      const radius = w / 2;
      const cy = lerp(456, 426, b); // Stage top is 116px -> local center = cy - 116
      const localTop = cy - 116 - h / 2;
      const thickness = lerp(6.8, 42, b);
      const innerRadius = Math.max(8, (w - thickness * 2) / 2);

      if (ringShellRef.current) {
        ringShellRef.current.style.width = `${w.toFixed(2)}px`;
        ringShellRef.current.style.height = `${h.toFixed(2)}px`;
        ringShellRef.current.style.borderRadius = `${radius.toFixed(2)}px`;
        ringShellRef.current.style.top = `${localTop.toFixed(2)}px`;
        ringShellRef.current.style.opacity = String(igniteP);
      }
      if (ringHaloRef.current) {
        const targetHalo = initialIdx === SNAP_KEY_OPTIONS.length - 1 ? 0.14 : 0.48;
        const haloOp = igniteP * lerp(0.24, targetHalo, b);
        const haloBlur = lerp(10, 22, b);
        ringHaloRef.current.style.opacity = haloOp.toFixed(3);
        ringHaloRef.current.style.filter = `blur(${haloBlur.toFixed(1)}px)`;
        ringHaloRef.current.style.borderRadius = `${(radius + 6).toFixed(2)}px`;
      }
      if (ringInnerMaskRef.current) {
        ringInnerMaskRef.current.style.inset = `${thickness.toFixed(2)}px`;
        ringInnerMaskRef.current.style.borderRadius = `${innerRadius.toFixed(2)}px`;
      }
      if (ringInnerContentRef.current) {
        const contentP = easeOutCubic(clamp((tMs - 840) / 500, 0, 1));
        const scale = lerp(0.52, 1.0, contentP);
        ringInnerContentRef.current.style.opacity = contentP.toFixed(3);
        ringInnerContentRef.current.style.transform = `scale(${scale.toFixed(4)})`;
      }
      if (ambientGlowRef.current) {
        const ambP = smoothstep(clamp((tMs - 720) / 580, 0, 1));
        ambientGlowRef.current.style.opacity = (0.42 * ambP).toFixed(3);
      }

      // 3. Bottom Tab Strip Center-Outward Ripple Reveal (exact 2.04s..3.24s in video!)
      tabItemRefs.current.forEach((btn, idx) => {
        if (!btn) return;
        const dist = Math.abs(idx - initialIdx);
        const start = 520 + dist * 115;
        const p = easeOutCubic(clamp((tMs - start) / 280, 0, 1));
        const targetOp = idx === initialIdx ? 1 : 0.36;
        const targetScale = idx === initialIdx ? 1.12 : 0.94;
        const dy = lerp(10, 0, p);
        btn.style.opacity = (targetOp * p).toFixed(3);
        btn.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${lerp(0.84, targetScale, p).toFixed(4)})`;
      });

      // 4. Bottom Action Pill ("Используется" / "Задать") Rise & Text Reveal (exact 2.92s..3.48s!)
      if (actionBtnRef.current) {
        const btnP = easeOutCubic(clamp((tMs - 760) / 360, 0, 1));
        actionBtnRef.current.style.opacity = btnP.toFixed(3);
        actionBtnRef.current.style.transform = `translate3d(0, ${lerp(18, 0, btnP).toFixed(2)}px, 0)`;
      }
      if (actionBtnLabelRef.current) {
        const lblP = smoothstep(clamp((tMs - 960) / 300, 0, 1));
        actionBtnLabelRef.current.style.opacity = lblP.toFixed(3);
      }
    };

    // Apply frame 0 immediately BEFORE browser paint (zero flash of final settled ring!)
    applyEntranceAt(0);

    let rafId = 0;
    let startTime: number | null = null;
    const TOTAL_INTRO_MS = 1440;

    const tick = (now: number) => {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      applyEntranceAt(elapsed);
      if (elapsed < TOTAL_INTRO_MS) {
        rafId = requestAnimationFrame(tick);
      } else {
        // Snap cleanly to exact resting values (never empty-string React-owned styles!) then hand off to React state
        applyEntranceAt(TOTAL_INTRO_MS);
        setIntroDone(true);
      }
    };

    // Wait briefly if sprite is not decoded yet (at most 120ms), then launch timeline
    const startLoop = () => {
      drawFrame(0);
      rafId = requestAnimationFrame(tick);
    };

    if (sprite.complete && sprite.naturalWidth > 0) {
      startLoop();
    } else {
      let started = false;
      const kick = () => {
        if (started) return;
        started = true;
        startLoop();
      };
      sprite.addEventListener('load', kick, { once: true });
      const fallback = window.setTimeout(kick, 140);
      return () => {
        window.clearTimeout(fallback);
        sprite.removeEventListener('load', kick);
        if (rafId) cancelAnimationFrame(rafId);
      };
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [initialIdx]);

  const handleStageDown = (e: React.PointerEvent) => {
    if (!introDone) return;
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, t: performance.now(), locked: 'none' };
  };

  const handleStageMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (d.locked === 'none' && Math.hypot(dx, dy) > 8) {
      d.locked = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
      if (d.locked === 'h') {
        setDragging(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }
    }
    if (d.locked === 'h') {
      let v = dx;
      if ((selectedIndex === 0 && v > 0) || (selectedIndex === SNAP_KEY_OPTIONS.length - 1 && v < 0)) {
        v = rubberBand(v, 180, 0.32);
      }
      setDragX(v);
    }
  };

  const handleStageUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    if (d.locked === 'h') {
      const dx = e.clientX - d.startX;
      const dt = Math.max(16, performance.now() - d.t);
      const vx = dx / dt;
      if ((dx < -48 || vx < -0.35) && selectedIndex < SNAP_KEY_OPTIONS.length - 1) {
        selectOption(selectedIndex + 1, false);
      } else if ((dx > 48 || vx > 0.35) && selectedIndex > 0) {
        selectOption(selectedIndex - 1, false);
      }
      setDragging(false);
      setDragX(0);
    }
  };

  const cycleDropdown = (kind: 'camera' | 'translate') => {
    if (kind === 'camera') {
      const idx = CAMERA_MODES.indexOf(os.snapKeyCameraMode);
      os.setSnapKeyCameraMode(CAMERA_MODES[(idx + 1) % CAMERA_MODES.length]);
    } else {
      const idx = TRANSLATE_MODES.indexOf(os.snapKeyTranslateMode);
      os.setSnapKeyTranslateMode(TRANSLATE_MODES[(idx + 1) % TRANSLATE_MODES.length]);
    }
  };

  // Exact horizontal carousel strip centering (68.3px step from live_adb_snap.xml!)
  const TAB_STEP = 68.3;
  const stripTranslateX = 212 - (selectedIndex * TAB_STEP + TAB_STEP / 2) + dragX * 0.28;

  const isInnerOut = contentPhase === 'out';
  const isInnerIn = contentPhase === 'in';

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: '#111113',
        color: '#ffffff',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Phase 1 Real Nord 6 3D Side-Profile Entrance Canvas (S0.mp4 from OplusGesture.apk) with ColorOS top/bottom dark studio vignette! */}
      <div
        ref={introWrapRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          pointerEvents: 'none',
          background: '#0d0d0f',
        }}
      >
        <canvas
          ref={canvasRef}
          width={SPRITE_FRAME_W}
          height={SPRITE_FRAME_H}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.82) 18%, rgba(0,0,0,0.86) 76%, rgba(0,0,0,0.38) 100%)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.34) 0%, rgba(0,0,0,0.82) 18%, rgba(0,0,0,0.86) 76%, rgba(0,0,0,0.38) 100%)',
          }}
        />
      </div>

      {/* Subtle studio ambient radial glow behind the stadium ring */}
      <div
        ref={ambientGlowRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '426px',
          width: '380px',
          height: '620px',
          transform: 'translate(-50%, -50%)',
          borderRadius: '190px',
          background: current.ringGlowColor,
          filter: 'blur(74px)',
          opacity: introDone ? 0.42 : 0,
          pointerEvents: 'none',
          transition: 'background 460ms var(--coui-ease-move)',
        }}
      />

      {/* Exact ColorOS 17 Top App Bar (matches live_adb_snap.xml: top=55.3, back=18.7 46.7x46.7, title=77.0) */}
      <div
        style={{
          position: 'absolute',
          top: '55px',
          left: 0,
          right: 0,
          height: '61px',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '18.7px',
          gap: '12px',
          zIndex: 12,
        }}
      >
        <button
          type="button"
          aria-label="Назад"
          onClick={onBack}
          className="oplus-pressable"
          style={{
            width: '46.7px',
            height: '46.7px',
            borderRadius: '50%',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.16)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#ffffff',
          }}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 19L5 12L12 5" />
          </svg>
        </button>
        <span style={{ fontSize: '21.5px', fontWeight: 600, letterSpacing: '-0.3px', color: '#ffffff' }}>
          Snap Key
        </span>
      </div>

      {/* Swipeable Glowing Stadium Pill Ring Stage (exact proportions from live_adb_snap.png & video!) */}
      <div
        data-no-drag-scroll="true"
        onPointerDown={handleStageDown}
        onPointerMove={handleStageMove}
        onPointerUp={handleStageUp}
        onPointerCancel={handleStageUp}
        style={{
          position: 'absolute',
          top: '116px',
          left: 0,
          right: 0,
          height: '620px',
          touchAction: 'none',
          cursor: introDone ? 'grab' : 'default',
          zIndex: 6,
        }}
      >
        {/* Blooming / Settled Stadium Ring Shell (centered horizontally via left:50% + translateX(-50%)) */}
        <div
          ref={ringShellRef}
          style={{
            position: 'absolute',
            left: '50%',
            top: '17px', // 116 + 17 = 133px -> cy = 426px
            width: '310px',
            height: '586px',
            borderRadius: '155px',
            transform: `translate3d(calc(-50% + ${dragX * 0.22}px), 0, 0) scale(${dragging ? 0.985 : 1})`,
            transition: dragging ? 'none' : 'transform 360ms var(--coui-spring-soft)',
            willChange: 'transform, width, height, top, opacity',
          }}
        >
          {/* Outer Luminous Halo Bloom (dual-layer gradient crossfade + living rotation!) */}
          <div
            ref={ringHaloRef}
            style={{
              position: 'absolute',
              inset: '-6px',
              borderRadius: '161px',
              overflow: 'hidden',
              filter: 'blur(22px)',
              opacity: introDone ? (current.id === 'none' ? 0.14 : 0.48) : 0,
              transition: introDone ? 'opacity 360ms ease' : 'none',
              pointerEvents: 'none',
            }}
          >
            {prevRingOpt && (
              <RingGradientLayer opt={prevRingOpt} opacity={ringFadeActive ? 0 : 1} />
            )}
            <RingGradientLayer
              opt={current}
              opacity={prevRingOpt ? (ringFadeActive ? 1 : 0) : 1}
            />
          </div>

          {/* Main Thick 3D Glowing Stadium Ring (42px thick border, dual-layer crossfade + living rotation!) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: 'inherit',
              overflow: 'hidden',
              boxShadow:
                'inset 0 2px 10px rgba(255, 255, 255, 0.24), inset 0 -4px 14px rgba(0, 0, 0, 0.34)',
            }}
          >
            {prevRingOpt && (
              <RingGradientLayer opt={prevRingOpt} opacity={ringFadeActive ? 0 : 1} />
            )}
            <RingGradientLayer
              opt={current}
              opacity={prevRingOpt ? (ringFadeActive ? 1 : 0) : 1}
            />
            {/* Crisp specular bevel highlight rim */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 'inherit',
                boxShadow:
                  'inset 0 2px 9px rgba(255, 255, 255, 0.24), inset 0 -4px 14px rgba(0, 0, 0, 0.32)',
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Dark Inner 3D Bevel Depth Mask */}
          <div
            ref={ringInnerMaskRef}
            style={{
              position: 'absolute',
              inset: '42px',
              borderRadius: '113px',
              background: 'radial-gradient(ellipse at 50% 44%, #1f1f22 0%, #151517 100%)',
              boxShadow:
                '0 0 18px rgba(0, 0, 0, 0.58), inset 0 1px 2px rgba(255, 255, 255, 0.05)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '28px 18px 24px',
              textAlign: 'center',
              overflow: 'hidden',
            }}
          >
            {/* Animated Inner Feature Icon + Title + Summary (exact 2-stage dissolve with icon lead from 5.63s..6.56s!) */}
            <div
              ref={ringInnerContentRef}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '190px',
                flexShrink: 0,
                willChange: 'transform, opacity',
              }}
            >
              <div
                style={{
                  width: '78px',
                  height: '78px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                  opacity: isInnerOut ? 0 : 1,
                  transform: isInnerOut ? 'scale(0.88)' : 'scale(1)',
                  transition: isInnerOut
                    ? 'opacity 135ms ease-out, transform 135ms ease-out'
                    : 'opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
                  animation: isInnerIn ? 'snapIconIn 250ms cubic-bezier(0.22, 1, 0.36, 1) both' : undefined,
                }}
              >
                <SnapKeyGlyph id={displayed.id} size={74} color={displayed.iconColor} hero />
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: '100%',
                  opacity: isInnerOut ? 0 : 1,
                  transform: isInnerOut ? 'scale(0.94) translate3d(0, 4px, 0)' : 'scale(1) translate3d(0, 0, 0)',
                  transition: isInnerOut
                    ? 'opacity 130ms ease-out, transform 130ms ease-out'
                    : 'opacity 260ms cubic-bezier(0.22, 1, 0.36, 1) 45ms, transform 280ms cubic-bezier(0.22, 1, 0.36, 1) 45ms',
                  animation: isInnerIn ? 'snapTextIn 280ms cubic-bezier(0.22, 1, 0.36, 1) 45ms both' : undefined,
                }}
              >
                <div
                  style={{
                    fontSize: '23px',
                    fontWeight: 500,
                    lineHeight: 1.24,
                    letterSpacing: '-0.35px',
                    color: '#ffffff',
                    whiteSpace: 'pre-line',
                    marginBottom: '10px',
                  }}
                >
                  {displayed.title}
                </div>

                <div
                  className={displayed.scrollableSummary ? 'no-scrollbar' : undefined}
                  style={{
                    fontSize: '13.8px',
                    lineHeight: 1.38,
                    color: 'rgba(255, 255, 255, 0.56)',
                    whiteSpace: 'pre-line',
                    maxWidth: '188px',
                    maxHeight: '196px',
                    overflowY: displayed.scrollableSummary ? 'auto' : 'visible',
                  }}
                >
                  {displayed.summary}
                </div>

                {/* Sub-mode Pill Selector ("Фото ↕" on Camera & "Текст ↕" on Translate) */}
                {displayed.hasDropdown && (
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => cycleDropdown(displayed.hasDropdown!)}
                    className="oplus-pressable"
                    style={{
                      marginTop: '16px',
                      height: '33px',
                      padding: '0 14px',
                      borderRadius: '17px',
                      border: '1px solid rgba(255, 255, 255, 0.24)',
                      background: 'rgba(255, 255, 255, 0.06)',
                      color: '#ffffff',
                      fontSize: '13.5px',
                      fontWeight: 500,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      cursor: 'pointer',
                    }}
                  >
                    <span>
                      {displayed.hasDropdown === 'camera' ? os.snapKeyCameraMode : os.snapKeyTranslateMode}
                    </span>
                    <svg width="11" height="14" viewBox="0 0 12 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2.5 5.8L6 2.3L9.5 5.8M2.5 10.2L6 13.7L9.5 10.2" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered Horizontal Icon Tab Strip (exact y=752px, step=68.3px from live_adb_snap.xml!) */}
      <div
        style={{
          position: 'absolute',
          top: '752px',
          left: 0,
          right: 0,
          height: '52px',
          overflow: 'hidden',
          zIndex: 8,
          maskImage: 'linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '100%',
            transform: `translate3d(${stripTranslateX}px, 0, 0)`,
            transition: dragging ? 'none' : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: 'transform',
          }}
        >
          {SNAP_KEY_OPTIONS.map((opt, idx) => {
            const active = idx === selectedIndex;
            const showRipple = rippleTabIdx === idx;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  tabItemRefs.current[idx] = el;
                }}
                type="button"
                aria-label={opt.shortLabel}
                onClick={() => selectOption(idx, true)}
                style={{
                  position: 'relative',
                  width: `${TAB_STEP}px`,
                  height: '48px',
                  flexShrink: 0,
                  background: 'none',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  opacity: introDone ? (active ? 1 : 0.36) : 0,
                  transform: introDone
                    ? `translate3d(0, 0, 0) scale(${active ? 1.12 : 0.94})`
                    : 'translate3d(0, 10px, 0) scale(0.84)',
                  transition: introDone ? 'opacity 240ms ease, transform 280ms var(--coui-spring-soft)' : 'none',
                }}
              >
                {showRipple && (
                  <span
                    style={{
                      position: 'absolute',
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      background: 'rgba(255, 255, 255, 0.24)',
                      pointerEvents: 'none',
                      animation: 'snapTabRipple 310ms ease-out forwards',
                    }}
                  />
                )}
                <SnapKeyGlyph id={opt.id} size={28} color="#ffffff" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Ambient-Lit Action Button (exact bounds: left=83.7, top=828.7, 256.7x51.3px, "Используется" / "Задать"!) */}
      <button
        ref={actionBtnRef}
        type="button"
        disabled={isApplied}
        onClick={() => {
          os.setSnapKeyAction(current.id);
          os.showToast(`Snap Key: ${current.shortLabel}`);
        }}
        className={isApplied ? undefined : 'oplus-pressable'}
        style={{
          position: 'absolute',
          left: '83.7px',
          top: '828.7px',
          width: '256.7px',
          height: '51.3px',
          borderRadius: '26px',
          border: 'none',
          zIndex: 8,
          background: isApplied
            ? 'rgba(255, 255, 255, 0.11)'
            : 'rgba(255, 255, 255, 0.16)',
          color: isApplied ? 'rgba(255, 255, 255, 0.34)' : '#ffffff',
          fontSize: '17px',
          fontWeight: 500,
          letterSpacing: '-0.2px',
          cursor: isApplied ? 'default' : 'pointer',
          overflow: 'hidden',
          transition: 'background-color 260ms ease, color 260ms ease',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '-10px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '150px',
            height: '22px',
            borderRadius: '50%',
            background: current.ambientBtnGlow,
            filter: 'blur(12px)',
            opacity: isApplied ? 0.45 : 0.85,
            pointerEvents: 'none',
            transition: 'background 420ms ease, opacity 260ms ease',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: '20%',
            right: '20%',
            height: '1.2px',
            background: `linear-gradient(90deg, transparent 0%, ${current.ambientBtnGlow} 50%, transparent 100%)`,
            pointerEvents: 'none',
            transition: 'background 420ms ease',
          }}
        />
        <span ref={actionBtnLabelRef} style={{ position: 'relative', zIndex: 1 }}>
          {isApplied ? 'Используется' : 'Задать'}
        </span>
      </button>

      <style>{`
        @keyframes snapRingSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes snapIconIn {
          from { opacity: 0; transform: scale(0.84); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes snapTextIn {
          from { opacity: 0; transform: scale(0.95) translate3d(0, 6px, 0); }
          to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); }
        }
        @keyframes snapTabRipple {
          0% { opacity: 0.72; transform: scale(0.62); }
          60% { opacity: 0.36; transform: scale(1.12); }
          100% { opacity: 0; transform: scale(1.28); }
        }
      `}</style>
    </div>
  );
};
