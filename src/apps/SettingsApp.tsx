import React, { useRef, useState } from 'react';
import {
  useOS,
  SettingsSubPage,
  IconToneMode,
  SystemFontId,
  AodDisplayMode,
  FpAnimStyleId,
  EdgeLightId,
  RingerMode,
} from '../context/OSContext';
import {
  WALLPAPERS,
  ICON_GRADIENT_PALETTES,
  IconPackStyle,
  APPS,
} from '../data/osData';
import { AppIcon } from '../components/AppIcon';
import { SystemIcon } from '../components/SystemVectors';
import { FingerprintBurstEffect } from '../components/LockScreen';
import { AodEdgeLighting, AodStyleArtwork, AOD_SIGNATURE_COLORS, AOD_STYLES } from '../components/AodDisplay';
import { SnapKeyScreen, SNAP_KEY_OPTIONS } from '../components/SnapKeyScreen';
import { Android17EasterEgg } from '../components/Android17EasterEgg';
import { clamp } from '../engine/spring';

const Switch: React.FC<{ checked: boolean; onChange: () => void }> = ({ checked, onChange }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={(e) => {
      e.stopPropagation();
      onChange();
    }}
    className={`coui-switch ${checked ? 'checked' : ''}`}
  >
    <span className="coui-switch-thumb" />
  </button>
);

const RadioDot: React.FC<{ selected: boolean }> = ({ selected }) => (
  <div
    style={{
      width: '21px',
      height: '21px',
      borderRadius: '50%',
      border: selected ? '6px solid #1a8cff' : '1.8px solid rgba(150,154,168,0.55)',
      background: selected ? '#ffffff' : 'transparent',
      flexShrink: 0,
      transition: 'all 180ms ease',
    }}
  />
);

const ChevronRight: React.FC<{ color?: string }> = ({ color = 'rgba(255,255,255,0.34)' }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

const CouiPillSlider: React.FC<{
  min: number;
  max: number;
  step?: number;
  value: number;
  stops?: number;
  onChange: (v: number) => void;
}> = ({ min, max, step = 1, value, stops, onChange }) => {
  const ref = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const ratio = clamp((clientX - r.left) / r.width, 0, 1);
    const raw = min + ratio * (max - min);
    onChange(clamp(Math.round(raw / step) * step, min, max));
  };

  const pct = ((value - min) / (max - min)) * 100;
  const thumbLeftPct = 4 + pct * 0.92;

  return (
    <div
      ref={ref}
      className="coui-pill-slider"
      onPointerDown={(e) => {
        e.stopPropagation();
        draggingRef.current = true;
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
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
    >
      <div className="coui-pill-slider-fill" style={{ width: `${Math.max(11, thumbLeftPct + 3.5)}%` }} />
      {stops && stops > 1 && (
        <div style={{ position: 'absolute', inset: '0 13px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', pointerEvents: 'none' }}>
          {Array.from({ length: stops }).map((_, idx) => (
            <span key={idx} style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255,255,255,0.34)' }} />
          ))}
        </div>
      )}
      <div className="coui-pill-slider-thumb" style={{ left: `${thumbLeftPct}%` }} />
    </div>
  );
};

// ============================================================================
// REAL COLOROS 17 ICON CUSTOMIZATION MENU ("Значки" — 03_icon_editor_top.png & 04_icon_editor_scroll.png!)
// ============================================================================
const IconsEditorPage: React.FC<{ onBack: () => void; dark: boolean }> = ({ onBack, dark }) => {
  const os = useOS();
  const [style, setStyle] = useState<IconPackStyle>(os.iconStyle);
  const [tone, setTone] = useState<IconToneMode>(os.iconTone);
  const [paletteIdx, setPaletteIdx] = useState<number>(os.iconGradientPalette);
  const [size, setSize] = useState<number>(os.iconSize);
  const [radiusPct, setRadiusPct] = useState<number>(os.iconRadiusPct);
  const [labelScale, setLabelScale] = useState<number>(os.iconLabelScale);
  const [toneMenuOpen, setToneMenuOpen] = useState(false);

  const bg = dark ? '#000000' : '#f4f5f8';
  const cardBg = dark ? '#161618' : '#ffffff';
  const textPrimary = dark ? '#f5f5f7' : '#121318';
  const textSec = dark ? 'rgba(255,255,255,0.56)' : 'rgba(18,19,24,0.56)';
  const divColor = dark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.07)';

  const STYLES: { id: IconPackStyle; label: string; thumb: string }[] = [
    { id: 'classic', label: 'Классиче...', thumb: 'assets/icons/classic/weather.webp' },
    { id: 'gradient', label: 'Градиент', thumb: 'assets/icons/mono/weather.webp' },
    { id: 'glow', label: 'Сияние', thumb: 'assets/icons/glow/weather.webp' },
    { id: 'shadow', label: 'Тень', thumb: 'assets/icons/shadow/weather.webp' },
    { id: 'material', label: 'Материал', thumb: 'assets/icons/material/weather.webp' },
    { id: 'pebble', label: 'Галька', thumb: 'assets/icons/pebble/weather.webp' },
  ];

  const LABEL_NAMES = ['Скрыть', 'Мелкий', 'По умолчанию', 'Крупный', 'Макс.'];
  const TONE_NAMES: Record<IconToneMode, string> = { light: 'Четкий', dark: 'Темный', system: 'Как в системе' };
  const previewApps = ['settings', 'gallery', 'notes', 'weather', 'camera', 'calculator', 'files', 'music'];
  const previewScale = Math.round(size * 0.86);

  const applyIcons = () => {
    os.setIconStyle(style);
    os.setIconTone(tone);
    os.setIconGradientPalette(paletteIdx);
    os.setIconSize(size);
    os.setIconRadiusPct(radiusPct);
    os.setIconLabelScale(labelScale);
    os.showToast('Стиль значков применён');
    onBack();
  };

  return (
    <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ padding: '52px 20px 12px', display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
        <button type="button" onClick={onBack} className="oplus-pressable" style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: dark ? '#202126' : '#e6e8ef', color: textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <span style={{ fontSize: '20px', fontWeight: 600 }}>Значки</span>
      </div>

      <div style={{ margin: '4px 18px 14px', height: '226px', borderRadius: '26px', position: 'relative', overflow: 'hidden', flexShrink: 0, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>
        <img src={os.wallpaper.src} alt="" draggable={false} style={{ position: 'absolute', inset: '-16px', width: 'calc(100% + 32px)', height: 'calc(100% + 32px)', objectFit: 'cover', filter: 'blur(20px) brightness(0.84) saturate(1.2)' }} />
        <div style={{ position: 'relative', zIndex: 2, height: '100%', padding: '18px 20px', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(2, 1fr)', alignItems: 'center', justifyItems: 'center' }}>
          {previewApps.map((aid) => (
            <div key={aid} style={{ pointerEvents: 'none' }}>
              <AppIcon appId={aid} size={previewScale} overrideStyle={style} overrideTone={tone} overrideGradientPalette={paletteIdx} overrideRadiusPct={radiusPct} overrideLabelScale={labelScale} />
            </div>
          ))}
        </div>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 104px' }}>
        <div style={{ borderRadius: '24px', background: cardBg, padding: '18px 16px 20px', position: 'relative' }}>
          <div className="no-scrollbar" style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '16px', borderBottom: `0.6px solid ${divColor}` }}>
            {STYLES.map((st) => {
              const active = style === st.id;
              const pal = ICON_GRADIENT_PALETTES[paletteIdx] ?? ICON_GRADIENT_PALETTES[0];
              return (
                <button key={st.id} type="button" onClick={() => setStyle(st.id)} style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '7px', cursor: 'pointer', flexShrink: 0, width: '66px' }}>
                  <div style={{ width: '56px', height: '56px', borderRadius: '18px', padding: '3px', border: active ? '2px solid #1a8cff' : '2px solid transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {st.id === 'gradient' ? (
                      <div style={{ width: '100%', height: '100%', borderRadius: '13px', background: `linear-gradient(135deg, ${pal.fg} 50%, ${pal.bg} 50%)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <div style={{ width: '100%', height: '100%', background: '#ffffff', WebkitMaskImage: `url("${st.thumb}")`, maskImage: `url("${st.thumb}")`, WebkitMaskSize: '125% 125%', maskSize: '125% 125%', WebkitMaskPosition: 'center', maskPosition: 'center', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat' }} />
                      </div>
                    ) : (
                      <img src={st.thumb} alt={st.label} style={{ width: '100%', height: '100%', borderRadius: '13px', objectFit: 'cover' }} />
                    )}
                  </div>
                  <span style={{ fontSize: '12px', color: active ? textPrimary : textSec, fontWeight: active ? 600 : 400, whiteSpace: 'nowrap' }}>{st.label}</span>
                </button>
              );
            })}
          </div>

          {(style === 'classic' || style === 'gradient') && (
            <div onClick={() => setToneMenuOpen((o) => !o)} style={{ padding: '15px 2px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `0.6px solid ${divColor}`, cursor: 'pointer', position: 'relative' }}>
              <span style={{ fontSize: '15.5px', fontWeight: 500, lineHeight: 1.25 }}>Яркий/темный<br />дисплей</span>
              <span style={{ fontSize: '14.5px', color: textSec, display: 'flex', alignItems: 'center', gap: '4px' }}>{TONE_NAMES[tone]} ↕</span>
              {toneMenuOpen && (
                <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: '56px', width: '188px', borderRadius: '20px', background: dark ? '#2a2b30' : '#ffffff', boxShadow: '0 14px 36px rgba(0,0,0,0.48)', padding: '6px', zIndex: 30 }}>
                  {(['light', 'dark', 'system'] as IconToneMode[]).map((tm) => (
                    <button key={tm} type="button" onClick={() => { setTone(tm); setToneMenuOpen(false); }} style={{ width: '100%', padding: '12px 14px', borderRadius: '14px', border: 'none', background: tone === tm ? 'rgba(255,255,255,0.08)' : 'transparent', color: textPrimary, fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                      <span>{TONE_NAMES[tm]}</span>
                      {tone === tm && (
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--oplus-blue)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {style === 'gradient' && (
            <div style={{ padding: '15px 2px', borderBottom: `0.6px solid ${divColor}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Цвет</span>
                <span style={{ fontSize: '13px', color: textSec }}>Подберите обои в цвет</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {ICON_GRADIENT_PALETTES.map((pal, idx) => (
                  <button key={pal.id} type="button" onClick={() => setPaletteIdx(idx)} style={{ width: '44px', height: '44px', borderRadius: '50%', padding: '3px', border: paletteIdx === idx ? '2px solid #1a8cff' : '2px solid transparent', background: 'transparent', cursor: 'pointer' }}>
                    <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: `linear-gradient(135deg, ${pal.fg} 50%, ${pal.bg} 50%)` }} />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div style={{ padding: '16px 2px', borderBottom: `0.6px solid ${divColor}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Значок</span>
              <button type="button" onClick={() => setSize(64)} style={{ background: 'none', border: 'none', color: '#1a8cff', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Восстановление</button>
            </div>
            <CouiPillSlider min={52} max={72} step={1} value={size} onChange={setSize} />
          </div>

          <div style={{ padding: '16px 2px', borderBottom: `0.6px solid ${divColor}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Скругленный угол</span>
              <button type="button" onClick={() => setRadiusPct(30)} style={{ background: 'none', border: 'none', color: '#1a8cff', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Восстановление</button>
            </div>
            <CouiPillSlider min={16} max={50} step={1} stops={3} value={radiusPct} onChange={setRadiusPct} />
          </div>

          <div style={{ padding: '16px 2px 4px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Название приложения</span>
              <span style={{ fontSize: '13.5px', color: textSec }}>{LABEL_NAMES[labelScale]}</span>
            </div>
            <CouiPillSlider min={0} max={4} step={1} stops={5} value={labelScale} onChange={setLabelScale} />
          </div>
        </div>
      </div>

      <div style={{ position: 'absolute', left: '22px', right: '22px', bottom: '34px', zIndex: 15 }}>
        <button type="button" onClick={applyIcons} className="oplus-pressable" style={{ width: '100%', height: '50px', borderRadius: '25px', border: 'none', background: '#1a8cff', color: '#ffffff', fontSize: '16.5px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 8px 24px rgba(26,140,255,0.36)' }}>
          Применить
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// REAL COLOROS 17 FINGERPRINT ANIMATION SETTINGS (Exact 1:1 with 33_fingerprint_anim.png!)
// ============================================================================
const FingerprintAnimSettingsPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const os = useOS();
  const [previewTick, setPreviewTick] = useState(0);
  const [bursting, setBursting] = useState(false);

  const triggerPreview = (nextStyle?: FpAnimStyleId) => {
    if (nextStyle) os.setFpAnimStyle(nextStyle);
    setBursting(false);
    requestAnimationFrame(() => {
      setPreviewTick((t) => t + 1);
      setBursting(true);
      window.setTimeout(() => setBursting(false), 620);
    });
  };

  const styles: { id: FpAnimStyleId; label: string; bg: string; ring: string }[] = [
    { id: 'none', label: 'Нет', bg: '#202126', ring: 'rgba(255,255,255,0.35)' },
    { id: 'halo', label: 'Ореол', bg: 'radial-gradient(circle, #353028 0%, #14151a 70%)', ring: 'rgba(255,228,185,0.85)' },
    { id: 'prism', label: 'Призма', bg: 'radial-gradient(circle, #3e2845 0%, #14151a 72%)', ring: '#ffffff' },
    { id: 'cosmos', label: 'Космос', bg: 'radial-gradient(circle, #17465c 0%, #0e141c 72%)', ring: '#74d0ff' },
    { id: 'ripple', label: 'Волна', bg: 'radial-gradient(circle, #103766 0%, #0d121a 72%)', ring: '#2b95ff' },
    { id: 'energy', label: 'Энергия', bg: 'radial-gradient(circle, #0e4a38 0%, #0e1615 72%)', ring: '#42f5b3' },
  ];

  return (
    <div style={{ width: '100%', height: '100%', background: '#000000', color: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <div style={{ padding: '52px 20px 10px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button type="button" onClick={onBack} className="oplus-pressable" style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: '#202126', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <span style={{ fontSize: '20px', fontWeight: 600 }}>Анимация отпечатков пальцев</span>
      </div>

      {/* Exact Outlined Phone Bezel Live Optical Preview from 33_fingerprint_anim.png! */}
      <div
        onClick={() => triggerPreview()}
        style={{
          width: '234px',
          height: '290px',
          margin: '4px auto 0',
          borderLeft: '2px solid rgba(255,255,255,0.22)',
          borderRight: '2px solid rgba(255,255,255,0.22)',
          borderBottom: '2px solid rgba(255,255,255,0.22)',
          borderRadius: '0 0 42px 42px',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'flex-end',
          paddingBottom: '56px',
          cursor: 'pointer',
        }}
      >
        <div key={previewTick} style={{ position: 'relative', width: '74px', height: '74px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <FingerprintBurstEffect styleId={os.fpAnimStyle} active={bursting} />
          <img src="assets/fingerprint/fp_icon.webp" alt="" draggable={false} style={{ position: 'absolute', width: '74px', height: '74px', objectFit: 'contain', mixBlendMode: 'screen', opacity: 0.92 }} />
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.88)" strokeWidth="1.5" strokeLinecap="round" style={{ position: 'relative', zIndex: 2 }}>
            <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4" />
            <path d="M14 13.12c0 2.38 0 6.38-1 8.88" />
            <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02" />
            <path d="M2 12a10 10 0 0 1 18-6" />
            <path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
            <path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
          </svg>
        </div>
        <div style={{ marginTop: '20px', fontSize: '12px', color: 'rgba(255,255,255,0.44)' }}>
          Нажмите для предпросмотра
        </div>
      </div>

      {/* Info Banner Pill (matching 33_fingerprint_anim.png!) */}
      <div style={{ margin: '18px 18px 0', padding: '10px 14px', borderRadius: '22px', background: '#16171c', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
        <span style={{ fontSize: '12.5px', color: 'rgba(255,255,255,0.68)', lineHeight: 1.3 }}>
          Оптический сканер активен на AOD и экране блокировки
        </span>
        <span style={{ padding: '6px 14px', borderRadius: '16px', background: '#1a8cff', color: '#fff', fontSize: '12.5px', fontWeight: 600, flexShrink: 0 }}>
          Активно
        </span>
      </div>

      {/* Bottom Rounded Selector Sheet (matching 33_fingerprint_anim.png!) */}
      <div style={{ marginTop: '14px', borderRadius: '28px 28px 0 0', background: '#161618', padding: '20px 20px 44px' }}>
        <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.62)', marginBottom: '14px' }}>Анимация</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
          {styles.map((st) => {
            const active = os.fpAnimStyle === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => triggerPreview(st.id)}
                className="oplus-pressable"
                style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
              >
                <div
                  style={{
                    width: '62px', height: '62px', borderRadius: '50%', padding: '3px',
                    border: active ? '2.2px solid #1a8cff' : '2px solid transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}
                >
                  <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: st.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {st.id === 'none' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2">
                        <circle cx="12" cy="12" r="8" /><path d="M6.4 6.4L17.6 17.6" />
                      </svg>
                    ) : (
                      <div style={{ width: '28px', height: '28px', borderRadius: '50%', border: `2.4px solid ${st.ring}`, boxShadow: `0 0 12px ${st.ring}` }} />
                    )}
                  </div>
                </div>
                <span style={{ fontSize: '12.5px', color: active ? '#ffffff' : 'rgba(255,255,255,0.62)', fontWeight: active ? 600 : 400 }}>{st.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// REAL COLOROS 17 FONT SETTINGS ("Шрифт" — 07_font_settings.png!)
// ============================================================================
const FontSettingsPage: React.FC<{ onBack: () => void; dark: boolean }> = ({ onBack, dark }) => {
  const os = useOS();
  const [font, setFont] = useState<SystemFontId>(os.systemFont);
  const [fSize, setFSize] = useState<number>(os.systemFontSize);
  const [fWeight, setFWeight] = useState<number>(os.systemFontWeight);

  const bg = dark ? '#000000' : '#f4f5f8';
  const cardBg = dark ? '#161618' : '#ffffff';
  const textPrimary = dark ? '#f5f5f7' : '#121318';
  const textSec = dark ? 'rgba(255,255,255,0.56)' : 'rgba(18,19,24,0.56)';
  const sizeLabels = ['Маленький', 'Стандартный', 'Большой', 'Очень большой'];
  const previewSizes = [14.5, 16, 18, 20];

  return (
    <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <div style={{ padding: '52px 20px 14px', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button type="button" onClick={onBack} className="oplus-pressable" style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: dark ? '#202126' : '#e6e8ef', color: textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
        <span style={{ fontSize: '20px', fontWeight: 600 }}>Шрифт</span>
      </div>

      <div style={{ padding: '16px 24px 28px', fontFamily: `'${font}', 'OplusSans', sans-serif`, fontWeight: fWeight, fontVariationSettings: `'wght' ${fWeight}`, minHeight: '260px' }}>
        <div style={{ fontSize: `${previewSizes[fSize] + 7}px`, marginBottom: '14px', letterSpacing: '-0.3px' }}>Волшебник страны Оз</div>
        <div style={{ fontSize: `${previewSizes[fSize]}px`, lineHeight: 1.5, opacity: 0.88 }}>
          Даже надев защитные зеленые очки, Элли и ее друзья были ошеломлены сиянием этого удивительного города. На улицах стояли прекрасные дома из зеленого мрамора, украшенные блестящими изумрудами.
        </div>
      </div>

      <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', margin: '0 16px', borderRadius: '28px 28px 0 0', background: cardBg, padding: '20px 18px 110px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '22px' }}>
          {([
            { id: 'OplusSans', label: 'One Sans' },
            { id: 'OPPOSerifTunable', label: 'One Serif' },
            { id: 'Roboto', label: 'Roboto' },
          ] as const).map((item) => {
            const active = font === item.id;
            return (
              <button key={item.id} type="button" onClick={() => setFont(item.id)} style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <div style={{ width: '100%', height: '66px', borderRadius: '18px', background: dark ? '#232429' : '#f1f2f6', border: active ? '2px solid #1a8cff' : '1.5px solid rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: `'${item.id}', sans-serif`, fontSize: '28px', color: textPrimary }}>
                  Aa
                </div>
                <span style={{ fontSize: '12.5px', color: active ? textPrimary : textSec }}>{item.label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Размер шрифта</span>
            <span style={{ fontSize: '14px', color: textSec }}>{sizeLabels[fSize]}</span>
          </div>
          <CouiPillSlider min={0} max={3} step={1} stops={4} value={fSize} onChange={setFSize} />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '15.5px', fontWeight: 500 }}>Вес шрифта</span>
            <button type="button" onClick={() => setFWeight(460)} style={{ background: 'none', border: 'none', color: '#1a8cff', fontSize: '14px', cursor: 'pointer' }}>Сброс</button>
          </div>
          <CouiPillSlider min={300} max={650} step={10} value={fWeight} onChange={setFWeight} />
        </div>
      </div>

      <div style={{ position: 'absolute', left: '22px', right: '22px', bottom: '34px' }}>
        <button
          type="button"
          onClick={() => {
            os.setSystemFont(font);
            os.setSystemFontSize(fSize);
            os.setSystemFontWeight(fWeight);
            os.showToast('Шрифт системы обновлён');
            onBack();
          }}
          className="oplus-pressable"
          style={{ width: '100%', height: '50px', borderRadius: '25px', border: 'none', background: '#1a8cff', color: '#ffffff', fontSize: '16.5px', fontWeight: 600, cursor: 'pointer' }}
        >
          Применить
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// AUTHENTIC FULL COLOROS 17 SETTINGS (1:1 WITH REAL ONEPLUS NORD 6 CAPTURES + ACTIVITY PUSH/POP!)
// ============================================================================
export const SettingsApp: React.FC = () => {
  const os = useOS();
  const [searchQuery, setSearchQuery] = useState('');
  const [easterTapCount, setEasterTapCount] = useState(0);
  const [buildTapCount, setBuildTapCount] = useState(0);
  const [androidEasterOpen, setAndroidEasterOpen] = useState(false);
  const [connectedWifi, setConnectedWifi] = useState('RT-5GPON-834E');
  const [pairedBt, setPairedBt] = useState<Record<string, boolean>>({ buds: true, watch: false });
  const [batteryRange, setBatteryRange] = useState<'today' | 'week'>('today');
  const [autoDark, setAutoDark] = useState(false);
  const [screenAttention, setScreenAttention] = useState(false);
  const [lockLayout, setLockLayout] = useState(false);
  const [autoFillIcons, setAutoFillIcons] = useState(true);
  const [raiseToWake, setRaiseToWake] = useState(true);
  const [soundEffectMode, setSoundEffectMode] = useState<'smart' | 'movie' | 'clear' | 'custom'>('smart');

  const [swipeBackX, setSwipeBackX] = useState(0);
  const [swipingBack, setSwipingBack] = useState(false);
  const edgeStartRef = useRef({ x: 0, y: 0, active: false });

  const dark = os.darkMode;
  const bg = dark ? '#000000' : '#f4f5f8';
  const cardBg = dark ? '#161618' : '#ffffff';
  const textPrimary = dark ? '#f5f5f7' : '#111218';
  const textSec = dark ? 'rgba(255,255,255,0.52)' : 'rgba(17,18,24,0.54)';
  const divColor = dark ? 'rgba(255,255,255,0.075)' : 'rgba(0,0,0,0.07)';

  const renderHeader = (title: string, onBack?: () => void) => (
    <div style={{ padding: '52px 20px 14px', display: 'flex', alignItems: 'center', gap: '14px', flexShrink: 0 }}>
      {onBack && (
        <button type="button" onClick={onBack} className="oplus-pressable" style={{ width: '38px', height: '38px', borderRadius: '50%', border: 'none', background: dark ? '#202126' : '#e6e8ef', color: textPrimary, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
        </button>
      )}
      <span style={{ fontSize: onBack ? '20px' : '32px', fontWeight: 600, letterSpacing: '-0.4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {title}
      </span>
    </div>
  );

  // Authentic ColorOS 17 Settings Row (flat colored SVG icons on dark card — exact match to 21_settings_top.png!)
  const renderRow = (
    iconNode: React.ReactNode,
    title: string,
    subtitle?: string,
    rightText?: string,
    onClick?: () => void,
    rightControl?: React.ReactNode,
    isLast = false
  ) => (
    <div
      onClick={onClick}
      className={onClick ? 'oplus-pressable' : undefined}
      style={{
        padding: '15px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        cursor: onClick ? 'pointer' : 'default',
        borderBottom: isLast ? 'none' : `0.6px solid ${divColor}`,
      }}
    >
      {iconNode && (
        <div style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {iconNode}
        </div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '16px', fontWeight: 400, color: textPrimary, lineHeight: 1.28 }}>{title}</div>
        {subtitle && <div style={{ fontSize: '12.5px', color: textSec, marginTop: '3px', lineHeight: 1.32 }}>{subtitle}</div>}
      </div>
      {rightText && <span style={{ fontSize: '14px', color: textSec, marginRight: '2px', flexShrink: 0 }}>{rightText}</span>}
      {rightControl ?? (onClick && <ChevronRight color={textSec} />)}
    </div>
  );

  const renderPage = (page: SettingsSubPage) => {
    const goBack = () => os.popSettingsPage();

    if (page === 'personalize_icons') return <IconsEditorPage onBack={goBack} dark={dark} />;
    if (page === 'personalize_font') return <FontSettingsPage onBack={goBack} dark={dark} />;
    if (page === 'personalize_fingerprint') return <FingerprintAnimSettingsPage onBack={goBack} />;

    // ========================================================================
    // MAIN SETTINGS (EXACT 1:1 WITH 21_settings_top.png, 01_settings_mid.png, 14_settings_list1.png!)
    // ========================================================================
    if (page === 'main') {
      const q = searchQuery.trim().toLowerCase();
      const match = (txt: string) => !q || txt.toLowerCase().includes(q);

      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Настройки')}

          {/* Search Pill with real SVG magnifying glass (21_settings_top.png!) */}
          <div style={{ padding: '0 18px 14px' }}>
            <div style={{ height: '42px', borderRadius: '21px', background: cardBg, display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={textSec} strokeWidth="2.1" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" /><path d="M20 20L16.5 16.5" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск"
                style={{ flex: 1, background: 'none', border: 'none', color: textPrimary, fontSize: '15.5px', outline: 'none' }}
              />
            </div>
          </div>

          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Exact "Войти в аккаунт" card from 21_settings_top.png! */}
            {match('аккаунт войти oneplus') && (
              <div
                onClick={() => os.pushSettingsPage('about')}
                className="oplus-pressable"
                style={{ borderRadius: '24px', background: cardBg, padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
              >
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#4b4e57', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="#d8dae2">
                    <circle cx="12" cy="8.5" r="4" />
                    <path d="M4.5 20c0-3.8 3.4-6.5 7.5-6.5s7.5 2.7 7.5 6.5" />
                  </svg>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '18px', fontWeight: 600 }}>Войти в аккаунт</div>
                  <div style={{ fontSize: '13px', color: textSec, marginTop: '3px', lineHeight: 1.3 }}>
                    Управляйте сведениями об аккаунте и его безопасностью.
                  </div>
                </div>
                <ChevronRight color={textSec} />
              </div>
            )}

            {/* Group 1: Connectivity (21_settings_top.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {match('авиарежим') && renderRow(<SystemIcon name="airplane" size={23} color="#f5a623" />, 'Авиарежим', undefined, undefined, undefined, <Switch checked={os.airplane} onChange={() => os.toggleQS('airplane')} />)}
              {match('wi-fi wifi сеть') && renderRow(<SystemIcon name="wifi" size={23} color="#1a8cff" />, 'Wi-Fi', undefined, os.wifi ? connectedWifi : 'Выкл.', () => os.pushSettingsPage('wifi'))}
              {match('bluetooth') && renderRow(<SystemIcon name="bluetooth" size={23} color="#1a8cff" />, 'Bluetooth', undefined, os.bluetooth ? 'Вкл.' : 'Выкл.', () => os.pushSettingsPage('bluetooth'))}
              {match('мобильная сеть sim') && renderRow(<SystemIcon name="mobileData" size={23} color="#2cc75a" />, 'Мобильная сеть', undefined, undefined, () => os.pushSettingsPage('mobile_net'))}
              {match('подключение устройствам') && renderRow(<SystemIcon name="oshare" size={23} color="#1a8cff" />, 'Подключение к устройствам', undefined, undefined, () => os.pushSettingsPage('devices'), undefined, true)}
            </div>

            {/* Group 2: Personalize, Display, Sound (21_settings_top.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {match('главный экран блокировки стиль обои значки шрифт отпечаток') && renderRow(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="6" width="4" height="12" rx="1.4" fill="#e67e22" />
                  <rect x="17" y="6" width="4" height="12" rx="1.4" fill="#e67e22" />
                  <rect x="7.5" y="4" width="9" height="16" rx="2" fill="#ff9800" />
                </svg>,
                'Главный экран, экран блокировки и стиль',
                undefined,
                undefined,
                () => os.pushSettingsPage('personalize')
              )}
              {match('экран яркость темный') && renderRow(<SystemIcon name="brightness" size={24} color="#f5b423" />, 'Экран и яркость', undefined, undefined, () => os.pushSettingsPage('display'))}
              {match('звуки вибрация громкость') && renderRow(<SystemIcon name="volume" size={24} color="#2cc75a" />, 'Звуки и вибрация', undefined, undefined, () => os.pushSettingsPage('sound'), undefined, true)}
            </div>

            {/* Group 3: Apps, Battery, Snap Key (14_settings_list1.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {match('приложения') && renderRow(
                <svg width="22" height="22" viewBox="0 0 24 24" fill="#2cc75a">
                  <rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" />
                  <rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" />
                </svg>,
                'Приложения',
                undefined,
                undefined,
                () => os.pushSettingsPage('apps_list')
              )}
              {match('батарея заряд') && renderRow(<SystemIcon name="powerSave" size={23} color="#2cc75a" />, 'Батарея', undefined, `${os.batteryLevel} %`, () => os.pushSettingsPage('battery'))}
              {match('snap key кнопка mind space') && renderRow(
                <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="#1a8cff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="10" y="3" width="9" height="18" rx="2.5" /><path d="M3 12H8M6 9.5L8.5 12L6 14.5" />
                </svg>,
                'Snap Key',
                undefined,
                SNAP_KEY_OPTIONS.find((o) => o.id === os.snapKeyAction)?.shortLabel,
                () => os.pushSettingsPage('snap_key'),
                undefined,
                true
              )}
            </div>

            {/* Group 4: System & About Device (14_settings_list1.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {match('система обновление') && renderRow(<SystemIcon name="settingsGear" size={23} color="#9aa0ae" />, 'Система и обновление', undefined, undefined, () => os.pushSettingsPage('system_update'))}
              {match('об устройстве о телефоне coloros') && renderRow(
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9aa0ae" strokeWidth="2" strokeLinecap="round">
                  <rect x="6" y="2.5" width="12" height="19" rx="2.8" /><line x1="10" y1="18.5" x2="14" y2="18.5" />
                </svg>,
                'Об устройстве',
                undefined,
                undefined,
                () => os.pushSettingsPage('about'),
                undefined,
                true
              )}
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // PERSONALIZE (EXACT 1:1 WITH 01_personalize_home_lock.png, 02_personalize_scroll.png, 04_personalize_bot.png!)
    // ========================================================================
    if (page === 'personalize') {
      const nextWp = WALLPAPERS.find((w) => w.id !== os.wallpaperId && w.depthFgSrc) ?? WALLPAPERS[1];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Главный экран, экран блокировки и стиль', goBack)}

          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '4px 18px 48px' }}>
            {/* Featured Flux Theme Carousel Card (EXACT 01_personalize_home_lock.png!) */}
            <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '26px', paddingTop: '6px' }}>
              {/* Ambient warm glow beneath the preview card */}
              <div style={{ position: 'absolute', bottom: '44px', width: '240px', height: '60px', background: 'radial-gradient(ellipse, rgba(190,150,210,0.34), transparent 72%)', filter: 'blur(16px)', pointerEvents: 'none' }} />

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', width: '100%', overflow: 'hidden' }}>
                {/* Main Active Flux Card */}
                <div
                  onClick={() => os.openLockEditor('lock')}
                  className="oplus-pressable"
                  style={{
                    width: '226px', height: '420px', borderRadius: '30px', overflow: 'hidden', position: 'relative',
                    boxShadow: '0 16px 40px rgba(0,0,0,0.52)', border: '1px solid rgba(255,255,255,0.16)',
                    cursor: 'pointer', flexShrink: 0, marginLeft: '54px',
                  }}
                >
                  <img src={os.wallpaper.src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '42px', left: '16px', zIndex: 2, pointerEvents: 'none' }}>
                    <div style={{ fontFamily: `'${os.clockFont}', 'OPPODigitTunable', sans-serif`, fontSize: '42px', lineHeight: 4.243, letterSpacing: '1.5px', fontVariationSettings: `'wght' ${os.lockClockWeight}, 'HGHT' ${os.lockClockHeight}`, color: os.lockClockColor === 'auto' ? os.wallpaper.clockTint : os.lockClockColor }}>
                      {os.timeStr}
                    </div>
                  </div>
                  {os.depthEffectEnabled && os.wallpaper.depthFgSrc && (
                    <img src={os.wallpaper.depthFgSrc} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', zIndex: 3 }} />
                  )}
                  <div style={{ position: 'absolute', left: '18px', top: '182px', zIndex: 4, color: '#fff', textShadow: '0 1px 6px rgba(0,0,0,0.45)', fontSize: '12px', fontWeight: 500 }}>
                    <div>{os.dateShortStr} {os.weekdayShortStr}</div>
                    <div>-12°</div>
                  </div>
                  <div style={{ position: 'absolute', bottom: '18px', left: '50%', transform: 'translateX(-50%)', padding: '7px 20px', borderRadius: '18px', background: 'rgba(235,238,246,0.88)', color: '#454854', fontSize: '13.5px', fontWeight: 500, zIndex: 5, whiteSpace: 'nowrap' }}>
                    Используется
                  </div>
                </div>

                {/* Peek of next Flux Theme on right edge (exact 01_personalize_home_lock.png!) */}
                <div
                  onClick={() => { os.setWallpaperId(nextWp.id); os.showToast(`Flux-тема «${nextWp.name}» применена`); }}
                  style={{ width: '90px', height: '364px', borderRadius: '26px', overflow: 'hidden', position: 'relative', flexShrink: 0, opacity: 0.9, cursor: 'pointer' }}
                >
                  <img src={nextWp.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => os.pushSettingsPage('personalize_wallpapers')}
                className="cc-glass oplus-pressable"
                style={{ marginTop: '20px', height: '42px', padding: '0 24px', borderRadius: '21px', border: '1px solid rgba(255,255,255,0.16)', color: '#ffffff', fontSize: '14.5px', fontWeight: 500, cursor: 'pointer' }}
              >
                Все темы с градиентом
              </button>
            </div>

            {/* EXACT Bento 2x3 Grid from 02_personalize_scroll.png & 04_personalize_bot.png! */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
              {/* Обои (tall left card) */}
              <div
                onClick={() => os.pushSettingsPage('personalize_wallpapers')}
                className="oplus-pressable"
                style={{ gridRow: 'span 2', height: '306px', borderRadius: '24px', overflow: 'hidden', position: 'relative', cursor: 'pointer', border: `1px solid ${divColor}` }}
              >
                <img src={os.wallpaper.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 62%, rgba(0,0,0,0.72) 100%)' }} />
                <div style={{ position: 'absolute', left: '16px', right: '14px', bottom: '15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#fff' }}>
                  <span style={{ fontSize: '16px', fontWeight: 500 }}>Обои</span>
                  <ChevronRight color="rgba(255,255,255,0.72)" />
                </div>
              </div>

              {/* Всегда включенный... (live preview of active AOD style!) */}
              <div
                onClick={() => os.pushSettingsPage('personalize_aod')}
                className="oplus-pressable"
                style={{ height: '147px', borderRadius: '24px', background: '#0c0d10', border: `1px solid ${divColor}`, padding: '12px 14px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer', overflow: 'hidden' }}
              >
                <div style={{ height: '76px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {os.aodEnabled ? (
                    <AodStyleArtwork
                      styleId={os.aodStyle}
                      timeStr={os.timeStr}
                      now={os.now}
                      redOneEnabled={os.redOneEnabled}
                      signatureText={os.aodSignatureText}
                      signatureColor={os.aodSignatureColor}
                      unlockCount={os.aodUnlockCount}
                      wallpaper={os.wallpaper}
                      scale={0.36}
                      animate={false}
                    />
                  ) : (
                    <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.4)' }}>Выкл.</span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#fff' }}>
                  <span style={{ fontSize: '13.5px', fontWeight: 500, lineHeight: 1.2 }}>Всегда<br />включенный ...</span>
                  <ChevronRight />
                </div>
              </div>

              {/* Значки (6 icons over blurred wallpaper — exact 02_personalize_scroll.png!) */}
              <div
                onClick={() => os.pushSettingsPage('personalize_icons')}
                className="oplus-pressable"
                style={{ height: '147px', borderRadius: '24px', position: 'relative', overflow: 'hidden', border: `1px solid ${divColor}`, padding: '14px 14px 12px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
              >
                <img src={os.wallpaper.src} alt="" style={{ position: 'absolute', inset: '-12px', width: 'calc(100% + 24px)', height: 'calc(100% + 24px)', objectFit: 'cover', filter: 'blur(18px) brightness(0.68)' }} />
                <div style={{ position: 'relative', zIndex: 2, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', justifyItems: 'center', pointerEvents: 'none' }}>
                  {['camera', 'weather', 'notes', 'calculator', 'files', 'gallery'].map((aid) => (
                    <AppIcon key={aid} appId={aid} size={36} mini />
                  ))}
                </div>
                <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#fff' }}>
                  <span style={{ fontSize: '15px', fontWeight: 500 }}>Значки</span>
                  <ChevronRight color="rgba(255,255,255,0.72)" />
                </div>
              </div>

              {/* Шрифт (big Aa — exact 02_personalize_scroll.png!) */}
              <div
                onClick={() => os.pushSettingsPage('personalize_font')}
                className="oplus-pressable"
                style={{ height: '164px', borderRadius: '24px', background: cardBg, border: `1px solid ${divColor}`, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
              >
                <div style={{ fontSize: '62px', fontWeight: 400, textAlign: 'center', lineHeight: 1.05, fontFamily: `'${os.systemFont}', sans-serif` }}>Aa</div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '15px', fontWeight: 500 }}>Шрифт</span>
                  <ChevronRight color={textSec} />
                </div>
              </div>

              {/* Прочее (EXACT 3 overlapping circles from 02_personalize_scroll.png: Orange Fingerprint, Blue Palette, Yellow Edge Light!) */}
              <div
                onClick={() => os.pushSettingsPage('personalize_more')}
                className="oplus-pressable"
                style={{ height: '164px', borderRadius: '24px', background: cardBg, border: `1px solid ${divColor}`, padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
              >
                <div style={{ position: 'relative', height: '94px', width: '100%' }}>
                  {/* Orange Fingerprint Circle */}
                  <div style={{ position: 'absolute', left: '12px', top: '6px', width: '48px', height: '48px', borderRadius: '50%', background: '#f58216', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round">
                      <path d="M12 11a2 2 0 0 0-2 2v3M14 13v4M7 10a5 5 0 0 1 10 0v3M4 12a8 8 0 0 1 16 0" />
                    </svg>
                  </div>
                  {/* Blue Palette Circle */}
                  <div style={{ position: 'absolute', right: '10px', top: '12px', width: '58px', height: '58px', borderRadius: '50%', background: '#1a8cff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="#ffffff">
                      <path d="M12 3a9 9 0 0 0 0 18h1.5a2.5 2.5 0 0 0 0-5H12a1 1 0 0 1 0-2h3.5A5.5 5.5 0 0 0 21 8.5C21 5.4 16.9 3 12 3Zm-4 7a1.3 1.3 0 1 1 0-2.6A1.3 1.3 0 0 1 8 10Zm3-2.5a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Zm4 1a1.3 1.3 0 1 1 0-2.6 1.3 1.3 0 0 1 0 2.6Z" />
                    </svg>
                  </div>
                  {/* Yellow Edge Lighting Circle */}
                  <div style={{ position: 'absolute', left: '36px', bottom: '2px', width: '34px', height: '34px', borderRadius: '50%', background: '#f5b423', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '16px', height: '12px', borderRadius: '3px', background: '#ffffff' }} />
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '15px', fontWeight: 500 }}>Прочее</span>
                  <ChevronRight color={textSec} />
                </div>
              </div>
            </div>

            {/* Exact Bottom Section from 04_personalize_bot.png: Главный экран и экран блокировки */}
            <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>
              Главный экран и экран блокировки
            </div>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#1a8cff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="#ffffff"><path d="M12 3.5L3.5 10.5H6V19.5H10.5V14.5H13.5V19.5H18V10.5H20.5L12 3.5Z" /></svg>
                </div>,
                'Настройки главного экрана',
                undefined,
                undefined,
                () => os.pushSettingsPage('personalize_home')
              )}
              {renderRow(
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f58216', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SystemIcon name="lockScreen" size={17} color="#ffffff" />
                </div>,
                'Настройки экрана блокировки',
                undefined,
                undefined,
                () => os.pushSettingsPage('personalize_lock'),
                undefined,
                true
              )}
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // ПРОЧЕЕ (EXACT 1:1 WITH 30_prochee.png!)
    // ========================================================================
    if (page === 'personalize_more') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Прочее', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Интерфейс пользователя</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#1a8cff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><circle cx="12" cy="12" r="7" /></svg>
                  </div>,
                  'Цвета',
                  undefined,
                  undefined,
                  () => os.pushSettingsPage('personalize_colors')
                )}
                {renderRow(
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f58216', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round"><path d="M12 11a2 2 0 0 0-2 2v3M7 10a5 5 0 0 1 10 0v3" /></svg>
                  </div>,
                  'Анимация отпечатков пальцев',
                  undefined,
                  undefined,
                  () => os.pushSettingsPage('personalize_fingerprint')
                )}
                {renderRow(
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#f5b423', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '15px', height: '11px', borderRadius: '3px', background: '#fff' }} />
                  </div>,
                  'Световой сигнал на кромке',
                  undefined,
                  undefined,
                  () => os.pushSettingsPage('personalize_edge')
                )}
                {renderRow(
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#6c47ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="#fff"><path d="M12 3a9 9 0 1 0 0 18V3Z" /></svg>
                  </div>,
                  'Текстурированные визуальные эффекты',
                  'Размытие обоев и глубина',
                  undefined,
                  undefined,
                  <Switch checked={os.depthEffectEnabled} onChange={() => os.setDepthEffectEnabled(!os.depthEffectEnabled)} />,
                  true
                )}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Другие</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#d92b37', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '12px', fontWeight: 700 }}>
                    1+
                  </div>,
                  'Стиль "red 1" от OnePlus',
                  'Красная цифра «1» в часах',
                  undefined,
                  undefined,
                  <Switch checked={os.redOneEnabled} onChange={() => os.setRedOneEnabled(!os.redOneEnabled)} />,
                  true
                )}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // ==================== COLORS & EDGE LIGHTING SUBPAGES ====================
    if (page === 'personalize_colors') {
      const colors = [
        { name: 'Фирменный синий', val: '#1a8cff' },
        { name: 'Изумруд', val: '#2cc75a' },
        { name: 'Ультрафиолет', val: '#7c5cff' },
        { name: 'Янтарь', val: '#f59f00' },
        { name: 'Коралл', val: '#e64980' },
        { name: 'Алый OnePlus', val: '#d92b37' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Цвета', goBack)}
          <div style={{ padding: '0 18px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {colors.map((c) => {
              const active = os.systemAccentColor === c.val;
              return (
                <button
                  key={c.val}
                  type="button"
                  onClick={() => { os.setSystemAccentColor(c.val); os.showToast(`Акцент: ${c.name}`); }}
                  style={{ padding: '18px 10px', borderRadius: '22px', border: active ? `2px solid ${c.val}` : `1px solid ${divColor}`, background: cardBg, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                >
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: c.val }} />
                  <span style={{ fontSize: '12.5px', color: textPrimary }}>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (page === 'personalize_edge') {
      const edges: { id: EdgeLightId; label: string; preview?: string; accent: string }[] = [
        { id: 'none', label: 'Нет', accent: '#555864' },
        { id: 'blue', label: 'Голубой океан', preview: 'assets/aod/preview_edge_blue.webp', accent: '#3b9eff' },
        { id: 'gold', label: 'Янтарное золото', preview: 'assets/aod/preview_edge_gold.webp', accent: '#f5b423' },
        { id: 'red', label: 'Алый закат', preview: 'assets/aod/preview_edge_red.webp', accent: '#f05252' },
        { id: 'purple', label: 'Сияние неона', preview: 'assets/aod/preview_edge_purple.webp', accent: '#a86bff' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: '#000', color: '#fff', display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Световой сигнал на кромке', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
            {/* Live Phone OLED Frame with REAL extracted SystemUI.apk curved edge light textures! */}
            <div style={{ width: '206px', height: '344px', borderRadius: '36px', border: '1.5px solid rgba(255,255,255,0.18)', position: 'relative', overflow: 'hidden', background: '#030406', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <AodEdgeLighting styleId={os.edgeLightingStyle} active={os.edgeLightingStyle !== 'none'} />
              <div style={{ position: 'relative', zIndex: 2, opacity: 0.85 }}>
                <AodStyleArtwork
                  styleId={os.aodStyle === 'flux' ? 'classic' : os.aodStyle}
                  timeStr={os.timeStr}
                  now={os.now}
                  redOneEnabled={os.redOneEnabled}
                  signatureText={os.aodSignatureText}
                  signatureColor={os.aodSignatureColor}
                  unlockCount={os.aodUnlockCount}
                  wallpaper={os.wallpaper}
                  scale={0.46}
                  animate={false}
                />
              </div>
              <div style={{ position: 'absolute', bottom: '18px', fontSize: '11px', color: 'rgba(255,255,255,0.48)' }}>
                {os.edgeLightingStyle === 'none' ? 'Подсветка выключена' : 'Свечение при уведомлениях на AOD'}
              </div>
            </div>

            <div style={{ width: '100%', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              {edges.map((ed) => {
                const active = os.edgeLightingStyle === ed.id;
                return (
                  <button
                    key={ed.id}
                    type="button"
                    onClick={() => {
                      os.setEdgeLightingStyle(ed.id);
                      os.showToast(`Световой сигнал: ${ed.label}`);
                    }}
                    className="oplus-pressable"
                    style={{
                      padding: '12px 8px 10px',
                      borderRadius: '20px',
                      border: active ? `2px solid ${ed.accent}` : '1px solid rgba(255,255,255,0.1)',
                      background: '#14151a',
                      color: '#fff',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ height: '66px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {ed.preview ? (
                        <img src={ed.preview} alt="" style={{ height: '62px', objectFit: 'contain' }} />
                      ) : (
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="2">
                          <circle cx="12" cy="12" r="8" /><path d="M6.4 6.4L17.6 17.6" />
                        </svg>
                      )}
                    </div>
                    <span style={{ fontSize: '11.5px', fontWeight: active ? 600 : 400, textAlign: 'center', lineHeight: 1.2 }}>{ed.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // ==================== HOME SCREEN SETTINGS (EXACT 31_home_settings.png!) ====================
    if (page === 'personalize_home') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Настройки главного экрана', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Макет</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(null, 'Главный экран', undefined, 'Стандартный')}
                {renderRow(null, 'Вид главного экрана', 'Настройте макет главного экрана.', '4 столбца')}
                {renderRow(null, 'Заблокировать макет', 'Заблокируйте элементы, чтобы предотвратить перемещение.', undefined, undefined, <Switch checked={lockLayout} onChange={() => setLockLayout((v) => !v)} />)}
                {renderRow(null, 'Автозаполнение значков', undefined, undefined, undefined, <Switch checked={autoFillIcons} onChange={() => setAutoFillIcons((v) => !v)} />)}
                {renderRow(null, 'Размытие обоев главного экрана', undefined, undefined, undefined, <Switch checked={os.homeWallpaperBlur} onChange={() => os.setHomeWallpaperBlur(!os.homeWallpaperBlur)} />, true)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Жесты</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(null, 'Смахнуть вниз на главном экране', undefined, 'Уведомления и Центр', undefined, undefined, true)}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // ==================== LOCK SCREEN SETTINGS (EXACT 32_lock_settings.png!) ====================
    if (page === 'personalize_lock') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Настройки экрана блокировки', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Быстрые жесты</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(null, 'Поднять для активации', undefined, undefined, undefined, <Switch checked={raiseToWake} onChange={() => setRaiseToWake((v) => !v)} />)}
                {renderRow(null, 'Включение и выключение экрана двойным касанием', 'Двойной тап по пустой области экрана блокировки', undefined, undefined, <Switch checked={os.doubleTapToSleep} onChange={() => os.setDoubleTapToSleep(!os.doubleTapToSleep)} />, true)}
              </div>
            </div>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Редактор экрана блокировки', 'Часы, глубина, шрифт и нижние ярлыки', undefined, () => os.openLockEditor('lock'))}
              {renderRow(null, 'Анимация отпечатков пальцев', undefined, undefined, () => os.pushSettingsPage('personalize_fingerprint'), undefined, true)}
            </div>
          </div>
        </div>
      );
    }

    // ==================== WALLPAPERS (05_wallpaper_picker.png!) ====================
    if (page === 'personalize_wallpapers') {
      const cats: ('Flux-темы' | 'Классические' | 'ColorOS' | 'Системные')[] = ['Flux-темы', 'Классические', 'ColorOS', 'Системные'];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Обои', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {cats.map((cat) => {
              const list = WALLPAPERS.filter((w) => w.category === cat);
              return (
                <div key={cat}>
                  <div style={{ fontSize: '16px', fontWeight: 600, marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>{cat}</span><span style={{ fontSize: '13px', color: textSec }}>{list.length}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                    {list.map((w) => (
                      <div key={w.id} onClick={() => { os.setWallpaperId(w.id); os.showToast(`Обои «${w.name}» применены`); }} className="oplus-pressable" style={{ aspectRatio: '9 / 19.5', borderRadius: '18px', overflow: 'hidden', position: 'relative', border: os.wallpaperId === w.id ? '2.5px solid #1a8cff' : `1px solid ${divColor}`, cursor: 'pointer' }}>
                        <img src={w.src} alt={w.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        {w.depthFgSrc && <span style={{ position: 'absolute', top: '7px', right: '7px', padding: '2px 6px', borderRadius: '8px', background: 'rgba(0,0,0,0.62)', fontSize: '9.5px', fontWeight: 600, color: '#7cc4ff' }}>Глубина</span>}
                        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 7px 7px', background: 'linear-gradient(180deg, transparent, rgba(0,0,0,0.72))', fontSize: '10.5px', color: '#fff', fontWeight: 500 }}>{w.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    // ==================== AOD SETTINGS (EXACT 1:1 WITH 06_aod_settings.png!) ====================
    if (page === 'personalize_aod') {
      const specialStyles = AOD_STYLES.filter((s) => s.group === 'special');
      const systemStyles = AOD_STYLES.filter((s) => s.group === 'system');
      const activeMeta = AOD_STYLES.find((s) => s.id === os.aodStyle) ?? AOD_STYLES[0];
      const modeNames: Record<AodDisplayMode, string> = {
        power_save: 'Энергосбережение',
        scheduled: 'По расписанию',
        all_day: 'Весь день',
      };

      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Всегда включенный дисплей', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 52px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Top Settings Card (Exact 06_aod_settings.png: Toggle + Настройки отображения!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(
                null,
                'Всегда включенный дисплей',
                undefined,
                undefined,
                undefined,
                <Switch checked={os.aodEnabled} onChange={() => os.setAodEnabled(!os.aodEnabled)} />
              )}
              {renderRow(
                null,
                'Настройки отображения',
                undefined,
                modeNames[os.aodDisplayMode],
                () => os.pushSettingsPage('personalize_aod_display'),
                undefined,
                true
              )}
            </div>

            {/* Недавние 1 (Exact 1:1 with 06_aod_settings.png — clean single card, zero invented helper text!) */}
            <div>
              <div
                onClick={() => os.openLockEditor('aod')}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', padding: '0 4px', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 600 }}>Недавние</span>
                  <span style={{ fontSize: '13.5px', color: textSec }}>1</span>
                </div>
                <ChevronRight color={textSec} />
              </div>
              <div
                onClick={() => os.openLockEditor('aod')}
                className="oplus-pressable"
                style={{
                  width: '138px',
                  height: '138px',
                  borderRadius: '22px',
                  background: '#050608',
                  border: '1px solid rgba(255,255,255,0.14)',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  cursor: 'pointer',
                }}
              >
                <AodStyleArtwork
                  styleId={activeMeta.id}
                  timeStr={os.timeStr}
                  now={os.now}
                  redOneEnabled={os.redOneEnabled}
                  signatureText={os.aodSignatureText}
                  signatureColor={os.aodSignatureColor}
                  unlockCount={os.aodUnlockCount}
                  wallpaper={os.wallpaper}
                  scale={0.44}
                  animate={false}
                />
                <span
                  style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    padding: '2px 8px',
                    borderRadius: '8px',
                    background: 'rgba(34,36,42,0.88)',
                    border: '0.6px solid rgba(255,255,255,0.18)',
                    fontSize: '10.5px',
                    color: '#ffffff',
                  }}
                >
                  Используется
                </span>
              </div>
            </div>

            {/* Специальные 4 — Circular cards (Exact 06_aod_settings.png!) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px', paddingLeft: '4px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>Специальные</span>
                <span style={{ fontSize: '13.5px', color: textSec }}>{specialStyles.length}</span>
              </div>
              <div className="no-scrollbar" style={{ display: 'flex', gap: '14px', overflowX: 'auto', paddingBottom: '4px' }}>
                {specialStyles.map((st) => {
                  const active = os.aodEnabled && os.aodStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        os.setAodEnabled(true);
                        os.setAodStyle(st.id);
                        os.showToast(`AOD: ${st.title}`);
                      }}
                      className="oplus-pressable"
                      style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', cursor: 'pointer', flexShrink: 0, width: '104px' }}
                    >
                      <div
                        style={{
                          width: '98px',
                          height: '98px',
                          borderRadius: '50%',
                          background: '#141519',
                          border: active ? '2.5px solid var(--oplus-blue)' : `1px solid ${divColor}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          position: 'relative',
                        }}
                      >
                        <AodStyleArtwork
                          styleId={st.id}
                          timeStr={os.timeStr}
                          now={os.now}
                          redOneEnabled={os.redOneEnabled}
                          signatureText={os.aodSignatureText}
                          signatureColor={os.aodSignatureColor}
                          unlockCount={os.aodUnlockCount}
                          wallpaper={os.wallpaper}
                          scale={st.id === 'flux' ? 0.45 : 0.48}
                          animate={active && st.id === 'kaleidoscope'}
                        />
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: active ? 600 : 400, color: active ? textPrimary : textSec, whiteSpace: 'nowrap' }}>
                        {st.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Inline Custom Signature Editor when "Текст" AOD is selected! */}
              {os.aodStyle === 'signature' && (
                <div style={{ marginTop: '14px', borderRadius: '20px', background: cardBg, padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: 500, color: textSec }}>Текст на экране AOD</div>
                  <input
                    type="text"
                    maxLength={28}
                    value={os.aodSignatureText}
                    onChange={(e) => os.setAodSignatureText(e.target.value)}
                    placeholder="Например: Never Settle"
                    style={{
                      height: '40px',
                      borderRadius: '14px',
                      border: `1px solid ${divColor}`,
                      background: dark ? '#222328' : '#f1f3f7',
                      color: textPrimary,
                      padding: '0 14px',
                      fontSize: '15px',
                      outline: 'none',
                    }}
                  />
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {AOD_SIGNATURE_COLORS.map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => os.setAodSignatureColor(col)}
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: col,
                          border: os.aodSignatureColor === col ? '2.5px solid var(--oplus-blue)' : '1px solid rgba(255,255,255,0.22)',
                          cursor: 'pointer',
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Система 6 — 3-column dark rounded-rect cards (Exact 06_aod_settings.png!) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '12px', paddingLeft: '4px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600 }}>Система</span>
                <span style={{ fontSize: '13.5px', color: textSec }}>{systemStyles.length}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {systemStyles.map((st) => {
                  const active = os.aodEnabled && os.aodStyle === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        os.setAodEnabled(true);
                        os.setAodStyle(st.id);
                        os.showToast(`AOD: ${st.title}`);
                      }}
                      className="oplus-pressable"
                      style={{
                        borderRadius: '20px',
                        background: '#050608',
                        border: active ? '2px solid var(--oplus-blue)' : `1px solid ${divColor}`,
                        padding: '12px 6px 10px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '8px',
                        cursor: 'pointer',
                        position: 'relative',
                        overflow: 'hidden',
                      }}
                    >
                      <div style={{ height: '82px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                        <AodStyleArtwork
                          styleId={st.id}
                          timeStr={os.timeStr}
                          now={os.now}
                          redOneEnabled={os.redOneEnabled}
                          signatureText={os.aodSignatureText}
                          signatureColor={os.aodSignatureColor}
                          unlockCount={os.aodUnlockCount}
                          wallpaper={os.wallpaper}
                          scale={0.38}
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
            </div>
          </div>
        </div>
      );
    }

    // ==================== AOD DISPLAY SETTINGS ("Настройки отображения" from 06_aod_settings.png!) ====================
    if (page === 'personalize_aod_display') {
      const modes: { id: AodDisplayMode; title: string; sub: string }[] = [
        { id: 'power_save', title: 'Энергосбережение', sub: 'Гаснет через 10 с, снова появляется при касании экрана' },
        { id: 'scheduled', title: 'По расписанию', sub: 'Автоматически активен с 08:00 до 23:00' },
        { id: 'all_day', title: 'Весь день', sub: 'Непрерывное отображение на OLED с защитой от выгорания' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Настройки отображения', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Режим отображения</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {modes.map((m, idx) =>
                  renderRow(
                    null,
                    m.title,
                    m.sub,
                    undefined,
                    () => {
                      os.setAodDisplayMode(m.id);
                      os.showToast(`Режим AOD: ${m.title}`);
                    },
                    <RadioDot selected={os.aodDisplayMode === m.id} />,
                    idx === modes.length - 1
                  )
                )}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '13px', color: textSec, marginBottom: '10px', paddingLeft: '6px' }}>Информация на экране AOD</div>
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {renderRow(null, 'Дата и погода', undefined, undefined, undefined, <Switch checked={os.aodShowDate} onChange={() => os.setAodShowDate(!os.aodShowDate)} />)}
                {renderRow(null, 'Уровень заряда батареи', undefined, undefined, undefined, <Switch checked={os.aodShowBattery} onChange={() => os.setAodShowBattery(!os.aodShowBattery)} />)}
                {renderRow(null, 'Значки уведомлений', undefined, undefined, undefined, <Switch checked={os.aodShowNotifications} onChange={() => os.setAodShowNotifications(!os.aodShowNotifications)} />)}
                {renderRow(null, 'Контекстная информация', 'Активный плеер музыки на экране AOD', undefined, undefined, <Switch checked={os.aodShowContextual} onChange={() => os.setAodShowContextual(!os.aodShowContextual)} />)}
                {renderRow(null, 'Световой сигнал на кромке', 'Свечение боковых граней на AOD', undefined, () => os.pushSettingsPage('personalize_edge'), undefined, true)}
              </div>
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // BATTERY (EXACT 1:1 WITH 07_battery.png & 08_battery_bot.png!)
    // ========================================================================
    if (page === 'battery') {
      const bars = batteryRange === 'today'
        ? [
            { h: 0, ch: false }, { h: 0, ch: false }, { h: 0, ch: false }, { h: 0, ch: false },
            { h: 0, ch: false }, { h: 0, ch: false }, { h: 82, ch: false }, { h: 80, ch: false },
            { h: 72, ch: false }, { h: 68, ch: false }, { h: 60, ch: false }, { h: 52, ch: false },
            { h: 56, ch: true }, { h: 58, ch: true },
          ]
        : [
            { h: 74, ch: false }, { h: 62, ch: false }, { h: 88, ch: false }, { h: 54, ch: false },
            { h: 79, ch: false }, { h: 66, ch: false }, { h: 57, ch: true },
          ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Батарея', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Top 56% + Thick Green Bar with Crisp White SVG Bolt (07_battery.png!) */}
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px', marginBottom: '12px' }}>
                <span style={{ fontSize: '46px', fontWeight: 600, letterSpacing: '-1px' }}>{os.batteryLevel}</span>
                <span style={{ fontSize: '18px', fontWeight: 500 }}>%</span>
              </div>
              <div style={{ height: '30px', borderRadius: '15px', background: dark ? '#2a2b30' : '#dfe2ea', overflow: 'hidden', position: 'relative' }}>
                <div style={{ width: `${os.batteryLevel}%`, height: '100%', borderRadius: '15px', background: '#18c72e', display: 'flex', alignItems: 'center', paddingLeft: '11px' }}>
                  <svg width="15" height="15" viewBox="0 0 16 16" fill="#ffffff"><path d="M9.4 1.2L3.6 9.1H7.7L6.5 14.8L12.4 6.9H8.3L9.4 1.2Z" /></svg>
                </div>
              </div>
            </div>

            {/* 3 Power Mode Tall Cards + Super Power Saving (exact 07_battery.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                {([
                  { id: 'balanced', title: 'Баланс', time: '18 ч 35 мин' },
                  { id: 'saving', title: 'Энергосбере-жение', time: '20 ч 4 мин' },
                  { id: 'performance', title: 'Режим высокой производит.', time: '17 ч 39 мин' },
                ] as const).map((m) => {
                  const active = os.powerMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => os.setPowerMode(m.id)}
                      className="oplus-pressable"
                      style={{
                        height: '134px', borderRadius: '18px', padding: '14px 8px 12px', cursor: 'pointer',
                        border: active ? '1.8px solid #2cc75a' : '1px solid rgba(255,255,255,0.06)',
                        background: active ? 'linear-gradient(180deg, rgba(44,199,90,0.18) 0%, rgba(20,42,26,0.45) 100%)' : dark ? '#24252a' : '#f1f3f7',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center',
                      }}
                    >
                      <SystemIcon name="powerSave" size={22} color={active ? '#2cc75a' : textPrimary} />
                      <div style={{ fontSize: '12px', fontWeight: 500, color: active ? '#2cc75a' : textPrimary, lineHeight: 1.2 }}>{m.title}</div>
                      <div style={{ fontSize: '11px', color: active ? '#2cc75a' : textSec }}>{m.time}</div>
                    </button>
                  );
                })}
              </div>

              <div style={{ borderTop: `0.6px solid ${divColor}`, paddingTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '15.5px', fontWeight: 500 }}>Суперэнергосбережение</div>
                  <div style={{ fontSize: '12.5px', color: textSec, marginTop: '2px' }}>Время работы: примерно 21 ч 22 мин</div>
                </div>
                <Switch checked={os.superPowerSave} onChange={() => os.setSuperPowerSave(!os.superPowerSave)} />
              </div>

              <div style={{ borderTop: `0.6px solid ${divColor}`, paddingTop: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '15.5px', fontWeight: 500 }}>Заряд батареи в процентах</div>
                  <div style={{ fontSize: '12.5px', color: textSec, marginTop: '2px' }}>Показывать уровень заряда в строке состояния</div>
                </div>
                <Switch checked={os.showBatteryPct} onChange={() => os.setShowBatteryPct(!os.showBatteryPct)} />
              </div>
            </div>

            {/* Расход заряда батареи Graph Card (EXACT 07_battery.png!) */}
            <div style={{ fontSize: '13.5px', color: textSec, paddingLeft: '6px' }}>Расход заряда батареи</div>
            <div style={{ borderRadius: '24px', background: cardBg, padding: '16px 18px 20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: '18px', background: dark ? '#25262b' : '#eceef3', padding: '3px', marginBottom: '18px' }}>
                {(['today', 'week'] as const).map((r) => (
                  <button key={r} type="button" onClick={() => setBatteryRange(r)} style={{ height: '32px', borderRadius: '15px', border: 'none', background: batteryRange === r ? (dark ? '#44464e' : '#ffffff') : 'transparent', color: textPrimary, fontSize: '13.5px', fontWeight: 500, cursor: 'pointer' }}>
                    {r === 'today' ? 'Сегодня' : 'За последние 7 дней'}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <span style={{ fontSize: '16px', fontWeight: 500 }}>Зарядка...</span>
                <span style={{ fontSize: '12.5px', color: textSec, display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#2cc75a' }} />
                  Часы зарядки
                </span>
              </div>

              {/* Bar Chart */}
              <div style={{ height: '116px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '6px', paddingRight: '34px', position: 'relative', borderBottom: `0.8px solid ${divColor}`, paddingBottom: '2px' }}>
                {bars.map((b, idx) => (
                  <div key={idx} style={{ flex: 1, height: '100%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>
                    {b.h > 0 && (
                      <div style={{ width: '8px', height: `${b.h}%`, borderRadius: '4px 4px 0 0', background: b.ch ? 'linear-gradient(180deg, #32d74b 0%, #1ba639 100%)' : 'linear-gradient(180deg, #4da3ff 0%, #1a73e8 100%)' }} />
                    )}
                  </div>
                ))}
                <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: '10.5px', color: textSec }}>
                  <span>100%</span><span>50%</span><span>0%</span>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingRight: '34px', marginTop: '6px', fontSize: '11px', color: textSec }}>
                <span>0</span><span>4</span><span>8</span><span>12</span><span>16</span><span>Сейчас</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // DISPLAY & BRIGHTNESS (EXACT 1:1 WITH 03_display_brightness.png & 06_display_bot.png!)
    // ========================================================================
    if (page === 'display') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Экран и яркость', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Dual Phone Theme Mockups (exact 03_display_brightness.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, padding: '20px 18px 8px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px', paddingBottom: '18px', borderBottom: `0.6px solid ${divColor}` }}>
                {[
                  { isDark: false, label: 'Светлый режим', grad: 'linear-gradient(180deg, #88c0f8 0%, #98d8e6 100%)', pill: 'rgba(255,255,255,0.75)' },
                  { isDark: true, label: 'Режим затемн.', grad: 'linear-gradient(180deg, #3278c4 0%, #1c98b5 100%)', pill: 'rgba(12,32,58,0.68)' },
                ].map((m) => (
                  <button key={m.label} type="button" onClick={() => { if (os.darkMode !== m.isDark) os.toggleQS('darkMode'); }} style={{ background: 'none', border: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                    <div style={{ width: '82px', height: '154px', borderRadius: '18px', background: m.grad, border: '2px solid rgba(130,136,150,0.45)', padding: '16px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>10:30</span>
                      <div style={{ width: '100%', height: '14px', borderRadius: '6px', background: m.pill }} />
                      <div style={{ width: '100%', height: '14px', borderRadius: '6px', background: m.pill }} />
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: 500, color: os.darkMode === m.isDark ? '#1a8cff' : textSec }}>{m.label}</span>
                    <RadioDot selected={os.darkMode === m.isDark} />
                  </button>
                ))}
              </div>
              {renderRow(null, 'Автопереключение', undefined, undefined, undefined, <Switch checked={autoDark} onChange={() => setAutoDark((v) => !v)} />, true)}
            </div>

            {/* Brightness Card with left/right sun SVGs (exact 03_display_brightness.png!) */}
            <div style={{ fontSize: '13px', color: textSec, paddingLeft: '6px', marginBottom: '-8px' }}>Яркость</div>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              <div style={{ padding: '18px 16px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: `0.6px solid ${divColor}` }}>
                <SystemIcon name="brightness" size={18} color={textSec} />
                <div style={{ flex: 1 }}>
                  <CouiPillSlider min={15} max={100} value={Math.round(os.brightness * 100)} onChange={(v) => os.setBrightness(v / 100)} />
                </div>
                <SystemIcon name="brightness" size={23} color={textSec} />
              </div>
              {renderRow(null, 'Авторегулировка яркости', undefined, undefined, undefined, <Switch checked={os.autoBrightness} onChange={os.toggleAutoBrightness} />, true)}
            </div>

            {/* Comfort & Effects (exact 06_display_bot.png!) */}
            <div style={{ fontSize: '13px', color: textSec, paddingLeft: '6px', marginBottom: '-8px' }}>Комфортный просмотр и эффекты</div>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Забота о зрении', 'Тёплый фильтр для комфортного чтения', undefined, undefined, <Switch checked={os.eyeComfort} onChange={() => os.toggleQS('eyeComfort')} />)}
              {renderRow(null, 'Шрифт', undefined, undefined, () => os.pushSettingsPage('personalize_font'))}
              {renderRow(null, 'Разрешение экрана', undefined, '1272 × 2772')}
              <div style={{ padding: '14px 18px', borderBottom: `0.6px solid ${divColor}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '15.5px' }}>Частота обновления экрана</span>
                  <span style={{ fontSize: '14px', color: textSec }}>{os.refreshRate} Гц</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                  {([60, 120, 165] as const).map((hz) => (
                    <button key={hz} type="button" onClick={() => { os.setRefreshRate(hz); os.showToast(`Частота обновления: ${hz} Гц`); }} style={{ height: '36px', borderRadius: '14px', border: 'none', background: os.refreshRate === hz ? '#1a8cff' : dark ? '#26272c' : '#eceef3', color: os.refreshRate === hz ? '#fff' : textPrimary, fontSize: '13.5px', fontWeight: 600, cursor: 'pointer' }}>
                      {hz} Гц
                    </button>
                  ))}
                </div>
              </div>
              {renderRow(null, 'Автоповорот', undefined, undefined, undefined, <Switch checked={os.autoRotate} onChange={() => os.toggleQS('autoRotate')} />)}
              {renderRow(null, 'Внимание к экрану', 'Экран остается включенным, пока вы на него смотрите.', undefined, undefined, <Switch checked={screenAttention} onChange={() => setScreenAttention((v) => !v)} />, true)}
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // SOUND & VIBRATION (EXACT 1:1 WITH 04_sound_vibration.png, 07_sound_bot.png, 20_prochee_real.png!)
    // ========================================================================
    if (page === 'sound') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Звуки и вибрация', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* 3-Column Radio Selector (EXACT 04_sound_vibration.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, padding: '18px 8px', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {([
                { id: 'ring', label: 'Звонок' },
                { id: 'vibrate', label: 'Вибрировать' },
                { id: 'silent', label: 'Без звука' },
              ] as { id: RingerMode; label: string }[]).map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => os.setRingerMode(m.id)}
                  style={{
                    background: 'none', border: 'none', borderRight: idx < 2 ? `0.6px solid ${divColor}` : 'none',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', cursor: 'pointer',
                  }}
                >
                  <SystemIcon name={m.id} size={24} color={os.ringerMode === m.id ? textPrimary : textSec} />
                  <span style={{ fontSize: '13px', color: textSec }}>{m.label}</span>
                  <RadioDot selected={os.ringerMode === m.id} />
                </button>
              ))}
            </div>

            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Вибрация при звонке', undefined, undefined, undefined, <Switch checked={os.vibrateOnRing} onChange={() => os.setVibrateOnRing(!os.vibrateOnRing)} />)}
              {renderRow(null, 'Выключить звук мультимедиа в режиме без звука', undefined, undefined, undefined, <Switch checked={os.muteMediaInSilent} onChange={() => os.setMuteMediaInSilent(!os.muteMediaInSilent)} />)}
              {renderRow(null, 'Не беспокоить', undefined, os.dnd ? 'Вкл.' : 'Выкл.', undefined, <Switch checked={os.dnd} onChange={() => os.toggleQS('dnd')} />, true)}
            </div>

            {/* Volume Sliders with real SVG icons left of each slider (04_sound_vibration.png!) */}
            <div style={{ fontSize: '13px', color: textSec, paddingLeft: '6px', marginBottom: '-8px' }}>Громкость</div>
            <div style={{ borderRadius: '24px', background: cardBg, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {[
                { label: 'Мультимедиа', icon: 'volume', val: os.volume, set: (v: number) => os.setVolume(v, false) },
                { label: 'Рингтон', icon: 'ring', val: os.ringVolume, set: os.setRingVolume },
                { label: 'Будильник', icon: 'clock', val: os.alarmVolume, set: os.setAlarmVolume },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ fontSize: '15px', marginBottom: '8px' }}>{s.label}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <SystemIcon name={s.icon} size={21} color={textPrimary} />
                    <div style={{ flex: 1 }}>
                      <CouiPillSlider min={0} max={100} value={Math.round(s.val * 100)} onChange={(v) => s.set(v / 100)} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* OReality Sound Effects (exact 23_prochee_sub3.png!) */}
            <div style={{ fontSize: '13px', color: textSec, paddingLeft: '6px', marginBottom: '-8px' }}>Звуковые эффекты · OReality</div>
            <div style={{ borderRadius: '24px', background: cardBg, padding: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {([
                { id: 'smart', title: 'Умный режим', sub: 'Автовыбор профиля' },
                { id: 'movie', title: 'Погружение', sub: '3D-объемный звук' },
                { id: 'clear', title: 'Точность', sub: 'Четкий вокал' },
                { id: 'custom', title: 'Holo Audio', sub: 'Пространственный' },
              ] as const).map((ef) => (
                <button key={ef.id} type="button" onClick={() => { setSoundEffectMode(ef.id); os.showToast(`OReality: ${ef.title}`); }} style={{ padding: '14px 12px', borderRadius: '18px', border: soundEffectMode === ef.id ? '2px solid #1a8cff' : `1px solid ${divColor}`, background: dark ? '#22242c' : '#f1f3f7', textAlign: 'left', cursor: 'pointer' }}>
                  <div style={{ fontSize: '14px', fontWeight: 600, color: textPrimary }}>{ef.title}</div>
                  <div style={{ fontSize: '11.5px', color: textSec, marginTop: '3px' }}>{ef.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    // ========================================================================
    // ABOUT DEVICE ("Об устройстве" — EXACT 1:1 WITH 08_about_top.png & 09_about_bottom.png!)
    // ========================================================================
    if (page === 'about') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {renderHeader('Об устройстве', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Tall Rounded Square Hero Card (EXACT 08_about_top.png!) */}
            <div
              onClick={() => os.showToast('Установлена актуальная версия ColorOS 17.0')}
              className="oplus-pressable"
              style={{ height: '336px', borderRadius: '28px', overflow: 'hidden', position: 'relative', cursor: 'pointer', background: '#0a0b12', flexShrink: 0 }}
            >
              <img src="assets/wallpapers/about_coloros17.webp" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: '26px' }}>
                <div style={{ fontSize: '46px', fontWeight: 500, color: '#ffffff', letterSpacing: '-0.8px', textShadow: '0 2px 16px rgba(0,0,0,0.35)' }}>ColorOS</div>
                <div style={{ fontSize: '21px', fontWeight: 500, color: 'rgba(255,255,255,0.92)', marginTop: '2px' }}>17.0</div>
              </div>
              <div style={{ position: 'absolute', bottom: '28px', left: '50%', transform: 'translateX(-50%)', padding: '10px 26px', borderRadius: '22px', background: 'rgba(255,255,255,0.22)', backdropFilter: 'blur(16px)', color: '#ffffff', fontSize: '15px', fontWeight: 500, whiteSpace: 'nowrap' }}>
                Обновление не требуется
              </div>
            </div>

            {/* Name + Multi-Color Storage Card (EXACT 08_about_top.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Имя устройства', undefined, 'OnePlus Nord 6', () => os.showToast('Имя устройства: OnePlus Nord 6'))}
              <div style={{ padding: '14px 18px 16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <span style={{ fontSize: '16px' }}>Память</span>
                  <span style={{ fontSize: '14px', color: textSec }}>59,4 Гб / 256 Гб</span>
                </div>
                <div style={{ height: '9px', borderRadius: '5px', background: dark ? '#2a2b32' : '#e5e7ee', overflow: 'hidden', display: 'flex', gap: '2px' }}>
                  <div style={{ width: '15%', background: '#3366ff' }} />
                  <div style={{ width: '2%', background: '#f5a623' }} />
                  <div style={{ width: '5%', background: '#8a94a6' }} />
                  <div style={{ width: '5%', background: '#c6cddb' }} />
                </div>
              </div>
            </div>

            {/* Single Vertical Specs Card (EXACT 08_about_top.png & 09_about_bottom.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ borderBottom: `0.6px solid ${divColor}`, paddingBottom: '14px' }}>
                <div style={{ fontSize: '17px', fontWeight: 600 }}>OnePlus Nord 6</div>
                <div style={{ fontSize: '13.5px', color: textSec, marginTop: '3px' }}>CPH2795_17.0.0.100(EX01)</div>
              </div>
              {[
                { k: 'Процессор', v: 'Snapdragon® 8s Gen 4 Mobile Platform' },
                { k: 'RAM', v: '12,00 + 4,00 Гб' },
                { k: 'Камера', v: 'Основная : 50 MP + 8 MP' },
                { k: 'Батарея', v: '7500 мА·ч (ТИП)' },
                { k: 'Дисплей', v: '6,78" с высокой частотой обновления 165 Гц' },
                { k: 'Архитектура игр', v: 'OP Gaming Core · OP Gaming Tri-Chip · OP FPS Max' },
                { k: 'Повышение быстродействия', v: 'Улучшенный ЦП' },
              ].map((s) => (
                <div key={s.k}>
                  <div style={{ fontSize: '13px', color: textSec }}>{s.k}</div>
                  <div style={{ fontSize: '16px', fontWeight: 500, marginTop: '4px', lineHeight: 1.32 }}>{s.v}</div>
                </div>
              ))}
            </div>

            {/* Bottom Links (EXACT 09_about_bottom.png!) */}
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Версия', undefined, undefined, () => os.pushSettingsPage('about_version'))}
              {renderRow(null, 'Юридическая информация', undefined, undefined, () => os.showToast('Лицензия ColorOS 17.0 · Oplus'))}
              {renderRow(null, 'Руководство пользователя', undefined, undefined, () => os.showToast('OnePlus Nord 6 · ColorOS 17'), undefined, true)}
            </div>
          </div>
        </div>
      );
    }

    // Exact 1:1 with live ADB egg_ver.png (2 separate cards + real Android 17 Easter Egg on 3x tap of "Версия Android"!)
    if (page === 'about_version') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Версия', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 48px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Номер версии', 'CPH2795_17.0.0.100(EX01)', undefined, () => {
                const n = buildTapCount + 1;
                setBuildTapCount(n);
                if (n >= 7) { setBuildTapCount(0); os.showToast('Вы стали разработчиком!'); }
                else if (n >= 3) os.showToast(`До режима разработчика: ${7 - n}`);
              })}
              {renderRow(null, 'Версия прошивки', 'Q_V1_P14,Q_V1_P14')}
              {renderRow(null, 'Версия ядра', '6.6.118-android15-8-gc4127a25dcf3-ab15863337-4k')}
              {renderRow(null, 'Версия аппаратного обеспечения', 'CPH2795_11', undefined, undefined, undefined, true)}
            </div>

            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Версия Android', '17', undefined, () => {
                const next = easterTapCount + 1;
                if (next >= 3) {
                  setEasterTapCount(0);
                  setAndroidEasterOpen(true);
                } else {
                  setEasterTapCount(next);
                }
              })}
              {renderRow(null, 'Обновление системы безопасности Android', '1 октября 2026 г.', undefined, undefined, undefined, true)}
            </div>
          </div>
        </div>
      );
    }

    // ==================== CONNECTIVITY & EXTRA REAL PAGES ====================
    if (page === 'wifi') {
      const nets = [
        { name: 'RT-5GPON-834E', band: 'Wi-Fi 6 · 5 ГГц' },
        { name: 'Nord-Office-Mesh', band: 'Wi-Fi 6E · 6 ГГц' },
        { name: 'Guest_2.4G', band: 'WPA3 · 2.4 ГГц' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Wi-Fi', goBack)}
          <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Wi-Fi', undefined, undefined, undefined, <Switch checked={os.wifi} onChange={() => os.toggleQS('wifi')} />, true)}
            </div>
            {os.wifi && (
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {nets.map((net, i) => renderRow(
                  <SystemIcon name="wifi" size={20} color={connectedWifi === net.name ? '#1a8cff' : textSec} />,
                  net.name,
                  connectedWifi === net.name ? `Подключено · ${net.band}` : net.band,
                  undefined,
                  () => { setConnectedWifi(net.name); os.showToast(`Подключено к ${net.name}`); },
                  undefined,
                  i === nets.length - 1
                ))}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (page === 'bluetooth') {
      const devs = [
        { id: 'buds', name: 'OnePlus Buds Pro 3', sub: 'LHDC 5.0 · Заряд 85 %' },
        { id: 'watch', name: 'OnePlus Watch 3', sub: 'WearOS · Активно' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Bluetooth', goBack)}
          <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Bluetooth', 'Имя устройства: OnePlus Nord 6', undefined, undefined, <Switch checked={os.bluetooth} onChange={() => os.toggleQS('bluetooth')} />, true)}
            </div>
            {os.bluetooth && (
              <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
                {devs.map((d, i) => {
                  const conn = Boolean(pairedBt[d.id]);
                  return renderRow(
                    <SystemIcon name="bluetooth" size={20} color={conn ? '#1a8cff' : textSec} />,
                    d.name,
                    conn ? `Подключено · ${d.sub}` : d.sub,
                    undefined,
                    () => { setPairedBt((p) => ({ ...p, [d.id]: !p[d.id] })); os.showToast(!conn ? `${d.name} подключено` : `${d.name} отключено`); },
                    undefined,
                    i === devs.length - 1
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (page === 'mobile_net') {
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Мобильная сеть', goBack)}
          <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ borderRadius: '24px', background: cardBg, padding: '18px' }}>
              <div style={{ fontSize: '16px', fontWeight: 600 }}>SIM 1 · Mega5G</div>
              <div style={{ fontSize: '13px', color: textSec, marginTop: '4px' }}>VoLTE · 5G Авто</div>
            </div>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {renderRow(null, 'Мобильные данные', undefined, undefined, undefined, <Switch checked={os.mobileData} onChange={() => os.toggleQS('mobileData')} />)}
              {renderRow(null, 'Персональная точка доступа', undefined, undefined, undefined, <Switch checked={os.hotspot} onChange={() => os.toggleQS('hotspot')} />, true)}
            </div>
          </div>
        </div>
      );
    }

    if (page === 'devices') {
      const cards = [
        { title: 'Планшет', desc: 'Управляйте телефоном с планшета и синхронизируйте контент', color: '#1a8cff' },
        { title: 'Компьютер', desc: 'Синхронизируйте контент с компьютером и управляйте удаленно', color: '#2cc75a' },
        { title: 'ТВ', desc: 'Транслируйте изображение с экрана на телевизор или проектор', color: '#f5b423' },
        { title: 'Android Auto', desc: 'Открывайте приложения на дисплее автомобиля', color: '#3b82f6' },
      ];
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Подключение к устройствам', goBack)}
          <div style={{ padding: '0 18px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {cards.map((c) => (
              <div key={c.title} onClick={() => os.showToast(`Поиск устройства: ${c.title}`)} className="oplus-pressable" style={{ borderRadius: '22px', background: cardBg, padding: '16px', cursor: 'pointer' }}>
                <div style={{ width: '28px', height: '22px', borderRadius: '5px', border: `2px solid ${c.color}`, marginBottom: '12px' }} />
                <div style={{ fontSize: '15.5px', fontWeight: 600, marginBottom: '5px' }}>{c.title}</div>
                <div style={{ fontSize: '12px', color: textSec, lineHeight: 1.35 }}>{c.desc}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (page === 'snap_key') {
      return <SnapKeyScreen onBack={goBack} />;
    }

    if (page === 'apps_list') {
      const appList = Object.values(APPS).filter((a) => !['facebook', 'instagram', 'amazon', 'spotify', 'browser'].includes(a.id));
      return (
        <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
          {renderHeader('Приложения', goBack)}
          <div className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '0 18px 46px' }}>
            <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
              {appList.map((a, idx) => renderRow(
                <div style={{ pointerEvents: 'none' }}><AppIcon appId={a.id} size={32} mini /></div>,
                a.label,
                'Установлено · ColorOS 17',
                undefined,
                () => os.openApp(a.id),
                undefined,
                idx === appList.length - 1
              ))}
            </div>
          </div>
        </div>
      );
    }

    // system_update
    return (
      <div style={{ width: '100%', height: '100%', background: bg, color: textPrimary, display: 'flex', flexDirection: 'column' }}>
        {renderHeader('Система и обновление', goBack)}
        <div style={{ padding: '0 18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ borderRadius: '24px', background: cardBg, overflow: 'hidden' }}>
            {renderRow(null, 'Обновление ПО', 'ColorOS 17.0 · Установлена актуальная версия', undefined, () => os.showToast('Установлена последняя версия ColorOS 17.0'))}
            {renderRow(null, 'Навигация в системе', 'Жесты (смахните и удерживайте для Недавних)', undefined, undefined, undefined, true)}
          </div>
        </div>
      </div>
    );
  };

  const stack = os.settingsStack;
  const canSwipeBack = stack.length > 1;
  const swipeRatio = canSwipeBack ? clamp(swipeBackX / 424, 0, 1) : 0;

  return (
    <div
      onPointerDown={(e) => {
        if (!canSwipeBack) return;
        const sr = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const relX = ((e.clientX - sr.left) / sr.width) * 424;
        if (relX <= 28) {
          edgeStartRef.current = { x: e.clientX, y: e.clientY, active: true };
          setSwipingBack(true);
        }
      }}
      onPointerMove={(e) => {
        if (!edgeStartRef.current.active) return;
        setSwipeBackX(Math.max(0, e.clientX - edgeStartRef.current.x));
      }}
      onPointerUp={() => {
        if (!edgeStartRef.current.active) return;
        edgeStartRef.current.active = false;
        setSwipingBack(false);
        if (swipeBackX > 90) os.popSettingsPage();
        setSwipeBackX(0);
      }}
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: bg }}
    >
      {stack.map((pg, idx) => {
        const isTop = idx === stack.length - 1;
        const isUnder = idx === stack.length - 2;
        if (!isTop && !isUnder) return null;

        const tx = isTop ? (swipingBack ? swipeBackX : 0) : -110 + swipeRatio * 110;
        const brightness = isTop ? 1 : 0.68 + swipeRatio * 0.32;

        return (
          <div
            key={`${pg}_${idx}`}
            style={{
              position: 'absolute', inset: 0,
              transform: `translate3d(${tx}px, 0, 0)`,
              filter: `brightness(${brightness})`,
              boxShadow: isTop && idx > 0 ? '-14px 0 36px rgba(0,0,0,0.45)' : 'none',
              transition: swipingBack ? 'none' : 'transform 340ms var(--coui-slide-enter), filter 320ms ease',
              animation: isTop && idx > 0 ? 'activityPushIn 340ms var(--coui-slide-enter) both' : undefined,
              zIndex: idx + 1,
              willChange: 'transform, filter',
            }}
          >
            {renderPage(pg)}
          </div>
        );
      })}
      {androidEasterOpen && <Android17EasterEgg onClose={() => setAndroidEasterOpen(false)} />}

      <style>{`
        @keyframes activityPushIn {
          from { transform: translate3d(100%, 0, 0); }
          to { transform: translate3d(0, 0, 0); }
        }
      `}</style>
    </div>
  );
};
