import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { SystemIcon } from './SystemVectors';
import { clamp } from '../engine/spring';

// Crisp ColorOS 17 Volume Channel Glyphs matching live_vol_1.png & live_vol_expanded.png!
const VolumeChannelGlyph: React.FC<{
  kind: 'media' | 'ring' | 'notif' | 'alarm';
  muted: boolean;
  size?: number;
  color: string;
}> = ({ kind, muted, size = 22, color }) => {
  if (kind === 'media') {
    return <SystemIcon name={muted ? 'volumeMute' : 'volume'} size={size} color={color} />;
  }
  if (kind === 'ring') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M11 4.5V15.1A3.4 3.4 0 1 0 13 18.2V8.6L19 7.2V13.1A3.4 3.4 0 1 0 21 16.2V3.8C21 3.1 20.4 2.6 19.7 2.8L11.8 4.6C11.3 4.7 11 5.1 11 5.6Z"
          fill={color}
          opacity={muted ? 0.58 : 1}
        />
        {muted && (
          <path d="M4.2 4.2L19.8 19.8" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        )}
      </svg>
    );
  }
  if (kind === 'notif') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5C8.5 3.5 6 6.2 6 9.7V14.2L4.2 16.7C3.8 17.2 4.2 18 4.9 18H19.1C19.8 18 20.2 17.2 19.8 16.7L18 14.2V9.7C18 6.2 15.5 3.5 12 3.5Z"
          fill={color}
          opacity={muted ? 0.58 : 1}
        />
        <path d="M9.6 19.4C10.1 20.7 11 21.4 12 21.4C13 21.4 13.9 20.7 14.4 19.4H9.6Z" fill={color} opacity={muted ? 0.58 : 1} />
        {muted && (
          <path d="M4.2 4.2L19.8 19.8" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        )}
      </svg>
    );
  }
  // Alarm clock glyph (exact live_vol_expanded.png!)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="13" r="7.4" fill={color} />
      <path d="M5.4 5.2L3.2 7.4M18.6 5.2L20.8 7.4" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path d="M12 9.2V13.2L14.8 14.8" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// Reusable Rubber-Band Vertical Volume Pill Slider (used in Fullscreen 4-Channel Mixer!)
const MixerSlider: React.FC<{
  kind: 'media' | 'ring' | 'notif' | 'alarm';
  label: string;
  value: number;
  onChange: (v: number) => void;
}> = ({ kind, label, value, onChange }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const [dragging, setDragging] = useState(false);
  const [stretch, setStretch] = useState({ sy: 1, sx: 1, origin: 'center bottom' as 'center bottom' | 'center top' });

  const applyAt = (clientY: number) => {
    const r = rectRef.current ?? trackRef.current?.getBoundingClientRect();
    if (!r || r.height < 1) return;
    const raw = (r.bottom - clientY) / r.height;
    onChange(clamp(raw, 0, 1));
    if (raw > 1) {
      const over = Math.min(1, (raw - 1) * 1.4);
      setStretch({ sy: 1 + over * 0.068, sx: 1 - over * 0.045, origin: 'center bottom' });
    } else if (raw < 0) {
      const over = Math.min(1, -raw * 1.4);
      setStretch({ sy: 1 + over * 0.068, sx: 1 - over * 0.045, origin: 'center top' });
    } else {
      setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
    }
  };

  const isMuted = value <= 0.008;
  const fillPct = isMuted ? 0 : Math.max(0.22, value) * 100;
  const iconOnWhite = value > 0.14;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '74px' }}>
      <div
        ref={trackRef}
        data-no-drag-scroll="true"
        onPointerDown={(e) => {
          e.stopPropagation();
          rectRef.current = e.currentTarget.getBoundingClientRect();
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          applyAt(e.clientY);
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          applyAt(e.clientY);
        }}
        onPointerUp={() => {
          setDragging(false);
          rectRef.current = null;
          setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
        }}
        onPointerCancel={() => {
          setDragging(false);
          rectRef.current = null;
          setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
        }}
        style={{
          width: '49px',
          height: '194px',
          borderRadius: '25px',
          background: 'rgba(146, 138, 134, 0.42)',
          boxShadow: 'inset 0 0.8px 1px rgba(255,255,255,0.16), 0 10px 26px rgba(0,0,0,0.18)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'ns-resize',
          touchAction: 'none',
          transformOrigin: stretch.origin,
          transform: `scaleX(${stretch.sx}) scaleY(${stretch.sy})`,
          transition: dragging ? 'transform 80ms ease-out' : 'transform 340ms var(--coui-spring-bouncy)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: `${fillPct}%`,
            background: '#ffffff',
            transition: dragging ? 'none' : 'height 110ms var(--coui-ease-move)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '14px',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
            pointerEvents: 'none',
          }}
        >
          <VolumeChannelGlyph
            kind={kind}
            muted={isMuted}
            size={22}
            color={iconOnWhite ? '#33343a' : 'rgba(255,255,255,0.72)'}
          />
        </div>
      </div>
      <span
        style={{
          fontSize: '12px',
          fontWeight: 400,
          color: 'rgba(255, 255, 255, 0.88)',
          textAlign: 'center',
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
        }}
      >
        {label}
      </span>
    </div>
  );
};

// 1:1 Authentic ColorOS 17.0 Adaptive Volume HUD (matches live_vol_1.png, live_vol_2.png, live_vol_tap_slim.png, live_vol_expanded.png!)
// - 1st hardware press -> 45x177px right-edge glass pill + separate 45x33px '...' button
// - 2nd+ consecutive hardware press -> shrinks smoothly rightward into a sleek 7x173px slim strip (hiding icon & '...')
// - Tap/touch the slim strip -> expands smoothly LEFTWARD back into the full 45x177px interactive pill + '...'
// - Tap '...' -> opens full-screen frosted blurred 4-channel ColorOS 17 Volume Mixer ("Громкость звуков системы")
export const VolumeHUD: React.FC = () => {
  const os = useOS();
  const trackRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const [dragging, setDragging] = useState(false);
  const [stretch, setStretch] = useState({ sy: 1, sx: 1, origin: 'center bottom' as 'center bottom' | 'center top' });

  // Close fullscreen overlay on Escape
  useEffect(() => {
    if (!os.volumeHudExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        os.dismissVolumeHud();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [os.volumeHudExpanded, os.dismissVolumeHud]);

  if (!os.volumeHudVisible) return null;

  const isSlim = os.volumeHudSlim && !os.volumeHudExpanded;

  const updateVolFromPointer = (clientY: number) => {
    const r = rectRef.current ?? trackRef.current?.getBoundingClientRect();
    if (!r || r.height < 1) return;
    const raw = (r.bottom - clientY) / r.height;
    os.setVolume(clamp(raw, 0, 1), true);
    if (raw > 1) {
      const over = Math.min(1, (raw - 1) * 1.45);
      setStretch({ sy: 1 + over * 0.068, sx: 1 - over * 0.045, origin: 'center bottom' });
    } else if (raw < 0) {
      const over = Math.min(1, -raw * 1.45);
      setStretch({ sy: 1 + over * 0.068, sx: 1 - over * 0.045, origin: 'center top' });
    } else {
      setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
    }
  };

  // ==================== STATE 3: FULLSCREEN BLURRED 4-CHANNEL COLOROS 17 MIXER (live_vol_expanded.png!) ====================
  if (os.volumeHudExpanded) {
    return (
      <div
        onClick={() => os.dismissVolumeHud()}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 870,
          background: 'rgba(26, 24, 24, 0.62)',
          backdropFilter: 'blur(42px) saturate(1.22)',
          WebkitBackdropFilter: 'blur(42px) saturate(1.22)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          animation: 'volMixerIn 280ms var(--coui-ease-move) both',
        }}
      >
        {/* Top Speaker Icon + Title ("Громкость звуков системы" — exact top=110px from live_vol_expanded.png!) */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            marginTop: '110px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
            animation: 'volMixerContentIn 320ms var(--coui-spring-soft) both',
          }}
        >
          <SystemIcon name={os.volume <= 0.01 ? 'volumeMute' : 'volume'} size={40} color="#ffffff" />
          <div style={{ fontSize: '18px', fontWeight: 400, color: 'rgba(255,255,255,0.92)', letterSpacing: '-0.2px' }}>
            Громкость звуков системы
          </div>
        </div>

        {/* 4 Centered Vertical Glass Pill Sliders (Мультимедиа | Звонок | Уведомления | Будильник!) */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            marginTop: '154px',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '12px',
            animation: 'volMixerContentIn 360ms var(--coui-spring-soft) 30ms both',
          }}
        >
          <MixerSlider
            kind="media"
            label="Мультимедиа"
            value={os.volume}
            onChange={(v) => os.setVolume(v, false)}
          />
          <MixerSlider
            kind="ring"
            label="Звонок"
            value={os.ringerMode === 'ring' ? os.ringVolume : 0}
            onChange={(v) => {
              if (v > 0.02 && os.ringerMode !== 'ring') os.setRingerMode('ring');
              os.setRingVolume(v);
            }}
          />
          <MixerSlider
            kind="notif"
            label="Уведомления"
            value={os.ringerMode === 'ring' ? os.notifVolume : 0}
            onChange={(v) => {
              if (v > 0.02 && os.ringerMode !== 'ring') os.setRingerMode('ring');
              os.setNotifVolume(v);
            }}
          />
          <MixerSlider
            kind="alarm"
            label="Будильник"
            value={os.alarmVolume}
            onChange={os.setAlarmVolume}
          />
        </div>

        {/* Bottom Circular Settings Button ("Настройки" — exact y=714px from live_vol_expanded.png!) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            os.dismissVolumeHud();
            os.openApp('settings', undefined, 'sound');
          }}
          className="oplus-pressable"
          style={{
            marginTop: '144px',
            background: 'none',
            border: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
            animation: 'volMixerContentIn 360ms var(--coui-spring-soft) 50ms both',
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'rgba(154, 148, 144, 0.36)',
              boxShadow: 'inset 0 0.8px 1px rgba(255,255,255,0.16)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <SystemIcon name="settingsGear" size={24} color="#ffffff" />
          </div>
          <span style={{ fontSize: '15.5px', fontWeight: 400, color: 'rgba(255,255,255,0.92)' }}>
            Настройки
          </span>
        </button>

        <style>{`
          @keyframes volMixerIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes volMixerContentIn {
            from { opacity: 0; transform: scale(0.92) translate3d(0, 10px, 0); }
            to { opacity: 1; transform: scale(1) translate3d(0, 0, 0); }
          }
        `}</style>
      </div>
    );
  }

  // ==================== STATES 1 & 2: RIGHT-EDGE ADAPTIVE THICK PILL (45px) <-> SLIM STRIP (7px) ====================
  const isMuted = os.volume <= 0.008;
  const fillPct = isSlim
    ? Math.max(0.05, os.volume) * 100
    : isMuted
    ? 0
    : Math.max(0.24, os.volume) * 100;

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        right: '17px',
        top: '180px',
        zIndex: 860,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: isSlim ? '0px' : '7px',
        transition: 'gap 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        animation: 'volHudIn 240ms cubic-bezier(0.22, 1, 0.36, 1) both',
      }}
    >
      {/* Generous invisible left touch hitbox when slim (7px) so tapping/dragging leftward is effortless! */}
      <div
        data-no-drag-scroll="true"
        onPointerDown={(e) => {
          e.stopPropagation();
          const wasSlim = os.volumeHudSlim;
          if (wasSlim) {
            // Tapping the slim 7px strip expands it smoothly LEFTWARD back into the full 45px pill + '...' button!
            os.setVolumeHudSlim(false);
          }
          if (trackRef.current) {
            rectRef.current = trackRef.current.getBoundingClientRect();
          }
          setDragging(true);
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          // Only jump volume immediately when already expanded; if tapping slim bar, let drag adjust once moved!
          if (!wasSlim) {
            updateVolFromPointer(e.clientY);
          }
        }}
        onPointerMove={(e) => {
          if (!dragging) return;
          updateVolFromPointer(e.clientY);
        }}
        onPointerUp={() => {
          setDragging(false);
          rectRef.current = null;
          setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
        }}
        onPointerCancel={() => {
          setDragging(false);
          rectRef.current = null;
          setStretch({ sy: 1, sx: 1, origin: 'center bottom' });
        }}
        style={{
          paddingLeft: isSlim ? '24px' : '0px',
          marginLeft: isSlim ? '-24px' : '0px',
          cursor: isSlim ? 'pointer' : 'ns-resize',
          touchAction: 'none',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        {/* Main Adaptive Pill Track (45x177px on 1st press -> smoothly shrinks RIGHTWARD to 7x173px on 2nd+ press!) */}
        <div
          ref={trackRef}
          style={{
            width: isSlim ? '7px' : '45px',
            height: isSlim ? '173px' : '177px',
            borderRadius: isSlim ? '4px' : '22.5px',
            position: 'relative',
            overflow: 'hidden',
            background: isSlim ? 'rgba(116, 112, 108, 0.52)' : 'rgba(108, 104, 100, 0.54)',
            backdropFilter: 'blur(28px) saturate(1.35)',
            WebkitBackdropFilter: 'blur(28px) saturate(1.35)',
            boxShadow: isSlim
              ? '0 4px 12px rgba(0,0,0,0.22)'
              : '0 10px 26px rgba(0,0,0,0.28), inset 0 0.8px 1px rgba(255,255,255,0.22)',
            transformOrigin: stretch.origin,
            transform: `scaleX(${stretch.sx}) scaleY(${stretch.sy})`,
            transition: dragging
              ? 'width 280ms cubic-bezier(0.22, 1, 0.36, 1), height 280ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 280ms cubic-bezier(0.22, 1, 0.36, 1), transform 80ms ease-out'
              : 'width 280ms cubic-bezier(0.22, 1, 0.36, 1), height 280ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 260ms ease, transform 340ms var(--coui-spring-bouncy)',
            willChange: 'width, height, border-radius, transform',
          }}
        >
          {/* Solid White Level Fill */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${fillPct}%`,
              background: '#ffffff',
              borderRadius: isSlim ? '4px' : '0 0 22.5px 22.5px',
              transition: dragging ? 'none' : 'height 110ms var(--coui-ease-move), border-radius 260ms ease',
            }}
          />

          {/* Speaker Icon inside Bottom of Pill (fades cleanly out in slim 7px mode!) */}
          <div
            style={{
              position: 'absolute',
              bottom: '12px',
              left: '50%',
              transform: `translateX(-50%) scale(${isSlim ? 0.32 : 1})`,
              opacity: isSlim ? 0 : 1,
              zIndex: 2,
              pointerEvents: 'none',
              transition: 'opacity 160ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <SystemIcon
              name={isMuted ? 'volumeMute' : 'volume'}
              size={21}
              color={os.volume > 0.14 ? '#2c2d32' : 'rgba(255,255,255,0.86)'}
            />
          </div>
        </div>
      </div>

      {/* Separate Frosted '...' Button Below (45x33px on 1st press / after tap-expand; collapses smoothly in slim 7px mode!) */}
      <button
        type="button"
        aria-label="Все ползунки громкости"
        onClick={() => os.setVolumeHudExpanded(true)}
        className="oplus-pressable"
        style={{
          width: isSlim ? '7px' : '45px',
          height: isSlim ? '0px' : '33px',
          borderRadius: '16.5px',
          border: 'none',
          background: 'rgba(108, 104, 100, 0.56)',
          backdropFilter: 'blur(24px) saturate(1.35)',
          WebkitBackdropFilter: 'blur(24px) saturate(1.35)',
          boxShadow: isSlim
            ? 'none'
            : '0 6px 18px rgba(0,0,0,0.26), inset 0 0.7px 0.8px rgba(255,255,255,0.18)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '3.5px',
          cursor: 'pointer',
          overflow: 'hidden',
          opacity: isSlim ? 0 : 1,
          transform: isSlim ? 'translate3d(0, -10px, 0) scale(0.45)' : 'translate3d(0, 0, 0) scale(1)',
          pointerEvents: isSlim ? 'none' : 'auto',
          transition:
            'width 260ms cubic-bezier(0.22, 1, 0.36, 1), height 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease, transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ffffff', flexShrink: 0 }} />
        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ffffff', flexShrink: 0 }} />
        <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#ffffff', flexShrink: 0 }} />
      </button>

      <style>{`
        @keyframes volHudIn {
          from { opacity: 0; transform: translate3d(18px, 0, 0) scale(0.94); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
      `}</style>
    </div>
  );
};
