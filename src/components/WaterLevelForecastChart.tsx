import React, { useState, useMemo } from 'react';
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
import { DigitalTwinState, CityZone } from '../types';
import { TrendingUp, Waves, Clock, AlertTriangle, ShieldCheck, Filter, Cpu, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Props {
  state: DigitalTwinState;
  showPreviousYearOverlay?: boolean;
  onTogglePreviousYearOverlay?: () => void;
}

export const WaterLevelForecastChart: React.FC<Props> = ({
  state,
  showPreviousYearOverlay: externalShowPrevYear,
  onTogglePreviousYearOverlay
}) => {
  const [selectedZoneId, setSelectedZoneId] = useState<string>('all');
  const [showConfidenceBounds, setShowConfidenceBounds] = useState<boolean>(true);
  const [localShowPrevYear, setLocalShowPrevYear] = useState<boolean>(false);

  const showPrevYear = externalShowPrevYear !== undefined ? externalShowPrevYear : localShowPrevYear;
  const togglePrevYear = onTogglePreviousYearOverlay || (() => setLocalShowPrevYear(!localShowPrevYear));

  // Determine active zone or city-wide average
  const selectedZone = useMemo(() => {
    if (selectedZoneId === 'all') return null;
    return state.zones.find(z => z.id === selectedZoneId) || null;
  }, [selectedZoneId, state.zones]);

  const rainFactor = state.rainIntensityFactor || 1.5;
  const currentBaseDepth = selectedZone
    ? selectedZone.currentWaterDepthMeters
    : state.prediction.maxPredictedWaterLevelM || 2.8;

  // Generate a continuous 48-hour timeline dataset (T-24h to T+24h)
  // Step of 2 hours -> 25 points
  const chartData = useMemo(() => {
    return Array.from({ length: 25 }, (_, i) => {
      const hourOffset = i * 2 - 24; // -24, -22, -20, ..., 0 (NOW), 2, ..., +24
      const isPast = hourOffset < 0;
      const isNow = hourOffset === 0;

      // Time label formatting
      const now = new Date();
      const pointTime = new Date(now.getTime() + hourOffset * 3600 * 1000);
      const hoursStr = pointTime.getHours().toString().padStart(2, '0');
      const minsStr = pointTime.getMinutes().toString().padStart(2, '0');
      const timeLabel = isNow
        ? `NOW (${hoursStr}:${minsStr})`
        : hourOffset < 0
        ? `${hoursStr}:00 (T${hourOffset}h)`
        : `${hoursStr}:00 (T+${hourOffset}h)`;

      // Simulating realistic historical telemetry curve leading to NOW
      // and neural network forecast hydrograph for T+1h to T+24h
      let level: number;

      if (isPast) {
        // Historical hydrograph curve building up
        const pastFactor = Math.sin(((hourOffset + 24) / 24) * Math.PI);
        level = Math.max(0.2, Number((0.3 + currentBaseDepth * (0.2 + 0.8 * pastFactor)).toFixed(2)));
      } else if (isNow) {
        level = Number(currentBaseDepth.toFixed(2));
      } else {
        // Forecasted hydrograph: cresting between T+6h and T+12h depending on rain factor
        const forecastPeakHour = Math.min(14, Math.max(6, Math.round(state.prediction.peakInundationHour || 8)));
        const forecastNormalized = Math.sin((hourOffset / (forecastPeakHour * 2)) * Math.PI);
        const crestMultiplier = 1 + (rainFactor - 1) * 0.4;
        level = Math.max(
          0.3,
          Number((currentBaseDepth * (0.85 + 0.55 * forecastNormalized * crestMultiplier)).toFixed(2))
        );
      }

      // Confidence bounds for AI predictions (+/- 12% to +/- 22% variance over time)
      const variance = isPast
        ? 0
        : Number((level * (0.08 + (hourOffset / 24) * 0.15)).toFixed(2));

      const upperBound = isPast ? null : Number((level + variance).toFixed(2));
      const lowerBound = isPast ? null : Number(Math.max(0, level - variance).toFixed(2));

      // Historical level is present for t <= 0
      const historicalLevel = hourOffset <= 0 ? level : null;
      // Forecasted level is present for t >= 0 (smooth connection at NOW)
      const forecastedLevel = hourOffset >= 0 ? level : null;

      // Risk category evaluation
      let riskStatus: 'Critical' | 'Severe' | 'Moderate' | 'Low' = 'Low';
      if (level >= 2.5) riskStatus = 'Critical';
      else if (level >= 1.5) riskStatus = 'Severe';
      else if (level >= 0.8) riskStatus = 'Moderate';

      // Previous Year (2025 Monsoon Flood Event) Benchmark Overlay
      // 2025 event peaked at ~2.1m with a slightly delayed crest profile at T+12h
      const prevYearPeak = Math.max(1.2, currentBaseDepth * 0.82);
      const prevYearNormalized = Math.sin(((hourOffset + 24) / 48) * Math.PI);
      const previousYearLevel = Number(Math.max(0.25, prevYearPeak * (0.35 + 0.65 * prevYearNormalized)).toFixed(2));

      return {
        time: timeLabel,
        hourOffset,
        level,
        historicalLevel,
        forecastedLevel,
        previousYearLevel,
        upperBound,
        lowerBound,
        confidenceBand: upperBound && lowerBound ? [lowerBound, upperBound] : null,
        riskStatus,
        criticalThreshold: 2.5,
        warningThreshold: 1.5
      };
    });
  }, [currentBaseDepth, rainFactor, state.prediction.peakInundationHour]);

  // Derived KPI metrics for the 48-hour window
  const pastMax = useMemo(() => {
    const past = chartData.filter(d => d.hourOffset <= 0);
    return Math.max(...past.map(d => d.level));
  }, [chartData]);

  const forecastMax = useMemo(() => {
    const future = chartData.filter(d => d.hourOffset >= 0);
    return Math.max(...future.map(d => d.level));
  }, [chartData]);

  const peakForecastPoint = useMemo(() => {
    const future = chartData.filter(d => d.hourOffset >= 0);
    return future.reduce((max, d) => (d.level > max.level ? d : max), future[0]);
  }, [chartData]);

  const nowLevel = chartData.find(d => d.hourOffset === 0)?.level || currentBaseDepth;
  const netRise = Number((forecastMax - nowLevel).toFixed(2));

  return (
    <div className="bg-black border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-xl space-y-4 font-mono">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
        <div>
          <div className="inline-flex items-center space-x-2 bg-zinc-900 text-zinc-300 border border-zinc-700 text-xs px-2.5 py-1 rounded-full mb-1.5">
            <Cpu className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>48-HOUR HYBRID HYDROGRAPH PREDICTIVE MODEL</span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-zinc-100 flex items-center space-x-2">
            <Waves className="w-5 h-5 text-red-500" />
            <span>Historical Telemetry & 24H AI Water Level Forecast</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Continuous 48-hour predictive hydrograph combining 24-hour IoT gauge history (T-24h to NOW) with LSTM neural flood forecasts (NOW to T+24h).
          </p>
        </div>

        {/* Controls & Filter */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto text-xs">
          {/* Zone Selector */}
          <div className="flex items-center space-x-1.5 bg-zinc-950 px-2.5 py-1.5 rounded-lg border border-zinc-800">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={selectedZoneId}
              onChange={(e) => setSelectedZoneId(e.target.value)}
              className="bg-transparent text-zinc-200 font-bold focus:outline-none cursor-pointer text-xs"
            >
              <option value="all" className="bg-zinc-900 text-zinc-100">City-Wide Average</option>
              {state.zones.map((zone) => (
                <option key={zone.id} value={zone.id} className="bg-zinc-900 text-zinc-100">
                  {zone.name} ({zone.riskLevel.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Previous Year Comparison Toggle */}
          <button
            onClick={togglePrevYear}
            className={`px-2.5 py-1.5 rounded-lg border font-bold text-xs transition cursor-pointer flex items-center space-x-1.5 ${
              showPrevYear
                ? 'bg-zinc-900 text-red-400 border-red-500/60 ring-1 ring-red-500/30'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-red-400" />
            <span>2025 Flood Overlay</span>
            {showPrevYear && <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>}
          </button>

          {/* Confidence Interval Toggle */}
          <button
            onClick={() => setShowConfidenceBounds(!showConfidenceBounds)}
            className={`px-2.5 py-1.5 rounded-lg border font-bold text-xs transition cursor-pointer flex items-center space-x-1.5 ${
              showConfidenceBounds
                ? 'bg-zinc-900 text-zinc-200 border-zinc-700'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-zinc-300" />
            <span>AI Bounds</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800/80">
          <span className="text-zinc-400 text-[10px] uppercase font-bold block">Current Stage (NOW)</span>
          <div className="flex items-baseline space-x-1 mt-0.5">
            <span className="text-base font-black text-zinc-100">{nowLevel.toFixed(2)}m</span>
            <span className="text-[10px] text-zinc-500">observed</span>
          </div>
        </div>

        <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800/80">
          <span className="text-zinc-400 text-[10px] uppercase font-bold block">24H Hist. Peak</span>
          <div className="flex items-baseline space-x-1 mt-0.5">
            <span className="text-base font-black text-zinc-300">{pastMax.toFixed(2)}m</span>
            <span className="text-[10px] text-zinc-500">T-24h to NOW</span>
          </div>
        </div>

        <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800/80">
          <span className="text-zinc-400 text-[10px] uppercase font-bold block">Forecast Peak Crest</span>
          <div className="flex items-baseline space-x-1 mt-0.5">
            <span className={forecastMax >= 2.5 ? 'text-base font-black text-red-500' : 'text-base font-black text-amber-400'}>
              {forecastMax.toFixed(2)}m
            </span>
            <span className="text-[10px] text-zinc-400">({peakForecastPoint.time.split(' ')[1] || 'T+8h'})</span>
          </div>
        </div>

        <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800/80">
          <span className="text-zinc-400 text-[10px] uppercase font-bold block">Expected Stage Surge</span>
          <div className="flex items-center space-x-1 mt-0.5">
            {netRise >= 0 ? (
              <ArrowUpRight className="w-4 h-4 text-red-500" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-emerald-400" />
            )}
            <span className={netRise >= 0 ? 'text-base font-black text-red-500' : 'text-base font-black text-emerald-400'}>
              {netRise >= 0 ? `+${netRise.toFixed(2)}m` : `${netRise.toFixed(2)}m`}
            </span>
          </div>
        </div>
      </div>

      {/* Main Recharts Graph */}
      <div className="w-full h-64 bg-zinc-950 p-3 rounded-xl border border-zinc-800 relative">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 15, right: 15, left: -15, bottom: 5 }}>
            <defs>
              <linearGradient id="forecastAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="historicalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#71717a" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#71717a" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis
              dataKey="time"
              stroke="#71717a"
              fontSize={11}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#3f3f46' }}
            />
            <YAxis
              stroke="#71717a"
              fontSize={11}
              fontWeight="bold"
              tickLine={false}
              axisLine={{ stroke: '#3f3f46' }}
              unit="m"
              domain={[0, 'auto']}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  const isFuture = data.hourOffset > 0;
                  const isNow = data.hourOffset === 0;

                  return (
                    <div className="bg-zinc-950 border border-zinc-800 p-2.5 rounded-lg shadow-2xl text-xs space-y-1.5 font-mono">
                      <div className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-1 font-bold">
                        <span className="text-zinc-200">{data.time}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded uppercase ${
                          isNow
                            ? 'bg-zinc-900 text-zinc-100 border border-zinc-700'
                            : isFuture
                            ? 'bg-red-950/80 text-red-400 border border-red-500/50'
                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                        }`}>
                          {isNow ? 'PRESENT TELEMETRY' : isFuture ? 'AI FORECAST' : 'HISTORICAL SENSOR'}
                        </span>
                      </div>

                      <div className="text-zinc-300 flex items-center justify-between gap-2">
                        <span>Water Depth:</span>
                        <span className="text-red-400 font-bold text-sm">
                          {data.level.toFixed(2)} m
                        </span>
                      </div>

                      {showPrevYear && data.previousYearLevel && (
                        <div className="text-[11px] text-zinc-300 bg-zinc-900 p-1.5 rounded border border-zinc-800 flex items-center justify-between gap-3">
                          <span>2025 Flood Event:</span>
                          <span className="font-bold">{data.previousYearLevel.toFixed(2)} m</span>
                          <span className={`text-[10px] font-bold ${
                            data.level > data.previousYearLevel ? 'text-red-400' : 'text-emerald-400'
                          }`}>
                            ({data.level > data.previousYearLevel ? '+' : ''}{(data.level - data.previousYearLevel).toFixed(2)}m)
                          </span>
                        </div>
                      )}

                      {showConfidenceBounds && isFuture && data.upperBound && (
                        <div className="text-[10px] text-zinc-500">
                          AI Bounds Range: {data.lowerBound}m - {data.upperBound}m
                        </div>
                      )}

                      <div className="text-[10px] text-zinc-500">
                        Status Category: <span className="text-zinc-300 font-bold">{data.riskStatus}</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Legend
              verticalAlign="top"
              height={30}
              formatter={(value) => <span className="text-[11px] text-zinc-300 font-bold ml-1">{value}</span>}
            />

            {/* Reference Line for NOW (Present) */}
            <ReferenceLine
              x={chartData.find(d => d.hourOffset === 0)?.time || 'NOW'}
              stroke="#ef4444"
              strokeWidth={2}
              strokeDasharray="4 4"
              label={{
                value: 'NOW (Present)',
                fill: '#ef4444',
                fontSize: 10,
                position: 'top',
                fontWeight: 'bold'
              }}
            />

            {/* Critical Flood Level Reference Line */}
            <ReferenceLine
              y={2.5}
              stroke="#ef4444"
              strokeDasharray="3 3"
              label={{
                value: '2.5m Critical Inundation',
                fill: '#ef4444',
                fontSize: 9,
                position: 'insideTopRight'
              }}
            />

            {/* Warning Flood Level Reference Line */}
            <ReferenceLine
              y={1.5}
              stroke="#f59e0b"
              strokeDasharray="3 3"
              label={{
                value: '1.5m Warning Level',
                fill: '#f59e0b',
                fontSize: 9,
                position: 'insideBottomRight'
              }}
            />

            {/* Historical Observed Line (Solid Neutral) */}
            <Area
              type="monotone"
              dataKey="historicalLevel"
              name="Historical Water Level (T-24h to NOW)"
              stroke="#a1a1aa"
              strokeWidth={2.5}
              fill="url(#historicalAreaGrad)"
              connectNulls={false}
            />

            {/* Forecasted Water Level Line (Dashed Crimson Red) */}
            <Area
              type="monotone"
              dataKey="forecastedLevel"
              name="Forecasted Water Level (NOW to T+24h)"
              stroke="#ef4444"
              strokeWidth={2.5}
              strokeDasharray="4 4"
              fill="url(#forecastAreaGrad)"
              connectNulls={false}
            />

            {/* Previous Year (2025 Flood Event) Overlay Line */}
            {showPrevYear && (
              <Line
                type="monotone"
                dataKey="previousYearLevel"
                name="2025 Flood Event Benchmark"
                stroke="#71717a"
                strokeWidth={2}
                strokeDasharray="6 3"
                dot={{ r: 2, fill: '#71717a' }}
                activeDot={{ r: 4, fill: '#ffffff' }}
              />
            )}

            {/* Confidence Upper Bound */}
            {showConfidenceBounds && (
              <Line
                type="monotone"
                dataKey="upperBound"
                name="AI Confidence Upper Bound"
                stroke="#fca5a5"
                strokeWidth={1}
                strokeDasharray="2 2"
                dot={false}
                activeDot={false}
              />
            )}

            {/* Confidence Lower Bound */}
            {showConfidenceBounds && (
              <Line
                type="monotone"
                dataKey="lowerBound"
                name="AI Confidence Lower Bound"
                stroke="#fcd34d"
                strokeWidth={1}
                strokeDasharray="2 2"
                dot={false}
                activeDot={false}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-zinc-500 gap-2 pt-1 border-t border-zinc-800/80">
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-0.5 bg-zinc-400 inline-block"></span>
            <span>Historical Telemetry (T-24h)</span>
          </span>
          <span className="flex items-center space-x-1">
            <span className="w-2.5 h-0.5 bg-red-500 border-b border-dashed border-red-400 inline-block"></span>
            <span>LSTM Neural Forecast (T+24h)</span>
          </span>
          {showPrevYear && (
            <span className="flex items-center space-x-1 text-zinc-400 font-bold">
              <span className="w-2.5 h-0.5 bg-zinc-600 border-b border-dashed border-zinc-500 inline-block"></span>
              <span>2025 Flood Benchmark</span>
            </span>
          )}
        </div>
        <div className="text-zinc-400 font-bold">
          Model: LSTM Hydrograph Engine v4.2 | Refresh Cycle: 15 mins
        </div>
      </div>
    </div>
  );
};
