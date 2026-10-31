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
    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-5 sm:p-6 shadow-md space-y-6">
      {/* Component Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#D8E0EA] dark:border-[#334155] pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-red-50 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/50 text-xs px-3 py-1 rounded-full font-mono font-bold mb-1.5">
            <Activity className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
            <span>EXECUTIVE KEY FLOOD METRICS & KPI ENGINE</span>
          </div>
          <h3 className="text-xl font-bold text-[#172033] dark:text-[#F1F5F9] flex items-center space-x-2">
            <span>Core Flood Telemetry & Impact Scorecard</span>
            <span className="text-xs font-mono bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-500/50 px-2 py-0.5 rounded font-bold animate-pulse">
              LIVE SENSORS
            </span>
          </h3>
          <p className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 font-medium">
            Operational executive summary aggregating hydrological gauge networks, population displacement, and AI threat scores.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-[#F8FAFC] dark:bg-[#1B2A40] px-3.5 py-2 rounded-xl border border-[#D8E0EA] dark:border-[#334155] font-mono text-xs text-[#172033] dark:text-[#F1F5F9] font-bold shrink-0">
          <Sparkles className="w-4 h-4 text-red-600 dark:text-red-400 animate-pulse" />
          <span>CONFIDENCE: {aiConfidence}%</span>
        </div>
      </div>

      {/* Primary KPI Scorecard Grid - Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Flood Risk Level */}
        <div className="bg-red-50/50 dark:bg-[#1B2A40]/70 border border-red-300 dark:border-red-500/60 rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-red-700 dark:text-red-400 uppercase">
            <span>Overall Threat Level</span>
            <ShieldAlert className="w-4 h-4 text-red-600 dark:text-red-500 animate-bounce" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-red-600 dark:text-red-400 uppercase tracking-tight">
            {state.prediction.overallRisk} RISK
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] pt-2 border-t border-red-200 dark:border-[#334155] font-semibold">
            <span>AI Flash Probability:</span>
            <span className="font-extrabold text-red-600 dark:text-red-400">{Math.round((state.rainIntensityFactor / 5.0) * 100)}%</span>
          </div>
        </div>

        {/* KPI 2: Population at Risk */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-[#475569] dark:text-[#CBD5E1] uppercase">
            <span>Population at Risk</span>
            <Users className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#172033] dark:text-[#F1F5F9] tracking-tight font-mono">
            {totalPopAtRisk.toLocaleString()}
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] pt-2 border-t border-[#D8E0EA] dark:border-[#334155] font-semibold">
            <span>Inundated Sectors:</span>
            <span className="font-extrabold text-[#172033] dark:text-slate-200">{criticalZones.length} of {state.zones.length} Zones</span>
          </div>
        </div>

        {/* KPI 3: Peak Water Stage */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-[#475569] dark:text-[#CBD5E1] uppercase">
            <span>Peak River Stage</span>
            <Waves className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#172033] dark:text-[#F1F5F9] tracking-tight font-mono">
            {maxWaterLevel.toFixed(2)} <span className="text-base font-bold text-[#64748B] dark:text-[#94A3B8]">meters</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] pt-2 border-t border-[#D8E0EA] dark:border-[#334155] font-semibold">
            <span>Peak Surge Arrival:</span>
            <span className="font-extrabold text-[#172033] dark:text-slate-200">T+{peakHour} Hours</span>
          </div>
        </div>

        {/* KPI 4: Submerged Land Area */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-4 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-[#475569] dark:text-[#CBD5E1] uppercase">
            <span>Submerged Land Surface</span>
            <MapPin className="w-4 h-4 text-red-500 dark:text-red-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-[#172033] dark:text-[#F1F5F9] tracking-tight font-mono">
            {totalSubmergedArea.toFixed(1)} <span className="text-base font-bold text-[#64748B] dark:text-[#94A3B8]">km²</span>
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] pt-2 border-t border-[#D8E0EA] dark:border-[#334155] font-semibold">
            <span>City Coverage:</span>
            <span className="font-extrabold text-[#172033] dark:text-slate-200">~{Math.round((totalSubmergedArea / 110) * 100)}% Area Inundated</span>
          </div>
        </div>
      </div>

      {/* Secondary Hydrological & Infrastructure Metrics Grid - Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 5: Monsoonal Rain Accumulation */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#475569] dark:text-[#CBD5E1] font-bold uppercase">
            <span>Precipitation Rate</span>
            <CloudRain className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="text-xl font-extrabold text-[#172033] dark:text-[#F1F5F9] font-mono">
            {rainRateMmHr} <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">mm/hr</span>
          </div>
          <div className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] flex items-center justify-between pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-medium">
            <span>Rainfall Multiplier:</span>
            <span className="font-bold text-[#172033] dark:text-slate-200">{state.rainIntensityFactor.toFixed(1)}x Baseline</span>
          </div>
        </div>

        {/* KPI 6: Dam Discharge & Spillway */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#475569] dark:text-[#CBD5E1] font-bold uppercase">
            <span>Dam Water Discharge</span>
            <Gauge className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="text-xl font-extrabold text-[#172033] dark:text-[#F1F5F9] font-mono">
            {riverDischargeM3s.toLocaleString()} <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">m³/s</span>
          </div>
          <div className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] flex items-center justify-between pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-medium">
            <span>Spillway Capacity:</span>
            <span className="font-bold text-[#172033] dark:text-slate-200">{damSpillwayCapPct}% Max Flow</span>
          </div>
        </div>

        {/* KPI 7: Evacuation Corridors */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#475569] dark:text-[#CBD5E1] font-bold uppercase">
            <span>Evacuation Routes</span>
            <Navigation className="w-4 h-4 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="text-xl font-extrabold text-[#172033] dark:text-[#F1F5F9] font-mono">
            {safeRoutes} / {totalRoutes} Safe
          </div>
          <div className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] flex items-center justify-between pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-medium">
            <span>Impassable / Blocked:</span>
            <span className="font-bold text-red-600 dark:text-red-400">{blockedRoutes} Corridors</span>
          </div>
        </div>

        {/* KPI 8: Emergency Relief Staging */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-[#475569] dark:text-[#CBD5E1] font-bold uppercase">
            <span>Emergency Relief Staging</span>
            <Truck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-xl font-extrabold text-[#172033] dark:text-[#F1F5F9] font-mono">
            94.8% <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">Deployed</span>
          </div>
          <div className="text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] flex items-center justify-between pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-medium">
            <span>Boats & Dewatering:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">High Readiness</span>
          </div>
        </div>
      </div>

      {/* Sector Breakdown Data Grid */}
      <div className="border border-[#D8E0EA] dark:border-[#334155] rounded-xl overflow-hidden bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-mono font-bold text-[#172033] dark:text-[#F1F5F9]">
          <span className="flex items-center space-x-2">
            <Building2 className="w-4 h-4 text-red-500" />
            <span>SECTOR-BY-SECTOR FLOOD METRICS & RISK BREAKDOWN</span>
          </span>
          <span className="text-[#64748B] dark:text-[#94A3B8] text-[11px] font-normal">{state.zones.length} Sectors Audited</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead>
              <tr className="border-b border-[#D8E0EA] dark:border-[#334155] text-[#475569] dark:text-[#CBD5E1] uppercase text-[10px]">
                <th className="py-2.5 px-3 font-bold">Sector Name</th>
                <th className="py-2.5 px-3 font-bold">Current Depth</th>
                <th className="py-2.5 px-3 font-bold">24h Predicted</th>
                <th className="py-2.5 px-3 font-bold">Elevation</th>
                <th className="py-2.5 px-3 font-bold">Population</th>
                <th className="py-2.5 px-3 font-bold">Threat Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D8E0EA] dark:divide-[#334155]">
              {state.zones.map((zone) => {
                const isCritical = zone.riskLevel === 'critical';
                const isSevere = zone.riskLevel === 'severe';
                const isModerate = zone.riskLevel === 'moderate';

                return (
                  <tr key={zone.id} className="hover:bg-white dark:hover:bg-[#111C2E]/60 transition">
                    <td className="py-2.5 px-3 font-bold text-[#172033] dark:text-[#F1F5F9]">
                      {zone.name}
                    </td>
                    <td className="py-2.5 px-3 font-extrabold text-red-600 dark:text-red-400">
                      {zone.currentWaterDepthMeters.toFixed(2)} m
                    </td>
                    <td className="py-2.5 px-3 font-bold text-[#172033] dark:text-[#CBD5E1]">
                      {(zone.predictedWaterDepth24h || zone.currentWaterDepthMeters * 1.3).toFixed(2)} m
                    </td>
                    <td className="py-2.5 px-3 text-[#475569] dark:text-[#CBD5E1]">
                      {zone.elevationMeters} m ASL
                    </td>
                    <td className="py-2.5 px-3 text-[#172033] dark:text-[#CBD5E1] font-semibold">
                      {zone.populationDensity.toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                        isCritical
                          ? 'bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border-red-300 dark:border-red-500/60 font-black'
                          : isSevere
                          ? 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border-amber-300 dark:border-amber-500/40'
                          : isModerate
                          ? 'bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
                          : 'bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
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
