import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';
import { DigitalTwinState, EvacuationRoute } from '../types';
import {
  TrendingUp,
  Clock,
  Zap,
  ShieldCheck,
  Compass,
  AlertTriangle,
  Info,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

interface RouteEfficiencyChartProps {
  routes: EvacuationRoute[];
  digitalTwinState?: DigitalTwinState;
  selectedRoute?: EvacuationRoute;
}

export const RouteEfficiencyChart: React.FC<RouteEfficiencyChartProps> = ({
  routes,
  digitalTwinState,
  selectedRoute
}) => {
  const [viewMode, setViewMode] = useState<'time' | 'efficiency'>('time');

  // Baseline parameters derived from digital twin state
  const rainFactor = digitalTwinState?.rainIntensityFactor || 1.8;
  const peakHour = digitalTwinState?.prediction.peakInundationHour || 8;
  const activeRouteName = selectedRoute?.routeName || routes[0]?.routeName || 'Primary Dynamic Corridor';

  // Generate 24-hour forecast data cycle (Hour 0 to Hour 24)
  const forecastData = Array.from({ length: 25 }, (_, hour) => {
    // Model flood surge intensity bell curve centered around peakHour
    const surgeFactor = Math.exp(-Math.pow(hour - peakHour, 2) / 18); // 0.0 to 1.0 peak
    const waterDepthM = Math.max(0.1, Number((surgeFactor * (digitalTwinState?.prediction.maxPredictedWaterLevelM || 2.8)).toFixed(2)));

    // Baseline unoptimized route time: static routes get severely bogged down or blocked during flood peak
    const baselineBaseMins = selectedRoute ? selectedRoute.distanceKm * 2.5 : 28;
    const baselineDelay = Math.round(surgeFactor * 65 * (rainFactor / 1.5));
    const baselineTimeMins = Math.round(baselineBaseMins + baselineDelay);

    // AI-Optimized route time: dynamic rerouting around flooded waypoints keeps time low
    const aiBaseMins = selectedRoute ? Math.round(selectedRoute.estimatedTimeMins * 0.85) : 22;
    const aiDelay = Math.round(surgeFactor * 12);
    const aiOptimizedTimeMins = Math.round(aiBaseMins + aiDelay);

    // Time saved & Efficiency Gain %
    const timeSavedMins = Math.max(0, baselineTimeMins - aiOptimizedTimeMins);
    const efficiencyGainPct = Math.round((timeSavedMins / baselineTimeMins) * 100);

    // Evacuation Throughput (Vehicles per hour)
    const baselineCapacity = Math.max(80, Math.round(1200 * (1 - surgeFactor * 0.75)));
    const aiCapacity = Math.round(1150 * (1 - surgeFactor * 0.20));

    const timeLabel = hour === 0 ? 'T+0h (Now)' : hour === 12 ? 'T+12h' : hour === 24 ? 'T+24h' : `T+${hour}h`;

    return {
      hour,
      timeLabel,
      baselineTimeMins,
      aiOptimizedTimeMins,
      timeSavedMins,
      efficiencyGainPct,
      waterDepthM,
      baselineCapacity,
      aiCapacity
    };
  });

  // Calculate summary metrics
  const avgBaselineTime = Math.round(forecastData.reduce((acc, d) => acc + d.baselineTimeMins, 0) / forecastData.length);
  const avgAiTime = Math.round(forecastData.reduce((acc, d) => acc + d.aiOptimizedTimeMins, 0) / forecastData.length);
  const maxEfficiencyGain = Math.max(...forecastData.map((d) => d.efficiencyGainPct));
  const totalAvgTimeSaved = avgBaselineTime - avgAiTime;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 font-sans">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-950 to-cyan-950 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>24-HOUR FORECAST EFFICIENCY ANALYTICS (RECHARTS)</span>
          </div>
          <h3 className="text-xl font-black text-white flex items-center space-x-2">
            <span>Route Efficiency vs. Time Forecast</span>
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Simulates evacuation travel times over a 24-hour flood cycle, comparing unoptimized baseline routes against AI-rerouted corridors for <strong className="text-cyan-400">{activeRouteName}</strong>.
          </p>
        </div>

        {/* View Toggle Buttons */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 self-start md:self-center font-mono text-xs">
          <button
            onClick={() => setViewMode('time')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              viewMode === 'time'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Evacuation Duration (mins)</span>
          </button>

          <button
            onClick={() => setViewMode('efficiency')}
            className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              viewMode === 'efficiency'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Efficiency Gain (%)</span>
          </button>
        </div>
      </div>

      {/* KPI Highlight Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase block font-bold">Baseline Avg Duration</span>
          <span className="text-amber-400 font-extrabold text-lg block mt-0.5">{avgBaselineTime} mins</span>
          <span className="text-[10px] text-slate-500 block">Unoptimized static routes</span>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase block font-bold">AI Optimized Avg Duration</span>
          <span className="text-cyan-400 font-extrabold text-lg block mt-0.5">{avgAiTime} mins</span>
          <span className="text-[10px] text-emerald-400 block font-semibold">✓ Flood-avoidance active</span>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase block font-bold">Average Time Saved</span>
          <span className="text-emerald-400 font-extrabold text-lg block mt-0.5">-{totalAvgTimeSaved} mins</span>
          <span className="text-[10px] text-slate-400 block">Per evacuation trip</span>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800">
          <span className="text-slate-400 text-[10px] uppercase block font-bold">Peak Efficiency Gain</span>
          <span className="text-emerald-400 font-extrabold text-lg block mt-0.5">+{maxEfficiencyGain}%</span>
          <span className="text-[10px] text-amber-400 block">During T+{peakHour}h flood crest</span>
        </div>
      </div>

      {/* Recharts Chart Container */}
      <div className="h-80 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={forecastData} margin={{ top: 15, right: 20, bottom: 20, left: 10 }}>
            <defs>
              <linearGradient id="aiTimeGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="baselineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="efficiencyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />

            <XAxis
              dataKey="timeLabel"
              stroke="#cbd5e1"
              tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
              dy={8}
            />

            {viewMode === 'time' ? (
              <>
                {/* Y-Axis: Evacuation Time (mins) */}
                <YAxis
                  yAxisId="timeAxis"
                  stroke="#38bdf8"
                  tick={{ fill: '#38bdf8', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
                  unit=" min"
                  domain={[0, 'dataMax + 15']}
                />

                {/* Y-Axis Right: Flood Depth (m) */}
                <YAxis
                  yAxisId="depthAxis"
                  orientation="right"
                  stroke="#f87171"
                  tick={{ fill: '#f87171', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
                  unit="m"
                  domain={[0, 'dataMax + 0.5']}
                />
              </>
            ) : (
              <>
                {/* Y-Axis Left: Efficiency Gain (%) */}
                <YAxis
                  yAxisId="effAxis"
                  stroke="#34d399"
                  tick={{ fill: '#34d399', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
                  unit="%"
                  domain={[0, 100]}
                />

                {/* Y-Axis Right: Vehicle Throughput (veh/hr) */}
                <YAxis
                  yAxisId="capacityAxis"
                  orientation="right"
                  stroke="#38bdf8"
                  tick={{ fill: '#38bdf8', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
                  unit=" v/h"
                  domain={[0, 'dataMax + 200']}
                />
              </>
            )}

            <Tooltip
              contentStyle={{
                backgroundColor: '#090d16',
                borderColor: '#1e293b',
                borderRadius: '0.75rem',
                color: '#f8fafc',
                fontSize: '12px',
                fontFamily: 'monospace',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
              }}
              labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
              formatter={(value: any, name: any) => {
                if (name === 'Unoptimized Baseline Time') return [`${value} mins`, 'Baseline Time'];
                if (name === 'AI-Optimized Route Time') return [`${value} mins`, 'AI Optimized Time'];
                if (name === 'Water Level Depth') return [`${value} m`, 'Water Depth'];
                if (name === 'Efficiency Gain') return [`+${value}%`, 'Efficiency Boost'];
                if (name === 'AI Corridor Capacity') return [`${value} veh/hr`, 'AI Throughput'];
                if (name === 'Baseline Corridor Capacity') return [`${value} veh/hr`, 'Baseline Throughput'];
                return [value, name];
              }}
            />

            <Legend
              verticalAlign="top"
              height={36}
              wrapperStyle={{ fontSize: '12px', fontFamily: 'monospace', paddingTop: '2px' }}
            />

            {/* Peak Flood Crest Reference Line */}
            <ReferenceLine
              x={`T+${peakHour}h`}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{
                value: `Peak Crest (T+${peakHour}h)`,
                fill: '#ef4444',
                fontSize: 10,
                fontFamily: 'monospace',
                position: 'top'
              }}
            />

            {viewMode === 'time' ? (
              <>
                {/* Area for Unoptimized Baseline Time */}
                <Area
                  yAxisId="timeAxis"
                  type="monotone"
                  dataKey="baselineTimeMins"
                  name="Unoptimized Baseline Time"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  fill="url(#baselineGradient)"
                />

                {/* Area for AI-Optimized Time */}
                <Area
                  yAxisId="timeAxis"
                  type="monotone"
                  dataKey="aiOptimizedTimeMins"
                  name="AI-Optimized Route Time"
                  stroke="#10b981"
                  strokeWidth={3}
                  fill="url(#aiTimeGradient)"
                />

                {/* Flood Depth Overlay Line */}
                <Line
                  yAxisId="depthAxis"
                  type="monotone"
                  dataKey="waterDepthM"
                  name="Water Level Depth"
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeDasharray="3 3"
                  dot={false}
                />
              </>
            ) : (
              <>
                {/* Efficiency Gain Area */}
                <Area
                  yAxisId="effAxis"
                  type="monotone"
                  dataKey="efficiencyGainPct"
                  name="Efficiency Gain"
                  stroke="#06b6d4"
                  strokeWidth={3}
                  fill="url(#efficiencyGradient)"
                />

                {/* AI Corridor Capacity Line */}
                <Line
                  yAxisId="capacityAxis"
                  type="monotone"
                  dataKey="aiCapacity"
                  name="AI Corridor Capacity"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={false}
                />

                {/* Baseline Capacity Line */}
                <Line
                  yAxisId="capacityAxis"
                  type="monotone"
                  dataKey="baselineCapacity"
                  name="Baseline Corridor Capacity"
                  stroke="#f59e0b"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                />
              </>
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Explanatory Footer */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-xs font-mono text-slate-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-center space-x-2">
          <Info className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <span>
            Optimization Impact: Standard routes experience up to <strong className="text-amber-400">+{Math.max(...forecastData.map(d => d.baselineTimeMins - d.aiOptimizedTimeMins))} mins</strong> delay at T+{peakHour}h flood crest; AI dynamic rerouting maintains dry bypass corridors.
          </span>
        </div>

        <div className="text-emerald-400 font-bold text-[11px] shrink-0">
          ✓ RECHARTS 24H FORECAST SYNCHRONIZED
        </div>
      </div>

    </div>
  );
};
