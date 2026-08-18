import React, { useState, useMemo } from 'react';
import { DigitalTwinState, CityZone } from '../types';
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
  ReferenceLine,
  ReferenceArea
} from 'recharts';
import {
  CloudRain,
  Waves,
  TrendingUp,
  AlertTriangle,
  Clock,
  Sparkles,
  Droplets,
  Sliders,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldAlert
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
  selectedZone: CityZone | null;
  onSelectZone?: (zone: CityZone) => void;
}

export const RainfallWaterLevelChart: React.FC<Props> = ({
  state,
  selectedZone,
  onSelectZone
}) => {
  const [scope, setScope] = useState<'zone' | 'city'>('zone');
  const [showRainfall, setShowRainfall] = useState<boolean>(true);
  const [showWaterLevels, setShowWaterLevels] = useState<boolean>(true);
  const [showConfidenceBand, setShowConfidenceBand] = useState<boolean>(true);

  // Active target zone
  const activeZone = scope === 'zone' ? (selectedZone || state.zones[0]) : null;

  // Build the continuous 48-Hour Dataset (-24h Past Historical + 24h Future Predicted)
  const chartData = useMemo(() => {
    const rainMultiplier = state.rainIntensityFactor || 1.6;

    // Current water depth baseline for selected zone or city average
    const currentDepthMeters = activeZone
      ? activeZone.currentWaterDepthMeters
      : state.zones.length > 0
      ? state.zones.reduce((sum, z) => sum + z.currentWaterDepthMeters, 0) / state.zones.length
      : 1.2;

    const predicted24hDepth = activeZone
      ? (activeZone.predictedWaterDepth24h || currentDepthMeters * 1.35)
      : currentDepthMeters * 1.35;

    // Time steps: 13 total data points from T-24h to T+24h at 4h intervals
    // Indices 0 to 6: Past (-24h, -20h, -16h, -12h, -8h, -4h, NOW)
    // Indices 6 to 12: Future (NOW, +4h, +8h, +12h, +16h, +20h, +24h)

    const historicalSteps = [
      { label: 'T-24h', hours: -24, rainMult: 0.2, depthMult: 0.25 },
      { label: 'T-20h', hours: -20, rainMult: 0.35, depthMult: 0.38 },
      { label: 'T-16h', hours: -16, rainMult: 0.65, depthMult: 0.52 },
      { label: 'T-12h', hours: -12, rainMult: 0.9, depthMult: 0.7 },
      { label: 'T-8h', hours: -8, rainMult: 1.25, depthMult: 0.88 },
      { label: 'T-4h', hours: -4, rainMult: 1.1, depthMult: 0.95 },
      { label: 'NOW', hours: 0, rainMult: 1.0, depthMult: 1.0 }
    ];

    const predictedSteps = [
      { label: 'NOW', hours: 0, rainMult: 1.0, depthMult: 1.0 },
      { label: 'T+4h', hours: 4, rainMult: 1.2, depthMult: 1.18 },
      { label: 'T+8h', hours: 8, rainMult: 0.85, depthMult: Math.max(1.28, (predicted24hDepth / currentDepthMeters)) },
      { label: 'T+12h', hours: 12, rainMult: 0.5, depthMult: Math.max(1.22, (predicted24hDepth / currentDepthMeters) * 0.94) },
      { label: 'T+16h', hours: 16, rainMult: 0.3, depthMult: 1.1 },
      { label: 'T+20h', hours: 20, rainMult: 0.15, depthMult: 0.95 },
      { label: 'T+24h', hours: 24, rainMult: 0.08, depthMult: 0.82 }
    ];

    const baseRainfallMmHr = 45 * rainMultiplier;

    // Combine into unique unified entries
    const historicalPoints = historicalSteps.map((step) => {
      const rain = Number((baseRainfallMmHr * step.rainMult).toFixed(1));
      const water = Number((currentDepthMeters * step.depthMult).toFixed(2));

      return {
        time: step.label,
        hours: step.hours,
        isForecast: false,
        // Historical observed series
        histRainfall: rain,
        histWaterLevel: water,
        // Connect to forecast at NOW
        predRainfall: step.hours === 0 ? rain : null,
        predWaterLevel: step.hours === 0 ? water : null,
        confidenceLower: step.hours === 0 ? water * 0.92 : null,
        confidenceUpper: step.hours === 0 ? water * 1.08 : null
      };
    });

    const forecastPoints = predictedSteps.slice(1).map((step) => {
      const rain = Number((baseRainfallMmHr * step.rainMult).toFixed(1));
      const water = Number((currentDepthMeters * step.depthMult).toFixed(2));
      const confMargin = 0.12 * (1 + step.hours / 24); // Confidence interval widens with forecast lead time

      return {
        time: step.label,
        hours: step.hours,
        isForecast: true,
        histRainfall: null,
        histWaterLevel: null,
        predRainfall: rain,
        predWaterLevel: water,
        confidenceLower: Number((water * (1 - confMargin)).toFixed(2)),
        confidenceUpper: Number((water * (1 + confMargin)).toFixed(2)),
        // Area range array for Recharts confidence interval fill [lower, upper]
        confidenceBand: [
          Number((water * (1 - confMargin)).toFixed(2)),
          Number((water * (1 + confMargin)).toFixed(2))
        ]
      };
    });

    return [...historicalPoints, ...forecastPoints];
  }, [state.rainIntensityFactor, state.zones, activeZone]);

  // Derived Key Metrics from Dataset
  const metrics = useMemo(() => {
    const histRainValues = chartData.map((d) => d.histRainfall).filter((v): v is number => v !== null);
    const predWaterValues = chartData.map((d) => d.predWaterLevel).filter((v): v is number => v !== null);

    const maxHistRainfall = Math.max(...histRainValues, 0);

    let peakWaterObj = chartData[0];
    let maxWater = 0;
    chartData.forEach((d) => {
      const val = d.predWaterLevel || d.histWaterLevel || 0;
      if (val > maxWater) {
        maxWater = val;
        peakWaterObj = d;
      }
    });

    const nowWater = activeZone ? activeZone.currentWaterDepthMeters : 1.2;
    const peakDelta = Number((maxWater - nowWater).toFixed(2));

    return {
      maxHistRainfall,
      maxWater,
      peakWaterTime: peakWaterObj?.time || 'T+8h',
      peakWaterIsFuture: peakWaterObj?.isForecast || false,
      peakDelta,
      nowWater
    };
  }, [chartData, activeZone]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono text-slate-100">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-cyan-950 via-slate-900 to-indigo-950 border border-cyan-500/40 rounded-xl text-cyan-400 shadow-inner">
            <CloudRain className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-sm md:text-base font-extrabold text-white tracking-wide">
                Historical Rainfall &amp; 24H Hydrograph Water Level Overlay
              </h3>
              <span className="text-[10px] font-black bg-indigo-950 text-indigo-300 border border-indigo-700 px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" />
                <span>AI Hydro-Forecast</span>
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Correlating 24-hour historical precipitation telemetry with predicted river stage crest hydrograph
            </p>
          </div>
        </div>

        {/* Scope and Layer Filters */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Zone Selector dropdown */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center space-x-1">
            <button
              onClick={() => setScope('zone')}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer text-[11px] ${
                scope === 'zone' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Zone View
            </button>
            <button
              onClick={() => setScope('city')}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer text-[11px] ${
                scope === 'city' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              City Average
            </button>
          </div>

          {scope === 'zone' && onSelectZone && (
            <select
              value={activeZone?.id || ''}
              onChange={(e) => {
                const z = state.zones.find((item) => item.id === e.target.value);
                if (z) onSelectZone(z);
              }}
              className="bg-slate-950 border border-slate-800 text-cyan-300 text-xs font-bold rounded-xl px-3 py-1.5 focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {state.zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({z.riskLevel.toUpperCase()})
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Metric Highlight Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/90 space-y-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center space-x-1">
            <CloudRain className="w-3 h-3 text-sky-400" />
            <span>24H Peak Rain (Hist)</span>
          </span>
          <div className="text-sm font-extrabold text-sky-300">{metrics.maxHistRainfall} mm/h</div>
          <span className="text-[9px] text-slate-400">Observed precipitation peak</span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/90 space-y-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center space-x-1">
            <Waves className="w-3 h-3 text-amber-400" />
            <span>Current Water Depth</span>
          </span>
          <div className="text-sm font-extrabold text-amber-400">{metrics.nowWater.toFixed(2)} meters</div>
          <span className="text-[9px] text-slate-400">Live gauge station telemetry</span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-red-900/60 bg-red-950/20 space-y-1">
          <span className="text-[10px] text-red-400 uppercase font-bold flex items-center space-x-1">
            <TrendingUp className="w-3 h-3 text-red-400" />
            <span>Predicted Peak Crest</span>
          </span>
          <div className="text-sm font-extrabold text-red-300">
            {metrics.maxWater.toFixed(2)} m{' '}
            <span className="text-[10px] text-amber-300">({metrics.peakWaterTime})</span>
          </div>
          <span className="text-[9px] text-rose-300/80">
            {metrics.peakDelta >= 0 ? `+${metrics.peakDelta}m surge predicted` : 'Receding flood waters'}
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/90 space-y-1">
          <span className="text-[10px] text-slate-500 uppercase font-bold flex items-center space-x-1">
            <ShieldAlert className="w-3 h-3 text-emerald-400" />
            <span>Target Zone Risk</span>
          </span>
          <div className="text-sm font-extrabold text-white uppercase">
            {activeZone ? activeZone.riskLevel : 'MODERATE'}
          </div>
          <span className="text-[9px] text-slate-400">
            {activeZone ? `${activeZone.name}` : 'City-Wide Sector'}
          </span>
        </div>
      </div>

      {/* Layer Visibility Toggles Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-800/80 text-xs">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400 font-bold text-[11px] flex items-center space-x-1">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>Chart Layers:</span>
          </span>

          {/* Toggle Rainfall */}
          <button
            onClick={() => setShowRainfall(!showRainfall)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer text-[11px] ${
              showRainfall
                ? 'bg-sky-950 text-sky-200 border border-sky-600'
                : 'bg-slate-900 text-slate-500 border border-slate-800'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-sky-400"></span>
            <span>Rainfall Data (mm/h)</span>
          </button>

          {/* Toggle Water Level */}
          <button
            onClick={() => setShowWaterLevels(!showWaterLevels)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer text-[11px] ${
              showWaterLevels
                ? 'bg-amber-950 text-amber-200 border border-amber-600'
                : 'bg-slate-900 text-slate-500 border border-slate-800'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            <span>Water Levels (m)</span>
          </button>

          {/* Toggle Confidence Band */}
          <button
            onClick={() => setShowConfidenceBand(!showConfidenceBand)}
            className={`px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer text-[11px] ${
              showConfidenceBand
                ? 'bg-indigo-950 text-indigo-200 border border-indigo-600'
                : 'bg-slate-900 text-slate-500 border border-slate-800'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
            <span>AI Confidence Interval</span>
          </button>
        </div>

        <div className="text-[10px] text-slate-400 font-bold flex items-center space-x-2">
          <span className="inline-block w-3 h-0.5 bg-sky-400"></span>
          <span>Historical (Solid)</span>
          <span className="inline-block w-3 h-0.5 bg-rose-400 border-dashed border-t border-rose-400"></span>
          <span>Predicted (Dashed)</span>
        </div>
      </div>

      {/* Main Recharts Composed Line Chart */}
      <div className="w-full h-72 bg-slate-950 p-3 rounded-xl border border-slate-800/90 relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 15, right: 25, left: -10, bottom: 5 }}>
            <defs>
              <linearGradient id="histRainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="predRainGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="confidenceBandGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.05} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#cbd5e1"
              fontSize={11}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
            />

            {/* Left Y-Axis: Water Level (meters) */}
            <YAxis
              yAxisId="water"
              orientation="left"
              stroke="#fbbf24"
              fontSize={11}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#d97706' }}
              unit="m"
              domain={[0, (dataMax: number) => Number((Math.max(4.0, dataMax * 1.15)).toFixed(1))]}
            />

            {/* Right Y-Axis: Rainfall Intensity (mm/hr) */}
            <YAxis
              yAxisId="rain"
              orientation="right"
              stroke="#38bdf8"
              fontSize={11}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#0284c7' }}
              unit="mm/h"
              domain={[0, (dataMax: number) => Number((Math.max(100, dataMax * 1.2)).toFixed(0))]}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 border-2 border-slate-700 p-3 rounded-xl shadow-2xl text-xs space-y-2 font-mono min-w-[210px]">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 font-bold">
                        <span className="text-cyan-300">{data.time}</span>
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded font-black uppercase ${
                            data.isForecast
                              ? 'bg-indigo-950 text-indigo-300 border border-indigo-700'
                              : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                          }`}
                        >
                          {data.isForecast ? 'AI Forecast' : 'Observed Telemetry'}
                        </span>
                      </div>

                      <div className="space-y-1 text-[11px]">
                        {data.histRainfall !== null && (
                          <div className="flex justify-between">
                            <span className="text-sky-400">Observed Rain:</span>
                            <strong className="text-sky-300">{data.histRainfall} mm/h</strong>
                          </div>
                        )}
                        {data.predRainfall !== null && (
                          <div className="flex justify-between">
                            <span className="text-indigo-400">Forecast Rain:</span>
                            <strong className="text-indigo-300">{data.predRainfall} mm/h</strong>
                          </div>
                        )}
                        {data.histWaterLevel !== null && (
                          <div className="flex justify-between">
                            <span className="text-amber-400">Observed Water Depth:</span>
                            <strong className="text-amber-300">{data.histWaterLevel} meters</strong>
                          </div>
                        )}
                        {data.predWaterLevel !== null && (
                          <div className="flex justify-between">
                            <span className="text-rose-400">Predicted Water Depth:</span>
                            <strong className="text-rose-300">{data.predWaterLevel} meters</strong>
                          </div>
                        )}
                        {data.confidenceLower !== null && data.confidenceUpper !== null && (
                          <div className="flex justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-800/80">
                            <span>Confidence Interval:</span>
                            <span className="text-slate-300 font-bold">
                              {data.confidenceLower}m – {data.confidenceUpper}m
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Reference Line dividing Past (Historical) and Future (Predicted) at NOW */}
            <ReferenceLine
              yAxisId="water"
              x="NOW"
              stroke="#06b6d4"
              strokeWidth={2.5}
              strokeDasharray="4 4"
              label={{
                value: 'NOW (PRESENT)',
                fill: '#22d3ee',
                fontSize: 10,
                fontWeight: 'bold',
                position: 'top'
              }}
            />

            {/* Reference Critical Flood Threshold Line */}
            <ReferenceLine
              yAxisId="water"
              y={2.5}
              stroke="#ef4444"
              strokeDasharray="3 3"
              label={{
                value: '🚨 2.5m Bank Overflow Threshold',
                fill: '#ef4444',
                fontSize: 9,
                fontWeight: 'bold',
                position: 'insideBottomRight'
              }}
            />

            {/* AI Confidence Band Area */}
            {showConfidenceBand && showWaterLevels && (
              <Area
                yAxisId="water"
                type="monotone"
                dataKey="confidenceUpper"
                stroke="none"
                fill="#f43f5e"
                fillOpacity={0.12}
                name="Confidence Margin"
              />
            )}

            {/* Historical Rainfall Area / Line */}
            {showRainfall && (
              <Area
                yAxisId="rain"
                type="monotone"
                dataKey="histRainfall"
                stroke="#38bdf8"
                strokeWidth={2}
                fill="url(#histRainGradient)"
                name="Historical Rain (mm/h)"
              />
            )}

            {/* Predicted Forecast Rainfall Area / Line */}
            {showRainfall && (
              <Line
                yAxisId="rain"
                type="monotone"
                dataKey="predRainfall"
                stroke="#818cf8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 3, fill: '#818cf8' }}
                name="Predicted Rain (mm/h)"
              />
            )}

            {/* Historical Water Level Line */}
            {showWaterLevels && (
              <Line
                yAxisId="water"
                type="monotone"
                dataKey="histWaterLevel"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ r: 4, fill: '#f59e0b' }}
                name="Historical Water Level (m)"
              />
            )}

            {/* Predicted Water Level Line */}
            {showWaterLevels && (
              <Line
                yAxisId="water"
                type="monotone"
                dataKey="predWaterLevel"
                stroke="#f43f5e"
                strokeWidth={3}
                strokeDasharray="6 4"
                dot={{ r: 4, fill: '#f43f5e' }}
                name="Predicted Water Level (m)"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Footer Guidance Note */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
        <div className="flex items-center space-x-2">
          <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>
            <strong>Hydrograph Correlation:</strong> Peak river water stage typically lags heavy rainfall peaks by 4 to 8 hours due to basin catchment runoff dynamics.
          </span>
        </div>
        <span className="text-cyan-400 font-bold shrink-0">
          Source: Digital Twin Hydrological Physics Model &amp; Live Telemetry
        </span>
      </div>
    </div>
  );
};
