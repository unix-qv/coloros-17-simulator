import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ANIM_PRESETS,
  AnimTuning,
  animConfig,
  buildSpringPreviewPath,
} from '../engine/animConfig';
import { createCouiSpring, setCouiSpringTarget, stepCouiSpring } from '../engine/couiSpring';
import { clamp } from '../engine/spring';

interface StudioSliderProps {
  label: string;
  valueLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent: string;
  onChange: (next: number) => void;
}

const StudioSlider: React.FC<StudioSliderProps> = ({
  label,
  valueLabel,
  value,
  min,
  max,
  step = 0.02,
  accent,
  onChange,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1) return;
    const ratio = clamp((clientX - r.left) / r.width, 0, 1);
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(clamp(Number(snapped.toFixed(3)), min, max));
  };

  const pct = clamp(((value - min) / (max - min)) * 100, 0, 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '12.5px',
          lineHeight: 1.2,
        }}
      >
        <span style={{ color: 'rgba(255, 255, 255, 0.86)', fontWeight: 500 }}>{label}</span>
        <span
          style={{
            color: accent,
            fontWeight: 600,
            fontVariantNumeric: 'tabular-nums',
            fontSize: '12px',
          }}
        >
          {valueLabel}
        </span>
      </div>
      <div
        ref={trackRef}
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onPointerDown={(e) => {
          e.stopPropagation();
          draggingRef.current = true;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // Ignore
          }
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          e.stopPropagation();
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          if (!draggingRef.current) return;
          e.stopPropagation();
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(clamp(Number((value - step).toFixed(3)), min, max));
          } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(clamp(Number((value + step).toFixed(3)), min, max));
          }
        }}
        className="coui-pill-slider"
        style={{
          height: '20px',
          borderRadius: '10px',
          background: 'rgba(255, 255, 255, 0.10)',
          boxShadow: 'inset 0 0.6px 1px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div
          className="coui-pill-slider-fill"
          style={{
            width: `${Math.max(8, pct)}%`,
            borderRadius: '10px',
            background: `linear-gradient(90deg, ${accent}cc 0%, ${accent} 100%)`,
          }}
        />
        <div
          className="coui-pill-slider-thumb"
          style={{
            left: `calc(${pct}% + ${(50 - pct) * 0.14}px)`,
            width: '14px',
            height: '14px',
          }}
        />
      </div>
    </div>
  );
};

// Crisp interactive spring dot preview that runs the REAL COUISpringForce step when you pick a preset or press "Тест"!
const LiveSpringTester: React.FC<{
  cfg: AnimTuning;
  accent: string;
  pulseSeq: number;
  onReplay: () => void;
}> = ({ cfg, accent, pulseSeq, onReplay }) => {
  const pillRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const curvePath = useMemo(
    () => buildSpringPreviewPath(cfg.speedScale, cfg.bounceScale, 200, 44),
    [cfg.speedScale, cfg.bounceScale]
  );

  useEffect(() => {
    const pill = pillRef.current;
    const track = trackRef.current;
    if (!pill || !track) return;

    const resp = clamp(0.32 * cfg.speedScale, 0.14, 0.62);
    const bounce = clamp(
      0.14 * cfg.bounceScale + (cfg.bounceScale > 1.2 ? (cfg.bounceScale - 1.2) * 0.09 : 0),
      0,
      0.42
    );
    const spring = createCouiSpring(0, resp, bounce);
    setCouiSpringTarget(spring, 1, resp, bounce);

    let raf = 0;
    let lastT = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
      lastT = now;
      const moving = stepCouiSpring(spring, dt, 0.001);
      const v = spring.value;
      const travel = Math.max(0, (track.clientWidth || 72) - 22);
      const x = v * travel;
      const sc = 0.86 + clamp(v, 0, 1.25) * 0.14;
      pill.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${sc.toFixed(4)})`;
      if (moving) {
        raf = requestAnimationFrame(step);
      }
    };

    raf = requestAnimationFrame(step);
    return () => {
      if (raf) cancelAnimationFrame(raf);
    };
  }, [pulseSeq, cfg.speedScale, cfg.bounceScale]);

  return (
    <div
      onClick={onReplay}
      title="Нажмите, чтобы проиграть тест пружины"
      style={{
        borderRadius: '18px',
        background: 'rgba(255, 255, 255, 0.055)',
        border: '1px solid rgba(255, 255, 255, 0.085)',
        padding: '10px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        cursor: 'pointer',
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <svg width="100%" height="44" viewBox="0 0 200 44" preserveAspectRatio="none" style={{ display: 'block', overflow: 'visible' }}>
          <line
            x1="0"
            y1="9.2"
            x2="200"
            y2="9.2"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <path
            d={curvePath}
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ filter: `drop-shadow(0 0 6px ${accent}88)` }}
          />
        </svg>
      </div>

      <div style={{ width: '82px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <div
          ref={trackRef}
          style={{
            position: 'relative',
            height: '24px',
            borderRadius: '12px',
            background: 'rgba(0, 0, 0, 0.34)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            padding: '2px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            ref={pillRef}
            style={{
              width: '18px',
              height: '18px',
              borderRadius: '7px',
              background: `linear-gradient(135deg, #ffffff 0%, ${accent} 100%)`,
              boxShadow: `0 2px 10px ${accent}88`,
              willChange: 'transform',
            }}
          />
        </div>
        <div
          style={{
            fontSize: '10.5px',
            color: 'rgba(255, 255, 255, 0.54)',
            textAlign: 'center',
            letterSpacing: '0.1px',
          }}
        >
          Тест пружины
        </div>
      </div>
    </div>
  );
};

export interface AnimationStudioProps {
  open: boolean;
  isMobile: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const AnimationStudio: React.FC<AnimationStudioProps> = ({
  open,
  isMobile,
  onToggle,
  onClose,
}) => {
  const [cfg, setCfg] = useState<AnimTuning>(() => animConfig.get());
  const [pulseSeq, setPulseSeq] = useState(0);
  const [viewportW, setViewportW] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => animConfig.subscribe(setCfg), []);

  useEffect(() => {
    const onResize = () => setViewportW(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const activePreset = ANIM_PRESETS.find((p) => p.id === cfg.presetId);
  const activeAccent = activePreset?.accent ?? '#1a8cff';
  const activeTitle = activePreset?.name ?? 'Свой профиль';

  // On wide desktop viewports (>= 860px) dock beside the phone WITHOUT blocking touches inside the phone!
  const dockedSide = !isMobile && viewportW >= 860;

  const handleSelectPreset = (id: (typeof ANIM_PRESETS)[number]['id']) => {
    animConfig.setPreset(id);
    setPulseSeq((n) => n + 1);
  };

  const handleUpdate = (patch: Partial<Omit<AnimTuning, 'presetId'>>) => {
    animConfig.update(patch);
    setPulseSeq((n) => n + 1);
  };

  return (
    <>
      {/* Dedicated Separate Floating Button (Desktop — sits cleanly top-right outside the phone bezel!) */}
      {!isMobile && (
        <button
          type="button"
          data-anim-studio-btn="true"
          aria-expanded={open}
          aria-label="Настройка анимаций"
          onClick={onToggle}
          className="anim-studio-trigger"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9600,
            height: '44px',
            padding: '0 15px 0 12px',
            borderRadius: '22px',
            border: `1px solid ${open ? `${activeAccent}88` : 'rgba(255, 255, 255, 0.16)'}`,
            background: open ? 'rgba(26, 30, 46, 0.94)' : 'rgba(20, 23, 35, 0.82)',
            backdropFilter: 'blur(24px) saturate(1.45)',
            WebkitBackdropFilter: 'blur(24px) saturate(1.45)',
            boxShadow: open
              ? `0 12px 34px rgba(0, 0, 0, 0.52), 0 0 0 1px ${activeAccent}44, inset 0 0.8px 1px rgba(255, 255, 255, 0.22)`
              : '0 10px 28px rgba(0, 0, 0, 0.44), inset 0 0.8px 1px rgba(255, 255, 255, 0.18)',
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '9px',
            cursor: 'pointer',
            fontFamily: 'var(--os-font-family)',
          }}
        >
          <span
            style={{
              width: '26px',
              height: '26px',
              borderRadius: '50%',
              background: `${activeAccent}26`,
              border: `1px solid ${activeAccent}66`,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={activeAccent} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 18C6 18 6.5 5 10.5 5C13.8 5 14 14.5 17 14.5C19.2 14.5 19.8 10.5 22 10.5" />
            </svg>
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1.12 }}>
            <span style={{ fontSize: '13px', fontWeight: 600, letterSpacing: '-0.1px' }}>Анимации</span>
            <span style={{ fontSize: '10.5px', color: activeAccent, fontWeight: 500 }}>{activeTitle}</span>
          </span>
        </button>
      )}

      {/* Scrim backdrop ONLY on mobile / narrow screens so desktop users can test phone live while panel stays open! */}
      {open && !dockedSide && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9997,
            background: 'rgba(4, 6, 12, 0.56)',
            backdropFilter: 'blur(6px)',
            WebkitBackdropFilter: 'blur(6px)',
          }}
        />
      )}

      {/* Sleek Frosted ColorOS 17 Animation Studio Panel */}
      {open && (
        <aside
          data-anim-studio-panel="true"
          role="dialog"
          aria-label="Настройка анимаций"
          onPointerDown={(e) => e.stopPropagation()}
          style={{
            position: 'fixed',
            ...(dockedSide
              ? {
                  top: '74px',
                  right: '20px',
                  width: '352px',
                  maxHeight: 'calc(100dvh - 96px)',
                }
              : {
                  left: '50%',
                  bottom: isMobile ? 'max(14px, env(safe-area-inset-bottom, 14px))' : '50%',
                  transform: isMobile ? 'translateX(-50%)' : 'translate(-50%, 50%)',
                  width: 'min(372px, calc(100vw - 24px))',
                  maxHeight: '84dvh',
                }),
            zIndex: 9998,
            borderRadius: '28px',
            background: 'rgba(18, 20, 30, 0.90)',
            backdropFilter: 'blur(34px) saturate(1.5)',
            WebkitBackdropFilter: 'blur(34px) saturate(1.5)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            boxShadow: '0 26px 70px rgba(0, 0, 0, 0.68), inset 0 1px 1px rgba(255, 255, 255, 0.18)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: dockedSide ? 'animStudioPanelIn 240ms var(--coui-spring-soft) both' : undefined,
            fontFamily: 'var(--os-font-family)',
          }}
        >
          {/* Sticky Studio Header */}
          <div
            style={{
              padding: '16px 18px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '11px',
                  background: `${activeAccent}22`,
                  border: `1px solid ${activeAccent}55`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={activeAccent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 18C6 18 6.5 5 10.5 5C13.8 5 14 14.5 17 14.5C19.2 14.5 19.8 10.5 22 10.5" />
                </svg>
              </div>
              <div>
                <div style={{ fontSize: '15.5px', fontWeight: 600, color: '#ffffff', letterSpacing: '-0.2px' }}>
                  Студия анимаций
                </div>
                <div style={{ fontSize: '11.5px', color: 'rgba(255, 255, 255, 0.56)' }}>
                  6 встроенных профилей · 120 Гц пружины
                </div>
              </div>
            </div>

            <button
              type="button"
              aria-label="Закрыть настройку анимаций"
              onClick={onClose}
              className="oplus-pressable"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '50%',
                border: 'none',
                background: 'rgba(255, 255, 255, 0.11)',
                color: 'rgba(255, 255, 255, 0.85)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          {/* Scrollable Body */}
          <div
            className="no-scrollbar"
            style={{
              padding: '14px 16px 18px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            {/* Real-time Spring Graph + Live Motion Preview */}
            <LiveSpringTester
              cfg={cfg}
              accent={activeAccent}
              pulseSeq={pulseSeq}
              onReplay={() => setPulseSeq((n) => n + 1)}
            />

            {/* 6 Built-in Presets (2x3 Grid) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 2px',
                }}
              >
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.62)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Встроенные пресеты (6)
                </span>
                {cfg.presetId === 'custom' && (
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 600,
                      color: '#6ec0ff',
                      background: 'rgba(26, 140, 255, 0.16)',
                      padding: '2px 8px',
                      borderRadius: '10px',
                    }}
                  >
                    Свой профиль
                  </span>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '9px',
                }}
              >
                {ANIM_PRESETS.map((preset) => {
                  const selected = cfg.presetId === preset.id;
                  const miniCurve = buildSpringPreviewPath(
                    preset.tuning.speedScale,
                    preset.tuning.bounceScale,
                    118,
                    26
                  );
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      data-anim-preset={preset.id}
                      aria-pressed={selected}
                      onClick={() => handleSelectPreset(preset.id)}
                      className="anim-preset-card"
                      style={{
                        textAlign: 'left',
                        padding: '10px 11px 9px',
                        borderRadius: '18px',
                        border: selected
                          ? `1.4px solid ${preset.accent}`
                          : '1px solid rgba(255, 255, 255, 0.09)',
                        background: selected
                          ? `linear-gradient(155deg, ${preset.accent}28 0%, rgba(255, 255, 255, 0.05) 100%)`
                          : 'rgba(255, 255, 255, 0.045)',
                        boxShadow: selected
                          ? `0 6px 20px ${preset.accent}28, inset 0 0.8px 1px rgba(255, 255, 255, 0.22)`
                          : 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '5px',
                        color: '#ffffff',
                        fontFamily: 'inherit',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px' }}>
                        <span
                          style={{
                            fontSize: '12.6px',
                            fontWeight: 600,
                            letterSpacing: '-0.2px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                          }}
                        >
                          {preset.name}
                        </span>
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            background: preset.accent,
                            boxShadow: selected ? `0 0 8px ${preset.accent}` : 'none',
                            flexShrink: 0,
                          }}
                        />
                      </div>

                      <div
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 500,
                          color: selected ? preset.accent : 'rgba(255, 255, 255, 0.56)',
                        }}
                      >
                        {preset.tag} · {preset.tuning.speedScale.toFixed(2)}×
                      </div>

                      <svg
                        width="100%"
                        height="26"
                        viewBox="0 0 118 26"
                        preserveAspectRatio="none"
                        style={{ display: 'block', marginTop: '1px', overflow: 'visible' }}
                      >
                        <line
                          x1="0"
                          y1="6.4"
                          x2="118"
                          y2="6.4"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="0.8"
                          strokeDasharray="2 2"
                        />
                        <path
                          d={miniCurve}
                          fill="none"
                          stroke={selected ? preset.accent : 'rgba(255, 255, 255, 0.52)'}
                          strokeWidth={selected ? '2.1' : '1.6'}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      <div
                        style={{
                          fontSize: '10.2px',
                          lineHeight: 1.28,
                          color: 'rgba(255, 255, 255, 0.50)',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fine-Tuning Sliders */}
            <div
              style={{
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.045)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '13px 13px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255, 255, 255, 0.66)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Тонкая настройка
                </span>
                <button
                  type="button"
                  onClick={() => {
                    animConfig.reset();
                    setPulseSeq((n) => n + 1);
                  }}
                  style={{
                    border: 'none',
                    background: 'rgba(255, 255, 255, 0.09)',
                    color: 'rgba(255, 255, 255, 0.84)',
                    fontSize: '11px',
                    fontWeight: 500,
                    padding: '4px 10px',
                    borderRadius: '10px',
                    cursor: 'pointer',
                  }}
                >
                  Сброс
                </button>
              </div>

              <StudioSlider
                label="Длительность пружин"
                valueLabel={`${cfg.speedScale.toFixed(2)}×`}
                value={cfg.speedScale}
                min={0.45}
                max={1.8}
                step={0.02}
                accent={activeAccent}
                onChange={(speedScale) => handleUpdate({ speedScale })}
              />

              <StudioSlider
                label="Пружинистость (отскок)"
                valueLabel={`${Math.round(cfg.bounceScale * 100)}%`}
                value={cfg.bounceScale}
                min={0}
                max={2.2}
                step={0.04}
                accent={activeAccent}
                onChange={(bounceScale) => handleUpdate({ bounceScale })}
              />

              <StudioSlider
                label="Каскад плиток и шторки"
                valueLabel={`${Math.round(cfg.staggerScale * 100)}%`}
                value={cfg.staggerScale}
                min={0}
                max={1.8}
                step={0.05}
                accent={activeAccent}
                onChange={(staggerScale) => handleUpdate({ staggerScale })}
              />

              <StudioSlider
                label="Глубина и блюр фона"
                valueLabel={`${Math.round(cfg.depthScale * 100)}%`}
                value={cfg.depthScale}
                min={0}
                max={1.5}
                step={0.05}
                accent={activeAccent}
                onChange={(depthScale) => handleUpdate({ depthScale })}
              />

              <StudioSlider
                label="Инерция дуги возврата"
                valueLabel={`${Math.round(cfg.arcScale * 100)}%`}
                value={cfg.arcScale}
                min={0}
                max={1.6}
                step={0.05}
                accent={activeAccent}
                onChange={(arcScale) => handleUpdate({ arcScale })}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingTop: '4px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                }}
              >
                <div>
                  <div style={{ fontSize: '12.5px', fontWeight: 500, color: '#ffffff' }}>
                    Отклик иконки при посадке
                  </div>
                  <div style={{ fontSize: '10.8px', color: 'rgba(255, 255, 255, 0.50)' }}>
                    Микро-упругий импульс при закрытии приложения
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cfg.iconLandBounce}
                  onClick={() => handleUpdate({ iconLandBounce: !cfg.iconLandBounce })}
                  className={`coui-switch ${cfg.iconLandBounce ? 'checked' : ''}`}
                  style={{
                    background: cfg.iconLandBounce ? activeAccent : '#48484c',
                  }}
                >
                  <span className="coui-switch-thumb" />
                </button>
              </div>
            </div>

            {dockedSide && (
              <div
                style={{
                  fontSize: '11px',
                  color: 'rgba(255, 255, 255, 0.44)',
                  textAlign: 'center',
                  lineHeight: 1.35,
                  paddingBottom: '2px',
                }}
              >
                Открывайте приложения, шторку и недавние прямо сейчас — все изменения применяются мгновенно
              </div>
            )}
          </div>
        </aside>
      )}
    </>
  );
};
