import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { clamp } from '../engine/spring';

interface MobileControlsOverlayProps {
  onSnapDown: () => void;
  onSnapUp: () => void;
  onSnapCancel: () => void;
}

// Sleek ColorOS Smart-Sidebar-style collapsible touch controls ONLY for real mobile phones!
// Gives 1-tap access to Fullscreen, Power (AOD/Lock), Vol+/Vol-, Snap Key, Home, Back, and Recents
// without fighting Android Chrome's native system gestures.
export const MobileControlsOverlay: React.FC<MobileControlsOverlayProps> = ({
  onSnapDown,
  onSnapUp,
  onSnapCancel,
}) => {
  const os = useOS();
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [handleTopPct, setHandleTopPct] = useState(40); // Vertically draggable 18%..76%

  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startPct: 40,
    moved: false,
    swipedLeft: false,
  });

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      os.showToast('Нажмите «Добавить на гл. экран» в Chrome для полного экрана');
    }
  };

  const handleBack = () => {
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
    if (os.isLocked) {
      os.unlockToHome(false);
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
    setOpen(false);
  };

  const handleRecents = () => {
    if (os.isLocked) return;
    if (os.ccOpen) os.setCcOpen(false);
    if (os.notifOpen) os.setNotifOpen(false);
    if (os.activeAppId) os.closeApp(true);
    else os.setScreenMode(os.screenMode === 'recents' ? 'home' : 'recents');
    setOpen(false);
  };

  const btnStyle: React.CSSProperties = {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.10)',
    color: '#ffffff',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    padding: 0,
  };

  return (
    <>
      {/* Tap-outside dimmer catcher when dock is open */}
      {open && (
        <div
          onPointerDown={() => setOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9990,
            background: 'transparent',
          }}
        />
      )}

      {/* Subtle ColorOS Smart-Sidebar Edge Handle (tap or swipe left to open; drag up/down to reposition!) */}
      {!open && (
        <div
          aria-label="Панель управления телефоном"
          onPointerDown={(e) => {
            e.stopPropagation();
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              startPct: handleTopPct,
              moved: false,
              swipedLeft: false,
            };
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = dragRef.current;
            if (!d.active) return;
            const dx = e.clientX - d.startX;
            const dy = e.clientY - d.startY;
            if (dx < -18 && Math.abs(dx) > Math.abs(dy)) {
              d.swipedLeft = true;
              d.active = false;
              setOpen(true);
              return;
            }
            if (Math.abs(dy) > 10) {
              d.moved = true;
              const vh = Math.max(300, window.innerHeight);
              setHandleTopPct(clamp(d.startPct + (dy / vh) * 100, 16, 76));
            }
          }}
          onPointerUp={() => {
            const d = dragRef.current;
            if (!d.active) return;
            d.active = false;
            if (!d.moved && !d.swipedLeft) {
              setOpen(true);
            }
          }}
          style={{
            position: 'fixed',
            right: 0,
            top: `${handleTopPct}%`,
            transform: 'translateY(-50%)',
            width: '28px',
            height: '82px',
            zIndex: 9995,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '3px',
            touchAction: 'none',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              width: '5px',
              height: '58px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.48)',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.55), 0 0 0 0.6px rgba(0, 0, 0, 0.25)',
            }}
          />
        </div>
      )}

      {/* Expanded ColorOS Floating Hardware & Navigation Pill */}
      {open && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            right: '10px',
            top: `${clamp(handleTopPct, 24, 64)}%`,
            transform: 'translateY(-50%)',
            zIndex: 9996,
            padding: '8px 6px',
            borderRadius: '28px',
            background: 'rgba(22, 24, 34, 0.86)',
            backdropFilter: 'blur(26px) saturate(1.45)',
            WebkitBackdropFilter: 'blur(26px) saturate(1.45)',
            boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55), inset 0 0.8px 1px rgba(255, 255, 255, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '7px',
            touchAction: 'none',
            animation: 'mobileDockIn 220ms var(--coui-spring-soft) both',
          }}
        >
          {/* Fullscreen Toggle */}
          <button
            type="button"
            aria-label="Полный экран"
            onClick={toggleFullscreen}
            className="oplus-pressable"
            style={{
              ...btnStyle,
              background: isFullscreen ? 'rgba(26, 140, 255, 0.34)' : 'rgba(255, 255, 255, 0.12)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              )}
            </svg>
          </button>

          {/* Power (AOD <-> Lock) */}
          <button
            type="button"
            aria-label="Питание"
            onClick={() => {
              os.togglePower();
              setOpen(false);
            }}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <path d="M12 3v8" />
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
            </svg>
          </button>

          {/* Volume + */}
          <button
            type="button"
            aria-label="Громкость +"
            onClick={() => os.stepVolume(0.07)}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>

          {/* Volume - */}
          <button
            type="button"
            aria-label="Громкость −"
            onClick={() => os.stepVolume(-0.07)}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>

          {/* Snap Key (Tap / Hold / Double-tap) */}
          <button
            type="button"
            aria-label="Snap Key"
            onPointerDown={onSnapDown}
            onPointerUp={onSnapUp}
            onPointerCancel={onSnapCancel}
            className="oplus-pressable"
            style={{
              ...btnStyle,
              background: 'linear-gradient(135deg, rgba(117,184,255,0.28), rgba(249,158,176,0.28))',
              border: '0.8px solid rgba(255,255,255,0.24)',
            }}
          >
            <span style={{ fontSize: '10.5px', fontWeight: 700, letterSpacing: '-0.3px' }}>SNAP</span>
          </button>

          <div style={{ width: '24px', height: '1px', background: 'rgba(255,255,255,0.14)', margin: '1px 0' }} />

          {/* Back */}
          <button
            type="button"
            aria-label="Назад"
            onClick={handleBack}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          {/* Home */}
          <button
            type="button"
            aria-label="Домой"
            onClick={handleHome}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
              <circle cx="12" cy="12" r="7.5" />
            </svg>
          </button>

          {/* Recents */}
          <button
            type="button"
            aria-label="Недавние"
            onClick={handleRecents}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <rect x="4.5" y="4.5" width="15" height="15" rx="3.5" />
            </svg>
          </button>
        </div>
      )}

      <style>{`
        @keyframes mobileDockIn {
          from { opacity: 0; transform: translateY(-50%) translateX(22px) scale(0.92); }
          to { opacity: 1; transform: translateY(-50%) translateX(0) scale(1); }
        }
      `}</style>
    </>
  );
};
