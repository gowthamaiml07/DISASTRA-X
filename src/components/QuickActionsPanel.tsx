import React, { useState, useEffect } from 'react';
import {
  Send,
  Sliders,
  RefreshCw,
  Navigation,
  Activity,
  Volume2,
  Download,
  Crosshair,
  ShieldAlert,
  Zap,
  Sparkles,
  CheckCircle2,
  Users
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { useLiveLocation } from '../context/LiveLocationContext';
import { generateEOCExecutivePDFReport } from '../utils/eocPdfGenerator';

interface QuickActionsPanelProps {
  state: DigitalTwinState;
  onDigitalTwinStateChange?: (newState: DigitalTwinState) => void;
  onOpenNotifications?: () => void;
  onOpenAnalysis?: () => void;
  onOpenExport?: () => void;
  onSpeakRisk?: () => void;
  isSpeakingRisk?: boolean;
  onRefreshWeather?: () => void;
  isRefreshingWeather?: boolean;
  currentTheme?: string;
}

export const QuickActionsPanel: React.FC<QuickActionsPanelProps> = ({
  state,
  onDigitalTwinStateChange,
  onOpenNotifications,
  onOpenAnalysis,
  onOpenExport,
  onSpeakRisk,
  isSpeakingRisk = false,
  onRefreshWeather,
  isRefreshingWeather = false,
  currentTheme = 'dark'
}) => {
  // Dynamically synchronize with DOM data-theme attribute
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') return dataTheme;
      if (document.documentElement.classList.contains('dark')) return 'dark';
    }
    return currentTheme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const updateTheme = () => {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') {
        setThemeMode(dataTheme);
      } else if (document.documentElement.classList.contains('dark')) {
        setThemeMode('dark');
      } else {
        setThemeMode(currentTheme === 'light' ? 'light' : 'dark');
      }
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, [currentTheme]);

  const isLight = themeMode === 'light';
  const liveLoc = useLiveLocation();
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const notify = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleDownloadPDF = () => {
    try {
      generateEOCExecutivePDFReport(state);
      notify('Tactical EOC PDF Report generated successfully!');
    } catch (e) {
      console.error(e);
      notify('Failed to generate PDF');
    }
  };

  return (
    <div
      className={`p-5 rounded-2xl border transition-colors shadow-sm space-y-4 font-sans ${
        isLight
          ? 'bg-white border-[#D8E0EA] text-[#172033]'
          : 'bg-[#111C2E] border-[#1E3A5F] text-slate-100'
      }`}
    >
      <div className={`flex items-center justify-between border-b pb-3 ${
        isLight ? 'border-[#E2E8F0]' : 'border-slate-800'
      }`}>
        <div className="flex items-center space-x-2">
          <Zap className="w-4 h-4 text-amber-500 shrink-0" />
          <h2 className={`text-sm font-bold tracking-tight uppercase font-mono ${
            isLight ? 'text-[#172033]' : 'text-white'
          }`}>
            OPERATIONAL QUICK ACTIONS
          </h2>
        </div>
        <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded font-bold uppercase tracking-wider ${
          isLight
            ? 'bg-blue-50 text-[#1E40AF] border border-blue-200 shadow-xs'
            : 'bg-blue-950/80 text-blue-300 border border-blue-800'
        }`}>
          COMMAND CENTER
        </span>
      </div>

      {actionNotice && (
        <div className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center space-x-2 animate-in fade-in ${
          isLight
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
            : 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
        }`}>
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{actionNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
        {/* 1. 1-Click D-Alert Email */}
        {onOpenNotifications && (
          <button
            onClick={onOpenNotifications}
            className="p-3 rounded-xl border border-red-500/80 bg-red-600 hover:bg-red-700 text-white font-bold transition flex items-center space-x-2.5 cursor-pointer shadow-sm text-left group"
          >
            <Send className="w-4 h-4 text-white shrink-0 group-hover:translate-x-0.5 transition-transform" />
            <div className="min-w-0">
              <div className="leading-snug font-bold text-white text-xs">🚨 1-Click D-Alert Email</div>
              <div className="text-[10px] text-red-100 font-normal truncate">Broadcast to emergency channels</div>
            </div>
          </button>
        )}

        {/* 2. What-If Simulator */}
        {onOpenAnalysis && (
          <button
            onClick={onOpenAnalysis}
            className={`p-3 rounded-xl border font-semibold transition flex items-center space-x-2.5 cursor-pointer text-left group shadow-xs ${
              isLight
                ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
                : 'border-[#2D4363] bg-[#1A2639] hover:bg-[#223550] text-white'
            }`}
          >
            <Sliders className="w-4 h-4 text-blue-500 shrink-0 group-hover:rotate-45 transition-transform" />
            <div className="min-w-0">
              <div className={`leading-snug font-bold text-xs ${isLight ? 'text-[#172033]' : 'text-white'}`}>
                What-If Hypothesis
              </div>
              <div className={`text-[10px] font-normal truncate ${isLight ? 'text-[#475569]' : 'text-slate-300'}`}>
                Simulate dam breach & rain surge
              </div>
            </div>
          </button>
        )}

        {/* 3. Sync Live Radar Telemetry */}
        {onRefreshWeather && (
          <button
            onClick={onRefreshWeather}
            disabled={isRefreshingWeather}
            className={`p-3 rounded-xl border font-semibold transition flex items-center space-x-2.5 cursor-pointer text-left group shadow-xs ${
              isLight
                ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
                : 'border-[#2D4363] bg-[#1A2639] hover:bg-[#223550] text-white'
            } disabled:opacity-60`}
          >
            <RefreshCw
              className={`w-4 h-4 text-cyan-500 shrink-0 ${isRefreshingWeather ? 'animate-spin' : 'group-hover:rotate-180 transition-transform'}`}
            />
            <div className="min-w-0">
              <div className={`leading-snug font-bold text-xs ${isLight ? 'text-[#172033]' : 'text-white'}`}>
                Sync Radar Telemetry
              </div>
              <div className={`text-[10px] font-normal truncate ${isLight ? 'text-[#475569]' : 'text-slate-300'}`}>
                Open-Meteo precipitation sync
              </div>
            </div>
          </button>
        )}

        {/* 4. Live Voice Risk Broadcast */}
        {onSpeakRisk && (
          <button
            onClick={onSpeakRisk}
            className={`p-3 rounded-xl border font-semibold transition flex items-center space-x-2.5 cursor-pointer text-left group shadow-xs ${
              isSpeakingRisk
                ? 'bg-red-600 text-white border-red-500 animate-pulse'
                : isLight
                  ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
                  : 'border-[#2D4363] bg-[#1A2639] hover:bg-[#223550] text-white'
            }`}
          >
            <Volume2 className={`w-4 h-4 shrink-0 ${isSpeakingRisk ? 'text-white' : 'text-purple-500'}`} />
            <div className="min-w-0">
              <div className={`leading-snug font-bold text-xs ${isSpeakingRisk ? 'text-white' : isLight ? 'text-[#172033]' : 'text-white'}`}>
                {isSpeakingRisk ? 'Speaking Audio...' : 'Voice Announcement'}
              </div>
              <div className={`text-[10px] font-normal truncate ${isSpeakingRisk ? 'text-white' : isLight ? 'text-[#475569]' : 'text-slate-300'}`}>
                Broadcast threat to EOC audio
              </div>
            </div>
          </button>
        )}

        {/* 5. Center GPS Map */}
        <button
          onClick={() => {
            liveLoc.centerMapOnUser();
            liveLoc.requestLocation({ highAccuracy: true });
            notify('Map recentered to live GPS coordinates');
          }}
          className={`p-3 rounded-xl border font-semibold transition flex items-center space-x-2.5 cursor-pointer text-left group shadow-xs ${
            isLight
              ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
              : 'border-[#2D4363] bg-[#1A2639] hover:bg-[#223550] text-white'
          }`}
        >
          <Crosshair className="w-4 h-4 text-emerald-500 shrink-0 group-hover:scale-110 transition-transform" />
          <div className="min-w-0">
            <div className={`leading-snug font-bold text-xs ${isLight ? 'text-[#172033]' : 'text-white'}`}>
              Center Browser GPS
            </div>
            <div className={`text-[10px] font-normal truncate ${isLight ? 'text-[#475569]' : 'text-slate-300'}`}>
              Locate responder device position
            </div>
          </div>
        </button>

        {/* 6. Export Tactical PDF */}
        <button
          onClick={handleDownloadPDF}
          className={`p-3 rounded-xl border font-semibold transition flex items-center space-x-2.5 cursor-pointer text-left group shadow-xs ${
            isLight
              ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
              : 'border-[#2D4363] bg-[#1A2639] hover:bg-[#223550] text-white'
          }`}
        >
          <Download className="w-4 h-4 text-blue-500 shrink-0 group-hover:-translate-y-0.5 transition-transform" />
          <div className="min-w-0">
            <div className={`leading-snug font-bold text-xs ${isLight ? 'text-[#172033]' : 'text-white'}`}>
              Tactical PDF Brief
            </div>
            <div className={`text-[10px] font-normal truncate ${isLight ? 'text-[#475569]' : 'text-slate-300'}`}>
              Download formatted EOC report
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
