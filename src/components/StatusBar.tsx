import { controlPull } from '../engine/controlPull';
import React from 'react';
import { useOS } from '../context/OSContext';

interface StatusBarProps {
  mode: 'lock' | 'home' | 'app' | 'cc-header' | 'notif-header';
  lightContent?: boolean;
}

// Exact ColorOS 17.0 Status Bar matching 01_lockscreen.png, 02_home_page1.png, 04_control_center.png
export const StatusBar: React.FC<StatusBarProps> = ({ mode, lightContent = true }) => {
  const {
    timeStr,
    wifi,
    airplane,
    dnd,
    batteryLevel,
    isCharging,
    powerSave,
    showBatteryPct,
    notifications,
    setCcOpen, setShadeDrag,
    setNotifOpen,
  } = useOS();

  const pullRight = React.useRef<{ y: number; scale: number; start: number; moved: boolean } | null>(null);
  const pullLeft = React.useRef<{ y: number; scale: number; start: number; moved: boolean } | null>(null);
  const fg = lightContent ? '#ffffff' : '#141418';
  const fgMuted = lightContent ? 'rgba(255,255,255,0.75)' : 'rgba(20,20,24,0.65)';
  const batteryFill = powerSave ? '#f5a623' : isCharging ? '#2cc75a' : fg;

  const renderRightCluster = () => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '5.5px',
        color: fg,
        flexShrink: 0,
      }}
    >
      {/* DND tiny moon if active */}
      {dnd && (
        <svg width="12" height="12" viewBox="0 0 24 24" fill={fg}>
          <path d="M12.5 3.2A8.8 8.8 0 1 0 20.8 15.2A7 7 0 0 1 12.5 3.2Z" />
        </svg>
      )}

      {/* VoLTE stacked badge (exact match to 01_lockscreen.png & 02_home_page1.png) */}
      {!airplane && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 0.92,
            fontSize: '7.5px',
            fontWeight: 700,
            letterSpacing: '-0.2px',
            marginRight: '1px',
            opacity: 0.95,
          }}
        >
          <span>Vo</span>
          <span>LTE</span>
        </div>
      )}

      {/* 4-bar cellular signal or Airplane */}
      {airplane ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill={fg}>
          <path d="M20.5 15.2V13.3L13.6 9.1V4.3C13.6 3.3 12.9 2.5 12 2.5C11.1 2.5 10.4 3.3 10.4 4.3V9.1L3.5 13.3V15.2L10.4 13.1V17.9L8.2 19.4V20.9L12 19.8L15.8 20.9V19.4L13.6 17.9V13.1L20.5 15.2Z" />
        </svg>
      ) : (
        <svg width="15.5" height="13" viewBox="0 0 18 14" fill={fg}>
          <rect x="1" y="9.2" width="2.4" height="4.2" rx="1.1" />
          <rect x="5.2" y="6.8" width="2.4" height="6.6" rx="1.1" />
          <rect x="9.4" y="4.2" width="2.4" height="9.2" rx="1.1" />
          <rect x="13.6" y="1.4" width="2.4" height="12" rx="1.1" />
        </svg>
      )}

      {/* Wi-Fi with tiny ColorOS traffic arrows */}
      {wifi && !airplane && (
        <svg width="18" height="14" viewBox="0 0 24 18" fill="none">
          <path d="M2.2 6.8C6.9 2.6 14.1 2.6 18.8 6.8" stroke={fg} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M5.4 10.2C8.3 7.6 12.7 7.6 15.6 10.2" stroke={fg} strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="10.5" cy="14" r="1.7" fill={fg} />
          {/* tiny up/down arrows on bottom-right like real ColorOS */}
          <path d="M18.8 11.2L20.3 9.4L21.8 11.2H18.8Z" fill={fg} fillOpacity="0.88" />
          <path d="M18.8 13.2L20.3 15L21.8 13.2H18.8Z" fill={fg} fillOpacity="0.48" />
        </svg>
      )}

      {/* ColorOS 17 vertical pill charging battery + percentage */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginLeft: '1px' }}>
        <svg width="11" height="16" viewBox="0 0 12 18" fill="none">
          {/* Top cap */}
          <rect x="3.8" y="0.5" width="4.4" height="1.5" rx="0.7" fill={fg} fillOpacity="0.82" />
          {/* Body */}
          <rect x="1.2" y="2.3" width="9.6" height="14.8" rx="2.4" fill={batteryFill} />
          {/* White lightning bolt */}
          {isCharging && (
            <path d="M6.8 5.1L3.7 10.2H6L5.2 14.3L8.5 9.1H6.2L6.8 5.1Z" fill="#ffffff" />
          )}
        </svg>
        {showBatteryPct && (
          <span className="status-battery-pct"
            style={{
              fontSize: '13.5px',
              fontWeight: 600,
              letterSpacing: '-0.2px',
              fontVariantNumeric: 'tabular-nums',
              color: fg,
            }}
          >
            {batteryLevel} %
          </span>
        )}
      </div>
    </div>
  );

  // Embedded header row inside Control Center or Notification Shade
  if (mode === 'cc-header' || mode === 'notif-header') {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          height: '24px',
          paddingRight: mode === 'notif-header' ? '2px' : undefined,
        }}
      >
        <span
          data-notif-carrier={mode === 'notif-header' ? 'true' : undefined}
          style={{ fontSize: '14.5px', fontWeight: 600, color: fg, letterSpacing: '-0.1px' }}
        >
          {airplane ? 'Авиарежим' : 'Mega5G'}
        </span>
        {renderRightCluster()}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '55px',
        paddingLeft: '24px',
        paddingRight: '26px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 800,
        pointerEvents: 'auto',
      }}
    >
      {/* Left pull-down hit zone -> Notification Center (live 1:1 drag + tap) */}
      <div
        data-statusbar-left="true"
        onPointerDown={e => {
          if (mode === 'lock' || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const scale = (e.currentTarget.closest('.phone-bezel-inner')?.getBoundingClientRect().width ?? 424) / 424;
          pullLeft.current = { y: e.clientY, scale, start: performance.now(), moved: false };
        }}
        onPointerMove={e => {
          const g = pullLeft.current;
          if (!g || !e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const dy = (e.clientY - g.y) / g.scale;
          if (dy < 6 && !g.moved) return;
          g.moved = true;
          setShadeDrag('notif', controlPull(dy));
        }}
        onPointerUp={e => {
          const g = pullLeft.current;
          if (!g || !e.isPrimary || !g.moved) return;
          const dy = (e.clientY - g.y) / g.scale;
          if (dy > 96 || dy / Math.max(16, performance.now() - g.start) > .42) setNotifOpen(true);
          else setShadeDrag('none', 0);
        }}
        onPointerCancel={() => {
          if (pullLeft.current?.moved) setShadeDrag('none', 0);
          pullLeft.current = null;
        }}
        onClick={() => { if (mode !== 'lock' && !pullLeft.current?.moved) setNotifOpen(true); pullLeft.current = null; }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '7px',
          height: '100%',
          minWidth: '170px',
          touchAction: 'none',
          cursor: mode !== 'lock' ? 'pointer' : 'default',
        }}
      >
        {mode === 'lock' ? (
          <span
            style={{
              fontSize: '14.2px',
              fontWeight: 600,
              color: fg,
              letterSpacing: '-0.1px',
            }}
          >
            {airplane ? 'Авиарежим' : 'Mega5G'}
          </span>
        ) : (
          <>
            <span
              style={{
                fontSize: '14.6px',
                fontWeight: 600,
                color: fg,
                letterSpacing: '-0.2px',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {timeStr}
            </span>
            {/* Tiny crisp notification icons matching 02_home_page1.png status bar */}
            {notifications.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: fgMuted }}>
                <svg width="12.5" height="12.5" viewBox="0 0 24 24" fill="none" stroke={fg} strokeWidth="2.1">
                  <circle cx="12" cy="12" r="3.2" />
                  <path d="M12 2.8v2.2M12 19v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.8 12H5M19 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" strokeLinecap="round" />
                </svg>
                {notifications.length > 1 && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill={fg}>
                    <path d="M4 5.5C4 4.1 5.1 3 6.5 3H17.5C18.9 3 20 4.1 20 5.5V14.5C20 15.9 18.9 17 17.5 17H9L4 21V5.5Z" />
                  </svg>
                )}
                {notifications.length > 2 && (
                  <span
                    style={{
                      width: '3.5px',
                      height: '3.5px',
                      borderRadius: '50%',
                      background: fg,
                      opacity: 0.85,
                    }}
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Right pull-down hit zone -> Control Center */}
      <div
        data-statusbar-right="true"
        onPointerDown={e => {
          if (mode === 'lock' || !e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const scale = (e.currentTarget.closest('.phone-bezel-inner')?.getBoundingClientRect().width ?? 424) / 424;
          pullRight.current = { y: e.clientY, scale, start: performance.now(), moved: false };
        }}
        onPointerMove={e => {
          const g = pullRight.current;
          if (!g || !e.isPrimary || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const dy = (e.clientY - g.y) / g.scale;
          if (dy < 6 && !g.moved) return;
          g.moved = true;
          setShadeDrag('cc', controlPull(dy));
        }}
        onPointerUp={e => {
          const g = pullRight.current;
          if (!g || !e.isPrimary || !g.moved) return;
          const dy = (e.clientY - g.y) / g.scale;
          if (dy > 96 || dy / Math.max(16, performance.now() - g.start) > .42) setCcOpen(true);
          else setShadeDrag('none', 0);
        }}
        onPointerCancel={() => {
          if (pullRight.current?.moved) setShadeDrag('none', 0);
          pullRight.current = null;
        }}
        onClick={() => { if (!pullRight.current?.moved) setCcOpen(true); pullRight.current = null; }}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          height: '100%',
          minWidth: '170px',
          touchAction: 'none',
          cursor: 'pointer',
        }}
      >
        {renderRightCluster()}
      </div>
    </div>
  );
};
