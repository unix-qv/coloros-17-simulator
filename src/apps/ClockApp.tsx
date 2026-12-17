import React, { useEffect, useRef, useState } from 'react';
import { useOS } from '../context/OSContext';

type ClockTab = 'alarm' | 'world' | 'stopwatch' | 'timer';

interface AlarmItem {
  id: string;
  time: string;
  label: string;
  enabled: boolean;
}

// Exact ColorOS 17.0 Clock App matching 12_clock.png, 16_clock_stopwatch.png & 17_clock_timer.png!
export const ClockApp: React.FC = () => {
  const { now, showToast, timerRunning, timerRemainingSec, toggleTimer, resetTimer } = useOS();
  const [tab, setTab] = useState<ClockTab>(timerRemainingSec !== null ? 'timer' : 'alarm');

  // Alarms (exact defaults from 12_clock.png!)
  const [alarms, setAlarms] = useState<AlarmItem[]>([
    { id: '1', time: '07:00', label: 'Понедельник — пятница | Подъем', enabled: false },
    { id: '2', time: '08:00', label: 'Сб Вс | Подъем', enabled: false },
  ]);

  // Stopwatch state
  const [swRunning, setSwRunning] = useState(false);
  const [swMs, setSwMs] = useState(0);
  const [laps, setLaps] = useState<number[]>([]);
  const swStartRef = useRef(0);
  const swBaseRef = useRef(0);

  useEffect(() => {
    if (!swRunning) return;
    swStartRef.current = performance.now();
    let raf = 0;
    const tick = () => {
      setSwMs(swBaseRef.current + (performance.now() - swStartRef.current));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [swRunning]);

  const toggleSw = () => {
    if (swRunning) {
      swBaseRef.current += performance.now() - swStartRef.current;
      setSwMs(swBaseRef.current);
      setSwRunning(false);
    } else {
      setSwRunning(true);
    }
  };

  const resetSw = () => {
    setSwRunning(false);
    swBaseRef.current = 0;
    setSwMs(0);
    setLaps([]);
  };

  // Timer state (exact defaults & presets from 17_clock_timer.png!)
  const [timerH, setTimerH] = useState(0);
  const [timerM, setTimerM] = useState(15);
  const [timerS, setTimerS] = useState(0);
  const pad2 = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
  const formatSw = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return { mm: pad2(mins), ss: pad2(secs), cs: pad2(cs) };
  };

  const swFmt = formatSw(swMs);
  const swSecAngle = ((swMs % 60000) / 60000) * 360;
  const swMinAngle = ((swMs % 1800000) / 1800000) * 360;

  const activeAlarm = alarms.find((a) => a.enabled);

  const worldCities = [
    { city: 'Москва', offset: 3, desc: 'Сегодня | -9 часов' },
    { city: 'Лондон', offset: 0, desc: 'Сегодня | -12 часов' },
    { city: 'Сидней', offset: 11, desc: 'Сегодня | -1 час' },
  ];

  const wcSecs = now.getSeconds();
  const wcMins = now.getMinutes() + wcSecs / 60;
  const wcHrs = (now.getHours() % 12) + wcMins / 60;

  const getCityTime = (offsetHrs: number) => {
    const utc = now.getTime() + now.getTimezoneOffset() * 60000;
    const d = new Date(utc + offsetHrs * 3600000);
    return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#000000',
        color: '#f5f5f7',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: '54px',
      }}
    >
      {/* Top Right Action Circle (3 dots or gear with red dot — exact match to 12_clock.png & 16_clock_stopwatch.png!) */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '0 20px', marginBottom: '4px' }}>
        <button
          type="button"
          onClick={() => showToast('Настройки часов ColorOS 17')}
          className="oplus-pressable"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            border: 'none',
            background: '#1c1c1f',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            cursor: 'pointer',
            color: '#ffffff',
          }}
        >
          {tab === 'stopwatch' ? (
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="3.4" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="6" r="1.7" />
              <circle cx="12" cy="12" r="1.7" />
              <circle cx="12" cy="18" r="1.7" />
            </svg>
          )}
          <span
            style={{
              position: 'absolute',
              top: '7px',
              right: '7px',
              width: '7px',
              height: '7px',
              borderRadius: '50%',
              background: '#eb493d',
            }}
          />
        </button>
      </div>

      {/* TAB 1: БУДИЛЬНИК (Exact match to 12_clock.png!) */}
      {tab === 'alarm' && (
        <div style={{ flex: 1, padding: '0 20px', overflowY: 'auto' }} className="no-scrollbar">
          <h1 style={{ fontSize: '34px', fontWeight: 600, letterSpacing: '-0.6px', marginBottom: '6px' }}>
            Будильник
          </h1>
          <div style={{ fontSize: '15px', color: 'rgba(255,255,255,0.52)', marginBottom: '22px' }}>
            {activeAlarm ? `Следующий сигнал: ${activeAlarm.time}` : 'Все сигналы будильника выключены'}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {alarms.map((a) => (
              <div
                key={a.id}
                style={{
                  background: '#19191b',
                  borderRadius: '26px',
                  padding: '20px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: '38px',
                      fontWeight: 500,
                      lineHeight: 1.05,
                      letterSpacing: '-0.5px',
                      color: a.enabled ? '#ffffff' : 'rgba(255,255,255,0.34)',
                      transition: 'color 200ms ease',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {a.time}
                  </div>
                  <div style={{ fontSize: '14px', color: a.enabled ? 'rgba(255,255,255,0.68)' : 'rgba(255,255,255,0.36)', marginTop: '6px' }}>
                    {a.label}
                  </div>
                </div>
                <button
                  type="button"
                  className={`coui-switch ${a.enabled ? 'checked' : ''}`}
                  onClick={() =>
                    setAlarms((prev) => prev.map((it) => (it.id === a.id ? { ...it, enabled: !it.enabled } : it)))
                  }
                >
                  <span className="coui-switch-thumb" />
                </button>
              </div>
            ))}
          </div>

          {/* Glowing Blue + FAB (exact match to 12_clock.png!) */}
          <button
            type="button"
            aria-label="Добавить будильник"
            onClick={() => {
              const nextHr = 9 + (alarms.length % 10);
              setAlarms((prev) => [
                ...prev,
                { id: String(Date.now()), time: `${pad2(nextHr)}:30`, label: 'Ежедневно | Будильник', enabled: true },
              ]);
            }}
            className="oplus-pressable"
            style={{
              position: 'absolute',
              bottom: '112px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              border: 'none',
              background: '#1a8cff',
              boxShadow: '0 8px 28px rgba(26, 140, 255, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#ffffff',
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      )}

      {/* TAB 2: МИРОВОЕ ВРЕМЯ (Exact 1:1 dark glass Analog Clock Dial + Glowing Blue Second Hand from 10_clock_world.png!) */}
      {tab === 'world' && (
        <div style={{ flex: 1, padding: '0 20px 160px', overflowY: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center' }} className="no-scrollbar">
          {/* Exact Large Analog Dial (10_clock_world.png) */}
          <svg width="286" height="286" viewBox="0 0 320 320" style={{ flexShrink: 0, marginTop: '4px' }}>
            <defs>
              <radialGradient id="wcDialBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#141417" />
                <stop offset="86%" stopColor="#1d1d21" />
                <stop offset="100%" stopColor="#2c2c32" />
              </radialGradient>
              <filter id="wcBlueGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle cx="160" cy="160" r="148" fill="url(#wcDialBg)" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
            {Array.from({ length: 60 }).map((_, i) => {
              const maj = i % 5 === 0;
              const ang = (i * 6 * Math.PI) / 180;
              const r1 = maj ? 131 : 137;
              const r2 = 144;
              return (
                <line
                  key={i}
                  x1={160 + Math.sin(ang) * r1}
                  y1={160 - Math.cos(ang) * r1}
                  x2={160 + Math.sin(ang) * r2}
                  y2={160 - Math.cos(ang) * r2}
                  stroke={maj ? '#ffffff' : 'rgba(255,255,255,0.28)'}
                  strokeWidth={maj ? 2.4 : 1.4}
                  strokeLinecap="round"
                />
              );
            })}
            {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n, idx) => {
              const ang = (idx * 30 * Math.PI) / 180;
              return (
                <text
                  key={n}
                  x={160 + Math.sin(ang) * 108}
                  y={167 - Math.cos(ang) * 108}
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.9)"
                  fontSize="21"
                  fontWeight="400"
                  fontFamily="OplusSans, sans-serif"
                >
                  {n}
                </text>
              );
            })}
            {/* Tapered white Hour hand */}
            <line x1="160" y1="160" x2="160" y2="96" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" transform={`rotate(${wcHrs * 30} 160 160)`} />
            {/* Tapered white Minute hand */}
            <line x1="160" y1="160" x2="160" y2="62" stroke="#ffffff" strokeWidth="5.2" strokeLinecap="round" transform={`rotate(${wcMins * 6} 160 160)`} />
            {/* Glowing ColorOS Blue Second hand */}
            <g transform={`rotate(${wcSecs * 6} 160 160)`} filter="url(#wcBlueGlow)">
              <line x1="160" y1="186" x2="160" y2="34" stroke="#2d8eff" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="160" cy="160" r="8" fill="#ffffff" stroke="#2d8eff" strokeWidth="3.5" />
            </g>
          </svg>

          <div style={{ textAlign: 'center', fontSize: '13.5px', color: 'rgba(255,255,255,0.56)', margin: '14px 0 22px', lineHeight: 1.35 }}>
            Стандартное время | вт, 15 дек.
          </div>

          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {worldCities.map((c) => (
              <div
                key={c.city}
                style={{
                  background: '#19191b',
                  borderRadius: '24px',
                  padding: '18px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ fontSize: '18.5px', fontWeight: 500 }}>{c.city}</div>
                  <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', marginTop: '3px' }}>{c.desc}</div>
                </div>
                <div style={{ fontSize: '32px', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                  {getCityTime(c.offset)}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => showToast('Добавить город')}
            className="oplus-pressable"
            style={{
              position: 'absolute',
              bottom: '112px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '62px',
              height: '62px',
              borderRadius: '50%',
              border: 'none',
              background: '#1a8cff',
              boxShadow: '0 8px 28px rgba(26, 140, 255, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#ffffff',
            }}
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
      )}

      {/* TAB 3: СЕКУНДОМЕР (EXACT glowing blue-needle dial from 16_clock_stopwatch.png!!) */}
      {tab === 'stopwatch' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '14px' }}>
          <div style={{ position: 'relative', width: '312px', height: '312px' }}>
            <svg width="312" height="312" viewBox="0 0 320 320">
              <defs>
                <radialGradient id="swDialBg" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#141417" />
                  <stop offset="86%" stopColor="#1d1d21" />
                  <stop offset="100%" stopColor="#2c2c32" />
                </radialGradient>
                <filter id="blueGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Outer dark glass dial */}
              <circle cx="160" cy="160" r="150" fill="url(#swDialBg)" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />

              {/* 60 outer ticks */}
              {Array.from({ length: 60 }).map((_, i) => {
                const isMajor = i % 5 === 0;
                const ang = (i * 6 * Math.PI) / 180;
                const r1 = isMajor ? 132 : 138;
                const r2 = 145;
                return (
                  <line
                    key={i}
                    x1={160 + Math.sin(ang) * r1}
                    y1={160 - Math.cos(ang) * r1}
                    x2={160 + Math.sin(ang) * r2}
                    y2={160 - Math.cos(ang) * r2}
                    stroke={isMajor ? '#ffffff' : 'rgba(255,255,255,0.28)'}
                    strokeWidth={isMajor ? 2.4 : 1.4}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* 5..60 numerals */}
              {[60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((num, idx) => {
                const ang = (idx * 30 * Math.PI) / 180;
                const r = 112;
                return (
                  <text
                    key={num}
                    x={160 + Math.sin(ang) * r}
                    y={165 - Math.cos(ang) * r}
                    textAnchor="middle"
                    fill="rgba(255,255,255,0.88)"
                    fontSize="16"
                    fontWeight="500"
                    fontFamily="OplusSans, sans-serif"
                  >
                    {num}
                  </text>
                );
              })}

              {/* Inner 30-min subdial at bottom center (matching 16_clock_stopwatch.png!) */}
              <circle cx="160" cy="212" r="42" fill="#18181b" stroke="rgba(255,255,255,0.34)" strokeWidth="1.2" />
              {[30, 5, 10, 15, 20, 25].map((n, idx) => {
                const ang = (idx * 60 * Math.PI) / 180;
                return (
                  <text
                    key={n}
                    x={160 + Math.sin(ang) * 28}
                    y={215.5 - Math.cos(ang) * 28}
                    textAnchor="middle"
                    fill="rgba(255,255,255,0.75)"
                    fontSize="9.5"
                    fontFamily="OplusSans, sans-serif"
                  >
                    {n}
                  </text>
                );
              })}
              <line
                x1="160"
                y1="212"
                x2="160"
                y2="178"
                stroke="#9aa0ae"
                strokeWidth="2.4"
                strokeLinecap="round"
                transform={`rotate(${swMinAngle} 160 212)`}
              />
              <circle cx="160" cy="212" r="4.5" fill="#9aa0ae" />

              {/* Glowing Blue Sweep Needle (exact match to 16_clock_stopwatch.png!) */}
              <g transform={`rotate(${swSecAngle} 160 160)`} filter="url(#blueGlow)">
                <line x1="160" y1="160" x2="160" y2="28" stroke="#2d8eff" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="160" cy="160" r="6.5" fill="#2d8eff" />
              </g>
            </svg>

            {/* Digital Overlay 00:00,00 (White minutes + Blue seconds,centiseconds — exact match!) */}
            <div
              style={{
                position: 'absolute',
                top: '76px',
                left: 0,
                right: 0,
                textAlign: 'center',
                fontSize: '36px',
                fontWeight: 600,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.5px',
                pointerEvents: 'none',
              }}
            >
              <span style={{ color: '#ffffff' }}>{swFmt.mm}:</span>
              <span style={{ color: '#589eff' }}>
                {swFmt.ss},{swFmt.cs}
              </span>
            </div>
          </div>

          {/* Laps list */}
          {laps.length > 0 && (
            <div
              className="no-scrollbar"
              style={{
                width: '100%',
                padding: '12px 28px',
                maxHeight: '190px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              {laps.map((l, idx) => {
                const lf = formatSw(l);
                return (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14.5px', color: 'rgba(255,255,255,0.75)' }}>
                    <span>Круг {laps.length - idx}</span>
                    <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {lf.mm}:{lf.ss},{lf.cs}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Stopwatch Play / Lap / Reset Controls */}
          <div
            style={{
              position: 'absolute',
              bottom: '112px',
              left: 0,
              right: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '26px',
            }}
          >
            {swMs > 0 && (
              <button
                type="button"
                onClick={resetSw}
                className="oplus-pressable"
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  border: 'none',
                  background: '#222226',
                  color: '#ffffff',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                  <path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.7M4 4v4.7h4.7" />
                </svg>
              </button>
            )}

            <button
              type="button"
              onClick={toggleSw}
              className="oplus-pressable"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                border: 'none',
                background: '#1a8cff',
                boxShadow: '0 8px 28px rgba(26, 140, 255, 0.48)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: '#ffffff',
              }}
            >
              {swRunning ? (
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
                  <rect x="6.5" y="5" width="4" height="14" rx="1.5" />
                  <rect x="13.5" y="5" width="4" height="14" rx="1.5" />
                </svg>
              ) : (
                <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff" style={{ marginLeft: '2px' }}>
                  <path d="M7 5.2L19.2 12L7 18.8V5.2Z" />
                </svg>
              )}
            </button>

            {swRunning && (
              <button
                type="button"
                onClick={() => setLaps((prev) => [swMs, ...prev])}
                className="oplus-pressable"
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  border: 'none',
                  background: '#222226',
                  color: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                  <path d="M5 4v16M5 5h11l-2.5 4.5L16 14H5" />
                </svg>
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ТАЙМЕР (Exact match to 17_clock_timer.png!) */}
      {tab === 'timer' && (
        <div style={{ flex: 1, padding: '8px 20px 0', overflowY: 'auto' }} className="no-scrollbar">
          {timerRemainingSec !== null && timerRemainingSec > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: '64px' }}>
              <div style={{ fontSize: '56px', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>
                {pad2(Math.floor(timerRemainingSec / 3600))}:{pad2(Math.floor((timerRemainingSec % 3600) / 60))}:
                {pad2(timerRemainingSec % 60)}
              </div>
              <button
                type="button"
                onClick={resetTimer}
                style={{
                  marginTop: '24px',
                  padding: '10px 26px',
                  borderRadius: '20px',
                  border: 'none',
                  background: '#242428',
                  color: '#fff',
                  fontSize: '15px',
                  cursor: 'pointer',
                }}
              >
                Сбросить
              </button>
            </div>
          ) : (
            <>
              {/* 3-Column Scroll Picker (exact visual match to 17_clock_timer.png!) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '16px',
                  marginTop: '14px',
                  marginBottom: '48px',
                }}
              >
                {[
                  { val: timerH, max: 24, set: setTimerH },
                  { val: timerM, max: 60, set: setTimerM },
                  { val: timerS, max: 60, set: setTimerS },
                ].map((col, idx) => (
                  <React.Fragment key={idx}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                      <button
                        type="button"
                        onClick={() => col.set((col.val - 1 + col.max) % col.max)}
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', fontSize: '36px', cursor: 'pointer', fontVariantNumeric: 'tabular-nums' }}
                      >
                        {pad2((col.val - 1 + col.max) % col.max)}
                      </button>
                      <div style={{ fontSize: '42px', fontWeight: 500, color: '#ffffff', fontVariantNumeric: 'tabular-nums' }}>
                        {pad2(col.val)}
                      </div>
                      <button
                        type="button"
                        onClick={() => col.set((col.val + 1) % col.max)}
                        style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)', fontSize: '36px', cursor: 'pointer', fontVariantNumeric: 'tabular-nums' }}
                      >
                        {pad2((col.val + 1) % col.max)}
                      </button>
                    </div>
                    {idx < 2 && <span style={{ fontSize: '36px', color: 'rgba(255,255,255,0.85)', marginBottom: '4px' }}>:</span>}
                  </React.Fragment>
                ))}
              </div>

              {/* Exact Presets from 17_clock_timer.png */}
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '12px', padding: '0 4px' }}>
                <div style={{ fontSize: '16.5px', fontWeight: 500, lineHeight: 1.25 }}>
                  Часто используемые<br />таймеры
                </div>
                <span style={{ fontSize: '15.5px', fontWeight: 500, color: '#3b94ff' }}>Добавить</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '11px', paddingBottom: '180px' }}>
                {[
                  { name: 'Чистка зубов', m: 2, str: '00:02:00' },
                  { name: 'Варка яиц', m: 10, str: '00:10:00' },
                  { name: 'Маска для лица', m: 15, str: '00:15:00' },
                  { name: 'Короткий сон', m: 30, str: '00:30:00' },
                ].map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setTimerH(0);
                      setTimerM(p.m);
                      setTimerS(0);
                    }}
                    className="oplus-pressable"
                    style={{
                      background: '#19191b',
                      borderRadius: '22px',
                      border: 'none',
                      padding: '19px 20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      color: '#f5f5f7',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ fontSize: '16.5px', fontWeight: 500 }}>{p.name}</span>
                    <span style={{ fontSize: '23px', fontWeight: 400, fontVariantNumeric: 'tabular-nums' }}>{p.str}</span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Start / Pause Timer FAB */}
          <button
            type="button"
            onClick={() => toggleTimer(timerH * 3600 + timerM * 60 + timerS)}
            className="oplus-pressable"
            style={{
              position: 'absolute',
              bottom: '112px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              border: 'none',
              background: '#1a8cff',
              boxShadow: '0 8px 28px rgba(26, 140, 255, 0.48)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#ffffff',
              zIndex: 10,
            }}
          >
            {timerRunning ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#ffffff">
                <rect x="6.5" y="5" width="4" height="14" rx="1.5" />
                <rect x="13.5" y="5" width="4" height="14" rx="1.5" />
              </svg>
            ) : (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="#ffffff" style={{ marginLeft: '2px' }}>
                <path d="M7 5.2L19.2 12L7 18.8V5.2Z" />
              </svg>
            )}
          </button>
        </div>
      )}

      {/* Signature ColorOS 17 Floating Bottom Pill Navigation Bar (Exact match to 12_clock.png!) */}
      <div
        style={{
          position: 'absolute',
          left: '22px',
          right: '22px',
          bottom: '26px',
          height: '64px',
          borderRadius: '32px',
          background: 'rgba(26, 26, 30, 0.92)',
          backdropFilter: 'blur(24px)',
          WebkitBackdropFilter: 'blur(24px)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.45), inset 0 0.7px 0.8px rgba(255,255,255,0.12)',
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          padding: '0 6px',
          zIndex: 20,
        }}
      >
        {([
          { id: 'alarm', label: 'Будильник' },
          { id: 'world', label: 'Мировое вре...' },
          { id: 'stopwatch', label: 'Секундомер' },
          { id: 'timer', label: 'Таймер' },
        ] as { id: ClockTab; label: string }[]).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                background: 'none',
                border: 'none',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                color: active ? '#ffffff' : 'rgba(255,255,255,0.52)',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <svg width="21" height="21" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                {t.id === 'alarm' && (
                  <>
                    <circle cx="12" cy="13" r="7.5" />
                    <path d="M12 9.5V13L14.5 14.5" stroke={active ? '#1a1a1e' : 'currentColor'} />
                    <path d="M5 4L3 6M19 4L21 6" />
                  </>
                )}
                {t.id === 'world' && (
                  <>
                    <circle cx="12" cy="12" r="8.5" fill="none" />
                    <ellipse cx="12" cy="12" rx="4" ry="8.5" fill="none" />
                    <path d="M3.5 12H20.5" />
                  </>
                )}
                {t.id === 'stopwatch' && (
                  <>
                    <circle cx="12" cy="13.5" r="7.5" />
                    <path d="M12 9.5V13.5" stroke={active ? '#1a1a1e' : 'currentColor'} />
                    <path d="M9.5 3.5H14.5" />
                  </>
                )}
                {t.id === 'timer' && (
                  <path d="M6.5 4H17.5M6.5 20H17.5M8 4V7.5L12 11.5L16 7.5V4M8 20V16.5L12 12.5L16 16.5V20" />
                )}
              </svg>
              <span style={{ fontSize: '10.5px', fontWeight: active ? 600 : 400, whiteSpace: 'nowrap' }}>
                {t.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
