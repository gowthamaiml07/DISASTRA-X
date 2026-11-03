import React, { useState, useEffect } from 'react';
import {
  Menu,
  Waves,
  MapPin,
  Gauge,
  Volume2,
  Mail,
  Download,
  Clock,
  Compass,
  TrendingUp,
  TrendingDown,
  Activity,
  Sparkles
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { LiveStatusReader } from './LiveStatusReader';
import { AppLogo } from './AppLogo';
import { ThemeSelector } from './ThemeSelector';
import { useLiveLocation } from '../context/LiveLocationContext';

export interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cityName?: string;
  overallRisk?: string;
  digitalTwinState?: DigitalTwinState;
  currentTheme?: string;
  onThemeChange?: (theme: string) => void;
  onOpenAnalysis?: () => void;
  onOpenChat?: () => void;
  onOpenVoiceCall?: () => void;
  onOpenExport?: () => void;
  onOpenNotifications?: () => void;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cityName = 'Wayanad Sector',
  overallRisk = 'critical',
  digitalTwinState,
  currentTheme = 'dark',
  onThemeChange,
  onOpenAnalysis,
  onOpenChat,
  onOpenVoiceCall,
  onOpenExport,
  onOpenNotifications,
  onToggleMobileMenu
}) => {
  const liveLoc = useLiveLocation();
  const isLight = currentTheme === 'light';

  // Real-time Flash Flood Risk percentage and category calculation from model
  const probability = Math.min(
    100,
    Math.max(
      0,
      digitalTwinState?.prediction?.overallProbability ??
        (overallRisk === 'critical' ? 88 : overallRisk === 'severe' ? 68 : overallRisk === 'moderate' ? 42 : 18)
    )
  );

  const riskDelta = digitalTwinState?.riskDelta ?? 0;

  const getRiskMeterTheme = (prob: number) => {
    if (isLight) {
      if (prob >= 75) {
        return {
          textColor: 'text-[#DC2626]',
          fillColor: 'bg-[#DC2626]',
          badgeBg: 'bg-red-50 text-[#DC2626] border-red-200 font-bold',
          label: 'CRITICAL'
        };
      } else if (prob >= 50) {
        return {
          textColor: 'text-[#EA580C]',
          fillColor: 'bg-[#EA580C]',
          badgeBg: 'bg-orange-50 text-[#EA580C] border-orange-200 font-bold',
          label: 'SEVERE'
        };
      } else if (prob >= 25) {
        return {
          textColor: 'text-[#D97706]',
          fillColor: 'bg-[#F59E0B]',
          badgeBg: 'bg-amber-50 text-[#D97706] border-amber-200 font-bold',
          label: 'MODERATE'
        };
      } else {
        return {
          textColor: 'text-[#059669]',
          fillColor: 'bg-[#059669]',
          badgeBg: 'bg-emerald-50 text-[#059669] border-emerald-200 font-bold',
          label: 'LOW'
        };
      }
    }

    if (prob >= 75) {
      return {
        textColor: 'text-red-400',
        fillColor: 'bg-red-600',
        badgeBg: 'bg-red-950/80 text-red-300 border-red-800 font-bold',
        label: 'CRITICAL'
      };
    } else if (prob >= 50) {
      return {
        textColor: 'text-orange-400',
        fillColor: 'bg-orange-600',
        badgeBg: 'bg-orange-950/80 text-orange-300 border-orange-800 font-bold',
        label: 'SEVERE'
      };
    } else if (prob >= 25) {
      return {
        textColor: 'text-amber-400',
        fillColor: 'bg-amber-500',
        badgeBg: 'bg-amber-950/80 text-amber-300 border-amber-800 font-bold',
        label: 'MODERATE'
      };
    } else {
      return {
        textColor: 'text-emerald-400',
        fillColor: 'bg-emerald-600',
        badgeBg: 'bg-emerald-950/80 text-emerald-300 border-emerald-800 font-bold',
        label: 'LOW'
      };
    }
  };

  const riskTheme = getRiskMeterTheme(probability);

  const [isSpeakingRisk, setIsSpeakingRisk] = useState(false);
  const [countdown, setCountdown] = useState<number>(20);

  // 20-Second Countdown timer synced with model automated cycles
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 20 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSpeakRisk = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    if (isSpeakingRisk) {
      window.speechSynthesis.cancel();
      setIsSpeakingRisk(false);
      return;
    }

    window.speechSynthesis.cancel();

    const city = digitalTwinState?.cityName || cityName || 'Metropolitan Region';
    const riverLevel = digitalTwinState?.prediction?.maxPredictedWaterLevelM?.toFixed(2) || '4.85';
    const rainFactor = digitalTwinState?.rainIntensityFactor || 2.4;

    const speechText = `Flash flood risk update for ${city}. Overall risk is ${riskTheme.label} at ${probability} percent probability. Predicted river level is ${riverLevel} meters with ${rainFactor} times rainfall intensity.`;

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.rate = 1.0;
    utterance.pitch = probability >= 75 ? 1.15 : 1.0;

    utterance.onstart = () => setIsSpeakingRisk(true);
    utterance.onend = () => setIsSpeakingRisk(false);
    utterance.onerror = () => setIsSpeakingRisk(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <header
      className={`sticky top-0 z-40 select-none transition-colors duration-200 border-b shadow-sm ${
        isLight
          ? 'bg-white border-[#D8E0EA] text-[#172033]'
          : 'bg-[#0E1C2E] border-[#1E3A5F] text-slate-100'
      }`}
    >
      <div className="max-w-[1920px] mx-auto px-3 sm:px-5 lg:px-6 py-2.5 flex items-center justify-between gap-3">
        {/* Left cluster: Hamburger + Logo + Telemetry status */}
        <div className="flex items-center space-x-3 min-w-0">
          {/* Mobile hamburger menu toggle */}
          <button
            onClick={onToggleMobileMenu}
            className={`lg:hidden flex items-center justify-center w-9 h-9 rounded-xl border transition cursor-pointer ${
              isLight
                ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#172033] hover:bg-slate-100'
                : 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
            }`}
            title="Open navigation menu"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Logo brand cluster */}
          <div
            onClick={() => setActiveTab('digital-twin')}
            className="flex items-center space-x-2.5 cursor-pointer shrink-0"
          >
            <AppLogo size="sm" showText={true} currentTheme={currentTheme} />
          </div>

          {/* Telemetry pill */}
          <div className={`hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full border font-bold text-[11px] font-mono ${
            isLight
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-emerald-500/40 bg-emerald-950/60 text-emerald-300'
          }`}>
            <span className="flex h-2 w-2 relative shrink-0">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isLight ? 'bg-emerald-600' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isLight ? 'bg-emerald-600' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="tracking-wide">SYS.TELEMETRY: ONLINE</span>
          </div>

          {/* Sector Badge */}
          <div className="hidden md:flex items-center space-x-1.5 text-xs font-mono">
            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span className={`text-[10px] uppercase font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              SECTOR:
            </span>
            <span
              className={`font-extrabold truncate max-w-[150px] ${isLight ? 'text-slate-950' : 'text-white'}`}
              style={{ color: isLight ? '#0B1220' : '#FFFFFF' }}
            >
              {cityName}
            </span>
          </div>

          {/* Live Browser GPS Positioning Badge */}
          <button
            onClick={() => {
              liveLoc.centerMapOnUser();
              liveLoc.requestLocation({ highAccuracy: true });
              if (activeTab !== 'digital-twin') setActiveTab('digital-twin');
            }}
            className={`hidden xl:inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-bold transition border cursor-pointer ${
              isLight
                ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#526176] hover:text-[#172033] hover:border-blue-400'
                : 'border-slate-800 bg-slate-900/80 text-slate-200 hover:text-white hover:border-blue-400'
            }`}
            title="Click to Center Map & Refresh Live Browser Geolocation"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                liveLoc.status === 'active' ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'
              }`}
            />
            <Compass className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span className="truncate max-w-[160px]">
              {liveLoc.coords
                ? `GPS: ${liveLoc.coords.lat.toFixed(3)}°N, ${liveLoc.coords.lng.toFixed(3)}°E`
                : 'Acquiring GPS...'}
            </span>
          </button>
        </div>

        {/* Right cluster: Auto-cycle + Risk Meter Gauge + Voice + Actions */}
        <div className="flex items-center space-x-2.5 shrink-0">
          {/* 20-Second Automated Model Cycle Countdown Badge */}
          <div
            onClick={() => setActiveTab('predict')}
            className={`hidden xl:flex items-center space-x-1.5 px-2.5 py-1 rounded-xl text-xs font-mono cursor-pointer transition border ${
              isLight
                ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#526176] hover:border-blue-500'
                : 'border-slate-800 bg-slate-900/90 text-slate-200 hover:border-blue-400'
            }`}
            title="Automated Model Telemetry: Recalculates Flash Flood Risk from live sensor data every 20 seconds. Click to inspect live tracker."
          >
            <Clock className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span className={isLight ? 'text-[#66758A]' : 'text-slate-300'}>Cycle:</span>
            <span className={`font-bold ${isLight ? 'text-[#172033]' : 'text-white'}`}>{countdown}s</span>
          </div>

          {/* Flash Flood Risk Gauge Meter */}
          <div
            className={`flex h-9 items-center space-x-2 px-2.5 sm:px-3 rounded-xl font-mono text-xs transition-all border ${
              isLight
                ? 'border-[#D8E0EA] bg-white text-[#172033]'
                : 'border-slate-800 bg-slate-900/90 text-white'
            }`}
          >
            <div
              className="flex items-center space-x-1 cursor-pointer"
              onClick={() => setActiveTab('predict')}
              title="Click to view Live Critical % Tracker"
            >
              <Gauge className={`w-3.5 h-3.5 ${riskTheme.textColor}`} />
              <span className={`hidden sm:inline font-bold text-xs tracking-tight ${isLight ? 'text-[#172033]' : 'text-white'}`}>
                RISK:
              </span>
            </div>

            {/* Gauge readout & miniature bar */}
            <div className="flex items-center space-x-1.5">
              <span className={`font-black text-xs ${riskTheme.textColor}`}>{probability}%</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border uppercase ${riskTheme.badgeBg}`}>
                {riskTheme.label}
              </span>
              {riskDelta !== 0 && (
                <span
                  className={`hidden sm:inline text-[9px] font-bold px-1 rounded font-mono ${
                    riskDelta > 0
                      ? 'text-red-500 bg-red-50 border border-red-200'
                      : 'text-slate-600 bg-slate-100 border border-slate-200'
                  }`}
                >
                  {riskDelta > 0 ? `▲+${riskDelta}%` : `▼${riskDelta}%`}
                </span>
              )}
            </div>

            {/* Voice Readout Speak Button */}
            <button
              onClick={handleSpeakRisk}
              title="Click to hear live voice broadcast of flash flood risk"
              className={`flex items-center space-x-1 px-1.5 py-0.5 rounded border text-[11px] font-semibold transition cursor-pointer ${
                isSpeakingRisk
                  ? 'bg-red-600 text-white border-red-500 animate-pulse'
                  : isLight
                    ? 'bg-[#F8FAFC] hover:bg-slate-100 text-[#172033] border-[#D8E0EA]'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
            >
              <Volume2 className={`w-3 h-3 ${isSpeakingRisk ? 'text-white' : 'text-blue-500'}`} />
              <span className="hidden md:inline">{isSpeakingRisk ? 'Speaking' : 'Voice'}</span>
            </button>
          </div>

          {/* Live Continuous Status Voice Reader */}
          {digitalTwinState && (
            <div className="hidden 2xl:block">
              <LiveStatusReader state={digitalTwinState} />
            </div>
          )}

          {/* Emergency Alert Shortcut */}
          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              className="h-9 px-3 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition shadow-sm bg-red-600 hover:bg-red-700 text-white border border-red-500 shrink-0"
              title="Open Emergency D-Alert Dispatcher"
            >
              <Mail className="w-3.5 h-3.5 text-white animate-pulse" />
              <span className="hidden sm:inline">🚨 D-Alert</span>
            </button>
          )}

          {/* Theme Selector (Light / Dark mode toggle) */}
          {onThemeChange && (
            <ThemeSelector currentTheme={currentTheme} onThemeChange={onThemeChange} />
          )}

          {/* Export State Button */}
          {onOpenExport && (
            <button
              onClick={onOpenExport}
              id="header-export-state-btn"
              className="h-9 px-3 rounded-xl text-xs font-bold flex items-center space-x-1.5 cursor-pointer transition bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm border border-blue-600 shrink-0"
              title="Export state and download operational report"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span className="hidden sm:inline">Export</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
