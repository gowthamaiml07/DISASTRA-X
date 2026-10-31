import React from 'react';
import { DigitalTwinState } from '../types';
import {
  ShieldAlert,
  CloudRain,
  Waves,
  Gauge,
  Navigation,
  Users,
  TrendingUp,
  TrendingDown,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
  currentTheme?: string;
  onSelectMetric?: (metricId: string) => void;
}

export const DashboardTopKPIs: React.FC<Props> = ({
  state,
  currentTheme = 'dark',
  onSelectMetric
}) => {
  const isLight = currentTheme === 'light';

  // Flash Flood Risk & Probability
  const probability = Math.min(
    100,
    Math.max(
      0,
      state.prediction.overallProbability ??
        (state.prediction.overallRisk === 'critical'
          ? 88
          : state.prediction.overallRisk === 'severe'
            ? 68
            : state.prediction.overallRisk === 'moderate'
              ? 42
              : 18)
    )
  );

  const riskDelta = state.riskDelta ?? 0;
  const isCritical = state.prediction.overallRisk === 'critical' || probability >= 75;
  const isSevere = state.prediction.overallRisk === 'severe' || (probability >= 50 && probability < 75);

  // Rainfall Rate & Intensity
  const rainFactor = state.rainIntensityFactor ?? 2.4;
  const rainMmHr = Number((rainFactor * 68.5).toFixed(1));

  // River Discharge Rate & Capacity
  const riverDischarge = state.riverDischargeRate ?? 1420;
  const spillwayCapPct = Math.min(100, Math.round((riverDischarge / 2500) * 100));

  // Soil Saturation Percent
  const soilSaturation = state.soilSaturationPercent ?? 78;

  // Citizens at Risk & Inundated Zones
  const criticalZones = state.zones.filter(
    (z) => z.riskLevel === 'critical' || z.riskLevel === 'severe'
  );
  const totalPopAtRisk = criticalZones.reduce(
    (acc, z) => acc + z.populationDensity,
    0
  );

  // Routes Status
  const totalRoutes = (state.routes || []).length;
  const safeRoutes = (state.routes || []).filter((r) => r.status === 'safe').length;
  const blockedRoutes = (state.routes || []).filter(
    (r) => r.status === 'submerged_blocked' || r.estimatedTimeMins === 999
  ).length;

  return (
    <section
      aria-label="Executive Key Flood Telemetry and Risk Scorecard"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 font-sans"
    >
      {/* 1. Flood Risk Level & Probability */}
      <div
        onClick={() => onSelectMetric?.('risk')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-red-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-red-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            FLOOD RISK
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono border ${
              isCritical
                ? 'bg-red-50 text-[#DC2626] border-red-200 dark:bg-red-950/80 dark:text-red-300 dark:border-red-800'
                : isSevere
                  ? 'bg-orange-50 text-[#EA580C] border-orange-200 dark:bg-orange-950/80 dark:text-orange-300 dark:border-orange-800'
                  : 'bg-emerald-50 text-[#059669] border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800'
            }`}
          >
            {state.prediction.overallRisk}
          </span>
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span
              className={`text-2xl sm:text-3xl font-black tracking-tight ${
                isCritical
                  ? isLight ? 'text-[#DC2626]' : 'text-red-400'
                  : isSevere
                    ? isLight ? 'text-[#EA580C]' : 'text-orange-400'
                    : isLight ? 'text-[#059669]' : 'text-emerald-400'
              }`}
            >
              {probability}%
            </span>
            <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              PROB
            </span>
          </div>

          <ShieldAlert
            className={`w-5 h-5 shrink-0 ${
              isCritical
                ? 'text-[#DC2626] animate-pulse'
                : 'text-amber-500'
            }`}
          />
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Delta vs 20s cycle:
          </span>
          <span
            className={`text-xs font-mono font-bold flex items-center space-x-0.5 ${
              riskDelta > 0
                ? 'text-red-500'
                : riskDelta < 0
                  ? 'text-emerald-500'
                  : isLight ? 'text-slate-600' : 'text-slate-300'
            }`}
          >
            {riskDelta > 0 ? (
              <>
                <TrendingUp className="w-3 h-3" />
                <span>+{riskDelta}%</span>
              </>
            ) : riskDelta < 0 ? (
              <>
                <TrendingDown className="w-3 h-3" />
                <span>{riskDelta}%</span>
              </>
            ) : (
              <span>STABLE</span>
            )}
          </span>
        </div>
      </div>

      {/* 2. Rain Intensity Factor */}
      <div
        onClick={() => onSelectMetric?.('rain')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-blue-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-blue-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            RAIN INTENSITY
          </span>
          <CloudRain className="w-4 h-4 text-blue-500" />
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}>
              {rainFactor}x
            </span>
            <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              FACTOR
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Precipitation rate:
          </span>
          <span className={`font-mono font-bold text-xs ${isLight ? 'text-blue-900' : 'text-blue-300'}`}>
            {rainMmHr} mm/h
          </span>
        </div>
      </div>

      {/* 3. River Discharge Rate */}
      <div
        onClick={() => onSelectMetric?.('river')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-cyan-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-cyan-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            RIVER DISCHARGE
          </span>
          <Waves className="w-4 h-4 text-cyan-500" />
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
              riverDischarge > 1200
                ? isLight ? 'text-[#DC2626]' : 'text-red-400'
                : isLight ? 'text-slate-950' : 'text-white'
            }`}>
              {riverDischarge}
            </span>
            <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              m³/s
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Dam spillway:
          </span>
          <span className={`font-mono font-bold text-xs ${
            spillwayCapPct >= 80 ? 'text-red-500 font-extrabold' : isLight ? 'text-slate-800' : 'text-slate-200'
          }`}>
            {spillwayCapPct}% cap
          </span>
        </div>
      </div>

      {/* 4. Soil Saturation */}
      <div
        onClick={() => onSelectMetric?.('soil')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-amber-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-amber-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            SOIL SATURATION
          </span>
          <Layers className="w-4 h-4 text-amber-500" />
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
              soilSaturation >= 75
                ? isLight ? 'text-[#EA580C]' : 'text-orange-400'
                : isLight ? 'text-[#059669]' : 'text-emerald-400'
            }`}>
              {soilSaturation}%
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Runoff risk:
          </span>
          <span className={`font-mono font-bold text-xs ${
            soilSaturation >= 80 ? 'text-red-500' : 'text-amber-500'
          }`}>
            {soilSaturation >= 80 ? 'CRITICAL RUNOFF' : 'HIGH ABSORPTION'}
          </span>
        </div>
      </div>

      {/* 5. Population At Risk */}
      <div
        onClick={() => onSelectMetric?.('population')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-purple-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-purple-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            POPULATION AT RISK
          </span>
          <Users className="w-4 h-4 text-purple-400" />
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
              isLight ? 'text-slate-950' : 'text-white'
            }`}>
              {totalPopAtRisk.toLocaleString()}
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Critical sectors:
          </span>
          <span className={`font-mono font-bold text-xs ${
            criticalZones.length > 0 ? 'text-red-500' : isLight ? 'text-[#059669]' : 'text-emerald-400'
          }`}>
            {criticalZones.length} of {state.zones.length} Zones
          </span>
        </div>
      </div>

      {/* 6. Evacuation Corridors */}
      <div
        onClick={() => onSelectMetric?.('routes')}
        className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer shadow-sm relative overflow-hidden group ${
          isLight
            ? 'bg-white border-[#D8E0EA] hover:border-emerald-400 hover:shadow-md'
            : 'bg-[#111C2E] border-[#1E3A5F] hover:border-emerald-500/70 hover:shadow-lg'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-mono font-bold">
          <span className={isLight ? 'text-slate-800' : 'text-slate-100 font-bold'}>
            EVACUATION PATHS
          </span>
          <Navigation className="w-4 h-4 text-emerald-500" />
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <div className="flex items-baseline space-x-1">
            <span className={`text-2xl sm:text-3xl font-black tracking-tight font-mono ${
              isLight ? 'text-[#059669]' : 'text-emerald-400'
            }`}>
              {safeRoutes}
            </span>
            <span className={`text-xs font-mono font-bold ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
              / {totalRoutes} SAFE
            </span>
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className={`text-[11px] font-medium ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
            Submerged / Blocked:
          </span>
          <span className={`font-mono font-bold text-xs ${
            blockedRoutes > 0 ? 'text-red-500' : 'text-emerald-500'
          }`}>
            {blockedRoutes} Corridors
          </span>
        </div>
      </div>
    </section>
  );
};
