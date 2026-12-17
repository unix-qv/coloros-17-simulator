import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { APPS, MUSIC_TRACKS } from '../data/osData';
import { AppIcon } from './AppIcon';
import { measureVisualRect } from '../engine/iconSlotRegistry';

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

// Exact ColorOS 17 Stacked Overlapping Recents Carousel (matching 06_recents.png!)
export const RecentsView: React.FC = () => {
  const os = useOS();
  const [focusIdx, setFocusIdx] = useState<number>(Math.max(0, os.recentTasks.length - 1));
  const [dragX, setDragX] = useState(0);
  const [dragY, setDragY] = useState(0);
  const [dragAxis, setDragAxis] = useState<'none' | 'h' | 'v'>('none');
  const startRef = useRef({ x: 0, y: 0 });

  // Always focus the most recent task cleanly every time Recents opens!
  useEffect(() => {
    if (os.screenMode === 'recents') {
      setFocusIdx(Math.max(0, os.recentTasks.length - 1));
    }
  }, [os.screenMode, os.recentTasks.length]);

  if (os.screenMode !== 'recents') return null;

  const tasks = os.recentTasks;
  const activeIndex = Math.min(focusIdx, Math.max(0, tasks.length - 1));

  const handlePointerDown = (e: React.PointerEvent) => {
    startRef.current = { x: e.clientX, y: e.clientY };
    setDragAxis('none');
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.buttons !== 1) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;

    let axis = dragAxis;
    if (axis === 'none' && Math.hypot(dx, dy) > 10) {
      axis = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v';
      setDragAxis(axis);
    }

    if (axis === 'h') setDragX(dx);
    else if (axis === 'v') setDragY(Math.min(0, dy));
  };

  const handlePointerUp = () => {
    if (dragAxis === 'h') {
      if (dragX > 55 && activeIndex > 0) setFocusIdx(activeIndex - 1);
      else if (dragX < -55 && activeIndex < tasks.length - 1) setFocusIdx(activeIndex + 1);
    } else if (dragAxis === 'v' && dragY < -95 && tasks[activeIndex]) {
      const removed = tasks[activeIndex].appId;
      os.dismissRecent(removed);
      if (tasks.length <= 1) os.setScreenMode('home');
      else setFocusIdx(Math.max(0, activeIndex - 1));
    }
    setDragX(0);
    setDragY(0);
    setDragAxis('none');
  };

  return (
    <div
      onClick={() => os.setScreenMode('home')}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        position: 'absolute', inset: 0, zIndex: 540,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        touchAction: 'none', animation: 'ccBackdropIn 260ms var(--coui-spring-soft) both',
      }}
    >
      {tasks.length === 0 ? (
        <div style={{ color: 'rgba(255,255,255,0.68)', fontSize: '16px', fontWeight: 500 }}>Недавних задач нет</div>
      ) : (
        <div style={{ position: 'relative', width: '100%', height: '656px', marginTop: '-34px' }}>
          {tasks.map((task, i) => {
            const rel = i - activeIndex;
            const app = APPS[task.appId];
            let tx = 0;
            let scale = 1;
            let brightness = 1;
            let opacity = 1;

            if (rel === 0) {
              tx = dragX * 0.85;
              scale = 1;
            } else if (rel < 0) {
              const d = Math.abs(rel);
              tx = (d === 1 ? -58 : -88) + dragX * 0.25;
              scale = Math.max(0.84, 1 - d * 0.06);
              brightness = Math.max(0.62, 1 - d * 0.18);
              opacity = d > 2 ? 0 : 1;
            } else {
              tx = 316 * rel + dragX * 0.85;
              scale = 0.94;
              brightness = 0.88;
              opacity = rel > 1 ? 0 : 0.92;
            }

            const ty = rel === 0 ? dragY : Math.abs(rel) * 6;
            const zIndex = rel <= 0 ? 20 + i : 30 - rel;

            return (
              <div
                key={task.appId}
                onClick={(e) => {
                  e.stopPropagation();
                  if (Math.abs(dragX) > 12 || Math.abs(dragY) > 12) return;
                  if (rel === 0) {
                    const previewEl = (e.currentTarget as HTMLElement).querySelector('[data-recent-card-surface]') as HTMLElement | null;
                    const cardRect = measureVisualRect(previewEl, 34) ?? undefined;
                    os.openApp(task.appId, cardRect, undefined, { iconId: task.appId });
                  } else {
                    setFocusIdx(i);
                  }
                }}
                style={{
                  position: 'absolute',
                  left: '78px',
                  top: '20px',
                  width: '268px',
                  transformOrigin: 'center center',
                  transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
                  opacity,
                  filter: `brightness(${brightness})`,
                  zIndex,
                  transition: dragAxis !== 'none' ? 'none' : 'transform 360ms var(--coui-spring-soft), opacity 260ms ease, filter 260ms ease',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', paddingLeft: '6px', opacity: rel > 0 ? 0.55 : 1 }}>
                  <div style={{ pointerEvents: 'none' }}>
                    <AppIcon appId={task.appId} size={34} showLabel={false} />
                  </div>
                  {rel === 0 && (
                    <span style={{ fontSize: '16px', fontWeight: 500, color: '#ffffff', textShadow: '0 1px 6px rgba(0,0,0,0.45)' }}>
                      {app?.label ?? task.appId}
                    </span>
                  )}
                </div>

                <div data-recent-card-surface="true" style={{ width: '268px', height: '574px', borderRadius: '34px', overflow: 'hidden', background: '#0c0d12', boxShadow: '0 18px 46px rgba(0,0,0,0.56), inset 0 0 0 1px rgba(255,255,255,0.10)', position: 'relative' }}>
                  <div style={{ position: 'absolute', top: '12px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '4px', zIndex: 5 }}>
                    <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                    <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                    <span style={{ width: '4.5px', height: '4.5px', borderRadius: '50%', background: 'rgba(255,255,255,0.72)' }} />
                  </div>
                  <TaskCardPreview appId={task.appId} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); os.clearAllRecents(); }}
        className="cc-glass oplus-pressable"
        style={{
          position: 'absolute', bottom: '50px', left: '50%', transform: 'translateX(-50%)',
          width: '177px', height: '51px', borderRadius: '26px', border: 'none', color: '#ffffff',
          fontSize: '17px', fontWeight: 500, cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(0,0,0,0.3), inset 0 0.7px 0.9px rgba(255,255,255,0.22)',
        }}
      >
        Закрыть
      </button>
    </div>
  );
};
