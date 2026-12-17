import React from 'react';
import { AodStyleId, EdgeLightId, useOS } from '../context/OSContext';
import { MUSIC_TRACKS, WallpaperDef } from '../data/osData';
import { SystemIcon } from './SystemVectors';

export interface AodStyleMeta {
  id: AodStyleId;
  title: string;
  shortTitle: string;
  subtitle: string;
  group: 'special' | 'system';
}

export const AOD_STYLES: AodStyleMeta[] = [
  // Специальные (circular cards in 06_aod_settings.png!)
  { id: 'flux', title: 'Flux-часы', shortTitle: 'Flux', subtitle: 'Тёмные обои и часы на OLED', group: 'special' },
  { id: 'kaleidoscope', title: 'Калейдоскоп', shortTitle: 'Калейдоскоп', subtitle: 'Геометрический узор OLED', group: 'special' },
  { id: 'insight', title: 'Инсайт', shortTitle: 'Инсайт', subtitle: 'Шкала разблокировок за день', group: 'special' },
  { id: 'signature', title: 'Текст', shortTitle: 'Текст', subtitle: 'Ваша подпись и стиль', group: 'special' },

  // Система (rounded-rect cards in 06_aod_settings.png!)
  { id: 'classic', title: 'Классические 19/30', shortTitle: '19/30', subtitle: 'Фирменный стек ColorOS', group: 'system' },
  { id: 'night_peaks', title: 'Ночные горы', shortTitle: 'Горы', subtitle: 'Звёздный горизонт OLED', group: 'system' },
  { id: 'bolt', title: 'Молния', shortTitle: 'Молния', subtitle: 'Неоновая графика OnePlus', group: 'system' },
  { id: 'analog_radial', title: 'Радиальные', shortTitle: 'Радиальные', subtitle: 'Аналоговый циферблат', group: 'system' },
  { id: 'analog_ring', title: 'Кольцо', shortTitle: 'Кольцо', subtitle: 'Цветные деления часов', group: 'system' },
  { id: 'minimal', title: 'Минимал', shortTitle: 'Минимал', subtitle: 'Тонкие цифровые часы', group: 'system' },
];

export const AOD_SIGNATURE_COLORS = [
  '#ffffff',
  '#7cc4ff',
  '#4ce6a0',
  '#ffd479',
  '#ff8fa3',
  '#c4a6ff',
];

// Authentic ColorOS 17 Turquoise/Emerald Kaleidoscope SVG (matching 06_aod_settings.png!)
export const KaleidoscopeSvg: React.FC<{ size?: number; animate?: boolean }> = ({ size = 128, animate = true }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 160 160"
    fill="none"
    style={{
      animation: animate ? 'aodKaleidoSpin 36s linear infinite' : undefined,
      filter: 'drop-shadow(0 0 12px rgba(56, 224, 178, 0.28))',
    }}
  >
    <defs>
      <linearGradient id="kaleidoG1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#63f5c8" />
        <stop offset="50%" stopColor="#26b8c4" />
        <stop offset="100%" stopColor="#3582e8" />
      </linearGradient>
      <linearGradient id="kaleidoG2" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#94ffdf" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#1c7ed6" stopOpacity="0.45" />
      </linearGradient>
    </defs>
    <g transform="translate(80, 80)">
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 30})`}>
          <ellipse
            cx="0"
            cy="-38"
            rx="16"
            ry="32"
            stroke="url(#kaleidoG1)"
            strokeWidth="1.75"
            fill="rgba(48, 220, 184, 0.06)"
          />
          <ellipse
            cx="0"
            cy="-24"
            rx="8.5"
            ry="18"
            stroke="url(#kaleidoG2)"
            strokeWidth="1.25"
            fill="none"
          />
          <circle cx="0" cy="-54" r="2.2" fill="#82ffd9" opacity="0.85" />
        </g>
      ))}
      <circle cx="0" cy="0" r="14" stroke="#63f5c8" strokeWidth="1.5" fill="rgba(26, 178, 168, 0.14)" />
      <circle cx="0" cy="0" r="5" fill="#94ffdf" opacity="0.9" />
    </g>
  </svg>
);

// Authentic OnePlus / ColorOS Insight Vertical Unlock Timeline Bar
export const InsightBar: React.FC<{
  now: Date;
  unlockCount: number;
  compact?: boolean;
}> = ({ now, unlockCount, compact = false }) => {
  const mins = now.getHours() * 60 + now.getMinutes();
  const pct = Math.max(8, Math.min(92, (mins / 1440) * 100));
  const barH = compact ? 54 : 186;
  const barW = compact ? 7 : 11;
  const gaps = [14, 26, 33, 45, 58, 66, 74].filter((g) => g < pct);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: compact ? '4px' : '12px' }}>
      <div
        style={{
          position: 'relative',
          width: `${barW}px`,
          height: `${barH}px`,
          borderRadius: `${barW / 2}px`,
          background: 'linear-gradient(180deg, #ff7b47 0%, #ffb74d 35%, #56ccf2 72%, #2f80ed 100%)',
          overflow: 'hidden',
          boxShadow: compact ? 'none' : '0 0 18px rgba(255, 152, 74, 0.25)',
        }}
      >
        {/* Future part of day dimmed dark */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${pct}%`,
            bottom: 0,
            background: 'rgba(8, 10, 16, 0.78)',
          }}
        />
        {/* Unlock history notches */}
        {gaps.map((g) => (
          <div
            key={g}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${g}%`,
              height: compact ? '2px' : '4px',
              background: '#000000',
            }}
          />
        ))}
        {/* Live current time needle */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: `${pct}%`,
            height: compact ? '2px' : '3px',
            background: '#ffffff',
            boxShadow: '0 0 6px #ffffff',
          }}
        />
      </div>
      {!compact && (
        <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.62)', fontWeight: 500, letterSpacing: '0.1px' }}>
          {unlockCount} разблокировок
        </div>
      )}
    </div>
  );
};

// Real ColorOS 17 Horizon Light Curved OLED Edge Glows (using real extracted SystemUI.apk textures!)
export const AodEdgeLighting: React.FC<{
  styleId: EdgeLightId;
  active: boolean;
  insetY?: number;
}> = ({ styleId, active, insetY = 0 }) => {
  if (!active || styleId === 'none') return null;

  if (styleId === 'purple') {
    return (
      <div
        style={{
          position: 'absolute',
          inset: `${insetY}px 0`,
          pointerEvents: 'none',
          zIndex: 6,
          animation: 'horizonEdgeGlow 3.4s ease-in-out infinite',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: '90px',
            bottom: '90px',
            width: '4px',
            background: 'linear-gradient(180deg, transparent 0%, #8f5cff 25%, #e56dff 50%, #5c8cff 75%, transparent 100%)',
            boxShadow: '0 0 22px 6px rgba(162, 92, 255, 0.68)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '90px',
            bottom: '90px',
            width: '4px',
            background: 'linear-gradient(180deg, transparent 0%, #8f5cff 25%, #e56dff 50%, #5c8cff 75%, transparent 100%)',
            boxShadow: '0 0 22px 6px rgba(162, 92, 255, 0.68)',
          }}
        />
      </div>
    );
  }

  const leftSrc = `assets/aod/edge_${styleId}_left.webp`;
  const rightSrc = `assets/aod/edge_${styleId}_right.webp`;

  return (
    <div
      style={{
        position: 'absolute',
        inset: `${insetY}px 0`,
        pointerEvents: 'none',
        zIndex: 6,
        animation: 'horizonEdgeGlow 3.4s ease-in-out infinite',
      }}
    >
      <img
        src={leftSrc}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          left: 0,
          top: '3%',
          height: '94%',
          width: '36px',
          objectFit: 'fill',
          mixBlendMode: 'screen',
          opacity: 0.94,
        }}
      />
      <img
        src={rightSrc}
        alt=""
        draggable={false}
        style={{
          position: 'absolute',
          right: 0,
          top: '3%',
          height: '94%',
          width: '36px',
          objectFit: 'fill',
          mixBlendMode: 'screen',
          opacity: 0.94,
        }}
      />
    </div>
  );
};

// Reusable Centerpiece Renderer for ALL 10 ColorOS 17 AOD Styles (Full AOD, Lock Editor Card 0, and Settings Previews!)
export const AodStyleArtwork: React.FC<{
  styleId: AodStyleId;
  timeStr: string;
  now: Date;
  redOneEnabled: boolean;
  signatureText: string;
  signatureColor: string;
  unlockCount: number;
  wallpaper?: WallpaperDef;
  scale?: number; // 1 = live AOD, ~0.72 = LockEditor card, ~0.42 = Settings thumbnail
  animate?: boolean;
}> = ({
  styleId,
  timeStr,
  now,
  redOneEnabled,
  signatureText,
  signatureColor,
  unlockCount,
  wallpaper,
  scale = 1,
  animate = true,
}) => {
  const [hh, mm] = timeStr.split(':');
  const h = now.getHours() % 12;
  const m = now.getMinutes();
  const s = now.getSeconds();
  const hourDeg = h * 30 + m * 0.5;
  const minDeg = m * 6 + s * 0.1;

  const renderHours = (fontSize: number, weight = 300) => (
    <span style={{ fontSize: `${fontSize}px`, fontWeight: weight, fontVariantNumeric: 'tabular-nums' }}>
      {redOneEnabled && hh[0] === '1' ? <span style={{ color: '#e03542' }}>1</span> : hh[0]}
      {redOneEnabled && hh[1] === '1' ? <span style={{ color: '#e03542' }}>1</span> : hh[1]}
    </span>
  );

  // 1. Flux-часы (darkened wallpaper behind tall Flux clock, ZERO depth cutout over clock on AOD!)
  if (styleId === 'flux') {
    const wpSrc = wallpaper?.src ?? 'assets/wallpapers/mountain.webp';
    return (
      <div
        style={{
          position: 'relative',
          width: `${Math.round(132 * scale)}px`,
          height: `${Math.round(180 * scale)}px`,
          borderRadius: `${Math.round(22 * scale)}px`,
          overflow: 'hidden',
          background: '#050608',
        }}
      >
        <img
          src={wpSrc}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.38,
            filter: 'brightness(0.45) saturate(0.76)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(ellipse 84% 70% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.82) 92%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: `${Math.round(22 * scale)}px`,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontFamily: `'OPPODigitTunable', sans-serif`,
            fontSize: `${Math.round(28 * scale)}px`,
            lineHeight: 2.5,
            fontVariationSettings: `'wght' 420, 'HGHT' 580`,
            color: 'rgba(255,255,255,0.88)',
            letterSpacing: '0.5px',
            whiteSpace: 'nowrap',
            zIndex: 2,
          }}
        >
          {redOneEnabled && hh[0] === '1' ? <span style={{ color: '#e03542' }}>1</span> : hh[0]}
          {redOneEnabled && hh[1] === '1' ? <span style={{ color: '#e03542' }}>1</span> : hh[1]}:{mm}
        </div>
      </div>
    );
  }

  // 2. Классические 19/30 (Exact OnePlus/ColorOS stacked thin digits!)
  if (styleId === 'classic') {
    const fs = Math.round(86 * scale);
    return (
      <div
        style={{
          fontFamily: `'OplusSans', sans-serif`,
          fontSize: `${fs}px`,
          fontWeight: 300,
          lineHeight: 0.93,
          letterSpacing: `${-1.5 * scale}px`,
          color: 'rgba(255,255,255,0.88)',
          textAlign: 'center',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <div>{renderHours(fs, 300)}</div>
        <div>{mm}</div>
      </div>
    );
  }

  // 3. Калейдоскоп (06_aod_settings.png turquoise geometric flower + crisp digital time!)
  if (styleId === 'kaleidoscope') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: `${Math.round(14 * scale)}px` }}>
        <KaleidoscopeSvg size={Math.round(138 * scale)} animate={animate} />
        {scale >= 0.55 && (
          <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${Math.round(42 * scale)}px`, fontWeight: 300, color: 'rgba(255,255,255,0.88)', letterSpacing: '1px', fontVariantNumeric: 'tabular-nums' }}>
            {renderHours(Math.round(42 * scale), 300)}:{mm}
          </div>
        )}
      </div>
    );
  }

  // 4. Инсайт (OnePlus Insight unlock timeline bar + clock)
  if (styleId === 'insight') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: `${Math.round(16 * scale)}px` }}>
        {scale >= 0.55 && (
          <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${Math.round(48 * scale)}px`, fontWeight: 300, color: 'rgba(255,255,255,0.88)', letterSpacing: '0.5px', fontVariantNumeric: 'tabular-nums' }}>
            {renderHours(Math.round(48 * scale), 300)}:{mm}
          </div>
        )}
        <InsightBar now={now} unlockCount={unlockCount} compact={scale < 0.55} />
      </div>
    );
  }

  // 5. Текст (ColorOS custom signature AOD)
  if (styleId === 'signature') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: `${Math.round(12 * scale)}px`, maxWidth: `${Math.round(310 * scale)}px` }}>
        <div
          style={{
            fontFamily: `'OplusSans', sans-serif`,
            fontSize: `${Math.round(32 * scale)}px`,
            fontWeight: 600,
            letterSpacing: '-0.3px',
            color: signatureColor,
            textAlign: 'center',
            lineHeight: 1.15,
            wordBreak: 'break-word',
            textShadow: `0 0 ${Math.round(18 * scale)}px ${signatureColor}44`,
          }}
        >
          {signatureText || 'Never Settle'}
        </div>
        {scale >= 0.5 && (
          <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${Math.round(52 * scale)}px`, fontWeight: 300, color: 'rgba(255,255,255,0.88)', letterSpacing: '1px', fontVariantNumeric: 'tabular-nums' }}>
            {renderHours(Math.round(52 * scale), 300)}:{mm}
          </div>
        )}
      </div>
    );
  }

  // 6. Ночные горы (Real SystemUI.apk art_night_peaks.png!)
  if (styleId === 'night_peaks') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: `${Math.round(8 * scale)}px` }}>
        <img
          src="assets/aod/art_night_peaks.png"
          alt=""
          draggable={false}
          style={{
            width: `${Math.round(230 * scale)}px`,
            height: `${Math.round(121 * scale)}px`,
            objectFit: 'contain',
            opacity: 0.92,
          }}
        />
        {scale >= 0.5 && (
          <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${Math.round(54 * scale)}px`, fontWeight: 300, color: 'rgba(255,255,255,0.88)', letterSpacing: '1px', fontVariantNumeric: 'tabular-nums' }}>
            {renderHours(Math.round(54 * scale), 300)}:{mm}
          </div>
        )}
      </div>
    );
  }

  // 7. Молния (Real SystemUI.apk art_bolt.webp!)
  if (styleId === 'bolt') {
    const fs = Math.round(54 * scale);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: `${Math.round(10 * scale)}px` }}>
        <img
          src="assets/aod/art_bolt.webp"
          alt=""
          draggable={false}
          style={{
            width: `${Math.round(190 * scale)}px`,
            height: `${Math.round(100 * scale)}px`,
            objectFit: 'contain',
          }}
        />
        {scale >= 0.5 && (
          <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${fs}px`, fontWeight: 300, lineHeight: 0.96, color: 'rgba(255,255,255,0.88)', textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>
            <div>{renderHours(fs, 300)}</div>
            <div>{mm}</div>
          </div>
        )}
      </div>
    );
  }

  // 8 & 9. Real SystemUI.apk Analog Watch Dials (`analog_radial` & `analog_ring` with real hands!)
  if (styleId === 'analog_radial' || styleId === 'analog_ring') {
    const isRadial = styleId === 'analog_radial';
    const sz = Math.round(196 * scale);
    const dialSrc = isRadial ? 'assets/aod/dial_radial.webp' : 'assets/aod/dial_color_ring.webp';
    const hourSrc = isRadial ? 'assets/aod/dial_radial_hour.png' : 'assets/aod/dial_color_hour.png';
    const minSrc = isRadial ? 'assets/aod/dial_radial_minute.png' : 'assets/aod/dial_color_minute.png';
    const ctrSrc = isRadial ? 'assets/aod/dial_radial_center.png' : 'assets/aod/dial_color_center.png';

    return (
      <div style={{ position: 'relative', width: `${sz}px`, height: `${sz}px` }}>
        <img src={dialSrc} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
        <img
          src={hourSrc}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: `rotate(${hourDeg}deg)`,
            transformOrigin: '50% 50%',
          }}
        />
        <img
          src={minSrc}
          alt=""
          draggable={false}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transform: `rotate(${minDeg}deg)`,
            transformOrigin: '50% 50%',
          }}
        />
        <img src={ctrSrc} alt="" draggable={false} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
    );
  }

  // 10. Минимал (Ultra-slim digital horizontal)
  const fs = Math.round(68 * scale);
  return (
    <div style={{ fontFamily: `'OplusSans', sans-serif`, fontSize: `${fs}px`, fontWeight: 200, letterSpacing: '1.5px', color: 'rgba(255,255,255,0.88)', fontVariantNumeric: 'tabular-nums' }}>
      {renderHours(fs, 200)}:{mm}
    </div>
  );
};

// Monochrome AOD Info Cluster: Date + Weather + App Notification Icons + Contextual Music Pill!
export const AodInfoCluster: React.FC<{ align?: 'center' | 'left' }> = ({ align = 'center' }) => {
  const os = useOS();
  const track = MUSIC_TRACKS[os.mediaTrackIndex] ?? MUSIC_TRACKS[0];

  const notifIcons = os.notifications.slice(0, 4);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'left' ? 'flex-start' : 'center',
        gap: '12px',
        pointerEvents: 'none',
      }}
    >
      {/* Date + Weather + Battery Inline Row */}
      {(os.aodShowDate || os.aodShowBattery) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '15px',
            fontWeight: 400,
            color: 'rgba(255, 255, 255, 0.72)',
            letterSpacing: '-0.1px',
          }}
        >
          {os.aodShowDate && (
            <>
              <span>{os.dateShortStr} {os.weekdayShortStr}</span>
              <span style={{ opacity: 0.4 }}>·</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <SystemIcon name="snowCloud" size={16} color="rgba(255,255,255,0.72)" />
                <span>-12°</span>
              </span>
            </>
          )}
          {os.aodShowDate && os.aodShowBattery && <span style={{ opacity: 0.4 }}>·</span>}
          {os.aodShowBattery && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: os.isCharging ? '#36d668' : 'rgba(255,255,255,0.72)' }}>
              {os.isCharging && (
                <svg width="11" height="11" viewBox="0 0 16 16" fill="#36d668">
                  <path d="M9.4 1.2L3.6 9.1H7.7L6.5 14.8L12.4 6.9H8.3L9.4 1.2Z" />
                </svg>
              )}
              <span style={{ fontVariantNumeric: 'tabular-nums', fontWeight: 500 }}>{os.batteryLevel} %</span>
            </span>
          )}
        </div>
      )}

      {/* Monochrome Notification App Icons Row */}
      {os.aodShowNotifications && notifIcons.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px', opacity: 0.78 }}>
          {notifIcons.map((n, idx) => (
            <div
              key={n.id}
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '7px',
                background: 'rgba(255,255,255,0.10)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {idx === 0 ? (
                <SystemIcon name="settingsGear" size={13} color="rgba(255,255,255,0.85)" />
              ) : idx === 1 ? (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="rgba(255,255,255,0.85)">
                  <path d="M4 5.5C4 4.1 5.1 3 6.5 3H17.5C18.9 3 20 4.1 20 5.5V14.5C20 15.9 18.9 17 17.5 17H9L4 21V5.5Z" />
                </svg>
              ) : idx === 2 ? (
                <SystemIcon name="snowCloud" size={13} color="rgba(255,255,255,0.85)" />
              ) : (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="2.1" strokeLinecap="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Contextual Live Info Pill (ColorOS 17 Live Alerts / Music on AOD!) */}
      {os.aodShowContextual && os.mediaPlaying && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            os.toggleMediaPlay();
          }}
          style={{
            pointerEvents: 'auto',
            cursor: 'pointer',
            marginTop: '4px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '9px',
            padding: '7px 14px 7px 10px',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '0.8px solid rgba(255, 255, 255, 0.14)',
            maxWidth: '286px',
          }}
        >
          <img
            src={track.cover}
            alt=""
            style={{ width: '22px', height: '22px', borderRadius: '6px', objectFit: 'cover', opacity: 0.85 }}
          />
          <span
            style={{
              fontSize: '12.5px',
              color: 'rgba(255,255,255,0.82)',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '175px',
            }}
          >
            {track.title} · {track.artist}
          </span>
          {/* Live subtle equalizer bars */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '12px' }}>
            {[0, 140, 280].map((d) => (
              <span
                key={d}
                style={{
                  width: '2.2px',
                  height: '11px',
                  borderRadius: '1px',
                  background: 'rgba(255,255,255,0.78)',
                  transformOrigin: 'bottom',
                  animation: `aodEqBar 900ms ease-in-out ${d}ms infinite`,
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
