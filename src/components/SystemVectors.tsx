import React from 'react';
import { APK_VECTORS } from '../data/apkVectors';

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  className?: string;
}

// Renders real extracted Android VectorDrawable from SystemUI.apk / Settings.apk when available
export const ApkVectorIcon: React.FC<{
  apkKey: string;
  size?: number;
  color?: string;
  preserveColors?: boolean;
}> = ({ apkKey, size = 24, color = 'currentColor', preserveColors = false }) => {
  const vec = APK_VECTORS[apkKey];
  if (!vec) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${vec.w} ${vec.h}`}
      fill="none"
      style={{ display: 'block', flexShrink: 0 }}
    >
      {vec.paths.map((p, i) => {
        const fill = preserveColors && p.fill ? p.fill : p.stroke && !p.fill ? 'none' : color;
        const stroke = preserveColors && p.stroke ? p.stroke : p.stroke ? color : undefined;
        return (
          <path
            key={i}
            d={p.d}
            fill={fill}
            stroke={stroke}
            strokeWidth={p.sw}
            fillRule={p.evenOdd ? 'evenodd' : undefined}
            clipRule={p.evenOdd ? 'evenodd' : undefined}
          />
        );
      })}
    </svg>
  );
};

// Exact ColorOS 17 QS Tile & System Icons (combining real APK vectors + exact matched SystemUI silhouettes from 04_control_center.png & 07_control_center_p2.png)
export const SystemIcon: React.FC<IconProps> = ({ name, size = 24, color = '#ffffff', className }) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    className,
    style: { display: 'block', flexShrink: 0 } as React.CSSProperties,
  };

  switch (name) {
    // Exact ColorOS 17 Auto-Brightness Sun + "A" official extracted APK vector (live_adb_cc.png!)
    case 'brightnessAuto':
      return <ApkVectorIcon apkKey="qs_brightness" size={size} color={color} />;

    // Exact ColorOS 17 NFC rounded square with crisp inverted N wave cutout (live_adb_cc.png R4C4!)
    case 'nfc':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.5 3.2H18.5C19.77 3.2 20.8 4.23 20.8 5.5V18.5C20.8 19.77 19.77 20.8 18.5 20.8H5.5C4.23 20.8 3.2 19.77 3.2 18.5V5.5C3.2 4.23 4.23 3.2 5.5 3.2ZM8.3 7.1C7.64 7.1 7.1 7.64 7.1 8.3V16.1C7.1 16.65 7.55 17.1 8.1 17.1C8.65 17.1 9.1 16.65 9.1 16.1V10.6L14.55 16.55C14.88 16.92 15.38 17.07 15.86 16.95C16.47 16.8 16.9 16.25 16.9 15.62V7.9C16.9 7.35 16.45 6.9 15.9 6.9C15.35 6.9 14.9 7.35 14.9 7.9V13.4L9.45 7.45C9.15 7.22 8.74 7.1 8.3 7.1Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 crisp Media Controls (live_adb_cc.png — no solid background circle bug!)
    case 'mediaPrev':
      return (
        <svg {...common}>
          <rect x="4.5" y="5.5" width="2.4" height="13" rx="1.2" fill={color} />
          <path d="M18.3 6.2C19.1 5.7 20 6.3 20 7.2V16.8C20 17.7 19.1 18.3 18.3 17.8L10.2 12.9C9.5 12.5 9.5 11.5 10.2 11.1L18.3 6.2Z" fill={color} />
        </svg>
      );
    case 'mediaPlay':
      return (
        <svg {...common}>
          <path d="M7.2 5.4C7.2 4.4 8.3 3.8 9.2 4.3L19.4 10.9C20.2 11.4 20.2 12.6 19.4 13.1L9.2 19.7C8.3 20.2 7.2 19.6 7.2 18.6V5.4Z" fill={color} />
        </svg>
      );
    case 'mediaPause':
      return (
        <svg {...common}>
          <rect x="6" y="4.5" width="4.4" height="15" rx="1.6" fill={color} />
          <rect x="13.6" y="4.5" width="4.4" height="15" rx="1.6" fill={color} />
        </svg>
      );
    case 'mediaNext':
      return (
        <svg {...common}>
          <path d="M5.7 6.2C4.9 5.7 4 6.3 4 7.2V16.8C4 17.7 4.9 18.3 5.7 17.8L13.8 12.9C14.5 12.5 14.5 11.5 13.8 11.1L5.7 6.2Z" fill={color} />
          <rect x="17.1" y="5.5" width="2.4" height="13" rx="1.2" fill={color} />
        </svg>
      );

    // Exact ColorOS 17 plump Crescent Moon DND icon (live_adb_cc.png R2C3!)
    case 'dnd':
      return (
        <svg {...common}>
          <path
            d="M12.9 3.2C8.0 3.5 4.2 7.6 4.2 12.6C4.2 17.7 8.4 21.8 13.5 21.8C16.7 21.8 19.5 20.1 21.1 17.6C16.4 17.8 12.6 14.0 12.6 9.3C12.6 7.0 13.4 4.9 14.8 3.3C14.2 3.2 13.5 3.16 12.9 3.2Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 Spoked Gear Settings button (04_control_center.png top-right!)
    case 'settingsGear':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="6.4" stroke={color} strokeWidth="2.1" />
          <circle cx="12" cy="12" r="2.2" fill={color} />
          <path
            d="M12 2.4V5.2M12 18.8V21.6M2.4 12H5.2M18.8 12H21.6M5.2 5.2L7.2 7.2M16.8 16.8L18.8 18.8M18.8 5.2L16.8 7.2M7.2 16.8L5.2 18.8M12 12L12 6.2M12 12L17 15M12 12L7 15"
            stroke={color}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'wifi':
      return (
        <svg {...common}>
          <path
            d="M2.2 8.7C7.6 3.9 16.4 3.9 21.8 8.7"
            stroke={color}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M5.6 12.4C9.2 9.2 14.8 9.2 18.4 12.4"
            stroke={color}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M9.1 16C10.8 14.6 13.2 14.6 14.9 16"
            stroke={color}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <circle cx="12" cy="19.3" r="1.7" fill={color} />
        </svg>
      );

    case 'bluetooth':
      return (
        <svg {...common}>
          <path
            d="M7 7.5L17 16.5L12 20.5V3.5L17 7.5L7 16.5"
            stroke={color}
            strokeWidth="2.0"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'mobileData':
      return (
        <svg {...common}>
          <path
            d="M8.8 19.2V4.8M8.8 4.8L4.6 9.2"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.2 4.8V19.2M15.2 19.2L19.4 14.8"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'ring':
      return (
        <svg {...common}>
          <path
            d="M12 3.2C8.7 3.2 6.3 5.8 6.3 9.2V13.4L4.7 15.6C4.4 16 4.7 16.6 5.2 16.6H18.8C19.3 16.6 19.6 16 19.3 15.6L17.7 13.4V9.2C17.7 5.8 15.3 3.2 12 3.2Z"
            fill={color}
          />
          <path d="M9.6 18C10.1 19.3 11 20 12 20C13 20 13.9 19.3 14.4 18H9.6Z" fill={color} />
        </svg>
      );

    case 'vibrate':
      return (
        <svg {...common}>
          <rect x="8.2" y="4.5" width="7.6" height="15" rx="1.8" fill={color} />
          <path d="M5.2 8.2V15.8M2.8 10V14M18.8 8.2V15.8M21.2 10V14" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'silent':
      return (
        <svg {...common}>
          <path
            d="M12 3.2C9.6 3.2 7.6 4.7 6.8 6.9L17.7 15.8L19.1 15.8C19.5 15.8 19.8 15.3 19.5 14.9L17.8 12.9V9.1C17.8 5.8 15.3 3.2 12 3.2Z"
            fill={color}
          />
          <path
            d="M6.2 9.9V13.2L4.6 15.3C4.3 15.7 4.6 16.3 5.1 16.3H14.1L6.2 9.9Z"
            fill={color}
          />
          <path d="M9.6 17.8C10.1 19 11 19.7 12 19.7C13 19.7 13.9 19 14.4 17.8H9.6Z" fill={color} />
          <path d="M4.0 4.4L19.8 19.8" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    // Exact ColorOS 17 Flashlight with cap split & hollow switch cutout (live_adb_cc.png R1C1!)
    case 'flashlight':
      return (
        <svg {...common}>
          <rect x="7.2" y="3.0" width="9.6" height="2.6" rx="1.1" fill={color} />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.4 6.8H16.6L14.8 10.2V19.6C14.8 20.4 14.2 21.0 13.4 21.0H10.6C9.8 21.0 9.2 20.4 9.2 19.6V10.2L7.4 6.8ZM12 11.4C11.35 11.4 10.85 11.9 10.85 12.55V14.45C10.85 15.1 11.35 15.6 12 15.6C12.65 15.6 13.15 15.1 13.15 14.45V12.55C13.15 11.9 12.65 11.4 12 11.4Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 Location Pin with clean evenodd hole (live_adb_cc.png R1C2!)
    case 'location':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2.4C7.7 2.4 4.3 5.8 4.3 10.1C4.3 15.2 10.6 20.8 11.35 21.45C11.72 21.78 12.28 21.78 12.65 21.45C13.4 20.8 19.7 15.2 19.7 10.1C19.7 5.8 16.3 2.4 12 2.4ZM12 7.2C10.4 7.2 9.1 8.5 9.1 10.1C9.1 11.7 10.4 13.0 12 13.0C13.6 13.0 14.9 11.7 14.9 10.1C14.9 8.5 13.6 7.2 12 7.2Z"
            fill={color}
          />
        </svg>
      );

    case 'airplane':
      return (
        <svg {...common}>
          <path
            d="M21 15.4V13.4L13.7 8.9V4.0C13.7 3.0 12.95 2.2 12 2.2C11.05 2.2 10.3 3.0 10.3 4.0V8.9L3 13.4V15.4L10.3 13.2V18.0L8.1 19.6V21.2L12 20.0L15.9 21.2V19.6L13.7 18.0V13.2L21 15.4Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 Home Device Controls House with hollow doorway (live_adb_cc.png R1C4!)
    case 'controls':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M11.2 3.3C11.67 2.9 12.33 2.9 12.8 3.3L20.8 10.1C21.45 10.65 21.05 11.7 20.2 11.7H18.7V19.4C18.7 20.2 18.05 20.8 17.25 20.8H6.75C5.95 20.8 5.3 20.2 5.3 19.4V11.7H3.8C2.95 11.7 2.55 10.65 3.2 10.1L11.2 3.3ZM10.2 14.8C10.2 14.2 10.65 13.75 11.25 13.75H12.75C13.35 13.75 13.8 14.2 13.8 14.8V20.8H10.2V14.8Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 Wallet with top flap & subtle right clasp dot (live_adb_cc.png R2C1!)
    case 'wallet':
      return (
        <svg {...common}>
          <path d="M5.6 6.2V5.3C5.6 4.2 6.5 3.4 7.6 3.4H16.4C17.4 3.4 18.2 4.1 18.3 5.0H7.5C6.7 5.0 6.1 5.5 5.6 6.2Z" fill={color} fillOpacity="0.88" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.2 8.4C3.2 7.0 4.3 5.9 5.7 5.9H18.3C19.7 5.9 20.8 7.0 20.8 8.4V17.4C20.8 18.8 19.7 19.9 18.3 19.9H5.7C4.3 19.9 3.2 18.8 3.2 17.4V8.4ZM16.8 11.7C16.0 11.7 15.4 12.3 15.4 13.0C15.4 13.7 16.0 14.3 16.8 14.3C17.6 14.3 18.2 13.7 18.2 13.0C18.2 12.3 17.6 11.7 16.8 11.7Z"
            fill={color}
          />
        </svg>
      );

    // Exact ColorOS 17 Auto-Rotate tilted phone + tight curved dual arrows (live_adb_cc.png R2C2!)
    case 'autoRotate':
      return (
        <svg {...common}>
          <rect
            x="8.2"
            y="6.0"
            width="7.6"
            height="12.0"
            rx="1.8"
            transform="rotate(-42 12 12)"
            fill={color}
          />
          <path d="M14.4 4.2C17.5 5.1 19.8 7.9 19.9 11.3" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
          <path d="M18.1 9.5L19.9 11.8L21.5 9.4" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.6 19.8C6.5 18.9 4.2 16.1 4.1 12.7" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
          <path d="M5.9 14.5L4.1 12.2L2.5 14.6" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // Exact ColorOS 17 OnePlus Share 3 concentric open-bottom rings + center dot (live_adb_cc.png R2C4!)
    case 'oshare':
      return (
        <svg {...common}>
          <circle cx="12" cy="12.6" r="2.1" fill={color} />
          <path d="M8.3 16.1C6.4 14.1 6.4 10.9 8.3 8.9C10.3 6.9 13.7 6.9 15.7 8.9C17.6 10.9 17.6 14.1 15.7 16.1" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
          <path d="M5.5 18.9C2.0 15.4 2.0 9.6 5.5 6.1C9.1 2.5 14.9 2.5 18.5 6.1C22.0 9.6 22.0 15.4 18.5 18.9" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
        </svg>
      );

    // Exact ColorOS 17 Media Audio Output icon (live_adb_cc.png Media top-right!)
    case 'audioCast':
      return (
        <svg {...common}>
          <circle cx="12" cy="11.5" r="2.0" fill={color} />
          <path d="M8.6 14.8C6.8 13.0 6.8 10.0 8.6 8.2C10.5 6.3 13.5 6.3 15.4 8.2C17.2 10.0 17.2 13.0 15.4 14.8" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M5.8 17.6C2.4 14.2 2.4 8.8 5.8 5.4C9.2 2.0 14.8 2.0 18.2 5.4C21.6 8.8 21.6 14.2 18.2 17.6" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 14.6L9.1 20.0H14.9L12 14.6Z" fill={color} />
        </svg>
      );

    // Exact Google/ColorOS 17 Quick Share interlocking circular arrows (live_adb_cc.png R3C1!)
    case 'quickShare':
      return (
        <svg {...common}>
          <path
            d="M5.2 9.6C6.2 6.5 9.0 4.3 12.3 4.3C16.2 4.3 19.4 7.3 19.7 11.1"
            stroke={color}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          <path
            d="M18.8 14.4C17.8 17.5 15.0 19.7 11.7 19.7C7.8 19.7 4.6 16.7 4.3 12.9"
            stroke={color}
            strokeWidth="2.0"
            strokeLinecap="round"
          />
          <path d="M6.2 9.8H14.6L12.1 7.3" stroke={color} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.8 14.2H9.4L11.9 16.7" stroke={color} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    // Exact ColorOS 17 Hollow Battery Power Saving icon (live_adb_cc.png R3C2!)
    case 'powerSave':
      return (
        <svg {...common}>
          <rect x="3.0" y="6.8" width="15.8" height="10.4" rx="2.8" stroke={color} strokeWidth="2.1" />
          <rect x="20.0" y="9.8" width="1.9" height="4.4" rx="0.95" fill={color} />
        </svg>
      );

    // Exact ColorOS 17 Dark Mode split contrast circle (live_adb_cc.png R3C3!)
    case 'darkMode':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.6" stroke={color} strokeWidth="2.2" />
          <path d="M12 3.4A8.6 8.6 0 0 1 12 20.6Z" fill={color} />
        </svg>
      );

    // Exact ColorOS 17 Screenshot Scissors inside crop bracket frame (live_adb_cc.png R3C4!)
    case 'screenshot':
      return (
        <svg {...common}>
          <path d="M4.2 12.5V6.2C4.2 5.0 5.1 4.1 6.3 4.1H17.7C18.9 4.1 19.8 5.0 19.8 6.2V12.5" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
          <circle cx="8.2" cy="17.2" r="2.3" stroke={color} strokeWidth="1.9" />
          <circle cx="15.8" cy="17.2" r="2.3" stroke={color} strokeWidth="1.9" />
          <path d="M9.6 15.2L15.6 7.4M14.4 15.2L8.4 7.4" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    // Exact ColorOS 17 Screen Record solid camera with crisp circular lens cutout (live_adb_cc.png R4C1!)
    case 'screenRecord':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.4 6.5H14.4C15.7 6.5 16.8 7.6 16.8 8.9V15.1C16.8 16.4 15.7 17.5 14.4 17.5H5.4C4.1 17.5 3.0 16.4 3.0 15.1V8.9C3.0 7.6 4.1 6.5 5.4 6.5ZM9.9 9.7C8.6 9.7 7.6 10.7 7.6 12.0C7.6 13.3 8.6 14.3 9.9 14.3C11.2 14.3 12.2 13.3 12.2 12.0C12.2 10.7 11.2 9.7 9.9 9.7Z"
            fill={color}
          />
          <path d="M17.2 10.2L21.0 7.9V16.1L17.2 13.8V10.2Z" fill={color} />
        </svg>
      );

    // Exact ColorOS 17 Hotspot dome base + 2 curved Wi-Fi arcs (live_adb_cc.png R4C2!)
    case 'hotspot':
      return (
        <svg {...common}>
          <path d="M4.6 18.2H19.4C20.2 18.2 20.8 17.5 20.6 16.7C20.1 14.8 18.5 13.6 16.5 13.6H7.5C5.5 13.6 3.9 14.8 3.4 16.7C3.2 17.5 3.8 18.2 4.6 18.2Z" fill={color} />
          <path d="M8.5 10.8C10.4 9.0 13.6 9.0 15.5 10.8" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
          <path d="M5.6 7.8C9.1 4.5 14.9 4.5 18.4 7.8" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    // Exact ColorOS 17 Calculator bold 2x2 math symbols (live_adb_cc.png R4C3!)
    case 'calculator':
      return (
        <svg {...common}>
          <path d="M7.5 4.8V10.2M4.8 7.5H10.2" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14.0 7.5H19.4" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M5.3 14.3L9.7 18.7M9.7 14.3L5.3 18.7" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M14.0 14.9H19.4M14.0 18.1H19.4" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'cast':
      return (
        <svg {...common}>
          <rect x="3.5" y="5" width="17" height="11.5" rx="2.2" stroke={color} strokeWidth="1.9" />
          <path d="M9 19.5L12 15.5L15 19.5H9Z" fill={color} />
        </svg>
      );

    case 'lockScreen':
      return (
        <svg {...common}>
          <rect x="5.5" y="10.5" width="13" height="9.5" rx="2.6" fill={color} />
          <path d="M8.5 10.5V7.8C8.5 5.8 10 4.2 12 4.2C14 4.2 15.5 5.8 15.5 7.8V10.5" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'windowsLink':
      return (
        <svg {...common}>
          <rect x="3.5" y="7" width="6.2" height="11.5" rx="1.4" fill={color} />
          <path d="M11.5 9.5C11.5 8.6 12.2 8 13 8H19.5C20.3 8 21 8.6 21 9.5V15.5H11.5V9.5Z" fill={color} />
          <rect x="10.5" y="16.8" width="11.5" height="1.7" rx="0.8" fill={color} />
        </svg>
      );

    case 'qrScanner':
      return (
        <svg {...common}>
          <rect x="4" y="4" width="6" height="6" rx="1" stroke={color} strokeWidth="1.9" />
          <rect x="14" y="4" width="6" height="6" rx="1" stroke={color} strokeWidth="1.9" />
          <rect x="4" y="14" width="6" height="6" rx="1" stroke={color} strokeWidth="1.9" />
          <rect x="14" y="14" width="2.4" height="2.4" fill={color} />
          <rect x="17.6" y="17.6" width="2.4" height="2.4" fill={color} />
          <rect x="17.6" y="14" width="2.4" height="2.4" fill={color} />
          <rect x="14" y="17.6" width="2.4" height="2.4" fill={color} />
        </svg>
      );

    case 'eyeComfort':
      return (
        <svg {...common}>
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M2.5 12.8C4.6 8.6 8.0 6.6 12 6.6C16.0 6.6 19.4 8.6 21.5 12.8C19.4 17.0 16.0 19.0 12 19.0C8.0 19.0 4.6 17.0 2.5 12.8ZM12 9.4C10.1 9.4 8.6 10.9 8.6 12.8C8.6 14.7 10.1 16.2 12 16.2C13.9 16.2 15.4 14.7 15.4 12.8C15.4 10.9 13.9 9.4 12 9.4Z"
            fill={color}
          />
          <circle cx="12" cy="12.8" r="1.5" fill={color} />
          <path d="M12 3.2V5.0M7.2 4.4L8.2 5.9M16.8 4.4L15.8 5.9" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'brightness':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.8" fill={color} />
          <path
            d="M12 2.6V5.0M12 19.0V21.4M2.6 12H5.0M19.0 12H21.4M5.4 5.4L7.1 7.1M16.9 16.9L18.6 18.6M18.6 5.4L16.9 7.1M7.1 16.9L5.4 18.6"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'volume':
      return (
        <svg {...common}>
          <path d="M4.6 9.3H8.6L14.2 4.6V19.4L8.6 14.7H4.6C3.9 14.7 3.4 14.2 3.4 13.5V10.5C3.4 9.8 3.9 9.3 4.6 9.3Z" fill={color} />
          <path d="M17.0 9.0C18.4 10.6 18.4 13.4 17.0 15.0" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );

    case 'volumeMute':
      return (
        <svg {...common}>
          <path d="M5 9.5H8.8L13.8 5.2V18.8L8.8 14.5H5C4.4 14.5 4 14.1 4 13.5V10.5C4 9.9 4.4 9.5 5 9.5Z" fill={color} />
          <path d="M16.5 9.5L20.5 14.5M20.5 9.5L16.5 14.5" stroke={color} strokeWidth="2.0" strokeLinecap="round" />
        </svg>
      );

    case 'editPencil':
      return (
        <svg {...common}>
          <path
            d="M15.4 5.2L18.8 8.6L8.4 19H5V15.6L15.4 5.2Z"
            fill={color}
          />
        </svg>
      );

    case 'musicNote':
      return (
        <svg {...common}>
          <path
            d="M10 17.5C10 18.9 8.7 20 7.1 20C5.5 20 4.2 18.9 4.2 17.5C4.2 16.1 5.5 15 7.1 15C7.9 15 8.6 15.3 9.1 15.7V6.6L18.5 4.5V14.8C18.5 16.2 17.2 17.3 15.6 17.3C14 17.3 12.7 16.2 12.7 14.8C12.7 13.4 14 12.3 15.6 12.3C16.3 12.3 17 12.5 17.5 12.9V7.5L10 9.2V17.5Z"
            fill={color}
          />
        </svg>
      );

    case 'gemini':
      return (
        <svg {...common}>
          <path
            d="M12 2.5C12.7 7.6 16.4 11.3 21.5 12C16.4 12.7 12.7 16.4 12 21.5C11.3 16.4 7.6 12.7 2.5 12C7.6 11.3 11.3 7.6 12 2.5Z"
            fill={color}
          />
        </svg>
      );

    case 'cameraSimple':
      return (
        <svg {...common}>
          <path
            d="M9 5.2L7.6 7H5.4C4.1 7 3 8.1 3 9.4V17.4C3 18.7 4.1 19.8 5.4 19.8H18.6C19.9 19.8 21 18.7 21 17.4V9.4C21 8.1 19.9 7 18.6 7H16.4L15 5.2H9Z"
            fill={color}
          />
          <circle cx="12" cy="13.2" r="3.4" fill="rgba(26,28,44,0.68)" />
        </svg>
      );

    case 'snowCloud':
      return (
        <svg {...common}>
          <path
            d="M6.8 14.8H17.6C19.7 14.8 21.3 13.2 21.3 11.2C21.3 9.3 19.8 7.8 18 7.7C17.3 5.2 15 3.4 12.2 3.4C9.1 3.4 6.6 5.8 6.3 8.8C4.4 9.1 3 10.7 3 12.6C3 13.9 4.7 14.8 6.8 14.8Z"
            fill={color}
          />
          <circle cx="8.5" cy="18.2" r="1.2" fill={color} />
          <circle cx="12.2" cy="19.6" r="1.2" fill={color} />
          <circle cx="15.8" cy="18.2" r="1.2" fill={color} />
        </svg>
      );

    case 'notifBellSettings':
      return (
        <svg {...common}>
          <path
            d="M11.4 3.5C8.2 3.5 5.8 6 5.8 9.2V13.2L4.3 15.2C4 15.6 4.3 16.2 4.8 16.2H18C18.5 16.2 18.8 15.6 18.5 15.2L17 13.2V11.8"
            fill={color}
          />
          <path d="M9.2 17.5C9.7 18.7 10.5 19.4 11.4 19.4C12.3 19.4 13.1 18.7 13.6 17.5H9.2Z" fill={color} />
          <circle cx="17.5" cy="7.2" r="3.1" stroke={color} strokeWidth="1.7" fill="rgba(20,24,42,0.8)" />
          <circle cx="17.5" cy="7.2" r="1.1" fill={color} />
        </svg>
      );

    case 'gallery':
      return (
        <svg {...common}>
          <rect x="3.5" y="4.5" width="17" height="15" rx="3" stroke={color} strokeWidth="1.9" />
          <circle cx="8.8" cy="9.4" r="1.6" fill={color} />
          <path d="M4.2 17L9.4 12.2L13.2 15.6L16 13.2L19.8 17" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.9" />
          <path d="M12 7.5V12L15.2 14.2" stroke={color} strokeWidth="2.0" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'mic':
      return (
        <svg {...common}>
          <rect x="9" y="3.5" width="6" height="10.5" rx="3" fill={color} />
          <path d="M6.2 11.8C6.2 15 8.8 17.4 12 17.4C15.2 17.4 17.8 15 17.8 11.8M12 17.4V20.5M9 20.5H15" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'compass':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth="1.9" />
          <path d="M15.4 8.6L13.5 13.5L8.6 15.4L10.5 10.5L15.4 8.6Z" fill={color} />
        </svg>
      );

    default:
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" stroke={color} strokeWidth="2" />
        </svg>
      );
  }
};
