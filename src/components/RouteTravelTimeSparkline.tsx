import React, { useState, useMemo } from 'react';
import { EvacuationRoute, DigitalTwinState } from '../types';
import { TrendingUp, TrendingDown, Minus, Clock, ShieldAlert } from 'lucide-react';

interface Props {
  route: EvacuationRoute;
  digitalTwinState?: DigitalTwinState;
}

export const RouteTravelTimeSparkline: React.FC<Props> = ({ route, digitalTwinState }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isBlocked = route.status === 'submerged_blocked' || route.estimatedTimeMins === 999;
  const isSafe = route.status === 'safe';
  const rainFactor = digitalTwinState?.rainIntensityFactor || 1.5;

  // Generate 5 updates data points (Update 1 = T-4, Update 2 = T-3, ..., Update 5 = CURRENT)
  const updates = useMemo(() => {
    const currentMins = route.estimatedTimeMins;

    if (isBlocked) {
      // Historical escalation leading to blocked road
      return [
        { update: 'Update 1 (T-4)', mins: 18, label: '18m', isBlocked: false },
        { update: 'Update 2 (T-3)', mins: 28, label: '28m', isBlocked: false },
        { update: 'Update 3 (T-2)', mins: 45, label: '45m', isBlocked: false },
        { update: 'Update 4 (T-1)', mins: 68, label: '68m', isBlocked: false },
        { update: 'Update 5 (NOW)', mins: 90, label: 'BLOCKED', isBlocked: true }
      ];
    } else if (isSafe) {
      // Stable or minor variation
      const base = currentMins;
      const u1 = Math.max(5, Math.round(base - (rainFactor * 0.8)));
      const u2 = Math.max(5, Math.round(base - (rainFactor * 0.4)));
      const u3 = Math.max(5, Math.round(base + (rainFactor * 0.2)));
      const u4 = Math.max(5, Math.round(base - (rainFactor * 0.2)));
      const u5 = base;
      return [
        { update: 'Update 1 (T-4)', mins: u1, label: `${u1}m`, isBlocked: false },
        { update: 'Update 2 (T-3)', mins: u2, label: `${u2}m`, isBlocked: false },
        { update: 'Update 3 (T-2)', mins: u3, label: `${u3}m`, isBlocked: false },
        { update: 'Update 4 (T-1)', mins: u4, label: `${u4}m`, isBlocked: false },
        { update: 'Update 5 (NOW)', mins: u5, label: `${u5}m`, isBlocked: false }
      ];
    } else {
      // Caution / Moderate delay swell
      const base = currentMins;
      const u1 = Math.max(8, Math.round(base - 14));
      const u2 = Math.max(10, Math.round(base - 10));
      const u3 = Math.max(12, Math.round(base - 6));
      const u4 = Math.max(14, Math.round(base - 3));
      const u5 = base;
      return [
        { update: 'Update 1 (T-4)', mins: u1, label: `${u1}m`, isBlocked: false },
        { update: 'Update 2 (T-3)', mins: u2, label: `${u2}m`, isBlocked: false },
        { update: 'Update 3 (T-2)', mins: u3, label: `${u3}m`, isBlocked: false },
        { update: 'Update 4 (T-1)', mins: u4, label: `${u4}m`, isBlocked: false },
        { update: 'Update 5 (NOW)', mins: u5, label: `${u5}m`, isBlocked: false }
      ];
    }
  }, [route.estimatedTimeMins, route.status, isBlocked, isSafe, rainFactor]);

  // Calculate net difference from Update 1 to Update 5
  const diff = updates[4].mins - updates[0].mins;
  const isIncreased = diff > 2;
  const isDecreased = diff < -2;

  // SVG canvas metrics
  const width = 220;
  const height = 40;
  const paddingX = 10;
  const paddingY = 8;

  // Scaling bounds
  const minVal = Math.min(...updates.map((u) => u.mins)) - 2;
  const maxVal = Math.max(...updates.map((u) => u.mins)) + 2;
  const range = Math.max(1, maxVal - minVal);

  // Compute points
  const points = updates.map((u, i) => {
    const x = paddingX + (i * (width - 2 * paddingX)) / (updates.length - 1);
    const y = height - paddingY - ((u.mins - minVal) / range) * (height - 2 * paddingY);
    return { x, y, ...u, index: i };
  });

  // SVG Path definition
  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x},${p.y}` : `${acc} L ${p.x},${p.y}`;
  }, '');

  const areaD = `${pathD} L ${points[points.length - 1].x},${height} L ${points[0].x},${height} Z`;

  // Calculate historical baseline comparison
  const histAvg = route.historicalAvgTimeMins ?? Math.round(route.distanceKm * 2.2);
  const timeIncreaseRatio = histAvg > 0 && !isBlocked ? (route.estimatedTimeMins - histAvg) / histAvg : 0;
  const pctIncrease = Math.round(timeIncreaseRatio * 100);
  const isDelayOver20Pct = !isBlocked && timeIncreaseRatio > 0.20;

  // Color theme: Red if blocked OR >20% delay surge vs historical average
  const strokeColor = isBlocked || isDelayOver20Pct ? '#ef4444' : isIncreased ? '#f59e0b' : '#10b981';
  const gradientId = `sparkline-grad-${route.id.replace(/[^a-zA-Z0-9]/g, '-')}`;

  return (
    <div className={`mt-3 border rounded-xl p-3 shadow-inner flex flex-col space-y-2 ${
      isDelayOver20Pct || isBlocked
        ? 'bg-red-950/40 dark:bg-red-950/60 border-red-800/80'
        : 'bg-slate-950/80 dark:bg-slate-950/80 border-slate-200 dark:border-slate-800/80'
    }`}>
      <div className="flex items-center justify-between text-[11px] font-mono">
        <div className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400 shrink-0" />
          <span className="font-bold uppercase text-[10px] tracking-wide">Travel Time Trend (Last 5 Updates)</span>
        </div>

        {/* Trend status badge */}
        <div className="flex items-center space-x-1">
          {isBlocked ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 flex items-center space-x-1">
              <ShieldAlert className="w-3 h-3 text-red-600 dark:text-red-400" />
              <span>ROAD BLOCKED</span>
            </span>
          ) : isDelayOver20Pct ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 flex items-center space-x-1 animate-pulse">
              <TrendingUp className="w-3 h-3 text-red-600 dark:text-red-400" />
              <span>+{pctIncrease}% vs Hist ({histAvg}m)</span>
            </span>
          ) : isIncreased ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center space-x-1">
              <TrendingUp className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>+{diff}m Delay</span>
            </span>
          ) : isDecreased ? (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center space-x-1">
              <TrendingDown className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
              <span>{diff}m Faster</span>
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 flex items-center space-x-1">
              <Minus className="w-3 h-3 text-slate-500" />
              <span>Stable Flow</span>
            </span>
          )}
        </div>
      </div>

      {/* Sparkline Canvas & 5 Points Indicator */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        {/* Left: SVG Sparkline Graph */}
        <div className="relative flex-1 h-10 min-w-[160px]">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity={0.35} />
                <stop offset="100%" stopColor={strokeColor} stopOpacity={0.0} />
              </linearGradient>
            </defs>

            {/* Gradient Fill under path */}
            <path d={areaD} fill={`url(#${gradientId})`} />

            {/* Trend Line */}
            <path
              d={pathD}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Nodes for each of the 5 update points */}
            {points.map((p) => {
              const isHovered = hoveredIdx === p.index;
              const isCurrent = p.index === 4;
              return (
                <g key={p.index} className="cursor-pointer">
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={isHovered ? 5 : isCurrent ? 4 : 2.5}
                    fill={isCurrent ? '#ffffff' : strokeColor}
                    stroke={strokeColor}
                    strokeWidth={isCurrent ? 2 : 1}
                    onMouseEnter={() => setHoveredIdx(p.index)}
                    onMouseLeave={() => setHoveredIdx(null)}
                  />
                  {isCurrent && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={7}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="1.5"
                      className="animate-ping opacity-75"
                    />
                  )}
                </g>
              );
            })}
          </svg>

          {/* Tooltip overlay on hover */}
          {hoveredIdx !== null && (
            <div
              className="absolute -top-7 transform -translate-x-1/2 bg-slate-900 text-white font-mono text-[10px] px-2 py-0.5 rounded shadow-lg pointer-events-none z-10 whitespace-nowrap border border-slate-700"
              style={{
                left: `${(points[hoveredIdx].x / width) * 100}%`
              }}
            >
              <span className="text-cyan-400 font-bold">{points[hoveredIdx].update}:</span>{' '}
              <span className="font-extrabold">{points[hoveredIdx].label}</span>
            </div>
          )}
        </div>

        {/* Right: 5 Updates Micro-Badges */}
        <div className="flex items-center space-x-1 shrink-0 font-mono text-[10px]">
          {updates.map((u, i) => {
            const isLatest = i === 4;
            return (
              <div
                key={i}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`px-1.5 py-0.5 rounded text-center transition cursor-pointer ${
                  hoveredIdx === i
                    ? 'bg-cyan-500 text-slate-950 font-black scale-105'
                    : isLatest
                    ? isBlocked
                      ? 'bg-red-600 text-white font-extrabold'
                      : 'bg-blue-600 text-white font-extrabold'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-400 border border-slate-300 dark:border-slate-800'
                }`}
                title={`${u.update}: ${u.label}`}
              >
                <div className="text-[8px] text-slate-500 dark:text-slate-400 font-semibold leading-tight">U#{i + 1}</div>
                <div className="font-bold leading-tight">{u.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
