import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Moon, Sun } from 'lucide-react';

export interface ThemeOption {
  id: 'dark' | 'light';
  name: string;
  tagline: string;
  badgeColor: string;
  previewBg: string;
  previewBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'dark',
    name: 'Dark Mode',
    tagline: 'Deep Navy Blue & Cyan Interface',
    badgeColor: 'bg-[#004E72]',
    previewBg: 'bg-[#092634]',
    previewBorder: 'border-[#144d67]',
    icon: Moon
  },
  {
    id: 'light',
    name: 'Light Mode',
    tagline: 'Clean Off-White & Navy Contrast',
    badgeColor: 'bg-[#FF6E42]',
    previewBg: 'bg-[#F9F9F9]',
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
  currentTheme = 'dark',
  onThemeChange,
  className = ''
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Normalize theme to either 'dark' or 'light'
  const normalizedThemeId: 'dark' | 'light' = currentTheme === 'light' ? 'light' : 'dark';
  const selectedTheme = THEME_OPTIONS.find(t => t.id === normalizedThemeId) || THEME_OPTIONS[0];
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
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Switch display mode: Dark Mode or Light Mode"
        className={`h-8 px-2.5 rounded-lg border flex items-center space-x-2 text-xs font-mono font-bold transition-all duration-150 cursor-pointer shadow-sm select-none ${
          normalizedThemeId === 'light'
            ? 'bg-white text-black border-slate-300 hover:bg-slate-100 shadow-slate-200/50'
            : 'bg-[#092634] text-[#F9F9F9] border-[#144d67] hover:bg-[#0d3446] shadow-black/40'
        }`}
      >
        {/* Mode Icon */}
        <div className="flex items-center space-x-1.5 shrink-0">
          <IconComponent className={`w-3.5 h-3.5 ${normalizedThemeId === 'light' ? 'text-black' : 'text-[#38b4f0]'}`} />
        </div>

        {/* Selected Theme Label */}
        <span className="truncate max-w-[120px] tracking-tight">{selectedTheme.name}</span>

        <ChevronDown className={`w-3 h-3 opacity-70 transition-transform duration-150 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className={`absolute right-0 sm:left-0 sm:right-auto mt-2 w-56 origin-top-right sm:origin-top-left rounded-xl border shadow-2xl z-50 p-1.5 font-sans divide-y animate-in fade-in zoom-in-95 duration-100 ${
            normalizedThemeId === 'light'
              ? 'bg-white border-slate-300 divide-slate-200 text-black'
              : 'bg-[#092634] border-[#144d67] divide-[#144d67] text-[#F9F9F9] backdrop-blur-md'
          }`}
        >
          <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider font-bold flex items-center justify-between">
            <span className={normalizedThemeId === 'light' ? 'text-black' : 'text-[#F9F9F9]'}>Display Mode</span>
            <span className={`text-[9px] border px-1.5 py-0.5 rounded font-mono ${
              normalizedThemeId === 'light'
                ? 'bg-slate-100 text-black border-slate-300'
                : 'bg-[#061a24] text-slate-300 border-[#144d67]'
            }`}>
              2 MODES
            </span>
          </div>

          <div className="pt-1 space-y-1">
            {THEME_OPTIONS.map((theme) => {
              const isSelected = theme.id === normalizedThemeId;
              const ThemeIcon = theme.icon;

              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => {
                    onThemeChange(theme.id);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left p-2 rounded-lg flex items-center justify-between text-xs transition-all cursor-pointer ${
                    normalizedThemeId === 'light'
                      ? isSelected
                        ? 'bg-slate-100 text-black border border-black font-bold'
                        : 'text-black hover:bg-slate-50 border border-transparent'
                      : isSelected
                        ? 'bg-[#004E72] text-[#F9F9F9] border border-[#38b4f0]/50 shadow-inner'
                        : 'text-slate-300 hover:bg-[#0d3446] hover:text-[#F9F9F9] border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    {/* Visual Preview Box */}
                    <div
                      className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${
                        normalizedThemeId === 'light'
                          ? theme.id === 'light' ? 'bg-white border-black' : 'bg-slate-100 border-slate-300'
                          : `${theme.previewBg} ${theme.previewBorder}`
                      }`}
                    >
                      <ThemeIcon className={`w-3.5 h-3.5 ${
                        normalizedThemeId === 'light'
                          ? 'text-black'
                          : (theme.id === 'light' ? 'text-[#FF6E42]' : 'text-[#38b4f0]')
                      }`} />
                    </div>

                    <div className="min-w-0">
                      <div className={`font-bold text-xs truncate ${normalizedThemeId === 'light' ? 'text-black' : 'text-[#F9F9F9]'}`}>
                        {theme.name}
                      </div>
                      <div className={`text-[10px] truncate ${normalizedThemeId === 'light' ? 'text-slate-600' : 'text-slate-300'}`}>
                        {theme.tagline}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className={`w-4 h-4 rounded-full text-white flex items-center justify-center shrink-0 ml-2 shadow-sm ${
                      normalizedThemeId === 'light' ? 'bg-black' : 'bg-[#FF6E42]'
                    }`}>
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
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
