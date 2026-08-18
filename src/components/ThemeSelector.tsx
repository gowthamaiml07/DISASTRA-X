import React, { useState, useRef, useEffect } from 'react';
import { Palette, Check, ChevronDown, Sparkles, Moon, Sun, Shield, Gem } from 'lucide-react';

interface ThemeOption {
  id: string;
  name: string;
  tagline: string;
  badgeColor: string;
  previewBg: string;
  previewBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'sapphire',
    name: 'Ocean Sapphire Mode',
    tagline: 'Deep Ocean Blue & Sapphire Accents',
    badgeColor: 'bg-blue-500',
    previewBg: 'bg-[#070f26]',
    previewBorder: 'border-blue-500',
    icon: Gem
  },
  {
    id: 'emerald',
    name: 'Tactical Emerald Mode',
    tagline: 'Tactical Command & Forest Green',
    badgeColor: 'bg-emerald-500',
    previewBg: 'bg-[#01120c]',
    previewBorder: 'border-emerald-500',
    icon: Shield
  },
  {
    id: 'dark',
    name: 'Cyber Dark Mode',
    tagline: 'High-Tech Slate & Neon Cyan',
    badgeColor: 'bg-slate-500',
    previewBg: 'bg-slate-900',
    previewBorder: 'border-slate-600',
    icon: Moon
  },
  {
    id: 'light',
    name: 'Normal Light Mode',
    tagline: 'Clean Corporate & High Contrast',
    badgeColor: 'bg-amber-400',
    previewBg: 'bg-white',
    previewBorder: 'border-slate-300',
    icon: Sun
  }
];

interface ThemeSelectorProps {
  currentTheme: string;
  onThemeChange: (theme: string) => void;
  className?: string;
}

export const ThemeSelector: React.FC<ThemeSelectorProps> = ({
  currentTheme = 'sapphire',
  onThemeChange,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedTheme = THEME_OPTIONS.find(t => t.id === currentTheme) || THEME_OPTIONS[0];
  const IconComponent = selectedTheme.icon;

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      {/* Trigger Button - Aligned with Top Strip Heights */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Switch color theme: Ocean Sapphire, Tactical Emerald, Cyber Dark, Normal Light"
        className={`h-8 px-2.5 rounded-lg border flex items-center space-x-2 text-xs font-mono font-bold transition-all duration-150 cursor-pointer shadow-sm select-none ${
          selectedTheme.id === 'sapphire'
            ? 'bg-blue-950/90 text-blue-200 border-blue-500 hover:bg-blue-900 shadow-blue-950/50'
            : selectedTheme.id === 'emerald'
            ? 'bg-emerald-950/90 text-emerald-200 border-emerald-500 hover:bg-emerald-900 shadow-emerald-950/50'
            : selectedTheme.id === 'light'
            ? 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 shadow-slate-200/50'
            : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700'
        }`}
      >
        {/* Color Dot & Icon */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <span className={`w-2 h-2 rounded-full ${selectedTheme.badgeColor} animate-pulse`} />
          <IconComponent className="w-3.5 h-3.5" />
        </div>

        {/* Selected Theme Label */}
        <span className="truncate max-w-[150px] tracking-tight">{selectedTheme.name}</span>

        <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu Modal / Popover */}
      {isOpen && (
        <div
          className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-72 origin-top-right sm:origin-top-left bg-slate-900/95 dark:bg-[#070f26]/98 backdrop-blur-md rounded-xl border border-blue-500/40 shadow-2xl z-50 p-2 font-sans divide-y divide-slate-800/80 animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center justify-between">
            <span className="flex items-center space-x-1.5 text-blue-400">
              <Palette className="w-3 h-3" />
              <span>Theme Customizer</span>
            </span>
            <span className="text-[9px] bg-blue-950 text-blue-300 border border-blue-800 px-1.5 py-0.5 rounded">
              4 THEMES
            </span>
          </div>

          <div className="pt-1.5 space-y-1">
            {THEME_OPTIONS.map((theme) => {
              const isSelected = theme.id === currentTheme;
              const ThemeIcon = theme.icon;

              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onThemeChange(theme.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-lg flex items-center justify-between text-xs transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/20 text-white border border-blue-500/60 shadow-inner'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {/* Visual Color Preview Box */}
                    <div
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${theme.previewBg} ${theme.previewBorder}`}
                    >
                      <ThemeIcon className={`w-3.5 h-3.5 ${
                        theme.id === 'sapphire'
                          ? 'text-blue-400'
                          : theme.id === 'emerald'
                          ? 'text-emerald-400'
                          : theme.id === 'light'
                          ? 'text-amber-500'
                          : 'text-slate-300'
                      }`} />
                    </div>

                    <div className="min-w-0">
                      <div className="font-bold flex items-center space-x-1.5">
                        <span className="truncate">{theme.name}</span>
                        {theme.id === 'sapphire' && (
                          <span className="text-[9px] font-mono bg-blue-900/80 text-blue-300 border border-blue-700 px-1.5 py-0.2 rounded font-normal">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {theme.tagline}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 ml-2 shadow-sm">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
