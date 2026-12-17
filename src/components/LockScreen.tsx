import { controlPull } from '../engine/controlPull';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOS, LockShortcutId, FpAnimStyleId } from '../context/OSContext';
import { StatusBar } from './StatusBar';
import { SystemIcon } from './SystemVectors';
import { AodEdgeLighting, AodInfoCluster, AodStyleArtwork } from './AodDisplay';
import { clamp } from '../engine/spring';
import { lockMorph, smoothstep, LockMorphFrame } from '../engine/lockMorph';

const DRAG_UNLOCK_RANGE = 360; // Generous, smooth virtual px drag distance (not hypersensitive!)

function parseRgba(str: string): [number, number, number, number] | null {
  const m = str.match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] !== undefined ? Number(m[4]) : 1];
}

function lerpColor(a: string, b: string, t: number): string {
  const ca = parseRgba(a);
  const cb = parseRgba(b);
  if (!ca || !cb) return t > 0.5 ? b : a;
  const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
  const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
  const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
  const al = Number((ca[3] + (cb[3] - ca[3]) * t).toFixed(3));
  return `rgba(${r}, ${g}, ${bl}, ${al})`;
}

const SHORTCUT_META: Record<LockShortcutId, { icon: string; label: string; action: 'app' | 'flash' | 'none'; target?: string }> = {
  google: { icon: 'gemini', label: 'Google Ассистент', action: 'app', target: 'chrome' },
  flashlight: { icon: 'flashlight', label: 'Фонарик', action: 'flash' },
  recorder: { icon: 'mic', label: 'Диктофон', action: 'app', target: 'recorder' },
  camera: { icon: 'cameraSimple', label: 'Камера', action: 'app', target: 'camera' },
  calculator: { icon: 'calculator', label: 'Калькулятор', action: 'app', target: 'calculator' },
  compass: { icon: 'compass', label: 'Компас', action: 'app', target: 'compass' },
  none: { icon: '', label: 'Нет', action: 'none' },
};

// Reusable Optical Fingerprint Burst Effect (used live on Lock/AOD AND in Settings Fingerprint Animation preview!)
export const FingerprintBurstEffect: React.FC<{ styleId: FpAnimStyleId; active: boolean }> = ({ styleId, active }) => {
  if (!active || styleId === 'none') return null;

  if (styleId === 'cosmos') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            inset: '-16px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(165,216,255,0.95) 0%, rgba(124,92,255,0.55) 45%, transparent 72%)',
            animation: 'fpBurstGlow 560ms var(--coui-ease-move) forwards',
            pointerEvents: 'none',
          }}
        />
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '4px',
              height: '18px',
              borderRadius: '2px',
              background: i % 2 === 0 ? '#99d6ff' : '#d0bfff',
              transformOrigin: 'center -20px',
              transform: `translate(-50%, -50%) rotate(${i * 30}deg)`,
              animation: 'fpBurstGlow 520ms var(--coui-ease-move) forwards',
              pointerEvents: 'none',
            }}
          />
        ))}
      </>
    );
  }

  if (styleId === 'ripple') {
    return (
      <>
        {[0, 80, 160].map((delay) => (
          <div
            key={delay}
            style={{
              position: 'absolute',
              inset: '4px',
              borderRadius: '50%',
              border: '2.5px solid rgba(110, 210, 255, 0.92)',
              boxShadow: '0 0 18px rgba(56, 178, 255, 0.72)',
              animation: `fpBurstRing 580ms var(--coui-ease-move) ${delay}ms forwards`,
              pointerEvents: 'none',
            }}
          />
        ))}
      </>
    );
  }

  if (styleId === 'energy') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            inset: '-14px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(92,255,196,0.96) 0%, rgba(26,140,255,0.68) 46%, transparent 74%)',
            animation: 'fpBurstGlow 540ms var(--coui-ease-move) forwards',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '2px',
            borderRadius: '50%',
            border: '3.5px solid #5cffc4',
            boxShadow: '0 0 26px rgba(44, 232, 162, 0.9)',
            animation: 'fpBurstRing 520ms var(--coui-ease-move) forwards',
            pointerEvents: 'none',
          }}
        />
      </>
    );
  }

  if (styleId === 'prism') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            inset: '-16px',
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, #ff5e7e, #ffbe3b, #4ce68a, #3b9eff, #a86bff, #ff5e7e)',
            filter: 'blur(10px)',
            animation: 'fpBurstGlow 580ms var(--coui-ease-move) forwards',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: '4px',
            borderRadius: '50%',
            border: '3px solid rgba(255, 255, 255, 0.92)',
            animation: 'fpBurstRing 540ms var(--coui-ease-move) forwards',
            pointerEvents: 'none',
          }}
        />
      </>
    );
  }

  // Default 'halo' (Ореол — golden-white ColorOS 17 optical burst!)
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: '-12px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,248,228,0.95) 0%, rgba(145,212,255,0.62) 45%, transparent 72%)',
          animation: 'fpBurstGlow 560ms var(--coui-ease-move) forwards',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '4px',
          borderRadius: '50%',
          border: '3px solid rgba(255, 236, 198, 0.94)',
          boxShadow: '0 0 22px rgba(255, 214, 150, 0.85)',
          animation: 'fpBurstRing 540ms var(--coui-ease-move) forwards',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: '4px',
          borderRadius: '50%',
          border: '2px solid rgba(140, 212, 255, 0.85)',
          animation: 'fpBurstRing 540ms var(--coui-ease-move) 90ms forwards',
          pointerEvents: 'none',
        }}
      />
    </>
  );
};

// Crisp vector SVG for Steps widget (replaces Windows emoji!)
const StepsIcon: React.FC<{ size?: number; color?: string }> = ({ size = 16, color = '#ffffff' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="13" cy="4.5" r="2" fill={color} stroke="none" />
    <path d="M10.5 9.5L13 8.5L15.5 11.5L18 12.5M13 8.5L11 14L8.5 19.5M11 14L14.5 16L15.5 20.5" />
  </svg>
);

// Continuous 3-State OLED Sleep / AOD <-> Flux Depth Lock Screen <-> Home Screen Layer!
// Outer #000000 shell NEVER scales smaller than 1.0 so ZERO wallpaper bleeds around AOD bezels!
// Swipe-up & Spring Settle run at 120Hz via lockMorph direct-DOM engine (ZERO React re-renders, ZERO twitch!)
export const LockScreen: React.FC = () => {
  const os = useOS();
  const [aodDimmedOut, setAodDimmedOut] = useState(false);

  const wpBgRef = useRef<HTMLImageElement>(null);
  const wpFgRef = useRef<HTMLImageElement>(null);
  const clockWrapRef = useRef<HTMLDivElement>(null);
  const clockTextRef = useRef<HTMLDivElement>(null);
  const stackedClockRef = useRef<HTMLDivElement>(null);
  const homeDateRef = useRef<HTMLDivElement>(null);
  const lockStatusRef = useRef<HTMLDivElement>(null);
  const lockChromeRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef({
    active: false,
    x: 0,
    y: 0,
    t: 0,
    lastP: 0,
    lastT: 0,
    velP: 0,
    startP: 0,
    relX: 212,
    relY: 450,
    scale: 1,
    startedOnPill: false,
    moved: false,
    shadeMode: false,
  });
  const longPressTimerRef = useRef<number | null>(null);
  const lastTapRef = useRef<number>(0);
  const aodSleepTimerRef = useRef<number | null>(null);

  const isAOD = os.displayPower === 'aod' && os.isLocked;
  const isLitLock = os.displayPower === 'on' && os.isLocked;
  const isUnlocked = !os.isLocked;

  // Check if AOD should be visible under current ColorOS Display Mode (Энергосбережение / По расписанию / Весь день)
  const hr = os.now.getHours();
  const withinSchedule = hr >= 8 && hr < 23;
  const aodShouldRender =
    isAOD &&
    os.aodEnabled &&
    !aodDimmedOut &&
    (os.aodDisplayMode !== 'scheduled' || withinSchedule);

  // Power-saving AOD auto-sleep timer (fades cleanly to pure OLED black after 10s, tap once to reveal!)
  useEffect(() => {
    if (aodSleepTimerRef.current) {
      window.clearTimeout(aodSleepTimerRef.current);
      aodSleepTimerRef.current = null;
    }
    if (!isAOD) {
      setAodDimmedOut(false);
      return;
    }
    if (os.aodDisplayMode === 'power_save' && os.aodEnabled && !aodDimmedOut) {
      aodSleepTimerRef.current = window.setTimeout(() => {
        setAodDimmedOut(true);
      }, 10000);
    }
    return () => {
      if (aodSleepTimerRef.current) {
        window.clearTimeout(aodSleepTimerRef.current);
        aodSleepTimerRef.current = null;
      }
    };
  }, [isAOD, os.aodDisplayMode, os.aodEnabled, aodDimmedOut]);

  // Quietly reset lockMorph to 0 AFTER LockScreen is hidden at opacity: 0 on Home (ZERO 1-frame flash!)
  useEffect(() => {
    if (isUnlocked && (lockMorph.state.p > 0 || lockMorph.state.active)) {
      lockMorph.reset(0);
    }
  }, [isUnlocked]);

  // Real AMOLED subtle anti-burn-in pixel shift (±3px per minute while on AOD)
  const burnShiftX = isAOD ? ((os.now.getMinutes() % 5) - 2) * 1.5 : 0;
  const burnShiftY = isAOD ? (((os.now.getMinutes() + 2) % 5) - 2) * 1.5 : 0;

  const [hh, mm] = os.timeStr.split(':');
  // CRITICAL: Only morph Lock Clock into Home Flux Clock when unlocking directly to Home Page 0 (NEVER over an open App like Settings!)
  const canMorphToHomeClock =
    !os.activeAppId &&
    os.screenMode !== 'recents' &&
    os.homePage === 0 &&
    os.lockClockLayout !== 'stacked';
  const showFluxClockInAod = aodShouldRender && os.aodStyle === 'flux';
  const showSeparateAodClock = aodShouldRender && os.aodStyle !== 'flux';

  const baseLockHeight =
    os.lockClockLayout === 'classic' ? Math.min(520, os.lockClockHeight) : os.lockClockHeight;
  const lockBaseScale = os.lockClockLayout === 'classic' ? 74 / 112 : 70 / 112;
  const lockStartTx = os.lockClockLayout === 'tall' ? -66 : 0;
  const lockStartTop = os.lockClockLayout === 'classic' ? 122 : 108;
  const homeTargetTop = 130;

  const baseClockColor =
    os.lockClockColor === 'auto' ? os.wallpaper.clockTint : os.lockClockColor;
  const homeClockColor =
    os.lockClockColor === 'auto' ? os.wallpaper.homeClockTint : os.lockClockColor;

  const targetHeightAxis = isAOD
    ? showFluxClockInAod
      ? Math.max(240, Math.round(baseLockHeight * 0.84))
      : 320
    : baseLockHeight;

  const targetWeightAxis = showFluxClockInAod
    ? Math.max(300, Math.round(os.lockClockWeight * 0.64))
    : os.lockClockWeight;

  // Flux AOD: softly dimmed twilight wallpaper behind the clock, ZERO depth cutout mask over the clock on AOD!
  const wpBgOpacity = isAOD ? (showFluxClockInAod ? 0.36 : 0) : 1;
  const wpFgOpacity = isAOD ? 0 : 1;
  const wpScale = isAOD ? (showFluxClockInAod ? 0.965 : 0.94) : 1.06;

  const wpBgFilter = isAOD
    ? showFluxClockInAod
      ? 'brightness(0.44) saturate(0.76)'
      : 'brightness(0.06) saturate(0.4)'
    : 'brightness(1) saturate(1)';
  const wpFgFilter = isAOD ? 'brightness(0.44) saturate(0.76)' : 'brightness(1) saturate(1)';

  const restClockTx = isAOD ? lockStartTx + (showFluxClockInAod ? burnShiftX : 0) : lockStartTx;
  const restClockTy = isAOD ? (showFluxClockInAod ? 14 + burnShiftY : -26) : 0;
  const restClockScale = isAOD
    ? showFluxClockInAod
      ? lockBaseScale * 0.94
      : lockBaseScale * 0.82
    : lockBaseScale;
  const restClockOpacity = isAOD ? (showFluxClockInAod ? 0.9 : 0) : 1;
  const stackedRestTransform = `translate3d(${showFluxClockInAod ? burnShiftX : 0}px, ${
    isAOD ? (showFluxClockInAod ? 14 + burnShiftY : -26) : 0
  }px, 0) scale(${isAOD ? (showFluxClockInAod ? 0.94 : 0.82) : 1})`;

  // Live snapshot ref so the 120Hz subscriber reads fresh settings without ever re-subscribing
  const cfgRef = useRef({
    isAOD,
    isLitLock,
    isUnlocked,
    canMorphToHomeClock,
    homePage: os.homePage,
    baseLockHeight,
    lockClockWeight: os.lockClockWeight,
    lockClockLayout: os.lockClockLayout,
    lockBaseScale,
    lockStartTx,
    lockStartTop,
    homeTargetTop,
    baseClockColor,
    homeClockColor,
    wpBgOpacity,
    wpFgOpacity,
    wpScale,
    restClockTx,
    restClockTy,
    restClockScale,
    restClockOpacity,
    targetWeightAxis,
    targetHeightAxis,
    stackedRestTransform,
  });
  cfgRef.current = {
    isAOD,
    isLitLock,
    isUnlocked,
    canMorphToHomeClock,
    homePage: os.homePage,
    baseLockHeight,
    lockClockWeight: os.lockClockWeight,
    lockClockLayout: os.lockClockLayout,
    lockBaseScale,
    lockStartTx,
    lockStartTop,
    homeTargetTop,
    baseClockColor,
    homeClockColor,
    wpBgOpacity,
    wpFgOpacity,
    wpScale,
    restClockTx,
    restClockTy,
    restClockScale,
    restClockOpacity,
    targetWeightAxis,
    targetHeightAxis,
    stackedRestTransform,
  };

  const applyFrameRef = useRef<(frame: LockMorphFrame) => void>(() => {});

  // Direct 120Hz Lock <-> Home Flux Clock, Depth Mountain & Chrome Morph (ZERO React re-renders!)
  // Clearing el.style.transition = '' cleanly reverts to the .lock-aod-* CSS class transitions so AOD <-> Lock stays silky forever!
  const hadMorphOverridesRef = useRef(false);
  useEffect(() => {
    const restoreRestingState = () => {
      if (!hadMorphOverridesRef.current) return;
      hadMorphOverridesRef.current = false;
      const cfg = cfgRef.current;

      if (wpBgRef.current) {
        wpBgRef.current.style.transition = '';
        wpBgRef.current.style.transform = `translate3d(0px, 0, 0) scale(${cfg.wpScale})`;
        wpBgRef.current.style.opacity = String(cfg.wpBgOpacity);
      }
      if (wpFgRef.current) {
        wpFgRef.current.style.transition = '';
        wpFgRef.current.style.transform = `translate3d(0px, 0, 0) scale(${cfg.wpScale})`;
        wpFgRef.current.style.opacity = String(cfg.wpFgOpacity);
      }
      if (clockWrapRef.current) {
        clockWrapRef.current.style.transition = '';
        clockWrapRef.current.style.transform = `translate3d(calc(-50% + ${cfg.restClockTx}px), ${cfg.restClockTy}px, 0) scale(${cfg.restClockScale})`;
        clockWrapRef.current.style.opacity = String(cfg.restClockOpacity);
      }
      if (clockTextRef.current) {
        clockTextRef.current.style.transition = '';
        clockTextRef.current.style.fontVariationSettings = `'wght' ${cfg.targetWeightAxis}, 'HGHT' ${cfg.targetHeightAxis}`;
        clockTextRef.current.style.color = cfg.baseClockColor;
      }
      if (stackedClockRef.current) {
        stackedClockRef.current.style.transition = '';
        stackedClockRef.current.style.transform = cfg.stackedRestTransform;
        stackedClockRef.current.style.opacity = String(cfg.restClockOpacity);
      }
      if (homeDateRef.current) {
        homeDateRef.current.style.transition = '';
        homeDateRef.current.style.transform = 'translate3d(-50%, -10px, 0)';
        homeDateRef.current.style.opacity = '0';
      }
      if (lockStatusRef.current) {
        lockStatusRef.current.style.transition = '';
        lockStatusRef.current.style.opacity = cfg.isAOD ? '0' : '1';
      }
      if (lockChromeRef.current) {
        lockChromeRef.current.style.transition = '';
        lockChromeRef.current.style.transform = `translate3d(0, ${cfg.isAOD ? 18 : 0}px, 0)`;
        lockChromeRef.current.style.opacity = cfg.isAOD ? '0' : '1';
      }
    };

    const applyFrame = (frame: LockMorphFrame) => {
      const cfg = cfgRef.current;
      if (cfg.isAOD || cfg.isUnlocked) {
        restoreRestingState();
        return;
      }

      const p = frame.p;
      if (!frame.active && p <= 0.001) {
        restoreRestingState();
        return;
      }

      hadMorphOverridesRef.current = true;
      const wpScale = 1.06 - p * 0.02;
      const wpShiftX = -cfg.homePage * 7 * p;

      if (wpBgRef.current) {
        wpBgRef.current.style.transition = 'none';
        wpBgRef.current.style.transform = `translate3d(${wpShiftX}px, 0, 0) scale(${wpScale})`;
        wpBgRef.current.style.opacity = String(1 - smoothstep(0.08, 0.82, p));
      }

      if (wpFgRef.current) {
        wpFgRef.current.style.transition = 'none';
        wpFgRef.current.style.transform = `translate3d(${wpShiftX}px, 0, 0) scale(${wpScale})`;
        wpFgRef.current.style.opacity = String(1 - smoothstep(0.0, 0.56, p));
      }

      if (cfg.lockClockLayout === 'stacked') {
        if (stackedClockRef.current) {
          stackedClockRef.current.style.transition = 'none';
          stackedClockRef.current.style.opacity = String(1 - smoothstep(0.04, 0.68, p));
          stackedClockRef.current.style.transform = `translate3d(0, ${-p * 54}px, 0) scale(${1 - p * 0.12})`;
        }
      } else {
        if (clockWrapRef.current) {
          clockWrapRef.current.style.transition = 'none';
          if (cfg.canMorphToHomeClock) {
            const tx = cfg.lockStartTx * (1 - p);
            const ty = (cfg.homeTargetTop - cfg.lockStartTop) * p;
            const sc = cfg.lockBaseScale + (1 - cfg.lockBaseScale) * p;
            clockWrapRef.current.style.transform = `translate3d(calc(-50% + ${tx}px), ${ty}px, 0) scale(${sc})`;
            clockWrapRef.current.style.opacity = '1';
          } else {
            clockWrapRef.current.style.transform = `translate3d(calc(-50% + ${cfg.lockStartTx}px), ${-p * 54}px, 0) scale(${cfg.lockBaseScale * (1 - p * 0.12)})`;
            clockWrapRef.current.style.opacity = String(1 - smoothstep(0.05, 0.72, p));
          }
        }
        if (clockTextRef.current) {
          const hght = cfg.canMorphToHomeClock
            ? Math.max(1, Math.round(cfg.baseLockHeight + (1 - cfg.baseLockHeight) * p))
            : Math.max(180, Math.round(cfg.baseLockHeight - p * 420));
          clockTextRef.current.style.transition = 'none';
          clockTextRef.current.style.fontVariationSettings = `'wght' ${cfg.lockClockWeight}, 'HGHT' ${hght}`;
          clockTextRef.current.style.color = lerpColor(cfg.baseClockColor, cfg.homeClockColor, p);
        }
      }

      if (homeDateRef.current) {
        homeDateRef.current.style.transition = 'none';
        homeDateRef.current.style.opacity = String(smoothstep(0.42, 0.92, p));
        homeDateRef.current.style.transform = `translate3d(-50%, ${-(1 - p) * 10}px, 0)`;
      }

      if (lockStatusRef.current) {
        lockStatusRef.current.style.transition = 'none';
        // Sequential fade-out (0.06..0.44) before Home StatusBar fades in (0.48..0.84) so Mega5G and time NEVER overlap!
        lockStatusRef.current.style.opacity = String(1 - smoothstep(0.06, 0.44, p));
      }

      if (lockChromeRef.current) {
        lockChromeRef.current.style.transition = 'none';
        lockChromeRef.current.style.opacity = String(1 - smoothstep(0.0, 0.48, p));
        lockChromeRef.current.style.transform = `translate3d(0, ${-p * 34}px, 0)`;
      }
    };

    applyFrameRef.current = applyFrame;
    const unsub = lockMorph.subscribe(applyFrame);
    if (lockMorph.state.active || lockMorph.state.p > 0.001) {
      applyFrame(lockMorph.state);
    }
    return unsub;
  }, []);

  // Re-apply active morph frame synchronously before paint if any React re-render (e.g. 1s clock tick) occurs mid-drag/spring!
  useLayoutEffect(() => {
    if (!isAOD && !isUnlocked && (lockMorph.state.active || lockMorph.state.p > 0.001)) {
      applyFrameRef.current(lockMorph.state);
    }
  });

  const clearLongPress = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const triggerSpringUnlock = (initialVel = 0.85) => {
    lockMorph.springTo(1, initialVel, () => {
      os.unlockToHome(true);
    });
  };

  const handleShortcutClick = (shortcut: LockShortcutId, e: React.MouseEvent) => {
    e.stopPropagation();
    const meta = SHORTCUT_META[shortcut];
    if (!meta || meta.action === 'none') return;
    if (meta.action === 'flash') {
      os.toggleQS('flashlight');
    } else if (meta.target) {
      os.unlockToHome(false);
      os.openApp(meta.target);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (isUnlocked || os.lockEditorOpen) return;
    if (isAOD) {
      if (os.aodEnabled && os.aodDisplayMode === 'power_save' && aodDimmedOut) {
        // First tap in Power-Saving OLED sleep gently illuminates AOD!
        setAodDimmedOut(false);
        return;
      }
      os.wakeScreen();
      return;
    }

    const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
    const sr = screenEl?.getBoundingClientRect();
    const scale = sr ? sr.height / 924 : 1;
    const relX = sr ? ((e.clientX - sr.left) / sr.width) * 424 : 212;
    const relY = sr ? ((e.clientY - sr.top) / sr.height) * 924 : 450;
    const targetEl = e.target as HTMLElement | null;
    const startedOnPill = Boolean(targetEl?.closest('[data-lock-pill="true"]'));
    const nowT = performance.now();
    const curP = lockMorph.state.p;

    // Catch smoothly mid-flight if user touches during spring return!
    if (lockMorph.state.active) {
      lockMorph.beginDrag();
    }

    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      t: nowT,
      lastP: curP,
      lastT: nowT,
      velP: 0,
      startP: curP,
      relX,
      relY,
      scale,
      startedOnPill,
      moved: false,
      shadeMode: false,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

    clearLongPress();
    if (!startedOnPill && curP < 0.05) {
      longPressTimerRef.current = window.setTimeout(() => {
        dragRef.current.active = false;
        lockMorph.reset(0);
        os.openLockEditor('lock');
      }, 520);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active || !isLitLock) return;

    const sc = Math.max(0.35, d.scale);
    const vdx = (e.clientX - d.x) / sc;
    const vdy = (e.clientY - d.y) / sc;

    if (Math.hypot(vdx, vdy) > 8) {
      d.moved = true;
      clearLongPress();
    }

    // Top shade pull when dragging downward from upper area and not already mid-unlock
    if (!d.shadeMode && d.startP < 0.02 && vdy > 20 && d.relY < 260 && lockMorph.state.p < 0.02) {
      d.shadeMode = true;
    }

    if (d.shadeMode) {
      lockMorph.reset(0);
      const sp = d.relX >= 212 ? controlPull(vdy) : clamp(vdy / 220, 0, 1);
      os.setShadeDrag(d.relX >= 212 ? 'cc' : 'notif', sp);
      return;
    }

    const nextP = clamp(d.startP + -vdy / DRAG_UNLOCK_RANGE, 0, 1);
    const nowT = performance.now();
    const dtSec = Math.max(0.004, (nowT - d.lastT) / 1000);
    const instVel = (nextP - d.lastP) / dtSec;
    d.velP = d.velP * 0.55 + instVel * 0.45;
    d.lastP = nextP;
    d.lastT = nowT;

    if (nextP > 0 || lockMorph.state.active) {
      lockMorph.setDragProgress(nextP);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    clearLongPress();
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;

    const sc = Math.max(0.35, d.scale);
    const vdx = (e.clientX - d.x) / sc;
    const vdy = (e.clientY - d.y) / sc;
    const dt = Math.max(16, performance.now() - d.t);
    const vvy = vdy / dt;

    if (d.shadeMode || os.shadeDragType !== 'none') {
      const targetType = os.shadeDragType;
      if ((targetType === 'cc' ? vdy > 96 : os.shadeDragProgress > 0.28) || vvy > 0.45) {
        if (targetType === 'cc') os.setCcOpen(true);
        else os.setNotifOpen(true);
      } else {
        os.setShadeDrag('none', 0);
      }
      lockMorph.reset(0);
      return;
    }

    // Tapping the bottom pill smoothly glides into Home via the exact same spring!
    if (d.startedOnPill && !d.moved && dt < 320) {
      triggerSpringUnlock(0.85);
      return;
    }

    const curP = lockMorph.state.p;
    // Unlock if dragged past 28% OR genuinely flicked upward past 12%
    if (curP > 0.28 || (curP > 0.12 && d.velP > 1.8)) {
      const smoothVel = clamp(d.velP, 0.45, 2.4);
      triggerSpringUnlock(smoothVel);
      return;
    }

    // Partial swipe: gently spring back to Lock Screen carrying finger momentum!
    if (curP > 0.002 || lockMorph.state.active) {
      const returnVel = clamp(d.velP, -2.0, 0.6);
      lockMorph.springTo(0, returnVel);
      return;
    }

    // Double-tap empty lock area to sleep into AOD
    if (os.doubleTapToSleep && Math.hypot(vdx, vdy) < 10 && dt < 280) {
      const nowMs = performance.now();
      if (nowMs - lastTapRef.current < 340) {
        lastTapRef.current = 0;
        os.sleepScreen();
      } else {
        lastTapRef.current = nowMs;
      }
    }
  };

  const renderDigit = (ch: string, isHour: boolean, idx: number, dimForAod = false) => {
    const isRedOne = os.redOneEnabled && isHour && ch === '1';
    return (
      <span
        key={idx}
        style={{
          display: 'inline-block',
          color: dimForAod
            ? isRedOne
              ? 'rgba(220, 62, 74, 0.82)'
              : 'rgba(255, 255, 255, 0.84)'
            : isRedOne
            ? '#d42c39'
            : 'inherit',
          transition: 'color 480ms var(--anim-aod-morph)',
        }}
      >
        {ch}
      </span>
    );
  };

  const leftMeta = SHORTCUT_META[os.lockLeftShortcut];
  const rightMeta = SHORTCUT_META[os.lockRightShortcut];

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 600,
        overflow: 'hidden',
        touchAction: 'none',
        cursor: isAOD ? 'pointer' : 'grab',
        pointerEvents: isUnlocked || os.lockEditorOpen ? 'none' : 'auto',
        background: isAOD ? '#000000' : 'transparent',
        opacity: isUnlocked ? 0 : 1,
        visibility: isUnlocked ? 'hidden' : 'visible',
        // CRITICAL: Outer container stays strictly scale(1) on AOD and during morph so clock lands pixel-exact on Home!
        transform: 'scale(1)',
        transition: isUnlocked ? 'none' : 'background-color 420ms var(--anim-aod-morph)',
        willChange: 'opacity',
      }}
    >
      {/* Pure OLED Black Base (opaque ONLY on AOD so mid-swipe Lock->Home has ZERO brightness dip!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#000000',
          opacity: isAOD ? 1 : 0,
          pointerEvents: 'none',
          transition: 'opacity 480ms var(--anim-aod-morph)',
        }}
      />

      {/* Layer 1: Full-Bleed Wallpaper */}
      <img
        ref={wpBgRef}
        className="lock-aod-wp-bg"
        src={os.wallpaper.src}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: wpBgOpacity,
          transform: `translate3d(0px, 0, 0) scale(${wpScale})`,
          filter: wpBgFilter,
          willChange: 'transform, opacity, filter',
        }}
      />

      {/* Smooth OLED edge vignette for darkened Flux AOD wallpaper (pure black borders!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse 84% 70% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.78) 66%, #000000 94%)',
          opacity: showFluxClockInAod ? 1 : 0,
          pointerEvents: 'none',
          transition: 'opacity 520ms var(--anim-aod-morph)',
          zIndex: 1,
        }}
      />

      {/* Real ColorOS 17 Curved Horizon Light Edge Glow (extracted SystemUI.apk textures!) */}
      <AodEdgeLighting
        styleId={os.edgeLightingStyle}
        active={aodShouldRender && os.edgeLightingStyle !== 'none'}
      />

      {/* Layer 2: Shared-Element Flux Clock (morphs seamlessly at 120Hz from Lock -> Home HomeFluxClockWidget @ 112px, HGHT 1, center!) */}
      {os.lockClockLayout === 'stacked' ? (
        <div
          ref={stackedClockRef}
          className="lock-aod-stacked-clock"
          style={{
            position: 'absolute',
            left: '36px',
            top: '108px',
            zIndex: 2,
            pointerEvents: 'none',
            opacity: restClockOpacity,
            transform: stackedRestTransform,
            transformOrigin: 'left top',
            willChange: 'transform, opacity',
          }}
        >
          <div
            style={{
              fontFamily: `'${os.clockFont}', 'OPPODigitTunable', sans-serif`,
              fontSize: '72px',
              lineHeight: 0.96,
              color: baseClockColor,
              fontVariationSettings: `'wght' ${targetWeightAxis}, 'HGHT' ${Math.min(580, targetHeightAxis)}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              letterSpacing: '1px',
              transition: 'font-variation-settings 480ms var(--anim-aod-morph)',
            }}
          >
            <div>{renderDigit(hh[0], true, 0, showFluxClockInAod)}{renderDigit(hh[1], true, 1, showFluxClockInAod)}</div>
            <div>{renderDigit(mm[0], false, 2, showFluxClockInAod)}{renderDigit(mm[1], false, 3, showFluxClockInAod)}</div>
          </div>
        </div>
      ) : (
        <div
          ref={clockWrapRef}
          className="lock-aod-clock-wrap"
          style={{
            position: 'absolute',
            left: '50%',
            top: `${lockStartTop}px`,
            zIndex: 2,
            pointerEvents: 'none',
            opacity: restClockOpacity,
            transform: `translate3d(calc(-50% + ${restClockTx}px), ${restClockTy}px, 0) scale(${restClockScale})`,
            transformOrigin: 'center top',
            willChange: 'transform, opacity',
          }}
        >
          <div
            ref={clockTextRef}
            className="lock-aod-clock-text"
            style={{
              fontFamily: `'${os.clockFont}', 'OPPODigitTunable', sans-serif`,
              fontSize: '112px',
              lineHeight: 4.243,
              letterSpacing: '2px',
              color: baseClockColor,
              fontVariationSettings: `'wght' ${targetWeightAxis}, 'HGHT' ${targetHeightAxis}`,
              display: 'flex',
              alignItems: 'baseline',
              whiteSpace: 'nowrap',
            }}
          >
            {renderDigit(hh[0], true, 0, showFluxClockInAod)}
            {renderDigit(hh[1], true, 1, showFluxClockInAod)}
            <span style={{ display: 'inline-block', color: showFluxClockInAod ? 'rgba(255,255,255,0.72)' : 'inherit', margin: '0 2px' }}>:</span>
            {renderDigit(mm[0], false, 3, showFluxClockInAod)}
            {renderDigit(mm[1], false, 4, showFluxClockInAod)}
          </div>
        </div>
      )}

      {/* Layer 2.5: Morphing Home Date + Weather Header (glides smoothly into exact HomeFluxClockWidget date slot @ top=96px!) */}
      {canMorphToHomeClock && !isAOD && (
        <div
          ref={homeDateRef}
          style={{
            position: 'absolute',
            left: '50%',
            top: '96px',
            height: '26px',
            zIndex: 4,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '18.5px',
            fontWeight: 500,
            color: 'rgba(220, 226, 255, 0.84)',
            letterSpacing: '-0.2px',
            whiteSpace: 'nowrap',
            textShadow: '0 1px 8px rgba(0,0,0,0.32)',
            opacity: 0,
            transform: 'translate3d(-50%, -10px, 0)',
            willChange: 'transform, opacity',
          }}
        >
          <span>{os.dateShortStr} {os.weekdayShortStr}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <SystemIcon name="snowCloud" size={21} color="rgba(228, 234, 255, 0.88)" />
            <span>-12°</span>
          </span>
        </div>
      )}

      {/* Layer 3: Studio-Grade Foreground Depth Mask */}
      {os.depthEffectEnabled && os.wallpaper.depthFgSrc && (
        <img
          ref={wpFgRef}
          className="lock-aod-wp-fg"
          src={os.wallpaper.depthFgSrc}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            zIndex: 3,
            pointerEvents: 'none',
            opacity: wpFgOpacity,
            transform: `translate3d(0px, 0, 0) scale(${wpScale})`,
            filter: wpFgFilter,
            willChange: 'transform, opacity, filter',
          }}
        />
      )}

      {/* Layer 3.4: Flux AOD Contextual Info Strip (sits cleanly beneath the Flux clock on OLED!) */}
      <div
        style={{
          position: 'absolute',
          left: os.lockClockLayout === 'classic' ? '50%' : '35px',
          top: os.lockClockLayout === 'classic' ? '270px' : '408px',
          transform: `${os.lockClockLayout === 'classic' ? 'translateX(-50%)' : 'translateX(0)'} translate3d(${burnShiftX}px, ${
            showFluxClockInAod ? burnShiftY : 16
          }px, 0)`,
          zIndex: 4,
          opacity: showFluxClockInAod ? 1 : 0,
          pointerEvents: showFluxClockInAod ? 'auto' : 'none',
          transition: 'opacity 460ms var(--anim-aod-morph), transform 500ms var(--anim-aod-morph)',
        }}
      >
        <AodInfoCluster align={os.lockClockLayout === 'classic' ? 'center' : 'left'} />
      </div>

      {/* Layer 3.5: Dedicated Always-On Display Styles (19/30, Kaleidoscope, Insight, Signature, Night Peaks, Bolt, Analog Dials, Minimal!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: os.aodStyle === 'insight' ? '142px' : os.aodStyle === 'kaleidoscope' || os.aodStyle === 'analog_radial' || os.aodStyle === 'analog_ring' ? '156px' : '176px',
          pointerEvents: 'none',
          opacity: showSeparateAodClock ? 1 : 0,
          transform: showSeparateAodClock
            ? `translate3d(${burnShiftX}px, ${burnShiftY}px, 0) scale(1)`
            : 'translate3d(0, -24px, 0) scale(1.08)',
          transition: showSeparateAodClock
            ? 'opacity 480ms var(--anim-aod-morph) 70ms, transform 540ms var(--anim-aod-morph) 50ms'
            : 'opacity 240ms ease, transform 320ms var(--anim-aod-morph)',
        }}
      >
        <AodStyleArtwork
          styleId={os.aodStyle}
          timeStr={os.timeStr}
          now={os.now}
          redOneEnabled={os.redOneEnabled}
          signatureText={os.aodSignatureText}
          signatureColor={os.aodSignatureColor}
          unlockCount={os.aodUnlockCount}
          wallpaper={os.wallpaper}
          scale={1}
          animate={showSeparateAodClock}
        />
        <div style={{ marginTop: '22px' }}>
          <AodInfoCluster align="center" />
        </div>
      </div>

      {/* Layer 4.0: Lock Status Bar (crossfades smoothly at 120Hz with Home Status Bar so top bar NEVER vanishes mid-swipe!) */}
      <div
        ref={lockStatusRef}
        className="lock-aod-status"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 6,
          opacity: isAOD ? 0 : 1,
          pointerEvents: isLitLock ? 'auto' : 'none',
        }}
      >
        <StatusBar mode="lock" />
      </div>

      {/* Layer 4: Lit Lock Screen Foreground UI (Charging label, Lock Date, Bottom Shortcuts — gently dissolve away at 120Hz!) */}
      <div
        ref={lockChromeRef}
        className="lock-aod-chrome"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          opacity: isAOD ? 0 : 1,
          transform: `translate3d(0, ${isAOD ? 18 : 0}px, 0)`,
          pointerEvents: isLitLock ? 'auto' : 'none',
          willChange: 'transform, opacity',
        }}
      >
        {os.isCharging && (
          <div style={{ position: 'absolute', top: '57px', left: 0, right: 0, textAlign: 'center', fontSize: '15px', fontWeight: 500, color: 'rgba(218, 224, 252, 0.62)', pointerEvents: 'none', textShadow: '0 1px 8px rgba(0,0,0,0.4)' }}>
            Зарядка {os.batteryLevel} %
          </div>
        )}

        <div
          style={{
            position: 'absolute',
            left: os.lockClockLayout === 'classic' ? '50%' : '35px',
            transform: os.lockClockLayout === 'classic' ? 'translateX(-50%)' : 'none',
            top: os.lockClockLayout === 'classic' ? '265px' : '408px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: os.lockClockLayout === 'classic' ? 'center' : 'flex-start',
            gap: '3px',
            pointerEvents: 'none',
            textShadow: '0 1px 12px rgba(0, 0, 0, 0.38)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '9px', fontSize: '21px', fontWeight: 500, color: '#f4f6ff', letterSpacing: '-0.3px' }}>
            <span>{os.dateShortStr}</span>
            <span>{os.weekdayShortStr}</span>
          </div>
          {os.lockClockWidget === 'weather' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '20px', fontWeight: 500, color: '#f4f6ff' }}>
              <SystemIcon name="snowCloud" size={22} color="#ffffff" />
              <span>-12°</span>
            </div>
          )}
          {os.lockClockWidget === 'steps' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '18.5px', fontWeight: 500, color: '#f4f6ff' }}>
              <StepsIcon size={19} color="#ffffff" />
              <span>689 шагов</span>
            </div>
          )}
        </div>

        {/* Clean unobstructed Lock Screen (notifications live in Notification Shade & AOD icon strip) */}

        {/* Bottom-left Shortcut */}
        {leftMeta && leftMeta.action !== 'none' && (
          <button
            type="button"
            aria-label={leftMeta.label}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => handleShortcutClick(os.lockLeftShortcut, e)}
            className="oplus-pressable"
            style={{
              position: 'absolute', left: '31px', bottom: '45px', width: '56px', height: '56px', borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.18)',
              background: os.lockLeftShortcut === 'flashlight' && os.flashlight ? 'rgba(255,255,255,0.92)' : 'rgba(116,114,144,0.36)',
              backdropFilter: 'blur(20px) saturate(1.3)', WebkitBackdropFilter: 'blur(20px) saturate(1.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <SystemIcon name={leftMeta.icon} size={30} color={os.lockLeftShortcut === 'flashlight' && os.flashlight ? '#1a8cff' : '#ffffff'} />
          </button>
        )}

        {/* Bottom-right Shortcut */}
        {rightMeta && rightMeta.action !== 'none' && (
          <button
            type="button"
            aria-label={rightMeta.label}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => handleShortcutClick(os.lockRightShortcut, e)}
            className="oplus-pressable"
            style={{
              position: 'absolute', right: '31px', bottom: '45px', width: '56px', height: '56px', borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(110,114,138,0.38)',
              backdropFilter: 'blur(20px) saturate(1.3)', WebkitBackdropFilter: 'blur(20px) saturate(1.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
            }}
          >
            <SystemIcon name={rightMeta.icon} size={30} color="#ffffff" />
          </button>
        )}

        {/* Bottom Gesture Pill — supports BOTH swiping up smoothly AND tapping to spring-unlock! */}
        <div
          data-lock-pill="true"
          style={{ position: 'absolute', bottom: '10px', left: '50%', transform: 'translateX(-50%)', padding: '12px 48px 6px', cursor: 'pointer' }}
        >
          <div style={{ width: '132px', height: '4.5px', borderRadius: '3px', background: 'rgba(255,255,255,0.48)' }} />
        </div>
      </div>

      {/* Optical Fingerprint Sensor hidden for now until we work on the Fingerprint milestone */}
    </div>
  );
};
