import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useOS, SourceRect } from '../context/OSContext';
import { APPS, MUSIC_TRACKS } from '../data/osData';
import { AppIcon } from './AppIcon';
import { measureVisualRect } from '../engine/iconSlotRegistry';
import { clamp, rubberBand } from '../engine/spring';
import { smoothstep } from '../engine/lockMorph';
import { createCouiSpring, setCouiSpringTarget, stepCouiSpring, CouiSpringState } from '../engine/couiSpring';
import { recentsMorph } from '../engine/recentsMorph';
import { animResp, animBounce, animConfig } from '../engine/animConfig';

// Rich authentic miniature previews for EVERY ColorOS 17 app (ZERO empty black boxes!)
const TaskCardPreview: React.FC<{ appId: string }> = ({ appId }) => {
  const os = useOS();

  if (appId === 'settings') {
    return (
      <div style={{ width: '100%', height: '100%', background: os.darkMode ? '#000' : '#f4f5f8', padding: '40px 14px 14px', color: os.darkMode ? '#fff' : '#111' }}>
        <div style={{ fontSize: '20px', fontWeight: 600, marginBottom: '10px' }}>Настройки</div>
        <div style={{ height: '26px', borderRadius: '13px', background: os.darkMode ? '#1c1c1e' : '#e6e8ef', marginBottom: '12px' }} />
        <div style={{ borderRadius: '16px', background: os.darkMode ? '#18181b' : '#fff', padding: '12px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#4a4d58' }} />
          <div>
            <div style={{ fontSize: '12px', fontWeight: 600 }}>Войти в аккаунт</div>
            <div style={{ fontSize: '9.5px', opacity: 0.55 }}>Управление аккаунтом</div>
          </div>
        </div>
        <div style={{ borderRadius: '16px', background: os.darkMode ? '#18181b' : '#fff', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {['Авиарежим', 'Wi-Fi', 'Bluetooth', 'Мобильная сеть', 'Обои и стиль', 'Экран и яркость'].map((row) => (
            <div key={row} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', opacity: 0.85 }}>
              <span>{row}</span>
              <span style={{ opacity: 0.4 }}>›</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (appId === 'gallery') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#000', padding: '42px 12px 12px', color: '#fff' }}>
        <div style={{ fontSize: '19px', fontWeight: 600, marginBottom: '12px' }}>Фотоснимки</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
          {os.galleryPhotos.slice(0, 9).map((ph) => (
            <div key={ph.id} style={{ aspectRatio: '1', borderRadius: '6px', overflow: 'hidden' }}>
              <img src={ph.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (appId === 'notes') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#08080a', padding: '42px 14px 14px', color: '#fff' }}>
        <div style={{ fontSize: '19px', fontWeight: 600, marginBottom: '12px' }}>Заметки</div>
        <div style={{ borderRadius: '16px', background: '#18181c', padding: '12px', marginBottom: '10px' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>Идеи для ColorOS 17</div>
          <div style={{ fontSize: '10.5px', opacity: 0.62, lineHeight: 1.4 }}>Настроить Flux-обои с глубиной, скруглить значки и проверить переходы AOD.</div>
        </div>
        <div style={{ borderRadius: '16px', background: '#18181c', padding: '12px' }}>
          <div style={{ fontSize: '12.5px', fontWeight: 600, marginBottom: '4px' }}>Список дел</div>
          <div style={{ fontSize: '10.5px', opacity: 0.62, lineHeight: 1.4 }}>• 165 Гц дисплей<br />• Камера 50 МП</div>
        </div>
      </div>
    );
  }

  if (appId === 'calculator') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#141416', padding: '48px 14px 16px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <div style={{ textAlign: 'right', fontSize: '36px', fontWeight: 500, color: '#fff', marginBottom: '18px' }}>1272</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
          {['AC', '%', '⌫', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '00', '0', ',', '='].map((k) => (
            <div key={k} style={{ aspectRatio: '1', borderRadius: '50%', background: k === '=' ? '#f29230' : '#2c2c30', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: '#fff' }}>
              {k}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (appId === 'clock') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#000', padding: '44px 14px 14px', color: '#fff' }}>
        <div style={{ fontSize: '19px', fontWeight: 600, marginBottom: '14px' }}>Будильник</div>
        {['07:00', '08:30', '09:15'].map((t, i) => (
          <div key={t} style={{ background: '#19191b', borderRadius: '16px', padding: '12px 14px', marginBottom: '9px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '22px', color: i === 0 ? '#fff' : 'rgba(255,255,255,0.45)' }}>{t}</span>
            <div style={{ width: '32px', height: '18px', borderRadius: '9px', background: i === 0 ? '#1a8cff' : '#48484c' }} />
          </div>
        ))}
      </div>
    );
  }

  if (appId === 'weather') {
    return (
      <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #1b3158 0%, #0d1629 100%)', padding: '60px 18px', textAlign: 'center', color: '#fff' }}>
        <div style={{ fontSize: '14px', opacity: 0.78 }}>Москва</div>
        <div style={{ fontSize: '58px', fontWeight: 300, lineHeight: 1.05, marginTop: '6px' }}>-12°</div>
        <div style={{ fontSize: '13px', opacity: 0.82 }}>Небольшой снег</div>
        <div style={{ marginTop: '24px', borderRadius: '16px', background: 'rgba(255,255,255,0.1)', padding: '12px', fontSize: '11px', textAlign: 'left' }}>
          Сегодня · -15° / -9°<br />Завтра · -14° / -7°
        </div>
      </div>
    );
  }

  if (appId === 'music') {
    const tr = MUSIC_TRACKS[os.mediaTrackIndex] ?? MUSIC_TRACKS[0];
    return (
      <div style={{ width: '100%', height: '100%', background: `linear-gradient(180deg, ${tr.accent}48 0%, #0d0d12 58%, #000 100%)`, padding: '56px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#fff' }}>
        <img src={tr.cover} alt="" style={{ width: '154px', height: '154px', borderRadius: '22px', objectFit: 'cover', marginBottom: '18px' }} />
        <div style={{ fontSize: '16px', fontWeight: 600 }}>{tr.title}</div>
        <div style={{ fontSize: '12px', opacity: 0.65, marginTop: '4px' }}>{tr.artist}</div>
      </div>
    );
  }

  if (appId === 'camera') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#000', padding: '44px 8px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ flex: 1, borderRadius: '18px', overflow: 'hidden' }}>
          <img src={os.wallpaper.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', border: '3px solid #fff', padding: '3px' }}>
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: '#fff' }} />
          </div>
        </div>
      </div>
    );
  }

  if (appId === 'files') {
    return (
      <div style={{ width: '100%', height: '100%', background: '#000', padding: '42px 14px 14px', color: '#fff' }}>
        <div style={{ fontSize: '19px', fontWeight: 600, marginBottom: '12px' }}>Мои файлы</div>
        <div style={{ borderRadius: '16px', background: '#18181c', padding: '12px', marginBottom: '10px' }}>
          <div style={{ fontSize: '11.5px', marginBottom: '6px' }}>59,4 ГБ / 256 ГБ</div>
          <div style={{ height: '7px', borderRadius: '4px', background: '#2a2b32', overflow: 'hidden', display: 'flex' }}>
            <div style={{ width: '24%', background: '#1a8cff' }} />
          </div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {['Изображения', 'Видео', 'Аудио', 'Документы'].map((c) => (
            <div key={c} style={{ borderRadius: '14px', background: '#18181c', padding: '12px', fontSize: '11.5px', fontWeight: 500 }}>{c}</div>
          ))}
        </div>
      </div>
    );
  }

  const app = APPS[appId];
  return (
    <div style={{ width: '100%', height: '100%', background: `linear-gradient(180deg, ${app?.accentColor ?? '#1a8cff'}26 0%, #101116 45%, #07080b 100%)`, padding: '44px 16px 16px', color: '#fff', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ fontSize: '18px', fontWeight: 600 }}>{app?.label ?? appId}</div>
      <div style={{ borderRadius: '18px', background: 'rgba(255,255,255,0.08)', padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ pointerEvents: 'none' }}><AppIcon appId={appId} size={42} showLabel={false} /></div>
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600 }}>{app?.label ?? appId}</div>
          <div style={{ fontSize: '11px', opacity: 0.6 }}>Активно в памяти</div>
        </div>
      </div>
      <div style={{ borderRadius: '18px', background: 'rgba(255,255,255,0.05)', flex: 1 }} />
    </div>
  );
};

const CARD_REST_CX = 212;
const CARD_REST_CY = 470;
const CARD_REST_W = 268;
const SWIPE_CARD_PX = 248; // Virtual horizontal drag distance per 1 card step

// Exact 1:1 ColorOS 17 Stacked Recents Carousel (120Hz COUISpringForce continuous stack scroll + Nord 6 left-slide open/close!)
export const RecentsView: React.FC = () => {
  const os = useOS();
  const [focusIdx, setFocusIdx] = useState<number>(Math.max(0, os.recentTasks.length - 1));

  const rootRef = useRef<HTMLDivElement>(null);
  const clearBtnRef = useRef<HTMLButtonElement>(null);
  const emptyRef = useRef<HTMLDivElement>(null);
  const cardOuterRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const cardInnerRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const cardHeaderRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const cardLabelRefs = useRef<Map<string, HTMLSpanElement>>(new Map());

  const prevOpenRef = useRef(false);
  const instantHideRef = useRef(false);
  const suppressBackdropClickRef = useRef(false);
  const dismissingTaskRef = useRef<string | null>(null);

  // 120Hz COUISpringForce oscillators:
  //   open/front/back1/back2/clear -> Nord 6 left-slide open & close
  //   scrollSpring -> continuous horizontal card carousel position (0 .. tasks.length - 1)
  //   dismissYSpring -> vertical swipe-up card dismiss (px, <= 0)
  const openSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.34, 0.04));
  const frontSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.36, 0.10));
  const back1SpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.43, 0.12));
  const back2SpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.48, 0.12));
  const clearSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.28, 0.06));
  const scrollSpringRef = useRef<CouiSpringState>(createCouiSpring(Math.max(0, os.recentTasks.length - 1), 0.34, 0.06));
  const dismissYSpringRef = useRef<CouiSpringState>(createCouiSpring(0, 0.26, 0.05));
  const fromAppRectRef = useRef<SourceRect | null>(null);
  const rafRef = useRef<number>(0);

  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    vx: 0, // virtual px/s
    vy: 0, // virtual px/s
    scale: 1,
    startScroll: 0,
    axis: 'none' as 'none' | 'h' | 'v',
    moved: false,
  });

  const isOpen = os.screenMode === 'recents';
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;

  const tasks = os.recentTasks;
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const activeIndex = Math.min(focusIdx, Math.max(0, tasks.length - 1));
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const activeAppIdRef = useRef(os.activeAppId);
  activeAppIdRef.current = os.activeAppId;
  const isLockedRef = useRef(os.isLocked);
  isLockedRef.current = os.isLocked;
  const dismissRecentRef = useRef(os.dismissRecent);
  dismissRecentRef.current = os.dismissRecent;
  const setScreenModeRef = useRef(os.setScreenMode);
  setScreenModeRef.current = os.setScreenMode;

  const applyDOMRef = useRef<() => void>(() => {});
  const startLoopRef = useRef<() => void>(() => {});

  // Always focus newest task cleanly when Recents opens or task list shrinks
  useEffect(() => {
    const maxIdx = Math.max(0, tasks.length - 1);
    if (isOpen) {
      const next = Math.min(focusIdx, maxIdx);
      if (next !== focusIdx) {
        setFocusIdx(next);
        setCouiSpringTarget(scrollSpringRef.current, next, animResp(0.30, 0.14, 0.65), animBounce(0.05, 0.28));
        startLoopRef.current();
      }
    }
  }, [tasks.length, isOpen, focusIdx]);

  // Core 120Hz paint + spring loop (initialized ONCE synchronously before open/close effects — NEVER torn down by 1s clock ticks!)
  useLayoutEffect(() => {
    const applyDOM = () => {
      const root = rootRef.current;
      if (!root) return;

      const openNow = isOpenRef.current;
      const op = clamp(openSpringRef.current.value, 0, 1.05);
      const fp = frontSpringRef.current.value;
      const b1 = back1SpringRef.current.value;
      const b2 = back2SpringRef.current.value;
      const cp = clamp(clearSpringRef.current.value, 0, 1.06);
      const scrollPos = scrollSpringRef.current.value;
      const dismissY = dismissYSpringRef.current.value;

      const visible = openNow || op > 0.008 || fp > 0.008;
      root.style.visibility = visible ? 'visible' : 'hidden';
      root.style.pointerEvents = openNow ? 'auto' : 'none';

      if (!activeAppIdRef.current && !isLockedRef.current) {
        if (visible) {
          recentsMorph.emit(true, clamp(op, 0, 1));
        } else {
          recentsMorph.emit(false, 0);
        }
      }

      const curTasks = tasksRef.current;
      const nearestIdx = clamp(Math.round(scrollPos), 0, Math.max(0, curTasks.length - 1));
      const appOrigin = fromAppRectRef.current;

      curTasks.forEach((task, i) => {
        const outerEl = cardOuterRefs.current.get(task.appId);
        const innerEl = cardInnerRefs.current.get(task.appId);
        const headerEl = cardHeaderRefs.current.get(task.appId);
        const labelEl = cardLabelRefs.current.get(task.appId);
        if (!outerEl || !innerEl) return;

        // Continuous relative position in the stacked carousel!
        const rel = i - scrollPos;
        const discreteRel = i - nearestIdx;

        // 1) Continuous stacked carousel layout (tx, ty, scale, brightness, opacity, zIndex)
        let cardTx = 0;
        let cardTy = 0;
        let cardScale = 1;
        let cardBright = 1;
        let cardOp = 1;

        if (rel <= 0) {
          // Front card (0) and stacked cards behind on the left (< 0)
          const d = -rel;
          if (d <= 1) {
            cardTx = -58 * d;
            cardScale = 1 - 0.06 * d;
            cardBright = 1 - 0.18 * d;
            cardTy = 5 * d;
            cardOp = 1;
          } else if (d <= 2) {
            const t = d - 1;
            cardTx = -58 - 30 * t;
            cardScale = 0.94 - 0.06 * t;
            cardBright = 0.82 - 0.18 * t;
            cardTy = 5 + 5 * t;
            cardOp = 1;
          } else {
            const t = d - 2;
            cardTx = -88 - 18 * Math.min(1.5, t);
            cardScale = 0.88 - 0.04 * Math.min(1, t);
            cardBright = 0.64;
            cardTy = 10 + 4 * Math.min(1, t);
            cardOp = clamp(1 - t * 1.15, 0, 1);
          }
        } else {
          // Cards sliding off to the RIGHT as you swipe toward older apps (> 0)
          cardTx = rel * 320;
          cardScale = 1 - Math.min(1, rel) * 0.04;
          cardBright = 1 - Math.min(1, rel) * 0.10;
          cardTy = Math.min(1, rel) * 6;
          cardOp = clamp(1.25 - rel * 0.85, 0, 1);
        }

        // Apply vertical swipe-up dismiss ONLY to the currently focused/dismissing card
        const isDismissTarget =
          dismissingTaskRef.current === task.appId ||
          (!dismissingTaskRef.current && discreteRel === 0 && dismissY < -0.5);
        if (isDismissTarget) {
          cardTy += dismissY;
          const dismissFade = clamp(1 + dismissY / 420, 0, 1);
          cardOp *= dismissFade;
          cardScale *= 1 - clamp(-dismissY / 1600, 0, 0.12);
        }

        outerEl.style.zIndex = String(rel <= 0.45 ? 20 + i : 50 - Math.round(rel * 5));
        innerEl.style.transform = `translate3d(${cardTx.toFixed(2)}px, ${cardTy.toFixed(2)}px, 0) scale(${cardScale.toFixed(4)})`;
        innerEl.style.opacity = cardOp.toFixed(4);
        innerEl.style.filter = Math.abs(cardBright - 1) < 0.004 ? 'none' : `brightness(${cardBright.toFixed(3)})`;

        // 2) Open / Close left-slide choreography on outer wrapper (exact Nord 6 seg_0 / seg_1 / seg_2!)
        if (discreteRel === 0) {
          if (appOrigin && openNow) {
            const startDx = appOrigin.left + appOrigin.width * 0.5 - CARD_REST_CX;
            const startDy = appOrigin.top + appOrigin.height * 0.5 - CARD_REST_CY;
            const startSc = clamp(appOrigin.width / CARD_REST_W, 0.55, 1.58);
            const t = fp;
            const dx = startDx * (1 - t);
            const dy = startDy * (1 - t);
            const sc = startSc + (1 - startSc) * t;
            outerEl.style.transform =
              Math.abs(dx) < 0.08 && Math.abs(dy) < 0.08 && Math.abs(sc - 1) < 0.0008
                ? 'none'
                : `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`;
            outerEl.style.opacity = '1';
          } else {
            const dx = -(1 - fp) * 355;
            const sc = 1 + (1 - clamp(fp, 0, 1)) * 0.045;
            const alpha = openNow ? clamp(fp * 2.2, 0, 1) : smoothstep(0.05, 0.85, clamp(fp, 0, 1));
            outerEl.style.transform =
              Math.abs(dx) < 0.08 && Math.abs(sc - 1) < 0.0008
                ? 'none'
                : `translate3d(${dx.toFixed(2)}px, 0, 0) scale(${sc.toFixed(4)})`;
            outerEl.style.opacity = alpha.toFixed(4);
          }
        } else {
          const d = Math.abs(discreteRel);
          const sp = d === 1 ? b1 : b2;
          const leadOffset = d === 1 ? 390 : 440;
          const dx = -(1 - sp) * leadOffset;
          const alpha = openNow ? smoothstep(0.08, 0.65, clamp(sp, 0, 1)) : smoothstep(0.10, 0.80, clamp(sp, 0, 1));
          outerEl.style.transform = Math.abs(dx) < 0.08 ? 'none' : `translate3d(${dx.toFixed(2)}px, 0, 0)`;
          outerEl.style.opacity = alpha.toFixed(4);
        }

        // Smooth header & label fade based on continuous focus closeness
        const focusProximity = clamp(1 - Math.abs(rel) * 1.45, 0, 1);
        if (headerEl) {
          const entryH = openNow ? smoothstep(0.18, 0.70, clamp(fp, 0, 1)) : smoothstep(0.25, 0.85, clamp(fp, 0, 1));
          headerEl.style.opacity = (entryH * (0.55 + 0.45 * focusProximity)).toFixed(4);
        }
        if (labelEl) {
          labelEl.style.opacity = focusProximity.toFixed(4);
        }
      });

      if (emptyRef.current) {
        emptyRef.current.style.opacity = smoothstep(0.15, 0.75, clamp(op, 0, 1)).toFixed(4);
      }

      if (clearBtnRef.current) {
        const cAlpha = openNow ? smoothstep(0.26, 0.82, clamp(cp, 0, 1)) : smoothstep(0.08, 0.70, clamp(cp, 0, 1));
        const cDy = (1 - clamp(cp, 0, 1)) * 18;
        clearBtnRef.current.style.opacity = cAlpha.toFixed(4);
        clearBtnRef.current.style.transform = `translate3d(-50%, ${cDy.toFixed(2)}px, 0)`;
      }
    };

    const startLoop = () => {
      if (rafRef.current) return;
      let lastT = performance.now();

      const tick = (now: number) => {
        const dtSec = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000));
        lastT = now;

        const openNow = isOpenRef.current;
        const dragging = dragRef.current.active && dragRef.current.axis !== 'none';
        const prec = openNow ? 0.0015 : 0.005;

        let moving = false;
        if (stepCouiSpring(openSpringRef.current, dtSec, prec)) moving = true;
        if (stepCouiSpring(frontSpringRef.current, dtSec, prec)) moving = true;
        if (stepCouiSpring(back1SpringRef.current, dtSec, prec)) moving = true;
        if (stepCouiSpring(back2SpringRef.current, dtSec, prec)) moving = true;
        if (stepCouiSpring(clearSpringRef.current, dtSec, prec)) moving = true;

        if (!dragging || dragRef.current.axis !== 'h') {
          if (stepCouiSpring(scrollSpringRef.current, dtSec, 0.0015)) moving = true;
        }
        if (!dragging || dragRef.current.axis !== 'v') {
          if (stepCouiSpring(dismissYSpringRef.current, dtSec, 0.5)) moving = true;
        }

        // Complete animated card dismissal once card has flown off the top
        if (dismissingTaskRef.current && dismissYSpringRef.current.value < -360) {
          const toRemove = dismissingTaskRef.current;
          dismissingTaskRef.current = null;
          dismissYSpringRef.current.value = 0;
          dismissYSpringRef.current.target = 0;
          dismissYSpringRef.current.velocity = 0;
          const prevLen = tasksRef.current.length;
          dismissRecentRef.current(toRemove);
          if (prevLen <= 1) {
            setScreenModeRef.current('home');
          } else {
            const nextIdx = clamp(Math.round(scrollSpringRef.current.value) - 1, 0, prevLen - 2);
            setFocusIdx(nextIdx);
            scrollSpringRef.current.value = Math.min(scrollSpringRef.current.value, prevLen - 2);
            setCouiSpringTarget(scrollSpringRef.current, nextIdx, animResp(0.30, 0.14, 0.65), animBounce(0.05, 0.28));
          }
        }

        applyDOM();

        if (moving || dragging) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          rafRef.current = 0;
          if (!openNow && rootRef.current) {
            rootRef.current.style.visibility = 'hidden';
            recentsMorph.emit(false, 0);
          }
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    applyDOMRef.current = applyDOM;
    startLoopRef.current = startLoop;

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      recentsMorph.reset();
    };
  }, []);

  // Trigger open / close spring targets when os.screenMode enters or leaves 'recents'
  useLayoutEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (!isOpen && (instantHideRef.current || Boolean(os.activeAppId))) {
      instantHideRef.current = false;
      fromAppRectRef.current = null;
      dismissingTaskRef.current = null;
      openSpringRef.current.value = 0;
      openSpringRef.current.target = 0;
      openSpringRef.current.velocity = 0;
      frontSpringRef.current.value = 0;
      frontSpringRef.current.target = 0;
      frontSpringRef.current.velocity = 0;
      back1SpringRef.current.value = 0;
      back1SpringRef.current.target = 0;
      back1SpringRef.current.velocity = 0;
      back2SpringRef.current.value = 0;
      back2SpringRef.current.target = 0;
      back2SpringRef.current.velocity = 0;
      clearSpringRef.current.value = 0;
      clearSpringRef.current.target = 0;
      clearSpringRef.current.velocity = 0;
      dismissYSpringRef.current.value = 0;
      dismissYSpringRef.current.target = 0;
      dismissYSpringRef.current.velocity = 0;
      applyDOMRef.current();
      recentsMorph.reset();
      return;
    }

    if (isOpen && !wasOpen) {
      const latestIdx = Math.max(0, tasks.length - 1);
      setFocusIdx(latestIdx);
      scrollSpringRef.current.value = latestIdx;
      scrollSpringRef.current.target = latestIdx;
      scrollSpringRef.current.velocity = 0;
      dismissYSpringRef.current.value = 0;
      dismissYSpringRef.current.target = 0;
      dismissYSpringRef.current.velocity = 0;
      dismissingTaskRef.current = null;

      const appRect = recentsMorph.consumeEntryFromAppRect();
      fromAppRectRef.current = appRect;
      openSpringRef.current.value = appRect ? 0.45 : 0;
      openSpringRef.current.velocity = 0;
      frontSpringRef.current.value = 0;
      frontSpringRef.current.velocity = 0;
      back1SpringRef.current.value = 0;
      back1SpringRef.current.velocity = 0;
      back2SpringRef.current.value = 0;
      back2SpringRef.current.velocity = 0;
      clearSpringRef.current.value = 0;
      clearSpringRef.current.velocity = 0;
    }

    if (isOpen) {
      const stag = animConfig.get().staggerScale;
      setCouiSpringTarget(openSpringRef.current, 1, animResp(0.34, 0.14, 0.72), animBounce(0.04, 0.22));
      setCouiSpringTarget(frontSpringRef.current, 1, animResp(fromAppRectRef.current ? 0.32 : 0.36, 0.14, 0.76), animBounce(0.10, 0.36));
      setCouiSpringTarget(back1SpringRef.current, 1, animResp(0.36 + 0.07 * stag, 0.15, 0.84), animBounce(0.12, 0.38));
      setCouiSpringTarget(back2SpringRef.current, 1, animResp(0.36 + 0.12 * stag, 0.16, 0.90), animBounce(0.12, 0.38));
      setCouiSpringTarget(clearSpringRef.current, 1, animResp(0.28, 0.12, 0.62), animBounce(0.06, 0.28));
      applyDOMRef.current();
      startLoopRef.current();
    } else if (wasOpen || openSpringRef.current.value > 0.005) {
      fromAppRectRef.current = null;
      setCouiSpringTarget(openSpringRef.current, 0, animResp(0.22, 0.10, 0.45), 0);
      setCouiSpringTarget(frontSpringRef.current, 0, animResp(0.21, 0.10, 0.44), 0);
      setCouiSpringTarget(back1SpringRef.current, 0, animResp(0.19, 0.09, 0.40), 0);
      setCouiSpringTarget(back2SpringRef.current, 0, animResp(0.17, 0.08, 0.38), 0);
      setCouiSpringTarget(clearSpringRef.current, 0, animResp(0.14, 0.07, 0.32), 0);
      applyDOMRef.current();
      startLoopRef.current();
    } else {
      applyDOMRef.current();
    }
  }, [isOpen, os.activeAppId, os.isLocked, tasks.length]);

  useLayoutEffect(() => {
    applyDOMRef.current();
  });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isOpen || !e.isPrimary) return;
    const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
    const sr = screenEl?.getBoundingClientRect();
    const sc = sr && sr.width > 10 ? sr.width / 424 : 1;
    const now = performance.now();

    suppressBackdropClickRef.current = false;
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: now,
      vx: 0,
      vy: 0,
      scale: sc,
      startScroll: scrollSpringRef.current.value,
      axis: 'none',
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!isOpen || !d.active || e.pointerId !== d.pointerId) return;

    const now = performance.now();
    const dtSec = Math.max(0.004, (now - d.lastT) / 1000);
    const instVx = (e.clientX - d.lastX) / d.scale / dtSec;
    const instVy = (e.clientY - d.lastY) / d.scale / dtSec;
    d.vx = d.vx * 0.45 + instVx * 0.55;
    d.vy = d.vy * 0.45 + instVy * 0.55;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    d.lastT = now;

    const vdx = (e.clientX - d.startX) / d.scale;
    const vdy = (e.clientY - d.startY) / d.scale;

    if (d.axis === 'none' && Math.hypot(vdx, vdy) > 9) {
      d.axis = Math.abs(vdx) >= Math.abs(vdy) ? 'h' : 'v';
      d.moved = true;
      suppressBackdropClickRef.current = true;
      try {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unavailable
      }
      startLoopRef.current();
    }

    if (d.axis === 'h' && tasks.length > 0) {
      // Swipe RIGHT (vdx > 0) -> moves toward older cards on the left (smaller index)
      // Swipe LEFT  (vdx < 0) -> moves toward newer cards on the right (larger index)
      const maxIdx = Math.max(0, tasks.length - 1);
      const rawScroll = d.startScroll - vdx / SWIPE_CARD_PX;
      let clampedScroll = rawScroll;
      if (rawScroll < 0) {
        clampedScroll = -rubberBand(-rawScroll * SWIPE_CARD_PX, 180, 0.35) / SWIPE_CARD_PX;
      } else if (rawScroll > maxIdx) {
        clampedScroll = maxIdx + rubberBand((rawScroll - maxIdx) * SWIPE_CARD_PX, 180, 0.35) / SWIPE_CARD_PX;
      }
      scrollSpringRef.current.value = clampedScroll;
      scrollSpringRef.current.target = clampedScroll;
      scrollSpringRef.current.velocity = 0;
      applyDOMRef.current();
    } else if (d.axis === 'v' && tasks.length > 0) {
      const nextY = vdy < 0 ? vdy : rubberBand(vdy, 60, 0.25);
      dismissYSpringRef.current.value = nextY;
      dismissYSpringRef.current.target = nextY;
      dismissYSpringRef.current.velocity = 0;
      applyDOMRef.current();
    }
  };

  const finishDrag = (e: React.PointerEvent, cancelled = false) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    d.active = false;
    const axis = d.axis;
    const moved = d.moved;
    d.axis = 'none';

    if (!isOpen) return;

    if (moved) {
      suppressBackdropClickRef.current = true;
      window.setTimeout(() => {
        suppressBackdropClickRef.current = false;
      }, 80);
    }

    if (axis === 'h' && tasks.length > 0) {
      const maxIdx = Math.max(0, tasks.length - 1);
      const curScroll = scrollSpringRef.current.value;
      const scrollVel = -d.vx / SWIPE_CARD_PX; // cards / sec
      const projected = cancelled ? curScroll : curScroll + scrollVel * 0.16;
      const targetIdx = clamp(Math.round(projected), 0, maxIdx);
      setFocusIdx(targetIdx);
      scrollSpringRef.current.velocity = clamp(scrollVel * 0.72, -8, 8);
      setCouiSpringTarget(scrollSpringRef.current, targetIdx, animResp(0.34, 0.15, 0.68), animBounce(0.06, 0.30));
      startLoopRef.current();
    } else if (axis === 'v' && tasks.length > 0) {
      const curY = dismissYSpringRef.current.value;
      const curIdx = clamp(Math.round(scrollSpringRef.current.value), 0, tasks.length - 1);
      if (!cancelled && (curY < -95 || d.vy < -580) && tasks[curIdx]) {
        // Fly card smoothly off top edge and remove it!
        dismissingTaskRef.current = tasks[curIdx].appId;
        dismissYSpringRef.current.velocity = Math.min(-750, d.vy * 0.7);
        setCouiSpringTarget(dismissYSpringRef.current, -540, animResp(0.24, 0.11, 0.45), 0);
      } else {
        setCouiSpringTarget(dismissYSpringRef.current, 0, animResp(0.28, 0.12, 0.55), animBounce(0.08, 0.34));
      }
      startLoopRef.current();
    }
  };

  return (
    <div
      ref={rootRef}
      data-recents-view="true"
      data-recents-open={isOpen ? 'true' : 'false'}
      onClick={() => {
        if (!isOpen || suppressBackdropClickRef.current) return;
        os.setScreenMode('home');
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishDrag(e, false)}
      onPointerCancel={(e) => finishDrag(e, true)}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 540,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        touchAction: 'none',
        visibility: 'hidden',
        pointerEvents: 'none',
      }}
    >
      {tasks.length === 0 ? (
        <div
          ref={emptyRef}
          style={{ color: 'rgba(255,255,255,0.68)', fontSize: '16px', fontWeight: 500, willChange: 'opacity' }}
        >
          Недавних задач нет
        </div>
      ) : (
        <div style={{ position: 'relative', width: '100%', height: '656px', marginTop: '-34px' }}>
          {tasks.map((task, i) => {
            const rel = i - activeIndex;
            const app = APPS[task.appId];
            return (
              <div
                key={task.appId}
                data-recents-card={task.appId}
                data-recents-rel={rel}
                ref={(el) => {
                  if (el) cardOuterRefs.current.set(task.appId, el);
                  else cardOuterRefs.current.delete(task.appId);
                }}
                style={{
                  position: 'absolute',
                  left: '78px',
                  top: '20px',
                  width: '268px',
                  zIndex: 20 + i,
                  transformOrigin: 'center center',
                  willChange: 'transform, opacity',
                }}
              >
                <div
                  ref={(el) => {
                    if (el) cardInnerRefs.current.set(task.appId, el);
                    else cardInnerRefs.current.delete(task.appId);
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isOpen || suppressBackdropClickRef.current) return;
                    const curIdx = clamp(Math.round(scrollSpringRef.current.value), 0, tasks.length - 1);
                    if (i === curIdx) {
                      const previewEl = (e.currentTarget as HTMLElement).querySelector('[data-recent-card-surface]') as HTMLElement | null;
                      const cardRect = measureVisualRect(previewEl, 34) ?? undefined;
                      instantHideRef.current = true;
                      os.openApp(task.appId, cardRect, undefined, { iconId: task.appId });
                    } else {
                      setFocusIdx(i);
                      setCouiSpringTarget(scrollSpringRef.current, i, 0.34, 0.06);
                      startLoopRef.current();
                    }
                  }}
                  style={{
                    width: '100%',
                    transformOrigin: 'center center',
                    cursor: 'pointer',
                    willChange: 'transform, opacity, filter',
                  }}
                >
                  <div
                    ref={(el) => {
                      if (el) cardHeaderRefs.current.set(task.appId, el);
                      else cardHeaderRefs.current.delete(task.appId);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      marginBottom: '12px',
                      paddingLeft: '6px',
                      willChange: 'opacity',
                    }}
                  >
                    <div style={{ pointerEvents: 'none' }}>
                      <AppIcon appId={task.appId} size={34} showLabel={false} />
                    </div>
                    <span
                      ref={(el) => {
                        if (el) cardLabelRefs.current.set(task.appId, el);
                        else cardLabelRefs.current.delete(task.appId);
                      }}
                      style={{
                        fontSize: '16px',
                        fontWeight: 500,
                        color: '#ffffff',
                        textShadow: '0 1px 6px rgba(0,0,0,0.45)',
                        willChange: 'opacity',
                      }}
                    >
                      {app?.label ?? task.appId}
                    </span>
                  </div>

                  <div
                    data-recent-card-surface="true"
                    style={{
                      width: '268px',
                      height: '574px',
                      borderRadius: '34px',
                      overflow: 'hidden',
                      background: '#0c0d12',
                      boxShadow: '0 18px 46px rgba(0,0,0,0.56), inset 0 0 0 1px rgba(255,255,255,0.10)',
                      position: 'relative',
                    }}
                  >
                    <div style={{ position: 'absolute', top: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '4px', zIndex: 5 }}>
                      <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                      <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                      <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                    </div>
                    <TaskCardPreview appId={task.appId} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        ref={clearBtnRef}
        data-recents-clear="true"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          os.clearAllRecents();
        }}
        className="cc-glass oplus-pressable"
        style={{
          position: 'absolute',
          bottom: '50px',
          left: '50%',
          transform: 'translate3d(-50%, 0, 0)',
          width: '177px',
          height: '51px',
          borderRadius: '26px',
          border: 'none',
          color: '#ffffff',
          fontSize: '17px',
          fontWeight: 500,
          cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3), inset 0 0.7px 0.9px rgba(255,255,255,0.22)',
          willChange: 'transform, opacity',
        }}
      >
        Закрыть
      </button>
    </div>
  );
};
