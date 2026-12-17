import React, { useRef, useState } from 'react';
import { useOS } from '../context/OSContext';
import { CalculatorApp } from '../apps/CalculatorApp';
import { clamp } from '../engine/spring';

// Real ColorOS 17.0 Flexible Floating Window (Exact 1:1 from 11_calculator_std.png!)
export const FloatingWindow: React.FC = () => {
  const os = useOS();
  const [pos, setPos] = useState({ x: 38, y: 108 });
  const dragRef = useRef({ active: false, sx: 0, sy: 0, ox: 0, oy: 0 });

  if (!os.floatingAppId) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${pos.x}px`,
        top: `${pos.y}px`,
        width: '348px',
        height: '608px',
        borderRadius: '30px',
        background: '#141416',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: '0 22px 60px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(0,0,0,0.4)',
        overflow: 'hidden',
        zIndex: 680,
        display: 'flex',
        flexDirection: 'column',
        animation: 'floatWinIn 300ms var(--coui-spring-soft) both',
      }}
    >
      {/* Draggable ColorOS 17 Flexible Window Top Handle with ... pill (exact match to 11_calculator_std.png!) */}
      <div
        onPointerDown={(e) => {
          dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y };
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const screenEl = (e.currentTarget as HTMLElement).closest('.phone-bezel-inner');
          const sc = screenEl ? screenEl.getBoundingClientRect().width / 424 : 1;
          const nx = clamp(dragRef.current.ox + (e.clientX - dragRef.current.sx) / sc, 8, 424 - 356);
          const ny = clamp(dragRef.current.oy + (e.clientY - dragRef.current.sy) / sc, 52, 924 - 620);
          setPos({ x: nx, y: ny });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onDoubleClick={() => {
          os.setFloatingAppId(null);
          os.openApp('calculator');
        }}
        style={{
          height: '32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'grab',
          touchAction: 'none',
          flexShrink: 0,
          background: '#141416',
        }}
        title="Перетащите окно или нажмите дважды для развёртывания"
      >
        <div style={{ display: 'flex', gap: '4.5px' }}>
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255,255,255,0.78)' }} />
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255,255,255,0.78)' }} />
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: 'rgba(255,255,255,0.78)' }} />
        </div>
      </div>

      {/* Floating Calculator Content */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <CalculatorApp isFloating />
      </div>

      {/* Bottom Floating Window Gesture Bar (click to close floating window!) */}
      <div
        onClick={() => os.setFloatingAppId(null)}
        style={{
          height: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#141416',
          cursor: 'pointer',
          flexShrink: 0,
        }}
        title="Закрыть плавающее окно"
      >
        <div style={{ width: '108px', height: '3.5px', borderRadius: '2px', background: 'rgba(255,255,255,0.45)' }} />
      </div>

      <style>{`
        @keyframes floatWinIn {
          from { opacity: 0.4; transform: scale(1.12); }
          to { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};
