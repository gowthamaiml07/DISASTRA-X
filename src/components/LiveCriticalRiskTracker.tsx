import React, { useState, useEffect } from 'react';
import { DigitalTwinState, RiskCycleLogEntry } from '../types';
import {
  calculateFlashFloodRiskFromModelData,
  executeAutoRiskCycle,
  generateInitialRiskHistory
} from '../services/flashFloodModelService';
import {
  Gauge,
  Activity,
  TrendingUp,
  TrendingDown,
  Clock,
  Play,
  Pause,
  RefreshCw,
  AlertTriangle,
  Waves,
  CloudRain,
  ShieldAlert,
  Layers,
  ChevronRight,
  Sparkles,
  Zap,
  CheckCircle2,
  Sliders,
  History
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Tooltip,
  YAxis,
  XAxis,
  ReferenceLine
} from 'recharts';

interface Props {
  state: DigitalTwinState;
  onStateChange: (newState: DigitalTwinState) => void;
  compact?: boolean;
}

export const LiveCriticalRiskTracker: React.FC<Props> = ({
  state,
  onStateChange,
  compact = false
}) => {
  const [countdown, setCountdown] = useState<number>(20);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isCycleFlashing, setIsCycleFlashing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'factors' | 'history'>('overview');

  const currentProbability =
    state.prediction.overallProbability ??
    (state.prediction.overallRisk === 'critical' ? 84 : 65);

  const riskDelta = state.riskDelta ?? 0;
  const isCritical = currentProbability >= 75;

  // Initialize history if empty
  useEffect(() => {
    if (!state.riskCycleHistory || state.riskCycleHistory.length === 0) {
      const initialHistory = generateInitialRiskHistory(
        currentProbability,
        state.prediction.overallRisk,
        state.rainIntensityFactor,
        state.riverDischargeRate,
        state.zones.filter((z) => z.riskLevel === 'critical').length
      );
      onStateChange({
        ...state,
        riskCycleHistory: initialHistory
      });
    }
  }, []);

  // 20-Second Automated Cycle Timer
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Trigger the 20-second automated model update
          handleExecuteCycle();
          return 20;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, state]);

  const handleExecuteCycle = () => {
    setIsCycleFlashing(true);
    const updated = executeAutoRiskCycle(state, true);
    onStateChange(updated);
    setTimeout(() => setIsCycleFlashing(false), 1400);
  };

  const handleManualTrigger = () => {
    setCountdown(20);
    handleExecuteCycle();
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
  };

  // Factors breakdown from model
  const factors = state.prediction.factorsBreakdown || {
    rainfallContribution: Number(((state.rainIntensityFactor * 40 / 120) * 35).toFixed(1)),
    riverDischargeContribution: Number(((state.riverDischargeRate / 3400) * 30).toFixed(1)),
    zoneInundationContribution: 16.5,
    soilSaturationContribution: 11.7
  };

  // Recharts chart data from riskCycleHistory (reversed to chronological order left-to-right)
  const chartData = (state.riskCycleHistory || [])
    .slice(0, 15)
    .reverse()
    .map((item) => ({
      time: item.timeFormatted,
      probability: item.probability,
      delta: item.delta,
      severity: item.severity,
      criticalThreshold: 75
    }));

  const criticalZones = state.zones.filter(
    (z) => z.riskLevel === 'critical' || z.currentWaterDepthMeters > 1.2
  );

  return (
    <div
      className={`rounded-2xl transition-all duration-700 ease-out border font-sans ${
        isCritical
          ? 'bg-[#092634] border-[#144d67] shadow-2xl'
          : 'bg-[#092634] border-[#144d67] shadow-xl'
      } ${
        isCycleFlashing
          ? 'ring-2 ring-[#FF6E42] shadow-[0_0_24px_rgba(255,110,66,0.35)]'
          : ''
      } ${compact ? 'p-4' : 'p-6'}`}
    >
      {/* Top Header: Title, 20s Automation Badge & Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#144d67] pb-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="bg-[#004E72] text-[#F9F9F9] border border-[#144d67] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
              <Zap className="w-3 h-3 text-[#FF6E42]" />
              <span>AUTOMATED MODEL ENGINE • 20s CADENCE</span>
            </span>
            <span className="text-[10px] font-mono text-[#38b4f0] font-bold flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 text-[#38b4f0]" />
              <span>LIVE DATA FEED</span>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-[#F9F9F9] flex items-center space-x-2">
            <span>Flash Flood Risk & Critical % Live Tracker</span>
          </h3>
          <p className="text-xs text-slate-300">
            Real-time hydrodynamic model tracking fluctuations in precipitation, river discharge, and zone inundation every 20 seconds.
          </p>
        </div>

        {/* 20-Second Ticker & Execution Controls */}
        <div className="flex items-center space-x-2 bg-[#061a24] p-2 rounded-xl border border-[#144d67] shrink-0 font-mono text-xs">
          {/* Countdown Clock */}
          <div className="flex items-center space-x-2 px-2.5 py-1 bg-[#092634] rounded-lg border border-[#144d67]">
            <Clock className={`w-3.5 h-3.5 ${isPaused ? 'text-slate-500' : 'text-[#FF6E42] animate-pulse'}`} />
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-400 leading-none">AUTO-CYCLE IN</span>
              <span className="font-black text-[#F9F9F9] text-sm leading-none mt-0.5">
                {isPaused ? 'PAUSED' : `${countdown}s`}
              </span>
            </div>
          </div>

          {/* Progress Ring Bar */}
          <div className="w-12 bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67] hidden sm:block">
            <div
              className="h-full bg-gradient-to-r from-[#004E72] to-[#FF6E42] transition-all duration-1000 ease-linear"
              style={{ width: `${((20 - countdown) / 20) * 100}%` }}
            />
          </div>

          {/* Pause / Resume Button */}
          <button
            onClick={handleTogglePause}
            className="p-2 bg-[#092634] hover:bg-[#004E72] text-[#F9F9F9] rounded-lg border border-[#144d67] transition cursor-pointer"
            title={isPaused ? 'Resume 20s Automated Cycles' : 'Pause 20s Automated Cycles'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-[#38b4f0]" /> : <Pause className="w-3.5 h-3.5 text-slate-300" />}
          </button>

          {/* Manual Immediate Cycle Button */}
          <button
            onClick={handleManualTrigger}
            className="px-2.5 py-1.5 bg-[#004E72] hover:bg-[#006797] text-[#F9F9F9] rounded-lg border border-[#144d67] font-bold transition flex items-center space-x-1 cursor-pointer"
            title="Force immediate model inference & data cycle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCycleFlashing ? 'animate-spin text-[#FF6E42]' : 'text-[#38b4f0]'}`} />
            <span className="hidden md:inline text-[11px]">Cycle Now</span>
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-5 font-mono">
        {/* Card 1: Live Flash Flood Risk % */}
        <div className={`p-4 rounded-xl border relative overflow-hidden ${
          isCritical
            ? 'bg-[#061a24] border-[#FF6E42] shadow-lg shadow-[#FF6E42]/10'
            : 'bg-[#061a24] border-[#144d67]'
        }`}>
          <div className="flex justify-between items-start text-xs text-slate-400">
            <span className="uppercase text-[10px] font-bold">LIVE FLASH FLOOD RISK</span>
            <Gauge className={`w-4 h-4 ${isCritical ? 'text-[#FF6E42]' : 'text-[#38b4f0]'}`} />
          </div>

          <div className="mt-2 flex items-baseline space-x-2">
            <span className={`text-3xl sm:text-4xl font-black ${
              isCritical ? 'text-[#FF6E42]' : 'text-[#F9F9F9]'
            }`}>
              {currentProbability}%
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
              isCritical
                ? 'bg-[#FF6E42] text-white border-[#ff8a65]'
                : 'bg-[#004E72] text-[#F9F9F9] border-[#144d67]'
            }`}>
              {state.prediction.overallRisk}
            </span>
          </div>

          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between border-t border-[#144d67] pt-2">
            <span>Critical Threshold:</span>
            <span className="text-[#FF6E42] font-bold">≥ 75.0%</span>
          </div>
        </div>

        {/* Card 2: Live Change Delta in Critical % */}
        <div className="bg-[#061a24] p-4 rounded-xl border border-[#144d67]">
          <div className="flex justify-between items-start text-xs text-slate-400">
            <span className="uppercase text-[10px] font-bold">CHANGE IN CRITICAL % (20s)</span>
            <Activity className="w-4 h-4 text-[#38b4f0]" />
          </div>

          <div className="mt-2 flex items-center space-x-2">
            {riskDelta > 0 ? (
              <div className="flex items-center space-x-1 text-[#FF6E42]">
                <TrendingUp className="w-6 h-6 animate-bounce" />
                <span className="text-2xl sm:text-3xl font-black">+{riskDelta}%</span>
              </div>
            ) : riskDelta < 0 ? (
              <div className="flex items-center space-x-1 text-[#38b4f0]">
                <TrendingDown className="w-6 h-6" />
                <span className="text-2xl sm:text-3xl font-black">{riskDelta}%</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-slate-400">
                <span className="text-2xl sm:text-3xl font-black">0.0%</span>
              </div>
            )}
          </div>

          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between border-t border-[#144d67] pt-2">
            <span>Cycle Cadence:</span>
            <span className="text-[#F9F9F9] font-bold">Every 20 Seconds</span>
          </div>
        </div>

        {/* Card 3: Model Inundated Zones At Risk */}
        <div className="bg-[#061a24] p-4 rounded-xl border border-[#144d67]">
          <div className="flex justify-between items-start text-xs text-slate-400">
            <span className="uppercase text-[10px] font-bold">CRITICAL SECTORS</span>
            <ShieldAlert className="w-4 h-4 text-[#FF6E42]" />
          </div>

          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-[#F9F9F9]">
              {criticalZones.length} <span className="text-base font-normal text-slate-400">/ {state.zones.length}</span>
            </span>
          </div>

          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between border-t border-[#144d67] pt-2">
            <span>Peak Water Stage:</span>
            <span className="text-[#FF6E42] font-bold">
              {state.prediction.maxPredictedWaterLevelM?.toFixed(2)}m
            </span>
          </div>
        </div>

        {/* Card 4: Model Telemetry Drivers */}
        <div className="bg-[#061a24] p-4 rounded-xl border border-[#144d67]">
          <div className="flex justify-between items-start text-xs text-slate-400">
            <span className="uppercase text-[10px] font-bold">DATA USED IN MODEL</span>
            <CloudRain className="w-4 h-4 text-[#38b4f0]" />
          </div>

          <div className="mt-1 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400 text-[10px]">Rain Rate:</span>
              <span className="text-[#F9F9F9] font-bold">{(state.rainIntensityFactor * 40).toFixed(1)} mm/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400 text-[10px]">River Discharge:</span>
              <span className="text-[#FF6E42] font-bold">{state.riverDischargeRate} m³/s</span>
            </div>
          </div>

          <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between border-t border-[#144d67] pt-2">
            <span>Soil Saturation:</span>
            <span className="text-[#38b4f0] font-bold">{state.soilSaturationPercent ?? 78}%</span>
          </div>
        </div>
      </div>

      {/* Sub-view Navigation Tabs: Real-Time Trend Curve, Model Factors, 20s Cycle History */}
      <div className="flex items-center space-x-2 border-b border-[#144d67] pb-3 text-xs font-mono">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'overview'
              ? 'bg-[#004E72] text-[#F9F9F9] border border-[#144d67]'
              : 'text-slate-400 hover:text-white bg-[#061a24]'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-[#38b4f0]" />
          <span>20s Live Trend Chart</span>
        </button>

        <button
          onClick={() => setActiveTab('factors')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'factors'
              ? 'bg-[#004E72] text-[#F9F9F9] border border-[#144d67]'
              : 'text-slate-400 hover:text-white bg-[#061a24]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-[#FF6E42]" />
          <span>Data Used in Model Weights</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'history'
              ? 'bg-[#004E72] text-[#F9F9F9] border border-[#144d67]'
              : 'text-slate-400 hover:text-white bg-[#061a24]'
          }`}
        >
          <History className="w-3.5 h-3.5 text-[#38b4f0]" />
          <span>20s Cycle Audit Log ({state.riskCycleHistory?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: Live Area Trend Chart */}
      {activeTab === 'overview' && (
        <div className="pt-4 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400">
            <span>Critical % Progression over 20-Second Automated Model Cycles</span>
            <span className="flex items-center space-x-2 text-[11px]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF6E42]" />
              <span className="text-[#FF6E42] font-bold">Critical Threshold (75%)</span>
            </span>
          </div>

          <div className="h-48 sm:h-56 w-full bg-[#061a24] p-3 rounded-xl border border-[#144d67]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="riskColorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6E42" stopOpacity={0.7} />
                    <stop offset="95%" stopColor="#004E72" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} stroke="#64748b" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#092634',
                    borderColor: '#144d67',
                    borderRadius: '0.75rem',
                    color: '#F9F9F9',
                    fontSize: '11px',
                    fontFamily: 'monospace'
                  }}
                  formatter={(value: any, name: string) => [
                    name === 'probability' ? `${value}% Risk` : `${value}% Threshold`,
                    name === 'probability' ? 'Flash Flood Risk' : 'Critical Limit'
                  ]}
                />
                <ReferenceLine
                  y={75}
                  stroke="#FF6E42"
                  strokeDasharray="4 4"
                  label={{ value: 'CRITICAL 75%', fill: '#FF6E42', fontSize: 9, position: 'insideTopRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="probability"
                  stroke="#FF6E42"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#riskColorGradient)"
                  isAnimationActive={true}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Tab 2: Data Used in Model Breakdown */}
      {activeTab === 'factors' && (
        <div className="pt-4 space-y-4 font-mono text-xs">
          <div className="text-slate-300">
            The Flash Flood Risk % is calculated dynamically using a multi-parameter hydrological model:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Factor 1: Rainfall */}
            <div className="bg-[#061a24] p-3 rounded-xl border border-[#144d67] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#F9F9F9] flex items-center space-x-1.5">
                  <CloudRain className="w-3.5 h-3.5 text-[#38b4f0]" />
                  <span>Precipitation Cloudburst (35% Weight)</span>
                </span>
                <span className="text-[#38b4f0] font-black">{factors.rainfallContribution}%</span>
              </div>
              <div className="w-full bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67]">
                <div
                  className="h-full bg-[#38b4f0]"
                  style={{ width: `${Math.min(100, (factors.rainfallContribution / 35) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400">
                Current Rate: {(state.rainIntensityFactor * 40).toFixed(1)} mm/hr (Factor: {state.rainIntensityFactor}x)
              </div>
            </div>

            {/* Factor 2: River Discharge */}
            <div className="bg-[#061a24] p-3 rounded-xl border border-[#144d67] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#F9F9F9] flex items-center space-x-1.5">
                  <Waves className="w-3.5 h-3.5 text-[#FF6E42]" />
                  <span>Basin River Discharge (30% Weight)</span>
                </span>
                <span className="text-[#FF6E42] font-black">{factors.riverDischargeContribution}%</span>
              </div>
              <div className="w-full bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67]">
                <div
                  className="h-full bg-[#FF6E42]"
                  style={{ width: `${Math.min(100, (factors.riverDischargeContribution / 30) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400">
                Current Gauge: {state.riverDischargeRate} m³/s (Critical channel capacity: 3,400 m³/s)
              </div>
            </div>

            {/* Factor 3: Zone Inundation & Topography */}
            <div className="bg-[#061a24] p-3 rounded-xl border border-[#144d67] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#F9F9F9] flex items-center space-x-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#004E72]" />
                  <span>Zone Inundation Depth (20% Weight)</span>
                </span>
                <span className="text-[#F9F9F9] font-black">{factors.zoneInundationContribution}%</span>
              </div>
              <div className="w-full bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67]">
                <div
                  className="h-full bg-[#004E72]"
                  style={{ width: `${Math.min(100, (factors.zoneInundationContribution / 20) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400">
                {criticalZones.length} of {state.zones.length} urban zones currently submerged/at critical risk
              </div>
            </div>

            {/* Factor 4: Soil Saturation */}
            <div className="bg-[#061a24] p-3 rounded-xl border border-[#144d67] space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-[#F9F9F9] flex items-center space-x-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#38b4f0]" />
                  <span>Catchment Soil Saturation (15% Weight)</span>
                </span>
                <span className="text-[#38b4f0] font-black">{factors.soilSaturationContribution}%</span>
              </div>
              <div className="w-full bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67]">
                <div
                  className="h-full bg-[#38b4f0]"
                  style={{ width: `${Math.min(100, (factors.soilSaturationContribution / 15) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-slate-400">
                Soil Saturation Index: {state.soilSaturationPercent ?? 78}% (High runoff coefficient)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: 20-Second Automated Cycle Audit Log */}
      {activeTab === 'history' && (
        <div className="pt-4 space-y-3 font-mono text-xs">
          <div className="flex justify-between items-center text-slate-400 text-[11px]">
            <span>Automated 20-Second Telemetry Logs</span>
            <span>Latest cycles recorded by model</span>
          </div>

          <div className="bg-[#061a24] rounded-xl border border-[#144d67] overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#092634] text-slate-400 border-b border-[#144d67] text-[10px]">
                <tr>
                  <th className="py-2 px-3">Timestamp</th>
                  <th className="py-2 px-3">Flash Flood Risk %</th>
                  <th className="py-2 px-3">Live Delta</th>
                  <th className="py-2 px-3">Threat Level</th>
                  <th className="py-2 px-3">Rainfall</th>
                  <th className="py-2 px-3">River Flow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#144d67]/50 text-slate-200">
                {(state.riskCycleHistory || []).map((entry, idx) => (
                  <tr key={entry.id || idx} className="hover:bg-[#0d3446]/50 transition">
                    <td className="py-2 px-3 text-[#38b4f0] font-bold">{entry.timeFormatted}</td>
                    <td className="py-2 px-3 font-black text-[#F9F9F9]">{entry.probability}%</td>
                    <td className="py-2 px-3">
                      {entry.delta > 0 ? (
                        <span className="text-[#FF6E42] font-bold">▲ +{entry.delta}%</span>
                      ) : entry.delta < 0 ? (
                        <span className="text-[#38b4f0] font-bold">▼ {entry.delta}%</span>
                      ) : (
                        <span className="text-slate-400">0.0%</span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                        entry.severity === 'critical'
                          ? 'bg-[#FF6E42] text-white'
                          : 'bg-[#004E72] text-[#F9F9F9]'
                      }`}>
                        {entry.severity}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-300">{entry.rainfallMmHr} mm/h</td>
                    <td className="py-2 px-3 text-slate-300">{entry.riverDischargeM3s} m³/s</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
