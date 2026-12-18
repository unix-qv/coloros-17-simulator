import React, { useEffect, useRef } from 'react';
import {
  APPS,
  AppMeta,
  getIconAssetPath,
  ICON_GRADIENT_PALETTES,
  IconPackStyle,
} from '../data/osData';
import { useOS, SourceRect, IconToneMode } from '../context/OSContext';
import {
  iconSlotRegistry,
  IconSlotKind,
  measureRestingRect,
  measureVisualRect,
} from '../engine/iconSlotRegistry';
import { animConfig } from '../engine/animConfig';

export interface AppIconProps {
  appId: string;
  size?: number;
  showLabel?: boolean;
  mini?: boolean;
  editMode?: boolean;
  hideWhileOpen?: boolean;
  // Slot identity for transform-immune ColorOS 17 FloatingIconView open/return handoff
  slotKey?: string;
  slotKind?: IconSlotKind;
  pageIdx?: 0 | 1 | null;
  folderId?: string;
  // Optional overrides used inside the live Icon Customization Preview!
  overrideStyle?: IconPackStyle;
  overrideTone?: IconToneMode;
  overrideGradientPalette?: number;
  overrideRadiusPct?: number;
  overrideLabelScale?: number;
  onLaunch?: (appId: string, rect?: SourceRect) => void;
}

const WEEKDAYS_SHORT_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const WEEKDAYS_SHORT_RU = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];

// Live Animated ColorOS 17 Analog Clock Icon adapting to every official icon style!
const LiveClockFace: React.FC<{
  size: number;
  styleMode: IconPackStyle;
  isDark: boolean;
  palette: { fg: string; bg: string; darkBg: string; darkFg: string };
}> = ({ size, styleMode, isDark, palette }) => {
  const { now } = useOS();
  const secs = now.getSeconds();
  const mins = now.getMinutes() + secs / 60;
  const hrs = (now.getHours() % 12) + mins / 60;
  const hrDeg = hrs * 30;
  const minDeg = mins * 6;
  const secDeg = secs * 6;

  let dialBg = isDark ? '#1a1b20' : '#f7f8fc';
  let handColor = isDark ? '#f4f6fc' : '#16171d';
  let tickColor = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(22,23,29,0.42)';
  let secColor = '#ff3b30';

  if (styleMode === 'gradient') {
    dialBg = isDark ? palette.darkBg : palette.bg;
    handColor = isDark ? palette.darkFg : palette.fg;
    tickColor = handColor;
    secColor = handColor;
  } else if (styleMode === 'shadow') {
    dialBg = '#0f1014';
    handColor = '#ffffff';
    tickColor = 'rgba(255,255,255,0.48)';
    secColor = '#ff9500';
  } else if (styleMode === 'glow') {
    dialBg = 'linear-gradient(145deg, #2758ff 0%, #5c33ff 100%)';
    handColor = '#ffffff';
    tickColor = 'rgba(255,255,255,0.6)';
    secColor = '#ffd43b';
  } else if (styleMode === 'pebble') {
    dialBg = '#2b2d36';
    handColor = '#ffffff';
    tickColor = 'rgba(255,255,255,0.5)';
    secColor = '#ff6b3d';
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        background: dialBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ display: 'block' }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const isMajor = i % 3 === 0;
          const angle = (i * 30 * Math.PI) / 180;
          const r1 = isMajor ? 36 : 39;
          const r2 = 44;
          return (
            <line
              key={i}
              x1={50 + Math.sin(angle) * r1}
              y1={50 - Math.cos(angle) * r1}
              x2={50 + Math.sin(angle) * r2}
              y2={50 - Math.cos(angle) * r2}
              stroke={isMajor ? handColor : tickColor}
              strokeWidth={isMajor ? 2.4 : 1.5}
              strokeLinecap="round"
            />
          );
        })}
        <text x="50" y="23" textAnchor="middle" fill={handColor} fontSize="11.5" fontWeight="600" fontFamily="OplusSans, sans-serif">12</text>
        <text x="80" y="54" textAnchor="middle" fill={handColor} fontSize="11.5" fontWeight="600" fontFamily="OplusSans, sans-serif">3</text>
        <text x="50" y="86" textAnchor="middle" fill={handColor} fontSize="11.5" fontWeight="600" fontFamily="OplusSans, sans-serif">6</text>
        <text x="20" y="54" textAnchor="middle" fill={handColor} fontSize="11.5" fontWeight="600" fontFamily="OplusSans, sans-serif">9</text>

        <line x1="50" y1="50" x2="50" y2="29" stroke={handColor} strokeWidth="4" strokeLinecap="round" transform={`rotate(${hrDeg} 50 50)`} />
        <line x1="50" y1="50" x2="50" y2="20" stroke={handColor} strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${minDeg} 50 50)`} />
        <line x1="50" y1="57" x2="50" y2="17" stroke={secColor} strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${secDeg} 50 50)`} />
        <circle cx="50" cy="50" r="3.4" fill={secColor} />
      </svg>
    </div>
  );
};

// Live ColorOS 17 Calendar Icon matching exact extracted com.coloros.calendar look!
const LiveCalendarFace: React.FC<{
  size: number;
  styleMode: IconPackStyle;
  isDark: boolean;
  palette: { fg: string; bg: string; darkBg: string; darkFg: string };
}> = ({ size, styleMode, isDark, palette }) => {
  const { now } = useOS();
  const dayNum = now.getDate();
  const wk = WEEKDAYS_SHORT_RU[now.getDay()] ?? WEEKDAYS_SHORT_EN[now.getDay()];

  let bg = isDark ? '#1c1d22' : '#ffffff';
  let topColor = '#1a8cff';
  let numColor = isDark ? '#f4f6fc' : '#121318';

  if (styleMode === 'gradient') {
    bg = isDark ? palette.darkBg : palette.bg;
    topColor = isDark ? palette.darkFg : palette.fg;
    numColor = topColor;
  } else if (styleMode === 'shadow') {
    bg = '#0f1014';
    topColor = '#ff5252';
    numColor = '#ffffff';
  } else if (styleMode === 'glow') {
    bg = 'linear-gradient(155deg, #1b8cff 0%, #4b47ff 100%)';
    topColor = 'rgba(255,255,255,0.85)';
    numColor = '#ffffff';
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        background: bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: size * 0.02,
      }}
    >
      <span
        style={{
          fontSize: size * 0.21,
          fontWeight: 700,
          color: topColor,
          lineHeight: 1,
          letterSpacing: '0.5px',
        }}
      >
        {wk}
      </span>
      <span
        style={{
          fontSize: size * 0.46,
          fontWeight: 600,
          color: numColor,
          lineHeight: 1,
          letterSpacing: '-0.8px',
        }}
      >
        {dayNum}
      </span>
    </div>
  );
};

export function getAppIconTileVisuals(
  effStyle: IconPackStyle,
  effTone: IconToneMode,
  darkMode: boolean,
  effPaletteIdx: number
) {
  const effDark = effTone === 'dark' || (effTone === 'system' && darkMode);
  const palette = ICON_GRADIENT_PALETTES[effPaletteIdx] ?? ICON_GRADIENT_PALETTES[0];
  const isGradientMode = effStyle === 'gradient';
  const isTransparentPack = effStyle === 'material' || effStyle === 'pebble';

  const background = isGradientMode
    ? effDark
      ? palette.darkBg
      : palette.bg
    : isTransparentPack
    ? 'transparent'
    : effDark
    ? '#16171d'
    : '#22242c';

  const boxShadow = isTransparentPack
    ? '0 5px 12px rgba(0, 0, 0, 0.24)'
    : '0 6px 16px rgba(0, 0, 0, 0.28), inset 0 0.5px 0.6px rgba(255, 255, 255, 0.16)';

  return { effDark, palette, isGradientMode, isTransparentPack, background, boxShadow };
}

/**
 * Shared icon artwork used by BOTH AppIcon (grid/dock/folder) and AppWindow (FloatingIconView morph shell)
 * so frame 0 (lift-off) and final frame (touchdown) are 100% pixel-identical across every icon style & live face!
 */
export const AppIconArtwork: React.FC<{
  appId: string;
  size: number;
  effStyle: IconPackStyle;
  effTone: IconToneMode;
  darkMode: boolean;
  effPaletteIdx: number;
}> = ({ appId, size, effStyle, effTone, darkMode, effPaletteIdx }) => {
  const app: AppMeta = APPS[appId] ?? {
    id: appId,
    label: appId,
    accentColor: '#1a8cff',
    splashBg: '#000000',
  };
  const { effDark, palette, isGradientMode, isTransparentPack } = getAppIconTileVisuals(
    effStyle,
    effTone,
    darkMode,
    effPaletteIdx
  );
  const assetSrc = getIconAssetPath(app.id, effStyle, effTone, darkMode);

  if (app.specialType === 'live-clock') {
    return <LiveClockFace size={size} styleMode={effStyle} isDark={effDark} palette={palette} />;
  }
  if (app.specialType === 'live-calendar') {
    return <LiveCalendarFace size={size} styleMode={effStyle} isDark={effDark} palette={palette} />;
  }
  if (isGradientMode) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: effDark ? palette.darkFg : palette.fg,
          WebkitMaskImage: `url("${assetSrc}")`,
          maskImage: `url("${assetSrc}")`,
          // Exact Android 108dp/72dp adaptive mask scale (148%): full-bleed icons hit rounded edges cleanly with zero borders!
          WebkitMaskSize: '148% 148%',
          maskSize: '148% 148%',
          WebkitMaskPosition: 'center',
          maskPosition: 'center',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      />
    );
  }
  return (
    <img
      src={assetSrc}
      alt={app.label}
      draggable={false}
      style={{
        width: isTransparentPack ? '94%' : '103%',
        height: isTransparentPack ? '94%' : '103%',
        objectFit: isTransparentPack ? 'contain' : 'cover',
        display: 'block',
      }}
    />
  );
};

export const AppIcon: React.FC<AppIconProps> = ({
  appId,
  size,
  showLabel,
  mini = false,
  editMode = false,
  hideWhileOpen = false,
  slotKey,
  slotKind,
  pageIdx = null,
  folderId,
  overrideStyle,
  overrideTone,
  overrideGradientPalette,
  overrideRadiusPct,
  overrideLabelScale,
  onLaunch,
}) => {
  const os = useOS();
  // Unscaled resting slot box (immune to .oplus-pressable:active 0.915 scale & HomeScreen workspace scale!)
  const slotRef = useRef<HTMLDivElement>(null);
  const visualTileRef = useRef<HTMLDivElement>(null);

  const app: AppMeta = APPS[appId] ?? {
    id: appId,
    label: appId,
    accentColor: '#1a8cff',
    splashBg: '#000000',
  };

  const effStyle = overrideStyle ?? os.iconStyle;
  const effTone = overrideTone ?? os.iconTone;
  const effPaletteIdx = overrideGradientPalette ?? os.iconGradientPalette;
  const effRadiusPct = overrideRadiusPct ?? os.iconRadiusPct;
  const effLabelScale = overrideLabelScale ?? os.iconLabelScale;
  const effSize = size ?? os.iconSize;

  // Dynamic smooth corner radius controlled live by "Скругленный угол" slider (16% -> square, 30% -> G2 squircle, 50% -> circle!)
  const radius = mini
    ? Math.max(4, effSize * (effRadiusPct / 100))
    : effSize * (effRadiusPct / 100);
  const radiusRef = useRef(radius);
  radiusRef.current = radius;

  // Register this slot in the global transform-immune registry so AppWindow ALWAYS returns to exact live icon geometry!
  useEffect(() => {
    if (!slotKey || !slotKind) return;
    return iconSlotRegistry.register({
      slotKey,
      appId: app.id,
      kind: slotKind,
      pageIdx,
      folderId,
      getElement: () => slotRef.current,
      getRadius: () => radiusRef.current,
    });
  }, [slotKey, slotKind, app.id, pageIdx, folderId]);

  // Tactile ColorOS / OriginOS landing micro-settle pulse when returning app touches down in this exact slot!
  useEffect(() => {
    if (!slotKey) return;
    return animConfig.onIconLand((landedKey) => {
      if (landedKey !== slotKey || !visualTileRef.current) return;
      const cfg = animConfig.get();
      const amp = Math.min(0.11, 0.045 * Math.max(0.45, cfg.bounceScale));
      const dur = Math.round(Math.max(150, Math.min(340, 230 * cfg.speedScale)));
      visualTileRef.current.getAnimations().forEach((an) => an.cancel());
      visualTileRef.current.animate(
        [
          { transform: 'scale(1)' },
          { transform: `scale(${(1 - amp).toFixed(4)})`, offset: 0.28 },
          { transform: `scale(${(1 + amp * 0.42).toFixed(4)})`, offset: 0.66 },
          { transform: 'scale(1)' },
        ],
        { duration: dur, easing: 'cubic-bezier(0.25, 1, 0.5, 1)' }
      );
    });
  }, [slotKey]);

  const shouldRenderLabel = !mini && (showLabel ?? effLabelScale > 0);
  const labelFontSize =
    effLabelScale === 1 ? 10.2 : effLabelScale === 2 ? 11.4 : effLabelScale === 3 ? 12.6 : 13.8;

  // CRITICAL: Hide the resting icon for the ENTIRE app lifecycle (opening + open + dragging + closing)
  // until AppWindow lands pixel-aligned in this exact slot and unmounts via finishCloseApp()!
  const isHiddenByMorph =
    hideWhileOpen &&
    Boolean(os.activeAppId) &&
    (slotKey
      ? os.activeLaunchSlotKey === slotKey
      : !os.activeLaunchSlotKey && os.activeLaunchIconId === app.id);

  const { background, boxShadow } = getAppIconTileVisuals(
    effStyle,
    effTone,
    os.darkMode,
    effPaletteIdx
  );

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editMode) return;
    let srcRect: SourceRect | undefined;
    if (slotRef.current) {
      if (slotKey && slotKind) {
        srcRect =
          measureRestingRect(slotRef.current, radius, os.homePage, slotKind) ??
          measureVisualRect(slotRef.current, radius) ??
          undefined;
      } else {
        srcRect = measureVisualRect(slotRef.current, radius) ?? undefined;
      }
    }
    if (onLaunch) {
      onLaunch(app.id, srcRect);
    } else {
      os.openApp(app.id, srcRect, undefined, { iconId: app.id, slotKey });
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        cursor: editMode ? 'default' : 'pointer',
      }}
      onClick={handleClick}
    >
      {/* Non-scaled resting slot box: stays clickable (pointerEvents: auto) even mid-close for 0ms ReverseToOpen! */}
      <div
        ref={slotRef}
        data-icon-slot={slotKey ?? app.id}
        data-icon-hidden={isHiddenByMorph ? 'true' : 'false'}
        style={{
          width: `${effSize}px`,
          height: `${effSize}px`,
          position: 'relative',
          opacity: isHiddenByMorph ? 0 : 1,
          transition: 'none',
        }}
      >
        <div
          ref={visualTileRef}
          className="oplus-pressable"
          style={{
            width: '100%',
            height: '100%',
            borderRadius: `${radius}px`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
            background,
            boxShadow,
            transition: 'border-radius 180ms var(--coui-ease-move), transform 260ms var(--coui-ease-move)',
          }}
        >
          <AppIconArtwork
            appId={app.id}
            size={effSize}
            effStyle={effStyle}
            effTone={effTone}
            darkMode={os.darkMode}
            effPaletteIdx={effPaletteIdx}
          />
        </div>
      </div>

      {/* Edit mode checkmark badge */}
      {editMode && !mini && (
        <div
          style={{
            position: 'absolute',
            top: '-5px',
            right: '-5px',
            width: '20px',
            height: '20px',
            borderRadius: '50%',
            background: 'rgba(235, 238, 246, 0.90)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.32)',
            zIndex: 10,
          }}
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#181920" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5L10 17.5L19 7" />
          </svg>
        </div>
      )}

      {shouldRenderLabel && (
        <span
          style={{
            marginTop: '5px',
            fontSize: `${labelFontSize}px`,
            fontWeight: 500,
            color: 'rgba(255, 255, 255, 0.94)',
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.65)',
            maxWidth: `${Math.max(effSize + 20, 82)}px`,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            lineHeight: 1.15,
            letterSpacing: '-0.1px',
            opacity: isHiddenByMorph ? 0 : 1,
            transition: isHiddenByMorph
              ? 'opacity 90ms ease-out, font-size 180ms ease'
              : 'opacity 160ms ease-out, font-size 180ms ease',
          }}
        >
          {app.label}
        </span>
      )}
    </div>
  );
};
