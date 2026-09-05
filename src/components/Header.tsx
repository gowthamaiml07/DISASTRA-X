import React, { useState, useEffect } from 'react';
import { Waves, Cpu, Navigation, Bot, Truck, FileText, LayoutDashboard, Sparkles, MessageSquare, CloudRain, Download, MapPin, Gauge, Volume2, BookOpen, Bell, Radio, Send, ShieldAlert, Mail, Clock, TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { DigitalTwinState } from '../types';
import { LiveStatusReader } from './LiveStatusReader';
import { AppLogo } from './AppLogo';
import { ThemeSelector } from './ThemeSelector';
import { getDefaultDisasterPhone } from '../utils/disasterSmsSender';

interface HeaderProps {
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
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  cityName = 'DISASTER-X Flood Intelligence',
  overallRisk = 'critical',
  digitalTwinState,
  currentTheme = 'dark',
  onThemeChange,
  onOpenAnalysis,
  onOpenChat,
  onOpenVoiceCall,
  onOpenExport,
  onOpenNotifications
}) => {
  const [defaultPhone, setDefaultPhone] = useState<string>(() => getDefaultDisasterPhone());

  useEffect(() => {
    const handleStorage = () => {
      setDefaultPhone(getDefaultDisasterPhone());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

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

  const isLight = currentTheme === 'light';

  const getRiskMeterTheme = (prob: number) => {
    if (isLight) {
      if (prob >= 50) {
        return {
          textColor: 'text-red-600',
          fillColor: 'bg-red-600',
          badgeBg: 'bg-red-600 text-white border-red-700',
          label: prob >= 75 ? 'CRITICAL' : 'SEVERE',
          glow: 'shadow-red-600/30'
        };
      } else if (prob >= 25) {
        return {
          textColor: 'text-black',
          fillColor: 'bg-black',
          badgeBg: 'bg-white text-black border-black/40',
          label: 'MODERATE',
          glow: 'shadow-none'
        };
      } else {
        return {
          textColor: 'text-black',
          fillColor: 'bg-black',
          badgeBg: 'bg-white text-black border-black/30',
          label: 'LOW',
          glow: 'shadow-none'
        };
      }
    }

    if (prob >= 75) {
      return {
        textColor: 'text-[#FF6E42]',
        fillColor: 'bg-[#FF6E42]',
        badgeBg: 'bg-[#FF6E42] text-white border-[#ff8a65]',
        label: 'CRITICAL',
        glow: 'shadow-[#FF6E42]/40'
      };
    } else if (prob >= 50) {
      return {
        textColor: 'text-[#ff8a65]',
        fillColor: 'bg-[#ff8a65]',
        badgeBg: 'bg-[#ff8a65]/20 text-[#ff8a65] border-[#ff8a65]/50',
        label: 'SEVERE',
        glow: 'shadow-[#ff8a65]/30'
      };
    } else if (prob >= 25) {
      return {
        textColor: 'text-amber-400',
        fillColor: 'bg-amber-400',
        badgeBg: 'bg-amber-400/20 text-amber-300 border-amber-400/50',
        label: 'MODERATE',
        glow: 'shadow-amber-400/20'
      };
    } else {
      return {
        textColor: 'text-[#38b4f0]',
        fillColor: 'bg-[#004E72]',
        badgeBg: 'bg-[#004E72]/40 text-[#38b4f0] border-[#004E72]',
        label: 'LOW',
        glow: 'shadow-[#004E72]/20'
      };
    }
  };

  const riskTheme = getRiskMeterTheme(probability);

  const [isSpeakingRisk, setIsSpeakingRisk] = useState(false);
  const [isGaugeSyncGlow, setIsGaugeSyncGlow] = useState(false);
  const [countdown, setCountdown] = useState<number>(20);

  // 20-Second Countdown timer synced with model automated cycles
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 20 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleSync = () => {
      setIsGaugeSyncGlow(true);
      setCountdown(20);
      const timer = setTimeout(() => setIsGaugeSyncGlow(false), 1400);
      return () => clearTimeout(timer);
    };
    window.addEventListener('cfdt-data-sync-cycle', handleSync);
    window.addEventListener('cfdt-risk-autocycle', handleSync);
    return () => {
      window.removeEventListener('cfdt-data-sync-cycle', handleSync);
      window.removeEventListener('cfdt-risk-autocycle', handleSync);
    };
  }, []);

  const handleSpeakRisk = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Speech Synthesis API is not supported in this browser.');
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

    const speechText = `Flash flood risk update for ${city}. Overall risk is ${riskTheme.label} at ${probability} percent probability. Predicted river level is ${riverLevel} meters with ${rainFactor} times rainfall intensity. Emergency responders and residents stay alert.`;

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.rate = 1.0;
    utterance.pitch = probability >= 75 ? 1.15 : 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => setIsSpeakingRisk(true);
    utterance.onend = () => setIsSpeakingRisk(false);
    utterance.onerror = () => setIsSpeakingRisk(false);

    window.speechSynthesis.speak(utterance);
  };

  const navItems = [
    { id: 'digital-twin', label: '1. Live Map & Simulation', title: 'Interactive 3D/2D city map with simulated water levels', icon: Waves },
    { id: 'weather', label: '2. Weather & Water Radar', title: 'Live rainfall, wind, river flow, and sensor telemetry', icon: CloudRain },
    { id: 'routes', label: '3. Safe Evacuation Paths', title: 'Optimal emergency evacuation routes avoiding flooded roads', icon: Navigation },
    { id: 'resources', label: '4. Relief Equipment & Boats', title: 'Allocation planner for rescue boats, water pumps, and sandbags', icon: Truck },
    { id: 'dashboard', label: '5. Disaster Analytics', title: 'Key disaster metrics, historical flood comparisons, and trends', icon: LayoutDashboard },
    { id: 'chatbot', label: '6. ResQ-AI', title: 'Interactive ResQ-AI disaster intelligence with live internet search grounding', icon: MessageSquare }
  ];

  return (
    <header className="bg-[#061a24] border-b border-[#144d67] sticky top-0 z-50 shadow-xl select-none">
      {/* 1. TOP UTILITY LINE - Live Telemetry & Location & Quick Actions */}
      <div className={`border-b px-4 sm:px-6 lg:px-8 py-1.5 text-xs font-mono transition-colors ${
        isLight ? 'bg-white border-slate-200 text-black' : 'bg-[#092634] border-[#144d67]/80 text-[#F9F9F9]'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          {/* Live Telemetry & Location Breadcrumb */}
          <div className="flex items-center space-x-2 text-[11px]">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isLight ? 'bg-red-600' : 'bg-[#38b4f0]'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                isLight ? 'bg-red-600' : 'bg-[#004E72]'
              }`}></span>
            </span>
            <span className={`font-bold ${isLight ? 'text-black' : 'text-[#38b4f0]'}`}>TELEMETRY ACTIVE</span>
            <span className={isLight ? 'text-slate-300 hidden sm:inline' : 'text-[#144d67] hidden sm:inline'}>•</span>
            <span className={`flex items-center space-x-1 ${isLight ? 'text-black' : 'text-[#F9F9F9]'}`}>
              <MapPin className={`w-3 h-3 shrink-0 ${isLight ? 'text-red-600' : 'text-[#FF6E42]'}`} />
              <span className="font-semibold truncate max-w-[200px] sm:max-w-none">{cityName}</span>
            </span>
          </div>

          {/* Top Line Controls: Display Mode Selector (Dark / Light), Emergency Alert & Export */}
          <div className="flex items-center space-x-2 self-end sm:self-auto flex-wrap gap-y-1">
            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                className={`h-8 px-3 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow-md group ${
                  isLight
                    ? 'bg-red-600 hover:bg-red-700 text-white border border-red-700 shadow-red-600/20'
                    : 'bg-[#FF6E42] hover:bg-[#e65328] text-white border border-[#ff8a65] hover:shadow-orange-950/40'
                }`}
                title="Open Emergency D-Alert Email Dispatcher"
              >
                <Mail className="w-3.5 h-3.5 text-white animate-pulse" />
                <span className="font-extrabold tracking-tight">🚨 D-Alert Email</span>
              </button>
            )}

            {onThemeChange && (
              <ThemeSelector
                currentTheme={currentTheme}
                onThemeChange={onThemeChange}
              />
            )}

            {onOpenExport && (
              <button
                onClick={onOpenExport}
                className={`h-8 px-2.5 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow-sm ${
                  isLight
                    ? 'bg-white hover:bg-slate-100 text-black border border-slate-300'
                    : 'bg-[#004E72] hover:bg-[#006797] text-[#F9F9F9] border border-[#144d67]'
                }`}
                title="Export DISASTER-X Telemetry & Disaster Data"
              >
                <Download className={`w-3.5 h-3.5 ${isLight ? 'text-black' : 'text-[#38b4f0]'}`} />
                <span className="hidden sm:inline">Export Data</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR - App Logo & Flash Flood Risk Gauge */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 transition-colors ${
        isLight ? 'bg-white' : 'bg-[#061a24]'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Brand Cluster */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('digital-twin')}>
            <AppLogo size="md" showText={true} />
          </div>

          {/* Flash Flood Risk Meter Gauge & Audio Voice System */}
          <div className="flex items-center space-x-2.5 justify-between md:justify-end">
            {/* 20-Second Automated Model Cycle Countdown Badge */}
            <div
              onClick={() => setActiveTab('predict')}
              className={`hidden lg:flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-[10px] font-mono cursor-pointer transition shadow-sm group border ${
                isLight
                  ? 'bg-white border-slate-300 text-black hover:border-black'
                  : 'bg-[#092634] border-[#144d67] text-[#F9F9F9] hover:border-[#38b4f0]'
              }`}
              title="Automated Model Telemetry: Recalculates Flash Flood Risk from live sensor data every 20 seconds. Click to inspect live tracker."
            >
              <Clock className={`w-3 h-3 animate-pulse group-hover:scale-110 transition-transform ${
                isLight ? 'text-red-600' : 'text-[#FF6E42]'
              }`} />
              <span className={isLight ? 'text-black' : 'text-slate-400'}>20s Auto-Cycle:</span>
              <span className={`font-extrabold ${isLight ? 'text-black' : 'text-[#F9F9F9]'}`}>{countdown}s</span>
              <span className={`w-1.5 h-1.5 rounded-full animate-ping ${isLight ? 'bg-red-600' : 'bg-[#FF6E42]'}`} />
            </div>

            {/* Mobile Compact Risk Badge */}
            <div
              onClick={handleSpeakRisk}
              className={`flex sm:hidden items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer shadow-sm ${riskTheme.badgeBg}`}
              title="Flash Flood Risk Level - Tap for voice announcement"
            >
              <Gauge className={`w-3.5 h-3.5 ${riskTheme.textColor}`} />
              <span>{probability}% {riskTheme.label}</span>
              {riskDelta !== 0 && (
                <span className="text-[9px] font-extrabold ml-1">
                  {riskDelta > 0 ? `▲+${riskDelta}%` : `▼${riskDelta}%`}
                </span>
              )}
            </div>

            {/* Desktop Real-Time Flash Flood Risk Meter Gauge */}
            <div className={`hidden sm:flex h-9 items-center space-x-2.5 border px-3 rounded-lg font-mono text-xs shadow-inner shrink-0 transition-all duration-700 ease-out ${
              isLight
                ? isGaugeSyncGlow
                  ? 'bg-white border-red-500 shadow-[0_0_14px_rgba(220,38,38,0.25)] ring-1 ring-red-400'
                  : 'bg-white border-slate-300'
                : isGaugeSyncGlow
                  ? 'bg-[#092634] border-[#38b4f0] shadow-[0_0_14px_rgba(56,180,240,0.45)] ring-1 ring-[#38b4f0]/50'
                  : 'bg-[#092634] border-[#144d67]'
            }`}>
              <div
                className="flex items-center space-x-1.5 shrink-0 cursor-pointer"
                onClick={() => setActiveTab('predict')}
                title="Click to view Live Critical % Tracker & Model Attribution"
              >
                <Gauge className={`w-3.5 h-3.5 ${riskTheme.textColor} ${probability >= 50 ? 'animate-pulse' : ''}`} />
                <span className={`font-bold text-[10px] tracking-tight ${isLight ? 'text-black' : 'text-slate-300'}`}>
                  FLASH FLOOD RISK:
                </span>
              </div>

              {/* Gauge Meter Bar & Numerical Readout with Delta */}
              <div className="flex flex-col space-y-0.5 w-24 sm:w-28 lg:w-32">
                <div className="flex justify-between items-center text-[9px] leading-none">
                  <div className="flex items-center space-x-1">
                    <span className={`font-black ${riskTheme.textColor}`}>{probability}%</span>
                    {riskDelta !== 0 && (
                      <span className={`text-[8px] font-bold px-1 rounded font-mono ${
                        riskDelta > 0
                          ? isLight
                            ? 'text-red-600 bg-red-50 border border-red-300'
                            : 'text-[#FF6E42] bg-[#FF6E42]/20 border border-[#FF6E42]/40'
                          : isLight
                            ? 'text-black bg-slate-100 border border-slate-300'
                            : 'text-[#38b4f0] bg-[#38b4f0]/20 border border-[#38b4f0]/40'
                      }`}>
                        {riskDelta > 0 ? `▲+${riskDelta}%` : `▼${riskDelta}%`}
                      </span>
                    )}
                  </div>
                  <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded border uppercase ${riskTheme.badgeBg}`}>
                    {riskTheme.label}
                  </span>
                </div>

                {/* Color Spectrum Gauge Track */}
                <div className={`relative h-1.5 w-full rounded-full overflow-hidden border p-0.5 ${
                  isLight ? 'bg-slate-100 border-slate-300' : 'bg-[#061a24] border-[#144d67]'
                }`}>
                  {!isLight && (
                    <div className="absolute inset-0 bg-gradient-to-r from-[#004E72] via-amber-400 to-[#FF6E42] opacity-30" />
                  )}
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${riskTheme.fillColor}`}
                    style={{ width: `${probability}%` }}
                  />
                </div>
              </div>

              {/* Voice Readout Speak Button */}
              <button
                onClick={handleSpeakRisk}
                title="Click to hear live voice broadcast of flash flood risk"
                className={`flex items-center space-x-1 px-2 py-0.5 rounded border text-[10px] font-bold transition cursor-pointer ${
                  isSpeakingRisk
                    ? 'bg-red-600 text-white border-red-700 animate-pulse'
                    : isLight
                      ? 'bg-white hover:bg-slate-100 text-black border-slate-300'
                      : 'bg-[#004E72] hover:bg-[#006797] text-[#F9F9F9] border-[#144d67]'
                }`}
              >
                <Volume2 className={`w-3 h-3 ${isSpeakingRisk ? 'text-white' : isLight ? 'text-black' : 'text-[#38b4f0]'}`} />
                <span>{isSpeakingRisk ? 'SPEAKING' : 'VOICE'}</span>
              </button>
            </div>

            {/* Live Continuous Status Voice Reader */}
            {digitalTwinState && (
              <LiveStatusReader state={digitalTwinState} />
            )}
          </div>
        </div>
      </div>

      {/* 3. NAVIGATION BAR - 6 Operational Workflow Tabs */}
      <div className={`border-t transition-colors ${
        isLight ? 'bg-white border-slate-200' : 'bg-[#092634] border-[#144d67]'
      } backdrop-blur-sm`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex overflow-x-auto py-2 space-x-2 no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  title={item.title}
                  className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer shrink-0 border ${
                    isActive
                      ? isLight
                        ? 'bg-white text-black border-2 border-black font-extrabold shadow-sm'
                        : 'bg-[#004E72] text-[#F9F9F9] border-[#38b4f0]/70 shadow-md shadow-[#004E72]/40 font-bold ring-1 ring-[#38b4f0]/30'
                      : isLight
                        ? 'bg-white text-black border border-slate-200 hover:bg-slate-50 hover:border-black/30'
                        : 'bg-[#0d3446]/70 text-slate-300 border-[#144d67] hover:text-[#F9F9F9] hover:bg-[#004E72]/60 hover:border-[#1b6282]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${
                    isActive
                      ? isLight ? 'text-red-600 stroke-[2.5]' : 'text-[#FF6E42]'
                      : isLight ? 'text-black' : 'text-slate-400'
                  }`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
};
