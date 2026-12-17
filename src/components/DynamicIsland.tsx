import { useEffect, useState } from 'react';
import { useOS } from '../context/OSContext';
import { MUSIC_TRACKS } from '../data/osData';
import './DynamicIsland.css';

function duration(seconds: number) {
  const parts = [Math.floor(seconds / 60) % 60, seconds % 60];
  if (seconds >= 3600) parts.unshift(Math.floor(seconds / 3600));
  return parts.map(n => String(n).padStart(2, '0')).join(':');
}

function Glass({ running }: { running: boolean }) {
  return <svg className="di-glass" viewBox="0 0 28 36" style={{ animationPlayState: running ? 'running' : 'paused' }}>
    <path d="M2 2H26Q27 8 21 13L16 18L23 25Q27 29 26 34H2Q1 29 5 25L12 18L5 11Q1 7 2 2Z" fill="#192434" stroke="#719ac9"/>
    <path d="M4 5H24Q24 9 14 18Q4 10 4 5M14 18V32M6 32L14 28L22 32" stroke="white" fill="white" style={{filter:'blur(1.2px)'}}/>
  </svg>;
}

function Torch({ on }: { on: boolean }) {
  return <span className={'di-torch' + (on ? ' lit' : '')}>
    <svg viewBox="0 0 16 28" width="16" height="28">
      <path fill="#ccc" d="M1 1H15V5L12 10V26Q12 27 10 27H6Q4 27 4 26V10L1 5Z"/>
      <path stroke="#333" d="M1 4H15"/>
      <rect x="6" y="11" width="4" height="8" rx="2" fill="#222"/>
      <circle cx="8" cy="14" r="1.3" fill="white"/>
    </svg>
  </span>;
}

function Play({ playing }: { playing: boolean }) {
  return <svg width="22" height="22" viewBox="0 0 22 22" fill="white">
    <path d={playing ? 'M5 3H9V19H5ZM13 3H17V19H13Z' : 'M5 2L20 11L5 20Z'}/>
  </svg>;
}

export function DynamicIsland() {
  const os = useOS();
  const [open, setOpen] = useState(false);
  const [torchOff, setTorchOff] = useState(false);
  const [musicPaused, setMusicPaused] = useState(false);
  const timer = os.timerRemainingSec !== null && os.activeAppId !== 'clock';
  const torch = os.flashlight || torchOff;
  const music = (os.mediaPlaying || musicPaused) && os.activeAppId !== 'music';
  const active = timer || torch || music;
  const track = MUSIC_TRACKS[os.mediaTrackIndex];
  const time = duration(os.timerRemainingSec ?? 0);

  useEffect(() => {
    if (!active) setOpen(false);
    if (!open) {
      setTorchOff(false);
      setMusicPaused(false);
      return;
    }
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        close();
      }
    };
    window.addEventListener('keydown', onKey, true);
    const id = window.setTimeout(close, torchOff ? 1500 : 6500);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open, active, torchOff, musicPaused, os.timerRunning, os.mediaTrackIndex]);

  const launch = (app: string) => {
    setOpen(false);
    os.openApp(app);
  };

  return <div data-no-drag-scroll className={'di' + (open && active ? ' expanded' : '') + (active ? ' active' : '')}>
    {open && active && <button className="di-dismiss" aria-label="Свернуть остров" onClick={() => setOpen(false)}/>}
    <button className="di-pill" disabled={!active || open} aria-label="Развернуть остров"
      style={{width: open || !active ? 'var(--camera-diameter)' : timer ? (time.length > 5 ? 146 : 117) : torch ? 99 : 104}}
      onClick={() => setOpen(true)}>
      {timer ? <><Glass running={os.timerRunning}/><span>{time}</span></> :
       torch ? <><Torch on={os.flashlight}/><span>{os.flashlight ? 'Вкл.' : 'Выкл.'}</span></> :
       music ? <><img src={track.cover} alt=""/><span className="di-bars">{[0,1,2,3,4].map(i => <i key={i} style={{animationDelay: -i * .23 + 's'}}/>)}</span></> : null}
    </button>
    <div className="di-cards" inert={!open || !active}>
      {timer && <div className="di-card">
        <button className="di-info" onClick={() => launch('clock')}>
          <Glass running={os.timerRunning}/><span>{time}<small>{os.timerRunning ? 'Таймер' : 'На паузе'}</small></span>
        </button>
        <button aria-label={os.timerRunning ? 'Приостановить таймер' : 'Продолжить таймер'} onClick={() => os.toggleTimer(0)}><Play playing={os.timerRunning}/></button>
        <button aria-label="Отменить таймер" className="secondary" onClick={os.resetTimer}>×</button>
      </div>}
      {torch && <button className="di-card torch-card" aria-pressed={os.flashlight}
        aria-label={os.flashlight ? 'Выключить фонарик' : 'Включить фонарик'}
        onClick={() => { setTorchOff(os.flashlight); os.toggleQS('flashlight'); }}>
        <Torch on={os.flashlight}/>
        <span className="di-label">
          <span className="di-state"><span>Вкл.</span><span>Выкл.</span></span>
          <small>Фонарик</small>
        </span>
        <span className="di-power">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.6" strokeLinecap="round"><path d="M12 2V11M7 5A9 9 0 1 0 17 5"/></svg>
        </span>
      </button>}
      {music && <div className="di-card">
        <button className="di-info" onClick={() => launch('music')}><img src={track.cover} alt=""/><span>{track.title}<small>{track.artist}</small></span></button>
        <button aria-label="Пуск или пауза" onClick={() => { setMusicPaused(os.mediaPlaying); os.toggleMediaPlay(); }}><Play playing={os.mediaPlaying}/></button>
        <button aria-label="Следующий трек" className="secondary" onClick={() => { setMusicPaused(false); os.stepMediaTrack(1); }}>
          <svg width="22" height="22" viewBox="0 0 22 22" fill="white"><path d="M3 4L15 11L3 18ZM16 4H19V18H16Z"/></svg>
        </button>
      </div>}
    </div>
  </div>;
}
