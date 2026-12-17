import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { clamp } from '../engine/spring';

export type MobileControlMode = 'bar' | 'ball';

interface MobileControlsOverlayProps {
  mode: MobileControlMode;
  onModeChange: (m: MobileControlMode) => void;
  onSnapDown: () => void;
  onSnapUp: () => void;
  onSnapCancel: () => void;
}

function haptic(ms = 8) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported browsers
  }
}

// Dual-Mode ColorOS 17 Mobile Controls (ONLY rendered on real phones / narrow touch viewports):
//  1) 'bar'  — Non-overlapping bottom hardware & navigation dock (Back / Home / Recents / Shades / Power / More tray)
//              so thumb taps NEVER collide with Android/iOS system edge gestures!
//  2) 'ball' — 100% edge-to-edge Immersive Mode + safe-inset draggable ColorOS Assistive Ball
//              (tap -> quick menu, double-tap -> Home, flick left/up/down -> Back/Recents/Control Center, drag -> move).
export const MobileControlsOverlay: React.FC<MobileControlsOverlayProps> = ({
  mode,
  onModeChange,
  onSnapDown,
  onSnapUp,
  onSnapCancel,
}) => {
  const os = useOS();
  const [trayOpen, setTrayOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [ballIdle, setBallIdle] = useState(false);
  const [ballPos, setBallPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 64) : 326,
    y: typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.62) : 500,
  }));

  const idleTimerRef = useRef<number | null>(null);
  const shadeHoldTimerRef = useRef<number | null>(null);
  const shadeHeldRef = useRef(false);
  const lastBallTapRef = useRef(0);
  const ballTapTimerRef = useRef<number | null>(null);

  const ballDragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    origX: 0,
    origY: 0,
    dragging: false,
  });

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Keep Assistive Ball strictly within safe viewport margins on resize / orientation change
  useEffect(() => {
    const clampBall = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setBallPos((p) => ({
        x: clamp(p.x, 16, Math.max(16, vw - 62)),
        y: clamp(p.y, 64, Math.max(64, vh - 96)),
      }));
    };
    window.addEventListener('resize', clampBall);
    return () => window.removeEventListener('resize', clampBall);
  }, []);

  const bumpBallActivity = () => {
    setBallIdle(false);
    if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    idleTimerRef.current = window.setTimeout(() => setBallIdle(true), 2600);
  };

  useEffect(() => {
    if (mode === 'ball' && !trayOpen) {
      bumpBallActivity();
    } else {
      setBallIdle(false);
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    }
    return () => {
      if (idleTimerRef.current) window.clearTimeout(idleTimerRef.current);
    };
  }, [mode, trayOpen]);

  const toggleFullscreen = async () => {
    haptic(10);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      os.showToast('В Chrome: ⋮ → «Добавить на гл. экран» для полного экрана');
    }
  };

  const handleBack = () => {
    haptic(8);
    if (os.volumeHudExpanded) os.dismissVolumeHud();
    else if (os.lockEditorOpen) os.closeLockEditor();
    else if (os.ccOpen) os.setCcOpen(false);
    else if (os.notifOpen) os.setNotifOpen(false);
    else if (os.openFolderId) os.closeFolder();
    else if (os.floatingAppId) os.setFloatingAppId(null);
    else if (os.activeAppId === 'settings' && os.settingsStack.length > 1) os.popSettingsPage();
    else if (os.activeAppId) os.closeApp(false);
    else if (os.screenMode === 'edit' || os.screenMode === 'recents') os.setScreenMode('home');
  };

  const handleHome = () => {
    haptic(10);
    if (os.isLocked) {
      os.unlockToHome(false);
      setTrayOpen(false);
      return;
    }
    if (os.volumeHudExpanded) os.dismissVolumeHud();
    if (os.lockEditorOpen) os.closeLockEditor();
    if (os.ccOpen) os.setCcOpen(false);
    if (os.notifOpen) os.setNotifOpen(false);
    if (os.openFolderId) os.closeFolder();
    if (os.floatingAppId) os.setFloatingAppId(null);
    if (os.activeAppId) os.closeApp(false);
    if (os.screenMode !== 'home') os.setScreenMode('home');
    setTrayOpen(false);
  };

  const handleRecents = () => {
    haptic(10);
    if (os.isLocked) {
      os.unlockToHome(false);
      return;
    }
    if (os.ccOpen) os.setCcOpen(false);
    if (os.notifOpen) os.setNotifOpen(false);
    if (os.activeAppId) os.closeApp(true);
    else os.setScreenMode(os.screenMode === 'recents' ? 'home' : 'recents');
    setTrayOpen(false);
  };

  const handleToggleCC = () => {
    haptic(8);
    if (os.displayPower === 'aod') os.wakeScreen();
    os.setCcOpen(!os.ccOpen);
    setTrayOpen(false);
  };

  const handleToggleNotif = () => {
    haptic(8);
    if (os.displayPower === 'aod') os.wakeScreen();
    os.setNotifOpen(!os.notifOpen);
    setTrayOpen(false);
  };

  const handlePower = () => {
    haptic(12);
    os.togglePower();
    setTrayOpen(false);
  };

  const switchToImmersive = () => {
    haptic(10);
    setTrayOpen(false);
    onModeChange('ball');
    os.showToast('Мяч: тап — меню · 2× — Домой · свайп — жесты');
  };

  const switchToBar = () => {
    haptic(10);
    setTrayOpen(false);
    onModeChange('bar');
  };

  const trayTileStyle: React.CSSProperties = {
    height: '48px',
    borderRadius: '16px',
    border: '1px solid rgba(255, 255, 255, 0.10)',
    background: 'rgba(255, 255, 255, 0.08)',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '3px',
    cursor: 'pointer',
    padding: '0 6px',
    fontSize: '10.5px',
    fontWeight: 500,
    letterSpacing: '-0.1px',
    touchAction: 'manipulation',
  };

  const renderHardwareTray = (anchorStyle: React.CSSProperties) => (
    <>
      <div
        onPointerDown={() => setTrayOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 9990,
          background: 'rgba(0, 0, 0, 0.24)',
        }}
      />
      <div
        data-mobile-tray="true"
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          zIndex: 9996,
          width: 'min(344px, calc(100vw - 20px))',
          padding: '12px',
          borderRadius: '24px',
          background: 'rgba(20, 22, 32, 0.92)',
          backdropFilter: 'blur(28px) saturate(1.45)',
          WebkitBackdropFilter: 'blur(28px) saturate(1.45)',
          boxShadow: '0 16px 44px rgba(0, 0, 0, 0.62), inset 0 0.8px 1px rgba(255, 255, 255, 0.20)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          touchAction: 'none',
          animation: 'mobileTrayPop 210ms var(--coui-spring-soft) both',
          ...anchorStyle,
        }}
      >
        {/* Row 1: Navigation (shown when opened from Assistive Ball) */}
        {mode === 'ball' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '7px' }}>
            <button type="button" className="oplus-pressable" onClick={handleBack} style={trayTileStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span>Назад</span>
            </button>
            <button type="button" className="oplus-pressable" onClick={handleHome} style={trayTileStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <circle cx="12" cy="12" r="7.5" />
              </svg>
              <span>Домой</span>
            </button>
            <button type="button" className="oplus-pressable" onClick={handleRecents} style={trayTileStyle}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                <rect x="4.5" y="4.5" width="15" height="15" rx="3.5" />
              </svg>
              <span>Недавние</span>
            </button>
            <button
              type="button"
              className="oplus-pressable"
              onClick={handlePower}
              style={{
                ...trayTileStyle,
                background: os.displayPower === 'aod' ? 'rgba(26, 140, 255, 0.28)' : trayTileStyle.background,
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                <path d="M12 3v8" />
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
              </svg>
              <span>Питание</span>
            </button>
          </div>
        )}

        {/* Row 2: Shades + Display Mode */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '7px' }}>
          <button
            type="button"
            className="oplus-pressable"
            onClick={handleToggleNotif}
            style={{
              ...trayTileStyle,
              background: os.notifOpen ? 'rgba(26, 140, 255, 0.30)' : trayTileStyle.background,
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            <span>Уведомл.</span>
          </button>

          <button
            type="button"
            className="oplus-pressable"
            onClick={handleToggleCC}
            style={{
              ...trayTileStyle,
              background: os.ccOpen ? 'rgba(26, 140, 255, 0.30)' : trayTileStyle.background,
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
              <circle cx="17" cy="12" r="2.2" />
            </svg>
            <span>Центр упр.</span>
          </button>

          <button
            type="button"
            className="oplus-pressable"
            onClick={toggleFullscreen}
            style={{
              ...trayTileStyle,
              background: isFullscreen ? 'rgba(26, 140, 255, 0.30)' : trayTileStyle.background,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              )}
            </svg>
            <span>{isFullscreen ? 'Окно' : 'Во весь'}</span>
          </button>

          <button
            type="button"
            className="oplus-pressable"
            onClick={mode === 'bar' ? switchToImmersive : switchToBar}
            style={trayTileStyle}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {mode === 'bar' ? (
                <>
                  <circle cx="12" cy="12" r="8" />
                  <circle cx="12" cy="12" r="3.2" fill="currentColor" />
                </>
              ) : (
                <>
                  <rect x="3" y="14" width="18" height="6" rx="2.5" />
                  <path d="M8 9l4-4 4 4" strokeLinecap="round" strokeLinejoin="round" />
                </>
              )}
            </svg>
            <span>{mode === 'bar' ? 'В мяч' : 'Панель'}</span>
          </button>
        </div>

        {/* Row 3: Physical Hardware Keys (Vol-, Vol+, Snap Key) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.35fr', gap: '7px' }}>
          <button
            type="button"
            aria-label="Уменьшить громкость"
            className="oplus-pressable"
            onClick={() => {
              haptic(7);
              os.stepVolume(-0.07);
            }}
            style={{ ...trayTileStyle, flexDirection: 'row', gap: '6px', height: '42px', fontSize: '12px' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
            <span>Громк. −</span>
          </button>

          <button
            type="button"
            aria-label="Увеличить громкость"
            className="oplus-pressable"
            onClick={() => {
              haptic(7);
              os.stepVolume(0.07);
            }}
            style={{ ...trayTileStyle, flexDirection: 'row', gap: '6px', height: '42px', fontSize: '12px' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Громк. +</span>
          </button>

          <button
            type="button"
            aria-label="Snap Key"
            className="oplus-pressable"
            onPointerDown={() => {
              haptic(10);
              onSnapDown();
            }}
            onPointerUp={onSnapUp}
            onPointerCancel={onSnapCancel}
            style={{
              ...trayTileStyle,
              flexDirection: 'row',
              gap: '6px',
              height: '42px',
              fontSize: '12px',
              fontWeight: 600,
              background: 'linear-gradient(135deg, rgba(117,184,255,0.26), rgba(249,158,176,0.26))',
              border: '1px solid rgba(255, 255, 255, 0.22)',
            }}
          >
            <span>Snap Key</span>
          </button>
        </div>
      </div>
    </>
  );

  // MODE 1: Dedicated Compact Non-Overlapping Bottom Navigation & Hardware Bar
  if (mode === 'bar') {
    const barBtnStyle: React.CSSProperties = {
      flex: 1,
      height: '46px',
      border: 'none',
      borderRadius: '14px',
      background: 'transparent',
      color: 'rgba(255, 255, 255, 0.92)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '2.5px',
      cursor: 'pointer',
      padding: 0,
      fontSize: '9.8px',
      fontWeight: 500,
      letterSpacing: '-0.1px',
      touchAction: 'manipulation',
    };

    return (
      <>
        {trayOpen &&
          renderHardwareTray({
            left: '50%',
            bottom: 'calc(64px + env(safe-area-inset-bottom, 0px))',
            transform: 'translateX(-50%)',
          })}

        <nav
          data-mobile-nav-bar="true"
          aria-label="Управление симулятором"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            width: '100%',
            flexShrink: 0,
            padding: '5px 8px calc(6px + env(safe-area-inset-bottom, 0px))',
            background: 'rgba(14, 16, 22, 0.94)',
            borderTop: '1px solid rgba(255, 255, 255, 0.09)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '2px',
            zIndex: 9992,
            touchAction: 'none',
          }}
        >
          {/* 1. Back */}
          <button type="button" aria-label="Назад" onClick={handleBack} className="oplus-pressable" style={barBtnStyle}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            <span>Назад</span>
          </button>

          {/* 2. Home */}
          <button type="button" aria-label="Домой" onClick={handleHome} className="oplus-pressable" style={barBtnStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <circle cx="12" cy="12" r="7.5" />
            </svg>
            <span>Домой</span>
          </button>

          {/* 3. Recents */}
          <button type="button" aria-label="Недавние" onClick={handleRecents} className="oplus-pressable" style={barBtnStyle}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <rect x="4.5" y="4.5" width="15" height="15" rx="3.5" />
            </svg>
            <span>Недавние</span>
          </button>

          {/* 4. Shades (Tap = Control Center, Hold = Notifications) */}
          <button
            type="button"
            aria-label="Шторка (тап — ЦУ, удержание — Уведомления)"
            className="oplus-pressable"
            onPointerDown={() => {
              shadeHeldRef.current = false;
              if (shadeHoldTimerRef.current) window.clearTimeout(shadeHoldTimerRef.current);
              shadeHoldTimerRef.current = window.setTimeout(() => {
                shadeHeldRef.current = true;
                handleToggleNotif();
              }, 340);
            }}
            onPointerUp={() => {
              if (shadeHoldTimerRef.current) {
                window.clearTimeout(shadeHoldTimerRef.current);
                shadeHoldTimerRef.current = null;
              }
              if (!shadeHeldRef.current) {
                handleToggleCC();
              }
              shadeHeldRef.current = false;
            }}
            onPointerCancel={() => {
              if (shadeHoldTimerRef.current) {
                window.clearTimeout(shadeHoldTimerRef.current);
                shadeHoldTimerRef.current = null;
              }
              shadeHeldRef.current = false;
            }}
            onPointerLeave={() => {
              if (shadeHoldTimerRef.current) {
                window.clearTimeout(shadeHoldTimerRef.current);
                shadeHoldTimerRef.current = null;
              }
            }}
            style={{
              ...barBtnStyle,
              color: os.ccOpen || os.notifOpen ? '#4da3ff' : barBtnStyle.color,
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M4 7h16M4 12h10M4 17h16" />
              <circle cx="17" cy="12" r="2.2" />
            </svg>
            <span>Шторка</span>
          </button>

          {/* 5. Power (AOD <-> Lock) */}
          <button
            type="button"
            aria-label="Питание"
            onClick={handlePower}
            className="oplus-pressable"
            style={{
              ...barBtnStyle,
              color: os.displayPower === 'aod' ? '#4da3ff' : barBtnStyle.color,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <path d="M12 3v8" />
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
            </svg>
            <span>Питание</span>
          </button>

          {/* 6. More Hardware Keys (Vol+/-, Snap, Notifs, Fullscreen, Assistive Ball) */}
          <button
            type="button"
            aria-label="Кнопки и полный экран"
            onClick={() => {
              haptic(8);
              setTrayOpen((v) => !v);
            }}
            className="oplus-pressable"
            style={{
              ...barBtnStyle,
              background: trayOpen ? 'rgba(255, 255, 255, 0.14)' : 'transparent',
            }}
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="6" cy="12" r="1.9" />
              <circle cx="12" cy="12" r="1.9" />
              <circle cx="18" cy="12" r="1.9" />
            </svg>
            <span>Кнопки</span>
          </button>
        </nav>

        <style>{`
          @keyframes mobileTrayPop {
            from { opacity: 0; transform: translateX(-50%) translateY(14px) scale(0.95); }
            to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
          }
        `}</style>
      </>
    );
  }

  // MODE 2: Immersive Edge-to-Edge + Safe-Inset ColorOS Assistive Ball
  return (
    <>
      {trayOpen &&
        renderHardwareTray({
          left: '50%',
          bottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
          transform: 'translateX(-50%)',
        })}

      {!trayOpen && (
        <div
          data-mobile-assistive-ball="true"
          aria-label="Вспомогательный мяч"
          onPointerDown={(e) => {
            e.stopPropagation();
            bumpBallActivity();
            ballDragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              startTime: performance.now(),
              origX: ballPos.x,
              origY: ballPos.y,
              dragging: false,
            };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = ballDragRef.current;
            if (!d.active) return;
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            if (!d.dragging && Math.hypot(dx, dy) > 12) {
              d.dragging = true;
            }
            if (d.dragging) {
              const vw = window.innerWidth;
              const vh = window.innerHeight;
              setBallPos({
                x: clamp(d.origX + dx, 16, Math.max(16, vw - 62)),
                y: clamp(d.origY + dy, 64, Math.max(64, vh - 96)),
              });
            }
          }}
          onPointerUp={(e) => {
            const d = ballDragRef.current;
            if (!d.active) return;
            d.active = false;
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            const dt = performance.now() - d.startTime;

            if (d.dragging && dt < 220 && Math.hypot(dx, dy) > 26 && Math.hypot(dx, dy) < 130) {
              // Quick flick on Assistive Ball -> snap back to origin and trigger ColorOS gesture!
              setBallPos({ x: d.origX, y: d.origY });
              if (Math.abs(dx) > Math.abs(dy)) {
                handleBack();
              } else if (dy < 0) {
                handleRecents();
              } else {
                handleToggleCC();
              }
              return;
            }

            if (!d.dragging) {
              const now = performance.now();
              if (now - lastBallTapRef.current < 260) {
                lastBallTapRef.current = 0;
                if (ballTapTimerRef.current) {
                  window.clearTimeout(ballTapTimerRef.current);
                  ballTapTimerRef.current = null;
                }
                handleHome();
              } else {
                lastBallTapRef.current = now;
                ballTapTimerRef.current = window.setTimeout(() => {
                  haptic(8);
                  setTrayOpen(true);
                  ballTapTimerRef.current = null;
                }, 220);
              }
            }
          }}
          onPointerCancel={() => {
            ballDragRef.current.active = false;
          }}
          style={{
            position: 'fixed',
            left: `${ballPos.x}px`,
            top: `${ballPos.y}px`,
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: 'rgba(26, 28, 38, 0.62)',
            backdropFilter: 'blur(20px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(20px) saturate(1.4)',
            border: '1.2px solid rgba(255, 255, 255, 0.28)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9995,
            opacity: ballIdle ? 0.42 : 0.96,
            transition: ballDragRef.current.dragging ? 'none' : 'opacity 320ms ease',
            touchAction: 'none',
            cursor: 'grab',
          }}
        >
          <div
            style={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.86)',
              boxShadow: '0 1px 6px rgba(0, 0, 0, 0.35)',
            }}
          />
        </div>
      )}

      <style>{`
        @keyframes mobileTrayPop {
          from { opacity: 0; transform: translateX(-50%) translateY(14px) scale(0.95); }
          to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); }
        }
      `}</style>
    </>
  );
};
