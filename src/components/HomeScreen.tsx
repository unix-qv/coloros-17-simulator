import { controlPull } from '../engine/controlPull';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOS, SourceRect } from '../context/OSContext';
import {
  HOME_PAGE_0,
  HOME_PAGE_1,
  DOCK_APPS,
  FOLDERS,
  GridPlacement,
} from '../data/osData';
import { AppIcon } from './AppIcon';
import { SystemIcon } from './SystemVectors';
import { clamp, rubberBand } from '../engine/spring';
import { lockMorph, smoothstep } from '../engine/lockMorph';
import { appMorph } from '../engine/appMorph';
import { recentsMorph } from '../engine/recentsMorph';
import { iconSlotRegistry } from '../engine/iconSlotRegistry';
import { animConfig, animDepth } from '../engine/animConfig';

const HomeFluxClockWidget: React.FC<{ editMode: boolean }> = ({ editMode }) => {
  const os = useOS();
  const [hh, mm] = os.timeStr.split(':');
  const tint = os.lockClockColor === 'auto' ? os.wallpaper.homeClockTint : os.lockClockColor;

  const renderDigit = (ch: string, isHour: boolean, idx: number) => {
    const isRedOne = os.redOneEnabled && isHour && ch === '1';
    return (
      <span
        key={idx}
        style={{
          display: 'inline-block',
          ...(isRedOne
            ? {
                background: 'linear-gradient(180deg, #a62530 0%, #c92b37 55%, #df313f 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }
            : { color: tint }),
        }}
      >
        {ch}
      </span>
    );
  };

  const hideForMorph = os.isLocked && os.homePage === 0 && os.lockClockLayout !== 'stacked';

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        position: 'relative',
        paddingTop: '34px',
        opacity: hideForMorph ? 0 : 1,
        ...(editMode
          ? {
              background: 'rgba(255, 255, 255, 0.14)',
              borderRadius: '26px',
              backdropFilter: 'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
            }
          : {}),
      }}
    >
      {editMode && (
        <div
          style={{
            position: 'absolute', top: '-6px', right: '-6px', width: '23px', height: '23px', borderRadius: '50%',
            background: '#f2f3f7', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{ width: '10px', height: '2px', background: '#4a4c56', borderRadius: '1px' }} />
        </div>
      )}

      <div
        style={{
          height: '26px',
          display: 'flex', alignItems: 'center', gap: '8px', fontSize: '18.5px', fontWeight: 500,
          color: 'rgba(220, 226, 255, 0.84)', letterSpacing: '-0.2px', textShadow: '0 1px 8px rgba(0,0,0,0.32)',
        }}
      >
        <span onClick={(e) => { e.stopPropagation(); if (!editMode) os.openApp('calendar'); }} style={{ cursor: 'pointer' }}>
          {os.dateShortStr} {os.weekdayShortStr}
        </span>
        <span onClick={(e) => { e.stopPropagation(); if (!editMode) os.openApp('weather'); }} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
          <SystemIcon name="snowCloud" size={21} color="rgba(228, 234, 255, 0.88)" />
          <span>-12°</span>
        </span>
      </div>

      <div
        onClick={(e) => { e.stopPropagation(); if (!editMode) os.openApp('clock'); }}
        style={{ height: '96px', overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', cursor: 'pointer', marginTop: '8px' }}
      >
        <div
          style={{
            fontFamily: `'${os.clockFont}', 'OPPODigitTunable', sans-serif`,
            fontSize: '112px', lineHeight: 4.243, letterSpacing: '2px',
            fontVariationSettings: `'wght' ${os.lockClockWeight}, 'HGHT' 1`,
            display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap',
          }}
        >
          {renderDigit(hh[0], true, 0)}
          {renderDigit(hh[1], true, 1)}
          <span style={{ color: tint, margin: '0 2px' }}>:</span>
          {renderDigit(mm[0], false, 3)}
          {renderDigit(mm[1], false, 4)}
        </div>
      </div>
    </div>
  );
};

const LargeFolder2x2: React.FC<{ folderId: string; pageIdx: 0 | 1; editMode: boolean }> = ({ folderId, pageIdx, editMode }) => {
  const { openFolder, openFolderId, folderClosing, iconRadiusPct } = useOS();
  const ref = useRef<HTMLDivElement>(null);
  const folder = FOLDERS[folderId];
  const folderRadius = Math.max(22, Math.min(38, iconRadiusPct * 0.96));
  const folderRadiusRef = useRef(folderRadius);
  folderRadiusRef.current = folderRadius;

  useEffect(() => {
    if (!folder) return;
    return iconSlotRegistry.register({
      slotKey: `folder2x2-container:${folderId}`,
      appId: folderId,
      kind: 'folder2x2-container',
      pageIdx,
      folderId,
      folderApps: folder.apps,
      getElement: () => ref.current,
      getRadius: () => folderRadiusRef.current,
    });
  }, [folder, folderId, pageIdx]);

  if (!folder) return null;

  const isExpanded = openFolderId === folderId && !folderClosing;

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editMode) return;
    const screenEl = ref.current?.closest('.phone-bezel-inner');
    let srcRect: SourceRect | undefined;
    if (ref.current && screenEl) {
      const r = ref.current.getBoundingClientRect();
      const sr = screenEl.getBoundingClientRect();
      const sx = sr.width / 424;
      const sy = sr.height / 924;
      srcRect = { left: (r.left - sr.left) / sx, top: (r.top - sr.top) / sy, width: r.width / sx, height: r.height / sy, borderRadius: 29 };
    }
    openFolder(folderId, srcRect);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div
        ref={ref}
        onClick={handleExpand}
        style={{
          width: '164px', height: '164px',
          borderRadius: `${folderRadius}px`,
          background: 'rgba(18, 22, 42, 0.54)',
          backdropFilter: 'blur(24px) saturate(1.38)', WebkitBackdropFilter: 'blur(24px) saturate(1.38)',
          boxShadow: 'inset 0 0.8px 1px rgba(255,255,255,0.18), 0 8px 22px rgba(0,0,0,0.28)',
          padding: '11px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gridTemplateRows: 'repeat(3, 1fr)',
          gap: '7px', alignItems: 'center', justifyItems: 'center', cursor: 'pointer',
          opacity: isExpanded ? 0 : 1, transition: 'opacity 140ms ease, border-radius 200ms ease',
        }}
      >
        {folder.apps.slice(0, 8).map((aid) => (
          <AppIcon
            key={aid}
            appId={aid}
            size={42}
            showLabel={false}
            editMode={editMode}
            hideWhileOpen
            slotKey={`folder2x2:${folderId}:${aid}`}
            slotKind="folder2x2"
            pageIdx={pageIdx}
            folderId={folderId}
          />
        ))}
        <div
          onClick={handleExpand}
          className="oplus-pressable"
          style={{
            width: '42px', height: '42px', borderRadius: '13px', background: 'rgba(255,255,255,0.10)',
            display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gridTemplateRows: 'repeat(2, 1fr)',
            gap: '3px', padding: '4px', alignItems: 'center', justifyItems: 'center',
          }}
        >
          {folder.apps.slice(5, 9).map((aid) => (
            <div key={aid} style={{ pointerEvents: 'none' }}><AppIcon appId={aid} size={15} mini /></div>
          ))}
        </div>
      </div>
    </div>
  );
};

const OpenFolderOverlay: React.FC = () => {
  const { openFolderId, openFolderRect, folderClosing, closeFolder } = useOS();
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!openFolderId) { setEntered(false); return; }
    setEntered(false);
    let r1 = 0; let r2 = 0;
    r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setEntered(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [openFolderId]);

  if (!openFolderId) return null;
  const folder = FOLDERS[openFolderId];
  if (!folder) return null;

  const isExpanded = entered && !folderClosing;
  const src = openFolderRect;
  const dx = src ? src.left + src.width / 2 - 212 : 0;
  const dy = src ? src.top + src.height / 2 - 448 : 0;
  const sx = src ? src.width / 340 : 0.45;
  const sy = src ? src.height / 360 : 0.45;

  return (
    <div
      onClick={closeFolder}
      style={{
        position: 'absolute', inset: 0, zIndex: 520,
        background: isExpanded ? 'rgba(10, 12, 24, 0.42)' : 'rgba(10, 12, 24, 0)',
        backdropFilter: isExpanded ? `blur(${animDepth(34).toFixed(1)}px) saturate(1.38)` : 'blur(0px)',
        WebkitBackdropFilter: isExpanded ? `blur(${animDepth(34).toFixed(1)}px) saturate(1.38)` : 'blur(0px)',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        transition: 'background calc(280ms * var(--anim-speed-scale, 1)) var(--coui-ease-move), backdrop-filter calc(280ms * var(--anim-speed-scale, 1)) var(--coui-ease-move)',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          marginTop: '176px', marginBottom: '34px', fontSize: '28px', fontWeight: 500, color: '#ffffff',
          letterSpacing: '-0.4px', textAlign: 'center', opacity: isExpanded ? 1 : 0,
          transform: isExpanded ? 'translateY(0) scale(1)' : 'translateY(18px) scale(0.9)',
          transition: 'opacity 240ms ease, transform 320ms var(--coui-spring-soft)',
        }}
      >
        {folder.title}
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '340px', padding: '28px 22px 30px', borderRadius: '36px',
          background: 'rgba(28, 32, 54, 0.46)', backdropFilter: 'blur(26px) saturate(1.35)', WebkitBackdropFilter: 'blur(26px) saturate(1.35)',
          boxShadow: '0 22px 54px rgba(0,0,0,0.44), inset 0 0.8px 1px rgba(255,255,255,0.2)',
          display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', columnGap: '16px', rowGap: '24px', justifyItems: 'center',
          transform: isExpanded ? 'translate3d(0, 0, 0) scale(1)' : `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
          opacity: isExpanded ? 1 : 0.15,
          transition: isExpanded
            ? 'transform calc(360ms * var(--anim-speed-scale, 1)) var(--coui-spring-bouncy), opacity calc(220ms * var(--anim-speed-scale, 1)) ease'
            : 'transform calc(280ms * var(--anim-speed-scale, 1)) var(--coui-ease-move), opacity calc(220ms * var(--anim-speed-scale, 1)) ease',
          willChange: 'transform, opacity',
        }}
      >
        {folder.apps.map((aid) => (
          <AppIcon key={aid} appId={aid} size={64} showLabel hideWhileOpen />
        ))}
      </div>
    </div>
  );
};

export const HomeScreen: React.FC = () => {
  const os = useOS();
  const [dragX, setDragX] = useState(0);
  const [draggingH, setDraggingH] = useState(false);

  const gridItemsRef = useRef<Map<string, HTMLDivElement>>(new Map());
  const iconMetricsRef = useRef<Map<string, { vx: number; vy: number; dist: number }>>(new Map());
  const workspaceRef = useRef<HTMLDivElement>(null);
  const dockRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const wpLayerRef = useRef<HTMLDivElement>(null);
  const homePageRef = useRef(os.homePage);
  homePageRef.current = os.homePage;
  const isLockedRef = useRef(os.isLocked);
  isLockedRef.current = os.isLocked;
  const lockLayoutRef = useRef(os.lockClockLayout);
  lockLayoutRef.current = os.lockClockLayout;

  const pointerStartRef = useRef<{
    active: boolean;
    pointerId: number;
    x: number;
    y: number;
    lastX: number;
    lastT: number;
    vx: number;
    vdx: number;
    time: number;
    dir: 'none' | 'h' | 'v';
    relX: number;
    relY: number;
    scale: number;
  }>({ active: false, pointerId: -1, scale: 1, x: 0, y: 0, lastX: 0, lastT: 0, vx: 0, vdx: 0, time: 0, dir: 'none', relX: 212, relY: 450 });
  const suppressHomeClickRef = useRef(false);
  const longPressRef = useRef<number | null>(null);

  // Never allow stale dangling pointer gestures to fire phantom swipes/Recents after an overlay/app opens!
  useEffect(() => {
    if (os.isLocked || os.ccOpen || os.notifOpen || os.openFolderId || (os.activeAppId && !os.appClosing) || os.screenMode !== 'home') {
      pointerStartRef.current.active = false;
      pointerStartRef.current.time = 0;
      pointerStartRef.current.dir = 'none';
      if (longPressRef.current) {
        window.clearTimeout(longPressRef.current);
        longPressRef.current = null;
      }
    }
  }, [os.isLocked, os.ccOpen, os.notifOpen, os.openFolderId, os.activeAppId, os.appClosing, os.screenMode]);

  const isEdit = os.screenMode === 'edit';
  const isRecents = os.screenMode === 'recents';
  const hasAppOpen = Boolean(os.activeAppId) && !os.appClosing;
  const shadeActive = os.ccOpen || os.notifOpen || os.shadeDragProgress > 0.01;
  const isBlurredBg = os.homeWallpaperBlur || isEdit || isRecents || shadeActive || hasAppOpen;

  const appSyncGuardRef = useRef({
    isLocked: os.isLocked,
    isEdit,
    isRecents,
    shadeActive,
    homeWallpaperBlur: os.homeWallpaperBlur,
    homePage: os.homePage,
  });
  appSyncGuardRef.current = {
    isLocked: os.isLocked,
    isEdit,
    isRecents,
    shadeActive,
    homeWallpaperBlur: os.homeWallpaperBlur,
    homePage: os.homePage,
  };

  const applyAppMorphRef = useRef<(active: boolean, p: number) => void>(() => {});

  // Direct 120Hz App Open / Interactive Swipe-Up / Return-to-Icon HomeScreen depth sync (ZERO React re-renders!)
  useEffect(() => {
    const applyAppFrame = (active: boolean, p: number) => {
      const g = appSyncGuardRef.current;
      if (g.isLocked || g.isEdit || g.isRecents || g.shadeActive) return;

      const pg = g.homePage;
      if (!active) {
        if (wpLayerRef.current) {
          wpLayerRef.current.style.transition = '';
          wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(${g.homeWallpaperBlur ? 1.1 : 1.04})`;
          wpLayerRef.current.style.filter = `blur(${g.homeWallpaperBlur ? 18 : 0}px) brightness(1)`;
        }
        if (workspaceRef.current) {
          workspaceRef.current.style.transition = '';
          workspaceRef.current.style.transform = 'scale(1)';
          workspaceRef.current.style.opacity = '1';
        }
        if (dockRef.current) {
          dockRef.current.style.transition = '';
          dockRef.current.style.transform = 'scale(1)';
          dockRef.current.style.opacity = '1';
        }
        if (dotsRef.current) {
          dotsRef.current.style.transition = '';
          dotsRef.current.style.opacity = '1';
        }
        return;
      }

      const clamped = clamp(p, 0, 1);
      const baseBlur = g.homeWallpaperBlur ? 18 : 0;
      const wpBlur = Math.max(baseBlur, animDepth(clamped * 16));
      const wpScale = 1.04 + animDepth(clamped * 0.055);
      const wpBright = 1 - clamped * 0.18;

      if (wpLayerRef.current) {
        wpLayerRef.current.style.transition = 'none';
        wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(${wpScale})`;
        wpLayerRef.current.style.filter = `blur(${wpBlur}px) brightness(${wpBright})`;
      }
      if (workspaceRef.current) {
        workspaceRef.current.style.transition = 'none';
        workspaceRef.current.style.transform = `scale(${1 - animDepth(clamped * 0.10)})`;
        workspaceRef.current.style.opacity = String(1 - clamped * 0.62);
      }
      if (dockRef.current) {
        dockRef.current.style.transition = 'none';
        dockRef.current.style.transform = `translate3d(0, ${animDepth(clamped * 14)}px, 0) scale(${1 - animDepth(clamped * 0.10)})`;
        dockRef.current.style.opacity = String(clamp(1 - clamped * 1.15, 0, 1));
      }
      if (dotsRef.current) {
        dotsRef.current.style.transition = 'none';
        dotsRef.current.style.opacity = String(clamp(1 - clamped * 1.4, 0, 1));
      }
    };

    applyAppMorphRef.current = applyAppFrame;
    return appMorph.subscribe((frame) => applyAppFrame(frame.active, frame.p));
  }, []);

  // Keep live appMorph styles intact across 1-second clock ticks while an app is open/animating
  useLayoutEffect(() => {
    if (!os.isLocked && appMorph.state.active && !isEdit && !isRecents && !shadeActive) {
      applyAppMorphRef.current(true, appMorph.state.p);
    }
  });

  // Synchronously restore clean resting Home styles when AppWindow finishes closing and unmounts
  useLayoutEffect(() => {
    if (!os.activeAppId && !os.isLocked && !isEdit && !isRecents && !shadeActive && !recentsMorph.state.active) {
      applyAppMorphRef.current(false, 0);
    }
  }, [os.activeAppId, os.isLocked, isEdit, isRecents, shadeActive]);

  // Direct 120Hz Recents Open / Close HomeScreen wallpaper blur + workspace/dock recede sync (matches Nord 6 seg_1/seg_2!)
  const applyRecentsMorphRef = useRef<(active: boolean, p: number) => void>(() => {});
  useEffect(() => {
    const applyRecentsFrame = (active: boolean, p: number) => {
      const g = appSyncGuardRef.current;
      if (g.isLocked || g.isEdit || g.shadeActive || appMorph.state.active) return;

      const pg = g.homePage;
      if (!active) {
        if (wpLayerRef.current) {
          wpLayerRef.current.style.transition = '';
          wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(${g.homeWallpaperBlur ? 1.1 : 1.04})`;
          wpLayerRef.current.style.filter = `blur(${g.homeWallpaperBlur ? 18 : 0}px) brightness(1)`;
        }
        if (workspaceRef.current) {
          workspaceRef.current.style.transition = '';
          workspaceRef.current.style.transform = 'scale(1)';
          workspaceRef.current.style.opacity = '1';
        }
        if (dockRef.current) {
          dockRef.current.style.transition = '';
          dockRef.current.style.transform = 'scale(1)';
          dockRef.current.style.opacity = '1';
        }
        if (dotsRef.current) {
          dotsRef.current.style.transition = '';
          dotsRef.current.style.opacity = '1';
        }
        return;
      }

      const clamped = clamp(p, 0, 1);
      const baseBlur = g.homeWallpaperBlur ? 18 : 0;
      const wpBlur = Math.max(baseBlur, animDepth(clamped * 32));
      const wpScale = 1.04 + animDepth(clamped * 0.055);
      const wpBright = 1 - clamped * 0.22;
      const homeFade = clamp(1 - clamped * 1.35, 0, 1);

      if (wpLayerRef.current) {
        wpLayerRef.current.style.transition = 'none';
        wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(${wpScale})`;
        wpLayerRef.current.style.filter = `blur(${wpBlur}px) brightness(${wpBright})`;
      }
      if (workspaceRef.current) {
        workspaceRef.current.style.transition = 'none';
        workspaceRef.current.style.transform = `scale(${1 - animDepth(clamped * 0.12)})`;
        workspaceRef.current.style.opacity = String(homeFade);
      }
      if (dockRef.current) {
        dockRef.current.style.transition = 'none';
        dockRef.current.style.transform = `translate3d(0, ${animDepth(clamped * 16)}px, 0) scale(${1 - animDepth(clamped * 0.12)})`;
        dockRef.current.style.opacity = String(homeFade);
      }
      if (dotsRef.current) {
        dotsRef.current.style.transition = 'none';
        dotsRef.current.style.opacity = String(homeFade);
      }
    };

    applyRecentsMorphRef.current = applyRecentsFrame;
    return recentsMorph.subscribe((frame) => applyRecentsFrame(frame.active, frame.p));
  }, []);

  useLayoutEffect(() => {
    if (!os.isLocked && recentsMorph.state.active && !isEdit && !shadeActive && !appMorph.state.active) {
      applyRecentsMorphRef.current(true, recentsMorph.state.p);
    }
  });

  const applyMorphRef = useRef<(p: number) => void>(() => {});

  // Direct 120Hz Lock -> Home wallpaper & staggered icon emergence driven by ONE unbroken spring (ZERO React re-renders, ZERO teleport on release!)
  useEffect(() => {
    const computeMetrics = () => {
      const screenEl = wpLayerRef.current?.closest('.phone-bezel-inner');
      const sr = screenEl?.getBoundingClientRect();
      if (!sr || sr.width < 10) return;
      const sx = sr.width / 424;
      const sy = sr.height / 924;
      const originX = 212;
      const originY = 260;

      iconMetricsRef.current.clear();
      gridItemsRef.current.forEach((el, key) => {
        if (key === 'p0_flux-clock' && lockLayoutRef.current !== 'stacked') return;
        const r = el.getBoundingClientRect();
        if (r.right < sr.left - 24 || r.left > sr.right + 24) return;
        const cx = (r.left + r.width / 2 - sr.left) / sx;
        const cy = (r.top + r.height / 2 - sr.top) / sy;
        const vx = cx - originX;
        const vy = cy - originY;
        iconMetricsRef.current.set(key, { vx, vy, dist: Math.hypot(vx, vy) });
      });
    };

    const clearInlineMorph = () => {
      const pg = homePageRef.current;
      if (wpLayerRef.current) {
        wpLayerRef.current.style.transition = '';
        wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(1.04)`;
      }
      if (workspaceRef.current) {
        workspaceRef.current.style.transition = '';
        workspaceRef.current.style.opacity = '1';
        workspaceRef.current.style.transform = 'scale(1)';
      }
      if (dockRef.current) {
        dockRef.current.style.transition = '';
        dockRef.current.style.opacity = '1';
        dockRef.current.style.transform = 'scale(1)';
      }
      if (dotsRef.current) {
        dotsRef.current.style.transition = '';
        dotsRef.current.style.opacity = '1';
      }
      gridItemsRef.current.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
      });
      iconMetricsRef.current.clear();
    };

    const applyFrame = (p: number) => {
      if (!isLockedRef.current) return;

      const pg = homePageRef.current;
      if (wpLayerRef.current) {
        wpLayerRef.current.style.transition = 'none';
        wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(${1.06 - p * 0.02})`;
      }

      if (p <= 0.001) {
        if (workspaceRef.current) {
          workspaceRef.current.style.transition = 'none';
          workspaceRef.current.style.opacity = '0';
          workspaceRef.current.style.transform = 'scale(1)';
        }
        if (dockRef.current) {
          dockRef.current.style.transition = 'none';
          dockRef.current.style.opacity = '0';
          dockRef.current.style.transform = 'translate3d(0, 44px, 0) scale(0.94)';
        }
        if (dotsRef.current) {
          dotsRef.current.style.transition = 'none';
          dotsRef.current.style.opacity = '0';
        }
        gridItemsRef.current.forEach((el) => {
          el.style.opacity = '';
          el.style.transform = '';
        });
        iconMetricsRef.current.clear();
        return;
      }

      if (iconMetricsRef.current.size === 0) {
        if (workspaceRef.current) {
          workspaceRef.current.style.transform = 'scale(1)';
        }
        computeMetrics();
      }

      if (workspaceRef.current) {
        workspaceRef.current.style.transition = 'none';
        workspaceRef.current.style.opacity = '1';
        workspaceRef.current.style.transform = 'scale(1)';
      }

      gridItemsRef.current.forEach((el, key) => {
        if (key === 'p0_flux-clock' && lockLayoutRef.current !== 'stacked') return;
        const m = iconMetricsRef.current.get(key);
        if (!m) {
          el.style.opacity = '0';
          return;
        }
        const staggerStart = clamp((0.14 + Math.min(0.18, (m.dist / 480) * 0.18)) * animConfig.get().staggerScale, 0, 0.52);
        const localP = clamp((p - staggerStart) / (1 - staggerStart), 0, 1);
        const eased = 1 - Math.pow(1 - localP, 2.3);
        const alpha = smoothstep(0, 0.54, localP);
        const sc = 1 + (1 - eased) * 0.13;
        const tx = m.vx * 0.12 * (1 - eased);
        const ty = (m.vy * 0.12 + 20) * (1 - eased);
        el.style.opacity = String(alpha);
        el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${sc})`;
      });

      if (dockRef.current) {
        const dockLocal = clamp((p - 0.18) / 0.82, 0, 1);
        const dockEased = 1 - Math.pow(1 - dockLocal, 2.3);
        const dockAlpha = smoothstep(0, 0.50, dockLocal);
        dockRef.current.style.transition = 'none';
        dockRef.current.style.opacity = String(dockAlpha);
        dockRef.current.style.transform = `translate3d(0, ${(1 - dockEased) * 44}px, 0) scale(${0.94 + dockEased * 0.06})`;
      }

      if (dotsRef.current) {
        dotsRef.current.style.transition = 'none';
        dotsRef.current.style.opacity = String(smoothstep(0.28, 0.78, p));
      }
    };

    applyMorphRef.current = applyFrame;
    const unsub = lockMorph.subscribe((frame) => applyFrame(frame.p));
    if (isLockedRef.current) {
      applyFrame(lockMorph.state.p);
    } else {
      clearInlineMorph();
    }
    return unsub;
  }, []);

  // Guard against 1-second clock ticks overwriting live DOM morph styles mid-swipe or mid-spring!
  useLayoutEffect(() => {
    if (os.isLocked && (lockMorph.state.active || lockMorph.state.p > 0.001)) {
      applyMorphRef.current(lockMorph.state.p);
    }
  });

  // Synchronously restore exact resting Home styles before first unlocked paint (every layer is ALREADY at 1.0 -> ZERO jump or flicker!)
  useLayoutEffect(() => {
    if (!os.isLocked) {
      const pg = homePageRef.current;
      if (wpLayerRef.current) {
        wpLayerRef.current.style.transition = '';
        wpLayerRef.current.style.transform = `translate3d(${-pg * 7}px, 0, 0) scale(1.04)`;
      }
      if (workspaceRef.current) {
        workspaceRef.current.style.transition = '';
        workspaceRef.current.style.opacity = '1';
        workspaceRef.current.style.transform = 'scale(1)';
      }
      if (dockRef.current) {
        dockRef.current.style.transition = '';
        dockRef.current.style.opacity = '1';
        dockRef.current.style.transform = 'scale(1)';
      }
      if (dotsRef.current) {
        dotsRef.current.style.transition = '';
        dotsRef.current.style.opacity = '1';
      }
      gridItemsRef.current.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
      });
      iconMetricsRef.current.clear();
    }
  }, [os.isLocked]);

  // Fallback gentle radial wave ONLY for non-drag instant unlocks (e.g., Lock shortcut -> Home)
  useLayoutEffect(() => {
    if (os.unlockSeq === 0) return;
    const originX = 212;
    const originY = 260;
    const screenEl = dockRef.current?.closest('.phone-bezel-inner');
    const sr = screenEl?.getBoundingClientRect();

    gridItemsRef.current.forEach((el, key) => {
      if (!el || !sr || key === 'p0_flux-clock') return;
      const r = el.getBoundingClientRect();
      if (r.right < sr.left - 20 || r.left > sr.right + 20) return;
      const cx = (r.left + r.width / 2 - sr.left) / (sr.width / 424);
      const cy = (r.top + r.height / 2 - sr.top) / (sr.height / 924);
      const vx = cx - originX;
      const vy = cy - originY;
      const dist = Math.hypot(vx, vy);
      el.getAnimations().forEach((a) => a.cancel());
      el.animate(
        [
          { opacity: 0, transform: `translate3d(${vx * 0.16}px, ${vy * 0.16 + 22}px, 0) scale(1.13)` },
          { opacity: 1, offset: 0.45 },
          { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
        ],
        {
          duration: Math.round(520 * animConfig.get().speedScale),
          delay: Math.min(160, Math.round(dist * 0.2 * animConfig.get().staggerScale)),
          easing: 'cubic-bezier(0.22, 1.0, 0.36, 1.0)',
          fill: 'backwards',
        }
      );
    });
  }, [os.unlockSeq]);

  const clearLongPress = () => {
    if (longPressRef.current) {
      window.clearTimeout(longPressRef.current);
      longPressRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!e.isPrimary) return;
    if (os.isLocked || os.lockEditorOpen) return;
    if (os.screenMode !== 'home' && os.screenMode !== 'edit') return;
    if (os.openFolderId || (os.activeAppId && !os.appClosing) || os.ccOpen || os.notifOpen) return;

    const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
    const sr = screenEl?.getBoundingClientRect();
    const relX = sr ? ((e.clientX - sr.left) / sr.width) * 424 : 212;
    const relY = sr ? ((e.clientY - sr.top) / sr.height) * 924 : 450;

    const now = performance.now();
    suppressHomeClickRef.current = false;
    pointerStartRef.current = { active: true, pointerId: e.pointerId, x: e.clientX, y: e.clientY, lastX: e.clientX, lastT: now, vx: 0, vdx: 0, time: now, dir: 'none', relX, relY, scale: sr ? sr.width / 424 : 1 };

    if (os.screenMode === 'home' && relY > 70 && relY < 760) {
      const target = e.target as HTMLElement;
      if (target.dataset.homeBg === 'true') {
        longPressRef.current = window.setTimeout(() => {
          os.setScreenMode('edit');
        }, 520);
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerStartRef.current.active || pointerStartRef.current.time === 0 || e.pointerId !== pointerStartRef.current.pointerId) return;
    if (e.pointerType === 'mouse' && e.buttons !== 1) {
      pointerStartRef.current.active = false;
      pointerStartRef.current.time = 0;
      return;
    }
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;

    if (Math.hypot(dx, dy) > 8) clearLongPress();

    if (pointerStartRef.current.dir === 'none' && Math.hypot(dx, dy) > 10) {
      pointerStartRef.current.dir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v';
      if (pointerStartRef.current.dir === 'h') {
        suppressHomeClickRef.current = true;
        setDraggingH(true);
        try {
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        } catch {
          // Ignore if capture unavailable
        }
      }
    }

    if (pointerStartRef.current.dir === 'h') {
      const now = performance.now();
      const dtMs = Math.max(4, now - pointerStartRef.current.lastT);
      const scale = pointerStartRef.current.scale || 1;
      const instVx = (e.clientX - pointerStartRef.current.lastX) / scale / dtMs;
      pointerStartRef.current.vx = pointerStartRef.current.vx * 0.45 + instVx * 0.55;
      pointerStartRef.current.lastX = e.clientX;
      pointerStartRef.current.lastT = now;

      let vdx = dx / scale;
      if ((os.homePage === 0 && vdx > 0) || (os.homePage === 1 && vdx < 0)) {
        vdx = rubberBand(vdx, 260, 0.36);
      }
      pointerStartRef.current.vdx = vdx;
      setDragX(vdx);
    } else if (pointerStartRef.current.dir === 'v' && !isEdit) {
      if (dy > 14) {
        const p = controlPull(dy, pointerStartRef.current.scale);
        os.setShadeDrag(pointerStartRef.current.relX >= 212 ? 'cc' : 'notif', p);
      } else if (pointerStartRef.current.relY > 892 && dy < -64) {
        // Strictly the thin bottom gesture pill strip below the Dock -> zero phantom Recents!
        pointerStartRef.current.active = false;
        pointerStartRef.current.time = 0;
        os.setShadeDrag('none', 0);
        os.setScreenMode('recents');
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    clearLongPress();
    const dt = Math.max(16, performance.now() - pointerStartRef.current.time);

    if (os.shadeDragType !== 'none') {
      const dy = e.clientY - pointerStartRef.current.y;
      const vy = dy / dt;
      const targetType = os.shadeDragType;
      if (dy / pointerStartRef.current.scale > 96 || vy > 0.42) {
        if (targetType === 'cc') os.setCcOpen(true);
        else os.setNotifOpen(true);
      } else {
        os.setShadeDrag('none', 0);
      }
    } else if (pointerStartRef.current.dir === 'h') {
      const liveVdx = pointerStartRef.current.vdx;
      const liveVx = pointerStartRef.current.vx || liveVdx / dt;
      if (os.homePage === 0 && (liveVdx < -78 || liveVx < -0.32)) {
        os.setHomePage(1);
      } else if (os.homePage === 1 && (liveVdx > 78 || liveVx > 0.32)) {
        os.setHomePage(0);
      }
      window.setTimeout(() => {
        suppressHomeClickRef.current = false;
      }, 80);
    }

    setDraggingH(false);
    setDragX(0);
    pointerStartRef.current.active = false;
    pointerStartRef.current.time = 0;
    pointerStartRef.current.dir = 'none';
    pointerStartRef.current.vdx = 0;
    pointerStartRef.current.vx = 0;
  };

  const registerGridNode = (key: string) => (el: HTMLDivElement | null) => {
    if (el) gridItemsRef.current.set(key, el);
    else gridItemsRef.current.delete(key);
  };

  const renderGridPage = (items: GridPlacement[], pageIdx: 0 | 1) => (
    <div
      data-home-bg="true"
      style={{
        width: '424px', height: '100%', flexShrink: 0,
        paddingTop: '62px', paddingLeft: '18.67px', paddingRight: '18.67px',
        display: 'grid', gridTemplateColumns: 'repeat(4, 96.67px)', gridTemplateRows: 'repeat(7, 96.67px)',
        alignItems: 'center', justifyItems: 'center',
      }}
    >
      {items.map((item) => {
        const key = `p${pageIdx}_${item.refId}`;
        const cellStyle: React.CSSProperties = {
          gridColumn: `${item.col} / span ${item.colSpan ?? 1}`,
          gridRow: `${item.row} / span ${item.rowSpan ?? 1}`,
          width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center',
        };
        if (item.kind === 'clock-widget') {
          return <div key={key} ref={registerGridNode(key)} style={cellStyle}><HomeFluxClockWidget editMode={isEdit} /></div>;
        }
        if (item.kind === 'folder-2x2') {
          return <div key={key} ref={registerGridNode(key)} style={cellStyle}><LargeFolder2x2 folderId={item.refId} pageIdx={pageIdx} editMode={isEdit} /></div>;
        }
        return (
          <div key={key} ref={registerGridNode(key)} style={cellStyle}>
            <AppIcon
              appId={item.refId}
              editMode={isEdit}
              hideWhileOpen
              slotKey={`home:${pageIdx}:${item.refId}`}
              slotKind="home"
              pageIdx={pageIdx}
            />
          </div>
        );
      })}
    </div>
  );

  const trackOffsetX = -os.homePage * 424 + dragX;
  const wpShiftX = -os.homePage * 7 + dragX * 0.018;
  const clampedShadeDrag = Math.min(1, os.shadeDragProgress);
  const shadeBlurPx = os.ccOpen || os.notifOpen ? 34 : clampedShadeDrag * 34;
  const wpBlurPx = Math.max(shadeBlurPx, isRecents ? 30 : isEdit ? 22 : hasAppOpen ? 16 : os.homeWallpaperBlur ? 18 : 0);
  const wpBrightness = os.ccOpen || os.notifOpen ? 0.64 : clampedShadeDrag > 0 ? 1 - clampedShadeDrag * 0.36 : isEdit ? 0.84 : hasAppOpen ? 0.82 : 1;

  return (
    <div
      onClickCapture={(e) => {
        if (suppressHomeClickRef.current) {
          e.preventDefault();
          e.stopPropagation();
          suppressHomeClickRef.current = false;
        }
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ position: 'absolute', inset: 0, zIndex: 100, overflow: 'hidden', touchAction: 'none' }}
    >
      {/* Wallpaper Canvas — exact inset:0 scale(1.04) matches LockScreen 1:1 so ZERO double-mountain ghost ever appears! */}
      <div
        ref={wpLayerRef}
        style={{
          position: 'absolute', inset: 0,
          transform: `translate3d(${wpShiftX}px, 0, 0) scale(${isBlurredBg ? 1.1 : os.isLocked ? 1.06 : 1.04})`,
          filter: `blur(${wpBlurPx}px) brightness(${wpBrightness})`,
          transition: draggingH || os.shadeDragProgress > 0 || os.isLocked ? 'none' : 'transform 260ms var(--coui-ease-move), filter 210ms var(--coui-ease-move)',
          willChange: 'transform, filter',
        }}
      >
        <img src={os.wallpaper.src} alt="" draggable={false} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      </div>

      {/* Exact Edit Mode Top 3 Pills (matching 18_home_edit.png: Группа | Оформление | Готово!) */}
      {isEdit && (
        <div
          style={{
            position: 'absolute', top: '50px', left: '28px', right: '28px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 250,
            animation: 'ccBackdropIn 220ms var(--coui-ease-move) both',
          }}
        >
          <button
            type="button"
            className="cc-glass oplus-pressable"
            onClick={() => os.showToast('Выберите значки для группировки')}
            style={{ height: '36px', padding: '0 16px', borderRadius: '18px', border: 'none', color: '#ffffff', fontSize: '15px', fontWeight: 500, cursor: 'pointer' }}
          >
            Группа
          </button>
          <button
            type="button"
            className="cc-glass oplus-pressable"
            onClick={() => { os.setScreenMode('home'); os.openApp('settings', undefined, 'personalize_icons'); }}
            style={{ height: '36px', padding: '0 18px', borderRadius: '18px', border: 'none', color: '#ffffff', fontSize: '15px', fontWeight: 500, cursor: 'pointer' }}
          >
            Оформление
          </button>
          <button
            type="button"
            className="cc-glass oplus-pressable"
            onClick={() => os.setScreenMode('home')}
            style={{ height: '36px', padding: '0 16px', borderRadius: '18px', border: 'none', color: '#ffffff', fontSize: '15px', fontWeight: 500, cursor: 'pointer' }}
          >
            Готово
          </button>
        </div>
      )}

      {/* Multi-Page Home Workspace */}
      <div
        ref={workspaceRef}
        style={{
          position: 'absolute', inset: 0,
          transform: os.isLocked
            ? 'scale(1)'
            : isEdit
            ? 'scale(0.84) translateY(6px)'
            : hasAppOpen
            ? 'scale(0.88)'
            : isRecents
            ? 'scale(0.86)'
            : shadeActive
            ? `scale(${1 - (os.ccOpen || os.notifOpen ? 0.045 : clampedShadeDrag * 0.045)})`
            : 'scale(1)',
          opacity: os.isLocked ? 0 : isRecents ? 0 : hasAppOpen ? 0.35 : 1,
          transition: os.shadeDragProgress > 0 || os.isLocked ? 'none' : 'transform calc(380ms * var(--anim-speed-scale, 1)) var(--anim-app-open), opacity calc(280ms * var(--anim-speed-scale, 1)) var(--coui-ease)',
          transformOrigin: 'center 46%',
          willChange: 'transform, opacity',
        }}
      >
        <div
          style={{
            display: 'flex', width: '848px', height: '100%',
            transform: `translate3d(${trackOffsetX}px, 0, 0)`,
            transition: draggingH ? 'none' : 'transform calc(380ms * var(--anim-speed-scale, 1)) var(--coui-spring-soft)',
            willChange: 'transform',
          }}
        >
          {renderGridPage(HOME_PAGE_0, 0)}
          {renderGridPage(HOME_PAGE_1, 1)}
        </div>
      </div>

      {/* Page Indicator Dots (stay mounted so Recents 120Hz recede animation fades them smoothly!) */}
      {(
        <div
          ref={dotsRef}
          style={{
            position: 'absolute',
            top: isEdit ? '742px' : '764px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: isEdit ? '7px 14px' : '4px 10px',
            borderRadius: '14px',
            background: isEdit ? 'rgba(90, 94, 120, 0.44)' : 'transparent',
            backdropFilter: isEdit ? 'blur(16px)' : 'none',
            zIndex: 180,
            opacity: os.isLocked || hasAppOpen || isRecents ? 0 : 1,
            pointerEvents: hasAppOpen || isRecents ? 'none' : 'auto',
            transition: os.isLocked ? 'none' : 'all 260ms var(--coui-ease-move)',
          }}
        >
          {([0, 1] as const).map((idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Страница ${idx + 1}`}
              onClick={(e) => { e.stopPropagation(); os.setHomePage(idx); }}
              style={{
                width: '6.8px', height: '6.8px', borderRadius: '50%', border: 'none', padding: 0, cursor: 'pointer',
                background: os.homePage === idx ? '#ffffff' : 'rgba(255, 255, 255, 0.36)',
                transition: 'all 220ms ease',
              }}
            />
          ))}
        </div>
      )}

      {/* Bottom Dock OR Edit Mode 4 Buttons (stay mounted during Recents so 120Hz recede/return animates Dock smoothly!) */}
      {(
        isEdit ? (
          <div
            style={{
              position: 'absolute', left: '16px', right: '16px', bottom: '28px',
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'start', justifyItems: 'center', zIndex: 240,
              animation: 'ccBackdropIn 260ms var(--coui-spring-soft) both',
            }}
          >
            {/* 1. Виджеты (exact stacked card SVG from 18_home_edit.png!) */}
            <button
              type="button"
              onClick={() => os.showToast('Виджет часов Flux уже на главном экране')}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#ffffff', width: '92px' }}
            >
              <div className="cc-glass" style={{ width: '52px', height: '52px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="4" y="4.5" width="16" height="4" rx="1.6" fill="rgba(255,255,255,0.45)" />
                  <rect x="3.5" y="7.5" width="17" height="12" rx="2.8" fill="#ffffff" />
                  <circle cx="8" cy="12" r="1.4" fill="#3a3d4a" />
                  <rect x="11" y="11" width="6.5" height="2" rx="1" fill="#3a3d4a" />
                  <rect x="6.5" y="15" width="11" height="2" rx="1" fill="#3a3d4a" />
                </svg>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 500, textAlign: 'center', lineHeight: 1.2 }}>Виджеты</span>
            </button>

            {/* 2. Обои и стиль (exact 3-card wallpaper icon from 18_home_edit.png!) */}
            <button
              type="button"
              onClick={() => { os.setScreenMode('home'); os.openApp('settings', undefined, 'personalize'); }}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#ffffff', width: '92px' }}
            >
              <div className="cc-glass" style={{ width: '52px', height: '52px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="3.5" y="6.5" width="4" height="11" rx="1.5" fill="rgba(255,255,255,0.55)" />
                  <rect x="16.5" y="6.5" width="4" height="11" rx="1.5" fill="rgba(255,255,255,0.55)" />
                  <rect x="7.5" y="4.5" width="9" height="15" rx="2.4" fill="#ffffff" />
                  <rect x="10.2" y="7.5" width="3.6" height="1.8" rx="0.9" fill="#3a3d4a" />
                </svg>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 500, textAlign: 'center', lineHeight: 1.2 }}>Обои и стиль</span>
            </button>

            {/* 3. Расположение (exact 3D hexagonal cube icon from 18_home_edit.png!) */}
            <button
              type="button"
              onClick={() => { os.setScreenMode('home'); os.openApp('settings', undefined, 'personalize_icons'); }}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#ffffff', width: '92px' }}
            >
              <div className="cc-glass" style={{ width: '52px', height: '52px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M12 3.2L19.6 7.6V16.4L12 20.8L4.4 16.4V7.6L12 3.2Z" fill="rgba(255,255,255,0.45)" />
                  <path d="M12 3.2L19.6 7.6L12 12L4.4 7.6L12 3.2Z" fill="#ffffff" />
                  <path d="M12 12L19.6 7.6V16.4L12 20.8V12Z" fill="rgba(255,255,255,0.75)" />
                  <path d="M12 8.2L15.4 10.2V14.2L12 16.2L8.6 14.2V10.2L12 8.2Z" fill="#2d303c" />
                </svg>
              </div>
              <span style={{ fontSize: '12px', fontWeight: 500, textAlign: 'center', lineHeight: 1.2 }}>Расположение</span>
            </button>

            {/* 4. Настройки главного э... (exact spoked gear icon from 18_home_edit.png!) */}
            <button
              type="button"
              onClick={() => { os.setScreenMode('home'); os.openApp('settings', undefined, 'personalize_home'); }}
              className="oplus-pressable"
              style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#ffffff', width: '92px' }}
            >
              <div className="cc-glass" style={{ width: '52px', height: '52px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SystemIcon name="settingsGear" size={24} color="#ffffff" />
              </div>
              <span style={{ fontSize: '11.5px', fontWeight: 500, textAlign: 'center', lineHeight: 1.18 }}>Настройки главного э...</span>
            </button>
          </div>
        ) : (
          <div
            ref={dockRef}
            className="coloros-dock"
            style={{
              position: 'absolute', left: '16px', right: '16px', bottom: '22px', height: '94px', padding: '0 14px',
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', alignItems: 'center', justifyItems: 'center', zIndex: 190,
              opacity: os.isLocked ? 0 : hasAppOpen || isRecents ? 0 : 1,
              pointerEvents: isRecents ? 'none' : 'auto',
              transform: os.isLocked
                ? 'translate3d(0, 44px, 0) scale(0.94)'
                : hasAppOpen || isRecents
                ? 'scale(0.88) translateY(16px)'
                : 'scale(1)',
              transition: os.isLocked ? 'none' : 'opacity 240ms ease, transform 360ms var(--anim-app-open)',
            }}
          >
            {DOCK_APPS.map((aid) => (
              <AppIcon
                key={aid}
                appId={aid}
                size={Math.min(66, Math.max(54, os.iconSize))}
                showLabel={false}
                hideWhileOpen
                slotKey={`dock:${aid}`}
                slotKind="dock"
                pageIdx={null}
              />
            ))}
          </div>
        )
      )}

      <OpenFolderOverlay />
    </div>
  );
};
