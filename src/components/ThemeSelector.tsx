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
    name: 'Dark Command',
    tagline: 'Deep Slate Navy #0B1220',
    badgeColor: 'bg-blue-600',
    previewBg: 'bg-[#111C2E]',
    previewBorder: 'border-slate-700',
    icon: Moon
  },
  {
    id: 'light',
    name: 'Light Command',
    tagline: 'Clean Off-White #F3F6FA',
    badgeColor: 'bg-blue-600',
    previewBg: 'bg-[#F3F6FA]',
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

  const normalizedThemeId: 'dark' | 'light' = currentTheme === 'light' ? 'light' : 'dark';
  const selectedTheme = THEME_OPTIONS.find(t => t.id === normalizedThemeId) || THEME_OPTIONS[0];
  const IconComponent = selectedTheme.icon;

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
        title="Switch display mode: Dark Command or Light Command"
        className={`h-7 px-2.5 rounded-lg border flex items-center space-x-2 text-xs font-mono font-semibold transition cursor-pointer shadow-sm select-none ${
          normalizedThemeId === 'light'
            ? 'border-slate-300 bg-white hover:bg-slate-50 text-slate-900'
            : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-white'
        }`}
      >
        <div className="flex items-center space-x-1 shrink-0">
          <IconComponent className={`w-3.5 h-3.5 ${normalizedThemeId === 'light' ? 'text-blue-600' : 'text-blue-400'}`} />
        </div>

        <span className="truncate max-w-[120px] tracking-tight font-bold">{selectedTheme.name}</span>

        <ChevronDown className={`w-3 h-3 ${normalizedThemeId === 'light' ? 'text-slate-700' : 'text-slate-300'} transition-transform duration-150 shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 sm:left-0 sm:right-auto mt-2 w-64 origin-top-right sm:origin-top-left rounded-xl border border-[#D8E0EA] dark:border-slate-700 bg-white dark:bg-[#102A43] text-[#172033] dark:text-slate-100 shadow-2xl z-50 p-2 font-sans divide-y divide-slate-200 dark:divide-slate-800 animate-in fade-in zoom-in-95 duration-100"
        >
          <div className="px-2.5 py-1.5 text-xs font-mono uppercase tracking-wider font-bold flex items-center justify-between text-slate-500 dark:text-slate-300">
            <span>COMMAND THEME</span>
            <span className="text-[10px] border border-[#D8E0EA] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 text-blue-600 dark:text-blue-300 px-1.5 py-0.5 rounded font-mono">
              WCAG AA
            </span>
          </div>

          <div className="pt-1.5 space-y-1">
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
                    isSelected
                      ? 'bg-blue-600 text-white font-semibold shadow-md'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${
                        theme.id === 'light' ? 'bg-[#F3F6FA] border-slate-300' : 'bg-[#111C2E] border-slate-700'
                      }`}
                    >
                      <ThemeIcon className={`w-4 h-4 ${theme.id === 'light' ? 'text-amber-500' : 'text-blue-400'}`} />
                    </div>

                    <div className="min-w-0">
                      <div className="font-bold text-xs truncate">
                        {theme.name}
                      </div>
                      <div className={`text-[10px] truncate ${isSelected ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>
                        {theme.tagline}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-white text-blue-600 flex items-center justify-center shrink-0 ml-2 shadow-sm font-bold">
                      <Check className="w-3 h-3 stroke-[3]" />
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
