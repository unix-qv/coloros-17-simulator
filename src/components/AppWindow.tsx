import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { controlPull } from '../engine/controlPull';
import { useOS, SourceRect } from '../context/OSContext';
import { APPS } from '../data/osData';
import { SettingsApp } from '../apps/SettingsApp';
import { CalculatorApp } from '../apps/CalculatorApp';
import { ClockApp } from '../apps/ClockApp';
import {
  WeatherApp,
  CameraApp,
  NotesApp,
  CompassApp,
  PhoneApp,
  FilesApp,
  GalleryApp,
  MessagesApp,
  ChromeApp,
  MusicApp,
  CalendarApp,
  RecorderApp,
  PhoneManagerApp,
  GamesApp,
  TranslateApp,
  ZenSpaceApp,
  ScannerApp,
  IRRemoteApp,
} from '../apps/ExtraApps';
import { clamp, rubberBand } from '../engine/spring';
import { smoothstep } from '../engine/lockMorph';
import {
  createCouiSpring,
  setCouiSpringTarget,
  stepCouiSpring,
  CouiSpringState,
} from '../engine/couiSpring';
import { appMorph } from '../engine/appMorph';
import { recentsMorph } from '../engine/recentsMorph';
import { AppIconArtwork, getAppIconTileVisuals } from './AppIcon';

const SCREEN_W = 424;
const SCREEN_H = 924;
const SCREEN_CX = SCREEN_W / 2;
const SCREEN_CY = SCREEN_H / 2;
const SCREEN_RADIUS = 56.33;

function isIconSizedRect(rect: SourceRect | null): rect is SourceRect {
  return Boolean(rect && rect.width <= 120 && Math.abs(rect.width - rect.height) < 12);
}

interface AppSpringEngine {
  mode: 'idle' | 'opening' | 'open' | 'dragging' | 'closing';
  appId: string | null;
  launchSeq: number;
  anchorRect: SourceRect | null;
  showIconOverlay: boolean;
  cx: CouiSpringState;
  cy: CouiSpringState;
  w: CouiSpringState;
  h: CouiSpringState;
  r: CouiSpringState;
  fade: CouiSpringState;
  dragProgress: number;
  rafId: number;
  lastT: number;
}

// True ColorOS 17 OplusRectFSpringAnim + FloatingIconView 120Hz Physics Engine
// - Zero React re-renders per frame during open, interactive swipe-up, and return-to-icon spring
// - Pixel-exact 0ms icon handoff (icon disappears on frame 0 and reappears on the exact landing frame)
// - Real 2D velocity transfer from bottom gesture bar right back into the exact origin icon slot
export const AppWindow: React.FC = () => {
  const os = useOS();

  const windowRef = useRef<HTMLDivElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const iconLayerRef = useRef<HTMLDivElement>(null);
  const iconInnerRef = useRef<HTMLDivElement>(null);

  const engineRef = useRef<AppSpringEngine>({
    mode: 'idle',
    appId: null,
    launchSeq: 0,
    anchorRect: null,
    showIconOverlay: false,
    cx: createCouiSpring(SCREEN_CX, 0.29, 0.04),
    cy: createCouiSpring(SCREEN_CY, 0.30, 0.04),
    w: createCouiSpring(SCREEN_W, 0.26, 0.02),
    h: createCouiSpring(SCREEN_H, 0.31, 0.03),
    r: createCouiSpring(SCREEN_RADIUS, 0.28, 0),
    fade: createCouiSpring(1, 0.22, 0),
    dragProgress: 0,
    rafId: 0,
    lastT: 0,
  });

  const gestureRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startT: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0, // virtual px / sec
    vy: 0, // virtual px / sec
    scale: 1,
    holdX: 0,
    holdY: 0,
    holdStartT: 0,
    enteredRecentsByHold: false,
  });

  const holdTimerRef = useRef<number | null>(null);
  const topPullRef = useRef({ active: false, x: 0, y: 0, t: 0, relX: 212, scale: 1 });

  const launchIconId = os.activeLaunchIconId ?? os.activeAppId ?? 'settings';
  const tileVisuals = getAppIconTileVisuals(
    os.iconStyle,
    os.iconTone,
    os.darkMode,
    os.iconGradientPalette
  );
  const tileVisualsRef = useRef(tileVisuals);
  tileVisualsRef.current = tileVisuals;

  const baseIconSize = isIconSizedRect(os.activeAppRect)
    ? Math.max(24, Math.round(os.activeAppRect.width))
    : os.iconSize;
  const baseIconSizeRef = useRef(baseIconSize);
  baseIconSizeRef.current = baseIconSize;

  const finishCloseRef = useRef(os.finishCloseApp);
  finishCloseRef.current = os.finishCloseApp;

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const stopLoop = () => {
    const a = engineRef.current;
    if (a.rafId) {
      cancelAnimationFrame(a.rafId);
      a.rafId = 0;
    }
  };

  const paintFrame = () => {
    const a = engineRef.current;
    const winEl = windowRef.current;
    const contentEl = contentWrapRef.current;
    const iconLayerEl = iconLayerRef.current;
    const iconInnerEl = iconInnerRef.current;
    if (!winEl || !contentEl) return;

    const curW = Math.max(8, a.w.value);
    const curH = Math.max(8, a.h.value);
    const curLeft = a.cx.value - curW * 0.5;
    const curTop = a.cy.value - curH * 0.5;
    const curR = clamp(a.r.value, 0, Math.min(curW, curH) * 0.5);
    const curFade = clamp(a.fade.value, 0, 1);

    let sizeP = curFade;
    if (a.anchorRect) {
      const wP = clamp((curW - a.anchorRect.width) / Math.max(1, SCREEN_W - a.anchorRect.width), 0, 1);
      const hP = clamp((curH - a.anchorRect.height) / Math.max(1, SCREEN_H - a.anchorRect.height), 0, 1);
      sizeP = clamp(wP * 0.62 + hP * 0.38, 0, 1);
    }

    let iconOpacity = 0;
    let contentOpacity = 1;
    if (a.showIconOverlay && a.anchorRect) {
      if (a.mode === 'opening') {
        // Icon lifts off crisply, then melts seamlessly into the live app UI with zero dark hollow gap
        iconOpacity = 1 - smoothstep(0.08, 0.40, sizeP);
        contentOpacity = smoothstep(0.02, 0.22, sizeP);
      } else if (a.mode === 'closing') {
        // Live app shrinks cleanly, then crossfades into the exact sharp app icon before landing in its slot
        iconOpacity = 1 - smoothstep(0.08, 0.44, sizeP);
        contentOpacity = smoothstep(0.03, 0.24, sizeP);
      } else {
        iconOpacity = 0;
        contentOpacity = 1;
      }
    }

    // Outer morph container (GPU transform + clean rounded clipping + matching shadow)
    winEl.style.transform = `translate3d(${curLeft.toFixed(2)}px, ${curTop.toFixed(2)}px, 0)`;
    winEl.style.width = `${curW.toFixed(2)}px`;
    winEl.style.height = `${curH.toFixed(2)}px`;
    winEl.style.borderRadius = `${curR.toFixed(2)}px`;
    winEl.style.opacity = curFade.toFixed(4);
    if (a.showIconOverlay && sizeP < 0.14) {
      winEl.style.boxShadow = tileVisualsRef.current.boxShadow;
    } else if (a.mode === 'dragging') {
      winEl.style.boxShadow = '0 26px 64px rgba(0, 0, 0, 0.54)';
    } else {
      winEl.style.boxShadow = '0 14px 40px rgba(0, 0, 0, 0.40)';
    }

    // Live app surface: aspect-preserving cover scale so inner 424x924 app NEVER reflows or crops awkwardly
    const contentScale = Math.max(curW / SCREEN_W, curH / SCREEN_H);
    const contentTx = (curW - SCREEN_W * contentScale) * 0.5;
    contentEl.style.transform = `translate3d(${contentTx.toFixed(2)}px, 0, 0) scale(${contentScale.toFixed(5)})`;
    contentEl.style.opacity = contentOpacity.toFixed(4);
    contentEl.style.visibility = contentOpacity > 0.004 ? 'visible' : 'hidden';

    // FloatingIconView overlay: exact 1:1 icon artwork scaled smoothly without distortion
    if (iconLayerEl && iconInnerEl) {
      if (iconOpacity > 0.004) {
        const baseSz = Math.max(1, baseIconSizeRef.current);
        const iconScale = Math.max(curW, curH) / baseSz;
        iconLayerEl.style.visibility = 'visible';
        iconLayerEl.style.opacity = iconOpacity.toFixed(4);
        iconInnerEl.style.transform = `translate3d(-50%, -50%, 0) scale(${iconScale.toFixed(5)})`;
      } else {
        iconLayerEl.style.visibility = 'hidden';
        iconLayerEl.style.opacity = '0';
      }
    }

    // Synchronize HomeScreen wallpaper blur/scale & workspace/dock depth at 120Hz
    if (a.mode === 'dragging') {
      appMorph.emit(true, clamp(1 - a.dragProgress * 1.15, 0.06, 1));
    } else if (a.mode === 'opening') {
      appMorph.emit(true, clamp(Math.pow(sizeP, 0.78), 0, 1));
    } else if (a.mode === 'closing') {
      const homeP = a.anchorRect ? clamp(Math.pow(sizeP, 0.82), 0, 1) : curFade;
      appMorph.emit(true, homeP);
    } else if (a.mode === 'open') {
      appMorph.emit(true, 1);
    }
  };

  const startLoop = () => {
    const a = engineRef.current;
    if (a.rafId) return;
    a.lastT = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - a.lastT) / 1000));
      a.lastT = now;

      if (a.mode === 'dragging' || a.mode === 'idle') {
        a.rafId = 0;
        return;
      }

      const isClosing = a.mode === 'closing';
      const posPrec = isClosing ? 0.55 : 0.35;
      const radPrec = isClosing ? 0.35 : 0.25;

      let moving = false;
      if (stepCouiSpring(a.cx, dtSec, posPrec)) moving = true;
      if (stepCouiSpring(a.cy, dtSec, posPrec)) moving = true;
      if (stepCouiSpring(a.w, dtSec, posPrec)) moving = true;
      if (stepCouiSpring(a.h, dtSec, posPrec)) moving = true;
      if (stepCouiSpring(a.r, dtSec, radPrec)) moving = true;
      if (stepCouiSpring(a.fade, dtSec, 0.006)) moving = true;

      // Extra-crisp landing check on close so handoff to the resting Home/Dock icon happens with 0ms sluggish tail!
      if (isClosing) {
        const landed = a.anchorRect
          ? Math.abs(a.cx.value - a.cx.target) < 0.75 &&
            Math.abs(a.cy.value - a.cy.target) < 0.75 &&
            Math.abs(a.w.value - a.w.target) < 0.75 &&
            Math.abs(a.h.value - a.h.target) < 0.75 &&
            Math.max(
              Math.abs(a.cx.velocity),
              Math.abs(a.cy.velocity),
              Math.abs(a.w.velocity),
              Math.abs(a.h.velocity)
            ) < 28
          : a.fade.value < 0.015;

        if (landed || !moving) {
          a.cx.value = a.cx.target;
          a.cy.value = a.cy.target;
          a.w.value = a.w.target;
          a.h.value = a.h.target;
          a.r.value = a.r.target;
          a.fade.value = a.fade.target;
          paintFrame();
          a.mode = 'idle';
          a.rafId = 0;
          appMorph.emit(false, 0);
          finishCloseRef.current();
          return;
        }
      }

      paintFrame();

      if (moving) {
        a.rafId = requestAnimationFrame(tick);
      } else {
        a.rafId = 0;
        if (a.mode === 'opening') {
          a.mode = 'open';
          paintFrame();
        }
      }
    };

    a.rafId = requestAnimationFrame(tick);
  };

  // Synchronous pre-paint setup on app launch / app switch / ReverseToOpen interrupt!
  useLayoutEffect(() => {
    const a = engineRef.current;
    if (!os.activeAppId) {
      stopLoop();
      clearHoldTimer();
      gestureRef.current.active = false;
      a.mode = 'idle';
      a.appId = null;
      a.launchSeq = 0;
      a.anchorRect = null;
      a.showIconOverlay = false;
      appMorph.reset();
      return;
    }

    if (os.appClosing) return;

    const isSameAppInterrupt =
      a.appId === os.activeAppId && a.mode !== 'idle' && a.launchSeq !== os.appLaunchSeq;
    const isFreshLaunch = a.appId !== os.activeAppId || a.mode === 'idle';

    a.appId = os.activeAppId;
    a.launchSeq = os.appLaunchSeq;
    gestureRef.current.active = false;
    clearHoldTimer();

    const src = os.activeAppRect;
    a.anchorRect = src;
    a.showIconOverlay = isIconSizedRect(src);

    if (isFreshLaunch) {
      if (src) {
        // Frame 0: sit 100% pixel-aligned on top of the freshly hidden resting icon!
        a.cx.value = src.left + src.width * 0.5;
        a.cy.value = src.top + src.height * 0.5;
        a.w.value = src.width;
        a.h.value = src.height;
        a.r.value = src.borderRadius;
        a.fade.value = 1;
      } else {
        // Fallback zoom-in (launched from Control Center / Lock shortcut / Widget without source rect)
        a.cx.value = SCREEN_CX;
        a.cy.value = SCREEN_CY + 28;
        a.w.value = SCREEN_W * 0.86;
        a.h.value = SCREEN_H * 0.86;
        a.r.value = 46;
        a.fade.value = 0;
      }
      a.cx.velocity = 0;
      a.cy.velocity = 0;
      a.w.velocity = 0;
      a.h.velocity = 0;
      a.r.velocity = 0;
      a.fade.velocity = 0;
    }

    // Target fullscreen 424x924 with authentic ColorOS 17 COUISpringForce open curves
    a.mode = 'opening';
    setCouiSpringTarget(a.cx, SCREEN_CX, 0.29, 0.04);
    setCouiSpringTarget(a.cy, SCREEN_CY, 0.30, 0.04);
    setCouiSpringTarget(a.w, SCREEN_W, 0.26, 0.02);
    setCouiSpringTarget(a.h, SCREEN_H, 0.31, 0.03);
    setCouiSpringTarget(a.r, SCREEN_RADIUS, 0.28, 0);
    setCouiSpringTarget(a.fade, 1, 0.20, 0);

    if (isFreshLaunch || isSameAppInterrupt) {
      paintFrame();
      startLoop();
    }
  }, [os.activeAppId, os.appLaunchSeq]);

  // Synchronous close trigger: preserves exact live dragged position & 2D throw velocity -> curves cleanly back into target icon!
  useLayoutEffect(() => {
    const a = engineRef.current;
    if (!os.activeAppId || !os.appClosing) return;

    clearHoldTimer();
    gestureRef.current.active = false;

    const dst = os.activeAppRect;
    a.anchorRect = dst;
    a.showIconOverlay = isIconSizedRect(dst);
    a.mode = 'closing';

    if (dst) {
      const dstCx = dst.left + dst.width * 0.5;
      const dstCy = dst.top + dst.height * 0.5;
      // Calibrated from OnePlus Nord 6 OplusLauncher.apk SwipeToHomeAnimCreator (stiffness 631.65 -> response ~0.25-0.29s)
      setCouiSpringTarget(a.cx, dstCx, 0.27, 0.04);
      setCouiSpringTarget(a.cy, dstCy, 0.29, 0.05);
      setCouiSpringTarget(a.w, dst.width, 0.24, 0.06);
      setCouiSpringTarget(a.h, dst.height, 0.26, 0.06);
      setCouiSpringTarget(a.r, dst.borderRadius, 0.23, 0);
      setCouiSpringTarget(a.fade, 1, 0.16, 0);
    } else {
      // Target icon is on another Home page -> smooth ColorOS center retract & fade
      setCouiSpringTarget(a.cx, SCREEN_CX, 0.24, 0);
      setCouiSpringTarget(a.cy, SCREEN_CY + 38, 0.24, 0);
      setCouiSpringTarget(a.w, SCREEN_W * 0.84, 0.24, 0);
      setCouiSpringTarget(a.h, SCREEN_H * 0.84, 0.24, 0);
      setCouiSpringTarget(a.r, 44, 0.22, 0);
      setCouiSpringTarget(a.fade, 0, 0.19, 0);
    }

    paintFrame();
    startLoop();
  }, [os.appClosing, os.activeAppId]);

  useLayoutEffect(() => {
    if (os.activeAppId && engineRef.current.mode !== 'idle') {
      paintFrame();
    }
  });

  useEffect(() => {
    return () => {
      stopLoop();
      clearHoldTimer();
    };
  }, []);

  if (!os.activeAppId) return null;

  const appMeta = APPS[os.activeAppId] ?? {
    id: os.activeAppId,
    label: os.activeAppId,
    accentColor: '#1a8cff',
    splashBg: '#000000',
  };

  const renderAppContent = () => {
    switch (os.activeAppId) {
      case 'settings': return <SettingsApp />;
      case 'calculator': return <CalculatorApp />;
      case 'clock': return <ClockApp />;
      case 'weather': return <WeatherApp />;
      case 'camera': return <CameraApp />;
      case 'notes': return <NotesApp />;
      case 'compass': return <CompassApp />;
      case 'phone': return <PhoneApp />;
      case 'files': return <FilesApp />;
      case 'gallery': return <GalleryApp />;
      case 'messages': return <MessagesApp />;
      case 'chrome':
      case 'browser': return <ChromeApp />;
      case 'music': return <MusicApp />;
      case 'calendar': return <CalendarApp />;
      case 'recorder': return <RecorderApp />;
      case 'phonemanager': return <PhoneManagerApp />;
      case 'games': return <GamesApp />;
      case 'translate': return <TranslateApp />;
      case 'zenspace': return <ZenSpaceApp />;
      case 'scanner': return <ScannerApp />;
      case 'irremote': return <IRRemoteApp />;
      default: return <SettingsApp />;
    }
  };

  return (
    <div
      ref={windowRef}
      data-app-window={os.activeAppId}
      data-app-closing={os.appClosing ? 'true' : 'false'}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: `${SCREEN_W}px`,
        height: `${SCREEN_H}px`,
        borderRadius: `${SCREEN_RADIUS}px`,
        overflow: 'hidden',
        zIndex: 420,
        background: 'transparent',
        pointerEvents: os.appClosing ? 'none' : 'auto',
        willChange: 'transform, width, height, border-radius, opacity',
      }}
    >
      {/* Live App Surface — fixed 424x924 scaled smoothly via GPU transform (ZERO layout reflow!) */}
      <div
        ref={contentWrapRef}
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: `${SCREEN_W}px`,
          height: `${SCREEN_H}px`,
          transformOrigin: 'top left',
          background: appMeta.splashBg,
          willChange: 'transform, opacity',
        }}
      >
        {renderAppContent()}

        {/* Top-Edge Invisible Trigger Zone -> Pull down Control Center (right) or Notifications (left) from ANY app! */}
        <div
          onPointerDown={(e) => {
            const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
            const sr = screenEl?.getBoundingClientRect();
            const relX = sr ? ((e.clientX - sr.left) / sr.width) * SCREEN_W : SCREEN_CX;
            topPullRef.current = {
              active: true,
              x: e.clientX,
              y: e.clientY,
              t: performance.now(),
              relX,
              scale: sr ? sr.width / SCREEN_W : 1,
            };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!topPullRef.current.active) return;
            const dy = e.clientY - topPullRef.current.y;
            if (dy > 12) {
              const right = topPullRef.current.relX >= SCREEN_CX;
              os.setShadeDrag(
                right ? 'cc' : 'notif',
                controlPull(dy, topPullRef.current.scale)
              );
            }
          }}
          onPointerUp={(e) => {
            if (!topPullRef.current.active) return;
            topPullRef.current.active = false;
            const dy = e.clientY - topPullRef.current.y;
            const dt = Math.max(16, performance.now() - topPullRef.current.t);
            const vy = dy / dt;
            if (os.shadeDragType !== 'none') {
              const t = os.shadeDragType;
              if (dy / topPullRef.current.scale > 96 || vy > 0.42) {
                if (t === 'cc') os.setCcOpen(true);
                else os.setNotifOpen(true);
              } else {
                os.setShadeDrag('none', 0);
              }
            }
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '54px',
            zIndex: 850,
            touchAction: 'none',
          }}
        />

        {/* Bottom Home / Recents Gesture Bar Zone (120Hz direct-DOM 2D drag + velocity-injected return-to-icon!) */}
        <div
          data-app-gesture-bar="true"
          onPointerDown={(e) => {
            if (os.appClosing) return;
            e.stopPropagation();
            clearHoldTimer();
            stopLoop();

            const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
            const sr = screenEl?.getBoundingClientRect();
            const sc = sr && sr.width > 10 ? sr.width / SCREEN_W : 1;
            const now = performance.now();

            gestureRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              startT: now,
              lastX: e.clientX,
              lastY: e.clientY,
              lastT: now,
              vx: 0,
              vy: 0,
              scale: sc,
              holdX: e.clientX,
              holdY: e.clientY,
              holdStartT: now,
              enteredRecentsByHold: false,
            };

            const a = engineRef.current;
            a.mode = 'dragging';
            a.dragProgress = 0;
            a.cx.velocity = 0;
            a.cy.velocity = 0;
            a.w.velocity = 0;
            a.h.velocity = 0;
            a.r.velocity = 0;

            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const g = gestureRef.current;
            if (!g.active || g.enteredRecentsByHold) return;
            e.stopPropagation();

            const now = performance.now();
            const dtSec = Math.max(0.004, (now - g.lastT) / 1000);
            const instVx = (e.clientX - g.lastX) / g.scale / dtSec;
            const instVy = (e.clientY - g.lastY) / g.scale / dtSec;
            g.vx = g.vx * 0.45 + instVx * 0.55;
            g.vy = g.vy * 0.45 + instVy * 0.55;
            g.lastX = e.clientX;
            g.lastY = e.clientY;
            g.lastT = now;

            const vdx = (e.clientX - g.startX) / g.scale;
            const rawVdy = (e.clientY - g.startY) / g.scale;
            const vdy = rawVdy < 0 ? rawVdy : rubberBand(rawVdy, 48, 0.25);

            const dragP = clamp(-Math.min(0, vdy) / 380, 0, 1);
            const dragScale = 1 - dragP * 0.44;
            const curW = SCREEN_W * dragScale;
            const curH = SCREEN_H * dragScale;
            const curCx = SCREEN_CX + vdx * 0.72;
            const curBottom = SCREEN_H + Math.min(0, vdy) * 0.72;
            const curCy = curBottom - curH * 0.5 + Math.max(0, vdy) * 0.25;
            const curR = SCREEN_RADIUS - dragP * 18;

            const a = engineRef.current;
            a.dragProgress = dragP;
            a.cx.value = curCx;
            a.cy.value = curCy;
            a.w.value = curW;
            a.h.value = curH;
            a.r.value = curR;
            a.fade.value = 1;
            paintFrame();

            // Real ColorOS 17 MotionPauseDetector:
            // Pull up (>55px) and pause finger still (within 14px natural thumb tremor) for 280ms -> morphs live into Recents!
            // Continuous dragging (even slow!) keeps moving >14px so it NEVER hijacks Home icon-return inspection.
            if (vdy >= -55) {
              clearHoldTimer();
              g.holdStartT = now;
            } else {
              const jitter = Math.hypot(e.clientX - g.holdX, e.clientY - g.holdY) / g.scale;
              if (!holdTimerRef.current || jitter > 14) {
                g.holdX = e.clientX;
                g.holdY = e.clientY;
                g.holdStartT = now;
                clearHoldTimer();
                holdTimerRef.current = window.setTimeout(() => {
                  g.enteredRecentsByHold = true;
                  g.active = false;
                  try {
                    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                      navigator.vibrate(14);
                    }
                  } catch {
                    // Ignore unsupported browsers
                  }
                  const live = engineRef.current;
                  recentsMorph.setEntryFromAppRect({
                    left: live.cx.value - live.w.value * 0.5,
                    top: live.cy.value - live.h.value * 0.5,
                    width: live.w.value,
                    height: live.h.value,
                    borderRadius: live.r.value,
                  });
                  os.closeApp(true);
                }, 280);
              }
            }
          }}
          onPointerUp={(e) => {
            clearHoldTimer();
            const g = gestureRef.current;
            if (!g.active) return;
            e.stopPropagation();
            g.active = false;

            if (g.enteredRecentsByHold) {
              g.enteredRecentsByHold = false;
              return;
            }

            const vdy = (e.clientY - g.startY) / g.scale;
            const dtMs = Math.max(16, performance.now() - g.startT);
            const avgVy = (vdy / dtMs) * 1000; // virtual px / sec
            const endVy = g.vy;
            const a = engineRef.current;

            const stillMs = performance.now() - g.holdStartT;
            if (vdy < -55 && stillMs >= 200 && Math.abs(endVy) < 90) {
              // Deliberately paused finger still (>=200ms) right before lifting -> morph cleanly into Recents!
              recentsMorph.setEntryFromAppRect({
                left: a.cx.value - a.w.value * 0.5,
                top: a.cy.value - a.h.value * 0.5,
                width: a.w.value,
                height: a.h.value,
                borderRadius: a.r.value,
              });
              os.closeApp(true);
            } else if (vdy < -72 || avgVy < -380 || endVy < -420) {
              // Dragged up or flicked up -> inject live 2D velocity straight into return-to-icon springs!
              // (Never hijacks slow drag-and-release into Recents!)
              a.cx.velocity = clamp(g.vx * 0.45, -1400, 1400);
              a.cy.velocity = clamp(Math.min(endVy, avgVy) * 0.46, -2200, 400);
              os.closeApp(false);
            } else if (Math.abs(vdy) < 8 && dtMs < 260) {
              // Clean tap on Home pill -> fly cleanly back into origin icon!
              a.cx.value = SCREEN_CX;
              a.cy.value = SCREEN_CY;
              a.w.value = SCREEN_W;
              a.h.value = SCREEN_H;
              a.r.value = SCREEN_RADIUS;
              os.closeApp(false);
            } else {
              // Cancelled drag -> spring smoothly right back to fullscreen!
              a.mode = 'opening';
              setCouiSpringTarget(a.cx, SCREEN_CX, 0.25, 0.04);
              setCouiSpringTarget(a.cy, SCREEN_CY, 0.25, 0.04);
              setCouiSpringTarget(a.w, SCREEN_W, 0.24, 0.03);
              setCouiSpringTarget(a.h, SCREEN_H, 0.25, 0.03);
              setCouiSpringTarget(a.r, SCREEN_RADIUS, 0.24, 0);
              setCouiSpringTarget(a.fade, 1, 0.16, 0);
              startLoop();
            }
          }}
          onPointerCancel={() => {
            clearHoldTimer();
            const g = gestureRef.current;
            if (!g.active) return;
            g.active = false;
            const a = engineRef.current;
            a.mode = 'opening';
            setCouiSpringTarget(a.cx, SCREEN_CX, 0.25, 0.04);
            setCouiSpringTarget(a.cy, SCREEN_CY, 0.25, 0.04);
            setCouiSpringTarget(a.w, SCREEN_W, 0.24, 0.03);
            setCouiSpringTarget(a.h, SCREEN_H, 0.25, 0.03);
            setCouiSpringTarget(a.r, SCREEN_RADIUS, 0.24, 0);
            setCouiSpringTarget(a.fade, 1, 0.16, 0);
            startLoop();
          }}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '20px',
            right: '20px',
            height: '60px',
            zIndex: 860,
            cursor: 'grab',
            touchAction: 'none',
          }}
          title="Смахните вверх для выхода, или потяните и удерживайте для Недавних"
        />
      </div>

      {/* Shared-Element FloatingIconView Shell: 100% pixel-identical to the hidden Home/Dock/Folder icon! */}
      <div
        ref={iconLayerRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          pointerEvents: 'none',
          overflow: 'hidden',
          background: tileVisuals.background,
          visibility: 'hidden',
          opacity: 0,
          willChange: 'opacity',
        }}
      >
        <div
          ref={iconInnerRef}
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: `${baseIconSize}px`,
            height: `${baseIconSize}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: 'translate3d(-50%, -50%, 0) scale(1)',
            willChange: 'transform',
          }}
        >
          <AppIconArtwork
            appId={launchIconId}
            size={baseIconSize}
            effStyle={os.iconStyle}
            effTone={os.iconTone}
            darkMode={os.darkMode}
            effPaletteIdx={os.iconGradientPalette}
          />
        </div>
      </div>
    </div>
  );
};
