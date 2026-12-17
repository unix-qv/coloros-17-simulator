import React, { useLayoutEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { SystemIcon } from './SystemVectors';
import { clamp, rubberBand } from '../engine/spring';

export type ExpandedCCPanel = 'wifi' | 'bluetooth' | 'brightness' | 'volume' | null;

// Authentic Wi-Fi signal icon with tiny bottom-right padlock badge (matches live_adb_cc_panel.png 1:1!)
const WifiLockIcon: React.FC<{ color: string; bars?: 2 | 3; size?: number }> = ({
  color,
  bars = 3,
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, display: 'block' }}>
    <path
      d="M2.2 8.9C7.6 4.1 16.4 4.1 21.8 8.9"
      stroke={color}
      strokeOpacity={bars >= 3 ? 1 : 0.34}
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M5.5 12.4C9.1 9.2 14.9 9.2 18.5 12.4"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <path
      d="M8.8 15.8C10.4 14.4 12.6 14.3 14.2 15.3"
      stroke={color}
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="11.6" cy="18.9" r="1.5" fill={color} />
    <rect x="16.2" y="15.8" width="5.4" height="4.4" rx="1.1" fill={color} />
    <path
      d="M17.4 15.8V14.5C17.4 13.7 18.1 13.0 18.9 13.0C19.7 13.0 20.4 13.7 20.4 14.5V15.8"
      stroke={color}
      strokeWidth="1.35"
      strokeLinecap="round"
    />
  </svg>
);

// Authentic ColorOS 17 pill toggle switch (exact 44x24px from live_adb_cc_panel.xml!)
const PanelSwitch: React.FC<{ checked: boolean; onToggle: () => void; label: string }> = ({
  checked,
  onToggle,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={(e) => {
      e.stopPropagation();
      onToggle();
    }}
    style={{
      width: '44px',
      height: '24px',
      borderRadius: '12px',
      border: 'none',
      padding: '2px',
      background: checked ? '#1a8cff' : 'rgba(255, 255, 255, 0.22)',
      display: 'flex',
      alignItems: 'center',
      cursor: 'pointer',
      position: 'relative',
      transition: 'background-color 220ms var(--coui-ease-move)',
      flexShrink: 0,
    }}
  >
    <div
      style={{
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: '#ffffff',
        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.25)',
        transform: `translate3d(${checked ? 20 : 0}px, 0, 0)`,
        transition: 'transform 260ms var(--coui-spring-bouncy)',
      }}
    />
  </button>
);

// Rubber-band stretch vertical slider used inside expanded Brightness / Volume morph
const ExpandedRubberSlider: React.FC<{
  value: number;
  onChange: (v: number) => void;
  icon: React.ReactNode;
  label: string;
  width?: number;
  height?: number;
  radius?: number;
  style?: React.CSSProperties;
}> = ({ value, onChange, icon, label, width = 122, height = 286, radius = 44, style }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const draggingRef = useRef(false);
  const [stretch, setStretch] = useState<{ overTop: number; overBot: number }>({ overTop: 0, overBot: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const updateFromClientY = (clientY: number) => {
    const rect = rectRef.current ?? trackRef.current?.getBoundingClientRect();
    if (!rect || rect.height < 1) return;
    const raw = (rect.bottom - clientY) / rect.height;
    onChange(clamp(raw, 0, 1));
    if (raw > 1) {
      const pxOver = (raw - 1) * rect.height;
      setStretch({ overTop: rubberBand(pxOver, 110, 0.26), overBot: 0 });
    } else if (raw < 0) {
      const pxOver = -raw * rect.height;
      setStretch({ overTop: 0, overBot: rubberBand(pxOver, 110, 0.26) });
    } else {
      setStretch({ overTop: 0, overBot: 0 });
    }
  };

  const scaleY = 1 + (stretch.overTop + stretch.overBot) / 230;
  const scaleX = 1 - (stretch.overTop + stretch.overBot) / 480;
  const shiftY = stretch.overTop > 0 ? -stretch.overTop * 0.22 : stretch.overBot * 0.22;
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
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        updateFromClientY(e.clientY);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        updateFromClientY(e.clientY);
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        draggingRef.current = false;
        setIsDragging(false);
        setStretch({ overTop: 0, overBot: 0 });
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
        setIsDragging(false);
        setStretch({ overTop: 0, overBot: 0 });
      }}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: `${radius}px`,
        position: 'relative',
        overflow: 'hidden',
        background: 'rgba(104, 108, 126, 0.42)',
        backdropFilter: 'blur(34px) saturate(1.45)',
        WebkitBackdropFilter: 'blur(34px) saturate(1.45)',
        boxShadow: 'inset 0 0.8px 1px rgba(255,255,255,0.2), 0 18px 48px rgba(0,0,0,0.34)',
        cursor: 'ns-resize',
        touchAction: 'none',
        transformOrigin: origin,
        transform: `translate3d(0, ${shiftY}px, 0) scale(${scaleX}, ${scaleY})`,
        transition: isDragging
          ? 'transform 40ms linear'
          : 'transform 420ms cubic-bezier(0.32, 1.38, 0.42, 1)',
        willChange: 'transform',
        ...style,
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
          borderRadius: `0 0 ${radius}px ${radius}px`,
          transition: isDragging ? 'none' : 'height 110ms var(--coui-ease-move)',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '22px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          pointerEvents: 'none',
        }}
      >
        {icon}
      </div>
    </div>
  );
};

interface WifiNetwork {
  ssid: string;
  is5g?: boolean;
  bars: 2 | 3;
}

const WIFI_NETWORKS: WifiNetwork[] = [
  { ssid: 'Home Wi-Fi', is5g: true, bars: 3 },
  { ssid: 'Nord_5G_Mesh', is5g: true, bars: 3 },
  { ssid: 'Guest_2.4G', is5g: false, bars: 2 },
];

const BT_DEVICES = [
  { id: 'buds', name: 'OnePlus Buds Pro 3', subtitle: 'Аудио · Заряд 85 %', icon: 'audioCast' },
  { id: 'watch', name: 'OnePlus Watch 3', subtitle: 'Подключено для вызовов', icon: 'clock' },
];

// Exact source pill rects from live_adb_cc.xml -> true physical geometry morph (opacity: 1 from frame 0, ZERO fade from darkness!)
const MORPH_RECTS = {
  wifi: {
    from: { left: 42.7, top: 156.0, width: 161.0, height: 72.3, radius: 36 },
    to: { left: 23.7, top: 257.7, width: 376.7, height: 392.7, radius: 36 },
  },
  bluetooth: {
    from: { left: 220.0, top: 156.0, width: 161.0, height: 72.3, radius: 36 },
    to: { left: 23.7, top: 257.7, width: 376.7, height: 368.0, radius: 36 },
  },
  brightness: {
    from: { left: 220.0, top: 244.7, width: 72.3, height: 161.0, radius: 36 },
    to: { left: 151.0, top: 274.0, width: 122.0, height: 286.0, radius: 44 },
  },
  volume: {
    from: { left: 308.7, top: 244.7, width: 72.3, height: 161.0, radius: 36 },
    to: { left: 78.0, top: 294.0, width: 78.0, height: 252.0, radius: 38 },
  },
} as const;

// True ColorOS 17 Shared-Element Container Transform:
// Starts 100% opaque at the EXACT pixel box & appearance of the tapped/held button, then physically inflates its
// real left/top/width/height into the floating glass card (never fades in from darkness, never squashes corner radius)!
export const ControlCenterExpandedOverlay: React.FC<{
  panel: ExpandedCCPanel;
  connectedWifi: string;
  onSelectWifi: (ssid: string) => void;
  onClose: () => void;
  onActivePanelChange: (active: ExpandedCCPanel) => void;
}> = ({ panel, connectedWifi, onSelectWifi, onClose, onActivePanelChange }) => {
  const os = useOS();
  const [renderedPanel, setRenderedPanel] = useState<ExpandedCCPanel>(panel);
  const [expanded, setExpanded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [connectedBt, setConnectedBt] = useState<string>('buds');

  useLayoutEffect(() => {
    if (panel) {
      setRenderedPanel(panel);
      onActivePanelChange(panel);
      setExpanded(false);
      // Paint exact source button rect first (frame 0 @ opacity:1), then physically grow into target card!
      let r1 = 0;
      let r2 = 0;
      r1 = requestAnimationFrame(() => {
        r2 = requestAnimationFrame(() => setExpanded(true));
      });
      return () => {
        cancelAnimationFrame(r1);
        cancelAnimationFrame(r2);
      };
    } else if (renderedPanel) {
      setExpanded(false);
      const id = window.setTimeout(() => {
        setRenderedPanel(null);
        onActivePanelChange(null);
      }, 330);
      return () => window.clearTimeout(id);
    }
  }, [panel]);

  if (!renderedPanel) return null;

  const rects = MORPH_RECTS[renderedPanel];
  const curRect = expanded ? rects.to : rects.from;
  const savedNet = WIFI_NETWORKS.find((n) => n.ssid === connectedWifi) ?? WIFI_NETWORKS[0];
  const otherNets = WIFI_NETWORKS.filter((n) => n.ssid !== savedNet.ssid);

  const openEase = 'cubic-bezier(0.22, 1.03, 0.36, 1)';
  const closeEase = 'cubic-bezier(0.32, 0.04, 0.18, 1)';
  const geomTransition = expanded
    ? `left 380ms ${openEase}, top 380ms ${openEase}, width 380ms ${openEase}, height 380ms ${openEase}, border-radius 380ms ${openEase}, background-color 320ms ease, box-shadow 320ms ease`
    : `left 310ms ${closeEase}, top 310ms ${closeEase}, width 310ms ${closeEase}, height 310ms ${closeEase}, border-radius 310ms ${closeEase}, background-color 260ms ease, box-shadow 260ms ease`;

  const handleRefresh = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (refreshing) return;
    setRefreshing(true);
    window.setTimeout(() => setRefreshing(false), 750);
  };

  return (
    <div
      onPointerDown={(e) => e.stopPropagation()}
      onClick={onClose}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 780,
        background: expanded ? 'rgba(4, 5, 10, 0.22)' : 'rgba(4, 5, 10, 0)',
        transition: expanded
          ? 'background 280ms var(--coui-ease-move)'
          : 'background 260ms ease',
      }}
    >
      {/* ===================== BRIGHTNESS DIRECT PILL MORPH ===================== */}
      {renderedPanel === 'brightness' && (
        <>
          {/* Title above expanded Brightness pill */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '204px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: expanded ? 1 : 0,
              transform: `translate3d(0, ${expanded ? 0 : 14}px, 0)`,
              transition: expanded ? 'opacity 220ms ease 100ms, transform 320ms var(--coui-spring-soft) 60ms' : 'opacity 140ms ease, transform 200ms ease',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.2px' }}>Яркость экрана</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.68)', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
              {Math.round(os.brightness * 100)} %{os.autoBrightness ? ' · Авто' : ''}
            </div>
          </div>

          {/* THE ACTUAL BRIGHTNESS PILL PHYSICALLY GROWING OUT OF (220, 244.7, 72.3x161) AT OPACITY 1! */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: `${curRect.left}px`,
              top: `${curRect.top}px`,
              width: `${curRect.width}px`,
              height: `${curRect.height}px`,
              borderRadius: `${curRect.radius}px`,
              transition: geomTransition,
              willChange: 'left, top, width, height',
            }}
          >
            <ExpandedRubberSlider
              label="Яркость экрана"
              width={curRect.width}
              height={curRect.height}
              radius={curRect.radius}
              value={os.brightness}
              onChange={(v) => os.setBrightness(v)}
              style={{ width: '100%', height: '100%', transition: expanded ? 'transform 420ms cubic-bezier(0.32, 1.38, 0.42, 1)' : 'none' }}
              icon={
                <SystemIcon
                  name={os.autoBrightness ? 'brightnessAuto' : 'brightness'}
                  size={expanded ? 34 : 28}
                  color={os.autoBrightness ? '#f2a900' : os.brightness > 0.2 ? '#484c60' : '#ffffff'}
                />
              }
            />
          </div>

          {/* 3 quick toggles below expanded Brightness pill */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '588px',
              display: 'flex',
              justifyContent: 'center',
              gap: '22px',
              opacity: expanded ? 1 : 0,
              transform: `translate3d(0, ${expanded ? 0 : -14}px, 0)`,
              transition: expanded ? 'opacity 220ms ease 110ms, transform 320ms var(--coui-spring-soft) 70ms' : 'opacity 140ms ease, transform 200ms ease',
            }}
          >
            {[
              { id: 'auto', label: 'Авто', active: os.autoBrightness, icon: 'brightnessAuto', activeColor: '#f2a900', onTap: () => os.toggleAutoBrightness() },
              { id: 'dark', label: 'Тёмная', active: os.darkMode, icon: 'darkMode', activeColor: '#232530', onTap: () => os.toggleQS('darkMode') },
              { id: 'eye', label: 'Защита глаз', active: os.eyeComfort, icon: 'eyeComfort', activeColor: '#f5a623', onTap: () => os.toggleQS('eyeComfort') },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={b.onTap}
                className="oplus-pressable"
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px', background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: b.active ? '#f7f8fc' : 'rgba(110,114,134,0.42)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SystemIcon name={b.icon} size={26} color={b.active ? b.activeColor : '#ffffff'} />
                </div>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.88)' }}>{b.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* ===================== VOLUME DIRECT PILL MORPH ===================== */}
      {renderedPanel === 'volume' && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: '222px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: expanded ? 1 : 0,
              transform: `translate3d(0, ${expanded ? 0 : 14}px, 0)`,
              transition: expanded ? 'opacity 220ms ease 100ms, transform 320ms var(--coui-spring-soft) 60ms' : 'opacity 140ms ease, transform 200ms ease',
            }}
          >
            <div style={{ fontSize: '18px', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.2px' }}>Громкость</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.68)', marginTop: '3px', fontVariantNumeric: 'tabular-nums' }}>
              Медиа {Math.round(os.volume * 100)} %
            </div>
          </div>

          {/* Media slider physically morphs out of exact Volume pill (308.7, 244.7, 72.3x161 -> 78, 294, 78x252)! */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: `${curRect.left}px`,
              top: `${curRect.top}px`,
              width: `${curRect.width}px`,
              height: `${curRect.height}px`,
              borderRadius: `${curRect.radius}px`,
              transition: geomTransition,
              willChange: 'left, top, width, height',
            }}
          >
            <ExpandedRubberSlider
              label="Мультимедиа"
              width={curRect.width}
              height={curRect.height}
              radius={curRect.radius}
              value={os.volume}
              onChange={(v) => os.setVolume(v, false)}
              style={{ width: '100%', height: '100%' }}
              icon={<SystemIcon name={os.volume <= 0.01 ? 'volumeMute' : 'volume'} size={28} color={os.volume > 0.16 ? '#55596a' : 'rgba(230,234,248,0.72)'} />}
            />
            <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.84)', opacity: expanded ? 1 : 0, transition: 'opacity 180ms ease 120ms' }}>
              Медиа
            </div>
          </div>

          {/* Ring & Alarm sliders fan out smoothly beside it */}
          {[
            { left: 173, label: 'Звонок', value: os.ringVolume, onChange: os.setRingVolume, icon: 'ring' },
            { left: 268, label: 'Будильник', value: os.alarmVolume, onChange: os.setAlarmVolume, icon: 'clock' },
          ].map((sl, i) => (
            <div
              key={sl.label}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                left: `${expanded ? sl.left : 308.7}px`,
                top: `${expanded ? 294 : 244.7}px`,
                width: `${expanded ? 78 : 72.3}px`,
                height: `${expanded ? 252 : 161}px`,
                opacity: expanded ? 1 : 0,
                transition: expanded
                  ? `left 380ms ${openEase} ${40 + i * 35}ms, top 380ms ${openEase} ${40 + i * 35}ms, width 380ms ${openEase}, height 380ms ${openEase}, opacity 200ms ease ${70 + i * 30}ms`
                  : `left 280ms ${closeEase}, top 280ms ${closeEase}, width 280ms ${closeEase}, height 280ms ${closeEase}, opacity 140ms ease`,
              }}
            >
              <ExpandedRubberSlider
                label={sl.label}
                width={78}
                height={252}
                radius={38}
                value={sl.value}
                onChange={sl.onChange}
                style={{ width: '100%', height: '100%' }}
                icon={<SystemIcon name={sl.icon} size={26} color={sl.value > 0.16 ? '#55596a' : 'rgba(230,234,248,0.72)'} />}
              />
              <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px', color: 'rgba(255,255,255,0.84)' }}>
                {sl.label}
              </div>
            </div>
          ))}
        </>
      )}

      {/* ===================== WI-FI / BLUETOOTH TRUE BUTTON-TO-PANEL MORPH ===================== */}
      {(renderedPanel === 'wifi' || renderedPanel === 'bluetooth') && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            left: `${curRect.left}px`,
            top: `${curRect.top}px`,
            width: `${curRect.width}px`,
            height: `${curRect.height}px`,
            borderRadius: `${curRect.radius}px`,
            background: expanded ? 'rgba(92, 92, 108, 0.48)' : 'rgba(110, 112, 126, 0.36)',
            backdropFilter: 'blur(42px) saturate(1.52)',
            WebkitBackdropFilter: 'blur(42px) saturate(1.52)',
            boxShadow: expanded
              ? 'inset 0 0.8px 1px rgba(255, 255, 255, 0.22), 0 26px 68px rgba(0, 0, 0, 0.48)'
              : 'inset 0 0.6px 0.8px rgba(255, 255, 255, 0.15), 0 2px 10px rgba(0, 0, 0, 0.14)',
            overflow: 'hidden',
            opacity: 1, // ALWAYS 100% opaque — physically morphs directly out of the button, NEVER out of darkness!
            transition: geomTransition,
            willChange: 'left, top, width, height',
          }}
        >
          {/* LAYER A: Exact compact source pill clone (visible at frame 0 & on close landing, dissolves cleanly in 110ms as pill inflates!) */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '161px',
              height: '72.3px',
              padding: '0 14px 0 11.7px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              pointerEvents: 'none',
              opacity: expanded ? 0 : 1,
              transition: expanded ? 'opacity 110ms ease' : 'opacity 160ms ease 140ms',
            }}
          >
            {renderedPanel === 'wifi' ? (
              <>
                <div
                  style={{
                    width: '41.7px',
                    height: '41.7px',
                    borderRadius: '50%',
                    background: os.wifi ? '#f7f8fc' : 'rgba(255,255,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <SystemIcon name="wifi" size={24} color={os.wifi ? '#0066ff' : '#ffffff'} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#ffffff', lineHeight: 1.18, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {os.wifi ? connectedWifi : 'Wi-Fi'}
                  </div>
                  {os.wifi && (
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.62)', marginTop: '1px' }}>Подключ...</div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div
                  style={{
                    width: '41.7px',
                    height: '41.7px',
                    borderRadius: '50%',
                    background: os.bluetooth ? '#f7f8fc' : 'rgba(255,255,255,0.16)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <SystemIcon name="bluetooth" size={24} color={os.bluetooth ? '#0066ff' : '#ffffff'} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: '14.5px', fontWeight: 500, color: '#ffffff' }}>Bluetooth</div>
                  {os.bluetooth && (
                    <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.62)', marginTop: '1px' }}>Вкл.</div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* LAYER B: Full expanded panel content (fixed 376.7px width so text never wraps/jumps during morph, smoothly revealed inside the growing pill!) */}
          <div
            style={{
              width: '376.7px',
              height: `${rects.to.height}px`,
              display: 'flex',
              flexDirection: 'column',
              opacity: expanded ? 1 : 0,
              pointerEvents: expanded ? 'auto' : 'none',
              transition: expanded ? 'opacity 210ms ease 90ms' : 'opacity 110ms ease',
            }}
          >
            {/* Header (exact height 76px from live_adb_cc_panel.xml!) */}
            <div
              style={{
                height: '76px',
                padding: '0 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexShrink: 0,
              }}
            >
              <span style={{ fontSize: '21.5px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.3px' }}>
                {renderedPanel === 'wifi' ? 'Wi-Fi' : 'Bluetooth'}
              </span>
              <PanelSwitch
                checked={renderedPanel === 'wifi' ? os.wifi : os.bluetooth}
                onToggle={() => os.toggleQS(renderedPanel === 'wifi' ? 'wifi' : 'bluetooth')}
                label={renderedPanel === 'wifi' ? 'Wi-Fi' : 'Bluetooth'}
              />
            </div>

            {renderedPanel === 'wifi' ? (
              <div style={{ flex: 1, padding: '4px 22px 14px', display: 'flex', flexDirection: 'column' }}>
                {os.wifi ? (
                  <>
                    <div style={{ fontSize: '13px', fontWeight: 400, color: 'rgba(255, 255, 255, 0.56)', marginBottom: '12px' }}>
                      Сохраненные сети
                    </div>

                    <div
                      className="oplus-pressable"
                      style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '6px 0 10px', cursor: 'pointer' }}
                    >
                      <WifiLockIcon color="#1a8cff" bars={savedNet.bars} size={23} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                          <span style={{ fontSize: '16px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.15px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {savedNet.ssid}
                          </span>
                          {savedNet.is5g && (
                            <span
                              style={{
                                fontSize: '10.5px',
                                fontWeight: 600,
                                color: 'rgba(255, 255, 255, 0.84)',
                                background: 'rgba(255, 255, 255, 0.17)',
                                padding: '2px 5.5px',
                                borderRadius: '5px',
                                lineHeight: 1.1,
                                flexShrink: 0,
                              }}
                            >
                              5GHz
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '13.5px', color: 'rgba(255, 255, 255, 0.62)', marginTop: '2px' }}>
                          Подключено
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '14px', marginBottom: '6px' }}>
                      <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.56)' }}>Другие сети</span>
                      <button
                        type="button"
                        onClick={handleRefresh}
                        className="oplus-pressable"
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'rgba(255, 255, 255, 0.92)',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          padding: '2px 0',
                          opacity: refreshing ? 0.5 : 1,
                          transition: 'opacity 180ms ease',
                        }}
                      >
                        {refreshing ? 'Поиск...' : 'Обновить'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', opacity: refreshing ? 0.55 : 1, transition: 'opacity 200ms ease' }}>
                      {otherNets.map((net, idx) => (
                        <div key={net.ssid}>
                          {idx > 0 && <div style={{ height: '0.6px', background: 'rgba(255, 255, 255, 0.13)', marginLeft: '39px' }} />}
                          <button
                            type="button"
                            onClick={() => {
                              onSelectWifi(net.ssid);
                              os.showToast(`Подключено к ${net.ssid}`);
                            }}
                            className="oplus-pressable"
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '16px',
                              padding: '13px 0',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <WifiLockIcon color={net.bars >= 3 ? '#ffffff' : 'rgba(255,255,255,0.72)'} bars={net.bars} size={23} />
                            <span style={{ fontSize: '16px', fontWeight: 400, color: '#ffffff', letterSpacing: '-0.15px' }}>
                              {net.ssid}
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'rgba(255,255,255,0.58)', fontSize: '14.5px', padding: '0 20px' }}>
                    Включите Wi-Fi для просмотра доступных сетей
                  </div>
                )}
              </div>
            ) : (
              <div style={{ flex: 1, padding: '4px 22px 14px', display: 'flex', flexDirection: 'column' }}>
                {os.bluetooth ? (
                  <>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <span style={{ fontSize: '13px', color: 'rgba(255, 255, 255, 0.56)' }}>Сопряженные устройства</span>
                      <button
                        type="button"
                        onClick={handleRefresh}
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.9)', fontSize: '13.5px', fontWeight: 500, cursor: 'pointer' }}
                      >
                        {refreshing ? 'Поиск...' : 'Обновить'}
                      </button>
                    </div>
                    {BT_DEVICES.map((dev, idx) => {
                      const active = connectedBt === dev.id;
                      return (
                        <div key={dev.id}>
                          {idx > 0 && <div style={{ height: '0.6px', background: 'rgba(255, 255, 255, 0.13)', marginLeft: '39px' }} />}
                          <button
                            type="button"
                            onClick={() => {
                              setConnectedBt(dev.id);
                              os.showToast(`Подключено: ${dev.name}`);
                            }}
                            className="oplus-pressable"
                            style={{
                              width: '100%',
                              background: 'none',
                              border: 'none',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '16px',
                              padding: '12px 0',
                              cursor: 'pointer',
                              textAlign: 'left',
                            }}
                          >
                            <SystemIcon name={dev.icon} size={22} color={active ? '#1a8cff' : 'rgba(255,255,255,0.78)'} />
                            <div>
                              <div style={{ fontSize: '15.5px', fontWeight: 500, color: '#ffffff' }}>{dev.name}</div>
                              <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.6)', marginTop: '2px' }}>
                                {active ? dev.subtitle : 'Сохранено'}
                              </div>
                            </div>
                          </button>
                        </div>
                      );
                    })}
                  </>
                ) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'rgba(255,255,255,0.58)', fontSize: '14.5px', padding: '0 20px' }}>
                    Включите Bluetooth для подключения устройств
                  </div>
                )}
              </div>
            )}

            {/* Footer (exact 65px + hairline divider + "Другие настройки" from live_adb_cc_panel.xml!) */}
            <div style={{ height: '0.6px', background: 'rgba(255, 255, 255, 0.14)', flexShrink: 0 }} />
            <button
              type="button"
              onClick={() => {
                onClose();
                os.setCcOpen(false);
                os.openApp('settings', undefined, renderedPanel === 'wifi' ? 'wifi' : 'bluetooth');
              }}
              className="oplus-pressable"
              style={{
                height: '65px',
                width: '100%',
                background: 'none',
                border: 'none',
                color: '#ffffff',
                fontSize: '16.5px',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              Другие настройки
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
