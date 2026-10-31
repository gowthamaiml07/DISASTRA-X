import React, { useState, useEffect } from 'react';

interface AppLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  currentTheme?: string;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
  currentTheme
}) => {
  const [isSyncGlow, setIsSyncGlow] = useState<boolean>(false);

  useEffect(() => {
    let glowTimer: NodeJS.Timeout | null = null;
    const handleSync = () => {
      setIsSyncGlow(true);
      if (glowTimer) clearTimeout(glowTimer);
      glowTimer = setTimeout(() => setIsSyncGlow(false), 1400);
    };

    window.addEventListener('cfdt-data-sync-cycle', handleSync);
    return () => {
      if (glowTimer) clearTimeout(glowTimer);
      window.removeEventListener('cfdt-data-sync-cycle', handleSync);
    };
  }, []);

  const [activeTheme, setActiveTheme] = useState<string>(() => {
    if (currentTheme) return currentTheme;
    if (typeof document !== 'undefined') {
      return document.documentElement.getAttribute('data-theme') ||
        (document.documentElement.classList.contains('theme-light') ? 'light' : 'dark');
    }
    return 'dark';
  });

  useEffect(() => {
    if (currentTheme) {
      setActiveTheme(currentTheme);
    }
  }, [currentTheme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const updateThemeFromDom = () => {
      const domTheme = document.documentElement.getAttribute('data-theme') ||
        (document.documentElement.classList.contains('theme-light') ? 'light' : 'dark');
      setActiveTheme(domTheme);
    };
    updateThemeFromDom();
    const observer = new MutationObserver(updateThemeFromDom);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, []);

  const sizeMap = {
    sm: { box: 'w-8 h-8', icon: 'w-4 h-4', title: 'text-sm sm:text-base', badge: 'text-[9px]' },
    md: { box: 'w-10 h-10', icon: 'w-5 h-5', title: 'text-lg', badge: 'text-[10px]' },
    lg: { box: 'w-12 h-12', icon: 'w-6 h-6', title: 'text-xl', badge: 'text-[11px]' }
  };

  const currentSize = sizeMap[size];

  // Robust theme determination: prioritize activeTheme, fallback to DOM data-theme attribute
  const isLight =
    activeTheme === 'light' ||
    (typeof document !== 'undefined' &&
      (document.documentElement.getAttribute('data-theme') === 'light' ||
        document.documentElement.classList.contains('theme-light')));

  return (
    <div className={`flex items-center space-x-2.5 sm:space-x-3 select-none ${className}`}>
      {/* High-Tech Vector Logo Badge */}
      <div className={`relative ${currentSize.box} rounded-xl bg-zinc-900 p-[1.5px] border border-zinc-800 shrink-0 group hover:border-red-500/80 transition-colors duration-200 shadow-sm`}>
        <div className="w-full h-full bg-black rounded-[10px] flex items-center justify-center relative overflow-hidden">
          {/* Background Grid Accent */}
          <div className="absolute inset-0 bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:6px_6px] opacity-60" />
          
          {/* Subtle Crimson Pulse */}
          <div className="absolute inset-0 rounded-full border border-red-500/20 animate-ping opacity-20" />

          {/* SVG Vector Logo Emblem */}
          <svg
            className={`${currentSize.icon} text-zinc-100 relative z-10`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Digital Twin Shield Outer Contour */}
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" className="stroke-zinc-400" />
            {/* Wave Lines Inside with Crimson Highlight */}
            <path d="M7 12c1.5-1 3.5-1 5 0s3.5 1 5 0" className="stroke-zinc-300" strokeWidth="1.5" />
            <path d="M7 15c1.5-1 3.5-1 5 0s3.5 1 5 0" className="stroke-red-500" strokeWidth="1.5" />
            {/* AI Node Pulse Point */}
            <circle cx="12" cy="8" r="1.5" className="fill-red-500 stroke-none" />
          </svg>
        </div>

        {/* Live Status Pulse Dot (Crimson Alert Indicator) */}
        <span className="absolute -top-1 -right-1 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500 border border-black"></span>
        </span>
      </div>

      {/* High-Tech Branding Typography */}
      {showText && (
        <div className="flex flex-col justify-center min-w-0">
          <div className="flex items-center space-x-1.5 leading-none whitespace-nowrap">
            <span
              style={{
                color: isLight ? '#0B1220' : '#FFFFFF'
              }}
              className={`${currentSize.title} font-black tracking-tight font-sans text-[#0B1220] dark:text-white select-text`}
            >
              DISASTRA-X
            </span>
            <span
              className={`font-mono font-bold px-1.5 py-0.5 rounded-full ${currentSize.badge} tracking-wider uppercase bg-red-600 !text-white border border-red-500 shadow-sm shrink-0`}
            >
              AI GeoGuard
            </span>
          </div>
          <div className="flex items-center space-x-1.5 mt-1 whitespace-nowrap">
            <span
              style={{ color: isLight ? '#475569' : '#CBD5E1' }}
              className="text-slate-600 dark:text-slate-300 text-[10px] font-mono tracking-widest uppercase font-bold shrink-0"
            >
              CFDT //
            </span>
            <span
              style={{ color: isLight ? '#DC2626' : '#F87171' }}
              className="text-red-600 dark:text-red-400 font-mono text-[10px] font-bold uppercase tracking-wide truncate"
            >
              LIVE DIGITAL MESH
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
