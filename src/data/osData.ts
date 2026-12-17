// Authentic ColorOS 17.0 (CPH2795 / OnePlus Nord 6) extracted data, wallpapers, icon packs & layout grids

export interface WallpaperDef {
  id: string;
  name: string;
  category: 'Flux-темы' | 'Классические' | 'ColorOS' | 'Системные';
  src: string;
  depthFgSrc?: string;
  clockTint: string;
  homeClockTint: string;
  redOneColor: string;
  accentHue: string;
  isLive?: boolean;
}

export const WALLPAPERS: WallpaperDef[] = [
  // Flux-темы (all 5 with studio-grade pixel-exact foreground depth cutouts!)
  {
    id: 'mountain',
    name: 'Горный рассвет',
    category: 'Flux-темы',
    src: 'assets/wallpapers/mountain.webp',
    depthFgSrc: 'assets/wallpapers/mountain_depth_fg.webp',
    clockTint: 'rgba(138, 148, 224, 0.62)',
    homeClockTint: 'rgba(138, 148, 224, 0.72)',
    redOneColor: '#c92b37',
    accentHue: '#5c6bc0',
  },
  {
    id: 'flux_light',
    name: 'Вместе со светом',
    category: 'Flux-темы',
    src: 'assets/wallpapers/flux_light.webp',
    depthFgSrc: 'assets/wallpapers/flux_light_fg.webp',
    clockTint: 'rgba(255, 255, 255, 0.88)',
    homeClockTint: 'rgba(255, 255, 255, 0.92)',
    redOneColor: '#e53540',
    accentHue: '#2b82e6',
  },
  {
    id: 'flux_present1',
    name: 'Момент · Полёт',
    category: 'Flux-темы',
    src: 'assets/wallpapers/flux_present1.webp',
    depthFgSrc: 'assets/wallpapers/flux_present1_fg.webp',
    clockTint: 'rgba(255, 255, 255, 0.90)',
    homeClockTint: 'rgba(255, 255, 255, 0.94)',
    redOneColor: '#e53540',
    accentHue: '#1976d2',
  },
  {
    id: 'flux_present2',
    name: 'Момент · Горизонт',
    category: 'Flux-темы',
    src: 'assets/wallpapers/flux_present2.webp',
    depthFgSrc: 'assets/wallpapers/flux_present2_fg.webp',
    clockTint: 'rgba(255, 240, 222, 0.86)',
    homeClockTint: 'rgba(255, 244, 228, 0.90)',
    redOneColor: '#e53540',
    accentHue: '#d97b4a',
  },
  {
    id: 'flux_present3',
    name: 'Момент · Кот',
    category: 'Flux-темы',
    src: 'assets/wallpapers/flux_present3.webp',
    depthFgSrc: 'assets/wallpapers/flux_present3_fg.webp',
    clockTint: 'rgba(255, 255, 255, 0.92)',
    homeClockTint: 'rgba(255, 255, 255, 0.94)',
    redOneColor: '#e53540',
    accentHue: '#569c36',
  },

  // Классические ColorOS 17 crystal wallpapers (exact 3 from 05_wallpaper_picker.png!)
  {
    id: 'default_pebbles',
    name: 'Кристалл · Лаванда',
    category: 'Классические',
    src: 'assets/wallpapers/default_pebbles.webp',
    clockTint: 'rgba(224, 228, 255, 0.80)',
    homeClockTint: 'rgba(232, 236, 255, 0.86)',
    redOneColor: '#e03442',
    accentHue: '#7e73d6',
    isLive: true,
  },
  {
    id: 'default_green',
    name: 'Кристалл · Олива',
    category: 'Классические',
    src: 'assets/wallpapers/default_green.webp',
    clockTint: 'rgba(230, 245, 210, 0.82)',
    homeClockTint: 'rgba(236, 248, 218, 0.86)',
    redOneColor: '#e03442',
    accentHue: '#7ea64b',
    isLive: true,
  },
  {
    id: 'default_bubble',
    name: 'Кристалл · Бирюза',
    category: 'Классические',
    src: 'assets/wallpapers/default_bubble.webp',
    clockTint: 'rgba(210, 242, 248, 0.82)',
    homeClockTint: 'rgba(220, 246, 252, 0.86)',
    redOneColor: '#e03442',
    accentHue: '#4da3b8',
    isLive: true,
  },

  // ColorOS 3 (exact 3 from 05_wallpaper_picker.png!)
  {
    id: 'coloros_purple',
    name: 'Свет и тень · Фиолетовый',
    category: 'ColorOS',
    src: 'assets/wallpapers/coloros_purple.webp',
    clockTint: 'rgba(226, 214, 255, 0.78)',
    homeClockTint: 'rgba(232, 222, 255, 0.84)',
    redOneColor: '#eb3b48',
    accentHue: '#845ef7',
  },
  {
    id: 'coloros_green',
    name: 'Свет и тень · Изумруд',
    category: 'ColorOS',
    src: 'assets/wallpapers/coloros_green.webp',
    clockTint: 'rgba(202, 248, 230, 0.78)',
    homeClockTint: 'rgba(212, 250, 236, 0.84)',
    redOneColor: '#e53844',
    accentHue: '#20c997',
  },
  {
    id: 'coloros_pink',
    name: 'Свет и тень · Закат',
    category: 'ColorOS',
    src: 'assets/wallpapers/coloros_pink.webp',
    clockTint: 'rgba(255, 218, 234, 0.80)',
    homeClockTint: 'rgba(255, 224, 238, 0.86)',
    redOneColor: '#e53844',
    accentHue: '#f06595',
  },

  // Системные
  {
    id: 'glass_ring_dark',
    name: 'Стеклянное кольцо',
    category: 'Системные',
    src: 'assets/wallpapers/glass_ring_dark.webp',
    clockTint: 'rgba(176, 228, 255, 0.80)',
    homeClockTint: 'rgba(186, 232, 255, 0.86)',
    redOneColor: '#e53844',
    accentHue: '#339af0',
  },
  {
    id: 'amber_discs',
    name: 'Тёплая оптика',
    category: 'Системные',
    src: 'assets/wallpapers/amber_discs.webp',
    clockTint: 'rgba(255, 226, 194, 0.80)',
    homeClockTint: 'rgba(255, 232, 204, 0.86)',
    redOneColor: '#e53844',
    accentHue: '#f59f00',
  },
];

// Official ColorOS 17 Icon Gradient Split-Tone Palettes (exact 6 circles from 03_icon_editor_top.png!)
export interface IconGradientPalette {
  id: string;
  name: string;
  fg: string;      // Glyph color (top-left half of circle)
  bg: string;      // Tile background (bottom-right half of circle)
  darkBg: string;  // Dark display tile bg
  darkFg: string;  // Dark display glyph fg
}

export const ICON_GRADIENT_PALETTES: IconGradientPalette[] = [
  { id: 'wallpaper', name: 'Под обои', fg: '#5b5e8f', bg: '#e6e4f7', darkBg: '#25263a', darkFg: '#b7b9ec' },
  { id: 'violet', name: 'Ультрафиолет', fg: '#5a38ff', bg: '#ede0ff', darkBg: '#251a46', darkFg: '#b89eff' },
  { id: 'graphite', name: 'Графит', fg: '#5b5d66', bg: '#e6e7ec', darkBg: '#26272c', darkFg: '#c5c7d0' },
  { id: 'emerald_rose', name: 'Изумруд', fg: '#0c7a57', bg: '#ffe0ef', darkBg: '#18332b', darkFg: '#7ae8be' },
  { id: 'obsidian', name: 'Монохром', fg: '#14151a', bg: '#dcdde2', darkBg: '#1a1b20', darkFg: '#e8e9ee' },
  { id: 'ocean', name: 'Океан', fg: '#006f9c', bg: '#d4f0ff', darkBg: '#122f3f', darkFg: '#7dd4ff' },
];

export type IconPackStyle = 'classic' | 'gradient' | 'glow' | 'shadow' | 'material' | 'pebble';

export interface AppMeta {
  id: string;
  label: string;
  accentColor: string;
  splashBg: string;
  specialType?: 'live-clock' | 'live-calendar';
}

// 100% Flagship Native ColorOS 17 Apps — every single one has real extracted 7-style UXIcons & a complete functional screen!
export const APPS: Record<string, AppMeta> = {
  // Dock (4)
  phone: { id: 'phone', label: 'Телефон', accentColor: '#2cc75a', splashBg: '#0b0c10' },
  messages: { id: 'messages', label: 'Сообщения', accentColor: '#24b457', splashBg: '#0a0b0e' },
  chrome: { id: 'chrome', label: 'Chrome', accentColor: '#4285f4', splashBg: '#111216' },
  camera: { id: 'camera', label: 'Камера', accentColor: '#f5a623', splashBg: '#000000' },

  // Page 0 (8 flagship apps below Flux Clock Widget)
  settings: { id: 'settings', label: 'Настройки', accentColor: '#1a8cff', splashBg: '#000000' },
  gallery: { id: 'gallery', label: 'Фотоснимки', accentColor: '#3b9eff', splashBg: '#000000' },
  notes: { id: 'notes', label: 'Заметки', accentColor: '#f5a623', splashBg: '#08080a' },
  weather: { id: 'weather', label: 'Погода', accentColor: '#3b9eff', splashBg: '#162745' },
  files: { id: 'files', label: 'Мои файлы', accentColor: '#1a8cff', splashBg: '#000000' },
  themes: { id: 'themes', label: 'Темы', accentColor: '#7c6eff', splashBg: '#000000' },
  clock: { id: 'clock', label: 'Часы', accentColor: '#1a8cff', splashBg: '#000000', specialType: 'live-clock' },
  calculator: { id: 'calculator', label: 'Калькулятор', accentColor: '#f29230', splashBg: '#141416' },

  // Page 1 (2x2 Tools Folder + Productivity & Entertainment Apps)
  music: { id: 'music', label: 'Музыка', accentColor: '#ff3b5c', splashBg: '#100c14' },
  games: { id: 'games', label: 'Мастер игр', accentColor: '#39d353', splashBg: '#090c12' },
  calendar: { id: 'calendar', label: 'Календарь', accentColor: '#1a8cff', splashBg: '#000000', specialType: 'live-calendar' },
  phonemanager: { id: 'phonemanager', label: 'Диспетчер', accentColor: '#28c76f', splashBg: '#080b10' },
  compass: { id: 'compass', label: 'Компас', accentColor: '#f25c30', splashBg: '#000000' },
  recorder: { id: 'recorder', label: 'Диктофон', accentColor: '#ff3b4e', splashBg: '#000000' },
  translate: { id: 'translate', label: 'Переводчик', accentColor: '#1a8cff', splashBg: '#000000' },
  zenspace: { id: 'zenspace', label: 'Zen Space', accentColor: '#27ae60', splashBg: '#071514' },
  scanner: { id: 'scanner', label: 'AI Сканер', accentColor: '#4c8dff', splashBg: '#000000' },
  irremote: { id: 'irremote', label: 'ИК-пульт', accentColor: '#5c6bc0', splashBg: '#0b0c12' },
  browser: { id: 'browser', label: 'Браузер', accentColor: '#1a8cff', splashBg: '#0c0d12' },

  // Preview icons used in Icon Editor preview grid too
  facebook: { id: 'facebook', label: 'Facebook', accentColor: '#1877f2', splashBg: '#0c0d12' },
  instagram: { id: 'instagram', label: 'Instagram', accentColor: '#e1306c', splashBg: '#0c0d12' },
  amazon: { id: 'amazon', label: 'Amazon', accentColor: '#ff9900', splashBg: '#0c0d12' },
  spotify: { id: 'spotify', label: 'Spotify', accentColor: '#1db954', splashBg: '#0a0f0c' },
};

export interface FolderDef {
  id: string;
  title: string;
  apps: string[];
}

export const FOLDERS: Record<string, FolderDef> = {
  tools: {
    id: 'tools',
    title: 'Инструменты',
    apps: ['compass', 'recorder', 'translate', 'scanner', 'zenspace', 'irremote', 'calculator', 'files', 'notes'],
  },
};

export interface GridPlacement {
  col: number; // 1..4
  row: number; // 1..7
  colSpan?: number;
  rowSpan?: number;
  kind: 'app' | 'folder-1x1' | 'folder-2x2' | 'clock-widget';
  refId: string;
}

// Clean Flagship ColorOS 17 Home Page 0
export const HOME_PAGE_0: GridPlacement[] = [
  { col: 1, row: 1, colSpan: 4, rowSpan: 2, kind: 'clock-widget', refId: 'flux-clock' },
  // Row 5
  { col: 1, row: 5, kind: 'app', refId: 'settings' },
  { col: 2, row: 5, kind: 'app', refId: 'gallery' },
  { col: 3, row: 5, kind: 'app', refId: 'notes' },
  { col: 4, row: 5, kind: 'app', refId: 'weather' },
  // Row 6
  { col: 1, row: 6, kind: 'app', refId: 'files' },
  { col: 2, row: 6, kind: 'app', refId: 'themes' },
  { col: 3, row: 6, kind: 'app', refId: 'clock' },
  { col: 4, row: 6, kind: 'app', refId: 'calculator' },
];

// Clean Flagship ColorOS 17 Home Page 1
export const HOME_PAGE_1: GridPlacement[] = [
  // Row 1-2: 2x2 Large Expandable Folder + 4 apps on right
  { col: 1, row: 1, colSpan: 2, rowSpan: 2, kind: 'folder-2x2', refId: 'tools' },
  { col: 3, row: 1, kind: 'app', refId: 'music' },
  { col: 4, row: 1, kind: 'app', refId: 'games' },
  { col: 3, row: 2, kind: 'app', refId: 'calendar' },
  { col: 4, row: 2, kind: 'app', refId: 'phonemanager' },
  // Row 3
  { col: 1, row: 3, kind: 'app', refId: 'compass' },
  { col: 2, row: 3, kind: 'app', refId: 'recorder' },
  { col: 3, row: 3, kind: 'app', refId: 'translate' },
  { col: 4, row: 3, kind: 'app', refId: 'zenspace' },
];

export const DOCK_APPS: string[] = ['phone', 'messages', 'chrome', 'camera'];

// Helper to resolve official extracted ColorOS 17 icon URL for any style & tone
export function getIconAssetPath(
  appId: string,
  style: IconPackStyle,
  tone: 'light' | 'dark' | 'system',
  systemDarkMode: boolean
): string {
  const effectiveDark = tone === 'dark' || (tone === 'system' && systemDarkMode);
  if (style === 'classic') {
    return `assets/icons/${effectiveDark ? 'dark' : 'classic'}/${appId}.webp`;
  }
  if (style === 'gradient') {
    return `assets/icons/mono/${appId}.webp`;
  }
  return `assets/icons/${style}/${appId}.webp`;
}

// Clean ColorOS 17 system & grouped notifications (authentic layout from 05_notifications.png, zero personal data!)
export interface NotificationGroupLine {
  sender: string;
  text: string;
  showAvatar?: boolean;
}

export interface SystemNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  time: string;
  iconType: 'messages' | 'mail' | 'weather' | 'security' | 'battery' | 'settings';
  groupCount?: number;
  groupLines?: NotificationGroupLine[];
  actions?: string[];
  rightBadge?: 'google' | 'weather_temp';
  targetApp?: string;
}

// Clean by default — starts empty matching real ColorOS 17 "НЕТ УВЕДОМЛЕНИЙ." state!
export const INITIAL_NOTIFICATIONS: SystemNotification[] = [];

export interface QSTileDef {
  id: string;
  label: string;
  activeColor: string;
  expandable?: boolean;
  page: 0 | 1;
}

// EXACT 16 Page-1 tiles from live_adb_cc.png (4x4 icon-only circles) + 5 Page-2 tiles from 07_control_center_p2.png!
export const QS_TILES: QSTileDef[] = [
  { id: 'flashlight', label: 'Фонарик', activeColor: '#0066ff', expandable: true, page: 0 },
  { id: 'location', label: 'Местоположение', activeColor: '#0066ff', page: 0 },
  { id: 'airplane', label: 'Авиарежим', activeColor: '#0066ff', page: 0 },
  { id: 'controls', label: 'Управление устройствами', activeColor: '#0066ff', page: 0 },
  { id: 'wallet', label: 'GPay', activeColor: '#0066ff', page: 0 },
  { id: 'autoRotate', label: 'Автоповорот', activeColor: '#d93025', page: 0 },
  { id: 'dnd', label: 'Не беспокоить', activeColor: '#5c6bc0', expandable: true, page: 0 },
  { id: 'oshare', label: 'OnePlus Share', activeColor: '#0066ff', expandable: true, page: 0 },
  { id: 'quickShare', label: 'Быстрая отправка', activeColor: '#0066ff', page: 0 },
  { id: 'powerSave', label: 'Энергосбережение', activeColor: '#f5a623', page: 0 },
  { id: 'darkMode', label: 'Режим затемнения', activeColor: '#232530', page: 0 },
  { id: 'screenshot', label: 'Снимок экрана', activeColor: '#0066ff', expandable: true, page: 0 },
  { id: 'screenRecord', label: 'Запись экрана', activeColor: '#d93025', expandable: true, page: 0 },
  { id: 'hotspot', label: 'Персональная точка доступа', activeColor: '#0066ff', expandable: true, page: 0 },
  { id: 'calculator', label: 'Калькулятор', activeColor: '#0066ff', page: 0 },
  { id: 'nfc', label: 'Модуль NFC', activeColor: '#0066ff', page: 0 },

  { id: 'cast', label: 'Трансляция экрана', activeColor: '#0066ff', page: 1 },
  { id: 'lockScreen', label: 'Блокировка экрана', activeColor: '#0066ff', page: 1 },
  { id: 'windowsLink', label: 'Связь с Windows', activeColor: '#0066ff', page: 1 },
  { id: 'qrScanner', label: 'QR-код', activeColor: '#0066ff', page: 1 },
  { id: 'eyeComfort', label: 'Защита глаз', activeColor: '#f5a623', page: 1 },
];

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSec: number;
  cover: string;
  accent: string;
}

export const MUSIC_TRACKS: MusicTrack[] = [
  {
    id: 'alpine',
    title: 'Alpine Twilight',
    artist: 'ColorOS Soundscape',
    album: 'Flux Horizons',
    durationSec: 214,
    cover: 'assets/wallpapers/mountain.webp',
    accent: '#6c7ae0',
  },
  {
    id: 'prism',
    title: 'Crystal Refraction',
    artist: 'Oplus Audio Lab',
    album: 'ColorOS 17 OST',
    durationSec: 189,
    cover: 'assets/wallpapers/default_pebbles.webp',
    accent: '#8c7ae6',
  },
  {
    id: 'horizon',
    title: 'Golden Horizon',
    artist: 'Nord Acoustic',
    album: 'Present Moments',
    durationSec: 242,
    cover: 'assets/wallpapers/flux_present2.webp',
    accent: '#e68a4c',
  },
  {
    id: 'emerald',
    title: 'Nocturne Emerald',
    artist: 'Trinity Studio',
    album: 'Light & Shadow',
    durationSec: 198,
    cover: 'assets/wallpapers/coloros_green.webp',
    accent: '#20c997',
  },
];

export interface LockClockSwatch {
  id: string;
  label: string;
  value: string; // 'auto' or CSS color
}

export const LOCK_CLOCK_SWATCHES: LockClockSwatch[] = [
  { id: 'auto', label: 'Обои', value: 'auto' },
  { id: 'white', label: 'Белый', value: 'rgba(255, 255, 255, 0.90)' },
  { id: 'ice', label: 'Лёд', value: 'rgba(196, 224, 255, 0.86)' },
  { id: 'lavender', label: 'Лаванда', value: 'rgba(176, 178, 255, 0.82)' },
  { id: 'coral', label: 'Коралл', value: 'rgba(255, 168, 178, 0.88)' },
  { id: 'amber', label: 'Янтарь', value: 'rgba(255, 214, 152, 0.88)' },
  { id: 'mint', label: 'Мята', value: 'rgba(166, 244, 212, 0.86)' },
  { id: 'crimson', label: 'Алый', value: 'rgba(235, 72, 86, 0.90)' },
];
