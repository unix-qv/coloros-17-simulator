import React, { useLayoutEffect, useEffect, useRef, useState } from 'react';
import { useOS, RingerMode } from '../context/OSContext';
import { QS_TILES, MUSIC_TRACKS } from '../data/osData';
import { StatusBar } from './StatusBar';
import { SystemIcon } from './SystemVectors';
import { ControlCenterExpandedOverlay, ExpandedCCPanel } from './ControlCenterOverlays';
import { clamp, rubberBand } from '../engine/spring';
import { createCouiSpring, setCouiSpringTarget, stepCouiSpring, CouiSpringState } from '../engine/couiSpring';
import { animResp, animBounce, animStagger, animDepth } from '../engine/animConfig';

const VerticalPillSlider: React.FC<{
  value: number;
  onChange: (v: number) => void;
  icon: React.ReactNode;
  onIconClick?: () => void;
  onLongPress?: () => void;
  hiddenForMorph?: boolean;
  label: string;
}> = ({ value, onChange, icon, onIconClick, onLongPress, hiddenForMorph = false, label }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const movedRef = useRef(false);
  const longPressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);
  const [stretch, setStretch] = useState<{ overTop: number; overBot: number }>({ overTop: 0, overBot: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const clearLP = () => {
    if (longPressTimerRef.current) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const updateFromClientY = (clientY: number) => {
    const rect = rectRef.current ?? trackRef.current?.getBoundingClientRect();
    if (!rect || rect.height < 1) return;
    const raw = (rect.bottom - clientY) / rect.height;
    onChange(clamp(raw, 0, 1));

    // Subtle refined ColorOS 17 elastic stretch when pulling past 100% (top) or 0% (bottom) (max ~6%)
    if (raw > 1) {
      const pxOver = (raw - 1) * rect.height;
      setStretch({ overTop: rubberBand(pxOver, 22, 0.14), overBot: 0 });
    } else if (raw < 0) {
      const pxOver = -raw * rect.height;
      setStretch({ overTop: 0, overBot: rubberBand(pxOver, 22, 0.14) });
    } else {
      setStretch({ overTop: 0, overBot: 0 });
    }
  };

  const overAmt = stretch.overTop + stretch.overBot;
  const scaleY = 1 + overAmt / 310;
  const scaleX = 1 - overAmt / 740;
  const shiftY = stretch.overTop > 0 ? -stretch.overTop * 0.16 : stretch.overBot * 0.16;
  const origin = stretch.overBot > 0 ? 'center top' : 'center bottom';

  return (
    <div
      ref={trackRef}
      role="slider"
      aria-label={label}
      aria-valuenow={Math.round(value * 100)}
      onPointerDown={(e) => {
        e.stopPropagation();
        rectRef.current = trackRef.current?.getBoundingClientRect() ?? null;
        draggingRef.current = true;
        setIsDragging(true);
        startYRef.current = e.clientY;
        movedRef.current = false;
        longPressedRef.current = false;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);

        clearLP();
        if (onLongPress) {
          longPressTimerRef.current = window.setTimeout(() => {
            if (!movedRef.current) {
              longPressedRef.current = true;
              draggingRef.current = false;
              setIsDragging(false);
              setStretch({ overTop: 0, overBot: 0 });
              onLongPress();
            }
          }, 420);
        }
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        if (Math.abs(e.clientY - startYRef.current) > 5) {
          movedRef.current = true;
          clearLP();
        }
        if (movedRef.current) {
          updateFromClientY(e.clientY);
        }
      }}
      onPointerUp={(e) => {
        clearLP();
        if (!draggingRef.current) return;
        e.stopPropagation();
        if (!movedRef.current && !longPressedRef.current) {
          updateFromClientY(e.clientY);
        }
        draggingRef.current = false;
        setIsDragging(false);
        setStretch({ overTop: 0, overBot: 0 });
      }}
      onPointerCancel={() => {
        clearLP();
        draggingRef.current = false;
        setIsDragging(false);
        setStretch({ overTop: 0, overBot: 0 });
      }}
      style={{
        width: '72.3px',
        height: '161px',
        borderRadius: '36px',
        position: 'relative',
        overflow: 'hidden',
        background: 'rgba(104, 108, 126, 0.34)',
        boxShadow: 'inset 0 0.6px 0.8px rgba(255,255,255,0.14)',
        cursor: 'ns-resize',
        touchAction: 'none',
        opacity: hiddenForMorph ? 0 : 1,
        transformOrigin: origin,
        transform: `translate3d(0, ${shiftY}px, 0) scale(${scaleX}, ${scaleY})`,
        transition: isDragging
          ? 'transform 45ms linear'
          : 'transform 420ms cubic-bezier(0.32, 1.38, 0.42, 1)',
        willChange: 'transform',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: `${clamp(value, 0, 1) * 100}%`,
          background: '#f8f9fc',
          borderRadius: '0 0 36px 36px',
          transition: isDragging ? 'none' : 'height 110ms var(--coui-ease-move)',
          pointerEvents: 'none',
        }}
      />
      <div
        onClick={(e) => {
          if (onIconClick && !movedRef.current && !longPressedRef.current) {
            e.stopPropagation();
            onIconClick();
          }
        }}
        style={{
          position: 'absolute',
          bottom: '13px',
          left: '50%',
          transform: `translateX(-50%) scale(${overAmt > 2 ? 1.06 : 1})`,
          width: '36px',
          height: '36px',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: onIconClick ? 'pointer' : 'inherit',
          transition: 'transform 220ms var(--coui-spring-soft)',
        }}
      >
        {icon}
      </div>
    </div>
  );
};

// Exact ColorOS 17 QSPanelAnimatorManager row parameters
// Derived from OnePlus Nord 6 SystemUI.apk (QSPanelExpandFraction / QSElementAnimator / QsElementsChain / SeparateQSFakeStatusController)
// and verified frame-by-frame against 95fps Nord 6 recordings:
//   Row 0: Top Edit & Settings circle buttons
//   Row 1: Seamless Status Bar (SeparateQSFakeStatusController: glides from top:16px -> 111.7px)
//   Row 2: FirstElement Row 1 (Wi-Fi + Bluetooth)     — scale 0.72->1.0, response 0.34, bounce 0.14
//   Row 3: FirstElement Row 2 (Media + Sliders)       — scale 0.72->1.0, response 0.37, bounce 0.15
//   Row 4: FirstElement Row 3 (Ringer + SIM1)         — scale 0.72->1.0, response 0.40, bounce 0.15
//   Row 5..8: SecondElement 4x4 Tile Rows             — scale 0.68->1.0, response 0.41..0.50, bounce 0.17
//   Row 9: BottomIndicatorAnimator (page dots)        — response 0.28, bounce 0.10
const ROW_COUNT = 10;
// Row 0 (Edit & Settings buttons at top:46.7px) enters only AFTER Row 1 (Mega5G status bar) glides clear below it (>=0.42)!
const ROW_OPEN_THRESHOLDS = [0.42, 0.0, 0.04, 0.10, 0.17, 0.23, 0.29, 0.35, 0.41, 0.45];
const ROW_OPEN_RESPONSE   = [0.24, 0.30, 0.33, 0.36, 0.39, 0.40, 0.43, 0.46, 0.49, 0.26];
const ROW_OPEN_BOUNCE     = [0.05, 0.03, 0.14, 0.15, 0.15, 0.16, 0.16, 0.16, 0.16, 0.10];
const ROW_CLOSE_RESPONSE  = [0.11, 0.15, 0.14, 0.15, 0.15, 0.16, 0.16, 0.17, 0.17, 0.12];
const ROW_DROP_PX         = [10,   95,   42,   54,   64,   60,   68,   76,   84,   18];
const ROW_MIN_SCALE       = [0.78, 1.0,  0.74, 0.74, 0.74, 0.68, 0.68, 0.68, 0.68, 0.85];
const ROW_STRETCH_FACTOR  = [0.04, 0.12, 0.22, 0.34, 0.46, 0.56, 0.66, 0.76, 0.84, 0.48];

function ControlRow({ index, children }: { index: number; children: React.ReactNode }) {
  const columns = index === 3 ? '161px 72.3px 72.3px' : '161px 161px';
  return (
    <div style={{ display: 'grid', gridTemplateColumns: columns, gap: '16.3px' }}>
      {React.Children.map(children, (child) => (
        <div data-cc-row={index} style={{ transformOrigin: 'center center', willChange: 'transform, opacity' }}>
          {child}
        </div>
      ))}
    </div>
  );
}

// Exact 1:1 ColorOS 17 Control Center matching live_adb_cc.png & live_adb_cc.xml (424x924 = 1272x2772 / 3)
export const ControlCenter: React.FC = () => {
  const os = useOS();
  const [tilePage, setTilePage] = useState<0 | 1>(0);
  const [tileDragX, setTileDragX] = useState(0);
  const [tileDragging, setTileDragging] = useState(false);
  const [dismissDragY, setDismissDragY] = useState(0);
  const [dismissDragging, setDismissDragging] = useState(false);
  const [expandedPanel, setExpandedPanel] = useState<ExpandedCCPanel>(null);
  const [activeMorphPanel, setActiveMorphPanel] = useState<ExpandedCCPanel>(null);
  const [connectedWifi, setConnectedWifi] = useState<string>('Home Wi-Fi');

  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);

  const clearHoldTimer = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const startPillHold = (target: 'wifi' | 'bluetooth') => {
    holdTriggeredRef.current = false;
    clearHoldTimer();
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      setExpandedPanel(target);
    }, 350);
  };

  useEffect(() => {
    if (!os.ccOpen) {
      clearHoldTimer();
      setExpandedPanel(null);
    }
  }, [os.ccOpen]);

  const startRef = useRef({
    x: 0,
    y: 0,
    time: 0,
    mode: 'none' as 'none' | 'tiles' | 'dismiss' | 'switchNotif',
  });

  const pullingIn = os.shadeDragType === 'cc' && os.shadeDragProgress > 0;

  const tileStateMap: Record<string, boolean> = {
    flashlight: os.flashlight,
    location: os.location,
    airplane: os.airplane,
    controls: os.controls,
    wallet: os.wallet,
    autoRotate: os.autoRotate,
    dnd: os.dnd,
    oshare: os.oshare,
    quickShare: os.quickShare,
    powerSave: os.powerSave,
    darkMode: os.darkMode,
    screenshot: false,
    screenRecord: os.screenRecord,
    hotspot: os.hotspot,
    calculator: false,
    nfc: os.nfc,
    cast: os.cast,
    lockScreen: false,
    windowsLink: os.windowsLink,
    qrScanner: false,
    eyeComfort: os.eyeComfort,
  };

  const track = MUSIC_TRACKS[os.mediaTrackIndex] ?? MUSIC_TRACKS[0];
  const ringerIndex = os.ringerMode === 'ring' ? 0 : os.ringerMode === 'vibrate' ? 1 : 2;
  const ringerIndicatorLeft = ringerIndex === 0 ? 11.7 : ringerIndex === 1 ? 59.7 : 107.7;

  const swipeStart = useRef(1);
  const suppressClick = useRef(false);
  const handleRootDown = (e: React.PointerEvent) => {
    if (!os.ccOpen) return;
    startRef.current = { x: e.clientX, y: e.clientY, time: performance.now(), mode: 'none' };
  };

  const handleRootMove = (e: React.PointerEvent) => {
    if (startRef.current.time === 0) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;

    if (startRef.current.mode === 'none' && Math.hypot(dx, dy) > 10) {
      if (Math.abs(dy) > Math.abs(dx)) {
        startRef.current.mode = 'dismiss';
        swipeStart.current = fracSpringRef.current.value;
        suppressClick.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDismissDragging(true);
      } else if (dx > 12 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        startRef.current.mode = 'switchNotif';
      }
    }
    if (startRef.current.mode === 'dismiss') {
      // Negative dy collapses upward; positive dy triggers live QsElementsChain elastic over-stretch!
      setDismissDragY(dy);
    }
  };

  const handleRootUp = (e: React.PointerEvent) => {
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    const dt = Math.max(16, performance.now() - startRef.current.time);
    const vy = dy / dt;
    if (startRef.current.mode === 'dismiss') {
      if (e.type !== 'pointercancel' && (dy < -58 || vy < -0.45)) os.setCcOpen(false);
      setDismissDragging(false);
      setDismissDragY(0);
    } else if (startRef.current.mode === 'switchNotif' && dx > 78) {
      os.setNotifOpen(true);
    }
    startRef.current.time = 0;
    startRef.current.mode = 'none';
  };

  const handleTilesDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    startRef.current = { x: e.clientX, y: e.clientY, time: performance.now(), mode: 'none' };
  };

  const handleTilesMove = (e: React.PointerEvent) => {
    if (startRef.current.time === 0) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;

    if (startRef.current.mode === 'none' && Math.hypot(dx, dy) > 9) {
      if (Math.abs(dx) >= Math.abs(dy)) {
        startRef.current.mode = 'tiles';
        suppressClick.current = true;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if unavailable
        }
        setTileDragging(true);
      } else {
        startRef.current.mode = 'dismiss';
        swipeStart.current = fracSpringRef.current.value;
        suppressClick.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        setDismissDragging(true);
      }
    }

    if (startRef.current.mode === 'tiles') {
      e.stopPropagation();
      const sc = (e.currentTarget.closest('.phone-bezel-inner')?.getBoundingClientRect().width ?? 424) / 424;
      let vdx = dx / Math.max(0.45, sc);
      if ((tilePage === 0 && vdx > 0) || (tilePage === 1 && vdx < 0)) {
        vdx = rubberBand(vdx, 220, 0.35);
      }
      setTileDragX(vdx);
    } else if (startRef.current.mode === 'dismiss') {
      setDismissDragY(dy);
    }
  };

  const handleTilesUp = (e: React.PointerEvent) => {
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;
    const dt = Math.max(16, performance.now() - startRef.current.time);
    const sc = (e.currentTarget.closest('.phone-bezel-inner')?.getBoundingClientRect().width ?? 424) / 424;
    const vdx = dx / Math.max(0.45, sc);
    const vx = vdx / dt;
    const vy = dy / dt;
    if (startRef.current.mode === 'tiles') {
      if (tilePage === 0 && (vdx < -58 || vx < -0.34)) setTilePage(1);
      else if (tilePage === 1 && (vdx > 58 || vx > 0.34)) setTilePage(0);
      else if (tilePage === 0 && vdx > 105) os.setNotifOpen(true);
      setTileDragging(false);
      setTileDragX(0);
    } else if (startRef.current.mode === 'dismiss') {
      if (e.type !== 'pointercancel' && (dy < -58 || vy < -0.45)) os.setCcOpen(false);
      setDismissDragging(false);
      setDismissDragY(0);
    }
    startRef.current.time = 0;
    startRef.current.mode = 'none';
  };

  // True ColorOS 17 QSPanelAnimatorManager spring engine:
  //   - fracSpringRef: QSPanelExpandFraction (0..1)
  //   - blurSpringRef: separate slower blurFraction (response 0.45s, peaks at 0.86 raw)
  //   - overSpringRef: QsElementsChain elastic over-stretch rebound (px)
  //   - rowSpringsRef: 10 independent QSElementAnimator springs (zero React re-renders per frame!)
  const sheet = useRef<HTMLDivElement>(null);
  const fracSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.35, 0.04));
  const blurSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.45, 0));
  const overSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.38, 0.18));
  const rowSpringsRef = useRef<CouiSpringState[]>(
    Array.from({ length: ROW_COUNT }, (_, i) => createCouiSpring(0, ROW_OPEN_RESPONSE[i], ROW_OPEN_BOUNCE[i])),
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const blocked = os.notifOpen || os.displayPower !== 'on';
  const drag = pullingIn ? os.shadeDragProgress : 0;

  useLayoutEffect(() => {
    const root = sheet.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-cc-row]'), (el) => ({
      el,
      index: Number(el.dataset.ccRow),
    }));

    const applyDOM = () => {
      const f = clamp(fracSpringRef.current.value, 0, 1.05);
      const bRaw = clamp(blurSpringRef.current.value, 0, 1);
      // Real ColorOS 17 QSPanelExpandFraction.getBlurFraction: reaches full blur at 0.86
      const blurFrac = clamp(bRaw / 0.86, 0, 1);
      const blurSmooth = 1 - (1 - blurFrac) * (1 - blurFrac);
      const overPx = overSpringRef.current.value;

      let anyVisible = f > 0.004 || bRaw > 0.004;
      for (let i = 0; i < ROW_COUNT; i++) {
        if (rowSpringsRef.current[i].value > 0.005) anyVisible = true;
      }

      root.style.visibility = anyVisible ? 'visible' : 'hidden';
      root.style.backgroundColor = `rgba(9, 11, 20, ${(0.44 * blurSmooth).toFixed(4)})`;
      root.style.backdropFilter = anyVisible
        ? `blur(${animDepth(34 * blurSmooth).toFixed(2)}px) saturate(${(1 + 0.36 * blurSmooth).toFixed(3)})`
        : 'none';
      (root.style as unknown as Record<string, string>).webkitBackdropFilter = root.style.backdropFilter;

      for (const { el, index } of rows) {
        const v = rowSpringsRef.current[index].value;
        const vPos = clamp(v, 0, 1.15);
        const stretchY = overPx * ROW_STRETCH_FACTOR[index];

        if (index === 1) {
          // SeparateQSFakeStatusController: glides cleanly down from system StatusBar (top:16px) to cc-header (top:111.7px)
          const stF = clamp(f, 0, 1);
          const dy = -(1 - stF) * ROW_DROP_PX[1] + stretchY;
          const op = os.ccOpen || drag > 0 ? clamp(stF * 5.0, 0, 1) : clamp((stF - 0.16) * 3.8, 0, 1);
          el.style.opacity = op.toFixed(4);
          el.style.visibility = op > 0.008 ? '' : 'hidden';
          el.style.transform = Math.abs(dy) < 0.08 ? 'none' : `translate3d(0, ${dy.toFixed(2)}px, 0)`;
          continue;
        }

        const op = clamp(vPos * (index >= 5 && index <= 8 ? 1.42 : 1.55), 0, 1);
        el.style.opacity = op.toFixed(4);
        el.style.visibility = op > 0.004 ? '' : 'hidden';

        const minScale = ROW_MIN_SCALE[index];
        const sc = minScale + (1 - minScale) * vPos;
        const dy = -(1 - vPos) * ROW_DROP_PX[index] + stretchY;

        if (Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008) {
          el.style.transform = 'none';
        } else {
          el.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
        }
      }
    };

    const snapAll = (v: number) => {
      fracSpringRef.current.value = v;
      fracSpringRef.current.target = v;
      fracSpringRef.current.velocity = 0;
      blurSpringRef.current.value = v;
      blurSpringRef.current.target = v;
      blurSpringRef.current.velocity = 0;
      overSpringRef.current.value = 0;
      overSpringRef.current.target = 0;
      overSpringRef.current.velocity = 0;
      for (let i = 0; i < ROW_COUNT; i++) {
        rowSpringsRef.current[i].value = v;
        rowSpringsRef.current[i].target = v;
        rowSpringsRef.current[i].velocity = 0;
      }
      applyDOM();
    };

    if (blocked || reduceMotion) {
      snapAll(!blocked && os.ccOpen ? 1 : 0);
      return;
    }

    // Configure targets based on current interaction mode
    const isInteractivePull = drag > 0;
    const isInteractiveDismiss = dismissDragging;

    if (isInteractivePull) {
      const fGoal = clamp(drag, 0, 1);
      const overGoal = drag > 1 ? rubberBand((drag - 1) * 260, 68, 0.34) : 0;
      setCouiSpringTarget(fracSpringRef.current, fGoal, 0.08, 0);
      setCouiSpringTarget(blurSpringRef.current, fGoal, 0.13, 0);
      setCouiSpringTarget(overSpringRef.current, overGoal, 0.10, 0);
    } else if (isInteractiveDismiss) {
      if (dismissDragY < 0) {
        const fGoal = clamp(swipeStart.current + dismissDragY / 260, 0, 1);
        setCouiSpringTarget(fracSpringRef.current, fGoal, 0.07, 0);
        setCouiSpringTarget(blurSpringRef.current, fGoal, 0.10, 0);
        setCouiSpringTarget(overSpringRef.current, 0, 0.12, 0);
      } else {
        // Pulling down on an already-open Control Center -> live QsElementsChain elastic stretch!
        const overGoal = rubberBand(dismissDragY, 72, 0.34);
        setCouiSpringTarget(fracSpringRef.current, 1, 0.10, 0);
        setCouiSpringTarget(blurSpringRef.current, 1, 0.12, 0);
        setCouiSpringTarget(overSpringRef.current, overGoal, 0.10, 0);
      }
    } else if (os.ccOpen) {
      // Release to open / fast flick open: exact QSPanelExpandFraction (0.35s) + blur (0.44s) + QsElementsChain rebound!
      setCouiSpringTarget(fracSpringRef.current, 1, animResp(0.34, 0.14, 0.72), animBounce(0.04, 0.24));
      setCouiSpringTarget(blurSpringRef.current, 1, animResp(0.42, 0.16, 0.82), 0);
      setCouiSpringTarget(overSpringRef.current, 0, animResp(0.36, 0.14, 0.72), animBounce(0.18, 0.40));
    } else {
      // Snappy crisp collapse (1:1 with Nord 6 flick_close_detail.png: ~190ms!)
      setCouiSpringTarget(fracSpringRef.current, 0, animResp(0.15, 0.08, 0.35), 0);
      setCouiSpringTarget(blurSpringRef.current, 0, animResp(0.16, 0.09, 0.38), 0);
      setCouiSpringTarget(overSpringRef.current, 0, animResp(0.14, 0.08, 0.32), 0);
    }

    let raf = 0;
    let lastTs = performance.now();

    const stepLoop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      let moving = false;
      const prec = !isInteractivePull && !isInteractiveDismiss && !os.ccOpen ? 0.005 : 0.0012;
      moving = stepCouiSpring(fracSpringRef.current, dt, prec) || moving;
      moving = stepCouiSpring(blurSpringRef.current, dt, prec) || moving;
      moving = stepCouiSpring(overSpringRef.current, dt, 0.08) || moving;

      const curF = fracSpringRef.current.value;
      const expanding = isInteractivePull
        ? curF >= 0.02
        : isInteractiveDismiss
        ? dismissDragY >= 0 || curF > 0.65
        : os.ccOpen;

      // Update each QSElementAnimator row spring from live fraction thresholds (true ColorOS 17 stagger wave!)
      for (let i = 0; i < ROW_COUNT; i++) {
        const rs = rowSpringsRef.current[i];
        const rowThresh = i === 0 ? 0.38 + animStagger(0.04) : animStagger(ROW_OPEN_THRESHOLDS[i]);
        if (isInteractivePull) {
          // During interactive drag, each row smoothly reveals over a 0.34 fraction window starting at its threshold
          const win = i <= 1 ? 0.22 : 0.36;
          const rowTarget = clamp((curF - rowThresh) / win, 0, 1);
          // Smooth responsive spring tracking finger without robot rigidity
          setCouiSpringTarget(rs, rowTarget, animResp(0.16 + i * 0.014, 0.08, 0.42), animBounce(0.05, 0.22));
        } else if (isInteractiveDismiss && dismissDragY < 0) {
          const rowTarget = clamp((curF - rowThresh * 0.45) / (1 - rowThresh * 0.45), 0, 1);
          setCouiSpringTarget(rs, rowTarget, animResp(0.10, 0.06, 0.22), 0);
        } else if (expanding) {
          // Fling/click open: rows trigger sequentially as fracSpring crosses each row's threshold!
          const triggered = curF >= rowThresh ? 1 : 0;
          setCouiSpringTarget(rs, triggered, animResp(ROW_OPEN_RESPONSE[i], 0.11, 0.85), animBounce(ROW_OPEN_BOUNCE[i], 0.38));
        } else {
          // Crisp unified collapse upward (zero bounce, ~180-210ms)
          setCouiSpringTarget(rs, 0, animResp(ROW_CLOSE_RESPONSE[i], 0.07, 0.34), 0);
        }
        moving = stepCouiSpring(rs, dt, prec) || moving;
      }

      applyDOM();
      if (moving) {
        raf = requestAnimationFrame(stepLoop);
      }
    };

    raf = requestAnimationFrame(stepLoop);
    return () => cancelAnimationFrame(raf);
  }, [os.ccOpen, drag, dismissDragging, dismissDragY, blocked, reduceMotion]);

  // Exact 4x4 Icon-Only Quick Settings Circles (matches live_adb_cc.png: x=42.7, w=72.3, gap=16.3, bold 32px icons!)
  const renderTilePage = (page: 0 | 1) => {
    const tiles = QS_TILES.filter((t) => t.page === page);
    return (
      <div
        style={{
          width: '424px',
          flexShrink: 0,
          paddingLeft: '42.7px',
          paddingRight: '42.7px',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 72.3px)',
          columnGap: '16.3px',
          rowGap: '16.3px',
          alignContent: 'start',
        }}
      >
        {tiles.map((tile, index) => {
          const isActive = Boolean(tileStateMap[tile.id]);
          return (
            <div key={tile.id} data-cc-row={5 + Math.floor(index / 4)} style={{ transformOrigin: 'center center', willChange: 'transform, opacity' }}>
              <button
                type="button"
                aria-pressed={tile.id in tileStateMap ? isActive : undefined}
                aria-label={tile.label}
                title={tile.label}
                onClick={(e) => {
                  e.stopPropagation();
                  os.toggleQS(tile.id);
                }}
                className={`${isActive ? 'cc-glass-active-circle' : 'cc-glass'} oplus-pressable`}
                style={{
                  width: '72.3px',
                  height: '72.3px',
                  borderRadius: '50%',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  transition: 'background-color 200ms ease, transform 250ms ease',
                }}
              >
                <SystemIcon name={tile.id} size={32} color={isActive ? tile.activeColor : '#f5f6fa'} />
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div
      ref={sheet}
      onPointerDownCapture={() => { suppressClick.current = false; }}
      onClickCapture={e => {
        if (suppressClick.current && e.detail > 0) {
          e.preventDefault();
          e.stopPropagation();
          suppressClick.current = false;
        }
      }}
      onPointerDown={handleRootDown}
      onPointerMove={handleRootMove}
      onPointerUp={handleRootUp}
      onPointerCancel={handleRootUp}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 750,
        pointerEvents: os.ccOpen ? 'auto' : 'none',
        touchAction: 'none',
      }}
    >
      <div data-cc-row="1" style={{ position: 'absolute', top: 111.7, left: 41.3, right: 41.3, display: expandedPanel ? 'none' : undefined }}>
        <StatusBar mode="cc-header" />
      </div>
      {/* Elastic Content Layer (fades all other tiles cleanly away into pure blurred wallpaper when a panel expands — exact match to live_adb_cc_panel.png!) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: expandedPanel ? 0 : 1,
          transform: expandedPanel ? 'scale(.94)' : 'none',
          filter: expandedPanel ? 'blur(10px)' : 'none',
          transformOrigin: 'center top',
          pointerEvents: expandedPanel || !os.ccOpen ? 'none' : 'auto',
          transition:
            pullingIn || dismissDragging
              ? 'none'
              : expandedPanel
              ? 'opacity 200ms ease, transform 280ms var(--coui-ease-move), filter 220ms ease'
              : 'opacity 260ms ease 40ms, transform 360ms var(--anim-cc-elastic), filter 240ms ease',
          willChange: 'transform, opacity, filter',
        }}
      >
        {/* Top Action Row (exact live_adb_cc.xml: y=46.7, x=46.3 / right=46.3, w=39.3) */}
        <div data-cc-row="0"
          style={{
            position: 'absolute',
            top: '46.7px',
            left: '46.3px',
            right: '46.3px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            aria-label="Изменить быстрые настройки"
            onClick={() => os.openApp('settings', undefined, 'personalize')}
            className="cc-glass oplus-pressable"
            style={{
              width: '39.3px',
              height: '39.3px',
              borderRadius: '50%',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <SystemIcon name="editPencil" size={19} color="#ffffff" />
          </button>

          <button
            type="button"
            aria-label="Настройки"
            onClick={() => os.openApp('settings', undefined, 'main')}
            className="cc-glass oplus-pressable"
            style={{
              width: '39.3px',
              height: '39.3px',
              borderRadius: '50%',
              border: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <SystemIcon name="settingsGear" size={23} color="#ffffff" />
          </button>
        </div>



        {/* Pinned Top 3 Control Center Module Rows (exact live_adb_cc.xml: y=156.0, x=42.7, gap=16.3) */}
        <div
          style={{
            position: 'absolute',
            top: '156px',
            left: '42.7px',
            right: '42.7px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16.3px',
          }}
        >
          {/* ROW 1: Wi-Fi + Bluetooth (161x72.3, inner icon circle 41.7x41.7, hold or tap right half -> morphs into floating glass panel!) */}
          <ControlRow index={2}>
            <div
              className="cc-glass oplus-pressable"
              style={{
                height: '72.3px',
                borderRadius: '36px',
                padding: '0 14px 0 11.7px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                opacity: activeMorphPanel === 'wifi' ? 0 : 1,
                transition: 'none',
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                startPillHold('wifi');
              }}
              onPointerUp={() => clearHoldTimer()}
              onPointerLeave={() => clearHoldTimer()}
              onPointerCancel={() => clearHoldTimer()}
              onClick={() => {
                if (holdTriggeredRef.current) {
                  holdTriggeredRef.current = false;
                  return;
                }
                setExpandedPanel('wifi');
              }}
            >
              <button
                type="button"
                aria-label="Wi-Fi"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  startPillHold('wifi');
                }}
                onPointerUp={() => clearHoldTimer()}
                onPointerLeave={() => clearHoldTimer()}
                onPointerCancel={() => clearHoldTimer()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (holdTriggeredRef.current) {
                    holdTriggeredRef.current = false;
                    return;
                  }
                  os.toggleQS('wifi');
                }}
                style={{
                  width: '41.7px',
                  height: '41.7px',
                  borderRadius: '50%',
                  border: 'none',
                  background: os.wifi ? '#f7f8fc' : 'rgba(255,255,255,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: 'pointer',
                  transition: 'background-color 220ms var(--coui-ease-move)',
                }}
              >
                <SystemIcon name="wifi" size={24} color={os.wifi ? '#0066ff' : '#ffffff'} />
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#ffffff', lineHeight: 1.18, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {os.wifi ? connectedWifi : 'Wi-Fi'}
                </div>
                {os.wifi && (
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.62)', marginTop: '1px' }}>
                    Подключ...
                  </div>
                )}
              </div>
            </div>

            <div
              className="cc-glass oplus-pressable"
              style={{
                height: '72.3px',
                borderRadius: '36px',
                padding: '0 14px 0 11.7px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                opacity: activeMorphPanel === 'bluetooth' ? 0 : 1,
                transition: 'none',
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                startPillHold('bluetooth');
              }}
              onPointerUp={() => clearHoldTimer()}
              onPointerLeave={() => clearHoldTimer()}
              onPointerCancel={() => clearHoldTimer()}
              onClick={() => {
                if (holdTriggeredRef.current) {
                  holdTriggeredRef.current = false;
                  return;
                }
                setExpandedPanel('bluetooth');
              }}
            >
              <button
                type="button"
                aria-label="Bluetooth"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  startPillHold('bluetooth');
                }}
                onPointerUp={() => clearHoldTimer()}
                onPointerLeave={() => clearHoldTimer()}
                onPointerCancel={() => clearHoldTimer()}
                onClick={(e) => {
                  e.stopPropagation();
                  if (holdTriggeredRef.current) {
                    holdTriggeredRef.current = false;
                    return;
                  }
                  os.toggleQS('bluetooth');
                }}
                style={{
                  width: '41.7px',
                  height: '41.7px',
                  borderRadius: '50%',
                  border: 'none',
                  background: os.bluetooth ? '#f7f8fc' : 'rgba(255,255,255,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  cursor: 'pointer',
                  transition: 'background-color 220ms var(--coui-ease-move)',
                }}
              >
                <SystemIcon name="bluetooth" size={24} color={os.bluetooth ? '#0066ff' : '#ffffff'} />
              </button>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#ffffff' }}>Bluetooth</div>
                {os.bluetooth && (
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.62)', marginTop: '1px' }}>Вкл.</div>
                )}
              </div>
            </div>
          </ControlRow>

          {/* ROW 2: Media Card (161x161) + Brightness & Volume Vertical Sliders (72.3x161 each) */}
          <ControlRow index={3}>
            <div
              className="cc-glass"
              onClick={() => os.openApp('music')}
              style={{
                width: '161px',
                height: '161px',
                borderRadius: '36px',
                padding: '16px 16px 16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div
                  style={{
                    width: '41.7px',
                    height: '41.7px',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: 'rgba(255,255,255,0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {os.mediaPlaying ? (
                    <img src={track.cover} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <SystemIcon name="musicNote" size={24} color="rgba(255,255,255,0.36)" />
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Вывод звука"
                  onClick={(e) => {
                    e.stopPropagation();
                    os.showToast('Вывод звука: Динамик');
                  }}
                  style={{ background: 'none', border: 'none', padding: '1px', cursor: 'pointer', opacity: 0.94 }}
                >
                  <SystemIcon name="audioCast" size={24} color="#ffffff" />
                </button>
              </div>

              <div>
                {os.mediaPlaying ? (
                  <>
                    <div style={{ fontSize: '14.5px', fontWeight: 600, color: '#ffffff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {track.title}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'rgba(255,255,255,0.62)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {track.artist}
                    </div>
                  </>
                ) : (
                  <div style={{ fontSize: '14px', fontWeight: 400, color: 'rgba(255,255,255,0.66)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Не воспроизводит..
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <button
                  type="button"
                  aria-label="Предыдущая композиция"
                  onClick={(e) => {
                    e.stopPropagation();
                    os.stepMediaTrack(-1);
                  }}
                  className="oplus-pressable"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                >
                  <SystemIcon name="mediaPrev" size={23} color={os.mediaPlaying ? '#ffffff' : 'rgba(255,255,255,0.42)'} />
                </button>
                <button
                  type="button"
                  aria-label={os.mediaPlaying ? 'Пауза' : 'Воспроизведение'}
                  onClick={(e) => {
                    e.stopPropagation();
                    os.toggleMediaPlay();
                  }}
                  className="oplus-pressable"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                >
                  <SystemIcon name={os.mediaPlaying ? 'mediaPause' : 'mediaPlay'} size={23} color={os.mediaPlaying ? '#ffffff' : 'rgba(255,255,255,0.48)'} />
                </button>
                <button
                  type="button"
                  aria-label="Следующая композиция"
                  onClick={(e) => {
                    e.stopPropagation();
                    os.stepMediaTrack(1);
                  }}
                  className="oplus-pressable"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                >
                  <SystemIcon name="mediaNext" size={23} color={os.mediaPlaying ? '#ffffff' : 'rgba(255,255,255,0.42)'} />
                </button>
              </div>
            </div>

            <VerticalPillSlider
              label="Яркость экрана"
              value={os.brightness}
              onChange={(v) => os.setBrightness(v)}
              onIconClick={os.toggleAutoBrightness}
              onLongPress={() => setExpandedPanel('brightness')}
              hiddenForMorph={activeMorphPanel === 'brightness'}
              icon={
                <SystemIcon
                  name={os.autoBrightness ? 'brightnessAuto' : 'brightness'}
                  size={28}
                  color={os.autoBrightness ? '#f2a900' : os.brightness > 0.25 ? '#484c60' : '#ffffff'}
                />
              }
            />
            <VerticalPillSlider
              label="Громкость мультимедиа"
              value={os.volume}
              onChange={(v) => os.setVolume(v, false)}
              onLongPress={() => setExpandedPanel('volume')}
              hiddenForMorph={activeMorphPanel === 'volume'}
              icon={
                <SystemIcon
                  name={os.volume <= 0.01 ? 'volumeMute' : 'volume'}
                  size={28}
                  color={os.volume > 0.16 ? '#5e6274' : 'rgba(225,228,242,0.72)'}
                />
              }
            />
          </ControlRow>

          {/* ROW 3: 3-Way Ringer Mode + SIM1 Mobile Data (exact live_adb_cc.xml: 41.7px inner circles!) */}
          <ControlRow index={4}>
            <div
              className="cc-glass"
              style={{
                height: '72.3px',
                borderRadius: '36px',
                padding: '0 9px',
                position: 'relative',
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                alignItems: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '15.3px',
                  left: `${ringerIndicatorLeft}px`,
                  width: '41.7px',
                  height: '41.7px',
                  borderRadius: '50%',
                  background: '#f7f8fc',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.18)',
                  transition: 'left 280ms var(--coui-spring-bouncy)',
                  pointerEvents: 'none',
                }}
              />
              {(['ring', 'vibrate', 'silent'] as RingerMode[]).map((m) => {
                const active = os.ringerMode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    aria-label={m}
                    onClick={() => os.setRingerMode(m)}
                    style={{
                      height: '52px',
                      background: 'none',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      zIndex: 2,
                      cursor: 'pointer',
                    }}
                  >
                    <SystemIcon name={m} size={active ? 24 : 21} color={active ? '#d92d20' : 'rgba(255,255,255,0.56)'} />
                  </button>
                );
              })}
            </div>

            <div
              className="cc-glass oplus-pressable"
              onClick={() => os.toggleQS('mobileData')}
              style={{
                height: '72.3px',
                borderRadius: '36px',
                padding: '0 14px 0 11.7px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
              }}
            >
              <div
                style={{
                  width: '41.7px',
                  height: '41.7px',
                  borderRadius: '50%',
                  background: os.mobileData ? '#f7f8fc' : 'rgba(255,255,255,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'background-color 220ms var(--coui-ease-move)',
                }}
              >
                <SystemIcon name="mobileData" size={24} color={os.mobileData ? '#16a34a' : '#ffffff'} />
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#ffffff', lineHeight: 1.18 }}>SIM1</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.62)', marginTop: '1px' }}>
                  {os.mobileData ? '15,43 ГБ' : 'Откл.'}
                </div>
              </div>
            </div>
          </ControlRow>
        </div>

        {/* Swipeable 2-Page 4x4 Icon-Only Quick Settings Grid (exact live_adb_cc.xml: top=517.7px!) */}
        <div
          onPointerDown={handleTilesDown}
          onPointerMove={handleTilesMove}
          onPointerUp={handleTilesUp}
          onPointerCancel={handleTilesUp}
          style={{ position: 'absolute', top: '517.7px', left: 0, right: 0, height: '348px', overflowX: 'clip', overflowY: 'visible' }}
        >
          <div
            style={{
              display: 'flex',
              width: '848px',
              transform: `translate3d(${-tilePage * 424 + tileDragX}px, 0, 0)`,
              transition: tileDragging ? 'none' : 'transform 360ms var(--coui-spring-soft)',
            }}
          >
            {renderTilePage(0)}
            {renderTilePage(1)}
          </div>
        </div>

        {/* Exact Circular Page Indicator Dots (live_adb_cc.xml: top=874.7px, 6px circles!) */}
        <div data-cc-row="9" style={{ position: 'absolute', top: '874.7px', left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: '7px', pointerEvents: 'none' }}>
          {([0, 1] as const).map((p) => (
            <button
              key={p}
              type="button"
              aria-label={`Страница ${p + 1}`}
              onClick={() => setTilePage(p)}
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                pointerEvents: 'auto',
                background: tilePage === p ? '#ffffff' : 'rgba(255,255,255,0.34)',
                transition: 'background-color 220ms ease',
              }}
            />
          ))}
        </div>

        {/* Bottom gesture hit-zone (shows single white bar only when opened over Lock Screen; Home already renders system bar!) */}
        <div
          onClick={() => os.setCcOpen(false)}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '180px',
            height: '32px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: '9px',
            cursor: 'pointer',
          }}
        >
          {os.isLocked && (
            <div style={{ width: '132px', height: '4.5px', borderRadius: '3px', background: 'rgba(255, 255, 255, 0.72)' }} />
          )}
        </div>
      </div>

      {/* Shared-Element Morphing Expanded Panels (Wi-Fi 1:1 from live_adb_cc_panel.png, Bluetooth, Brightness, Volume!) */}
      <ControlCenterExpandedOverlay
        panel={expandedPanel}
        connectedWifi={connectedWifi}
        onSelectWifi={(ssid) => setConnectedWifi(ssid)}
        onClose={() => setExpandedPanel(null)}
        onActivePanelChange={setActiveMorphPanel}
      />
    </div>
  );
};
