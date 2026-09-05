import React, { useState, useEffect } from 'react';

interface AppLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export const AppLogo: React.FC<AppLogoProps> = ({
  className = '',
  size = 'md',
  showText = true
}) => {
  const [isSyncGlow, setIsSyncGlow] = useState<boolean>(false);

  useEffect(() => {
    const handleSync = () => {
      setIsSyncGlow(true);
      const timer = setTimeout(() => setIsSyncGlow(false), 1400);
      return () => clearTimeout(timer);
    };

    window.addEventListener('cfdt-data-sync-cycle', handleSync);
    return () => window.removeEventListener('cfdt-data-sync-cycle', handleSync);
  }, []);

  const sizeMap = {
    sm: { box: 'w-8 h-8', icon: 'w-4 h-4', title: 'text-sm', badge: 'text-[9px]' },
    md: { box: 'w-10 h-10', icon: 'w-5 h-5', title: 'text-lg', badge: 'text-[10px]' },
    lg: { box: 'w-12 h-12', icon: 'w-6 h-6', title: 'text-xl', badge: 'text-[11px]' }
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center space-x-3 select-none ${className}`}>
      {/* High-Tech Vector Logo Badge */}
      <div className={`relative ${currentSize.box} rounded-xl bg-gradient-to-br from-[#004E72] via-[#092634] to-[#FF6E42] p-[1.5px] shadow-lg shadow-[#092634]/60 shrink-0 group hover:scale-105 transition-transform duration-200`}>
        <div className="w-full h-full bg-[#061a24] rounded-[10.5px] flex items-center justify-center relative overflow-hidden">
          {/* Background Digital Twin Radar Mesh Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#004E72_1px,transparent_1px)] [background-size:6px_6px] opacity-40" />
          
          {/* Animated Sweeping Radar Ring */}
          <div className="absolute inset-0 rounded-full border border-[#FF6E42]/40 animate-ping opacity-30" />

          {/* SVG Vector Logo Emblem */}
          <svg
            className={`${currentSize.icon} text-[#38b4f0] relative z-10`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Digital Twin Shield Outer Contour */}
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" className="stroke-[#004E72]" />
            {/* Hydrodynamic Wave Lines Inside */}
            <path d="M7 12c1.5-1 3.5-1 5 0s3.5 1 5 0" className="stroke-[#38b4f0]" strokeWidth="1.5" />
            <path d="M7 15c1.5-1 3.5-1 5 0s3.5 1 5 0" className="stroke-[#FF6E42]" strokeWidth="1.5" />
            {/* AI Node Pulse Point */}
            <circle cx="12" cy="8" r="1.5" className="fill-[#FF6E42] stroke-none" />
          </svg>
        </div>

        {/* Live Status Pulse Dot (Orange Alert Indicator) */}
        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF6E42] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#FF6E42] border border-[#061a24]"></span>
        </span>
      </div>

      {/* High-Tech Branding Typography */}
      {showText && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center space-x-2 leading-none">
            <span className={`${currentSize.title} font-black tracking-tight text-[#F9F9F9] font-sans`}>
              DISASTER-X
            </span>
            <span
              className={`font-mono font-bold px-2 py-0.5 rounded-full ${currentSize.badge} tracking-wider uppercase transition-all duration-700 ease-out ${
                isSyncGlow
                  ? 'bg-[#FF6E42] text-white border border-[#ff8a65] shadow-[0_0_12px_rgba(255,110,66,0.6)] scale-[1.04]'
                  : 'bg-[#004E72] text-[#F9F9F9] border border-[#144d67]'
              }`}
            >
              AI GeoGuard
            </span>
          </div>
          <div className="flex items-center space-x-1.5 mt-1">
            <span className="text-[#38b4f0] text-[10px] font-mono tracking-widest uppercase font-bold">
              CFDT //
            </span>
            <span className="text-[#FF6E42] font-mono text-[10px] font-extrabold uppercase tracking-wide">
              LIVE DIGITAL MESH
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
