import React, { useState, useEffect } from 'react';
import { Waves, Cpu, Navigation, Bot, Truck, FileText, LayoutDashboard, Sparkles, MessageSquare, CloudRain, Download, MapPin, Gauge, Volume2, BookOpen, Bell, Radio, Send, ShieldAlert } from 'lucide-react';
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
  cityName = 'City Flooding Digital Twin (CFDT)',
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

  // Real-time Flash Flood Risk percentage and category calculation
  const probability = Math.min(
    100,
    Math.max(
      0,
      digitalTwinState?.prediction?.overallProbability ??
        (overallRisk === 'critical' ? 88 : overallRisk === 'severe' ? 68 : overallRisk === 'moderate' ? 42 : 18)
    )
  );

  const getRiskMeterTheme = (prob: number) => {
    if (prob >= 75) {
      return {
        textColor: 'text-red-600 dark:text-red-400',
        fillColor: 'bg-red-600',
        badgeBg: 'bg-red-100 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-300 dark:border-red-800',
        label: 'CRITICAL',
        glow: 'shadow-red-500/20'
      };
    } else if (prob >= 50) {
      return {
        textColor: 'text-orange-600 dark:text-orange-400',
        fillColor: 'bg-orange-500',
        badgeBg: 'bg-orange-100 text-orange-800 border-orange-300 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800',
        label: 'SEVERE',
        glow: 'shadow-orange-500/20'
      };
    } else if (prob >= 25) {
      return {
        textColor: 'text-amber-600 dark:text-amber-400',
        fillColor: 'bg-amber-500',
        badgeBg: 'bg-amber-100 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
        label: 'MODERATE',
        glow: 'shadow-amber-500/20'
      };
    } else {
      return {
        textColor: 'text-emerald-600 dark:text-emerald-400',
        fillColor: 'bg-emerald-500',
        badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
        label: 'LOW',
        glow: 'shadow-emerald-500/20'
      };
    }
  };

  const riskTheme = getRiskMeterTheme(probability);

  const [isSpeakingRisk, setIsSpeakingRisk] = useState(false);
  const [isGaugeSyncGlow, setIsGaugeSyncGlow] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      setIsGaugeSyncGlow(true);
      const timer = setTimeout(() => setIsGaugeSyncGlow(false), 1200);
      return () => clearTimeout(timer);
    };
    window.addEventListener('cfdt-data-sync-cycle', handleSync);
    return () => window.removeEventListener('cfdt-data-sync-cycle', handleSync);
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
    <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 shadow-xl select-none">
      {/* 1. TOP UTILITY LINE (Top of structure) - Dedicated line for Telemetry status & Ocean Sapphire Mode */}
      <div className="bg-slate-900/90 dark:bg-[#030919] border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 py-1.5 text-xs font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          {/* Live Telemetry & Location Breadcrumb */}
          <div className="flex items-center space-x-2 text-[11px] text-slate-300">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-bold text-emerald-400">TELEMETRY ACTIVE</span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="text-slate-300 flex items-center space-x-1">
              <MapPin className="w-3 h-3 text-red-400 shrink-0" />
              <span className="font-semibold truncate max-w-[200px] sm:max-w-none">{cityName}</span>
            </span>
          </div>

          {/* Top Line Controls: Theme Customizer (Ocean Sapphire Mode), Disaster SMS Sender & Export */}
          <div className="flex items-center space-x-2 self-end sm:self-auto flex-wrap gap-y-1">
            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                className="h-8 bg-gradient-to-r from-red-950 via-red-900 to-rose-950 hover:from-red-900 hover:to-rose-900 text-red-100 border border-red-500/80 px-3 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow-md hover:shadow-red-900/40"
                title={`Open Disaster SMS Sender (Default: ${defaultPhone})`}
              >
                <Send className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                <span className="font-extrabold">🚨 Send Disaster SMS</span>
                <span className="hidden md:inline text-[10px] bg-red-950 text-red-300 border border-red-700 px-1.5 py-0.2 rounded font-normal">
                  To: {defaultPhone}
                </span>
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
                className="h-8 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-2.5 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow-sm"
                title="Export Digital Twin Telemetry & Disaster Data"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span className="hidden sm:inline">Export Data</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER BAR - App Logo & Flash Flood Risk Gauge */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Brand Cluster */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('digital-twin')}>
            <AppLogo size="md" showText={true} />
          </div>

          {/* Flash Flood Risk Meter Gauge & Audio Voice System */}
          <div className="flex items-center space-x-2.5 justify-between md:justify-end">
            {/* Mobile Compact Risk Badge */}
            <div
              onClick={handleSpeakRisk}
              className={`flex sm:hidden items-center space-x-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-mono font-bold cursor-pointer shadow-sm ${riskTheme.badgeBg}`}
              title="Flash Flood Risk Level - Tap for voice announcement"
            >
              <Gauge className={`w-3.5 h-3.5 ${riskTheme.textColor}`} />
              <span>{probability}% {riskTheme.label}</span>
            </div>

            {/* Desktop Real-Time Flash Flood Risk Meter Gauge */}
            <div className={`hidden sm:flex h-9 items-center space-x-2.5 bg-slate-900/90 dark:bg-slate-900/60 border px-3 rounded-lg font-mono text-xs shadow-inner shrink-0 transition-all duration-700 ease-out ${
              isGaugeSyncGlow
                ? 'border-cyan-500/70 shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                : 'border-slate-800'
            }`}>
              <div className="flex items-center space-x-1.5 shrink-0">
                <Gauge className={`w-3.5 h-3.5 ${riskTheme.textColor} ${probability >= 75 ? 'animate-pulse' : ''}`} />
                <span className="text-slate-400 font-bold text-[10px] tracking-tight">FLASH FLOOD RISK:</span>
              </div>

              {/* Gauge Meter Bar & Numerical Readout */}
              <div className="flex flex-col space-y-0.5 w-20 sm:w-24 lg:w-28">
                <div className="flex justify-between items-center text-[9px] leading-none">
                  <span className={`font-black ${riskTheme.textColor}`}>{probability}%</span>
                  <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded border uppercase ${riskTheme.badgeBg}`}>
                    {riskTheme.label}
                  </span>
                </div>

                {/* Color Spectrum Gauge Track */}
                <div className="relative h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-amber-400 via-orange-500 to-red-600 opacity-25" />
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
                    ? 'bg-red-950 text-red-300 border-red-700 animate-pulse'
                    : 'bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border-cyan-800'
                }`}
              >
                <Volume2 className={`w-3 h-3 ${isSpeakingRisk ? 'text-red-400' : 'text-cyan-400'}`} />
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
      <div className="border-t border-slate-800/80 bg-slate-950/70 backdrop-blur-sm">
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
                      ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-500/20 font-bold'
                      : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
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
