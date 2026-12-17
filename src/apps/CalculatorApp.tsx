import React, { useState } from 'react';
import { useOS } from '../context/OSContext';

function factorial(n: number): number {
  if (n < 0 || !Number.isFinite(n)) return NaN;
  if (n > 170) return Infinity;
  if (Math.floor(n) !== n) return NaN;
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

function formatRuNumber(val: number): string {
  if (!Number.isFinite(val)) return 'Ошибка';
  if (Math.abs(val) >= 1e10 || (val !== 0 && Math.abs(val) < 1e-7)) {
    return val.toExponential(8).replace('.', ',').replace('e+', 'E').replace('e', 'E');
  }
  const rounded = parseFloat(val.toPrecision(12));
  return String(rounded).replace('.', ',');
}

function evaluateExpr(raw: string, isDeg: boolean): string {
  const input = raw.replaceAll(',', '.').replaceAll('−', '-');
  let pos = 0;
  const scale = isDeg ? Math.PI / 180 : 1;
  const functions = new Map<string, (x: number) => number>([
    ['sin', x => Math.sin(x * scale)],
    ['cos', x => Math.cos(x * scale)],
    ['tan', x => Math.tan(x * scale)],
    ['asin', x => Math.asin(x) / scale],
    ['acos', x => Math.acos(x) / scale],
    ['atan', x => Math.atan(x) / scale],
    ['ln', Math.log], ['log', Math.log10],
  ]);

  function take(token: string) {
    if (!input.startsWith(token, pos)) return false;
    pos += token.length;
    return true;
  }

  function atom(): number {
    if (take('π')) return Math.PI;
    if (take('e')) return Math.E;
    if (take('√')) return Math.sqrt(atom());
    const number = /^(?:\d+\.?\d*|\.\d+)(?:E[+-]?\d+)?/i.exec(input.slice(pos));
    if (number) {
      pos += number[0].length;
      return Number(number[0]);
    }
    const name = /^[a-z]+/.exec(input.slice(pos))?.[0] ?? '';
    const fn = functions.get(name);
    if (name && !fn) throw new SyntaxError();
    pos += name.length;
    if (!take('(')) throw new SyntaxError();
    const arg = sum();
    if (!take(')')) throw new SyntaxError();
    return fn ? fn(arg) : arg;
  }

  function power(): number {
    if (take('-')) return -power();
    if (take('+')) return power();
    let value = atom();
    while (true) {
      if (take('!')) value = factorial(value);
      else if (take('%')) value /= 100;
      else break;
    }
    return take('^') ? value ** power() : value;
  }

  function product(): number {
    let value = power();
    while (true) {
      if (take('×')) value *= power();
      else if (take('÷')) value /= power();
      else return value;
    }
  }

  function sum(): number {
    let value = product();
    while (true) {
      if (take('+')) value += product();
      else if (take('-')) value -= product();
      else return value;
    }
  }

  try {
    const value = sum();
    return pos === input.length ? formatRuNumber(value) : '';
  } catch {
    // Incomplete expressions are normal while typing.
    return '';
  }
}

// Exact ColorOS 17.0 Calculator matching 11_calculator.png & 11_calculator_std.png (Flexible Floating Window)!
export const CalculatorApp: React.FC<{ isFloating?: boolean }> = ({ isFloating = false }) => {
  const { showToast, setFloatingAppId, closeApp, openApp } = useOS();
  const [scientific, setScientific] = useState(true);
  const [isDeg, setIsDeg] = useState(true);
  const [expr, setExpr] = useState('');
  const [inverse, setInverse] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);

  const livePreview = evaluateExpr(expr, isDeg);

  const append = (tok: string) => {
    if (justEvaluated && (/^[0-9,(√πe]/.test(tok) || tok.endsWith('('))) {
      setExpr(tok);
      setJustEvaluated(false);
      return;
    }
    setJustEvaluated(false);
    setExpr((prev) => (prev === '0' && /^[0-9]$/.test(tok) ? tok : prev + tok));
  };

  const handleAction = (key: string) => {
    switch (key) {
      case 'AC':
        setExpr('');
        setJustEvaluated(false);
        break;
      case 'BS':
        setExpr((prev) => prev.slice(0, -1));
        setJustEvaluated(false);
        break;
      case '=':
        if (livePreview && livePreview !== 'Ошибка') {
          setExpr(livePreview);
          setJustEvaluated(true);
        }
        break;
      case 'deg':
        setIsDeg(true);
        break;
      case 'rad':
        setIsDeg(false);
        break;
      case 'asin':
      case 'acos':
      case 'atan':
      case 'sin':
      case 'cos':
      case 'tan':
      case 'log':
      case 'ln':
        append(`${key}(`);
        break;
      case 'inv':
        setInverse(prev => !prev);
        break;
      default:
        append(key);
    }
  };

  // Exact 5x7 Scientific Grid matching 11_calculator.png row-for-row!
  const sciKeys = [
    inverse ? ['asin', 'acos', 'atan', 'rad', 'deg'] : ['sin', 'cos', 'tan', 'rad', 'deg'],
    ['log', 'ln', '(', ')', 'inv'],
    ['!', 'AC', '%', 'BS', '÷'],
    ['^', '7', '8', '9', '×'],
    ['√', '4', '5', '6', '−'],
    ['π', '1', '2', '3', '+'],
    ['e', '00', '0', ',', '='],
  ];

  const stdKeys = [
    ['AC', '%', 'BS', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '−'],
    ['1', '2', '3', '+'],
    ['00', '0', ',', '='],
  ];

  const renderKeyContent = (k: string) => {
    if (k === 'BS') {
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9.5 6.5H19C20.1 6.5 21 7.4 21 8.5V15.5C21 16.6 20.1 17.5 19 17.5H9.5L4 12L9.5 6.5Z" />
          <path d="M12.5 10L16.5 14M16.5 10L12.5 14" />
        </svg>
      );
    }
    return k;
  };

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#141416',
        color: '#f5f5f7',
        display: 'flex',
        flexDirection: 'column',
        paddingTop: isFloating ? '10px' : '54px',
        paddingBottom: isFloating ? '14px' : '26px',
        paddingLeft: isFloating ? '12px' : '16px',
        paddingRight: isFloating ? '12px' : '16px',
      }}
    >
      {/* Top Floating Circular Rim-Lit Glass Toolbar (exact match to 11_calculator.png & 11_calculator_std.png!) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: isFloating ? 'flex-end' : 'space-between', marginBottom: isFloating ? '6px' : '12px' }}>
        {!isFloating && (
          <button
            type="button"
            aria-label="Плавающее окно"
            title="Перевести в плавающее окно ColorOS"
            onClick={() => {
              closeApp(false);
              setFloatingAppId('calculator');
            }}
            className="calc-glass-btn"
            style={{ width: '48px', height: '48px' }}
          >
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 14h6v6M20 10h-6V4M10 14L3 21M14 10l7-7" />
            </svg>
          </button>
        )}

        <div style={{ display: 'flex', gap: isFloating ? '8px' : '10px' }}>
          <button
            type="button"
            aria-label="Переключить инженерный режим"
            className="calc-glass-btn"
            onClick={() => setScientific((s) => !s)}
            style={{ width: isFloating ? '38px' : '48px', height: isFloating ? '38px' : '48px' }}
          >
            <svg width={isFloating ? 17 : 21} height={isFloating ? 17 : 21} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.9" strokeLinecap="round">
              <path d="M5 7h5M7.5 4.5v5M14 7h5M5.5 14.5l4 4M9.5 14.5l-4 4M14 15.2h5M14 18.2h5" />
            </svg>
          </button>
          <button
            type="button"
            className="calc-glass-btn"
            onClick={() => {
              if (isFloating) {
                setFloatingAppId(null);
                openApp('calculator');
              } else {
                showToast('Конвертер величин');
              }
            }}
            style={{ width: isFloating ? '38px' : '48px', height: isFloating ? '38px' : '48px' }}
          >
            <svg width={isFloating ? 16 : 20} height={isFloating ? 16 : 20} viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="1.9">
              <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
              <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
              <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
              <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" />
            </svg>
          </button>
          <button
            type="button"
            className="calc-glass-btn"
            onClick={() => (isFloating ? setFloatingAppId(null) : showToast('История вычислений'))}
            style={{ width: isFloating ? '38px' : '48px', height: isFloating ? '38px' : '48px' }}
          >
            <svg width={isFloating ? 16 : 20} height={isFloating ? 16 : 20} viewBox="0 0 24 24" fill="#ffffff">
              <circle cx="12" cy="6" r="1.7" />
              <circle cx="12" cy="12" r="1.7" />
              <circle cx="12" cy="18" r="1.7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Display Area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          alignItems: 'flex-end',
          padding: '0 8px 22px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            fontSize: expr.length > 10 ? '42px' : '58px',
            fontWeight: 500,
            color: '#ffffff',
            lineHeight: 1.12,
            letterSpacing: '-1px',
            textAlign: 'right',
            width: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            transition: 'font-size 160ms ease',
          }}
        >
          {expr || '0'}
        </div>
        <div
          style={{
            fontSize: '28px',
            fontWeight: 400,
            color: 'rgba(255, 255, 255, 0.54)',
            minHeight: '38px',
            marginTop: '6px',
            textAlign: 'right',
            width: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {!justEvaluated ? livePreview : ''}
        </div>
      </div>

      {/* Keypad */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: scientific ? 'repeat(5, 1fr)' : 'repeat(4, 1fr)',
          gap: scientific ? '11px' : '14px',
          padding: '0 2px',
        }}
      >
        {(scientific ? sciKeys : stdKeys).flat().map((k) => {
          const isEq = k === '=';
          const isSciDim = ['asin', 'acos', 'atan', 'sin', 'cos', 'tan', 'rad', 'deg', 'log', 'ln', '(', ')', 'inv', '!', '^', '√', 'π', 'e'].includes(k);
          const isActiveAngle = (k === 'inv' && inverse) || (k === 'deg' && isDeg) || (k === 'rad' && !isDeg);
          const isOp = ['÷', '×', '−', '+', '%', 'AC', 'BS'].includes(k);

          return (
            <button
              key={k}
              type="button"
              onClick={() => handleAction(k)}
              className={`calc-glass-btn ${isEq ? 'equals' : ''}`}
              style={{
                width: '100%',
                aspectRatio: '1',
                fontSize: isEq
                  ? '32px'
                  : isOp
                  ? scientific
                    ? '21px'
                    : '28px'
                  : isSciDim
                  ? '17.5px'
                  : scientific
                  ? '25px'
                  : '32px',
                fontWeight: isOp || isEq ? 600 : 400,
                color: isEq
                  ? '#ffffff'
                  : isActiveAngle
                  ? '#f29230'
                  : isSciDim
                  ? 'rgba(255, 255, 255, 0.56)'
                  : '#f6f6f8',
              }}
            >
              {renderKeyContent(k)}
            </button>
          );
        })}
      </div>
    </div>
  );
};
