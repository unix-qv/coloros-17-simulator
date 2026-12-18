import { DynamicIsland } from './components/DynamicIsland';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { OSProvider, useOS } from './context/OSContext';
import { StatusBar } from './components/StatusBar';
import { LockScreen } from './components/LockScreen';
import { LockScreenEditor } from './components/LockScreenEditor';
import { HomeScreen } from './components/HomeScreen';
import { ControlCenter } from './components/ControlCenter';
import { NotificationShade } from './components/NotificationShade';
import { VolumeHUD } from './components/VolumeHUD';
import { RecentsView } from './components/RecentsView';
import { AppWindow } from './components/AppWindow';
import { FloatingWindow } from './components/FloatingWindow';
import { SnapKeyGlyph, SNAP_KEY_OPTIONS } from './components/SnapKeyScreen';
import { MobileControlsOverlay } from './components/MobileControlsOverlay';
import { AnimationStudio } from './components/AnimationStudio';
import { SystemIcon } from './components/SystemVectors';
import { lockMorph, smoothstep } from './engine/lockMorph';
import { shadeStatusHandoff } from './engine/shadeStatusHandoff';

const ColorOSPhone: React.FC = () => {
  const os = useOS();
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [viewportW, setViewportW] = useState(() => (typeof window !== 'undefined' ? window.innerWidth : 1280));
  const [animStudioOpen, setAnimStudioOpen] = useState(false);
  const screenRef = useRef<HTMLDivElement>(null);
  const homeStatusRef = useRef<HTMLDivElement>(null);
  const snapPressRef = useRef<{ timer: number | null; held: boolean; lastTap: number }>({
    timer: null,
    held: false,
    lastTap: 0,
  });
  const isLockedRef = useRef(os.isLocked);
  isLockedRef.current = os.isLocked;
  const scaleRef = useRef(1);
  scaleRef.current = scale;

  // Direct 120Hz StatusBar crossfade during Lock -> Home swipe & zero-flicker NotificationShade clock handoff!
  const showStatusBaseRef = useRef(true);
  const applyStatusRef = useRef<(p: number) => void>(() => {});
  useEffect(() => {
    const apply = (p: number) => {
      const el = homeStatusRef.current;
      if (!el) return;
      if (shadeStatusHandoff.capturedByNotif) {
        el.style.transition = 'none';
        el.style.opacity = '0';
        return;
      }
      if (!isLockedRef.current) {
        el.style.transition = 'none';
        el.style.opacity = showStatusBaseRef.current ? '1' : '0';
        el.style.visibility = 'visible';
        return;
      }
      // Sequential fade-in (0.48..0.84) right after Lock StatusBar clears (0.06..0.44) -> zero text overlap!
      const alpha = smoothstep(0.48, 0.84, p);
      el.style.transition = 'none';
      el.style.opacity = String(alpha);
      el.style.visibility = alpha > 0.01 ? 'visible' : 'hidden';
    };
    applyStatusRef.current = apply;
    apply(lockMorph.state.p);
    const unsubLock = lockMorph.subscribe((frame) => apply(frame.p));
    const unsubNotif = shadeStatusHandoff.subscribe(() => apply(lockMorph.state.p));
    return () => {
      unsubLock();
      unsubNotif();
    };
  }, [os.isLocked, os.displayPower]);

  useLayoutEffect(() => {
    if (shadeStatusHandoff.capturedByNotif || (os.isLocked && (lockMorph.state.active || lockMorph.state.p > 0.001))) {
      applyStatusRef.current(lockMorph.state.p);
    }
  });

  // Enable natural phone-like mouse click-and-drag scrolling (with 120Hz inertial momentum)
  // in addition to native mouse-wheel / trackpad / touch scrolling across EVERY app & Settings page!
  useEffect(() => {
    const root = screenRef.current;
    if (!root) return;

    let candY: HTMLElement | null = null;
    let candX: HTMLElement | null = null;
    let scrollEl: HTMLElement | null = null;
    let axis: 'y' | 'x' = 'y';
    let startX = 0;
    let startY = 0;
    let startScroll = 0;
    let lastClient = 0;
    let lastTime = 0;
    let velocity = 0;
    let dragging = false;
    let rafId = 0;

    const stopInertia = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const findScrollables = (startNode: EventTarget | null) => {
      let yEl: HTMLElement | null = null;
      let xEl: HTMLElement | null = null;
      let cur = startNode instanceof HTMLElement ? startNode : null;
      while (cur && cur !== root) {
        const cs = window.getComputedStyle(cur);
        if (!yEl && (cs.overflowY === 'auto' || cs.overflowY === 'scroll') && cur.scrollHeight > cur.clientHeight + 2) {
          yEl = cur;
        }
        if (!xEl && (cs.overflowX === 'auto' || cs.overflowX === 'scroll') && cur.scrollWidth > cur.clientWidth + 2) {
          xEl = cur;
        }
        if (yEl && xEl) break;
        cur = cur.parentElement;
      }
      return { yEl, xEl };
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      stopInertia();

      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('input, textarea, select, .coui-pill-slider, [data-no-drag-scroll]')) return;

      const sr = root.getBoundingClientRect();
      const relX = ((e.clientX - sr.left) / sr.width) * 424;
      const relY = ((e.clientY - sr.top) / sr.height) * 924;
      // Preserve edge swipe-back (left 28px), top shade pull (top 40px), and bottom gesture bar (bottom 48px)
      if (relX < 28 || relY < 40 || relY > 876) return;

      const { yEl, xEl } = findScrollables(target);
      if (!yEl && !xEl) return;

      candY = yEl;
      candX = xEl;
      scrollEl = null;
      startX = e.clientX;
      startY = e.clientY;
      lastTime = performance.now();
      velocity = 0;
      dragging = false;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!candY && !candX) return;
      if (e.buttons !== 1) {
        candY = null;
        candX = null;
        scrollEl = null;
        dragging = false;
        return;
      }
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!dragging) {
        if (Math.hypot(dx, dy) < 6) return;
        if (Math.abs(dy) >= Math.abs(dx) && candY) {
          axis = 'y';
          scrollEl = candY;
          startScroll = scrollEl.scrollTop;
          lastClient = e.clientY;
        } else if (candX) {
          axis = 'x';
          scrollEl = candX;
          startScroll = scrollEl.scrollLeft;
          lastClient = e.clientX;
        } else if (candY) {
          axis = 'y';
          scrollEl = candY;
          startScroll = scrollEl.scrollTop;
          lastClient = e.clientY;
        }
        if (!scrollEl) return;
        dragging = true;
        lastTime = performance.now();
      }
      if (!scrollEl) return;

      const sc = Math.max(0.45, scaleRef.current);
      const curClient = axis === 'y' ? e.clientY : e.clientX;
      const rawDelta = axis === 'y' ? dy : dx;
      const nextScroll = startScroll - rawDelta / sc;
      if (axis === 'y') scrollEl.scrollTop = nextScroll;
      else scrollEl.scrollLeft = nextScroll;

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      const instV = ((lastClient - curClient) / sc) / dt;
      velocity = velocity * 0.55 + instV * 0.45;
      lastClient = curClient;
      lastTime = now;
    };

    const onPointerUp = () => {
      const targetEl = scrollEl;
      const targetAxis = axis;
      const wasDragging = dragging;
      let v = velocity * 16;

      candY = null;
      candX = null;
      scrollEl = null;
      dragging = false;

      if (wasDragging && targetEl) {
        const suppressClick = (ev: MouseEvent) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener('click', suppressClick, true);
        window.setTimeout(() => window.removeEventListener('click', suppressClick, true), 60);

        if (Math.abs(v) > 0.8) {
          let prevT = performance.now();
          const step = (now: number) => {
            const dtRatio = Math.min(2, (now - prevT) / 16.67);
            prevT = now;
            if (targetAxis === 'y') targetEl.scrollTop += v * dtRatio;
            else targetEl.scrollLeft += v * dtRatio;
            v *= Math.pow(0.92, dtRatio);
            if (Math.abs(v) > 0.25) {
              rafId = requestAnimationFrame(step);
            } else {
              rafId = 0;
            }
          };
          rafId = requestAnimationFrame(step);
        }
      }
    };

    root.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    return () => {
      stopInertia();
      root.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  useEffect(() => {
    const updateScale = () => {
      const vv = window.visualViewport;
      const vw = vv ? vv.width : window.innerWidth;
      const vh = vv ? vv.height : window.innerHeight;
      const coarse = window.matchMedia('(pointer: coarse)').matches;
      const mobile = (coarse && Math.min(vw, vh) <= 620) || vw <= 500;
      setIsMobile(mobile);
      setViewportW(vw);
      if (mobile) {
        // Fill real mobile display cleanly edge-to-edge with zero bottom bar clutter!
        const next = Math.min(vw / 424, vh / 924);
        setScale(Math.max(0.45, next));
      } else {
        const next = Math.min((vh - 24) / 948, (vw - 24) / 454, 1);
        setScale(Math.max(0.45, next));
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    window.visualViewport?.addEventListener('resize', updateScale);
    return () => {
      window.removeEventListener('resize', updateScale);
      window.visualViewport?.removeEventListener('resize', updateScale);
    };
  }, []);

  // Keyboard shortcuts matching physical hardware controls (Esc=Back/Home, L=Power AOD<->Lock, +/-=Volume)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'Escape') {
        if (os.lockEditorOpen) os.closeLockEditor();
        else if (os.ccOpen) os.setCcOpen(false);
        else if (os.notifOpen) os.setNotifOpen(false);
        else if (os.openFolderId) os.closeFolder();
        else if (os.floatingAppId) os.setFloatingAppId(null);
        else if (os.activeAppId === 'settings' && os.settingsStack.length > 1) os.popSettingsPage();
        else if (os.activeAppId) os.closeApp(false);
        else if (os.screenMode === 'edit' || os.screenMode === 'recents') os.setScreenMode('home');
      } else if (e.key === '+' || e.key === '=') {
        os.stepVolume(0.07);
      } else if (e.key === '-' || e.key === '_') {
        os.stepVolume(-0.07);
      } else if (e.key.toLowerCase() === 'l') {
        os.togglePower();
      } else if (e.key.toLowerCase() === 's') {
        os.triggerSnapKey('press');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [os]);

  const handleSnapBtnDown = () => {
    const sp = snapPressRef.current;
    sp.held = false;
    if (sp.timer) window.clearTimeout(sp.timer);
    sp.timer = window.setTimeout(() => {
      sp.held = true;
      os.triggerSnapKey('hold');
    }, 380);
  };

  const handleSnapBtnUp = () => {
    const sp = snapPressRef.current;
    if (sp.timer) {
      window.clearTimeout(sp.timer);
      sp.timer = null;
    }
    if (sp.held) {
      sp.held = false;
      return;
    }
    const now = performance.now();
    if (now - sp.lastTap < 340) {
      sp.lastTap = 0;
      os.triggerSnapKey('double');
    } else {
      sp.lastTap = now;
      os.triggerSnapKey('press');
    }
  };

  const handleSnapBtnCancel = () => {
    if (snapPressRef.current.timer) {
      window.clearTimeout(snapPressRef.current.timer);
      snapPressRef.current.timer = null;
    }
    snapPressRef.current.held = false;
  };

  const snapMeta = SNAP_KEY_OPTIONS.find((o) => o.id === os.snapKeyAction) ?? SNAP_KEY_OPTIONS[0];
  const appUsesLightBg = os.activeAppId === 'settings' && !os.appClosing && !os.darkMode && os.settingsSubPage !== 'snap_key';
  const showHomeStatusBar =
    !os.lockEditorOpen &&
    !os.ccOpen &&
    !os.notifOpen &&
    !(os.shadeDragType === 'cc' && os.shadeDragProgress > 0.025) &&
    !(os.shadeDragType === 'notif' && os.shadeDragProgress > 0.015) &&
    os.screenMode !== 'recents' &&
    !(os.isLocked && os.displayPower === 'aod');
  showStatusBaseRef.current = showHomeStatusBar;

  const activeFontFamily = `'${os.systemFont}', 'OplusSans', -apple-system, BlinkMacSystemFont, sans-serif`;

  // Smoothly center the phone in the free space to the left of the docked Animation Studio on medium desktop widths
  const dockedShiftX = (() => {
    if (isMobile || !animStudioOpen || viewportW < 860) return 0;
    const phoneHalfW = 223 * scale;
    const panelLeft = viewportW - 388;
    const overlap = viewportW / 2 + phoneHalfW + 18 - panelLeft;
    if (overlap <= 0) return 0;
    const maxShift = Math.max(0, viewportW / 2 - phoneHalfW - 18);
    return -Math.min(maxShift, Math.max(overlap, 176));
  })();

  return (
    <div className={`phone-stage ${isMobile ? 'mobile-mode mobile-immersive' : ''}`}>
      <div
        className="phone-viewport-wrap"
        style={{
          transform: dockedShiftX !== 0 ? `translate3d(${dockedShiftX.toFixed(1)}px, 0, 0)` : undefined,
          transition: isMobile ? 'none' : 'transform 320ms var(--coui-spring-soft)',
        }}
      >
        <div className="phone-scaler" style={{ transform: `scale(${scale})` }}>
          <div className="phone-chassis">
          {/* Physical Hardware Side Buttons on OnePlus Nord 6 */}
          <button
            type="button"
            aria-label="Увеличить громкость"
            title="Громкость +"
            className="hw-btn hw-btn-right hw-btn-vol-up"
            onClick={() => os.stepVolume(0.07)}
          />
          <button
            type="button"
            aria-label="Уменьшить громкость"
            title="Громкость −"
            className="hw-btn hw-btn-right hw-btn-vol-down"
            onClick={() => os.stepVolume(-0.07)}
          />
          <button
            type="button"
            aria-label="Кнопка питания"
            title="Питание (AOD ↔ Экран блокировки) · клавиша L"
            className="hw-btn hw-btn-right hw-btn-power"
            onClick={() => os.togglePower()}
          />
          <button
            type="button"
            aria-label="Snap Key"
            title={`Snap Key: ${snapMeta.shortLabel} · клавиша S`}
            className="hw-btn hw-btn-left"
            onPointerDown={handleSnapBtnDown}
            onPointerUp={handleSnapBtnUp}
            onPointerLeave={handleSnapBtnCancel}
          />

          {/* 424x924 (exact 1272x2772 / 3) 120Hz AMOLED Display */}
          <div
            ref={screenRef}
            className="phone-bezel-inner"
            onContextMenu={(e) => e.preventDefault()}
            style={{
              fontFamily: activeFontFamily,
              fontVariationSettings: os.systemFont === 'OplusSans' ? `'wght' ${os.systemFontWeight}` : undefined,
              ['--oplus-blue' as string]: os.systemAccentColor,
            }}
          >
            {/* Punch-hole front camera cutout */}
            <div className="camera-cutout" />
            {showHomeStatusBar && !os.isLocked && os.displayPower === 'on' && <DynamicIsland />}

            {/* PERMANENTLY MOUNTED OS SURFACE STACK (ZERO unmount jumps between AOD <-> Lock <-> Home!) */}
            <HomeScreen />
            <AppWindow />
            <FloatingWindow />
            <RecentsView />
            <LockScreen />
            <LockScreenEditor />

            {/* Global Status Bar (stays mounted during CC/Notif drags so pointer capture never drops, hands off 0ms to NotificationShade clock!) */}
            {(showHomeStatusBar || os.shadeDragType === 'cc' || os.shadeDragType === 'notif' || os.notifOpen) && (
              <div
                ref={homeStatusRef}
                data-global-statusbar="true"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  zIndex: 800,
                  opacity: os.isLocked || !showHomeStatusBar || shadeStatusHandoff.capturedByNotif ? 0 : 1,
                  visibility: os.isLocked ? 'hidden' : 'visible',
                  pointerEvents: os.isLocked || (!showHomeStatusBar && os.shadeDragType === 'none') ? 'none' : 'auto',
                  transition: os.shadeDragProgress > 0 || shadeStatusHandoff.capturedByNotif ? 'none' : 'opacity 140ms ease',
                }}
              >
                <StatusBar mode={os.activeAppId ? 'app' : 'home'} lightContent={!appUsesLightBg} />
              </div>
            )}

            {/* Continuously Mounted Elastic Control Center & Notification Shade */}
            <ControlCenter />
            <NotificationShade />

            {/* Right-Edge Floating Volume HUD */}
            <VolumeHUD />

            {/* Persistent Bottom Gesture Pill */}
            {!os.isLocked && !os.lockEditorOpen && (
              <div className={`gesture-pill ${appUsesLightBg ? 'gesture-pill-dark' : ''}`} />
            )}

            {/* Hardware Display Filters: Brightness & Eye Comfort */}
            {os.displayPower === 'on' && os.brightness < 0.99 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: '#000000',
                  opacity: (1 - os.brightness) * 0.65,
                  pointerEvents: 'none',
                  zIndex: 920,
                  transition: 'opacity 140ms ease',
                }}
              />
            )}
            {os.displayPower === 'on' && os.eyeComfort && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(255, 162, 56, 0.16)',
                  mixBlendMode: 'multiply',
                  pointerEvents: 'none',
                  zIndex: 921,
                }}
              />
            )}

            {/* Screenshot Shutter Flash */}
            {os.screenshotFlash && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: '#ffffff',
                  opacity: 0.88,
                  pointerEvents: 'none',
                  zIndex: 940,
                }}
              />
            )}

            {/* Live Snap Key Hardware Feedback: Rainbow Mind Space / OSee Edge Glow + Left-Bezel Floating Pill HUD */}
            {os.snapKeyHud?.visible && (
              <>
                {(os.snapKeyHud.kind === 'mind_space' || os.snapKeyHud.kind === 'osee') && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 'var(--screen-radius)',
                      padding: '4px',
                      background:
                        os.snapKeyHud.kind === 'mind_space'
                          ? 'conic-gradient(from 180deg, #75b8ff, #a792ff, #f99eb0, #ffe298, #8ef0c0, #75b8ff)'
                          : 'linear-gradient(135deg, #f38c3c, #f5b646, #f0e46e, #42e6a4)',
                      WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                      WebkitMaskComposite: 'xor',
                      maskComposite: 'exclude',
                      boxShadow: `inset 0 0 28px ${os.snapKeyHud.accent}`,
                      pointerEvents: 'none',
                      zIndex: 942,
                      animation: 'snapEdgeSweep 2000ms var(--coui-ease-move) both',
                    }}
                  />
                )}
                <div
                  style={{
                    position: 'absolute',
                    left: '14px',
                    top: '202px',
                    padding: '10px 16px 10px 12px',
                    borderRadius: '24px',
                    background: 'rgba(26, 28, 36, 0.88)',
                    backdropFilter: 'blur(26px) saturate(1.45)',
                    WebkitBackdropFilter: 'blur(26px) saturate(1.45)',
                    boxShadow: `0 12px 32px rgba(0, 0, 0, 0.45), inset 0 0.8px 1px rgba(255, 255, 255, 0.2), 0 0 18px ${os.snapKeyHud.accent}44`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    pointerEvents: 'none',
                    zIndex: 946,
                    animation: 'snapPillIn 280ms var(--coui-spring-bouncy) both',
                  }}
                >
                  {os.snapKeyHud.kind === 'mind_space' || os.snapKeyHud.kind === 'osee' ? (
                    <SnapKeyGlyph id={os.snapKeyHud.kind} size={22} color={os.snapKeyHud.accent} hero />
                  ) : (
                    <SystemIcon name={os.snapKeyHud.icon} size={20} color={os.snapKeyHud.accent} />
                  )}
                  <span style={{ fontSize: '13.8px', fontWeight: 500, color: '#ffffff', whiteSpace: 'nowrap' }}>
                    {os.snapKeyHud.label}
                  </span>
                </div>
              </>
            )}

            {/* ColorOS 17 Floating Bottom Pill Toast */}
            {os.toastMessage && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '76px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  maxWidth: '350px',
                  padding: '10px 20px',
                  borderRadius: '22px',
                  background: 'rgba(32, 34, 44, 0.90)',
                  backdropFilter: 'blur(22px)',
                  WebkitBackdropFilter: 'blur(22px)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.42), inset 0 0.6px 0.8px rgba(255,255,255,0.16)',
                  color: '#f5f6fa',
                  fontSize: '13.4px',
                  fontWeight: 500,
                  textAlign: 'center',
                  lineHeight: 1.32,
                  whiteSpace: 'normal',
                  zIndex: 945,
                  pointerEvents: 'none',
                  animation: 'toastPopIn 220ms var(--coui-spring-soft) both',
                }}
              >
                {os.toastMessage}
              </div>
            )}
          </div>
        </div>
        </div>
      </div>

      {/* Discreet Hardware-Only Side Tab on Real Mobile Phones (Power / Vol / Snap / Anim Studio / Fullscreen — zero bottom bar!) */}
      {isMobile && (
        <MobileControlsOverlay
          onSnapDown={handleSnapBtnDown}
          onSnapUp={handleSnapBtnUp}
          onSnapCancel={handleSnapBtnCancel}
          onOpenAnimStudio={() => setAnimStudioOpen((v) => !v)}
          animStudioOpen={animStudioOpen}
        />
      )}

      {/* Dedicated Animation Studio Button (Desktop) & 6-Preset Live Physics Panel (Desktop + Mobile) */}
      <AnimationStudio
        open={animStudioOpen}
        isMobile={isMobile}
        onToggle={() => setAnimStudioOpen((v) => !v)}
        onClose={() => setAnimStudioOpen(false)}
      />
    </div>
  );
};

export const App: React.FC = () => (
  <OSProvider>
    <ColorOSPhone />
  </OSProvider>
);

export default App;
