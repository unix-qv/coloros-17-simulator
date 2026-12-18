import React, { useEffect, useState } from 'react';
import { useOS } from '../context/OSContext';

interface MobileControlsOverlayProps {
  onSnapDown: () => void;
  onSnapUp: () => void;
  onSnapCancel: () => void;
  onOpenAnimStudio: () => void;
  animStudioOpen: boolean;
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

// Discreet hardware-button helper for real phones (NO bottom bar, 100% edge-to-edge screen).
// Sits as a tiny subtle translucent pill near the upper-right edge so you can trigger physical
// side buttons (Power AOD/Lock, Vol+, Vol-, Snap Key, Fullscreen) when needed without clutter.
export const MobileControlsOverlay: React.FC<MobileControlsOverlayProps> = ({
  onSnapDown,
  onSnapUp,
  onSnapCancel,
  onOpenAnimStudio,
  animStudioOpen,
}) => {
  const os = useOS();
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    haptic(10);
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
      setOpen(false);
    } catch {
      os.showToast('Chrome: ⋮ → «Добавить на гл. экран»');
    }
  };

  const btnStyle: React.CSSProperties = {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    border: 'none',
    background: 'rgba(255, 255, 255, 0.12)',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    touchAction: 'manipulation',
  };

  return (
    <>
      {open && (
        <div
          onPointerDown={() => setOpen(false)}
          style={{ position: 'fixed', inset: 0, zIndex: 9990, background: 'transparent' }}
        />
      )}

      {!open && (
        <button
          type="button"
          aria-label="Кнопки корпуса"
          onClick={() => {
            haptic(7);
            setOpen(true);
          }}
          style={{
            position: 'fixed',
            right: '6px',
            top: '26%',
            width: '22px',
            height: '44px',
            borderRadius: '11px',
            border: 'none',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '2px',
            zIndex: 9995,
            cursor: 'pointer',
            touchAction: 'manipulation',
          }}
        >
          <span
            style={{
              width: '4px',
              height: '32px',
              borderRadius: '3px',
              background: 'rgba(255, 255, 255, 0.34)',
              boxShadow: '0 1px 6px rgba(0, 0, 0, 0.45)',
            }}
          />
        </button>
      )}

      {open && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            right: '10px',
            top: '26%',
            transform: 'translateY(-20%)',
            zIndex: 9996,
            padding: '7px 6px',
            borderRadius: '26px',
            background: 'rgba(20, 22, 32, 0.88)',
            backdropFilter: 'blur(24px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(24px) saturate(1.4)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.52), inset 0 0.7px 1px rgba(255, 255, 255, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '7px',
            touchAction: 'none',
          }}
        >
          <button
            type="button"
            aria-label="Полный экран"
            onClick={toggleFullscreen}
            className="oplus-pressable"
            style={{ ...btnStyle, background: isFullscreen ? 'rgba(26, 140, 255, 0.36)' : btnStyle.background }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              {isFullscreen ? (
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              ) : (
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              )}
            </svg>
          </button>

          <button
            type="button"
            aria-label="Питание"
            onClick={() => {
              haptic(10);
              os.togglePower();
              setOpen(false);
            }}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
              <path d="M12 3v8" />
              <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Громкость +"
            onClick={() => {
              haptic(7);
              os.stepVolume(0.07);
            }}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Громкость −"
            onClick={() => {
              haptic(7);
              os.stepVolume(-0.07);
            }}
            className="oplus-pressable"
            style={btnStyle}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
              <path d="M5 12h14" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Настройка анимаций"
            data-mobile-anim-studio-btn="true"
            onClick={() => {
              haptic(8);
              setOpen(false);
              onOpenAnimStudio();
            }}
            className="oplus-pressable"
            style={{
              ...btnStyle,
              background: animStudioOpen ? 'rgba(26, 140, 255, 0.36)' : 'rgba(26, 140, 255, 0.20)',
              border: '0.8px solid rgba(110, 192, 255, 0.38)',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6ec0ff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 18C6 18 6.5 5 10.5 5C13.8 5 14 14.5 17 14.5C19.2 14.5 19.8 10.5 22 10.5" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Snap Key"
            onPointerDown={() => {
              haptic(10);
              onSnapDown();
            }}
            onPointerUp={onSnapUp}
            onPointerCancel={onSnapCancel}
            className="oplus-pressable"
            style={{
              ...btnStyle,
              background: 'linear-gradient(135deg, rgba(117,184,255,0.28), rgba(249,158,176,0.28))',
              border: '0.8px solid rgba(255, 255, 255, 0.24)',
            }}
          >
            <span style={{ fontSize: '9.5px', fontWeight: 700, letterSpacing: '-0.3px' }}>SNAP</span>
          </button>
        </div>
      )}
    </>
  );
};
