import React from 'react';

interface ResQEmblemProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  pulseGlow?: boolean;
}

export const ResQEmblem: React.FC<ResQEmblemProps> = ({
  className = '',
  size = 'md',
  pulseGlow = true
}) => {
  const sizeMap = {
    xs: 'w-5 h-5',
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const selectedSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`relative ${selectedSize} shrink-0 select-none ${className}`}>
      {/* Outer Neon Aura Glow */}
      {pulseGlow && (
        <div className="absolute -inset-0.5 bg-gradient-to-tr from-cyan-400 via-sky-500 to-orange-500 rounded-full blur-[2px] opacity-75 animate-pulse" />
      )}

      {/* Emblem SVG Container */}
      <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center relative overflow-hidden border border-cyan-400/40 shadow-inner">
        <svg
          className="w-full h-full relative z-10"
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Outer Glowing Crescent Gradient */}
            <linearGradient id="resqNeonRing" x1="20" y1="180" x2="180" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#00f0ff" />
              <stop offset="45%" stopColor="#0284c7" />
              <stop offset="70%" stopColor="#ea580c" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>

            {/* Wave Gradient */}
            <linearGradient id="resqWaveNeon" x1="100" y1="110" x2="100" y2="195" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0ea5e9" />
              <stop offset="50%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#082f49" />
            </linearGradient>

            {/* AI Brain Speech Bubble Gradient */}
            <linearGradient id="resqBrainNeon" x1="30" y1="30" x2="95" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>

            {/* Rock Mountain Gradient */}
            <linearGradient id="resqRockNeon" x1="120" y1="110" x2="190" y2="190" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#090d16" />
            </linearGradient>

            {/* Soft Glow */}
            <filter id="resqEmblemGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Deep Dark Space Background */}
          <circle cx="100" cy="100" r="96" fill="#030712" />

          {/* Glowing Outer Circular Crescent Ring */}
          <circle
            cx="100"
            cy="100"
            r="88"
            stroke="url(#resqNeonRing)"
            strokeWidth="5"
            strokeLinecap="round"
            filter="url(#resqEmblemGlow)"
          />

          {/* Orange Top-Right Crescent Arc Accent */}
          <path
            d="M 120 18 A 88 88 0 0 1 188 120"
            stroke="#fb923c"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.9"
          />

          {/* Mountain Rock on Right */}
          <path
            d="M 110 165 L 135 110 L 155 105 L 185 145 L 180 180 L 130 185 Z"
            fill="url(#resqRockNeon)"
            stroke="#0284c7"
            strokeWidth="1.5"
          />

          {/* Dynamic Swirling Flood Waves at Bottom & Left */}
          <path
            d="M 15 115 Q 35 155 70 160 Q 105 165 140 148 Q 170 135 185 150 Q 150 190 100 192 Q 40 192 18 140 Z"
            fill="url(#resqWaveNeon)"
            opacity="0.95"
          />

          {/* Wave Crest Highlights & Foam Lines */}
          <path
            d="M 22 125 C 45 165 95 168 150 145 C 130 165 80 180 30 150"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 35 105 Q 45 140 90 152 Q 130 160 165 142"
            stroke="#67e8f9"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Water Splash Droplets */}
          <circle cx="45" cy="118" r="2.5" fill="#38bdf8" />
          <circle cx="55" cy="135" r="2" fill="#67e8f9" />
          <circle cx="70" cy="142" r="2" fill="#bae6fd" />
          <circle cx="105" cy="138" r="1.8" fill="#38bdf8" />
          <circle cx="115" cy="128" r="2.2" fill="#67e8f9" />

          {/* RESCUER SILHOUETTE (On Rock Ledge, Reaching Down) */}
          <circle cx="118" cy="55" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <path
            d="M 115 64 Q 132 72 145 92 L 132 108 Q 115 88 108 68 Z"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1.2"
          />
          <path
            d="M 145 92 L 165 108 L 155 125 L 140 115 Z"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1"
          />
          <path
            d="M 132 108 L 128 128 L 138 135 L 145 118 Z"
            fill="#0f172a"
            stroke="#38bdf8"
            strokeWidth="1"
          />
          <path
            d="M 110 70 L 98 102"
            stroke="#38bdf8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />

          {/* VICTIM SILHOUETTE (In Flood Water, Reaching Up) */}
          <circle cx="72" cy="132" r="8" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
          <path
            d="M 62 142 Q 72 155 88 152 Q 80 140 68 138 Z"
            fill="#0f172a"
          />
          <path
            d="M 76 130 L 98 102"
            stroke="#38bdf8"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* RESCUE HANDCLASP MOMENT (Glowing Point of Connection) */}
          <circle cx="98" cy="102" r="5" fill="#f97316" filter="url(#resqEmblemGlow)" />
          <circle cx="98" cy="102" r="2.8" fill="#ffffff" />

          {/* AI CYBER BRAIN SPEECH BUBBLE (Top Left) */}
          <path
            d="M 40 30 C 62 30 78 44 78 62 C 78 76 68 88 52 92 L 45 104 L 46 92 C 34 89 25 77 25 62 C 25 44 40 30 40 30 Z"
            fill="#030712"
            stroke="url(#resqBrainNeon)"
            strokeWidth="3.5"
            filter="url(#resqEmblemGlow)"
          />

          {/* Digital Circuit Lines */}
          <path d="M 25 55 L 12 55" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="55" r="2.5" fill="#38bdf8" />
          <path d="M 28 68 L 18 68 L 15 78 L 8 78" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="7" cy="78" r="2" fill="#38bdf8" />
          <path d="M 32 45 L 20 45 L 16 38 L 12 38" stroke="#38bdf8" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <circle cx="11" cy="38" r="2" fill="#38bdf8" />

          {/* Neural Brain Hemispheres & Traces */}
          <path
            d="M 50 42 C 43 42 38 46 38 52 C 38 55 40 58 37 61 C 35 64 36 68 39 71 C 41 73 44 74 48 76"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 53 42 C 60 42 65 46 65 52 C 65 55 63 58 66 61 C 68 64 67 68 64 71 C 62 73 59 74 55 76"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M 51.5 44 L 51.5 74" stroke="#00f0ff" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M 44 54 Q 51.5 52 59 54" stroke="#00f0ff" strokeWidth="1.5" fill="none" />
          <path d="M 43 65 Q 51.5 67 60 65" stroke="#00f0ff" strokeWidth="1.5" fill="none" />
          
          <circle cx="44" cy="54" r="1.5" fill="#ffffff" />
          <circle cx="59" cy="54" r="1.5" fill="#ffffff" />
          <circle cx="43" cy="65" r="1.5" fill="#ffffff" />
          <circle cx="60" cy="65" r="1.5" fill="#ffffff" />

          {/* 3 AI Dialogue Dots */}
          <circle cx="45" cy="84" r="1.8" fill="#38bdf8" />
          <circle cx="52" cy="84" r="1.8" fill="#38bdf8" />
          <circle cx="59" cy="84" r="1.8" fill="#38bdf8" />
        </svg>
      </div>

      {/* Live Status Pulse Dot */}
      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5 z-20">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400 border border-slate-950"></span>
      </span>
    </div>
  );
};
