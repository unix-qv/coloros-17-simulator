import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  WALLPAPERS,
  WallpaperDef,
  INITIAL_NOTIFICATIONS,
  SystemNotification,
  IconPackStyle,
  MUSIC_TRACKS,
} from '../data/osData';
import { lockMorph } from '../engine/lockMorph';
import { appMorph } from '../engine/appMorph';
import { iconSlotRegistry } from '../engine/iconSlotRegistry';

export type ScreenMode = 'off' | 'lock' | 'home' | 'edit' | 'recents';
export type DisplayPower = 'aod' | 'on';
export type RingerMode = 'ring' | 'vibrate' | 'silent';
export type ClockFontId = 'OPPODigitTunable' | 'OPPOSansTunable' | 'OPPOSerifTunable';
export type LockClockLayout = 'tall' | 'classic' | 'stacked';
export type LockClockWidget = 'none' | 'weather' | 'steps';
export type LockShortcutId = 'google' | 'flashlight' | 'recorder' | 'camera' | 'calculator' | 'compass' | 'none';
export type AodStyleId =
  | 'classic'
  | 'flux'
  | 'kaleidoscope'
  | 'insight'
  | 'signature'
  | 'night_peaks'
  | 'bolt'
  | 'analog_radial'
  | 'analog_ring'
  | 'minimal';
export type AodDisplayMode = 'power_save' | 'scheduled' | 'all_day';
export type IconToneMode = 'light' | 'dark' | 'system';
export type SystemFontId = 'OplusSans' | 'OPPOSerifTunable' | 'Roboto';
export type FpAnimStyleId = 'halo' | 'cosmos' | 'ripple' | 'energy' | 'prism' | 'none';
export type EdgeLightId = 'none' | 'blue' | 'gold' | 'red' | 'purple';
export type SnapKeyActionId =
  | 'mind_space'
  | 'sound'
  | 'dnd'
  | 'camera'
  | 'osee'
  | 'flashlight'
  | 'recorder'
  | 'translate'
  | 'screenshot'
  | 'none';
export type SnapKeyCameraMode = 'Фото' | 'Видео' | 'Портрет';
export type SnapKeyTranslateMode = 'Текст' | 'Голос' | 'Экран';

export interface SnapKeyHudState {
  visible: boolean;
  kind: 'mind_space' | 'osee' | 'pill';
  icon: string;
  label: string;
  accent: string;
}

export interface SourceRect {
  left: number;
  top: number;
  width: number;
  height: number;
  borderRadius: number;
}

export interface RecentTask {
  appId: string;
  openedAt: number;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  date: string;
  resolution: string;
}

export type SettingsSubPage =
  | 'main'
  | 'about'
  | 'about_version'
  | 'personalize'
  | 'personalize_wallpapers'
  | 'personalize_icons'
  | 'personalize_font'
  | 'personalize_aod'
  | 'personalize_aod_display'
  | 'personalize_more'
  | 'personalize_fingerprint'
  | 'personalize_colors'
  | 'personalize_edge'
  | 'personalize_home'
  | 'personalize_lock'
  | 'display'
  | 'sound'
  | 'wifi'
  | 'bluetooth'
  | 'mobile_net'
  | 'devices'
  | 'battery'
  | 'snap_key'
  | 'apps_list'
  | 'system_update';

export interface OSState {
  // Continuous Power + Lock + Workspace State (NEVER unmounts AOD/Lock!)
  displayPower: DisplayPower;
  isLocked: boolean;
  screenMode: ScreenMode;
  unlockSeq: number;
  homePage: 0 | 1;

  // App & Folder Windows
  activeAppId: string | null;
  activeLaunchIconId: string | null;
  activeLaunchSlotKey: string | null;
  activeAppRect: SourceRect | null;
  appLaunchSeq: number;
  appClosing: boolean;
  appTransitionState: 'idle' | 'opening' | 'open' | 'closing';
  floatingAppId: string | null;
  openFolderId: string | null;
  openFolderRect: SourceRect | null;
  folderClosing: boolean;

  // Fullscreen Lock Screen / AOD / Home Editor
  lockEditorOpen: boolean;
  lockEditorInitialTab: 'aod' | 'lock' | 'home';

  // Settings navigation stack (for real push/pop parallax transitions!)
  settingsStack: SettingsSubPage[];
  settingsSubPage: SettingsSubPage;

  // Shades (continuous open/close state + live gesture drag!)
  ccOpen: boolean;
  notifOpen: boolean;
  shadeDragType: 'none' | 'cc' | 'notif';
  shadeDragProgress: number; // 0..1

  // Hardware & System Toggles
  wifi: boolean;
  bluetooth: boolean;
  mobileData: boolean;
  airplane: boolean;
  flashlight: boolean;
  location: boolean;
  controls: boolean;
  wallet: boolean;
  autoRotate: boolean;
  dnd: boolean;
  oshare: boolean;
  quickShare: boolean;
  powerSave: boolean;
  darkMode: boolean;
  screenRecord: boolean;
  hotspot: boolean;
  nfc: boolean;
  cast: boolean;
  windowsLink: boolean;
  eyeComfort: boolean;
  refreshRate: 60 | 120 | 165;

  brightness: number; // 0.15 .. 1.0
  autoBrightness: boolean;
  volume: number; // 0 .. 1
  ringVolume: number;
  notifVolume: number;
  alarmVolume: number;
  ringerMode: RingerMode;
  powerMode: 'balanced' | 'saving' | 'performance';
  vibrateOnRing: boolean;
  muteMediaInSilent: boolean;
  batteryLevel: number;
  isCharging: boolean;

  // Media Player (shared live between Control Center & Music App!)
  mediaPlaying: boolean;
  mediaTrackIndex: number;
  mediaProgressSec: number;

  // Volume HUD (ColorOS 17 Adaptive 3-state: thick pill -> slim 7px strip on 2nd press -> fullscreen 4-channel overlay)
  volumeHudVisible: boolean;
  volumeHudSlim: boolean;
  volumeHudExpanded: boolean;

  // Personalization: Wallpaper & Lock Screen Editor
  wallpaperId: string;
  wallpaper: WallpaperDef;
  homeWallpaperBlur: boolean;
  clockFont: ClockFontId;
  lockClockLayout: LockClockLayout;
  lockClockHeight: number; // 200..1000 variable font HGHT axis!
  lockClockWeight: number; // 300..850 variable font wght axis!
  lockClockColor: string;  // 'auto' or CSS rgba
  lockClockWidget: LockClockWidget;
  redOneEnabled: boolean;
  depthEffectEnabled: boolean;
  lockLeftShortcut: LockShortcutId;
  lockRightShortcut: LockShortcutId;
  aodEnabled: boolean;
  aodStyle: AodStyleId;
  aodDisplayMode: AodDisplayMode;
  aodShowDate: boolean;
  aodShowBattery: boolean;
  aodShowNotifications: boolean;
  aodShowContextual: boolean;
  aodSignatureText: string;
  aodSignatureColor: string;
  aodUnlockCount: number;

  // Personalization: Real ColorOS 17 Icon Customization ("Значки")
  iconStyle: IconPackStyle;
  iconTone: IconToneMode;
  iconGradientPalette: number; // 0..5
  iconSize: number;            // 52..72 (default 64)
  iconRadiusPct: number;       // 16..50 (default 30 = ColorOS G2 squircle; 50 = circle)
  iconLabelScale: number;      // 0=hidden, 1=small, 2=default, 3=medium, 4=large

  // Personalization: System Font ("Шрифт") & More ("Прочее": Отпечаток, Цвета, Подсветка краёв)
  systemFont: SystemFontId;
  systemFontSize: number;      // 0..3 (default 1 = Стандартный)
  systemFontWeight: number;    // 300..650 (default 450)
  fpAnimStyle: FpAnimStyleId;
  systemAccentColor: string;
  edgeLightingStyle: EdgeLightId;
  doubleTapToSleep: boolean;
  superPowerSave: boolean;
  showBatteryPct: boolean;

  // Gallery photos (wallpapers + captured Camera photos)
  galleryPhotos: GalleryPhoto[];

  // Notifications & Recents
  notifications: SystemNotification[];
  recentTasks: RecentTask[];

  // Toast / Screenshot flash / Snap Key Hardware Button
  toastMessage: string | null;
  screenshotFlash: boolean;
  snapKeyAction: SnapKeyActionId;
  snapKeyCameraMode: SnapKeyCameraMode;
  snapKeyTranslateMode: SnapKeyTranslateMode;
  snapKeyHud: SnapKeyHudState | null;

  // Live Clock
  now: Date;
  timerRunning: boolean;
  timerRemainingSec: number | null;
  toggleTimer: (seconds: number) => void;
  resetTimer: () => void;
  timeStr: string;
  dateShortStr: string;
  weekdayShortStr: string;
  notifDateStr: string;
}

export interface OSActions {
  setScreenMode: (m: ScreenMode) => void;
  wakeScreen: () => void;
  sleepScreen: () => void;
  unlockToHome: (skipWave?: boolean) => void;
  lockScreen: () => void;
  togglePower: () => void;
  setHomePage: (p: 0 | 1) => void;

  openApp: (
    appId: string,
    sourceRect?: SourceRect,
    settingsSub?: SettingsSubPage,
    launchMeta?: { iconId?: string; slotKey?: string }
  ) => void;
  closeApp: (toRecents?: boolean) => void;
  finishCloseApp: () => void;
  setActiveLaunchSlotKey: (slotKey: string | null) => void;
  setFloatingAppId: (id: string | null) => void;

  pushSettingsPage: (sub: SettingsSubPage) => void;
  popSettingsPage: () => void;
  setSettingsSubPage: (sub: SettingsSubPage) => void;

  openLockEditor: (tab?: 'aod' | 'lock' | 'home') => void;
  closeLockEditor: () => void;

  openFolder: (folderId: string, sourceRect?: SourceRect) => void;
  closeFolder: () => void;

  setCcOpen: (open: boolean) => void;
  setNotifOpen: (open: boolean) => void;
  setShadeDrag: (type: 'none' | 'cc' | 'notif', progress: number) => void;

  toggleQS: (id: string) => void;
  setBrightness: (v: number) => void;
  toggleAutoBrightness: () => void;
  setVolume: (v: number, showHud?: boolean) => void;
  stepVolume: (delta: number) => void;
  setRingVolume: (v: number) => void;
  setNotifVolume: (v: number) => void;
  setAlarmVolume: (v: number) => void;
  setVolumeHudSlim: (slim: boolean) => void;
  setVolumeHudExpanded: (exp: boolean) => void;
  dismissVolumeHud: () => void;
  setRingerMode: (m: RingerMode) => void;
  setPowerMode: (m: 'balanced' | 'saving' | 'performance') => void;
  setVibrateOnRing: (v: boolean) => void;
  setMuteMediaInSilent: (v: boolean) => void;
  setRefreshRate: (hz: 60 | 120 | 165) => void;

  toggleMediaPlay: () => void;
  stepMediaTrack: (dir: 1 | -1) => void;
  selectMediaTrack: (idx: number) => void;
  seekMediaProgress: (sec: number) => void;

  // Wallpaper & Lock Editor setters
  setWallpaperId: (id: string) => void;
  setHomeWallpaperBlur: (v: boolean) => void;
  setClockFont: (f: ClockFontId) => void;
  setLockClockLayout: (l: LockClockLayout) => void;
  setLockClockHeight: (h: number) => void;
  setLockClockWeight: (w: number) => void;
  setLockClockColor: (c: string) => void;
  setLockClockWidget: (w: LockClockWidget) => void;
  setRedOneEnabled: (v: boolean) => void;
  setDepthEffectEnabled: (v: boolean) => void;
  setLockLeftShortcut: (s: LockShortcutId) => void;
  setLockRightShortcut: (s: LockShortcutId) => void;
  setAodEnabled: (v: boolean) => void;
  setAodStyle: (s: AodStyleId) => void;
  setAodDisplayMode: (m: AodDisplayMode) => void;
  setAodShowDate: (v: boolean) => void;
  setAodShowBattery: (v: boolean) => void;
  setAodShowNotifications: (v: boolean) => void;
  setAodShowContextual: (v: boolean) => void;
  setAodSignatureText: (t: string) => void;
  setAodSignatureColor: (c: string) => void;

  // Icon Customization setters
  setIconStyle: (s: IconPackStyle) => void;
  setIconTone: (t: IconToneMode) => void;
  setIconGradientPalette: (idx: number) => void;
  setIconSize: (sz: number) => void;
  setIconRadiusPct: (pct: number) => void;
  setIconLabelScale: (sc: number) => void;

  // Font & More setters
  setSystemFont: (f: SystemFontId) => void;
  setSystemFontSize: (sz: number) => void;
  setSystemFontWeight: (w: number) => void;
  setFpAnimStyle: (s: FpAnimStyleId) => void;
  setSystemAccentColor: (c: string) => void;
  setEdgeLightingStyle: (e: EdgeLightId) => void;
  setDoubleTapToSleep: (v: boolean) => void;
  setSuperPowerSave: (v: boolean) => void;
  setShowBatteryPct: (v: boolean) => void;

  addGalleryPhoto: (photo: GalleryPhoto) => void;
  dismissNotification: (id: string) => void;
  clearAllNotifications: () => void;
  dismissRecent: (appId: string) => void;
  clearAllRecents: () => void;
  showToast: (msg: string) => void;
  setSnapKeyAction: (a: SnapKeyActionId) => void;
  setSnapKeyCameraMode: (m: SnapKeyCameraMode) => void;
  setSnapKeyTranslateMode: (m: SnapKeyTranslateMode) => void;
  triggerSnapKey: (gesture?: 'press' | 'hold' | 'double') => void;
}

const OSContext = createContext<(OSState & OSActions) | null>(null);

const MONTHS_RU = ['янв.', 'фев.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сен.', 'окт.', 'ноя.', 'дек.'];
const WEEKDAYS_RU = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

function formatClock(d: Date) {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const day = d.getDate();
  const mon = MONTHS_RU[d.getMonth()];
  const wk = WEEKDAYS_RU[d.getDay()];
  return {
    timeStr: `${hh}:${mm}`,
    dateShortStr: `${day} ${mon}`,
    weekdayShortStr: wk,
    notifDateStr: `${wk}, ${day} ${mon}`,
  };
}

const INITIAL_GALLERY: GalleryPhoto[] = [
  { id: 'p1', src: 'assets/wallpapers/mountain.webp', title: 'Matterhorn Dusk', date: 'Сегодня, 18:10', resolution: '1272 × 2772' },
  { id: 'p2', src: 'assets/wallpapers/flux_light.webp', title: 'With The Light', date: 'Вчера, 16:42', resolution: '1080 × 2400' },
  { id: 'p3', src: 'assets/wallpapers/flux_present1.webp', title: 'Summer Flight', date: '12 дек.', resolution: '1080 × 2400' },
  { id: 'p4', src: 'assets/wallpapers/flux_present2.webp', title: 'Alpine Lake Sunset', date: '10 дек.', resolution: '1080 × 2400' },
  { id: 'p5', src: 'assets/wallpapers/flux_present3.webp', title: 'Garden Cat', date: '8 дек.', resolution: '1080 × 2400' },
  { id: 'p6', src: 'assets/wallpapers/default_pebbles.webp', title: 'ColorOS 17 Crystal', date: '5 дек.', resolution: '1272 × 2772' },
  { id: 'p7', src: 'assets/wallpapers/coloros_purple.webp', title: 'Light & Shadow', date: '3 дек.', resolution: '1080 × 2400' },
  { id: 'p8', src: 'assets/wallpapers/default_bubble.webp', title: 'Turquoise Glass', date: '1 дек.', resolution: '1272 × 2772' },
];

export const OSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Continuous Power & Lock State (starts on lit Lock Screen so user sees Flux Depth immediately; click Power or double-tap empty lock area to see silky Lock <-> AOD!)
  const [displayPower, setDisplayPower] = useState<DisplayPower>('on');
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [homeMode, setHomeMode] = useState<'home' | 'edit' | 'recents'>('home');
  const [unlockSeq, setUnlockSeq] = useState(0);
  const [homePage, setHomePage] = useState<0 | 1>(0);

  // App & Folder Windows
  const [activeAppId, setActiveAppId] = useState<string | null>(null);
  const [activeLaunchIconId, setActiveLaunchIconId] = useState<string | null>(null);
  const [activeLaunchSlotKey, setActiveLaunchSlotKey] = useState<string | null>(null);
  const [activeAppRect, setActiveAppRect] = useState<SourceRect | null>(null);
  const [appLaunchSeq, setAppLaunchSeq] = useState<number>(0);
  const [appClosing, setAppClosing] = useState(false);
  const [appTransitionState, setAppTransitionState] = useState<'idle' | 'opening' | 'open' | 'closing'>('idle');
  const [floatingAppId, setFloatingAppId] = useState<string | null>(null);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const [openFolderRect, setOpenFolderRect] = useState<SourceRect | null>(null);
  const [folderClosing, setFolderClosing] = useState(false);
  const appCloseTimerRef = useRef<number | null>(null);
  const folderCloseTimerRef = useRef<number | null>(null);
  const homePageRef = useRef<0 | 1>(homePage);
  homePageRef.current = homePage;
  const activeLaunchIconIdRef = useRef<string | null>(activeLaunchIconId);
  activeLaunchIconIdRef.current = activeLaunchIconId;
  const activeLaunchSlotKeyRef = useRef<string | null>(activeLaunchSlotKey);
  activeLaunchSlotKeyRef.current = activeLaunchSlotKey;

  // Fullscreen Lock Screen / AOD / Home Editor
  const [lockEditorOpen, setLockEditorOpen] = useState(false);
  const [lockEditorInitialTab, setLockEditorInitialTab] = useState<'aod' | 'lock' | 'home'>('lock');

  // Settings stack
  const [settingsStack, setSettingsStack] = useState<SettingsSubPage[]>(['main']);

  // Shades
  const [ccOpen, setCcOpenState] = useState(false);
  const [notifOpen, setNotifOpenState] = useState(false);
  const [shadeDragType, setShadeDragType] = useState<'none' | 'cc' | 'notif'>('none');
  const [shadeDragProgress, setShadeDragProgress] = useState(0);

  // System Toggles
  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(false);
  const [mobileData, setMobileData] = useState(true);
  const [airplane, setAirplane] = useState(false);
  const [flashlight, setFlashlight] = useState(false);
  const [location, setLocation] = useState(true);
  const [controls, setControls] = useState(true);
  const [wallet, setWallet] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [dnd, setDnd] = useState(false);
  const [oshare, setOshare] = useState(false);
  const [quickShare, setQuickShare] = useState(false);
  const [powerSave, setPowerSave] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [screenRecord, setScreenRecord] = useState(false);
  const [hotspot, setHotspot] = useState(false);
  const [nfc, setNfc] = useState(true);
  const [cast, setCast] = useState(false);
  const [windowsLink, setWindowsLink] = useState(false);
  const [eyeComfort, setEyeComfort] = useState(false);
  const [refreshRate, setRefreshRate] = useState<60 | 120 | 165>(120);

  const [brightness, setBrightnessState] = useState(0.84);
  const [autoBrightness, setAutoBrightness] = useState(true);
  const [volume, setVolumeState] = useState(0.28);
  const [ringVolume, setRingVolume] = useState(0.72);
  const [notifVolume, setNotifVolume] = useState(0.62);
  const [alarmVolume, setAlarmVolume] = useState(0.85);
  const [ringerMode, setRingerMode] = useState<RingerMode>('ring');
  const [powerMode, setPowerModeState] = useState<'balanced' | 'saving' | 'performance'>('balanced');
  const [vibrateOnRing, setVibrateOnRing] = useState(true);
  const [muteMediaInSilent, setMuteMediaInSilent] = useState(false);

  // Media Player (shared live)
  const [mediaPlaying, setMediaPlaying] = useState(false);
  const [{ mediaTrackIndex, mediaProgressSec }, setPlayback] = useState({
    mediaTrackIndex: 0, mediaProgressSec: 42,
  });

  // Volume HUD (1st hardware press -> 45px pill + '...'; 2nd+ consecutive press -> sleek 7px slim strip!)
  const [volumeHudVisible, setVolumeHudVisible] = useState(false);
  const [volumeHudSlim, setVolumeHudSlimState] = useState(false);
  const [volumeHudExpanded, setVolumeHudExpandedState] = useState(false);
  const volTimerRef = useRef<number | null>(null);
  const volVisibleRef = useRef(false);
  const volExpandedRef = useRef(false);
  const volPressCountRef = useRef(0);

  // Wallpaper & Lock Screen Editor
  const [wallpaperId, setWallpaperId] = useState('mountain');
  const [homeWallpaperBlur, setHomeWallpaperBlur] = useState(false);
  const [clockFont, setClockFont] = useState<ClockFontId>('OPPODigitTunable');
  const [lockClockLayout, setLockClockLayout] = useState<LockClockLayout>('tall');
  const [lockClockHeight, setLockClockHeight] = useState<number>(1000);
  const [lockClockWeight, setLockClockWeight] = useState<number>(630);
  const [lockClockColor, setLockClockColor] = useState<string>('auto');
  const [lockClockWidget, setLockClockWidget] = useState<LockClockWidget>('weather');
  const [redOneEnabled, setRedOneEnabled] = useState(true);
  const [depthEffectEnabled, setDepthEffectEnabled] = useState(true);
  const [lockLeftShortcut, setLockLeftShortcut] = useState<LockShortcutId>('google');
  const [lockRightShortcut, setLockRightShortcut] = useState<LockShortcutId>('camera');
  const [aodEnabled, setAodEnabled] = useState(true);
  const [aodStyle, setAodStyle] = useState<AodStyleId>('flux');
  const [aodDisplayMode, setAodDisplayMode] = useState<AodDisplayMode>('all_day');
  const [aodShowDate, setAodShowDate] = useState(true);
  const [aodShowBattery, setAodShowBattery] = useState(true);
  const [aodShowNotifications, setAodShowNotifications] = useState(true);
  const [aodShowContextual, setAodShowContextual] = useState(true);
  const [aodSignatureText, setAodSignatureText] = useState('Never Settle');
  const [aodSignatureColor, setAodSignatureColor] = useState('#ffffff');
  const [aodUnlockCount, setAodUnlockCount] = useState(14);

  // Real ColorOS 17 Icon Customization ("Значки" — crisp full-color Классические by default!)
  const [iconStyle, setIconStyle] = useState<IconPackStyle>('classic');
  const [iconTone, setIconTone] = useState<IconToneMode>('light');
  const [iconGradientPalette, setIconGradientPalette] = useState<number>(0);
  const [iconSize, setIconSize] = useState<number>(64);
  const [iconRadiusPct, setIconRadiusPct] = useState<number>(30); // 16..50 (30% = authentic ColorOS G2 squircle)
  const [iconLabelScale, setIconLabelScale] = useState<number>(2); // 0=off, 2=default

  // System Font ("Шрифт") & More ("Прочее")
  const [systemFont, setSystemFont] = useState<SystemFontId>('OplusSans');
  const [systemFontSize, setSystemFontSize] = useState<number>(1);
  const [systemFontWeight, setSystemFontWeight] = useState<number>(460);
  const [fpAnimStyle, setFpAnimStyle] = useState<FpAnimStyleId>('halo');
  const [systemAccentColor, setSystemAccentColor] = useState<string>('#1a8cff');
  const [edgeLightingStyle, setEdgeLightingStyle] = useState<EdgeLightId>('none');
  const [doubleTapToSleep, setDoubleTapToSleep] = useState<boolean>(true);
  const [superPowerSave, setSuperPowerSave] = useState<boolean>(false);
  const [showBatteryPct, setShowBatteryPct] = useState<boolean>(true);

  // Gallery
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhoto[]>(INITIAL_GALLERY);

  // Notifications & Recents
  const [notifications, setNotifications] = useState<SystemNotification[]>(INITIAL_NOTIFICATIONS);
  const [recentTasks, setRecentTasks] = useState<RecentTask[]>([
    { appId: 'clock', openedAt: Date.now() - 180000 },
    { appId: 'calculator', openedAt: Date.now() - 120000 },
    { appId: 'settings', openedAt: Date.now() - 60000 },
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [screenshotFlash, setScreenshotFlash] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  // Physical Left Snap Key (OnePlus Nord 6 — 10 authentic ColorOS 17 actions!)
  const [snapKeyAction, setSnapKeyAction] = useState<SnapKeyActionId>('mind_space');
  const [snapKeyCameraMode, setSnapKeyCameraMode] = useState<SnapKeyCameraMode>('Фото');
  const [snapKeyTranslateMode, setSnapKeyTranslateMode] = useState<SnapKeyTranslateMode>('Текст');
  const [snapKeyHud, setSnapKeyHud] = useState<SnapKeyHudState | null>(null);
  const snapHudTimerRef = useRef<number | null>(null);

  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Advance live media playback timer
  useEffect(() => {
    if (!mediaPlaying) return;
    const id = window.setInterval(() => {
      setPlayback(prev => {
        const duration = MUSIC_TRACKS[prev.mediaTrackIndex].durationSec;
        return prev.mediaProgressSec + 1 >= duration
          ? { mediaTrackIndex: (prev.mediaTrackIndex + 1) % MUSIC_TRACKS.length, mediaProgressSec: 0 }
          : { ...prev, mediaProgressSec: prev.mediaProgressSec + 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [mediaPlaying, mediaTrackIndex]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  // Keep the countdown alive while the Clock window is unmounted.
  const [deadline, setDeadline] = useState<number | null>(null);
  const [timerRemainingSec, setTimerRemainingSec] = useState<number | null>(null);
  const pausedMs = useRef(0);

  const resetTimer = useCallback(() => {
    pausedMs.current = 0;
    setDeadline(null);
    setTimerRemainingSec(null);
  }, []);

  const finishTimer = useCallback(() => {
    resetTimer();
    showToast('Таймер завершён');
  }, [resetTimer, showToast]);

  const toggleTimer = (seconds: number) => {
    const time = Date.now();
    if (deadline !== null) {
      if (deadline <= time) return finishTimer();
      pausedMs.current = deadline - time;
      setTimerRemainingSec(Math.ceil(pausedMs.current / 1000));
      setDeadline(null);
    } else {
      const ms = pausedMs.current || seconds * 1000;
      if (ms <= 0) return;
      setTimerRemainingSec(Math.ceil(ms / 1000));
      setDeadline(time + ms);
    }
  };

  useEffect(() => {
    if (deadline === null) return;
    let id: number;
    const tick = () => {
      const ms = deadline - Date.now();
      if (ms <= 0) return finishTimer();
      setTimerRemainingSec(Math.ceil(ms / 1000));
      id = window.setTimeout(tick, ms % 1000 || 1000);
    };
    id = window.setTimeout(tick, 0);
    return () => window.clearTimeout(id);
  }, [deadline, finishTimer]);

  const dismissVolumeHud = useCallback(() => {
    if (volTimerRef.current) {
      window.clearTimeout(volTimerRef.current);
      volTimerRef.current = null;
    }
    volVisibleRef.current = false;
    volExpandedRef.current = false;
    volPressCountRef.current = 0;
    setVolumeHudVisible(false);
    setVolumeHudSlimState(false);
    setVolumeHudExpandedState(false);
  }, []);

  const triggerVolumeHud = useCallback((keepOpenLonger = false, stayOpen = false) => {
    volVisibleRef.current = true;
    setVolumeHudVisible(true);
    if (volTimerRef.current) {
      window.clearTimeout(volTimerRef.current);
      volTimerRef.current = null;
    }
    if (stayOpen || volExpandedRef.current) return;
    volTimerRef.current = window.setTimeout(() => {
      volVisibleRef.current = false;
      volExpandedRef.current = false;
      volPressCountRef.current = 0;
      setVolumeHudVisible(false);
      setVolumeHudSlimState(false);
      setVolumeHudExpandedState(false);
      volTimerRef.current = null;
    }, keepOpenLonger ? 3400 : 2600);
  }, []);

  const setCcOpen = useCallback((open: boolean) => {
    setCcOpenState(open);
    if (open) setNotifOpenState(false);
    setShadeDragType('none');
    setShadeDragProgress(0);
  }, []);

  const setNotifOpen = useCallback((open: boolean) => {
    setNotifOpenState(open);
    if (open) setCcOpenState(false);
    setShadeDragType('none');
    setShadeDragProgress(0);
  }, []);

  const setShadeDrag = useCallback((type: 'none' | 'cc' | 'notif', progress: number) => {
    setShadeDragType(type);
    const maxP = type === 'cc' || type === 'notif' ? 2.2 : 1;
    setShadeDragProgress(Math.max(0, Math.min(maxP, progress)));
  }, []);

  const screenMode: ScreenMode =
    displayPower === 'aod' ? 'off' : isLocked ? 'lock' : homeMode;

  const setScreenMode = useCallback((m: ScreenMode) => {
    if (m === 'off') {
      lockMorph.reset(0);
      setDisplayPower('aod');
      setIsLocked(true);
      setCcOpenState(false);
      setNotifOpenState(false);
      setLockEditorOpen(false);
    } else if (m === 'lock') {
      lockMorph.reset(0);
      setDisplayPower('on');
      setIsLocked(true);
      setCcOpenState(false);
      setNotifOpenState(false);
    } else {
      setDisplayPower('on');
      setIsLocked(false);
      setHomeMode(m);
    }
  }, []);

  const wakeScreen = useCallback(() => {
    setDisplayPower('on');
  }, []);

  const sleepScreen = useCallback(() => {
    lockMorph.reset(0);
    setCcOpenState(false);
    setNotifOpenState(false);
    setLockEditorOpen(false);
    setOpenFolderId(null);
    setDisplayPower('aod');
    setIsLocked(true);
  }, []);

  const unlockToHome = useCallback((skipWave = false) => {
    setDisplayPower('on');
    setIsLocked(false);
    setHomeMode('home');
    setLockEditorOpen(false);
    setCcOpenState(false);
    setNotifOpenState(false);
    if (!skipWave) {
      lockMorph.reset(0);
      setUnlockSeq((s) => s + 1);
    }
    setAodUnlockCount((c) => c + 1);
  }, []);

  const lockScreen = useCallback(() => {
    lockMorph.reset(0);
    setCcOpenState(false);
    setNotifOpenState(false);
    setOpenFolderId(null);
    setLockEditorOpen(false);
    setDisplayPower('on');
    setIsLocked(true);
  }, []);

  const togglePower = useCallback(() => {
    if (displayPower === 'aod') {
      // Silky AOD -> Lock Screen wake transition!
      lockMorph.reset(0);
      setDisplayPower('on');
      setIsLocked(true);
    } else {
      // Silky Screen -> AOD sleep transition!
      lockMorph.reset(0);
      setCcOpenState(false);
      setNotifOpenState(false);
      setLockEditorOpen(false);
      setOpenFolderId(null);
      setDisplayPower('aod');
      setIsLocked(true);
    }
  }, [displayPower]);

  const pushSettingsPage = useCallback((sub: SettingsSubPage) => {
    setSettingsStack((prev) => (prev[prev.length - 1] === sub ? prev : [...prev, sub]));
  }, []);

  const popSettingsPage = useCallback(() => {
    setSettingsStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const setSettingsSubPage = useCallback((sub: SettingsSubPage) => {
    if (sub === 'main') {
      setSettingsStack(['main']);
    } else if (sub === 'about_version') {
      setSettingsStack(['main', 'about', 'about_version']);
    } else if (sub.startsWith('personalize_')) {
      setSettingsStack(['main', 'personalize', sub]);
    } else {
      setSettingsStack(['main', sub]);
    }
  }, []);

  const openLockEditor = useCallback((tab: 'aod' | 'lock' | 'home' = 'lock') => {
    setDisplayPower('on');
    setCcOpenState(false);
    setNotifOpenState(false);
    setLockEditorInitialTab(tab);
    setLockEditorOpen(true);
  }, []);

  const closeLockEditor = useCallback(() => {
    setLockEditorOpen(false);
  }, []);

  const openApp = useCallback(
    (
      appId: string,
      sourceRect?: SourceRect,
      settingsSub?: SettingsSubPage,
      launchMeta?: { iconId?: string; slotKey?: string }
    ) => {
      if (appCloseTimerRef.current) {
        window.clearTimeout(appCloseTimerRef.current);
        appCloseTimerRef.current = null;
      }
      const launchIconId = launchMeta?.iconId ?? appId;
      let targetAppId = appId;
      if (appId === 'themes') {
        setSettingsSubPage('personalize');
        targetAppId = 'settings';
      } else if (settingsSub) {
        setSettingsSubPage(settingsSub);
      } else if (appId === 'settings') {
        setSettingsStack(['main']);
      }
      setDisplayPower('on');
      setIsLocked(false);
      setHomeMode('home');
      setCcOpenState(false);
      setNotifOpenState(false);
      setOpenFolderId(null);
      setFolderClosing(false);
      setAppClosing(false);
      setActiveLaunchIconId(launchIconId);
      setActiveLaunchSlotKey(launchMeta?.slotKey ?? null);
      setActiveAppRect(sourceRect ?? null);
      setActiveAppId(targetAppId);
      setAppLaunchSeq((s) => s + 1);
      setAppTransitionState('opening');
      setRecentTasks((prev) => {
        const filtered = prev.filter((t) => t.appId !== targetAppId);
        return [...filtered, { appId: targetAppId, openedAt: Date.now() }];
      });
    },
    [setSettingsSubPage]
  );

  const finishCloseApp = useCallback(() => {
    if (appCloseTimerRef.current) {
      window.clearTimeout(appCloseTimerRef.current);
      appCloseTimerRef.current = null;
    }
    appMorph.reset();
    setActiveAppId(null);
    setActiveLaunchIconId(null);
    setActiveLaunchSlotKey(null);
    setActiveAppRect(null);
    setAppClosing(false);
    setAppTransitionState('idle');
  }, []);

  const closeApp = useCallback(
    (toRecents = false) => {
      if (!activeAppId) {
        if (toRecents) setHomeMode('recents');
        return;
      }
      if (toRecents) {
        if (appCloseTimerRef.current) {
          window.clearTimeout(appCloseTimerRef.current);
          appCloseTimerRef.current = null;
        }
        appMorph.reset();
        setActiveAppId(null);
        setActiveLaunchIconId(null);
        setActiveLaunchSlotKey(null);
        setActiveAppRect(null);
        setAppClosing(false);
        setAppTransitionState('idle');
        setHomeMode('recents');
        return;
      }

      // Dynamically re-measure exact resting slot rect on the current Home screen / Dock / 2x2 Folder!
      // Ensures even Recents/Widget/CC launches or post-Settings icon-size changes land 100% dead-center.
      const resolved = iconSlotRegistry.resolveReturnTarget(
        activeLaunchSlotKeyRef.current,
        activeLaunchIconIdRef.current ?? activeAppId,
        homePageRef.current
      );
      if (resolved) {
        setActiveLaunchSlotKey(resolved.slotKey);
        setActiveAppRect(resolved.rect);
      } else {
        setActiveLaunchSlotKey(null);
        setActiveAppRect(null);
      }

      setAppClosing(true);
      setAppTransitionState('closing');
      if (appCloseTimerRef.current) window.clearTimeout(appCloseTimerRef.current);
      // Safety fallback in case rAF is suspended (e.g. background browser tab); normal path calls finishCloseApp() on spring settle.
      appCloseTimerRef.current = window.setTimeout(() => {
        finishCloseApp();
      }, 950);
    },
    [activeAppId, finishCloseApp]
  );

  const openFolder = useCallback((folderId: string, sourceRect?: SourceRect) => {
    if (folderCloseTimerRef.current) {
      window.clearTimeout(folderCloseTimerRef.current);
      folderCloseTimerRef.current = null;
    }
    setFolderClosing(false);
    setOpenFolderRect(sourceRect ?? null);
    setOpenFolderId(folderId);
  }, []);

  const closeFolder = useCallback(() => {
    if (!openFolderId) return;
    setFolderClosing(true);
    if (folderCloseTimerRef.current) window.clearTimeout(folderCloseTimerRef.current);
    folderCloseTimerRef.current = window.setTimeout(() => {
      setOpenFolderId(null);
      setFolderClosing(false);
      folderCloseTimerRef.current = null;
    }, 290);
  }, [openFolderId]);

  const setVolume = useCallback(
    (v: number, showHud = false) => {
      setVolumeState(Math.max(0, Math.min(1, v)));
      if (showHud) triggerVolumeHud(true);
    },
    [triggerVolumeHud]
  );

  const stepVolume = useCallback(
    (delta: number) => {
      if (displayPower === 'aod') return;
      setVolumeState((prev) => Math.max(0, Math.min(1, +(prev + delta).toFixed(2))));
      if (!volVisibleRef.current) {
        // 1st press: show full 45px ColorOS 17 pill + '...' button
        volPressCountRef.current = 1;
        setVolumeHudSlimState(false);
      } else if (!volExpandedRef.current) {
        // 2nd+ consecutive press while HUD is visible: shrink smoothly rightward into sleek 7px slim strip!
        volPressCountRef.current += 1;
        if (volPressCountRef.current >= 2) {
          setVolumeHudSlimState(true);
        }
      }
      triggerVolumeHud(false);
    },
    [displayPower, triggerVolumeHud]
  );

  const setVolumeHudSlim = useCallback(
    (slim: boolean) => {
      setVolumeHudSlimState(slim);
      if (!slim) {
        // Tapping slim strip expands it leftward back to full 45px pill and resets consecutive-press counter
        volPressCountRef.current = 1;
        triggerVolumeHud(true);
      }
    },
    [triggerVolumeHud]
  );

  const setVolumeHudExpanded = useCallback(
    (exp: boolean) => {
      volExpandedRef.current = exp;
      setVolumeHudExpandedState(exp);
      if (exp) {
        setVolumeHudSlimState(false);
        triggerVolumeHud(false, true); // Stay open until user dismisses or taps Settings
      } else {
        dismissVolumeHud();
      }
    },
    [triggerVolumeHud, dismissVolumeHud]
  );

  const setBrightness = useCallback((v: number) => {
    setBrightnessState(Math.max(0.15, Math.min(1, v)));
  }, []);

  const toggleAutoBrightness = useCallback(() => {
    setAutoBrightness((prev) => {
      showToast(!prev ? 'Автояркость включена' : 'Автояркость выключена');
      return !prev;
    });
  }, [showToast]);

  const setPowerMode = useCallback((m: 'balanced' | 'saving' | 'performance') => {
    setPowerModeState(m);
    setPowerSave(m === 'saving');
  }, []);

  const toggleMediaPlay = useCallback(() => {
    setMediaPlaying((p) => !p);
  }, []);

  const stepMediaTrack = useCallback((dir: 1 | -1) => {
    setPlayback(prev => ({
      mediaTrackIndex: (prev.mediaTrackIndex + dir + MUSIC_TRACKS.length) % MUSIC_TRACKS.length,
      mediaProgressSec: 0,
    }));
    setMediaPlaying(true);
  }, []);

  const selectMediaTrack = useCallback((idx: number) => {
    if (!MUSIC_TRACKS[idx]) return;
    setPlayback({ mediaTrackIndex: idx, mediaProgressSec: 0 });
    setMediaPlaying(true);
  }, []);

  const seekMediaProgress = useCallback((sec: number) => {
    if (!Number.isFinite(sec)) return;
    setPlayback(prev => ({
      ...prev,
      mediaProgressSec: Math.min(MUSIC_TRACKS[prev.mediaTrackIndex].durationSec, Math.max(0, sec)),
    }));
  }, []);

  const toggleQS = useCallback(
    (id: string) => {
      switch (id) {
        case 'wifi': setWifi((v) => !v); break;
        case 'bluetooth': setBluetooth((v) => !v); break;
        case 'mobileData': setMobileData((v) => !v); break;
        case 'airplane':
          setAirplane((v) => {
            const next = !v;
            if (next) { setWifi(false); setMobileData(false); }
            return next;
          });
          break;
        case 'flashlight':
          setFlashlight(v => !v);
          break;
        case 'location': setLocation((v) => !v); break;
        case 'controls': setControls((v) => !v); break;
        case 'wallet': setWallet((v) => !v); break;
        case 'autoRotate': setAutoRotate((v) => !v); break;
        case 'dnd': setDnd((v) => !v); break;
        case 'oshare': setOshare((v) => !v); break;
        case 'quickShare': setQuickShare((v) => !v); break;
        case 'powerSave':
          setPowerSave((v) => { const n = !v; setPowerModeState(n ? 'saving' : 'balanced'); return n; });
          break;
        case 'darkMode': setDarkMode((v) => !v); break;
        case 'screenshot':
          setCcOpenState(false);
          window.setTimeout(() => {
            setScreenshotFlash(true);
            window.setTimeout(() => setScreenshotFlash(false), 240);
            showToast('Снимок экрана сохранён в Фотоснимки');
          }, 260);
          break;
        case 'screenRecord':
          setScreenRecord((v) => { showToast(!v ? 'Запись экрана запущена' : 'Запись экрана сохранена'); return !v; });
          break;
        case 'hotspot': setHotspot((v) => !v); break;
        case 'calculator': openApp('calculator'); break;
        case 'nfc': setNfc((v) => !v); break;
        case 'cast': setCast((v) => !v); break;
        case 'lockScreen': sleepScreen(); break;
        case 'windowsLink': setWindowsLink((v) => !v); break;
        case 'qrScanner': openApp('scanner'); break;
        case 'eyeComfort': setEyeComfort((v) => !v); break;
      }
    },
    [openApp, showToast, sleepScreen]
  );

  const addGalleryPhoto = useCallback((photo: GalleryPhoto) => {
    setGalleryPhotos((prev) => [photo, ...prev]);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAllNotifications = useCallback(() => setNotifications([]), []);

  const dismissRecent = useCallback((appId: string) => {
    setRecentTasks((prev) => prev.filter((t) => t.appId !== appId));
  }, []);

  const clearAllRecents = useCallback(() => {
    setRecentTasks([]);
    showToast('Ваше устройство в оптимальном состоянии');
    window.setTimeout(() => setHomeMode('home'), 340);
  }, [showToast]);

  const showSnapHud = useCallback((hud: Omit<SnapKeyHudState, 'visible'>, durationMs = 1900) => {
    setSnapKeyHud({ ...hud, visible: true });
    if (snapHudTimerRef.current) window.clearTimeout(snapHudTimerRef.current);
    snapHudTimerRef.current = window.setTimeout(() => {
      setSnapKeyHud(null);
    }, durationMs);
  }, []);

  const triggerSnapKey = useCallback(
    (gesture: 'press' | 'hold' | 'double' = 'press') => {
      if (displayPower === 'aod') {
        wakeScreen();
        return;
      }
      if (snapKeyAction === 'none') return;

      switch (snapKeyAction) {
        case 'mind_space':
          if (gesture === 'double') {
            if (isLocked) unlockToHome();
            openApp('notes');
            showToast('Mind Space открыт');
          } else {
            showSnapHud(
              {
                kind: 'mind_space',
                icon: 'mindSpace',
                label: gesture === 'hold' ? 'Аудиосохранение в Mind Space' : 'Сохранено в Mind Space',
                accent: '#78b8ff',
              },
              2100
            );
          }
          break;
        case 'sound': {
          const next: RingerMode =
            ringerMode === 'ring' ? 'vibrate' : ringerMode === 'vibrate' ? 'silent' : 'ring';
          setRingerMode(next);
          showSnapHud({
            kind: 'pill',
            icon: next,
            label: next === 'ring' ? 'Звонок' : next === 'vibrate' ? 'Вибрация' : 'Без звука',
            accent: '#ef4437',
          });
          break;
        }
        case 'dnd': {
          const next = !dnd;
          setDnd(next);
          showSnapHud({
            kind: 'pill',
            icon: 'dnd',
            label: next ? 'Не беспокоить: Вкл.' : 'Не беспокоить: Выкл.',
            accent: '#8c7aff',
          });
          break;
        }
        case 'camera':
          if (isLocked) unlockToHome();
          openApp('camera');
          showSnapHud({
            kind: 'pill',
            icon: 'cameraSimple',
            label: `Камера · ${snapKeyCameraMode}`,
            accent: '#f4861f',
          }, 1400);
          break;
        case 'osee':
          showSnapHud(
            {
              kind: 'osee',
              icon: 'osee',
              label: 'OSee распознаёт экран...',
              accent: '#f4963c',
            },
            2000
          );
          break;
        case 'flashlight': {
          const next = !flashlight;
          setFlashlight(next);
          showSnapHud({
            kind: 'pill',
            icon: 'flashlight',
            label: next ? 'Фонарик: Вкл.' : 'Фонарик: Выкл.',
            accent: '#f7d082',
          });
          break;
        }
        case 'recorder':
          if (isLocked) unlockToHome();
          openApp('recorder');
          showSnapHud({
            kind: 'pill',
            icon: 'mic',
            label: 'Диктофон',
            accent: '#eb4335',
          }, 1400);
          break;
        case 'translate':
          if (isLocked) unlockToHome();
          openApp('translate');
          showSnapHud({
            kind: 'pill',
            icon: 'translate',
            label: `Перевести · ${snapKeyTranslateMode}`,
            accent: '#1f7bff',
          }, 1400);
          break;
        case 'screenshot':
          toggleQS('screenshot');
          break;
      }
    },
    [
      displayPower,
      dnd,
      flashlight,
      isLocked,
      openApp,
      ringerMode,
      showSnapHud,
      showToast,
      snapKeyAction,
      snapKeyCameraMode,
      snapKeyTranslateMode,
      toggleQS,
      unlockToHome,
      wakeScreen,
    ]
  );

  const wallpaper = WALLPAPERS.find((w) => w.id === wallpaperId) ?? WALLPAPERS[0];
  const { timeStr, dateShortStr, weekdayShortStr, notifDateStr } = formatClock(now);
  const settingsSubPage = settingsStack[settingsStack.length - 1] ?? 'main';

  return (
    <OSContext.Provider
      value={{
        displayPower,
        isLocked,
        screenMode,
        unlockSeq,
        homePage,
        activeAppId,
        activeLaunchIconId,
        activeLaunchSlotKey,
        activeAppRect,
        appLaunchSeq,
        appClosing,
        appTransitionState,
        floatingAppId,
        openFolderId,
        openFolderRect,
        folderClosing,
        lockEditorOpen,
        lockEditorInitialTab,
        settingsStack,
        settingsSubPage,
        ccOpen,
        notifOpen,
        shadeDragType,
        shadeDragProgress,
        wifi,
        bluetooth,
        mobileData,
        airplane,
        flashlight,
        location,
        controls,
        wallet,
        autoRotate,
        dnd,
        oshare,
        quickShare,
        powerSave,
        darkMode,
        screenRecord,
        hotspot,
        nfc,
        cast,
        windowsLink,
        eyeComfort,
        refreshRate,
        brightness,
        autoBrightness,
        volume,
        ringVolume,
        notifVolume,
        alarmVolume,
        ringerMode,
        powerMode,
        vibrateOnRing,
        muteMediaInSilent,
        batteryLevel: 56,
        isCharging: true,
        mediaPlaying,
        mediaTrackIndex,
        mediaProgressSec,
        volumeHudVisible,
        volumeHudSlim,
        volumeHudExpanded,
        wallpaperId,
        wallpaper,
        homeWallpaperBlur,
        clockFont,
        lockClockLayout,
        lockClockHeight,
        lockClockWeight,
        lockClockColor,
        lockClockWidget,
        redOneEnabled,
        depthEffectEnabled,
        lockLeftShortcut,
        lockRightShortcut,
        aodEnabled,
        aodStyle,
        aodDisplayMode,
        aodShowDate,
        aodShowBattery,
        aodShowNotifications,
        aodShowContextual,
        aodSignatureText,
        aodSignatureColor,
        aodUnlockCount,
        iconStyle,
        iconTone,
        iconGradientPalette,
        iconSize,
        iconRadiusPct,
        iconLabelScale,
        systemFont,
        systemFontSize,
        systemFontWeight,
        fpAnimStyle,
        systemAccentColor,
        edgeLightingStyle,
        doubleTapToSleep,
        superPowerSave,
        showBatteryPct,
        galleryPhotos,
        notifications,
        recentTasks,
        toastMessage,
        screenshotFlash,
        snapKeyAction,
        snapKeyCameraMode,
        snapKeyTranslateMode,
        snapKeyHud,
        now,
        timerRunning: deadline !== null, timerRemainingSec, toggleTimer, resetTimer,
        timeStr,
        dateShortStr,
        weekdayShortStr,
        notifDateStr,
        setScreenMode,
        wakeScreen,
        sleepScreen,
        unlockToHome,
        lockScreen,
        togglePower,
        setHomePage,
        openApp,
        closeApp,
        finishCloseApp,
        setActiveLaunchSlotKey,
        setFloatingAppId,
        pushSettingsPage,
        popSettingsPage,
        setSettingsSubPage,
        openLockEditor,
        closeLockEditor,
        openFolder,
        closeFolder,
        setCcOpen,
        setNotifOpen,
        setShadeDrag,
        toggleQS,
        setBrightness,
        toggleAutoBrightness,
        setVolume,
        stepVolume,
        setRingVolume,
        setNotifVolume,
        setAlarmVolume,
        setVolumeHudSlim,
        setVolumeHudExpanded,
        dismissVolumeHud,
        setRingerMode,
        setPowerMode,
        setVibrateOnRing,
        setMuteMediaInSilent,
        setRefreshRate,
        toggleMediaPlay,
        stepMediaTrack,
        selectMediaTrack,
        seekMediaProgress,
        setWallpaperId,
        setHomeWallpaperBlur,
        setClockFont,
        setLockClockLayout,
        setLockClockHeight,
        setLockClockWeight,
        setLockClockColor,
        setLockClockWidget,
        setRedOneEnabled,
        setDepthEffectEnabled,
        setLockLeftShortcut,
        setLockRightShortcut,
        setAodEnabled,
        setAodStyle,
        setAodDisplayMode,
        setAodShowDate,
        setAodShowBattery,
        setAodShowNotifications,
        setAodShowContextual,
        setAodSignatureText,
        setAodSignatureColor,
        setIconStyle,
        setIconTone,
        setIconGradientPalette,
        setIconSize,
        setIconRadiusPct,
        setIconLabelScale,
        setSystemFont,
        setSystemFontSize,
        setSystemFontWeight,
        setFpAnimStyle,
        setSystemAccentColor,
        setEdgeLightingStyle,
        setDoubleTapToSleep,
        setSuperPowerSave,
        setShowBatteryPct,
        addGalleryPhoto,
        dismissNotification,
        clearAllNotifications,
        dismissRecent,
        clearAllRecents,
        showToast,
        setSnapKeyAction,
        setSnapKeyCameraMode,
        setSnapKeyTranslateMode,
        triggerSnapKey,
      }}
    >
      {children}
    </OSContext.Provider>
  );
};

export function useOS() {
  const ctx = useContext(OSContext);
  if (!ctx) throw new Error('useOS must be used within OSProvider');
  return ctx;
}
