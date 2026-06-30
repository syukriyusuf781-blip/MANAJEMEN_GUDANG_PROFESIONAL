import React from 'react';

export interface LogoSettings {
  url: string | null;
  x: number;
  y: number;
  scale: number;
  shape: 'circle' | 'rounded' | 'square';
  bgColor: string;
  size: number;
  width?: number;
  height?: number;
  cropLeft?: number;
  cropRight?: number;
  cropTop?: number;
  cropBottom?: number;
}

export const DEFAULT_LOGO_SETTINGS: LogoSettings = {
  url: null,
  x: 0,
  y: 0,
  scale: 1,
  shape: 'rounded',
  bgColor: '#ffffff',
  size: 126,
  width: 126,
  height: 126,
  cropLeft: 0,
  cropRight: 0,
  cropTop: 0,
  cropBottom: 0
};

export function DefaultAppleLogo({ className = "w-full h-full" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Apple Gradient */}
        <linearGradient id="appleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="50%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
        {/* Blue Arrow Gradient */}
        <linearGradient id="blueArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        {/* Orange Arrow Gradient */}
        <linearGradient id="orangeArrowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
        {/* Leaves Gradient */}
        <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* Apple Body */}
      <path
        d="M50 25C40 24 33 21 24 29C14 37 14 56 19 69C24 81 40 91 50 87C60 91 76 81 81 69C86 56 86 37 76 29C67 21 60 24 50 25Z"
        fill="url(#appleGrad)"
      />
      
      {/* Left Leaf */}
      <path
        d="M47 23C46 16 40 10 33 12C34 18 41 24 47 23Z"
        fill="url(#leafGrad)"
      />
      
      {/* Right Leaf (Main) */}
      <path
        d="M52 23C54 15 62 9 70 11C69 17 61 24 52 23Z"
        fill="url(#leafGrad)"
      />

      {/* Inner White circle to isolate the arrows */}
      <circle cx="50" cy="57" r="23" fill="white" />
      
      {/* Blue Arrow (Swooping Left-Down) */}
      <path
        d="M68 53C68 43 59 36 49 38C45 39 41 41 39 44L42 47L31 49L33 37L36 40C40 36 45 34 51 33C63 31 74 40 74 53H68Z"
        fill="url(#blueArrowGrad)"
      />
      
      {/* Orange Arrow (Swooping Right-Up) */}
      <path
        d="M32 58C32 68 41 75 51 73C55 72 59 70 61 67L58 64L69 62L67 74L64 71C60 75 55 77 49 78C37 80 26 71 26 58H32Z"
        fill="url(#orangeArrowGrad)"
      />
    </svg>
  );
}

interface GiziSyncLogoProps {
  settings?: LogoSettings;
  className?: string;
}

export default function GiziSyncLogo({ settings = DEFAULT_LOGO_SETTINGS, className = "" }: GiziSyncLogoProps) {
  const containerWidth = settings.width || settings.size || 42;
  const containerHeight = settings.height || settings.size || 42;

  const shapeClass = () => {
    switch (settings.shape) {
      case 'circle': return 'rounded-full';
      case 'square': return 'rounded-none';
      default: return 'rounded-xl';
    }
  };

  if (!settings.url) {
    return (
      <div 
        className={`flex items-center justify-center shrink-0 shadow-md ${className}`}
        style={{
          width: `${containerWidth}px`,
          height: `${containerHeight}px`,
          backgroundColor: settings.bgColor || 'transparent',
          borderRadius: settings.shape === 'circle' ? '50%' : settings.shape === 'square' ? '0px' : '12px'
        }}
      >
        <DefaultAppleLogo className="w-[85%] h-[85%] animate-fade-in" />
      </div>
    );
  }

  const cTop = settings.cropTop ?? 0;
  const cRight = settings.cropRight ?? 0;
  const cBottom = settings.cropBottom ?? 0;
  const cLeft = settings.cropLeft ?? 0;

  return (
    <div 
      className={`overflow-hidden flex items-center justify-center shrink-0 border border-slate-200/50 shadow-md relative ${className}`}
      style={{
        width: `${containerWidth}px`,
        height: `${containerHeight}px`,
        backgroundColor: settings.bgColor || '#ffffff',
        borderRadius: settings.shape === 'circle' ? '50%' : settings.shape === 'square' ? '0px' : '12px'
      }}
    >
      <img
        src={settings.url}
        alt="Logo Kustom GiziSync"
        className="max-w-none absolute object-cover"
        style={{
          width: '100%',
          height: '100%',
          transform: `translate(${settings.x}px, ${settings.y}px) scale(${settings.scale})`,
          clipPath: `inset(${cTop}% ${cRight}% ${cBottom}% ${cLeft}%)`,
          transition: 'transform 0.1s ease-out, clip-path 0.1s ease-out'
        }}
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
