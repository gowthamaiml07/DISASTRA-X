import React from 'react';
import { DigitalTwinState } from '../types';
import {
  ShieldAlert,
  Waves,
  Users,
  MapPin,
  CloudRain,
  Gauge,
  Navigation,
  Truck,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Building2,
  Sparkles
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
}

export const KeyFloodMetricsKPIGrid: React.FC<Props> = ({ state }) => {
  // Aggregate Key Flood Metrics
  const criticalZones = state.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const totalPopAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);
  
  const totalSubmergedArea = state.zones.reduce((acc, z) => acc + (z.currentWaterDepthMeters > 0.5 ? 8.2 : 1.5), 0);
  const maxWaterLevel = state.prediction.maxPredictedWaterLevelM || 2.85;
  const peakHour = state.prediction.peakInundationHour || 6;
  const aiConfidence = state.prediction.aiConfidenceScore || 96.5;

  // Rainfall & Flow Metrics
  const rainRateMmHr = Number((state.rainIntensityFactor * 68.5).toFixed(1));
  const riverDischargeM3s = state.riverDischargeRate || 1420;
  const damSpillwayCapPct = Math.min(100, Math.round((riverDischargeM3s / 2500) * 100));

  // Evacuation Corridors Status
  const totalRoutes = (state.routes || []).length;
  const safeRoutes = (state.routes || []).filter(r => r.status === 'safe').length;
  const blockedRoutes = (state.routes || []).filter(r => r.status === 'submerged_blocked' || r.estimatedTimeMins === 999).length;

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-6">
      {/* Component Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-blue-50 dark:bg-cyan-950 text-blue-700 dark:text-cyan-300 border border-blue-200 dark:border-cyan-800 text-xs px-3 py-1 rounded-full font-mono font-bold mb-1.5">
            <Activity className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
            <span>EXECUTIVE KEY FLOOD METRICS & KPI ENGINE</span>
          </div>
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center space-x-2">
            <span>Core Flood Telemetry & Impact Scorecard</span>
            <span className="text-xs font-mono bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800 px-2 py-0.5 rounded font-bold animate-pulse">
              LIVE SENSORS
            </span>
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-medium">
            High-contrast operational executive summary aggregating hydrological gauge networks, population displacement, and AI threat scores.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-slate-100 dark:bg-slate-950 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-800 font-mono text-xs text-slate-800 dark:text-slate-300 font-bold shrink-0">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-cyan-400 animate-pulse" />
          <span>CONFIDENCE: {aiConfidence}%</span>
        </div>
      </div>

      {/* Primary KPI Scorecard Grid - Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Flood Risk Level */}
        <div className="bg-red-50/80 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800/90 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-red-800 dark:text-red-300 uppercase">
            <span>Overall Threat Level</span>
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-400 animate-bounce" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-700 dark:text-red-400 uppercase tracking-tight">
            {state.prediction.overallRisk} RISK
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-red-800 dark:text-red-300 pt-2 border-t border-red-200 dark:border-red-900/60 font-semibold">
            <span>AI Flash Probability:</span>
            <span className="font-extrabold">{Math.round((state.rainIntensityFactor / 5.0) * 100)}%</span>
          </div>
        </div>

        {/* KPI 2: Population at Risk */}
        <div className="bg-amber-50/80 dark:bg-amber-950/40 border-2 border-amber-300 dark:border-amber-800/90 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-800 dark:text-amber-300 uppercase">
            <span>Population at Risk</span>
            <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-800 dark:text-amber-300 tracking-tight font-mono">
            {totalPopAtRisk.toLocaleString()}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-amber-800 dark:text-amber-300 pt-2 border-t border-amber-200 dark:border-amber-900/60 font-semibold">
            <span>Inundated Sectors:</span>
            <span className="font-extrabold">{criticalZones.length} of {state.zones.length} Zones</span>
          </div>
        </div>

        {/* KPI 3: Peak Water Stage */}
        <div className="bg-blue-50/80 dark:bg-cyan-950/40 border-2 border-blue-300 dark:border-cyan-800/90 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-blue-800 dark:text-cyan-300 uppercase">
            <span>Peak River Stage</span>
            <Waves className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-700 dark:text-cyan-300 tracking-tight font-mono">
            {maxWaterLevel.toFixed(2)} <span className="text-base font-bold text-slate-600 dark:text-slate-400">meters</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-blue-800 dark:text-cyan-300 pt-2 border-t border-blue-200 dark:border-cyan-900/60 font-semibold">
            <span>Peak Surge Arrival:</span>
            <span className="font-extrabold">T+{peakHour} Hours</span>
          </div>
        </div>

        {/* KPI 4: Submerged Land Area */}
        <div className="bg-indigo-50/80 dark:bg-indigo-950/40 border-2 border-indigo-300 dark:border-indigo-800/90 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-indigo-800 dark:text-indigo-300 uppercase">
            <span>Submerged Land Surface</span>
            <MapPin className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-indigo-700 dark:text-indigo-300 tracking-tight font-mono">
            {totalSubmergedArea.toFixed(1)} <span className="text-base font-bold text-slate-600 dark:text-slate-400">km²</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-indigo-800 dark:text-indigo-300 pt-2 border-t border-indigo-200 dark:border-indigo-900/60 font-semibold">
            <span>City Coverage:</span>
            <span className="font-extrabold">~{Math.round((totalSubmergedArea / 110) * 100)}% Area Inundated</span>
          </div>
        </div>
      </div>

      {/* Secondary Hydrological & Infrastructure Metrics Grid - Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 5: Monsoonal Rain Accumulation */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-300 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-700 dark:text-slate-300 font-bold uppercase">
            <span>Precipitation Rate</span>
            <CloudRain className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono">
            {rainRateMmHr} <span className="text-xs font-normal text-slate-500">mm/hr</span>
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-800 font-medium">
            <span>Rainfall Multiplier:</span>
            <span className="font-bold text-blue-600 dark:text-cyan-400">{state.rainIntensityFactor.toFixed(1)}x Baseline</span>
          </div>
        </div>

        {/* KPI 6: Dam Discharge & Spillway */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-300 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-700 dark:text-slate-300 font-bold uppercase">
            <span>Dam Water Discharge</span>
            <Gauge className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-xl font-extrabold text-slate-900 dark:text-white font-mono">
            {riverDischargeM3s.toLocaleString()} <span className="text-xs font-normal text-slate-500">m³/s</span>
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-800 font-medium">
            <span>Spillway Capacity:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400">{damSpillwayCapPct}% Max Flow</span>
          </div>
        </div>

        {/* KPI 7: Evacuation Corridors */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-300 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-700 dark:text-slate-300 font-bold uppercase">
            <span>Evacuation Routes</span>
            <Navigation className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 font-mono">
            {safeRoutes} / {totalRoutes} Safe
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-800 font-medium">
            <span>Impassable / Blocked:</span>
            <span className="font-bold text-red-600 dark:text-red-400">{blockedRoutes} Corridors</span>
          </div>
        </div>

        {/* KPI 8: Emergency Relief Staging */}
        <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-300 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-700 dark:text-slate-300 font-bold uppercase">
            <span>Emergency Relief Staging</span>
            <Truck className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-xl font-extrabold text-purple-700 dark:text-purple-300 font-mono">
            94.8% <span className="text-xs font-normal text-slate-500">Deployed</span>
          </div>
          <div className="text-[11px] font-mono text-slate-600 dark:text-slate-400 flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-slate-800 font-medium">
            <span>Boats & Dewatering:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">High Readiness</span>
          </div>
        </div>
      </div>

      {/* Sector Breakdown Data Grid */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50/50 dark:bg-slate-950/60 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-900 dark:text-white">
          <span className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
            <span>SECTOR-BY-SECTOR FLOOD METRICS & RISK BREAKDOWN</span>
          </span>
          <span className="text-slate-500 text-[11px] font-normal">{state.zones.length} Sectors Audited</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 uppercase text-[10px]">
                <th className="py-2.5 px-3 font-bold">Sector Name</th>
                <th className="py-2.5 px-3 font-bold">Current Depth</th>
                <th className="py-2.5 px-3 font-bold">24h Predicted</th>
                <th className="py-2.5 px-3 font-bold">Elevation</th>
                <th className="py-2.5 px-3 font-bold">Population</th>
                <th className="py-2.5 px-3 font-bold">Threat Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {state.zones.map((zone) => {
                const isCritical = zone.riskLevel === 'critical';
                const isSevere = zone.riskLevel === 'severe';
                const isModerate = zone.riskLevel === 'moderate';

                return (
                  <tr key={zone.id} className="hover:bg-slate-100 dark:hover:bg-slate-900/80 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900 dark:text-white">
                      {zone.name}
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-blue-600 dark:text-cyan-400">
                      {zone.currentWaterDepthMeters.toFixed(2)} m
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">
                      {(zone.predictedWaterDepth24h || zone.currentWaterDepthMeters * 1.3).toFixed(2)} m
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                      {zone.elevationMeters} m ASL
                    </td>
                    <td className="py-2.5 px-3 text-slate-800 dark:text-slate-300 font-semibold">
                      {zone.populationDensity.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        isCritical
                          ? 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800 font-black'
                          : isSevere
                          ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                          : isModerate
                          ? 'bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-800'
                          : 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      }`}>
                        {zone.riskLevel}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
