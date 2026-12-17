import React, { useEffect, useRef, useState } from 'react';
import {
  useOS,
  ClockFontId,
  LockClockLayout,
  LockClockWidget,
  LockShortcutId,
  AodStyleId,
} from '../context/OSContext';
import { WALLPAPERS, LOCK_CLOCK_SWATCHES } from '../data/osData';
import { SystemIcon } from './SystemVectors';
import { AppIcon } from './AppIcon';
import { AodEdgeLighting, AodStyleArtwork, AOD_STYLES } from './AodDisplay';
import { clamp } from '../engine/spring';

interface DraftConfig {
  wallpaperId: string;
  clockFont: ClockFontId;
  lockClockLayout: LockClockLayout;
  lockClockHeight: number;
  lockClockWeight: number;
  lockClockColor: string;
  lockClockWidget: LockClockWidget;
  redOneEnabled: boolean;
  depthEffectEnabled: boolean;
  lockLeftShortcut: LockShortcutId;
  lockRightShortcut: LockShortcutId;
  aodEnabled: boolean;
  aodStyle: AodStyleId;
  homeWallpaperBlur: boolean;
}

const SHORTCUT_OPTIONS: { id: LockShortcutId; label: string; icon: string }[] = [
  { id: 'google', label: 'Ассистент', icon: 'gemini' },
  { id: 'camera', label: 'Камера', icon: 'cameraSimple' },
  { id: 'flashlight', label: 'Фонарик', icon: 'flashlight' },
  { id: 'calculator', label: 'Калькулятор', icon: 'calculator' },
  { id: 'recorder', label: 'Диктофон', icon: 'mic' },
  { id: 'compass', label: 'Компас', icon: 'compass' },
  { id: 'none', label: 'Нет', icon: '' },
];

// Authentic ColorOS 17.0 Fullscreen Lock Screen / AOD / Home Carousel Editor
// Modeled 1:1 on real ADB captures: 01_lock_editor_main.png, 02_lock_editor_clock.png, 02b_lock_editor_aod.png!
export const LockScreenEditor: React.FC = () => {
  const os = useOS();
  const [entered, setEntered] = useState(false);
  const [activeCard, setActiveCard] = useState<0 | 1 | 2>(1); // 0=AOD, 1=Lock, 2=Home
  const [activeSheet, setActiveSheet] = useState<'none' | 'clock' | 'wallpaper' | 'effects' | 'aod' | 'shortcut_left' | 'shortcut_right'>('none');
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const [draft, setDraft] = useState<DraftConfig>({
    wallpaperId: os.wallpaperId,
    clockFont: os.clockFont,
    lockClockLayout: os.lockClockLayout,
    lockClockHeight: os.lockClockHeight,
    lockClockWeight: os.lockClockWeight,
    lockClockColor: os.lockClockColor,
    lockClockWidget: os.lockClockWidget,
    redOneEnabled: os.redOneEnabled,
    depthEffectEnabled: os.depthEffectEnabled,
    lockLeftShortcut: os.lockLeftShortcut,
    lockRightShortcut: os.lockRightShortcut,
    aodEnabled: os.aodEnabled,
    aodStyle: os.aodStyle,
    homeWallpaperBlur: os.homeWallpaperBlur,
  });

  const [dragX, setDragX] = useState(0);
  const [draggingCarousel, setDraggingCarousel] = useState(false);
  const carouselStartRef = useRef({ x: 0, y: 0, active: false });
  const resizeStartRef = useRef({ y: 0, startH: 1000, active: false });

  useEffect(() => {
    if (!os.lockEditorOpen) {
      setEntered(false);
      return;
    }
    setDraft({
      wallpaperId: os.wallpaperId,
      clockFont: os.clockFont,
      lockClockLayout: os.lockClockLayout,
      lockClockHeight: os.lockClockHeight,
      lockClockWeight: os.lockClockWeight,
      lockClockColor: os.lockClockColor,
      lockClockWidget: os.lockClockWidget,
      redOneEnabled: os.redOneEnabled,
      depthEffectEnabled: os.depthEffectEnabled,
      lockLeftShortcut: os.lockLeftShortcut,
      lockRightShortcut: os.lockRightShortcut,
      aodEnabled: os.aodEnabled,
      aodStyle: os.aodStyle,
      homeWallpaperBlur: os.homeWallpaperBlur,
    });
    setActiveCard(os.lockEditorInitialTab === 'aod' ? 0 : os.lockEditorInitialTab === 'home' ? 2 : 1);
    setActiveSheet('none');
    setConfirmDiscard(false);

    let r1 = 0;
    let r2 = 0;
    r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [os.lockEditorOpen]);

  if (!os.lockEditorOpen) return null;

  const isDirty =
    draft.wallpaperId !== os.wallpaperId ||
    draft.clockFont !== os.clockFont ||
    draft.lockClockLayout !== os.lockClockLayout ||
    draft.lockClockHeight !== os.lockClockHeight ||
    draft.lockClockWeight !== os.lockClockWeight ||
    draft.lockClockColor !== os.lockClockColor ||
    draft.lockClockWidget !== os.lockClockWidget ||
    draft.redOneEnabled !== os.redOneEnabled ||
    draft.depthEffectEnabled !== os.depthEffectEnabled ||
    draft.lockLeftShortcut !== os.lockLeftShortcut ||
    draft.lockRightShortcut !== os.lockRightShortcut ||
    draft.aodEnabled !== os.aodEnabled ||
    draft.aodStyle !== os.aodStyle ||
    draft.homeWallpaperBlur !== os.homeWallpaperBlur;

  const applyChanges = () => {
    os.setWallpaperId(draft.wallpaperId);
    os.setClockFont(draft.clockFont);
    os.setLockClockLayout(draft.lockClockLayout);
    os.setLockClockHeight(draft.lockClockHeight);
    os.setLockClockWeight(draft.lockClockWeight);
    os.setLockClockColor(draft.lockClockColor);
    os.setLockClockWidget(draft.lockClockWidget);
    os.setRedOneEnabled(draft.redOneEnabled);
    os.setDepthEffectEnabled(draft.depthEffectEnabled);
    os.setLockLeftShortcut(draft.lockLeftShortcut);
    os.setLockRightShortcut(draft.lockRightShortcut);
    os.setAodEnabled(draft.aodEnabled);
    os.setAodStyle(draft.aodStyle);
    os.setHomeWallpaperBlur(draft.homeWallpaperBlur);
    os.closeLockEditor();
    os.showToast('Оформление применено');
  };

  const handleCancel = () => {
    if (isDirty) {
      setConfirmDiscard(true);
    } else {
      os.closeLockEditor();
    }
  };

  const wp = WALLPAPERS.find((w) => w.id === draft.wallpaperId) ?? WALLPAPERS[0];
  const [hh, mm] = os.timeStr.split(':');
  const resolvedColor = draft.lockClockColor === 'auto' ? wp.clockTint : draft.lockClockColor;

  const cardTitles = ['Всегда включен...', 'Экран блокировки', 'Главный экран'];
  const cardW = 304;
  const cardGap = 18;
  const stride = cardW + cardGap;
  const baseLeft = (424 - cardW) / 2;

  const renderPreviewDigit = (ch: string, isHour: boolean, idx: number) => {
    const isRedOne = draft.redOneEnabled && isHour && ch === '1';
    return (
      <span
        key={idx}
        style={{
          display: 'inline-block',
          ...(isRedOne
            ? {
                background: 'linear-gradient(180deg, #a62530 0%, #c92b37 55%, #e33240 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }
            : { color: resolvedColor }),
        }}
      >
        {ch}
      </span>
    );
  };

  const leftSc = SHORTCUT_OPTIONS.find((s) => s.id === draft.lockLeftShortcut);
  const rightSc = SHORTCUT_OPTIONS.find((s) => s.id === draft.lockRightShortcut);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 820,
        background: '#000000',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        opacity: entered ? 1 : 0,
        transform: entered ? 'scale(1)' : 'scale(1.06)',
        transition: 'opacity 300ms var(--coui-ease-move), transform 360ms var(--coui-spring-soft)',
      }}
    >
      {/* Top Bar: Отмена | Dynamic Title | Применить (exact match to 01_lock_editor_main.png!) */}
      <div
        style={{
          marginTop: '46px',
          padding: '0 22px',
          height: '44px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
          zIndex: 10,
        }}
      >
        <button
          type="button"
          onClick={handleCancel}
          className="oplus-pressable"
          style={{
            height: '36px',
            padding: '0 16px',
            borderRadius: '18px',
            border: 'none',
            background: '#2c2c30',
            color: '#f5f6fa',
            fontSize: '15px',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Отмена
        </button>

        <span
          style={{
            fontSize: '17px',
            fontWeight: 500,
            color: '#ffffff',
            letterSpacing: '-0.2px',
            maxWidth: '170px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {cardTitles[activeCard]}
        </span>

        <button
          type="button"
          onClick={applyChanges}
          className="oplus-pressable"
          style={{
            height: '36px',
            padding: '0 16px',
            borderRadius: '18px',
            border: 'none',
            background: isDirty ? '#1a8cff' : '#102944',
            color: isDirty ? '#ffffff' : 'rgba(92, 166, 255, 0.72)',
            fontSize: '15px',
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'background-color 220ms ease, color 220ms ease',
          }}
        >
          Применить
        </button>
      </div>

      {/* Horizontal Swipeable 3-Card Carousel (AOD | Lock Screen | Home Screen!) */}
      <div
        onPointerDown={(e) => {
          if (activeSheet !== 'none') return;
          carouselStartRef.current = { x: e.clientX, y: e.clientY, active: true };
          setDraggingCarousel(true);
        }}
        onPointerMove={(e) => {
          if (!carouselStartRef.current.active) return;
          setDragX(e.clientX - carouselStartRef.current.x);
        }}
        onPointerUp={() => {
          if (!carouselStartRef.current.active) return;
          carouselStartRef.current.active = false;
          setDraggingCarousel(false);
          if (dragX < -65 && activeCard < 2) setActiveCard((c) => (c + 1) as 0 | 1 | 2);
          else if (dragX > 65 && activeCard > 0) setActiveCard((c) => (c - 1) as 0 | 1 | 2);
          setDragX(0);
        }}
        style={{
          position: 'relative',
          flex: 1,
          marginTop: '14px',
          overflow: 'hidden',
          touchAction: 'none',
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: `${cardGap}px`,
            paddingLeft: `${baseLeft}px`,
            transform: `translate3d(${-activeCard * stride + dragX}px, ${activeSheet !== 'none' ? -18 : 0}px, 0) scale(${
              activeSheet !== 'none' ? 0.92 : 1
            })`,
            transformOrigin: 'center top',
            transition: draggingCarousel
              ? 'none'
              : 'transform 380ms var(--coui-spring-soft)',
          }}
        >
          {/* ================= CARD 0: ALWAYS-ON DISPLAY (02b_lock_editor_aod.png + Flux AOD!) ================= */}
          <div
            onClick={() => {
              if (activeCard !== 0) setActiveCard(0);
              else setActiveSheet('aod');
            }}
            style={{
              width: `${cardW}px`,
              height: '660px',
              borderRadius: '34px',
              border: '1px solid rgba(255,255,255,0.22)',
              background: '#000000',
              flexShrink: 0,
              position: 'relative',
              overflow: 'hidden',
              cursor: 'pointer',
            }}
          >
            {/* Darkened Flux AOD Wallpaper + OLED Vignette (matches live Flux AOD 1:1, ZERO depth mask over clock!) */}
            {draft.aodEnabled && draft.aodStyle === 'flux' && (
              <>
                <img
                  src={wp.src}
                  alt=""
                  draggable={false}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.36,
                    transform: 'scale(0.965)',
                    filter: 'brightness(0.44) saturate(0.76)',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background:
                      'radial-gradient(ellipse 84% 70% at 50% 50%, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.78) 66%, #000000 94%)',
                    pointerEvents: 'none',
                  }}
                />
              </>
            )}

            <AodEdgeLighting
              styleId={os.edgeLightingStyle}
              active={draft.aodEnabled && os.edgeLightingStyle !== 'none'}
            />

            {/* Exact selectable AOD box from 02b_lock_editor_aod.png */}
            <div
              style={{
                position: 'absolute',
                top: '46px',
                left: '26px',
                right: '26px',
                height: '330px',
                borderRadius: '26px',
                border: '1.5px solid rgba(255,255,255,0.34)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                padding: '12px',
                zIndex: 2,
              }}
            >
              {!draft.aodEnabled ? (
                <span style={{ color: 'rgba(255,255,255,0.42)', fontSize: '14px' }}>AOD выключен</span>
              ) : draft.aodStyle === 'flux' ? (
                <div
                  style={{
                    position: 'relative',
                    width: '100%',
                    height: '100%',
                    pointerEvents: 'none',
                  }}
                >
                  {/* Unclipped OPPODigitTunable Flux AOD Clock (exact same proportions as Card 1 & live Flux AOD!) */}
                  <div
                    style={{
                      position: 'absolute',
                      top: '28px',
                      left: draft.lockClockLayout === 'classic' ? '50%' : '12px',
                      transform: draft.lockClockLayout === 'classic' ? 'translateX(-50%)' : 'none',
                      fontFamily: `'${draft.clockFont}', 'OPPODigitTunable', sans-serif`,
                      fontSize: draft.lockClockLayout === 'classic' ? '48px' : '46px',
                      lineHeight: 4.243,
                      letterSpacing: '1.5px',
                      fontVariationSettings: `'wght' ${Math.max(300, Math.round(draft.lockClockWeight * 0.64))}, 'HGHT' ${Math.max(240, Math.round(draft.lockClockHeight * 0.84))}`,
                      color: 'rgba(255,255,255,0.84)',
                      display: 'flex',
                      alignItems: 'baseline',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span style={{ color: draft.redOneEnabled && hh[0] === '1' ? 'rgba(220,62,74,0.84)' : 'inherit' }}>{hh[0]}</span>
                    <span style={{ color: draft.redOneEnabled && hh[1] === '1' ? 'rgba(220,62,74,0.84)' : 'inherit' }}>{hh[1]}</span>
                    <span style={{ color: 'rgba(255,255,255,0.72)', margin: '0 1px' }}>:</span>
                    <span>{mm[0]}</span>
                    <span>{mm[1]}</span>
                  </div>
                  {os.aodShowDate && (
                    <div
                      style={{
                        position: 'absolute',
                        top: draft.lockClockLayout === 'classic' ? '156px' : '244px',
                        left: draft.lockClockLayout === 'classic' ? '50%' : '14px',
                        transform: draft.lockClockLayout === 'classic' ? 'translateX(-50%)' : 'none',
                        fontSize: '11.5px',
                        color: 'rgba(255,255,255,0.74)',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <span>{os.dateShortStr} {os.weekdayShortStr}</span>
                      <span style={{ opacity: 0.45 }}>·</span>
                      <span>-12°</span>
                      {os.aodShowBattery && (
                        <>
                          <span style={{ opacity: 0.45 }}>·</span>
                          <span style={{ color: os.isCharging ? '#36d668' : 'rgba(255,255,255,0.74)' }}>
                            {os.batteryLevel} %
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <AodStyleArtwork
                    styleId={draft.aodStyle}
                    timeStr={os.timeStr}
                    now={os.now}
                    redOneEnabled={draft.redOneEnabled}
                    signatureText={os.aodSignatureText}
                    signatureColor={os.aodSignatureColor}
                    unlockCount={os.aodUnlockCount}
                    wallpaper={wp}
                    scale={0.7}
                    animate={activeCard === 0}
                  />
                  {os.aodShowDate && (
                    <div style={{ marginTop: '12px', fontSize: '11.5px', color: 'rgba(255,255,255,0.62)' }}>
                      {os.dateShortStr} {os.weekdayShortStr} · -12°
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* ================= CARD 1: LOCK SCREEN EDITOR (01_lock_editor_main.png!) ================= */}
          <div
            onClick={() => {
              if (activeCard !== 1) setActiveCard(1);
            }}
            style={{
              width: `${cardW}px`,
              height: '660px',
              borderRadius: '34px',
              border: '1px solid rgba(255,255,255,0.24)',
              background: '#080910',
              flexShrink: 0,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Wallpaper Base */}
            <img
              src={wp.src}
              alt=""
              draggable={false}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
            />

            {/* Scaled Live Flux Clock (0.717x of 424x924 -> exact proportions inside 304x660 preview card!) */}
            <div
              style={{
                position: 'absolute',
                left: draft.lockClockLayout === 'classic' ? '50%' : '20px',
                transform: draft.lockClockLayout === 'classic' ? 'translateX(-50%)' : 'none',
                top: draft.lockClockLayout === 'classic' ? '82px' : '74px',
                zIndex: 2,
                pointerEvents: 'none',
              }}
            >
              {draft.lockClockLayout === 'stacked' ? (
                <div
                  style={{
                    fontFamily: `'${draft.clockFont}', 'OPPODigitTunable', sans-serif`,
                    fontSize: '52px',
                    lineHeight: 0.96,
                    fontVariationSettings: `'wght' ${draft.lockClockWeight}, 'HGHT' ${Math.min(580, draft.lockClockHeight)}`,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div>{renderPreviewDigit(hh[0], true, 0)}{renderPreviewDigit(hh[1], true, 1)}</div>
                  <div>{renderPreviewDigit(mm[0], false, 2)}{renderPreviewDigit(mm[1], false, 3)}</div>
                </div>
              ) : (
                <div
                  style={{
                    fontFamily: `'${draft.clockFont}', 'OPPODigitTunable', sans-serif`,
                    fontSize: draft.lockClockLayout === 'classic' ? '53px' : '50px',
                    lineHeight: 4.243,
                    letterSpacing: '1.5px',
                    fontVariationSettings: `'wght' ${draft.lockClockWeight}, 'HGHT' ${
                      draft.lockClockLayout === 'classic' ? Math.min(520, draft.lockClockHeight) : draft.lockClockHeight
                    }`,
                    display: 'flex',
                    alignItems: 'baseline',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {renderPreviewDigit(hh[0], true, 0)}
                  {renderPreviewDigit(hh[1], true, 1)}
                  <span style={{ color: resolvedColor, margin: '0 1px' }}>:</span>
                  {renderPreviewDigit(mm[0], false, 3)}
                  {renderPreviewDigit(mm[1], false, 4)}
                </div>
              )}
            </div>

            {/* Studio-Grade Foreground Depth Mask (LIVE toggleable via "Глубина"!) */}
            {draft.depthEffectEnabled && wp.depthFgSrc && (
              <img
                src={wp.depthFgSrc}
                alt=""
                draggable={false}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  zIndex: 3,
                  pointerEvents: 'none',
                }}
              />
            )}

            {/* Exact Interactive Clock Outline Box + Draggable Curved White Corner Handle (01_lock_editor_main.png!) */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                setActiveSheet((s) => (s === 'clock' ? 'none' : 'clock'));
              }}
              style={{
                position: 'absolute',
                left: '14px',
                top: '62px',
                width: '198px',
                height: `${130 + (draft.lockClockHeight / 1000) * 145}px`,
                borderRadius: '24px',
                border: activeSheet === 'clock'
                  ? '2px solid rgba(26, 140, 255, 0.92)'
                  : '1.5px solid rgba(255, 255, 255, 0.44)',
                zIndex: 6,
                cursor: 'pointer',
                transition: resizeStartRef.current.active ? 'none' : 'height 140ms ease, border-color 200ms ease',
              }}
            >
              {/* Date + Weather/Steps inside box */}
              <div
                style={{
                  position: 'absolute',
                  left: '10px',
                  bottom: '10px',
                  color: '#ffffff',
                  textShadow: '0 1px 8px rgba(0,0,0,0.48)',
                  pointerEvents: 'none',
                }}
              >
                <div style={{ fontSize: '14px', fontWeight: 500 }}>
                  {os.dateShortStr} {os.weekdayShortStr}
                </div>
                {draft.lockClockWidget === 'weather' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13.5px', fontWeight: 500 }}>
                    <SystemIcon name="snowCloud" size={14} color="#ffffff" />
                    <span>-12°</span>
                  </div>
                )}
                {draft.lockClockWidget === 'steps' && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 500 }}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="13" cy="4.5" r="2" fill="#ffffff" stroke="none" />
                      <path d="M10.5 9.5L13 8.5L15.5 11.5L18 12.5M13 8.5L11 14L8.5 19.5M11 14L14.5 16L15.5 20.5" />
                    </svg>
                    <span>689 шагов</span>
                  </div>
                )}
              </div>

              {/* REAL DRAGGABLE CURVED WHITE RESIZE ARC HANDLE (stretches HGHT axis 200..1000 live!!) */}
              <div
                title="Потяните, чтобы изменить высоту часов"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  resizeStartRef.current = { y: e.clientY, startH: draft.lockClockHeight, active: true };
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!resizeStartRef.current.active) return;
                  e.stopPropagation();
                  const dy = e.clientY - resizeStartRef.current.y;
                  const nextH = Math.round(clamp(resizeStartRef.current.startH + dy * 5.2, 200, 1000));
                  setDraft((d) => ({ ...d, lockClockHeight: nextH }));
                }}
                onPointerUp={(e) => {
                  if (!resizeStartRef.current.active) return;
                  e.stopPropagation();
                  resizeStartRef.current.active = false;
                }}
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  right: '-6px',
                  bottom: '-6px',
                  width: '34px',
                  height: '34px',
                  cursor: 'ns-resize',
                  touchAction: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
                  <path
                    d="M22 4C22 14 14 22 4 22"
                    stroke="#ffffff"
                    strokeWidth="4.2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Bottom Left & Right Selectable Shortcut Rings (exact match to 01_lock_editor_main.png!) */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActiveSheet('shortcut_left'); }}
              style={{
                position: 'absolute',
                left: '16px',
                bottom: '22px',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: activeSheet === 'shortcut_left' ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.46)',
                background: 'rgba(116, 114, 144, 0.34)',
                backdropFilter: 'blur(16px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 6,
                cursor: 'pointer',
              }}
            >
              {leftSc?.icon ? <SystemIcon name={leftSc.icon} size={25} color="#ffffff" /> : <span style={{ color: '#fff', fontSize: '12px' }}>+</span>}
            </button>

            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); setActiveSheet('shortcut_right'); }}
              style={{
                position: 'absolute',
                right: '16px',
                bottom: '22px',
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                border: activeSheet === 'shortcut_right' ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.46)',
                background: 'rgba(110, 114, 138, 0.36)',
                backdropFilter: 'blur(16px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 6,
                cursor: 'pointer',
              }}
            >
              {rightSc?.icon ? <SystemIcon name={rightSc.icon} size={25} color="#ffffff" /> : <span style={{ color: '#fff', fontSize: '12px' }}>+</span>}
            </button>
          </div>

          {/* ================= CARD 2: HOME SCREEN PREVIEW ================= */}
          <div
            onClick={() => {
              if (activeCard !== 2) setActiveCard(2);
            }}
            style={{
              width: `${cardW}px`,
              height: '660px',
              borderRadius: '34px',
              border: '1px solid rgba(255,255,255,0.22)',
              background: '#080910',
              flexShrink: 0,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <img
              src={wp.src}
              alt=""
              draggable={false}
              style={{
                position: 'absolute',
                inset: '-10px',
                width: 'calc(100% + 20px)',
                height: 'calc(100% + 20px)',
                objectFit: 'cover',
                filter: draft.homeWallpaperBlur ? 'blur(14px) brightness(0.92)' : 'none',
                transition: 'filter 280ms ease',
              }}
            />
            {/* Preview Grid of Live Native Icons */}
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '74px 20px 20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                rowGap: '24px',
                justifyItems: 'center',
              }}
            >
              {['settings', 'gallery', 'notes', 'weather', 'files', 'themes', 'clock', 'calculator', 'music', 'games', 'calendar', 'compass'].map((aid) => (
                <div key={aid} style={{ pointerEvents: 'none' }}>
                  <AppIcon appId={aid} size={46} showLabel={false} />
                </div>
              ))}
            </div>
            {/* Dock Preview */}
            <div
              className="coloros-dock"
              style={{
                position: 'absolute',
                left: '14px',
                right: '14px',
                bottom: '20px',
                height: '66px',
                borderRadius: '24px',
                padding: '0 10px',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                alignItems: 'center',
                justifyItems: 'center',
                zIndex: 2,
              }}
            >
              {['phone', 'messages', 'chrome', 'camera'].map((aid) => (
                <div key={aid} style={{ pointerEvents: 'none' }}>
                  <AppIcon appId={aid} size={44} showLabel={false} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 3 Circular Controls per active card (exact match to 01_lock_editor_main.png & 02b_lock_editor_aod.png!) */}
      <div
        style={{
          height: '124px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '34px',
          paddingBottom: '18px',
          flexShrink: 0,
        }}
      >
        {activeCard === 0 ? (
          <>
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, aodEnabled: !d.aodEnabled }))}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div
                style={{
                  width: '54px', height: '54px', borderRadius: '50%',
                  background: draft.aodEnabled ? '#f4f6fc' : '#26272c',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'background-color 220ms ease',
                }}
              >
                <SystemIcon name="lockScreen" size={24} color={draft.aodEnabled ? '#1a8cff' : '#ffffff'} />
              </div>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.78)' }}>
                {draft.aodEnabled ? 'AOD Вкл.' : 'AOD Выкл.'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSheet('aod')}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#26272c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SystemIcon name="clock" size={24} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.78)' }}>Стиль AOD</span>
            </button>
          </>
        ) : activeCard === 1 ? (
          <>
            <button
              type="button"
              onClick={() => setActiveSheet('wallpaper')}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#26272c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SystemIcon name="gallery" size={24} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Обои</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveSheet('clock')}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#26272c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3a9 9 0 1 1 0 18V3Z" fill="#ffffff" />
                  <circle cx="8" cy="8" r="1.2" fill="#ffffff" />
                  <circle cx="5.5" cy="12" r="1.2" fill="#ffffff" />
                  <circle cx="8" cy="16" r="1.2" fill="#ffffff" />
                  <circle cx="9.5" cy="11.5" r="1.2" fill="#ffffff" />
                </svg>
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Часы и цвет</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!wp.depthFgSrc) {
                  os.showToast('Эффект глубины доступен для Flux-обоев');
                  return;
                }
                setDraft((d) => ({ ...d, depthEffectEnabled: !d.depthEffectEnabled }));
              }}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: draft.depthEffectEnabled && wp.depthFgSrc ? '#f4f6fc' : '#26272c',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 220ms ease',
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4" width="14" height="16" rx="3" fill={draft.depthEffectEnabled && wp.depthFgSrc ? 'rgba(26,140,255,0.28)' : 'rgba(255,255,255,0.2)'} />
                  <circle cx="11" cy="10" r="2.8" fill={draft.depthEffectEnabled && wp.depthFgSrc ? '#1a8cff' : '#ffffff'} />
                  <path d="M6.5 18c0-2.5 2-4 4.5-4s4.5 1.5 4.5 4" fill={draft.depthEffectEnabled && wp.depthFgSrc ? '#1a8cff' : '#ffffff'} />
                </svg>
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Глубина</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActiveSheet('wallpaper')}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#26272c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SystemIcon name="gallery" size={24} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Обои</span>
            </button>

            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, homeWallpaperBlur: !d.homeWallpaperBlur }))}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div
                style={{
                  width: '54px', height: '54px', borderRadius: '50%',
                  background: draft.homeWallpaperBlur ? '#f4f6fc' : '#26272c',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <SystemIcon name="eyeComfort" size={23} color={draft.homeWallpaperBlur ? '#1a8cff' : '#ffffff'} />
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Размытие</span>
            </button>

            <button
              type="button"
              onClick={() => {
                applyChanges();
                os.openApp('settings', undefined, 'personalize_icons');
              }}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
            >
              <div style={{ width: '54px', height: '54px', borderRadius: '50%', background: '#26272c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SystemIcon name="controls" size={23} color="#ffffff" />
              </div>
              <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.82)' }}>Значки</span>
            </button>
          </>
        )}
      </div>

      {/* ================= BOTTOM SHEETS (Exact ColorOS 17 "Часы и цвет", Обои, AOD, Shortcuts!) ================= */}
      {activeSheet !== 'none' && (
        <div
          onClick={() => setActiveSheet('none')}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 20,
            display: 'flex',
            alignItems: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="no-scrollbar"
            style={{
              width: '100%',
              maxHeight: '450px',
              overflowY: 'auto',
              borderRadius: '30px 30px 0 0',
              background: '#1c1c20',
              boxShadow: '0 -12px 40px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.1)',
              padding: '10px 20px 30px',
              animation: 'sheetSlideUp 320ms var(--coui-spring-soft) both',
            }}
          >
            {/* Grab bar */}
            <div style={{ width: '38px', height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.28)', margin: '0 auto 14px' }} />

            {activeSheet === 'clock' && (
              <>
                <div style={{ textAlign: 'center', fontSize: '17px', fontWeight: 600, marginBottom: '16px' }}>
                  Часы и цвет
                </div>

                {/* Row 1: Widget Pills (Нет | -12° | 689 шагов — crisp SVGs, ZERO Windows emojis!) */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.25fr', gap: '10px', marginBottom: '18px' }}>
                  {([
                    { id: 'none', label: 'Нет' },
                    { id: 'weather', label: '-12°' },
                    { id: 'steps', label: '689 шагов' },
                  ] as const).map((w) => {
                    const active = draft.lockClockWidget === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, lockClockWidget: w.id }))}
                        style={{
                          height: '44px',
                          borderRadius: '14px',
                          border: active ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.08)',
                          background: '#2b2b30',
                          color: '#ffffff',
                          fontSize: '13.5px',
                          fontWeight: 500,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                        }}
                      >
                        {w.id === 'weather' && <SystemIcon name="snowCloud" size={16} color="#ffffff" />}
                        {w.id === 'steps' && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="13" cy="4.5" r="2" fill="#ffffff" stroke="none" />
                            <path d="M10.5 9.5L13 8.5L15.5 11.5L18 12.5M13 8.5L11 14L8.5 19.5M11 14L14.5 16L15.5 20.5" />
                          </svg>
                        )}
                        <span>{w.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Row 2: 3 Clock Layouts (Proper clipped lineHeight 4.243 & HGHT so digits sit dead-center inside cards!) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
                  {([
                    { id: 'classic', label: 'Классика' },
                    { id: 'tall', label: 'Flux' },
                    { id: 'stacked', label: 'Стек' },
                  ] as const).map((lay) => {
                    const active = draft.lockClockLayout === lay.id;
                    return (
                      <button
                        key={lay.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, lockClockLayout: lay.id }))}
                        style={{
                          height: '112px',
                          borderRadius: '18px',
                          border: active ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.08)',
                          background: '#2b2b30',
                          color: '#e8eaf2',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          position: 'relative',
                        }}
                      >
                        {lay.id === 'stacked' ? (
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '2px' }}>
                            <div style={{ height: '38px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start' }}>
                              <span style={{ fontFamily: `'${draft.clockFont}', sans-serif`, fontSize: '28px', lineHeight: 4.243, fontVariationSettings: `'wght' 560, 'HGHT' 240` }}>
                                {hh}
                              </span>
                            </div>
                            <div style={{ height: '38px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start' }}>
                              <span style={{ fontFamily: `'${draft.clockFont}', sans-serif`, fontSize: '28px', lineHeight: 4.243, fontVariationSettings: `'wght' 560, 'HGHT' 240` }}>
                                {mm}
                              </span>
                            </div>
                          </div>
                        ) : lay.id === 'tall' ? (
                          <div style={{ height: '74px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <span style={{ fontFamily: `'${draft.clockFont}', sans-serif`, fontSize: '23px', lineHeight: 4.243, letterSpacing: '0.5px', fontVariationSettings: `'wght' 580, 'HGHT' 720` }}>
                              {os.timeStr}
                            </span>
                          </div>
                        ) : (
                          <div style={{ height: '46px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                            <span style={{ fontFamily: `'${draft.clockFont}', sans-serif`, fontSize: '24px', lineHeight: 4.243, letterSpacing: '0.5px', fontVariationSettings: `'wght' 580, 'HGHT' 260` }}>
                              {os.timeStr}
                            </span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Row 3: Clock Fonts (Fixed clipped container — ZERO overflowing '21' digits!) */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
                  {([
                    { id: 'OPPOSansTunable', name: 'OPPO Sans' },
                    { id: 'OPPODigitTunable', name: 'OPPO Digit' },
                    { id: 'OPPOSerifTunable', name: 'OPPO Serif' },
                  ] as const).map((f) => {
                    const active = draft.clockFont === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, clockFont: f.id }))}
                        style={{
                          height: '54px',
                          borderRadius: '14px',
                          border: active ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.08)',
                          background: '#2b2b30',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ height: '28px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
                          <span
                            style={{
                              fontFamily: `'${f.id}', sans-serif`,
                              fontSize: '30px',
                              lineHeight: 4.243,
                              fontVariationSettings: `'wght' 580, 'HGHT' 1`,
                            }}
                          >
                            {hh}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Row 4: Color Swatches + Red-1 toggle */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.68)' }}>Цвет часов</span>
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, redOneEnabled: !d.redOneEnabled }))}
                    style={{
                      padding: '4px 11px',
                      borderRadius: '12px',
                      border: 'none',
                      background: draft.redOneEnabled ? 'rgba(201, 43, 55, 0.25)' : '#2b2b30',
                      color: draft.redOneEnabled ? '#ff5964' : 'rgba(255,255,255,0.6)',
                      fontSize: '12.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Красная «1» {draft.redOneEnabled ? 'Вкл.' : 'Выкл.'}
                  </button>
                </div>

                <div className="no-scrollbar" style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '14px' }}>
                  {LOCK_CLOCK_SWATCHES.map((sw) => {
                    const active = draft.lockClockColor === sw.value;
                    const fill = sw.value === 'auto' ? wp.accentHue : sw.value;
                    return (
                      <button
                        key={sw.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, lockClockColor: sw.value }))}
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          flexShrink: 0,
                          background: fill,
                          border: active ? '2.5px solid #1a8cff' : '2px solid rgba(255,255,255,0.18)',
                          boxShadow: active ? '0 0 0 2px #1c1c20 inset' : 'none',
                          cursor: 'pointer',
                        }}
                        title={sw.label}
                      />
                    );
                  })}
                </div>

                {/* Row 5: Clock Weight Slider */}
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13.5px', color: 'rgba(255,255,255,0.68)', marginBottom: '8px' }}>
                  <span>Толщина шрифта</span>
                  <span>{draft.lockClockWeight}</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={850}
                  value={draft.lockClockWeight}
                  onChange={(e) => setDraft((d) => ({ ...d, lockClockWeight: Number(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#1a8cff' }}
                />
              </>
            )}

            {activeSheet === 'wallpaper' && (
              <>
                <div style={{ textAlign: 'center', fontSize: '17px', fontWeight: 600, marginBottom: '14px' }}>
                  Обои Flux и ColorOS 17
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                  {WALLPAPERS.map((w) => {
                    const active = draft.wallpaperId === w.id;
                    return (
                      <div
                        key={w.id}
                        onClick={() => setDraft((d) => ({ ...d, wallpaperId: w.id }))}
                        style={{
                          aspectRatio: '9 / 19.5',
                          borderRadius: '14px',
                          overflow: 'hidden',
                          position: 'relative',
                          border: active ? '2.5px solid #1a8cff' : '1px solid rgba(255,255,255,0.14)',
                          cursor: 'pointer',
                        }}
                      >
                        <img src={w.src} alt={w.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        {w.depthFgSrc && (
                          <span
                            style={{
                              position: 'absolute',
                              top: '5px',
                              right: '5px',
                              padding: '2px 5px',
                              borderRadius: '6px',
                              background: 'rgba(0,0,0,0.62)',
                              fontSize: '9px',
                              fontWeight: 600,
                              color: '#6ec0ff',
                            }}
                          >
                            3D
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeSheet === 'aod' && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                  <span style={{ fontSize: '17px', fontWeight: 600 }}>Всегда включенный дисплей</span>
                  <button
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, aodEnabled: !d.aodEnabled }))}
                    className={`coui-switch ${draft.aodEnabled ? 'checked' : ''}`}
                  >
                    <span className="coui-switch-thumb" />
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {AOD_STYLES.map((st) => {
                    const active = draft.aodEnabled && draft.aodStyle === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setDraft((d) => ({ ...d, aodEnabled: true, aodStyle: st.id }))}
                        style={{
                          padding: '10px 6px 9px',
                          borderRadius: '18px',
                          border: active ? '2px solid var(--oplus-blue)' : '1px solid rgba(255,255,255,0.1)',
                          background: '#0a0b0e',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        <div style={{ height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                          <AodStyleArtwork
                            styleId={st.id}
                            timeStr={os.timeStr}
                            now={os.now}
                            redOneEnabled={draft.redOneEnabled}
                            signatureText={os.aodSignatureText}
                            signatureColor={os.aodSignatureColor}
                            unlockCount={os.aodUnlockCount}
                            wallpaper={wp}
                            scale={0.34}
                            animate={false}
                          />
                        </div>
                        <span style={{ fontSize: '11.5px', fontWeight: active ? 600 : 400, color: active ? '#ffffff' : 'rgba(255,255,255,0.68)', whiteSpace: 'nowrap' }}>
                          {st.shortTitle}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {(activeSheet === 'shortcut_left' || activeSheet === 'shortcut_right') && (
              <>
                <div style={{ textAlign: 'center', fontSize: '17px', fontWeight: 600, marginBottom: '14px' }}>
                  {activeSheet === 'shortcut_left' ? 'Левый быстрый доступ' : 'Правый быстрый доступ'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {SHORTCUT_OPTIONS.map((opt) => {
                    const cur = activeSheet === 'shortcut_left' ? draft.lockLeftShortcut : draft.lockRightShortcut;
                    const active = cur === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setDraft((d) =>
                            activeSheet === 'shortcut_left'
                              ? { ...d, lockLeftShortcut: opt.id }
                              : { ...d, lockRightShortcut: opt.id }
                          );
                          setActiveSheet('none');
                        }}
                        style={{
                          padding: '14px 8px',
                          borderRadius: '16px',
                          border: active ? '2px solid #1a8cff' : '1px solid rgba(255,255,255,0.08)',
                          background: '#26272c',
                          color: '#ffffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                        }}
                      >
                        {opt.icon ? <SystemIcon name={opt.icon} size={22} color="#ffffff" /> : <span style={{ fontSize: '18px', opacity: 0.5 }}>⊘</span>}
                        <span style={{ fontSize: '12.5px' }}>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Exact ColorOS 17 Discard Confirmation Sheet ("Отменить изменения?" from 03_icon_editor_top.png!) */}
      {confirmDiscard && (
        <div
          onClick={() => setConfirmDiscard(false)}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 30,
            background: 'rgba(0,0,0,0.58)',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '16px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              borderRadius: '28px',
              background: '#202124',
              padding: '22px 18px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              animation: 'sheetSlideUp 260ms var(--coui-spring-soft) both',
            }}
          >
            <div style={{ textAlign: 'center', fontSize: '19px', fontWeight: 600, color: '#ffffff', marginBottom: '4px' }}>
              Отменить изменения?
            </div>
            <button
              type="button"
              onClick={() => {
                setConfirmDiscard(false);
                os.closeLockEditor();
              }}
              className="oplus-pressable"
              style={{
                height: '50px',
                borderRadius: '25px',
                border: 'none',
                background: '#323338',
                color: '#ff4d4f',
                fontSize: '16px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Сбросить
            </button>
            <button
              type="button"
              onClick={() => setConfirmDiscard(false)}
              className="oplus-pressable"
              style={{
                height: '50px',
                borderRadius: '25px',
                border: 'none',
                background: '#323338',
                color: '#ffffff',
                fontSize: '16px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Продолжить редактирование
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
