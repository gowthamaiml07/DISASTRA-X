import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DigitalTwinState, RiskCycleLogEntry } from '../types';
import { RiskIndicatorBadge } from './RiskIndicatorBadge';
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

  const stateRef = useRef(state);
  stateRef.current = state;
  const onStateChangeRef = useRef(onStateChange);
  onStateChangeRef.current = onStateChange;

  const handleExecuteCycle = useCallback(() => {
    setIsCycleFlashing(true);
    const updated = executeAutoRiskCycle(stateRef.current, true);
    onStateChangeRef.current(updated);
    setTimeout(() => setIsCycleFlashing(false), 1400);
  }, []);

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
      setTimeout(() => {
        onStateChangeRef.current({
          ...stateRef.current,
          riskCycleHistory: initialHistory
        });
      }, 0);
    }
  }, [currentProbability, state.prediction.overallRisk, state.rainIntensityFactor, state.riverDischargeRate, state.riskCycleHistory, state.zones]);

  // 20-Second Automated Cycle Timer
  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Trigger the 20-second automated model update on the next tick outside React updater
          setTimeout(() => {
            handleExecuteCycle();
          }, 0);
          return 20;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isPaused, handleExecuteCycle]);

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
          ? 'bg-black border-red-500/60 shadow-2xl'
          : 'bg-black border-zinc-800 shadow-xl'
      } ${
        isCycleFlashing
          ? 'ring-1 ring-red-500 shadow-[0_0_24px_rgba(239,68,68,0.25)]'
          : ''
      } ${compact ? 'p-4' : 'p-6'}`}
    >
      {/* Top Header: Title, 20s Automation Badge & Countdown */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="bg-zinc-900 text-zinc-200 border border-zinc-700 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full flex items-center space-x-1">
              <Zap className="w-3 h-3 text-red-500" />
              <span>AUTOMATED MODEL ENGINE • 20s CADENCE</span>
            </span>
            <span className="text-[10px] font-mono text-zinc-400 font-bold flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 text-red-400" />
              <span>LIVE DATA FEED</span>
            </span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-zinc-100 flex items-center space-x-2">
            <span>Flash Flood Risk & Critical % Live Tracker</span>
          </h3>
          <p className="text-xs text-zinc-400">
            Real-time hydrodynamic model tracking fluctuations in precipitation, river discharge, and zone inundation every 20 seconds.
          </p>
        </div>

        {/* 20-Second Ticker & Execution Controls */}
        <div className="flex items-center space-x-2 bg-zinc-950 p-2 rounded-xl border border-zinc-800 shrink-0 font-mono text-xs">
          {/* Countdown Clock */}
          <div className="flex items-center space-x-2 px-2.5 py-1 bg-black rounded-lg border border-zinc-800">
            <Clock className={`w-3.5 h-3.5 ${isPaused ? 'text-zinc-600' : 'text-red-500 animate-pulse'}`} />
            <div className="flex flex-col">
              <span className="text-[9px] text-zinc-500 leading-none">AUTO-CYCLE IN</span>
              <span className="font-black text-zinc-100 text-sm leading-none mt-0.5">
                {isPaused ? 'PAUSED' : `${countdown}s`}
              </span>
            </div>
          </div>

          {/* Progress Ring Bar */}
          <div className="w-12 bg-black h-2 rounded-full overflow-hidden border border-zinc-800 hidden sm:block">
            <div
              className="h-full bg-red-600 transition-all duration-1000 ease-linear"
              style={{ width: `${((20 - countdown) / 20) * 100}%` }}
            />
          </div>

          {/* Pause / Resume Button */}
          <button
            onClick={handleTogglePause}
            className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-lg border border-zinc-800 transition cursor-pointer"
            title={isPaused ? 'Resume 20s Automated Cycles' : 'Pause 20s Automated Cycles'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5 text-red-400" /> : <Pause className="w-3.5 h-3.5 text-zinc-400" />}
          </button>

          {/* Manual Immediate Cycle Button */}
          <button
            onClick={handleManualTrigger}
            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg border border-red-500 font-bold transition flex items-center space-x-1 cursor-pointer"
            title="Force immediate model inference & data cycle"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCycleFlashing ? 'animate-spin text-white' : 'text-zinc-200'}`} />
            <span className="hidden md:inline text-[11px]">Cycle Now</span>
          </button>
        </div>
      </div>

      {/* Main Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-5 font-mono">
        {/* Card 1: Live Flash Flood Risk % */}
        <div className={`p-4 rounded-xl border relative overflow-hidden ${
          isCritical
            ? 'bg-zinc-950 border-red-500/70 shadow-lg shadow-red-950/20'
            : 'bg-zinc-950 border-zinc-800'
        }`}>
          <div className="flex justify-between items-start text-xs text-zinc-400">
            <span className="uppercase text-[10px] font-bold">LIVE FLASH FLOOD RISK</span>
            <Gauge className={`w-4 h-4 ${isCritical ? 'text-red-500' : 'text-zinc-400'}`} />
          </div>

          <div className="mt-2 flex items-baseline space-x-2">
            <span className={`text-3xl sm:text-4xl font-black ${
              isCritical ? 'text-red-500' : 'text-zinc-100'
            }`}>
              {currentProbability}%
            </span>
            <RiskIndicatorBadge
              severity={state.prediction.overallRisk}
              size="sm"
              variant="solid"
            />
          </div>

          <div className="mt-2 text-[10px] text-zinc-500 flex items-center justify-between border-t border-zinc-800 pt-2">
            <span>Critical Threshold:</span>
            <span className="text-red-400 font-bold">≥ 75.0%</span>
          </div>
        </div>

        {/* Card 2: Live Change Delta in Critical % */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
          <div className="flex justify-between items-start text-xs text-zinc-400">
            <span className="uppercase text-[10px] font-bold">CHANGE IN CRITICAL % (20s)</span>
            <Activity className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="mt-2 flex items-center space-x-2">
            {riskDelta > 0 ? (
              <div className="flex items-center space-x-1 text-red-500">
                <TrendingUp className="w-6 h-6 animate-bounce" />
                <span className="text-2xl sm:text-3xl font-black">+{riskDelta}%</span>
              </div>
            ) : riskDelta < 0 ? (
              <div className="flex items-center space-x-1 text-emerald-400">
                <TrendingDown className="w-6 h-6" />
                <span className="text-2xl sm:text-3xl font-black">{riskDelta}%</span>
              </div>
            ) : (
              <div className="flex items-center space-x-1 text-zinc-400">
                <span className="text-2xl sm:text-3xl font-black">0.0%</span>
              </div>
            )}
          </div>

          <div className="mt-2 text-[10px] text-zinc-500 flex items-center justify-between border-t border-zinc-800 pt-2">
            <span>Cycle Cadence:</span>
            <span className="text-zinc-200 font-bold">Every 20 Seconds</span>
          </div>
        </div>

        {/* Card 3: Model Inundated Zones At Risk */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
          <div className="flex justify-between items-start text-xs text-zinc-400">
            <span className="uppercase text-[10px] font-bold">CRITICAL SECTORS</span>
            <ShieldAlert className="w-4 h-4 text-red-500" />
          </div>

          <div className="mt-2 flex items-baseline space-x-2">
            <span className="text-2xl sm:text-3xl font-black text-zinc-100">
              {criticalZones.length} <span className="text-base font-normal text-zinc-500">/ {state.zones.length}</span>
            </span>
          </div>

          <div className="mt-2 text-[10px] text-zinc-500 flex items-center justify-between border-t border-zinc-800 pt-2">
            <span>Peak Water Stage:</span>
            <span className="text-red-400 font-bold">
              {state.prediction.maxPredictedWaterLevelM?.toFixed(2)}m
            </span>
          </div>
        </div>

        {/* Card 4: Model Telemetry Drivers */}
        <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800">
          <div className="flex justify-between items-start text-xs text-zinc-400">
            <span className="uppercase text-[10px] font-bold">DATA USED IN MODEL</span>
            <CloudRain className="w-4 h-4 text-zinc-400" />
          </div>

          <div className="mt-1 space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-zinc-500 text-[10px]">Rain Rate:</span>
              <span className="text-zinc-100 font-bold">{(state.rainIntensityFactor * 40).toFixed(1)} mm/h</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 text-[10px]">River Discharge:</span>
              <span className="text-red-400 font-bold">{state.riverDischargeRate} m³/s</span>
            </div>
          </div>

          <div className="mt-2 text-[10px] text-zinc-500 flex items-center justify-between border-t border-zinc-800 pt-2">
            <span>Soil Saturation:</span>
            <span className="text-zinc-200 font-bold">{state.soilSaturationPercent ?? 78}%</span>
          </div>
        </div>
      </div>

      {/* Sub-view Navigation Tabs: Real-Time Trend Curve, Model Factors, 20s Cycle History */}
      <div className="flex items-center space-x-2 border-b border-zinc-800 pb-3 text-xs font-mono">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'overview'
              ? 'bg-zinc-900 text-zinc-100 border border-zinc-700'
              : 'text-zinc-400 hover:text-white bg-black border border-zinc-800'
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-red-500" />
          <span>20s Live Trend Chart</span>
        </button>

        <button
          onClick={() => setActiveTab('factors')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'factors'
              ? 'bg-zinc-900 text-zinc-100 border border-zinc-700'
              : 'text-zinc-400 hover:text-white bg-black border border-zinc-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 text-red-400" />
          <span>Data Used in Model Weights</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'history'
              ? 'bg-zinc-900 text-zinc-100 border border-zinc-700'
              : 'text-zinc-400 hover:text-white bg-black border border-zinc-800'
          }`}
        >
          <History className="w-3.5 h-3.5 text-zinc-400" />
          <span>20s Cycle Audit Log ({state.riskCycleHistory?.length || 0})</span>
        </button>
      </div>

      {/* Tab 1: Live Area Trend Chart */}
      {activeTab === 'overview' && (
        <div className="pt-4 space-y-3">
          <div className="flex justify-between items-center text-xs font-mono text-zinc-400">
            <span>Critical % Progression over 20-Second Automated Model Cycles</span>
            <span className="flex items-center space-x-2 text-[11px]">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <span className="text-red-400 font-bold">Critical Threshold (75%)</span>
            </span>
          </div>

          <div className="h-48 sm:h-56 w-full bg-zinc-950 p-3 rounded-xl border border-zinc-800">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="riskColorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#52525b" tick={{ fontSize: 10, fill: '#a1a1aa' }} />
                <YAxis domain={[0, 100]} stroke="#52525b" tick={{ fontSize: 10, fill: '#a1a1aa' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    borderColor: '#27272a',
                    borderRadius: '0.75rem',
                    color: '#f4f4f5',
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
                  stroke="#ef4444"
                  strokeDasharray="4 4"
                  label={{ value: 'CRITICAL 75%', fill: '#ef4444', fontSize: 9, position: 'insideTopRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="probability"
                  stroke="#ef4444"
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
          <div className="text-zinc-300">
            The Flash Flood Risk % is calculated dynamically using a multi-parameter hydrological model:
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Factor 1: Rainfall */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-zinc-100 flex items-center space-x-1.5">
                  <CloudRain className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Precipitation Cloudburst (35% Weight)</span>
                </span>
                <span className="text-zinc-100 font-black">{factors.rainfallContribution}%</span>
              </div>
              <div className="w-full bg-black h-2 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-red-600"
                  style={{ width: `${Math.min(100, (factors.rainfallContribution / 35) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500">
                Current Rate: {(state.rainIntensityFactor * 40).toFixed(1)} mm/hr (Factor: {state.rainIntensityFactor}x)
              </div>
            </div>

            {/* Factor 2: River Discharge */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-zinc-100 flex items-center space-x-1.5">
                  <Waves className="w-3.5 h-3.5 text-red-500" />
                  <span>Basin River Discharge (30% Weight)</span>
                </span>
                <span className="text-red-400 font-black">{factors.riverDischargeContribution}%</span>
              </div>
              <div className="w-full bg-black h-2 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-red-600"
                  style={{ width: `${Math.min(100, (factors.riverDischargeContribution / 30) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500">
                Current Gauge: {state.riverDischargeRate} m³/s (Critical channel capacity: 3,400 m³/s)
              </div>
            </div>

            {/* Factor 3: Zone Inundation & Topography */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-zinc-100 flex items-center space-x-1.5">
                  <Layers className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Zone Inundation Depth (20% Weight)</span>
                </span>
                <span className="text-zinc-100 font-black">{factors.zoneInundationContribution}%</span>
              </div>
              <div className="w-full bg-black h-2 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-zinc-600"
                  style={{ width: `${Math.min(100, (factors.zoneInundationContribution / 20) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500">
                {criticalZones.length} of {state.zones.length} urban zones currently submerged/at critical risk
              </div>
            </div>

            {/* Factor 4: Soil Saturation */}
            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-zinc-100 flex items-center space-x-1.5">
                  <Activity className="w-3.5 h-3.5 text-zinc-300" />
                  <span>Catchment Soil Saturation (15% Weight)</span>
                </span>
                <span className="text-zinc-100 font-black">{factors.soilSaturationContribution}%</span>
              </div>
              <div className="w-full bg-black h-2 rounded-full overflow-hidden border border-zinc-800">
                <div
                  className="h-full bg-red-800"
                  style={{ width: `${Math.min(100, (factors.soilSaturationContribution / 15) * 100)}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-500">
                Soil Saturation Index: {state.soilSaturationPercent ?? 78}% (High runoff coefficient)
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: 20-Second Automated Cycle Audit Log */}
      {activeTab === 'history' && (
        <div className="pt-4 space-y-3 font-mono text-xs">
          <div className="flex justify-between items-center text-zinc-400 text-[11px]">
            <span>Automated 20-Second Telemetry Logs</span>
            <span>Latest cycles recorded by model</span>
          </div>

          <div className="bg-zinc-950 rounded-xl border border-zinc-800 overflow-hidden max-h-56 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-black text-zinc-400 border-b border-zinc-800 text-[10px]">
                <tr>
                  <th className="py-2 px-3">Timestamp</th>
                  <th className="py-2 px-3">Flash Flood Risk %</th>
                  <th className="py-2 px-3">Live Delta</th>
                  <th className="py-2 px-3">Threat Level</th>
                  <th className="py-2 px-3">Rainfall</th>
                  <th className="py-2 px-3">River Flow</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-zinc-200">
                {(state.riskCycleHistory || []).map((entry, idx) => (
                  <tr key={entry.id || idx} className="hover:bg-zinc-900/60 transition">
                    <td className="py-2 px-3 text-zinc-400 font-bold">{entry.timeFormatted}</td>
                    <td className="py-2 px-3 font-black text-zinc-100">{entry.probability}%</td>
                    <td className="py-2 px-3">
                      {entry.delta > 0 ? (
                        <span className="text-red-500 font-bold">▲ +{entry.delta}%</span>
                      ) : entry.delta < 0 ? (
                        <span className="text-emerald-400 font-bold">▼ {entry.delta}%</span>
                      ) : (
                        <span className="text-zinc-500">0.0%</span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      <RiskIndicatorBadge
                        severity={entry.severity}
                        size="xs"
                        variant="subtle"
                        showPing={false}
                      />
                    </td>
                    <td className="py-2 px-3 text-zinc-300">{entry.rainfallMmHr} mm/h</td>
                    <td className="py-2 px-3 text-zinc-300">{entry.riverDischargeM3s} m³/s</td>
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
