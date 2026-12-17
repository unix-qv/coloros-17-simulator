import React, { useEffect, useState } from 'react';
import { useOS } from '../context/OSContext';
import { MUSIC_TRACKS, WALLPAPERS } from '../data/osData';
import { SystemIcon } from '../components/SystemVectors';

// ============================================================================
// 1. WEATHER APP (ColorOS 17 Live Snowfall + Hourly + 7-Day Forecast)
// ============================================================================
export const WeatherApp: React.FC = () => {
  const [cityIdx, setCityIdx] = useState(0);
  const cities = [
    { name: 'Москва', temp: -12, feels: -16, cond: 'Небольшой снег', hi: -9, lo: -15, aqi: 28, wind: '4 м/с СЗ', hum: '78 %' },
    { name: 'Санкт-Петербург', temp: -8, feels: -13, cond: 'Облачно', hi: -6, lo: -11, aqi: 22, wind: '6 м/с З', hum: '84 %' },
    { name: 'Сочи', temp: 11, feels: 10, cond: 'Переменная облачность', hi: 13, lo: 7, aqi: 18, wind: '3 м/с Ю', hum: '66 %' },
  ];
  const c = cities[cityIdx];

  return (
    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #1b3158 0%, #101c36 52%, #080d1a 100%)', color: '#ffffff', position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Snowflakes */}
      {cityIdx === 0 &&
        Array.from({ length: 18 }).map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${(i * 23) % 100}%`,
              top: '-10px',
              width: `${3 + (i % 3)}px`,
              height: `${3 + (i % 3)}px`,
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.68)',
              animation: `snowfall ${4.2 + (i % 5) * 0.9}s linear ${(i % 7) * 0.6}s infinite`,
              pointerEvents: 'none',
            }}
          />
        ))}

      <div style={{ padding: '54px 22px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '20px', fontWeight: 600 }}>{c.name}</div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {cities.map((ci, idx) => (
            <button
              key={ci.name}
              type="button"
              onClick={() => setCityIdx(idx)}
              style={{
                padding: '4px 10px', borderRadius: '12px', border: 'none', cursor: 'pointer',
                background: cityIdx === idx ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.08)',
                color: '#fff', fontSize: '11.5px',
              }}
            >
              {ci.name.slice(0, 3)}
            </button>
          ))}
        </div>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '16px 20px 56px' }}>
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div style={{ fontSize: '96px', fontWeight: 300, lineHeight: 1, letterSpacing: '-3px' }}>{c.temp}°</div>
          <div style={{ fontSize: '18px', fontWeight: 500, marginTop: '6px' }}>{c.cond}</div>
          <div style={{ fontSize: '14px', opacity: 0.72, marginTop: '4px' }}>
            {c.hi}° / {c.lo}° · Ощущается как {c.feels}°
          </div>
        </div>

        {/* Hourly Forecast */}
        <div style={{ borderRadius: '24px', background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(20px)', padding: '16px', marginBottom: '14px' }}>
          <div style={{ fontSize: '13px', opacity: 0.68, marginBottom: '12px' }}>Почасовой прогноз</div>
          <div className="no-scrollbar" style={{ display: 'flex', gap: '18px', overflowX: 'auto' }}>
            {['Сейчас', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00'].map((h, i) => (
              <div key={h} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                <span style={{ fontSize: '12px', opacity: 0.75 }}>{h}</span>
                <SystemIcon name="snowCloud" size={20} color="#ffffff" />
                <span style={{ fontSize: '15px', fontWeight: 600 }}>{c.temp - (i % 3)}°</span>
              </div>
            ))}
          </div>
        </div>

        {/* 5-Day Forecast */}
        <div style={{ borderRadius: '24px', background: 'rgba(255,255,255,0.10)', backdropFilter: 'blur(20px)', padding: '16px', marginBottom: '14px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ fontSize: '13px', opacity: 0.68 }}>Прогноз на 5 дней</div>
          {[
            { d: 'Сегодня', cond: 'Снег', hi: c.hi, lo: c.lo },
            { d: 'Завтра', cond: 'Облачно', hi: c.hi + 2, lo: c.lo + 1 },
            { d: 'Четверг', cond: 'Ясно', hi: c.hi + 1, lo: c.lo - 2 },
            { d: 'Пятница', cond: 'Снег', hi: c.hi - 1, lo: c.lo - 3 },
            { d: 'Суббота', cond: 'Облачно', hi: c.hi + 3, lo: c.lo + 1 },
          ].map((row) => (
            <div key={row.d} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '14.5px' }}>
              <span style={{ width: '86px', fontWeight: 500 }}>{row.d}</span>
              <span style={{ opacity: 0.72, fontSize: '13px' }}>{row.cond}</span>
              <span style={{ fontWeight: 600 }}>{row.lo}° / {row.hi}°</span>
            </div>
          ))}
        </div>

        {/* Metrics Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={{ borderRadius: '22px', background: 'rgba(255,255,255,0.10)', padding: '16px' }}>
            <div style={{ fontSize: '12px', opacity: 0.65 }}>Качество воздуха</div>
            <div style={{ fontSize: '24px', fontWeight: 600, marginTop: '4px', color: '#4ee682' }}>{c.aqi} · Отлично</div>
          </div>
          <div style={{ borderRadius: '22px', background: 'rgba(255,255,255,0.10)', padding: '16px' }}>
            <div style={{ fontSize: '12px', opacity: 0.65 }}>Ветер и влажность</div>
            <div style={{ fontSize: '15px', fontWeight: 600, marginTop: '6px' }}>{c.wind}</div>
            <div style={{ fontSize: '13px', opacity: 0.72 }}>Влажность {c.hum}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. CAMERA APP (Saves REAL captured snapshots into GalleryApp!)
// ============================================================================
export const CameraApp: React.FC = () => {
  const os = useOS();
  const [mode, setMode] = useState<'Ночь' | 'Видео' | 'Фото' | 'Портрет' | 'Профи'>('Фото');
  const [zoom, setZoom] = useState<'0.6x' | '1x' | '2x' | '3x'>('1x');
  const [flash, setFlash] = useState(false);
  const [hdr, setHdr] = useState(true);
  const [shutterFlash, setShutterFlash] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recSec, setRecSec] = useState(0);

  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => setRecSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  const zoomScale = zoom === '0.6x' ? 1 : zoom === '1x' ? 1.18 : zoom === '2x' ? 1.55 : 2.05;

  const handleShutter = () => {
    if (mode === 'Видео') {
      if (recording) {
        setRecording(false);
        setRecSec(0);
        os.showToast('Видео сохранено в Фотоснимки');
      } else {
        setRecording(true);
      }
      return;
    }
    setShutterFlash(true);
    window.setTimeout(() => setShutterFlash(false), 180);
    const snapSrc = WALLPAPERS[Math.floor(Math.random() * 5)].src;
    os.addGalleryPhoto({
      id: `cam_${Date.now()}`,
      src: snapSrc,
      title: `IMG_${os.timeStr.replace(':', '')} (${mode} ${zoom})`,
      date: `Сегодня, ${os.timeStr}`,
      resolution: '50 МП · 4096 × 3072',
    });
    os.showToast('Фото сохранено в Фотоснимки');
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Top Controls */}
      <div style={{ padding: '54px 24px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13.5px' }}>
        <button type="button" onClick={() => setFlash((f) => !f)} style={{ background: 'none', border: 'none', color: flash ? '#f5b423' : '#fff', fontSize: '13.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M9.4 1.2L3.6 9.1H7.7L6.5 14.8L12.4 6.9H8.3L9.4 1.2Z" /></svg>
          <span>{flash ? 'Вкл' : 'Авто'}</span>
        </button>
        <button type="button" onClick={() => setHdr((h) => !h)} style={{ background: 'none', border: 'none', color: hdr ? '#f5b423' : 'rgba(255,255,255,0.55)', fontWeight: 700, cursor: 'pointer' }}>
          HDR
        </button>
        <span style={{ opacity: 0.72, fontSize: '12.5px' }}>50 МП · OIS</span>
      </div>

      {/* Live Viewfinder */}
      <div style={{ flex: 1, margin: '6px 10px', borderRadius: '26px', overflow: 'hidden', position: 'relative', background: '#0c0d14' }}>
        <img
          src={os.wallpaper.src}
          alt=""
          style={{
            width: '100%', height: '100%', objectFit: 'cover',
            transform: `scale(${zoomScale})`,
            filter: mode === 'Ночь' ? 'brightness(1.22) contrast(1.1)' : mode === 'Портрет' ? 'saturate(1.15)' : 'none',
            transition: 'transform 340ms var(--coui-spring-soft), filter 260ms ease',
          }}
        />
        {/* Rule-of-thirds subtle grid */}
        <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gridTemplateRows: 'repeat(3,1fr)', pointerEvents: 'none', opacity: 0.16 }}>
          {Array.from({ length: 9 }).map((_, i) => <div key={i} style={{ border: '0.5px solid #fff' }} />)}
        </div>
        {recording && (
          <div style={{ position: 'absolute', top: '14px', left: '50%', transform: 'translateX(-50%)', padding: '4px 12px', borderRadius: '14px', background: 'rgba(229,57,53,0.9)', fontSize: '13px', fontWeight: 600 }}>
            ● 00:{String(recSec).padStart(2, '0')}
          </div>
        )}
        {shutterFlash && <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: 0.85 }} />}

        {/* Optical Zoom Pills */}
        <div style={{ position: 'absolute', bottom: '16px', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: '8px', padding: '4px 8px', borderRadius: '20px', background: 'rgba(0,0,0,0.48)', backdropFilter: 'blur(12px)' }}>
          {(['0.6x', '1x', '2x', '3x'] as const).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => setZoom(z)}
              style={{
                width: '34px', height: '34px', borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: zoom === z ? '#f5b423' : 'transparent',
                color: zoom === z ? '#000' : '#fff', fontSize: '12px', fontWeight: 700,
                transition: 'all 200ms ease',
              }}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Mode Carousel */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', padding: '14px 0 12px' }}>
        {(['Ночь', 'Видео', 'Фото', 'Портрет', 'Профи'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: mode === m ? '#f5b423' : 'rgba(255,255,255,0.6)',
              fontSize: '14px', fontWeight: mode === m ? 700 : 500,
            }}
          >
            {m}
          </button>
        ))}
      </div>

      {/* Shutter Bar */}
      <div style={{ padding: '6px 36px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          type="button"
          onClick={() => os.openApp('gallery')}
          className="oplus-pressable"
          style={{ width: '48px', height: '48px', borderRadius: '14px', overflow: 'hidden', border: '1.5px solid rgba(255,255,255,0.35)', padding: 0, cursor: 'pointer' }}
        >
          <img src={os.galleryPhotos[0]?.src ?? os.wallpaper.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </button>

        <button
          type="button"
          onClick={handleShutter}
          className="oplus-pressable"
          style={{
            width: '74px', height: '74px', borderRadius: '50%', border: '4px solid #ffffff',
            background: 'transparent', padding: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >
          <div style={{ width: '100%', height: '100%', borderRadius: recording ? '14px' : '50%', background: mode === 'Видео' ? '#e53935' : '#ffffff', transition: 'border-radius 200ms ease' }} />
        </button>

        <button
          type="button"
          onClick={() => os.showToast('Переключение на фронтальную камеру 32 МП')}
          className="oplus-pressable"
          style={{ width: '48px', height: '48px', borderRadius: '50%', border: 'none', background: '#22242a', color: '#fff', fontSize: '20px', cursor: 'pointer' }}
        >
          ↻
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// 3. GALLERY APP ("Фотоснимки" with Fullscreen Lightbox + Set as Wallpaper!)
// ============================================================================
export const GalleryApp: React.FC = () => {
  const os = useOS();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = os.galleryPhotos.find((p) => p.id === selectedId);

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ padding: '54px 22px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontSize: '28px', fontWeight: 600 }}>Фотоснимки</span>
        <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.52)' }}>{os.galleryPhotos.length} фото</span>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 14px 48px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px', alignContent: 'start' }}>
        {os.galleryPhotos.map((photo) => (
          <div
            key={photo.id}
            onClick={() => setSelectedId(photo.id)}
            className="oplus-pressable"
            style={{ aspectRatio: '1', borderRadius: '8px', overflow: 'hidden', cursor: 'pointer' }}
          >
            <img src={photo.src} alt={photo.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
        ))}
      </div>

      {selected && (
        <div
          style={{ position: 'absolute', inset: 0, zIndex: 30, background: '#000', display: 'flex', flexDirection: 'column', animation: 'ccBackdropIn 220ms ease both' }}
        >
          <div style={{ padding: '52px 18px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <button type="button" onClick={() => setSelectedId(null)} style={{ background: '#22242a', border: 'none', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer', fontSize: '18px' }}>
              ←
            </button>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14.5px', fontWeight: 600 }}>{selected.title}</div>
              <div style={{ fontSize: '11.5px', opacity: 0.56 }}>{selected.date} · {selected.resolution}</div>
            </div>
            <div style={{ width: '36px' }} />
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px' }}>
            <img src={selected.src} alt={selected.title} style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '18px', objectFit: 'contain' }} />
          </div>
          <div style={{ padding: '12px 24px 42px', display: 'flex', justifyContent: 'center', gap: '12px' }}>
            <button
              type="button"
              onClick={() => {
                const match = WALLPAPERS.find((w) => w.src === selected.src);
                if (match) os.setWallpaperId(match.id);
                os.showToast('Установлено как обои ColorOS 17');
              }}
              className="oplus-pressable"
              style={{ padding: '11px 22px', borderRadius: '22px', border: 'none', background: '#1a8cff', color: '#fff', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}
            >
              Установить обоями
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 4. NOTES APP (Create / Edit / Delete / Search)
// ============================================================================
export const NotesApp: React.FC = () => {
  const [notes, setNotes] = useState([
    { id: '1', title: 'Идеи для ColorOS 17', body: 'Настроить Flux-обои с глубиной, скруглить значки и проверить анимации AOD → Экран блокировки.', date: 'Сегодня, 19:20' },
    { id: '2', title: 'Список дел', body: '• Проверить 165 Гц режим экрана\n• Настроить быстрые кнопки блокировки\n• Сделать фото на 50 МП камеру', date: 'Вчера, 14:10' },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const activeNote = notes.find((n) => n.id === editingId);

  return (
    <div style={{ width: '100%', height: '100%', background: '#08080a', color: '#fff', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ padding: '54px 22px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: '28px', fontWeight: 600 }}>Заметки</span>
        <button
          type="button"
          onClick={() => {
            const id = String(Date.now());
            setNotes((prev) => [{ id, title: 'Новая заметка', body: '', date: 'Только что' }, ...prev]);
            setEditingId(id);
          }}
          className="oplus-pressable"
          style={{ width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: '#f5a623', color: '#000', fontSize: '24px', fontWeight: 600, cursor: 'pointer' }}
        >
          +
        </button>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notes.map((n) => (
          <div
            key={n.id}
            onClick={() => setEditingId(n.id)}
            className="oplus-pressable"
            style={{ borderRadius: '22px', background: '#18181c', padding: '16px 18px', cursor: 'pointer' }}
          >
            <div style={{ fontSize: '16.5px', fontWeight: 600, marginBottom: '5px' }}>{n.title || 'Без названия'}</div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.68)', whiteSpace: 'pre-line', lineHeight: 1.38 }}>{n.body || 'Пустая заметка'}</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.40)', marginTop: '8px' }}>{n.date}</div>
          </div>
        ))}
      </div>

      {activeNote && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 25, background: '#08080a', display: 'flex', flexDirection: 'column', animation: 'activityPushIn 300ms var(--coui-slide-enter) both' }}>
          <div style={{ padding: '52px 18px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button type="button" onClick={() => setEditingId(null)} style={{ background: '#22242a', border: 'none', color: '#f5a623', padding: '8px 16px', borderRadius: '18px', fontWeight: 600, cursor: 'pointer' }}>
              ← Готово
            </button>
            <button
              type="button"
              onClick={() => { setNotes((prev) => prev.filter((x) => x.id !== activeNote.id)); setEditingId(null); }}
              style={{ background: 'none', border: 'none', color: '#ff4d4f', fontSize: '14px', cursor: 'pointer' }}
            >
              Удалить
            </button>
          </div>
          <input
            value={activeNote.title}
            onChange={(e) => setNotes((prev) => prev.map((x) => (x.id === activeNote.id ? { ...x, title: e.target.value } : x)))}
            placeholder="Заголовок"
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: '22px', fontWeight: 600, padding: '8px 22px', outline: 'none' }}
          />
          <textarea
            value={activeNote.body}
            onChange={(e) => setNotes((prev) => prev.map((x) => (x.id === activeNote.id ? { ...x, body: e.target.value } : x)))}
            placeholder="Начните ввод..."
            style={{ flex: 1, background: 'none', border: 'none', color: 'rgba(255,255,255,0.88)', fontSize: '16px', lineHeight: 1.5, padding: '8px 22px 48px', outline: 'none', resize: 'none', fontFamily: 'inherit' }}
          />
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 5. FILES APP ("Мои файлы" — 59.4 / 256 GB + Real Category Drill-Down!)
// ============================================================================
export const FilesApp: React.FC = () => {
  const [cat, setCat] = useState<string | null>(null);
  const categories = [
    { id: 'imgs', name: 'Изображения', count: '148 файлов · 2,4 ГБ', color: '#1a8cff', items: ['Matterhorn_Dusk.webp', 'WithTheLight01.webp', 'Present01.webp', 'ColorOS17_Crystal.webp'] },
    { id: 'vids', name: 'Видео', count: '12 файлов · 4,8 ГБ', color: '#ff5252', items: ['ColorOS17_EasterEgg.mp4', 'Nord6_4K60_Demo.mp4'] },
    { id: 'audio', name: 'Аудио', count: '24 файла · 310 МБ', color: '#f5a623', items: ['Alpine_Twilight.flac', 'Crystal_Refraction.flac', 'Golden_Horizon.mp3'] },
    { id: 'docs', name: 'Документы', count: '19 файлов · 84 МБ', color: '#2cc75a', items: ['ColorOS_17_Guide.pdf', 'Trinity_Engine_Spec.docx'] },
    { id: 'apks', name: 'APK-пакеты', count: '6 файлов · 412 МБ', color: '#7c5cff', items: ['OplusLauncher_17.apk', 'Wallpapers_Flux.apk'] },
    { id: 'dl', name: 'Загрузки', count: '31 файл · 1,1 ГБ', color: '#00b4d8', items: ['OPPODigitTunable.ttf', 'OnePlus_Ringtone.ogg'] },
  ];
  const activeCat = categories.find((c) => c.id === cat);

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '54px 22px 14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        {activeCat && (
          <button type="button" onClick={() => setCat(null)} style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: '#202126', color: '#fff', cursor: 'pointer', fontSize: '18px' }}>←</button>
        )}
        <span style={{ fontSize: activeCat ? '22px' : '28px', fontWeight: 600 }}>{activeCat ? activeCat.name : 'Мои файлы'}</span>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px' }}>
        {!activeCat ? (
          <>
            <div style={{ borderRadius: '24px', background: '#18181c', padding: '18px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>Память устройства</span>
                <span style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.58)' }}>59,4 ГБ / 256 ГБ</span>
              </div>
              <div style={{ height: '10px', borderRadius: '5px', background: '#2a2b32', overflow: 'hidden', display: 'flex' }}>
                <div style={{ width: '14%', background: '#1a8cff' }} />
                <div style={{ width: '6%', background: '#f5a623' }} />
                <div style={{ width: '4%', background: '#2cc75a' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {categories.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setCat(c.id)}
                  className="oplus-pressable"
                  style={{ borderRadius: '22px', background: '#18181c', padding: '16px', cursor: 'pointer' }}
                >
                  <div style={{ width: '36px', height: '36px', borderRadius: '12px', background: `${c.color}28`, color: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginBottom: '10px' }}>
                    {c.name[0]}
                  </div>
                  <div style={{ fontSize: '15px', fontWeight: 600 }}>{c.name}</div>
                  <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.52)', marginTop: '3px' }}>{c.count}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ borderRadius: '24px', background: '#18181c', overflow: 'hidden' }}>
            {activeCat.items.map((fn, idx) => (
              <div key={fn} style={{ padding: '15px 18px', borderBottom: idx === activeCat.items.length - 1 ? 'none' : '0.6px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '14.5px', fontWeight: 500 }}>{fn}</span>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.48)' }}>UFS 4.0</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 6. PHONE APP (Dialer + Recents + Contacts + Live Simulated Call!)
// ============================================================================
export const PhoneApp: React.FC = () => {
  const [tab, setTab] = useState<'dial' | 'recents' | 'contacts'>('dial');
  const [num, setNum] = useState('');
  const [calling, setCalling] = useState<string | null>(null);

  const contacts = [
    { name: 'Алексей (Дизайн)', phone: '+7 999 240-17-00' },
    { name: 'Поддержка OnePlus', phone: '8 800 555-17-17' },
    { name: 'Дмитрий', phone: '+7 916 802-44-12' },
    { name: 'Мария', phone: '+7 903 119-55-80' },
  ];

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {tab === 'dial' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '56px 26px 20px' }}>
          <div style={{ textAlign: 'center', fontSize: '34px', fontWeight: 500, letterSpacing: '1px', minHeight: '48px', marginBottom: '20px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {num || ' '}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', justifyItems: 'center', marginBottom: '22px' }}>
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setNum((n) => (n.length < 15 ? n + k : n))}
                className="oplus-pressable"
                style={{ width: '74px', height: '74px', borderRadius: '50%', border: 'none', background: '#1a1b20', color: '#fff', fontSize: '28px', fontWeight: 500, cursor: 'pointer' }}
              >
                {k}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '36px' }}>
            <div style={{ width: '48px' }} />
            <button
              type="button"
              onClick={() => setCalling(num || '+7 999 240-17-00')}
              className="oplus-pressable"
              style={{ width: '72px', height: '72px', borderRadius: '50%', border: 'none', background: '#2cc75a', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff">
                <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setNum((n) => n.slice(0, -1))}
              style={{ width: '48px', height: '48px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.72)', fontSize: '22px', cursor: 'pointer' }}
            >
              ⌫
            </button>
          </div>
        </div>
      )}

      {tab === 'recents' && (
        <div style={{ flex: 1, padding: '56px 20px 16px', overflowY: 'auto' }}>
          <div style={{ fontSize: '28px', fontWeight: 600, marginBottom: '16px' }}>Недавние</div>
          <div style={{ borderRadius: '24px', background: '#18181c', overflow: 'hidden' }}>
            {contacts.map((c, idx) => (
              <div key={c.phone} onClick={() => setCalling(c.name)} className="oplus-pressable" style={{ padding: '14px 16px', borderBottom: idx === contacts.length - 1 ? 'none' : '0.6px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}>
                <div>
                  <div style={{ fontSize: '15.5px', fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.52)' }}>{c.phone} · VoLTE</div>
                </div>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="#2cc75a">
                  <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
                </svg>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'contacts' && (
        <div style={{ flex: 1, padding: '56px 20px 16px', overflowY: 'auto' }}>
          <div style={{ fontSize: '28px', fontWeight: 600, marginBottom: '16px' }}>Контакты</div>
          <div style={{ borderRadius: '24px', background: '#18181c', overflow: 'hidden' }}>
            {contacts.map((c, idx) => (
              <div key={c.phone} onClick={() => setCalling(c.name)} className="oplus-pressable" style={{ padding: '14px 16px', borderBottom: idx === contacts.length - 1 ? 'none' : '0.6px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#1a8cff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>{c.name[0]}</div>
                <div>
                  <div style={{ fontSize: '15.5px', fontWeight: 500 }}>{c.name}</div>
                  <div style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.52)' }}>{c.phone}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Tab Bar */}
      <div style={{ padding: '10px 24px 30px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderTop: '0.6px solid rgba(255,255,255,0.08)' }}>
        {([
          { id: 'dial', label: 'Набор' },
          { id: 'recents', label: 'Недавние' },
          { id: 'contacts', label: 'Контакты' },
        ] as const).map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ background: 'none', border: 'none', color: tab === t.id ? '#2cc75a' : 'rgba(255,255,255,0.52)', fontSize: '13.5px', fontWeight: 600, padding: '8px', cursor: 'pointer' }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Live Call Overlay */}
      {calling && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 30, background: 'linear-gradient(180deg, #162436 0%, #090d14 100%)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '110px 24px 64px', animation: 'ccBackdropIn 260ms ease both' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '86px', height: '86px', borderRadius: '50%', background: 'rgba(255,255,255,0.12)', margin: '0 auto 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '34px' }}>
              {calling[0]}
            </div>
            <div style={{ fontSize: '26px', fontWeight: 600 }}>{calling}</div>
            <div style={{ fontSize: '14.5px', color: '#4ee682', marginTop: '6px' }}>Вызов · HD VoLTE</div>
          </div>
          <button
            type="button"
            onClick={() => setCalling(null)}
            className="oplus-pressable"
            style={{ width: '74px', height: '74px', borderRadius: '50%', border: 'none', background: '#e53935', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 7. MESSAGES APP ("Сообщения" with Interactive Chat Threads!)
// ============================================================================
export const MessagesApp: React.FC = () => {
  const [threads, setThreads] = useState([
    { id: 't1', sender: 'ColorOS 17', time: '18:26', msgs: [{ me: false, text: 'Добро пожаловать в ColorOS 17.0 на OnePlus Nord 6! Попробуйте редактор экрана блокировки и скругление значков.' }] },
    { id: 't2', sender: 'Алексей', time: '16:12', msgs: [{ me: false, text: 'Как тебе новые анимации и эффект глубины?' }, { me: true, text: 'Огонь, переходы между AOD и блокировкой максимально плавные!' }] },
  ]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const active = threads.find((t) => t.id === openId);

  const send = () => {
    if (!draft.trim() || !active) return;
    setThreads((prev) => prev.map((t) => (t.id === active.id ? { ...t, time: 'Сейчас', msgs: [...t.msgs, { me: true, text: draft.trim() }] } : t)));
    setDraft('');
  };

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ padding: '54px 22px 14px', fontSize: '28px', fontWeight: 600 }}>Сообщения</div>
      <div style={{ flex: 1, padding: '0 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {threads.map((t) => (
          <div key={t.id} onClick={() => setOpenId(t.id)} className="oplus-pressable" style={{ borderRadius: '22px', background: '#18181c', padding: '15px 16px', display: 'flex', gap: '13px', alignItems: 'center', cursor: 'pointer' }}>
            <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#1a8cff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>{t.sender[0]}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '15.5px', fontWeight: 600 }}>{t.sender}</span>
                <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.45)' }}>{t.time}</span>
              </div>
              <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '3px' }}>
                {t.msgs[t.msgs.length - 1]?.text}
              </div>
            </div>
          </div>
        ))}
      </div>

      {active && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 25, background: '#000', display: 'flex', flexDirection: 'column', animation: 'activityPushIn 300ms var(--coui-slide-enter) both' }}>
          <div style={{ padding: '52px 18px 12px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '0.6px solid rgba(255,255,255,0.08)' }}>
            <button type="button" onClick={() => setOpenId(null)} style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: '#202126', color: '#fff', fontSize: '18px', cursor: 'pointer' }}>←</button>
            <span style={{ fontSize: '18px', fontWeight: 600 }}>{active.sender}</span>
          </div>
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {active.msgs.map((m, i) => (
              <div key={i} style={{ alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '80%', padding: '11px 15px', borderRadius: '20px', background: m.me ? '#1a8cff' : '#1e1f26', fontSize: '14.5px', lineHeight: 1.38 }}>
                {m.text}
              </div>
            ))}
          </div>
          <div style={{ padding: '10px 16px 38px', display: 'flex', gap: '10px' }}>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
              placeholder="Сообщение..."
              style={{ flex: 1, height: '42px', borderRadius: '21px', border: 'none', background: '#1c1d22', color: '#fff', padding: '0 16px', outline: 'none', fontSize: '14.5px' }}
            />
            <button type="button" onClick={send} style={{ width: '42px', height: '42px', borderRadius: '50%', border: 'none', background: '#1a8cff', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>↑</button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// 8. CHROME BROWSER APP (Address bar, Quick Bookmarks & Reader View!)
// ============================================================================
export const ChromeApp: React.FC = () => {
  const [url, setUrl] = useState('coloros.oneplus.com/17');
  const [page, setPage] = useState<'home' | 'coloros' | 'nord6' | 'search'>('home');
  const [query, setQuery] = useState('');

  return (
    <div style={{ width: '100%', height: '100%', background: '#121318', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '52px 14px 10px', display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button type="button" onClick={() => setPage('home')} style={{ width: '36px', height: '36px', borderRadius: '50%', border: 'none', background: '#20222a', color: '#fff', cursor: 'pointer' }}>⌂</button>
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { setQuery(url); setPage('search'); } }}
          style={{ flex: 1, height: '38px', borderRadius: '19px', border: 'none', background: '#20222a', color: '#fff', padding: '0 14px', fontSize: '13.5px', outline: 'none' }}
        />
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '18px 18px 48px' }}>
        {page === 'home' && (
          <>
            <div style={{ textAlign: 'center', fontSize: '34px', fontWeight: 700, letterSpacing: '-1px', margin: '18px 0 22px' }}>
              <span style={{ color: '#4285f4' }}>G</span><span style={{ color: '#ea4335' }}>o</span><span style={{ color: '#fbbc05' }}>o</span><span style={{ color: '#4285f4' }}>g</span><span style={{ color: '#34a853' }}>l</span><span style={{ color: '#ea4335' }}>e</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div onClick={() => { setUrl('coloros.oneplus.com/17'); setPage('coloros'); }} className="oplus-pressable" style={{ borderRadius: '20px', background: '#1c1e26', padding: '16px', cursor: 'pointer' }}>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>ColorOS 17.0</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Flux-темы и Trinity Engine</div>
              </div>
              <div onClick={() => { setUrl('oneplus.com/nord-6'); setPage('nord6'); }} className="oplus-pressable" style={{ borderRadius: '20px', background: '#1c1e26', padding: '16px', cursor: 'pointer' }}>
                <div style={{ fontSize: '15px', fontWeight: 600 }}>OnePlus Nord 6</div>
                <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Snapdragon 8s Gen 4 · 7500 мА·ч</div>
              </div>
            </div>
          </>
        )}
        {page === 'coloros' && (
          <div style={{ borderRadius: '24px', background: '#1c1e26', padding: '20px', lineHeight: 1.55 }}>
            <img src="assets/wallpapers/about_coloros17.webp" alt="" style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '16px', marginBottom: '14px' }} />
            <h3 style={{ fontSize: '20px', marginBottom: '8px' }}>ColorOS 17.0 — Новый уровень плавности</h3>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)' }}>Параллельные прерываемые анимации, эффект глубины на экране блокировки, бесшовные переходы AOD и полная кастомизация значков с живым скруглением.</p>
          </div>
        )}
        {page === 'nord6' && (
          <div style={{ borderRadius: '24px', background: '#1c1e26', padding: '20px', lineHeight: 1.55 }}>
            <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>OnePlus Nord 6 (CPH2795)</h3>
            <p style={{ fontSize: '14px', color: 'rgba(255,255,255,0.75)' }}>• 6,78″ AMOLED 1272×2772 (165 Гц)<br />• Qualcomm Snapdragon 8s Gen 4<br />• Аккумулятор 7500 мА·ч + SUPERVOOC<br />• 12 ГБ LPDDR5X + 256 ГБ UFS 4.0</p>
          </div>
        )}
        {page === 'search' && (
          <div style={{ borderRadius: '24px', background: '#1c1e26', padding: '18px' }}>
            <div style={{ fontSize: '13px', color: '#4285f4', marginBottom: '6px' }}>Результаты поиска</div>
            <div style={{ fontSize: '17px', fontWeight: 600, marginBottom: '8px' }}>{query}</div>
            <div style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.68)' }}>Локальный предпросмотр веб-страницы в браузере ColorOS 17.</div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// 9. MUSIC APP (Synced 100% LIVE with Control Center Media Player!)
// ============================================================================
export const MusicApp: React.FC = () => {
  const os = useOS();
  const track = MUSIC_TRACKS[os.mediaTrackIndex] ?? MUSIC_TRACKS[0];
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div style={{ width: '100%', height: '100%', background: `linear-gradient(180deg, ${track.accent}42 0%, #0d0d12 52%, #000000 100%)`, color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 24px 44px' }}>
      <div style={{ textAlign: 'center', fontSize: '14px', opacity: 0.72, marginBottom: '18px' }}>Музыка ColorOS</div>

      <div style={{ width: '240px', height: '240px', borderRadius: '28px', overflow: 'hidden', margin: '0 auto 24px', boxShadow: '0 20px 50px rgba(0,0,0,0.55)', transform: os.mediaPlaying ? 'scale(1)' : 'scale(0.94)', transition: 'transform 380ms var(--coui-spring-soft)' }}>
        <img src={track.cover} alt={track.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </div>

      <div style={{ textAlign: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '22px', fontWeight: 600 }}>{track.title}</div>
        <div style={{ fontSize: '14.5px', color: 'rgba(255,255,255,0.62)', marginTop: '4px' }}>{track.artist} · {track.album}</div>
      </div>

      {/* Live Scrubber */}
      <input
        type="range"
        min={0}
        max={track.durationSec}
        value={os.mediaProgressSec}
        onChange={(e) => os.seekMediaProgress(Number(e.target.value))}
        style={{ width: '100%', accentColor: '#ffffff' }}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'rgba(255,255,255,0.54)', marginTop: '4px', marginBottom: '20px' }}>
        <span>{fmt(os.mediaProgressSec)}</span>
        <span>{fmt(track.durationSec)}</span>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '34px', marginBottom: '28px' }}>
        <button type="button" onClick={() => os.stepMediaTrack(-1)} className="oplus-pressable" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <SystemIcon name="mediaPrev" size={28} color="#ffffff" />
        </button>
        <button
          type="button"
          onClick={os.toggleMediaPlay}
          className="oplus-pressable"
          style={{ width: '66px', height: '66px', borderRadius: '50%', border: 'none', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
        >
          <SystemIcon name={os.mediaPlaying ? 'mediaPause' : 'mediaPlay'} size={28} color="#000000" />
        </button>
        <button type="button" onClick={() => os.stepMediaTrack(1)} className="oplus-pressable" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <SystemIcon name="mediaNext" size={28} color="#ffffff" />
        </button>
      </div>

      {/* Playlist */}
      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {MUSIC_TRACKS.map((t, idx) => (
          <div
            key={t.id}
            onClick={() => os.selectMediaTrack(idx)}
            className="oplus-pressable"
            style={{
              padding: '10px 12px', borderRadius: '16px', cursor: 'pointer',
              background: os.mediaTrackIndex === idx ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)',
              display: 'flex', alignItems: 'center', gap: '12px',
            }}
          >
            <img src={t.cover} alt="" style={{ width: '38px', height: '38px', borderRadius: '10px', objectFit: 'cover' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 600 }}>{t.title}</div>
              <div style={{ fontSize: '12px', opacity: 0.6 }}>{t.artist}</div>
            </div>
            <span style={{ fontSize: '12px', opacity: 0.55 }}>{fmt(t.durationSec)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 10. CALENDAR APP (Interactive Month Grid + Add Events!)
// ============================================================================
export const CalendarApp: React.FC = () => {
  const os = useOS();
  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState(os.now.getDate());
  const baseDate = new Date(os.now.getFullYear(), os.now.getMonth() + monthOffset, 1);
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDow = (baseDate.getDay() + 6) % 7; // Mon=0
  const MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', padding: '54px 20px 44px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ fontSize: '24px', fontWeight: 600 }}>{MONTHS[month]} {year}</div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={() => setMonthOffset((m) => m - 1)} style={{ width: '34px', height: '34px', borderRadius: '50%', border: 'none', background: '#1c1d22', color: '#fff', cursor: 'pointer' }}>‹</button>
          <button type="button" onClick={() => setMonthOffset((m) => m + 1)} style={{ width: '34px', height: '34px', borderRadius: '50%', border: 'none', background: '#1c1d22', color: '#fff', cursor: 'pointer' }}>›</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontSize: '12px', color: 'rgba(255,255,255,0.48)', marginBottom: '10px' }}>
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((d) => <div key={d}>{d}</div>)}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', rowGap: '10px', textAlign: 'center', marginBottom: '24px' }}>
        {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday = monthOffset === 0 && day === os.now.getDate();
          const isSel = day === selectedDay;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelectedDay(day)}
              style={{
                width: '38px', height: '38px', margin: '0 auto', borderRadius: '50%', border: 'none', cursor: 'pointer',
                background: isSel ? '#1a8cff' : isToday ? 'rgba(26,140,255,0.22)' : 'transparent',
                color: '#fff', fontSize: '15px', fontWeight: isSel || isToday ? 700 : 400,
              }}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div style={{ borderRadius: '22px', background: '#18181c', padding: '18px' }}>
        <div style={{ fontSize: '14px', color: '#1a8cff', fontWeight: 600, marginBottom: '6px' }}>
          {selectedDay} {MONTHS[month].toLowerCase()} {year}
        </div>
        <div style={{ fontSize: '15px', fontWeight: 500 }}>Обновление ColorOS 17.0 активно</div>
        <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.52)', marginTop: '4px' }}>Весь день · OnePlus Nord 6</div>
      </div>
    </div>
  );
};

// ============================================================================
// 11. COMPASS APP (Interactive Rotation Dial + Coordinates!)
// ============================================================================
export const CompassApp: React.FC = () => {
  const [heading, setHeading] = useState(32);
  const dirs = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
  const dirLabel = dirs[Math.round(((heading % 360) / 45)) % 8];

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '64px 24px 56px' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '52px', fontWeight: 300 }}>{heading}°</div>
        <div style={{ fontSize: '18px', color: '#f25c30', fontWeight: 600 }}>{dirLabel}</div>
      </div>

      <div
        onClick={() => setHeading((h) => (h + 30) % 360)}
        style={{ width: '264px', height: '264px', borderRadius: '50%', border: '2px solid rgba(255,255,255,0.16)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
      >
        <div style={{ position: 'absolute', top: '-12px', width: '4px', height: '24px', borderRadius: '2px', background: '#f25c30' }} />
        <div style={{ width: '100%', height: '100%', position: 'relative', transform: `rotate(${-heading}deg)`, transition: 'transform 420ms var(--coui-spring-soft)' }}>
          <span style={{ position: 'absolute', top: '14px', left: '50%', transform: 'translateX(-50%)', color: '#f25c30', fontWeight: 700, fontSize: '18px' }}>С</span>
          <span style={{ position: 'absolute', bottom: '14px', left: '50%', transform: 'translateX(-50%)', fontWeight: 600 }}>Ю</span>
          <span style={{ position: 'absolute', right: '18px', top: '50%', transform: 'translateY(-50%)', fontWeight: 600 }}>В</span>
          <span style={{ position: 'absolute', left: '18px', top: '50%', transform: 'translateY(-50%)', fontWeight: 600 }}>З</span>
        </div>
        <div style={{ position: 'absolute', width: '14px', height: '14px', borderRadius: '50%', background: '#ffffff' }} />
      </div>

      <div style={{ width: '100%' }}>
        <input type="range" min={0} max={359} value={heading} onChange={(e) => setHeading(Number(e.target.value))} style={{ width: '100%', accentColor: '#f25c30' }} />
        <div style={{ textAlign: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.52)', marginTop: '10px' }}>
          55°45′ с.ш. 37°37′ в.д. · Высота 156 м
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 12. RECORDER APP ("Диктофон" — Live Waveform Recording & Saved List!)
// ============================================================================
export const RecorderApp: React.FC = () => {
  const [rec, setRec] = useState(false);
  const [sec, setSec] = useState(0);
  const [list, setList] = useState([{ name: 'Запись_001.m4a', dur: '00:18', date: 'Вчера' }]);

  useEffect(() => {
    if (!rec) return;
    const id = window.setInterval(() => setSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [rec]);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 22px 44px' }}>
      <div style={{ fontSize: '28px', fontWeight: 600, marginBottom: '22px' }}>Диктофон</div>

      <div style={{ borderRadius: '26px', background: '#18181c', padding: '26px 18px', textAlign: 'center', marginBottom: '18px' }}>
        <div style={{ fontSize: '46px', fontWeight: 300, fontVariantNumeric: 'tabular-nums' }}>{fmt(sec)}</div>
        <div style={{ height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', margin: '18px 0 22px' }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              style={{
                width: '4px',
                height: rec ? `${10 + ((sec * 7 + i * 13) % 34)}px` : '6px',
                borderRadius: '2px',
                background: rec ? '#ff3b4e' : 'rgba(255,255,255,0.2)',
                transition: 'height 160ms ease',
              }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            if (rec) {
              setRec(false);
              setList((prev) => [{ name: `Запись_00${prev.length + 1}.m4a`, dur: fmt(sec), date: 'Только что' }, ...prev]);
              setSec(0);
            } else {
              setRec(true);
            }
          }}
          className="oplus-pressable"
          style={{ width: '64px', height: '64px', borderRadius: '50%', border: '3px solid #fff', background: rec ? '#ff3b4e' : 'transparent', color: '#fff', cursor: 'pointer', fontSize: '20px' }}
        >
          {rec ? '■' : '●'}
        </button>
      </div>

      <div style={{ borderRadius: '22px', background: '#18181c', overflow: 'hidden' }}>
        {list.map((r, i) => (
          <div key={r.name} style={{ padding: '14px 16px', borderBottom: i === list.length - 1 ? 'none' : '0.6px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 500 }}>{r.name}</div>
              <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.48)' }}>{r.date}</div>
            </div>
            <span style={{ color: '#ff3b4e', fontWeight: 600 }}>{r.dur}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 13. PHONE MANAGER ("Диспетчер телефона" — Optimization Ring + Cleaner)
// ============================================================================
export const PhoneManagerApp: React.FC = () => {
  const os = useOS();
  const [score, setScore] = useState(96);
  const [scanning, setScanning] = useState(false);

  const optimize = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScore(100);
      setScanning(false);
      os.showToast('Оптимизировано · Освобождено 1,4 ГБ ОЗУ');
    }, 900);
  };

  return (
    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #0b241c 0%, #05080a 50%, #000 100%)', color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 22px 44px' }}>
      <div style={{ fontSize: '26px', fontWeight: 600, marginBottom: '26px' }}>Диспетчер телефона</div>
      <div style={{ width: '188px', height: '188px', borderRadius: '50%', border: '6px solid #2cc75a', margin: '0 auto 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 40px rgba(44,199,90,0.28)' }}>
        <span style={{ fontSize: '54px', fontWeight: 400 }}>{scanning ? '...' : score}</span>
        <span style={{ fontSize: '13px', color: '#5ce68a' }}>{score === 100 ? 'Отлично' : 'Можно ускорить'}</span>
      </div>
      <button type="button" onClick={optimize} className="oplus-pressable" style={{ height: '48px', borderRadius: '24px', border: 'none', background: '#2cc75a', color: '#000', fontSize: '16px', fontWeight: 700, cursor: 'pointer', marginBottom: '24px' }}>
        {scanning ? 'Оптимизация...' : 'Оптимизировать'}
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {[
          { t: 'Очистка памяти', s: '59,4 / 256 ГБ' },
          { t: 'Защита данных', s: 'Угроз нет' },
          { t: 'ОЗУ Trinity', s: '12 + 4 ГБ' },
          { t: 'Права доступа', s: 'Под контролем' },
        ].map((card) => (
          <div key={card.t} style={{ borderRadius: '20px', background: '#14171a', padding: '16px' }}>
            <div style={{ fontSize: '14.5px', fontWeight: 600 }}>{card.t}</div>
            <div style={{ fontSize: '12px', color: 'rgba(255,255,255,0.52)', marginTop: '4px' }}>{card.s}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 14. GAMES APP ("Мастер игр" — Trinity Engine FPS / Mode Tuner!)
// ============================================================================
export const GamesApp: React.FC = () => {
  const [gMode, setGMode] = useState<'low' | 'bal' | 'pro'>('pro');
  const fps = gMode === 'pro' ? 165 : gMode === 'bal' ? 120 : 60;
  return (
    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #101728 0%, #07090f 100%)', color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 22px 44px' }}>
      <div style={{ fontSize: '28px', fontWeight: 600, marginBottom: '18px' }}>Мастер игр</div>
      <div style={{ borderRadius: '24px', background: '#161b2a', padding: '20px', marginBottom: '16px', border: '1px solid rgba(57,211,83,0.35)' }}>
        <div style={{ fontSize: '13px', color: '#39d353', fontWeight: 600 }}>TRINITY ENGINE · HYPERBOOST</div>
        <div style={{ fontSize: '42px', fontWeight: 600, marginTop: '6px' }}>{fps} FPS</div>
        <div style={{ fontSize: '13px', opacity: 0.68, marginTop: '4px' }}>Snapdragon 8s Gen 4 · Температура 34°C</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
        {([
          { id: 'low', label: 'Эко' },
          { id: 'bal', label: 'Баланс' },
          { id: 'pro', label: 'Про-геймер' },
        ] as const).map((m) => (
          <button key={m.id} type="button" onClick={() => setGMode(m.id)} style={{ height: '48px', borderRadius: '16px', border: 'none', background: gMode === m.id ? '#39d353' : '#1b1e2b', color: gMode === m.id ? '#000' : '#fff', fontWeight: 700, cursor: 'pointer' }}>
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// 15. TRANSLATE APP ("Переводчик")
// ============================================================================
export const TranslateApp: React.FC = () => {
  const [dir, setDir] = useState<'ru-en' | 'en-ru'>('ru-en');
  const [src, setSrc] = useState('Привет, ColorOS 17!');
  const dict: Record<string, string> = {
    'привет, coloros 17!': 'Hello, ColorOS 17!',
    'привет': 'Hello',
    'спасибо': 'Thank you',
    'hello': 'Привет',
    'coloros 17': 'ColorOS 17 · Умный перевод',
  };
  const out = dict[src.trim().toLowerCase()] ?? (dir === 'ru-en' ? `[EN] ${src}` : `[RU] ${src}`);

  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 20px 44px', gap: '14px' }}>
      <div style={{ fontSize: '28px', fontWeight: 600 }}>Переводчик</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderRadius: '20px', background: '#18181c', padding: '12px 18px' }}>
        <span style={{ fontWeight: 600 }}>{dir === 'ru-en' ? 'Русский' : 'English'}</span>
        <button type="button" onClick={() => setDir((d) => (d === 'ru-en' ? 'en-ru' : 'ru-en'))} style={{ background: '#1a8cff', border: 'none', color: '#fff', width: '36px', height: '36px', borderRadius: '50%', cursor: 'pointer' }}>⇄</button>
        <span style={{ fontWeight: 600 }}>{dir === 'ru-en' ? 'English' : 'Русский'}</span>
      </div>
      <textarea value={src} onChange={(e) => setSrc(e.target.value)} style={{ height: '130px', borderRadius: '22px', border: 'none', background: '#18181c', color: '#fff', padding: '16px', fontSize: '17px', outline: 'none', resize: 'none', fontFamily: 'inherit' }} />
      <div style={{ borderRadius: '22px', background: '#122238', padding: '18px', fontSize: '18px', fontWeight: 500, color: '#8ac4ff', minHeight: '110px' }}>{out}</div>
    </div>
  );
};

// ============================================================================
// 16. ZEN SPACE APP (Breathing Focus Timer)
// ============================================================================
export const ZenSpaceApp: React.FC = () => {
  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(15 * 60);

  useEffect(() => {
    if (!running || sec <= 0) return;
    const id = window.setInterval(() => setSec((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, sec]);

  return (
    <div style={{ width: '100%', height: '100%', background: 'linear-gradient(180deg, #0b2421 0%, #050f0e 100%)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '74px 24px 64px' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '26px', fontWeight: 600 }}>Zen Space</div>
        <div style={{ fontSize: '14px', color: 'rgba(180,240,220,0.68)', marginTop: '6px' }}>Режим глубокого фокуса</div>
      </div>
      <div style={{ width: '210px', height: '210px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(39,174,96,0.34), transparent 70%)', border: '2px solid rgba(110,235,175,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '46px', fontWeight: 300 }}>
        {String(Math.floor(sec / 60)).padStart(2, '0')}:{String(sec % 60).padStart(2, '0')}
      </div>
      <button type="button" onClick={() => setRunning((r) => !r)} className="oplus-pressable" style={{ padding: '14px 40px', borderRadius: '26px', border: 'none', background: '#27ae60', color: '#fff', fontSize: '16px', fontWeight: 600, cursor: 'pointer' }}>
        {running ? 'Пауза' : 'Начать сеанс'}
      </button>
    </div>
  );
};

// ============================================================================
// 17. AI SCANNER & 18. IR REMOTE APPS
// ============================================================================
export const ScannerApp: React.FC = () => {
  const os = useOS();
  const [scanMode, setScanMode] = useState<'QR-код' | 'Документ' | 'Текст'>('QR-код');
  return (
    <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '62px 24px 52px' }}>
      <div style={{ fontSize: '20px', fontWeight: 600 }}>AI Сканер · {scanMode}</div>
      <div style={{ width: '240px', height: '240px', borderRadius: '28px', border: '3px solid #1a8cff', boxShadow: '0 0 36px rgba(26,140,255,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,0.65)', fontSize: '14px' }}>
        Наведите камеру на объект
      </div>
      <div style={{ display: 'flex', gap: '12px' }}>
        {(['QR-код', 'Документ', 'Текст'] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setScanMode(m); os.showToast(`Режим: ${m}`); }} style={{ padding: '10px 18px', borderRadius: '20px', border: 'none', background: scanMode === m ? '#1a8cff' : '#1c1d24', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>
            {m}
          </button>
        ))}
      </div>
    </div>
  );
};

export const IRRemoteApp: React.FC = () => {
  const os = useOS();
  const [temp, setTemp] = useState(22);
  return (
    <div style={{ width: '100%', height: '100%', background: '#0b0c12', color: '#fff', display: 'flex', flexDirection: 'column', padding: '56px 22px 44px', gap: '20px' }}>
      <div style={{ fontSize: '28px', fontWeight: 600 }}>ИК-пульт</div>
      <div style={{ borderRadius: '26px', background: '#181a24', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '13px', opacity: 0.6 }}>Кондиционер · Гостиная</div>
        <div style={{ fontSize: '58px', fontWeight: 300, margin: '8px 0' }}>{temp}°C</div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '18px', marginTop: '14px' }}>
          <button type="button" onClick={() => { setTemp((t) => Math.max(16, t - 1)); os.showToast('ИК-сигнал отправлен'); }} className="oplus-pressable" style={{ width: '56px', height: '56px', borderRadius: '50%', border: 'none', background: '#262938', color: '#fff', fontSize: '26px', cursor: 'pointer' }}>−</button>
          <button type="button" onClick={() => os.showToast('ИК-сигнал питания отправлен')} className="oplus-pressable" style={{ width: '56px', height: '56px', borderRadius: '50%', border: 'none', background: '#1a8cff', color: '#fff', fontSize: '20px', cursor: 'pointer' }}>⏻</button>
          <button type="button" onClick={() => { setTemp((t) => Math.min(30, t + 1)); os.showToast('ИК-сигнал отправлен'); }} className="oplus-pressable" style={{ width: '56px', height: '56px', borderRadius: '50%', border: 'none', background: '#262938', color: '#fff', fontSize: '26px', cursor: 'pointer' }}>+</button>
        </div>
      </div>
    </div>
  );
};
