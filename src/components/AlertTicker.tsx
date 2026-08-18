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
          bg: 'bg-red-600 text-white shadow-lg shadow-red-900/50 animate-pulse border border-red-400',
          badgeText: 'CRITICAL SEVERITY',
          icon: '🚨',
          barClass: 'bg-gradient-to-r from-red-950 via-red-900 to-amber-950 border-red-500 shadow-xl'
        };
      case 'High':
        return {
          bg: 'bg-orange-600 text-white shadow-md border border-orange-400 font-black',
          badgeText: 'HIGH SEVERITY',
          icon: '⚠️',
          barClass: 'bg-gradient-to-r from-orange-950 via-slate-900 to-amber-950 border-orange-500 shadow-lg'
        };
      case 'Medium':
        return {
          bg: 'bg-amber-500 text-slate-950 font-black border border-amber-300',
          badgeText: 'MEDIUM SEVERITY',
          icon: '⚡',
          barClass: 'bg-gradient-to-r from-amber-950 via-slate-900 to-slate-950 border-amber-600'
        };
      case 'Low':
      default:
        return {
          bg: 'bg-emerald-950 text-emerald-300 border border-emerald-700 font-bold',
          badgeText: 'LOW SEVERITY',
          icon: '🟢',
          barClass: 'bg-slate-900 border-slate-800 text-slate-300'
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
    `🛡️ Digital Twin Active Monitoring Mode: All Micro-Sensors Operational across ${state.zones.length} Zones`
  ];

  const messagesToDisplay = severityLevel === 'Critical' || severityLevel === 'High' ? criticalAlertMessages : normalMessages;

  if (isDismissed && (severityLevel === 'Critical' || severityLevel === 'High')) {
    return (
      <div className="bg-red-950/90 border-b border-red-800 text-red-200 px-4 py-1.5 flex items-center justify-between text-xs font-mono font-bold">
        <div className="flex items-center space-x-2">
          <Siren className="w-4 h-4 text-red-400 animate-pulse" />
          <span>⚠️ EMERGENCY ALERT TICKER MUTED ({severityLevel.toUpperCase()} SEVERITY - {calculatedFloodRiskPercent}% FLOOD RISK IN {state.cityName.toUpperCase()})</span>
        </div>
        <button
          onClick={() => setIsDismissed(false)}
          className="text-red-300 hover:text-white underline text-[11px] cursor-pointer"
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
                ? 'bg-red-600 text-slate-950 animate-pulse shadow-lg'
                : severityLevel === 'High'
                ? 'bg-orange-600 text-white shadow'
                : severityLevel === 'Medium'
                ? 'bg-amber-500 text-slate-950 font-bold'
                : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
            }`}
          >
            {severityLevel === 'Critical' ? <Siren className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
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
              <span className="bg-red-950 text-red-300 border border-red-800 px-1.5 py-0.5 rounded font-bold" title="Critical Risk Zones">
                CRIT: {zoneSeverityCounts.critical}
              </span>
              <span className="bg-orange-950 text-orange-300 border border-orange-800 px-1.5 py-0.5 rounded font-bold" title="High Risk Zones">
                HIGH: {zoneSeverityCounts.high}
              </span>
              <span className="bg-amber-950 text-amber-300 border border-amber-800 px-1.5 py-0.5 rounded font-bold" title="Medium Risk Zones">
                MED: {zoneSeverityCounts.medium}
              </span>
              <span className="bg-emerald-950 text-emerald-300 border border-emerald-800 px-1.5 py-0.5 rounded font-bold" title="Low Risk Zones">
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
                  isExceedingThreshold ? 'text-white drop-shadow' : 'text-slate-300'
                }`}
              >
                <span>{msg}</span>
                <span className="text-red-400 opacity-60 ml-4">•</span>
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
              className="hidden sm:flex items-center space-x-1 bg-red-500 hover:bg-red-400 text-slate-950 font-black text-[11px] px-2.5 py-1 rounded-lg transition cursor-pointer shadow-md"
            >
              <Zap className="w-3.5 h-3.5 fill-slate-950" />
              <span>Evacuate</span>
            </button>
          )}

          {isExceedingThreshold && onOpenChat && (
            <button
              onClick={onOpenChat}
              className="hidden md:flex items-center space-x-1 bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-cyan-700 font-bold text-[11px] px-2.5 py-1 rounded-lg transition cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
              <span>ResQ-AI</span>
            </button>
          )}

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 hover:bg-red-900/60 rounded text-slate-300 hover:text-white transition cursor-pointer"
            title="Dismiss Ticker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
