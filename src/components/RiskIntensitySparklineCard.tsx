import React, { useMemo } from 'react';
import { DigitalTwinState } from '../types';
import { ResponsiveContainer, AreaChart, Area, Tooltip, YAxis, XAxis, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Activity, Zap, ShieldAlert, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface Props {
  state: DigitalTwinState;
}

export const RiskIntensitySparklineCard: React.FC<Props> = ({ state }) => {
  const rainFactor = state.rainIntensityFactor || 1.5;
  const overallProb = state.prediction.overallProbability || 75;
  const peakHour = state.prediction.peakInundationHour || 6;
  const maxWaterLevel = state.prediction.maxPredictedWaterLevelM || 2.4;

  // Calculate current real-time Risk Intensity (0 - 100%)
  const currentIntensity = useMemo(() => {
    const base = (overallProb * 0.5) + (Math.min(rainFactor / 3, 1) * 30) + (Math.min(maxWaterLevel / 4, 1) * 20);
    return Math.min(99.9, Math.max(12.5, Number(base.toFixed(1))));
  }, [overallProb, rainFactor, maxWaterLevel]);

  // Generate 9-point trend timeline dataset from T-12h to T+12h
  const trendData = useMemo(() => {
    const hours = [-12, -9, -6, -3, 0, 3, 6, 9, 12];
    
    return hours.map((h) => {
      let intensity: number;
      if (h < 0) {
        // Historical buildup leading to NOW (t=0)
        const factor = 0.4 + 0.6 * Math.exp(h / 6);
        intensity = currentIntensity * factor;
      } else if (h === 0) {
        intensity = currentIntensity;
      } else {
        // Forecast curve peaking around peakHour and then draining
        const distFromPeak = Math.abs(h - peakHour);
        const peakMult = Math.max(1.0, 1.15 - (distFromPeak * 0.03));
        if (h <= peakHour) {
          intensity = Math.min(100, currentIntensity * (1 + (h / (peakHour * 2)) * (rainFactor * 0.4)));
        } else {
          const decay = Math.exp(-(h - peakHour) / 8);
          intensity = Math.max(20, currentIntensity * peakMult * decay);
        }
      }

      const val = Number(Math.min(100, Math.max(5, intensity)).toFixed(1));
      return {
        hour: h === 0 ? 'NOW' : h > 0 ? `T+${h}h` : `T${h}h`,
        hourNum: h,
        intensity: val,
        isNow: h === 0,
      };
    });
  }, [currentIntensity, peakHour, rainFactor]);

  // Calculate rate of acceleration: dI/dt between T-3h and T=0 and T+3h
  const pastVal = trendData.find(d => d.hourNum === -3)?.intensity || currentIntensity * 0.85;
  const nextVal = trendData.find(d => d.hourNum === 3)?.intensity || currentIntensity * 1.1;

  const hourlyRate = Number(((currentIntensity - pastVal) / 3).toFixed(1));
  const isAccelerating = hourlyRate > 0.4;
  const isDecelerating = hourlyRate < -0.4;

  // Visual status properties
  const statusColor = isAccelerating
    ? 'text-red-700 dark:text-red-300 border-red-300 dark:border-red-500/50 bg-red-50 dark:bg-red-950/80 ring-1 ring-red-400/30'
    : isDecelerating
    ? 'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/50 bg-emerald-50 dark:bg-emerald-950/80 ring-1 ring-emerald-400/30'
    : 'text-[#475569] dark:text-[#CBD5E1] border-[#D8E0EA] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1B2A40]';

  const strokeColor = isAccelerating ? '#dc2626' : isDecelerating ? '#059669' : '#2563eb';
  const fillColor = isAccelerating ? 'url(#sparklineRed)' : isDecelerating ? 'url(#sparklineGreen)' : 'url(#sparklineBlue)';

  return (
    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3.5 shadow-md flex flex-col justify-between relative overflow-hidden group">
      <div>
        {/* Header Title & Status Badge */}
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center space-x-1.5">
            <Activity className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span className="text-[#475569] dark:text-[#CBD5E1] text-[10px] font-mono uppercase font-semibold">Risk Intensity Trend</span>
          </div>

          <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border flex items-center space-x-1 ${statusColor}`}>
            {isAccelerating ? (
              <>
                <TrendingUp className="w-3 h-3 text-red-600 dark:text-red-400" />
                <span>ACCELERATING (+{hourlyRate}%/h)</span>
              </>
            ) : isDecelerating ? (
              <>
                <TrendingDown className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>DECELERATING ({hourlyRate}%/h)</span>
              </>
            ) : (
              <>
                <Zap className="w-3 h-3 text-[#475569] dark:text-[#CBD5E1]" />
                <span>STEADY ({hourlyRate > 0 ? '+' : ''}{hourlyRate}%/h)</span>
              </>
            )}
          </span>
        </div>

        {/* Metric Value & Subtext */}
        <div className="flex items-baseline justify-between my-1">
          <div className="flex items-baseline space-x-2">
            <span className={`text-2xl font-black font-mono ${isAccelerating ? 'text-red-600 dark:text-red-400' : isDecelerating ? 'text-emerald-600 dark:text-emerald-400' : 'text-[#172033] dark:text-[#F1F5F9]'}`}>
              {currentIntensity}%
            </span>
            <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] font-mono">
              Index Rate
            </span>
          </div>

          <div className="text-[10px] font-mono text-[#475569] dark:text-[#CBD5E1] flex items-center space-x-1">
            <span>Peak at T+{peakHour}h</span>
            {isAccelerating ? (
              <ArrowUpRight className="w-3 h-3 text-red-600 dark:text-red-400" />
            ) : (
              <ArrowDownRight className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>
        </div>
      </div>

      {/* Sparkline Graphic Area */}
      <div className="w-full h-14 mt-1 -mb-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 4, right: 4, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="sparklineRed" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#dc2626" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#dc2626" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="sparklineGreen" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#059669" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="sparklineBlue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <YAxis domain={['dataMin - 5', 'dataMax + 5']} hide />
            <XAxis dataKey="hour" hide />

            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-2 rounded-lg text-[10px] font-mono text-[#172033] dark:text-[#F1F5F9] shadow-xl">
                      <div className="font-bold text-red-600 dark:text-red-400">{data.hour}</div>
                      <div>Intensity: <span className="text-[#172033] dark:text-[#F1F5F9] font-bold">{data.intensity}%</span></div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <ReferenceLine x="NOW" stroke="#dc2626" strokeDasharray="2 2" />

            <Area
              type="monotone"
              dataKey="intensity"
              stroke={strokeColor}
              strokeWidth={2}
              fill={fillColor}
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                if (payload.isNow) {
                  return (
                    <circle
                      key={`dot-${cx}-${cy}`}
                      cx={cx}
                      cy={cy}
                      r={3.5}
                      fill="#dc2626"
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                  );
                }
                return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={0} />;
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Sparkline Axis Legend Labels */}
      <div className="flex items-center justify-between text-[9px] font-mono text-[#64748B] dark:text-[#94A3B8] pt-1 border-t border-[#D8E0EA] dark:border-[#334155]">
        <span>T-12h</span>
        <span className="text-red-600 dark:text-red-400 font-bold">NOW</span>
        <span>T+12h</span>
      </div>
    </div>
  );
};
