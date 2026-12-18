import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { SystemNotification } from '../data/osData';
import { StatusBar } from './StatusBar';
import { clamp, rubberBand } from '../engine/spring';
import { smoothstep } from '../engine/lockMorph';
import { createCouiSpring, setCouiSpringTarget, stepCouiSpring, CouiSpringState } from '../engine/couiSpring';
import { shadeStatusHandoff } from '../engine/shadeStatusHandoff';
import { animResp, animBounce, animStagger, animDepth } from '../engine/animConfig';

// Crisp ColorOS 17 Notification App Icons (exact 1:1 visual language from 05_notifications.png — zero emojis!)
const NotificationAppIcon: React.FC<{ n: SystemNotification }> = ({ n }) => {
  const renderGlyph = () => {
    switch (n.iconType) {
      case 'messages':
        return (
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <path
              d="M7 11.5C7 8.46 9.46 6 12.5 6H23.5C26.54 6 29 8.46 29 11.5V20.5C29 23.54 26.54 26 23.5 26H16.4L11.2 30.2C10.55 30.72 9.6 30.26 9.6 29.43V26C8.1 25.25 7 23.75 7 22V11.5Z"
              fill="#8fb7ff"
            />
            <rect x="12.2" y="13.2" width="11.6" height="2.2" rx="1.1" fill="rgba(26, 36, 72, 0.36)" />
            <rect x="12.2" y="17.6" width="8.0" height="2.2" rx="1.1" fill="rgba(26, 36, 72, 0.36)" />
          </svg>
        );
      case 'mail':
        return (
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <path
              d="M6.5 11.5C6.5 9.84 7.84 8.5 9.5 8.5H26.5C28.16 8.5 29.5 9.84 29.5 11.5V24.5C29.5 26.16 28.16 27.5 26.5 27.5H9.5C7.84 27.5 6.5 26.16 6.5 24.5V11.5Z"
              stroke="#a8bcff"
              strokeWidth="2.5"
              fill="rgba(168, 188, 255, 0.14)"
            />
            <path
              d="M8.5 11.2L18 19.2L27.5 11.2"
              stroke="#c4d3ff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'weather':
        return (
          <img
            src="assets/icons/classic/weather.webp"
            alt=""
            draggable={false}
            style={{ width: '34px', height: '34px', borderRadius: '10px', objectFit: 'cover', display: 'block' }}
          />
        );
      case 'security':
        return (
          <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
            <path
              d="M18 4.8L29.2 9.4V17.4C29.2 24.4 24.45 29.95 18 32C11.55 29.95 6.8 24.4 6.8 17.4V9.4L18 4.8Z"
              stroke="#ffffff"
              strokeWidth="2.2"
              fill="rgba(255,255,255,0.14)"
              strokeLinejoin="round"
            />
            <path d="M18 6V18H8V10.1L18 6Z" fill="#ffffff" fillOpacity="0.92" />
            <path d="M18 18H28C27.7 23.6 23.6 28.4 18 30.6V18Z" fill="#ffffff" fillOpacity="0.92" />
          </svg>
        );
      case 'battery':
        return (
          <div
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              background: 'linear-gradient(145deg, #27c85c 0%, #179b44 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.28)',
            }}
          >
            <svg width="17" height="17" viewBox="0 0 16 16" fill="#ffffff">
              <path d="M9.4 1.2L3.6 9.1H7.7L6.5 14.8L12.4 6.9H8.3L9.4 1.2Z" />
            </svg>
          </div>
        );
      default:
        return (
          <img
            src="assets/icons/classic/settings.webp"
            alt=""
            draggable={false}
            style={{ width: '34px', height: '34px', borderRadius: '10px', objectFit: 'cover', display: 'block' }}
          />
        );
    }
  };

  return (
    <div style={{ position: 'relative', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      {renderGlyph()}
      {n.groupCount && n.groupCount > 1 && (
        <div
          style={{
            position: 'absolute',
            top: '-2px',
            right: '-3px',
            minWidth: '17px',
            height: '17px',
            padding: '0 4px',
            borderRadius: '9px',
            background: 'rgba(26, 28, 38, 0.90)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            color: '#ffffff',
            fontSize: '11px',
            fontWeight: 600,
            lineHeight: '15px',
            textAlign: 'center',
            fontVariantNumeric: 'tabular-nums',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
          }}
        >
          {n.groupCount}
        </div>
      )}
    </div>
  );
};

// Tiny crisp contact avatar circle for grouped Messages rows (matches 05_notifications.png!)
const ContactRowAvatar: React.FC = () => (
  <span
    style={{
      width: '17px',
      height: '17px',
      borderRadius: '50%',
      background: 'rgba(255, 255, 255, 0.22)',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <svg width="11" height="11" viewBox="0 0 16 16" fill="rgba(255, 255, 255, 0.85)">
      <circle cx="8" cy="5.4" r="2.7" />
      <path d="M3.2 13.4C3.6 10.9 5.5 9.5 8 9.5C10.5 9.5 12.4 10.9 12.8 13.4H3.2Z" />
    </svg>
  </span>
);

// Individual swipe-to-dismiss + expandable ColorOS 17 frosted glass notification card
const NotificationCard: React.FC<{
  n: SystemNotification;
  expanded: boolean;
  onToggleExpand: () => void;
  onDismiss: () => void;
  onOpenTarget: () => void;
  onAction: (action: string) => void;
}> = ({ n, expanded, onToggleExpand, onDismiss, onOpenTarget, onAction }) => {
  const [swipeX, setSwipeX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const [dismissingDir, setDismissingDir] = useState<0 | 1 | -1>(0);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, t: 0, locked: 'none' as 'none' | 'h' | 'v', moved: false });

  const handleCardDown = (e: React.PointerEvent) => {
    dragRef.current = { active: true, startX: e.clientX, startY: e.clientY, t: performance.now(), locked: 'none', moved: false };
  };

  const handleCardMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (d.locked === 'none' && Math.hypot(dx, dy) > 8) {
      d.locked = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'h' : 'v';
      if (d.locked === 'h') {
        d.moved = true;
        setSwiping(true);
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      }
    }
    if (d.locked === 'h') {
      e.stopPropagation();
      setSwipeX(dx);
    }
  };

  const handleCardUp = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    if (d.locked === 'h') {
      e.stopPropagation();
      const dx = e.clientX - d.startX;
      const dt = Math.max(16, performance.now() - d.t);
      const vx = dx / dt;
      setSwiping(false);
      if (Math.abs(dx) > 105 || Math.abs(vx) > 0.55) {
        const dir: 1 | -1 = dx >= 0 ? 1 : -1;
        setDismissingDir(dir);
        window.setTimeout(onDismiss, 230);
      } else {
        setSwipeX(0);
      }
    }
  };

  const tx = dismissingDir !== 0 ? dismissingDir * 420 : swipeX;
  const cardOpacity = dismissingDir !== 0 ? 0 : clamp(1 - Math.abs(swipeX) / 290, 0.2, 1);

  return (
    <div
      data-no-drag-scroll="true"
      onPointerDown={handleCardDown}
      onPointerMove={handleCardMove}
      onPointerUp={handleCardUp}
      onPointerCancel={handleCardUp}
      onClick={() => {
        if (dragRef.current.moved) {
          dragRef.current.moved = false;
          return;
        }
        onToggleExpand();
      }}
      style={{
        borderRadius: '26px',
        background: 'rgba(104, 108, 138, 0.34)',
        backdropFilter: 'blur(28px) saturate(1.42)',
        WebkitBackdropFilter: 'blur(28px) saturate(1.42)',
        boxShadow: 'inset 0 0.7px 0.9px rgba(255, 255, 255, 0.17), 0 4px 18px rgba(0, 0, 0, 0.14)',
        padding: '13px 15px 13px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: expanded ? '10px' : '0px',
        cursor: 'pointer',
        transform: `translate3d(${tx}px, 0, 0)`,
        opacity: cardOpacity,
        transition: swiping
          ? 'none'
          : 'transform 300ms var(--coui-spring-soft), opacity 220ms ease',
        willChange: 'transform, opacity',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: n.groupLines && !expanded ? 'center' : 'flex-start', gap: '12px' }}>
        <div style={{ paddingTop: n.groupLines && !expanded ? '0px' : '2px' }}>
          <NotificationAppIcon n={n} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Grouped multi-line card layout (Messages / Mail style from 05_notifications.png!) */}
          {n.groupLines && n.groupLines.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: expanded ? '8px' : '5px' }}>
              {n.groupLines.map((line, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: expanded ? 'flex-start' : 'center',
                    justifyContent: 'space-between',
                    gap: '6px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: expanded ? 'flex-start' : 'center',
                      gap: '7px',
                      minWidth: 0,
                      flex: 1,
                    }}
                  >
                    {line.showAvatar && (
                      <div style={{ paddingTop: expanded ? '2px' : '0px' }}>
                        <ContactRowAvatar />
                      </div>
                    )}
                    <div
                      style={{
                        fontSize: '14px',
                        lineHeight: 1.32,
                        color: 'rgba(255, 255, 255, 0.86)',
                        overflow: expanded ? 'visible' : 'hidden',
                        textOverflow: expanded ? 'clip' : 'ellipsis',
                        whiteSpace: expanded ? 'normal' : 'nowrap',
                        minWidth: 0,
                      }}
                    >
                      <span style={{ fontWeight: 600, color: '#ffffff', marginRight: '5px' }}>{line.sender}</span>
                      <span>{line.text}</span>
                    </div>
                  </div>

                  {idx === 0 && (
                    <button
                      type="button"
                      aria-label={expanded ? 'Свернуть' : 'Развернуть'}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleExpand();
                      }}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'rgba(255, 255, 255, 0.66)',
                        fontSize: '12px',
                        fontWeight: 400,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        flexShrink: 0,
                        cursor: 'pointer',
                        padding: '0 2px',
                      }}
                    >
                      <span>{n.time}</span>
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 16 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 220ms var(--coui-ease-move)',
                        }}
                      >
                        <path d="M3.5 6L8 10.5L12.5 6" />
                      </svg>
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* Single rich notification card layout (05_notifications.png!) */
            <>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '2px' }}>
                <span
                  style={{
                    fontSize: '14.8px',
                    fontWeight: 600,
                    color: '#ffffff',
                    letterSpacing: '-0.15px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {n.title}
                </span>
                <button
                  type="button"
                  aria-label={expanded ? 'Свернуть' : 'Развернуть'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleExpand();
                  }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255, 255, 255, 0.66)',
                    fontSize: '12px',
                    fontWeight: 400,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    flexShrink: 0,
                    cursor: 'pointer',
                    padding: '0 2px',
                  }}
                >
                  <span>{n.time}</span>
                  <svg
                    width="11"
                    height="11"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 220ms var(--coui-ease-move)',
                    }}
                  >
                    <path d="M3.5 6L8 10.5L12.5 6" />
                  </svg>
                </button>
              </div>
              <div
                style={{
                  fontSize: '13.8px',
                  lineHeight: 1.34,
                  color: 'rgba(255, 255, 255, 0.84)',
                  display: '-webkit-box',
                  WebkitLineClamp: expanded ? 6 : 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {n.body}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Expanded ColorOS 17 quick actions row */}
      {expanded && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            paddingLeft: '50px',
            paddingTop: '2px',
          }}
        >
          {(n.actions ?? ['Открыть']).map((act) => (
            <button
              key={act}
              type="button"
              className="oplus-pressable"
              onClick={(e) => {
                e.stopPropagation();
                if (act === 'Открыть' || act === 'Настройки батареи' || act === 'Прогноз на неделю' || act === 'Подробнее') {
                  onOpenTarget();
                } else {
                  onAction(act);
                }
              }}
              style={{
                border: 'none',
                borderRadius: '14px',
                padding: '6px 12px',
                background: 'rgba(255, 255, 255, 0.14)',
                color: '#ffffff',
                fontSize: '12.5px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              {act}
            </button>
          ))}
          <button
            type="button"
            className="oplus-pressable"
            onClick={(e) => {
              e.stopPropagation();
              setDismissingDir(1);
              window.setTimeout(onDismiss, 210);
            }}
            style={{
              border: 'none',
              borderRadius: '14px',
              padding: '6px 12px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: 'rgba(255, 255, 255, 0.78)',
              fontSize: '12.5px',
              fontWeight: 500,
              cursor: 'pointer',
              marginLeft: 'auto',
            }}
          >
            Скрыть
          </button>
        </div>
      )}
    </div>
  );
};

// Exact ColorOS 17 Notification Shade Clock Transition Constants
// Derived from OnePlus Nord 6 SystemUI.apk (OplusQSFakeStatusController / OplusQSSimpleHeader / SeparateQSFakeStatusController):
//   - Small StatusBar clock: left=24px, centerY=27.5px, fontSize=14.6px, color=#ffffff
//   - Big NotificationShade clock: left=24px, top=66.5px (46.5 + 18 date + 2 gap), height=46px, fontSize=43px, Red '1'=#e0202e
//   - Embedded notif-header row: top=122.5px, height=24px (centerY=134.5px) -> glides down from StatusBar centerY=27.5px (dy=-107px)
const CLOCK_SCALE_MIN = 14.6 / 43; // 0.33953 -> exact 14.6px StatusBar clock match
const CLOCK_DY_START = 27.5 - (66.5 + (46 * CLOCK_SCALE_MIN) / 2); // -46.81px -> exact vertical center 27.5px
const STATUS_ROW_DY_START = 27.5 - (122.5 + 12); // -107.0px -> exact right-cluster handoff
const MAX_ANIM_CARDS = 8;

// Authentic 1:1 ColorOS 17 Notification Shade (exact pixel layout + 120Hz COUISpringForce Clock Transition!)
export const NotificationShade: React.FC = () => {
  const os = useOS();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [clearingAll, setClearingAll] = useState(false);
  const [dismissDragY, setDismissDragY] = useState(0);
  const [dismissDragging, setDismissDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const scrollListRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const statusRowRef = useRef<HTMLDivElement>(null);
  const clearBtnRef = useRef<HTMLButtonElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);

  const fracSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.33, 0.04));
  const clockSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.35, 0.07));
  const blurSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.44, 0));
  const overSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.36, 0.16));
  const clearSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.32, 0.10));
  const cardSpringsRef = useRef<CouiSpringState[]>(
    Array.from({ length: MAX_ANIM_CARDS }, (_, i) =>
      createCouiSpring(0, 0.34 + i * 0.035, 0.11)
    )
  );

  const swipeStartRef = useRef(1);
  const startRef = useRef({
    x: 0,
    y: 0,
    t: 0,
    active: false,
    axis: 'none' as 'none' | 'h' | 'v',
    canPullDownStretch: false,
  });

  const pullingIn = os.shadeDragType === 'notif' && os.shadeDragProgress > 0;
  const drag = pullingIn ? os.shadeDragProgress : 0;
  const blocked = os.ccOpen || os.displayPower !== 'on';
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLockedRef = useRef(os.isLocked);
  isLockedRef.current = os.isLocked;
  const redOneEnabledRef = useRef(os.redOneEnabled);
  redOneEnabledRef.current = os.redOneEnabled;

  const [hh, mm] = os.timeStr.split(':');

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const cardEls = Array.from(root.querySelectorAll<HTMLElement>('[data-notif-card]')).map((el) => ({
      el,
      index: Math.min(MAX_ANIM_CARDS - 1, Number(el.dataset.notifCard) || 0),
    }));
    const redOneEls = Array.from(root.querySelectorAll<HTMLElement>('[data-notif-red-one="true"]'));
    const carrierEl = root.querySelector<HTMLElement>('[data-notif-carrier="true"]');

    const applyDOM = () => {
      const f = clamp(fracSpringRef.current.value, 0, 1.08);
      const clockF = clamp(clockSpringRef.current.value, 0, 1.12);
      const bRaw = clamp(blurSpringRef.current.value, 0, 1);
      // Match ColorOS 17 blurFraction curve (reaches peak blur at 0.86 raw fraction)
      const blurFrac = clamp(bRaw / 0.86, 0, 1);
      const blurSmooth = 1 - (1 - blurFrac) * (1 - blurFrac);
      const overPx = overSpringRef.current.value;
      const locked = isLockedRef.current;

      const isVisibleNow =
        (!blocked && (os.notifOpen || drag > 0)) ||
        f > 0.012 ||
        clockF > 0.012 ||
        bRaw > 0.012;

      // Exact 0ms handoff with global StatusBar: hide global StatusBar the instant our morph clock appears,
      // and release it ONLY once our morph clock finishes gliding all the way back up!
      shadeStatusHandoff.setCapturedByNotif(!blocked && !locked && isVisibleNow);

      root.style.visibility = isVisibleNow ? 'visible' : 'hidden';
      root.style.backgroundColor = `rgba(10, 12, 24, ${(0.40 * blurSmooth).toFixed(4)})`;
      root.style.backdropFilter = isVisibleNow
        ? `blur(${animDepth(40 * blurSmooth).toFixed(2)}px) saturate(${(1 + 0.48 * blurSmooth).toFixed(3)})`
        : 'none';
      (root.style as unknown as Record<string, string>).webkitBackdropFilter = root.style.backdropFilter;

      // 1) CLOCK TRANSITION (StatusBar 14.6px @ y=27.5px <-> Big Shade Clock 43px @ top=66.5px + Red '1' bloom!)
      const clockEl = clockRef.current;
      if (clockEl) {
        if (locked) {
          const op = smoothstep(0.06, 0.55, clockF);
          const sc = 0.72 + 0.28 * clockF;
          const dy = -(1 - clockF) * 24 + overPx * 0.16;
          clockEl.style.opacity = op.toFixed(4);
          clockEl.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
        } else {
          const sc = CLOCK_SCALE_MIN + (1 - CLOCK_SCALE_MIN) * clockF;
          const dy = (1 - clockF) * CLOCK_DY_START + overPx * 0.16;
          clockEl.style.opacity = isVisibleNow ? '1' : '0';
          clockEl.style.transform =
            Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008
              ? 'none'
              : `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
        }

        // Smoothly bloom OnePlus Red '1' (#ffffff -> #e0202e) as clock expands, and fade back to pure white before landing in StatusBar!
        if (redOneEls.length > 0) {
          const redT = redOneEnabledRef.current
            ? locked
              ? 1
              : smoothstep(0.16, 0.72, clockF)
            : 0;
          const r = Math.round(255 + (224 - 255) * redT);
          const g = Math.round(255 + (32 - 255) * redT);
          const b = Math.round(255 + (46 - 255) * redT);
          const col = `rgb(${r}, ${g}, ${b})`;
          for (const el of redOneEls) {
            el.style.color = col;
          }
        }
      }

      // 2) DATE ROW (rides strictly above the morphing clock and fades in once clock clears the status bar -> 0px overlap at every frame!)
      const dateEl = dateRef.current;
      if (dateEl) {
        const dp = smoothstep(0.46, 0.90, clockF);
        const clockBaseDy = locked ? -(1 - clockF) * 24 : (1 - clockF) * CLOCK_DY_START;
        const dy = clockBaseDy - (1 - dp) * 6 + overPx * 0.08;
        const sc = 0.90 + 0.10 * dp;
        dateEl.style.opacity = dp.toFixed(4);
        dateEl.style.visibility = dp > 0.006 ? 'visible' : 'hidden';
        dateEl.style.transform =
          Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008
            ? 'none'
            : `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      // 3) TOP-RIGHT BELL+GEAR BUTTON (enters only after gliding right status icons clear top=46.5px!)
      const bellEl = bellRef.current;
      if (bellEl) {
        const bp = smoothstep(0.40, 0.82, f);
        const dy = -(1 - bp) * 10 + overPx * 0.06;
        const sc = 0.76 + 0.24 * bp;
        bellEl.style.opacity = bp.toFixed(4);
        bellEl.style.visibility = bp > 0.006 ? 'visible' : 'hidden';
        bellEl.style.transform =
          Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008
            ? 'none'
            : `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      // 4) SEAMLESS STATUS ROW (Right icons glide unbroken from y=27.5px -> 134.5px; Mega5G fades in cleanly once below clock!)
      const stEl = statusRowRef.current;
      if (stEl) {
        const stF = clamp(f, 0, 1);
        const dy = (1 - stF) * STATUS_ROW_DY_START + overPx * 0.24;
        const rowOp = locked ? smoothstep(0.12, 0.55, stF) : isVisibleNow ? 1 : 0;
        stEl.style.opacity = rowOp.toFixed(4);
        stEl.style.visibility = rowOp > 0.008 ? 'visible' : 'hidden';
        stEl.style.transform = Math.abs(dy) < 0.08 ? 'none' : `translate3d(0, ${dy.toFixed(2)}px, 0)`;
      }
      if (carrierEl) {
        const carrierOp = locked ? 1 : smoothstep(0.36, 0.76, f);
        carrierEl.style.opacity = carrierOp.toFixed(4);
      }

      // 5) STAGGERED NOTIFICATION CARDS + ELASTIC STRETCH
      for (const { el, index } of cardEls) {
        const cv = clamp(cardSpringsRef.current[index].value, 0, 1.15);
        const op = clamp(cv * 1.45, 0, 1);
        const sc = 0.86 + 0.14 * cv;
        const dy = -(1 - cv) * (34 + index * 10) + overPx * (0.34 + index * 0.09);
        el.style.opacity = op.toFixed(4);
        el.style.visibility = op > 0.005 ? 'visible' : 'hidden';
        el.style.transform =
          Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008
            ? 'none'
            : `translate3d(0, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }

      if (emptyRef.current) {
        const ev = smoothstep(0.28, 0.78, f);
        emptyRef.current.style.opacity = ev.toFixed(4);
        emptyRef.current.style.transform = `translate3d(0, calc(-50% + ${(-(1 - ev) * 18 + overPx * 0.35).toFixed(2)}px), 0)`;
      }

      // 6) CLEAR-ALL PILL BUTTON
      const clearEl = clearBtnRef.current;
      if (clearEl) {
        const clV = clamp(clearSpringRef.current.value, 0, 1.14);
        const op = clamp(clV * 1.5, 0, 1);
        const sc = 0.80 + 0.20 * clV;
        const dy = -(1 - clV) * 18 + Math.min(28, overPx * 0.45);
        clearEl.style.opacity = op.toFixed(4);
        clearEl.style.visibility = op > 0.005 ? 'visible' : 'hidden';
        clearEl.style.transform = `translate3d(-50%, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
      }
    };

    const snapAll = (v: number) => {
      fracSpringRef.current.value = v;
      fracSpringRef.current.target = v;
      fracSpringRef.current.velocity = 0;
      clockSpringRef.current.value = v;
      clockSpringRef.current.target = v;
      clockSpringRef.current.velocity = 0;
      blurSpringRef.current.value = v;
      blurSpringRef.current.target = v;
      blurSpringRef.current.velocity = 0;
      overSpringRef.current.value = 0;
      overSpringRef.current.target = 0;
      overSpringRef.current.velocity = 0;
      clearSpringRef.current.value = v;
      clearSpringRef.current.target = v;
      clearSpringRef.current.velocity = 0;
      for (let i = 0; i < MAX_ANIM_CARDS; i++) {
        cardSpringsRef.current[i].value = v;
        cardSpringsRef.current[i].target = v;
        cardSpringsRef.current[i].velocity = 0;
      }
      applyDOM();
    };

    if (blocked || reduceMotion) {
      snapAll(!blocked && os.notifOpen ? 1 : 0);
      return;
    }

    const isInteractivePull = drag > 0;
    const isInteractiveDismiss = dismissDragging;

    if (isInteractivePull) {
      const fGoal = clamp(drag, 0, 1);
      const overGoal = drag > 1 ? rubberBand((drag - 1) * 260, 62, 0.34) : 0;
      setCouiSpringTarget(fracSpringRef.current, fGoal, 0.08, 0);
      setCouiSpringTarget(clockSpringRef.current, fGoal, 0.09, 0);
      setCouiSpringTarget(blurSpringRef.current, fGoal, 0.12, 0);
      setCouiSpringTarget(overSpringRef.current, overGoal, 0.10, 0);
    } else if (isInteractiveDismiss) {
      if (dismissDragY < 0) {
        const fGoal = clamp(swipeStartRef.current + dismissDragY / 260, 0, 1);
        setCouiSpringTarget(fracSpringRef.current, fGoal, 0.07, 0);
        setCouiSpringTarget(clockSpringRef.current, fGoal, 0.08, 0);
        setCouiSpringTarget(blurSpringRef.current, fGoal, 0.10, 0);
        setCouiSpringTarget(overSpringRef.current, 0, 0.12, 0);
      } else {
        const overGoal = rubberBand(dismissDragY * 0.9, 64, 0.34);
        setCouiSpringTarget(fracSpringRef.current, 1, 0.12, 0);
        setCouiSpringTarget(clockSpringRef.current, 1, 0.12, 0);
        setCouiSpringTarget(blurSpringRef.current, 1, 0.15, 0);
        setCouiSpringTarget(overSpringRef.current, overGoal, 0.09, 0);
      }
    } else if (os.notifOpen) {
      setCouiSpringTarget(fracSpringRef.current, 1, animResp(0.33, 0.14, 0.70), animBounce(0.04, 0.22));
      setCouiSpringTarget(clockSpringRef.current, 1, animResp(0.35, 0.15, 0.72), animBounce(0.07, 0.28));
      setCouiSpringTarget(blurSpringRef.current, 1, animResp(0.44, 0.16, 0.82), 0);
      setCouiSpringTarget(overSpringRef.current, 0, animResp(0.36, 0.14, 0.70), animBounce(0.16, 0.38));
    } else {
      // Snappy unified ColorOS 17 close -> clock glides cleanly back up into StatusBar!
      setCouiSpringTarget(fracSpringRef.current, 0, animResp(0.18, 0.09, 0.38), 0);
      setCouiSpringTarget(clockSpringRef.current, 0, animResp(0.19, 0.09, 0.40), 0);
      setCouiSpringTarget(blurSpringRef.current, 0, animResp(0.19, 0.09, 0.40), 0);
      setCouiSpringTarget(overSpringRef.current, 0, animResp(0.14, 0.08, 0.32), 0);
    }

    const updateCardTargets = (fCur: number) => {
      const closingFast = !os.notifOpen && !isInteractivePull && !isInteractiveDismiss;
      for (let i = 0; i < MAX_ANIM_CARDS; i++) {
        const thresh = animStagger(0.10 + i * 0.07);
        const target = closingFast
          ? 0
          : isInteractivePull || isInteractiveDismiss
          ? fCur >= thresh
            ? 1
            : 0
          : os.notifOpen
          ? fCur >= thresh || fCur > 0.48
            ? 1
            : 0
          : 0;
        const openResp = animResp(0.34 + i * animStagger(0.035), 0.13, 0.82);
        const closeResp = animResp(0.14 + i * 0.01, 0.07, 0.34);
        setCouiSpringTarget(
          cardSpringsRef.current[i],
          target,
          target > 0.5 ? openResp : closeResp,
          target > 0.5 ? animBounce(0.11, 0.36) : 0
        );
      }
      const clearThresh = animStagger(0.34);
      const clearTarget = closingFast
        ? 0
        : isInteractivePull || isInteractiveDismiss
        ? fCur >= clearThresh
          ? 1
          : 0
        : os.notifOpen
        ? fCur >= clearThresh || fCur > 0.5
          ? 1
          : 0
        : 0;
      setCouiSpringTarget(
        clearSpringRef.current,
        clearTarget,
        clearTarget > 0.5 ? animResp(0.32, 0.13, 0.72) : animResp(0.14, 0.07, 0.32),
        clearTarget > 0.5 ? animBounce(0.10, 0.34) : 0
      );
    };

    updateCardTargets(fracSpringRef.current.value);
    applyDOM();

    let rafId = 0;
    let lastT = performance.now();

    const tick = (now: number) => {
      const dtSec = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;

      const closingMode = !os.notifOpen && !isInteractivePull && !isInteractiveDismiss;
      const prec = closingMode ? 0.005 : 0.0015;

      let moving = false;
      if (stepCouiSpring(fracSpringRef.current, dtSec, prec)) moving = true;
      if (stepCouiSpring(clockSpringRef.current, dtSec, prec)) moving = true;
      if (stepCouiSpring(blurSpringRef.current, dtSec, prec)) moving = true;
      if (stepCouiSpring(overSpringRef.current, dtSec, 0.08)) moving = true;

      updateCardTargets(fracSpringRef.current.value);

      for (let i = 0; i < MAX_ANIM_CARDS; i++) {
        if (stepCouiSpring(cardSpringsRef.current[i], dtSec, prec)) moving = true;
      }
      if (stepCouiSpring(clearSpringRef.current, dtSec, prec)) moving = true;

      applyDOM();

      if (moving) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [os.notifOpen, drag, dismissDragging, dismissDragY, blocked, reduceMotion, os.notifications.length, os.timeStr, os.redOneEnabled]);

  useEffect(() => {
    return () => {
      shadeStatusHandoff.setCapturedByNotif(false);
    };
  }, []);

  const handleDown = (e: React.PointerEvent) => {
    if (!os.notifOpen) return;
    const atTop = !scrollListRef.current || scrollListRef.current.scrollTop <= 1;
    startRef.current = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      active: true,
      axis: 'none',
      canPullDownStretch: atTop,
    };
  };

  const handleMove = (e: React.PointerEvent) => {
    const s = startRef.current;
    if (!s.active) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (s.axis === 'none' && Math.hypot(dx, dy) > 12) {
      s.axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'h' : 'v';
      if (s.axis === 'v' && (dy < 0 || s.canPullDownStretch)) {
        swipeStartRef.current = fracSpringRef.current.value;
        setDismissDragging(true);
      }
    }
    if (s.axis === 'v' && (dy < -4 || (dy > 4 && s.canPullDownStretch))) {
      setDismissDragY(dy);
    }
  };

  const handleUp = (e: React.PointerEvent) => {
    const s = startRef.current;
    if (!s.active) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const dt = Math.max(16, performance.now() - s.t);
    const vy = dy / dt;
    if (s.axis === 'h' && dx < -78) {
      // Split-shade swipe left -> switch directly to Control Center!
      os.setCcOpen(true);
    } else if (dismissDragging && (dy < -58 || vy < -0.45)) {
      os.setNotifOpen(false);
    }
    setDismissDragging(false);
    setDismissDragY(0);
    s.active = false;
    s.axis = 'none';
  };

  const handleClearAll = () => {
    if (clearingAll || os.notifications.length === 0) return;
    setClearingAll(true);
    window.setTimeout(() => {
      os.clearAllNotifications();
      setExpandedId(null);
      setClearingAll(false);
    }, 240);
  };

  return (
    <div
      ref={rootRef}
      data-notif-shade="true"
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 750,
        visibility: 'hidden',
        pointerEvents: os.notifOpen ? 'auto' : 'none',
        touchAction: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Exact ColorOS 17 Notification Header (Seamless Clock Morph + Gliding Status Row!) */}
        <div style={{ padding: '46.5px 24px 12px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div
              onClick={() => {
                os.setNotifOpen(false);
                os.openApp('clock');
              }}
              style={{ cursor: 'pointer' }}
            >
              <div
                ref={dateRef}
                data-notif-date="true"
                style={{
                  height: '18px',
                  lineHeight: '18px',
                  fontSize: '15px',
                  fontWeight: 500,
                  color: '#ffffff',
                  letterSpacing: '-0.1px',
                  transformOrigin: 'left bottom',
                  willChange: 'transform, opacity',
                }}
              >
                {os.notifDateStr}
              </div>
              <div
                ref={clockRef}
                data-notif-clock="true"
                style={{
                  height: '46px',
                  lineHeight: '46px',
                  fontSize: '43px',
                  fontWeight: 600,
                  letterSpacing: '-1.2px',
                  marginTop: '2px',
                  fontVariantNumeric: 'tabular-nums',
                  color: '#ffffff',
                  display: 'inline-block',
                  transformOrigin: 'left top',
                  willChange: 'transform, opacity',
                }}
              >
                {hh.split('').map((ch, idx) => (
                  <span
                    key={`h${idx}`}
                    data-notif-red-one={os.redOneEnabled && ch === '1' ? 'true' : undefined}
                    style={{ color: os.redOneEnabled && ch === '1' ? '#e0202e' : '#ffffff' }}
                  >
                    {ch}
                  </span>
                ))}
                <span>:</span>
                <span>{mm}</span>
              </div>
            </div>

            {/* Exact Top-Right Notification Settings Circular Bell+Gear Button */}
            <button
              ref={bellRef}
              data-notif-bell="true"
              type="button"
              aria-label="Настройки уведомлений"
              className="oplus-pressable"
              onClick={(e) => {
                e.stopPropagation();
                os.setNotifOpen(false);
                os.openApp('settings', undefined, 'main');
              }}
              style={{
                width: '39.5px',
                height: '39.5px',
                borderRadius: '50%',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.22)',
                backdropFilter: 'blur(22px)',
                WebkitBackdropFilter: 'blur(22px)',
                boxShadow: 'inset 0 0.6px 0.8px rgba(255, 255, 255, 0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#ffffff',
                transformOrigin: 'center center',
                willChange: 'transform, opacity',
              }}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                {/* Crisp notification bell */}
                <path
                  d="M11.2 4.2C8.1 4.6 5.8 7.2 5.8 10.4V14.4L4.2 16.5C3.8 17 4.15 17.8 4.8 17.8H17.6C18.25 17.8 18.6 17 18.2 16.5L16.6 14.4V12.8"
                  fill="#ffffff"
                  fillOpacity="0.95"
                />
                <path d="M9.3 18.8C9.6 20 10.7 20.8 11.9 20.8C13.1 20.8 14.2 20 14.5 18.8H9.3Z" fill="#ffffff" fillOpacity="0.95" />
                {/* Tiny settings gear badge at top-right */}
                <circle cx="17.2" cy="8.2" r="3.2" fill="#232638" />
                <circle cx="17.2" cy="8.2" r="1.4" stroke="#ffffff" strokeWidth="1.4" />
                <path
                  d="M17.2 5.4V6.2M17.2 10.2V11M14.4 8.2H15.2M19.2 8.2H20M15.2 6.2L15.8 6.8M18.6 9.6L19.2 10.2M19.2 6.2L18.6 6.8M15.8 9.6L15.2 10.2"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          {/* Exact ColorOS 17 Mega5G + VoLTE/Signal/Wi-Fi/Battery row gliding smoothly down from StatusBar! */}
          <div
            ref={statusRowRef}
            data-notif-status="true"
            style={{ marginTop: '10px', willChange: 'transform, opacity' }}
          >
            <StatusBar mode="notif-header" />
          </div>
        </div>

        {/* Notifications Stack (staggered spring reveal + elastic pull stretch) */}
        <div
          ref={scrollListRef}
          className="no-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '4px 18.5px 124px',
            display: 'flex',
            flexDirection: 'column',
            gap: '9.5px',
            opacity: clearingAll ? 0 : 1,
            transform: clearingAll ? 'translate3d(44px, 0, 0)' : 'translate3d(0, 0, 0)',
            transition: 'opacity 220ms ease, transform 240ms var(--coui-ease-move)',
          }}
        >
          {os.notifications.length === 0 ? (
            <div
              ref={emptyRef}
              style={{
                position: 'absolute',
                top: '532px',
                left: 0,
                right: 0,
                transform: 'translateY(-50%)',
                textAlign: 'center',
                color: 'rgba(255, 255, 255, 0.88)',
                fontSize: '15.5px',
                fontWeight: 400,
                letterSpacing: '0.25px',
                pointerEvents: 'none',
              }}
            >
              НЕТ УВЕДОМЛЕНИЙ.
            </div>
          ) : (
            os.notifications.map((n, idx) => (
              <div
                key={n.id}
                data-notif-card={idx}
                style={{ transformOrigin: 'center top', willChange: 'transform, opacity' }}
              >
                <NotificationCard
                  n={n}
                  expanded={expandedId === n.id}
                  onToggleExpand={() => setExpandedId((cur) => (cur === n.id ? null : n.id))}
                  onDismiss={() => {
                    if (expandedId === n.id) setExpandedId(null);
                    os.dismissNotification(n.id);
                  }}
                  onOpenTarget={() => {
                    os.setNotifOpen(false);
                    if (n.targetApp) {
                      if (n.targetApp === 'settings' && n.id === 'charge_info') {
                        os.openApp('settings', undefined, 'battery');
                      } else {
                        os.openApp(n.targetApp);
                      }
                    }
                  }}
                  onAction={(act) => {
                    os.dismissNotification(n.id);
                    os.showToast(act === 'Прочитано' ? 'Отмечено как прочитанное' : `${act}`);
                  }}
                />
              </div>
            ))
          )}
        </div>

        {/* Exact ColorOS 17 Frosted Pill Clear-All Button with centered '×' */}
        {os.notifications.length > 0 && (
          <button
            ref={clearBtnRef}
            data-notif-clear="true"
            type="button"
            aria-label="Удалить все уведомления"
            onClick={(e) => {
              e.stopPropagation();
              handleClearAll();
            }}
            className="oplus-pressable"
            style={{
              position: 'absolute',
              bottom: '54px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '102px',
              height: '51px',
              borderRadius: '26px',
              border: 'none',
              background: 'rgba(116, 120, 148, 0.44)',
              backdropFilter: 'blur(28px) saturate(1.45)',
              WebkitBackdropFilter: 'blur(28px) saturate(1.45)',
              boxShadow: 'inset 0 0.8px 1px rgba(255, 255, 255, 0.24), 0 8px 26px rgba(0, 0, 0, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#ffffff',
              willChange: 'transform, opacity',
            }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Bottom gesture hit-zone (shows single white pill if opened over Lock Screen; Home already renders system pill!) */}
        <div
          onClick={() => os.setNotifOpen(false)}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '180px',
            height: '32px',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: '9px',
            cursor: 'pointer',
          }}
        >
          {os.isLocked && (
            <div style={{ width: '132px', height: '4.5px', borderRadius: '3px', background: 'rgba(255, 255, 255, 0.72)' }} />
          )}
        </div>
      </div>
    </div>
  );
};
