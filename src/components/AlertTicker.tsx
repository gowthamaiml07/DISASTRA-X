import React, { useState } from 'react';
import {
  Siren,
  AlertTriangle,
  Volume2,
  VolumeX,
  Zap,
  ArrowRight,
  ShieldAlert,
  Radio,
  CheckCircle,
  X
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { LiveStatusReader } from './LiveStatusReader';

interface AlertTickerProps {
  state: DigitalTwinState;
  onOpenChat?: () => void;
  onOpenEvacuation?: () => void;
}

export const AlertTicker: React.FC<AlertTickerProps> = ({
  state,
  onOpenChat,
  onOpenEvacuation
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  // Calculate critical flood risk threshold
  const maxWaterDepth = Math.max(...state.zones.map((z) => z.currentWaterDepthMeters), 0);
  const riverGauge = state.prediction.maxPredictedWaterLevelM;
  const isRiskCritical = state.prediction.overallRisk === 'critical';
  const rainFactor = state.rainIntensityFactor;

  let calculatedFloodRiskPercent = isRiskCritical ? 92 : state.prediction.overallRisk === 'severe' ? 78 : state.prediction.overallRisk === 'moderate' ? 55 : 25;
  if (riverGauge > 7.0) calculatedFloodRiskPercent = Math.max(calculatedFloodRiskPercent, 89);
  if (maxWaterDepth > 1.2) calculatedFloodRiskPercent = Math.max(calculatedFloodRiskPercent, 91);
  if (rainFactor > 2.5) calculatedFloodRiskPercent = Math.max(calculatedFloodRiskPercent, 88);

  const isExceedingThreshold = calculatedFloodRiskPercent >= 85 || isRiskCritical;

  // Derive real-time severity level (Low / Medium / High / Critical)
  let severityLevel: 'Critical' | 'High' | 'Medium' | 'Low' = 'Low';
  if (calculatedFloodRiskPercent >= 85 || isRiskCritical || maxWaterDepth >= 2.0) {
    severityLevel = 'Critical';
  } else if (calculatedFloodRiskPercent >= 70 || state.prediction.overallRisk === 'severe' || maxWaterDepth >= 1.2) {
    severityLevel = 'High';
  } else if (calculatedFloodRiskPercent >= 45 || state.prediction.overallRisk === 'moderate' || maxWaterDepth >= 0.5) {
    severityLevel = 'Medium';
  } else {
    severityLevel = 'Low';
  }

  const badgeConfig = (() => {
    switch (severityLevel) {
      case 'Critical':
        return {
          bg: 'bg-red-600 text-white font-black border border-red-500 shadow-sm',
          badgeText: 'CRITICAL SEVERITY',
          icon: '🚨',
          barClass: 'bg-black border-b border-red-600/80 text-zinc-100'
        };
      case 'High':
        return {
          bg: 'bg-red-700 text-white font-black border border-red-600 shadow-sm',
          badgeText: 'HIGH SEVERITY',
          icon: '⚠️',
          barClass: 'bg-black border-b border-red-700/60 text-zinc-100'
        };
      case 'Medium':
        return {
          bg: 'bg-zinc-900 text-zinc-200 font-bold border border-zinc-700',
          badgeText: 'MEDIUM SEVERITY',
          icon: '⚡',
          barClass: 'bg-black border-b border-zinc-800 text-zinc-300'
        };
      case 'Low':
      default:
        return {
          bg: 'bg-zinc-950 text-zinc-400 border border-zinc-800 font-bold',
          badgeText: 'LOW SEVERITY',
          icon: '🟢',
          barClass: 'bg-black border-b border-zinc-800 text-zinc-400'
        };
    }
  })();

  // Counts of zones per severity category for quick display
  const zoneSeverityCounts = {
    critical: state.zones.filter(z => z.currentWaterDepthMeters >= 2.0 || z.riskLevel === 'critical').length,
    high: state.zones.filter(z => (z.currentWaterDepthMeters >= 1.0 && z.currentWaterDepthMeters < 2.0) || z.riskLevel === 'severe').length,
    medium: state.zones.filter(z => (z.currentWaterDepthMeters >= 0.3 && z.currentWaterDepthMeters < 1.0) || z.riskLevel === 'moderate').length,
    low: state.zones.filter(z => z.currentWaterDepthMeters < 0.3 && z.riskLevel === 'low').length
  };

  // Generate dynamic location-based emergency ticker messages
  const criticalAlertMessages = [
    `🚨 CRITICAL EVACUATION ORDER IN ${state.cityName.toUpperCase()}: WATER LEVEL AT ${riverGauge.toFixed(2)}M EXCEEDS DANGER MARK`,
    `⚠️ SECTOR INUNDATION ALERT: MAX ZONE WATER DEPTH REACHED ${maxWaterDepth.toFixed(2)}M WITH ${rainFactor}X MONSOON RAIN`,
    `⚡ NDRF ARMY RECON TEAMS ALLOCATED ${state.resources.boatsAllocated} RESCUE BOATS & ${state.resources.rescueTeamsAllocated} RESCUE UNITS`,
    `🚑 HIGH-RIDGE EMERGENCY SHELTER INTAKE OPEN AT CAPACITY ${state.resources.sheltersCapacityAllocated} CITIZENS`,
    `📢 DEEP LEARNING MODEL PREDICTS +0.4M RIVER CREST WITHIN NEXT 3 HOURS — PROCEED TO ELEVATED CORRIDORS IMMEDIATELY`
  ];

  const normalMessages = [
    `🟢 TELEMETRY SYSTEM NOMINAL IN ${state.cityName.toUpperCase()}: Flood Risk ${calculatedFloodRiskPercent}% (Severity: ${severityLevel.toUpperCase()})`,
    `🌧️ Monsoon Rainfall Rate: ${state.rainIntensityFactor}x | River Discharge: ${state.riverDischargeRate} m³/s`,
    `🛡️ DISASTER-X Active Monitoring Mode: All Micro-Sensors Operational across ${state.zones.length} Zones`
  ];

  const messagesToDisplay = severityLevel === 'Critical' || severityLevel === 'High' ? criticalAlertMessages : normalMessages;

  if (isDismissed && (severityLevel === 'Critical' || severityLevel === 'High')) {
    return (
      <div className="bg-black border-b border-red-800 text-red-400 px-4 py-1.5 flex items-center justify-between text-xs font-mono font-bold">
        <div className="flex items-center space-x-2">
          <Siren className="w-4 h-4 text-red-500 animate-pulse" />
          <span>⚠️ EMERGENCY ALERT TICKER MUTED ({severityLevel.toUpperCase()} SEVERITY - {calculatedFloodRiskPercent}% FLOOD RISK IN {state.cityName.toUpperCase()})</span>
        </div>
        <button
          onClick={() => setIsDismissed(false)}
          className="text-red-400 hover:text-white underline text-[11px] cursor-pointer"
        >
          Restore Alert Ticker
        </button>
      </div>
    );
  }

  return (
    <div className={`w-full border-b sticky top-0 z-50 transition-colors duration-500 font-mono ${badgeConfig.barClass}`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
        
        {/* Left Badge Area with Color-Coded Severity Badge & Risk % */}
        <div className="flex items-center space-x-2 flex-shrink-0">
          <div
            className={`p-1.5 rounded-lg flex items-center justify-center font-black ${
              severityLevel === 'Critical'
                ? 'bg-red-600 text-white animate-pulse'
                : severityLevel === 'High'
                ? 'bg-red-700 text-white'
                : severityLevel === 'Medium'
                ? 'bg-zinc-900 text-zinc-200 border border-zinc-700'
                : 'bg-zinc-950 text-zinc-400 border border-zinc-800'
            }`}
          >
            {severityLevel === 'Critical' ? <Siren className="w-4 h-4" /> : <Radio className="w-4 h-4 text-red-500" />}
          </div>

          {/* Color-Coded Severity Badge */}
          <div className="flex items-center space-x-1.5">
            <span
              className={`px-2.5 py-1 rounded text-[10px] uppercase tracking-wider flex items-center space-x-1 ${badgeConfig.bg}`}
            >
              <span>{badgeConfig.icon}</span>
              <span>{badgeConfig.badgeText}</span>
              <span className="opacity-80">({calculatedFloodRiskPercent}%)</span>
            </span>

            {/* Micro Zone Severity Breakdown Badges */}
            <div className="hidden lg:flex items-center space-x-1 text-[9px]">
              <span className="bg-black text-red-400 border border-red-800 px-1.5 py-0.5 rounded font-bold" title="Critical Risk Zones">
                CRIT: {zoneSeverityCounts.critical}
              </span>
              <span className="bg-black text-red-300 border border-zinc-800 px-1.5 py-0.5 rounded font-bold" title="High Risk Zones">
                HIGH: {zoneSeverityCounts.high}
              </span>
              <span className="bg-black text-zinc-300 border border-zinc-800 px-1.5 py-0.5 rounded font-bold" title="Medium Risk Zones">
                MED: {zoneSeverityCounts.medium}
              </span>
              <span className="bg-black text-zinc-400 border border-zinc-800 px-1.5 py-0.5 rounded font-bold" title="Low Risk Zones">
                LOW: {zoneSeverityCounts.low}
              </span>
            </div>
          </div>
        </div>

        {/* Middle Scrolling Marquee Ticker */}
        <div className="flex-1 overflow-hidden relative mx-2">
          <div className="whitespace-nowrap inline-block animate-marquee flex items-center space-x-8 text-xs font-bold">
            {messagesToDisplay.map((msg, idx) => (
              <span
                key={idx}
                className={`inline-flex items-center space-x-2 ${
                  isExceedingThreshold ? 'text-zinc-100' : 'text-zinc-300'
                }`}
              >
                <span>{msg}</span>
                <span className="text-red-500 opacity-60 ml-4">•</span>
              </span>
            ))}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center space-x-2 flex-shrink-0">
          {/* ARIA-compliant Web Speech Voice Reader */}
          <LiveStatusReader state={state} />

          {isExceedingThreshold && onOpenEvacuation && (
            <button
              onClick={onOpenEvacuation}
              className="hidden sm:flex items-center space-x-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[11px] px-2.5 py-1 rounded-lg transition cursor-pointer shadow-md"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>Evacuate</span>
            </button>
          )}

          {isExceedingThreshold && onOpenChat && (
            <button
              onClick={onOpenChat}
              className="hidden md:flex items-center space-x-1 bg-zinc-900 hover:bg-zinc-800 text-red-400 border border-red-500/40 font-bold text-[11px] px-2.5 py-1 rounded-lg transition cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
              <span>ResQ-AI</span>
            </button>
          )}

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition cursor-pointer"
            title="Dismiss Ticker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
