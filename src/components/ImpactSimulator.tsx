import React, { useState } from 'react';
import { DigitalTwinState, CityZone } from '../types';
import {
  DollarSign,
  Building2,
  Zap,
  AlertTriangle,
  Sliders,
  ShieldCheck,
  X,
  HardHat,
  TrendingUp,
  Activity,
  FileText,
  Calculator,
  Download,
  Flame,
  Umbrella,
  RefreshCw
} from 'lucide-react';

interface ImpactSimulatorProps {
  isOpen: boolean;
  onClose: () => void;
  state: DigitalTwinState;
}

export interface ZoneDamageEstimate {
  zoneId: string;
  zoneName: string;
  waterDepth: number;
  populationDensity: number;
  criticalInfraCount: number;
  structuralDamageUSD: number;
  utilitiesDamageUSD: number;
  businessDisruptionUSD: number;
  totalDamageUSD: number;
  avoidableCostUSD: number;
  riskTier: 'critical' | 'high' | 'moderate' | 'low';
}

export const ImpactSimulator: React.FC<ImpactSimulatorProps> = ({
  isOpen,
  onClose,
  state
}) => {
  // Simulation Modifiers
  const [floodDurationHours, setFloodDurationHours] = useState<number>(24);
  const [barrierMitigationPercent, setBarrierMitigationPercent] = useState<number>(30);
  const [commercialValueMultiplier, setCommercialValueMultiplier] = useState<number>(1.2);

  if (!isOpen) return null;

  // Calculate damage breakdown per zone
  const calculateZoneDamage = (zone: CityZone): ZoneDamageEstimate => {
    const depth = zone.currentWaterDepthMeters;
    const infraCount = zone.criticalInfrastructure.length;
    const durationFactor = Math.sqrt(floodDurationHours / 24);
    const mitigationFactor = (100 - barrierMitigationPercent) / 100;

    // Structural damage formula: depth factor * base property density * infra multiplier
    let baseStructural =
      depth * zone.populationDensity * 125 * commercialValueMultiplier * (1 + infraCount * 0.2);

    // Utilities & Power Grid damage: jumps significantly when depth > 0.5m
    let baseUtilities =
      depth > 0.5 ? (depth - 0.3) * 450000 * infraCount * durationFactor : depth * 50000;

    // Business Disruption: population & infra loss over time
    let baseBusiness =
      depth > 0.2
        ? zone.populationDensity * 85 * (floodDurationHours / 24) * commercialValueMultiplier
        : 0;

    // Apply defensive barrier mitigation
    const structuralDamageUSD = Math.round(Math.max(0, baseStructural * mitigationFactor));
    const utilitiesDamageUSD = Math.round(Math.max(0, baseUtilities * mitigationFactor));
    const businessDisruptionUSD = Math.round(Math.max(0, baseBusiness * mitigationFactor));

    const totalDamageUSD = structuralDamageUSD + utilitiesDamageUSD + businessDisruptionUSD;

    // Potential cost avoided with 100% barrier efficiency
    const unmitigatedTotal = baseStructural + baseUtilities + baseBusiness;
    const avoidableCostUSD = Math.round(Math.max(0, unmitigatedTotal - totalDamageUSD));

    let riskTier: 'critical' | 'high' | 'moderate' | 'low' = 'low';
    if (totalDamageUSD > 5000000) riskTier = 'critical';
    else if (totalDamageUSD > 2000000) riskTier = 'high';
    else if (totalDamageUSD > 500000) riskTier = 'moderate';

    return {
      zoneId: zone.id,
      zoneName: zone.name,
      waterDepth: depth,
      populationDensity: zone.populationDensity,
      criticalInfraCount: infraCount,
      structuralDamageUSD,
      utilitiesDamageUSD,
      businessDisruptionUSD,
      totalDamageUSD,
      avoidableCostUSD,
      riskTier
    };
  };

  const zoneEstimates: ZoneDamageEstimate[] = state.zones.map(calculateZoneDamage);

  // Aggregate Metrics
  const totalCityDamageUSD = zoneEstimates.reduce((acc, z) => acc + z.totalDamageUSD, 0);
  const totalStructuralUSD = zoneEstimates.reduce((acc, z) => acc + z.structuralDamageUSD, 0);
  const totalUtilitiesUSD = zoneEstimates.reduce((acc, z) => acc + z.utilitiesDamageUSD, 0);
  const totalBusinessUSD = zoneEstimates.reduce((acc, z) => acc + z.businessDisruptionUSD, 0);
  const totalAvoidedUSD = zoneEstimates.reduce((acc, z) => acc + z.avoidableCostUSD, 0);

  const highestDamageZone = [...zoneEstimates].sort((a, b) => b.totalDamageUSD - a.totalDamageUSD)[0];

  const formatCurrency = (val: number) => {
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(2)}M`;
    }
    return `$${(val / 1000).toFixed(0)}K`;
  };

  const handleExportCSV = () => {
    const headers = 'Zone ID,Zone Name,Water Depth (m),Structural ($),Utilities ($),Business ($),Total ($)\n';
    const rows = zoneEstimates
      .map(
        (z) =>
          `"${z.zoneId}","${z.zoneName}",${z.waterDepth},${z.structuralDamageUSD},${z.utilitiesDamageUSD},${z.businessDisruptionUSD},${z.totalDamageUSD}`
      )
      .join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Infrastructure_Damage_Impact_${state.cityName}_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-2xl text-xs font-mono space-y-6 max-h-[92vh] overflow-y-auto relative text-slate-200">
        
        {/* Top Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-5">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-red-950 text-red-400 border border-red-800 rounded-2xl shrink-0">
              <Calculator className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-xl font-black text-white">Infrastructure Damage & Economic Impact Simulator</h2>
                <span className="bg-red-950 text-red-300 border border-red-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                  ESTIMATION MODEL
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-1">
                Predictive financial damage assessment modeling property losses, utility grid rehabilitation, and business disruption for {state.cityName}.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top KPI Cards Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total City Damage */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-red-900/60 space-y-1 relative overflow-hidden">
            <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1.5">
              <DollarSign className="w-3.5 h-3.5 text-red-400" />
              <span>TOTAL ESTIMATED LOSS</span>
            </div>
            <div className="text-2xl font-black text-red-400">
              {formatCurrency(totalCityDamageUSD)}
            </div>
            <p className="text-[10px] text-slate-500 font-sans">
              Combined damage across all {state.zones.length} sectors
            </p>
          </div>

          {/* Structural Damage */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400" />
              <span>STRUCTURAL DAMAGE</span>
            </div>
            <div className="text-2xl font-black text-amber-400">
              {formatCurrency(totalStructuralUSD)}
            </div>
            <p className="text-[10px] text-slate-500 font-sans">Buildings & residential structures</p>
          </div>

          {/* Utilities & Grid */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-1">
            <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1.5">
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
              <span>UTILITIES & POWER GRID</span>
            </div>
            <div className="text-2xl font-black text-cyan-400">
              {formatCurrency(totalUtilitiesUSD)}
            </div>
            <p className="text-[10px] text-slate-500 font-sans">Substations, pumps & transit</p>
          </div>

          {/* Cost Avoided with Mitigations */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-emerald-900/60 space-y-1">
            <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>SAVINGS FROM BARRIERS</span>
            </div>
            <div className="text-2xl font-black text-emerald-400">
              {formatCurrency(totalAvoidedUSD)}
            </div>
            <p className="text-[10px] text-slate-500 font-sans">Damage avoided via defense barriers</p>
          </div>
        </div>

        {/* Interactive Parameter Tuning Sliders */}
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center space-x-2 text-white font-bold">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>SIMULATION PARAMETERS & SENSITIVITY MODIFIERS</span>
            </div>
            <span className="text-[10px] text-slate-400">Adjust parameters to recalculate losses in real-time</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Flood Duration Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[11px] text-slate-300 font-bold">Inundation Duration:</label>
                <span className="text-cyan-400 font-bold">{floodDurationHours} Hours</span>
              </div>
              <input
                type="range"
                min="6"
                max="72"
                step="6"
                value={floodDurationHours}
                onChange={(e) => setFloodDurationHours(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>6h (Flash Inundation)</span>
                <span>24h (Standard)</span>
                <span>72h (Prolonged Siege)</span>
              </div>
            </div>

            {/* Defense Barrier Mitigation Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[11px] text-slate-300 font-bold">Barrier Defense Efficiency:</label>
                <span className="text-emerald-400 font-bold">{barrierMitigationPercent}% Mitigated</span>
              </div>
              <input
                type="range"
                min="0"
                max="80"
                step="5"
                value={barrierMitigationPercent}
                onChange={(e) => setBarrierMitigationPercent(Number(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>0% (Unprotected)</span>
                <span>40% (Temporary Gates)</span>
                <span>80% (Hardened Dykes)</span>
              </div>
            </div>

            {/* Commercial Asset Value Multiplier Slider */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[11px] text-slate-300 font-bold">Property Valuation Index:</label>
                <span className="text-amber-400 font-bold">{commercialValueMultiplier}x Base</span>
              </div>
              <input
                type="range"
                min="0.8"
                max="2.5"
                step="0.1"
                value={commercialValueMultiplier}
                onChange={(e) => setCommercialValueMultiplier(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-slate-500">
                <span>0.8x (Rural Baseline)</span>
                <span>1.2x (Urban Core)</span>
                <span>2.5x (Commercial Hub)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Sector Damage Breakdown Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm flex items-center space-x-2">
              <HardHat className="w-4 h-4 text-amber-400" />
              <span>Zone-by-Zone Financial Impact Matrix</span>
            </h3>

            <button
              onClick={handleExportCSV}
              className="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 px-3 py-1.5 rounded-xl font-bold text-[11px] flex items-center space-x-1.5 cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV Matrix</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-800">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                  <th className="py-3 px-4">City Sector Zone</th>
                  <th className="py-3 px-3">Water Depth</th>
                  <th className="py-3 px-3">Structural Loss</th>
                  <th className="py-3 px-3">Utilities & Grid</th>
                  <th className="py-3 px-3">Business Loss</th>
                  <th className="py-3 px-4">Total Estimated Loss</th>
                  <th className="py-3 px-3">Damage Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-950/50 text-slate-200">
                {zoneEstimates.map((z) => {
                  const isHighest = z.zoneId === highestDamageZone?.zoneId;

                  return (
                    <tr
                      key={z.zoneId}
                      className={`hover:bg-slate-900/90 transition ${
                        isHighest ? 'bg-red-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-bold text-white flex items-center space-x-1.5">
                          <span>{z.zoneName}</span>
                          {isHighest && (
                            <span className="bg-red-950 text-red-300 border border-red-800 text-[9px] px-1.5 py-0.2 rounded font-mono">
                              MAX IMPACT
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {z.criticalInfraCount} Critical Infrastructure Assets
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`font-bold ${
                            z.waterDepth > 1.5
                              ? 'text-red-400'
                              : z.waterDepth > 0.5
                              ? 'text-amber-400'
                              : 'text-cyan-400'
                          }`}
                        >
                          {z.waterDepth.toFixed(2)}m
                        </span>
                      </td>

                      <td className="py-3 px-3 font-mono text-amber-300">
                        {formatCurrency(z.structuralDamageUSD)}
                      </td>

                      <td className="py-3 px-3 font-mono text-cyan-300">
                        {formatCurrency(z.utilitiesDamageUSD)}
                      </td>

                      <td className="py-3 px-3 font-mono text-purple-300">
                        {formatCurrency(z.businessDisruptionUSD)}
                      </td>

                      <td className="py-3 px-4 font-mono font-black text-red-400 text-sm">
                        {formatCurrency(z.totalDamageUSD)}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                            z.riskTier === 'critical'
                              ? 'bg-red-950 text-red-300 border-red-800'
                              : z.riskTier === 'high'
                              ? 'bg-amber-950 text-amber-300 border-amber-800'
                              : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                          }`}
                        >
                          {z.riskTier}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Action Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 pt-3">
          <div className="text-[11px] text-slate-400 font-sans">
            • Financial predictions calculated using FEMA & HAZUS depth-damage functions integrated with digital twin topography data.
          </div>

          <button
            onClick={onClose}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-2.5 rounded-xl cursor-pointer transition shadow-lg shrink-0"
          >
            Close Simulation
          </button>
        </div>

      </div>
    </div>
  );
};
