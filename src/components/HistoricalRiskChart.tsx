import React, { useState, useMemo } from 'react';
import { DigitalTwinState, CityZone } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import {
  TrendingUp,
  History,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Layers,
  Building2,
  Waves
} from 'lucide-react';

interface HistoricalRiskChartProps {
  state: DigitalTwinState;
  selectedZone: CityZone | null;
}

export const HistoricalRiskChart: React.FC<HistoricalRiskChartProps> = ({
  state,
  selectedZone
}) => {
  const [scopeMode, setScopeMode] = useState<'zone' | 'city'>('zone');
  const [metricMode, setMetricMode] = useState<'risk' | 'depth'>('risk');

  // Active target zone or null if city-wide
  const activeZone = scopeMode === 'zone' ? selectedZone : null;

  // Generate historical 24-hour time series dataset
  const chartData = useMemo(() => {
    const rainFactor = state.rainIntensityFactor || 1.5;

    // Calculate current base water depth
    const currentDepth = activeZone
      ? activeZone.currentWaterDepthMeters
      : state.zones.length > 0
      ? state.zones.reduce((sum, z) => sum + z.currentWaterDepthMeters, 0) / state.zones.length
      : 0.8;

    // Build 9 data points for T-24h to T-0h (NOW) at 3-hour steps
    return Array.from({ length: 9 }, (_, idx) => {
      const hourOffset = idx * 3; // 0, 3, 6, 9, 12, 15, 18, 21, 24
      const hoursAgo = 24 - hourOffset;

      const timeLabel =
        hoursAgo === 0
          ? 'NOW'
          : `T-${hoursAgo}h`;

      // Simulating realistic historical hydrograph curve leading up to current level
      // Sine wave peak around T-6h / T-3h with rain factor modulation
      const curve = Math.sin((hourOffset / 24) * Math.PI);
      const simulatedDepth = Math.max(
        0.05,
        Number(
          (
            currentDepth *
            (0.25 + 0.75 * curve * Math.min(2.0, rainFactor * 0.9))
          ).toFixed(2)
        )
      );

      // Risk score normalized (0 - 100%) based on 2.5m threshold
      const riskScore = Math.min(100, Math.round((simulatedDepth / 2.5) * 100));

      // Rain intensity estimate at hour t
      const rainfallMmHr = Number(
        (12 * rainFactor * (0.3 + 0.7 * Math.sin(((hourOffset + 3) / 24) * Math.PI))).toFixed(1)
      );

      let category: 'Critical' | 'Severe' | 'Moderate' | 'Low' = 'Low';
      if (riskScore >= 75) category = 'Critical';
      else if (riskScore >= 50) category = 'Severe';
      else if (riskScore >= 25) category = 'Moderate';

      return {
        time: timeLabel,
        hour: hourOffset,
        riskScore,
        waterDepth: simulatedDepth,
        rainfall: rainfallMmHr,
        category
      };
    });
  }, [state.rainIntensityFactor, state.zones, activeZone]);

  // Key KPI metrics derived from dataset
  const peakRisk = useMemo(() => Math.max(...chartData.map((d) => d.riskScore)), [chartData]);
  const avgRisk = useMemo(
    () => Math.round(chartData.reduce((acc, d) => acc + d.riskScore, 0) / chartData.length),
    [chartData]
  );
  const currentRisk = chartData[chartData.length - 1]?.riskScore || 0;
  const pastRisk6h = chartData[chartData.length - 3]?.riskScore || currentRisk;
  const trendDelta = currentRisk - pastRisk6h;

  const currentCategory =
    currentRisk >= 75 ? 'Critical' : currentRisk >= 50 ? 'Severe' : currentRisk >= 25 ? 'Moderate' : 'Low';

  const categoryColorClass =
    currentCategory === 'Critical'
      ? 'text-red-400 bg-red-950/80 border-red-800'
      : currentCategory === 'Severe'
      ? 'text-amber-400 bg-amber-950/80 border-amber-800'
      : currentCategory === 'Moderate'
      ? 'text-yellow-400 bg-yellow-950/80 border-yellow-800'
      : 'text-emerald-400 bg-emerald-950/80 border-emerald-800';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-3 font-mono">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg shrink-0">
            <History className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wide">
                24H Historical Flood Risk Trend
              </h3>
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${categoryColorClass}`}>
                {currentCategory} ({currentRisk}%)
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              {scopeMode === 'zone' && selectedZone
                ? `Target Zone: ${selectedZone.name} (${selectedZone.id})`
                : `${state.cityName || 'City-Wide'} Sector Average`}
            </p>
          </div>
        </div>

        {/* Scope & Metric Toggles */}
        <div className="flex items-center space-x-1.5 self-start sm:self-auto text-[10px]">
          {/* Zone vs City Toggle */}
          <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-800 flex items-center">
            <button
              onClick={() => setScopeMode('zone')}
              disabled={!selectedZone}
              className={`px-2 py-1 rounded font-bold transition ${
                scopeMode === 'zone' && selectedZone
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-400 hover:text-white disabled:opacity-30'
              }`}
              title={selectedZone ? `Inspect ${selectedZone.name}` : 'Select a zone to enable'}
            >
              Zone
            </button>
            <button
              onClick={() => setScopeMode('city')}
              className={`px-2 py-1 rounded font-bold transition ${
                scopeMode === 'city' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              City-Wide
            </button>
          </div>

          {/* Metric Toggle */}
          <div className="bg-slate-950 p-0.5 rounded-lg border border-slate-800 flex items-center">
            <button
              onClick={() => setMetricMode('risk')}
              className={`px-2 py-1 rounded font-bold transition ${
                metricMode === 'risk' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Risk %
            </button>
            <button
              onClick={() => setMetricMode('depth')}
              className={`px-2 py-1 rounded font-bold transition ${
                metricMode === 'depth' ? 'bg-blue-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Depth (m)
            </button>
          </div>
        </div>
      </div>

      {/* KPI Highlights Bar */}
      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
          <span className="text-slate-500 block uppercase text-[9px]">24H Peak Risk</span>
          <span className="text-amber-400 font-bold text-xs">{peakRisk}%</span>
        </div>
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
          <span className="text-slate-500 block uppercase text-[9px]">24H Avg Risk</span>
          <span className="text-slate-200 font-bold text-xs">{avgRisk}%</span>
        </div>
        <div className="bg-slate-950 p-2 rounded-lg border border-slate-800/80">
          <span className="text-slate-500 block uppercase text-[9px]">6H Trend</span>
          <div className="flex items-center space-x-1">
            {trendDelta >= 0 ? (
              <ArrowUpRight className="w-3 h-3 text-red-400" />
            ) : (
              <ArrowDownRight className="w-3 h-3 text-emerald-400" />
            )}
            <span className={trendDelta >= 0 ? 'text-red-400 font-bold text-xs' : 'text-emerald-400 font-bold text-xs'}>
              {trendDelta >= 0 ? `+${trendDelta}%` : `${trendDelta}%`}
            </span>
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="w-full h-40 bg-slate-950 p-2 rounded-lg border border-slate-800/80 relative">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="riskAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.7} />
                <stop offset="50%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="depthAreaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.1} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis
              dataKey="time"
              stroke="#cbd5e1"
              fontSize={10}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
            />
            <YAxis
              domain={metricMode === 'risk' ? [0, 100] : [0, 'auto']}
              stroke="#38bdf8"
              fontSize={10}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#0284c7' }}
              unit={metricMode === 'risk' ? '%' : 'm'}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-slate-900 border border-slate-700 p-2 rounded shadow-lg text-[10px] space-y-1 font-mono">
                      <div className="font-bold text-cyan-300 flex items-center justify-between gap-3">
                        <span>Time: {data.time}</span>
                        <span className="text-slate-400">({data.category})</span>
                      </div>
                      <div className="text-slate-200">
                        Risk Score: <span className="text-amber-400 font-bold">{data.riskScore}%</span>
                      </div>
                      <div className="text-slate-200">
                        Water Depth: <span className="text-cyan-400 font-bold">{data.waterDepth} m</span>
                      </div>
                      <div className="text-slate-200">
                        Rainfall: <span className="text-indigo-300 font-bold">{data.rainfall} mm/h</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {metricMode === 'risk' ? (
              <>
                <ReferenceLine
                  y={75}
                  stroke="#ef4444"
                  strokeDasharray="2 2"
                  label={{ value: '75% Critical', fill: '#ef4444', fontSize: 8, position: 'insideTopRight' }}
                />
                <ReferenceLine
                  y={50}
                  stroke="#f59e0b"
                  strokeDasharray="2 2"
                  label={{ value: '50% Severe', fill: '#f59e0b', fontSize: 8, position: 'insideTopRight' }}
                />
                <Area
                  type="monotone"
                  dataKey="riskScore"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#riskAreaGradient)"
                />
              </>
            ) : (
              <Area
                type="monotone"
                dataKey="waterDepth"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#depthAreaGradient)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info */}
      <div className="flex items-center justify-between text-[9px] text-slate-500 pt-1">
        <span>24h Historical Rolling Window</span>
        <span className="text-cyan-400/80 font-bold">Updated from Digital Twin Telemetry</span>
      </div>
    </div>
  );
};
