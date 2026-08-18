import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell
} from 'recharts';
import { DigitalTwinState } from '../types';
import {
  Building2,
  Route,
  Zap,
  ShieldAlert,
  Clock,
  TrendingUp,
  Sliders,
  Filter,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
}

export const InfrastructureImpactChart: React.FC<Props> = ({ state }) => {
  const [viewMode, setViewMode] = useState<'severity' | 'type'>('severity');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState<string>('all');

  const rainMultiplier = state.rainIntensityFactor || 1.5;
  const criticalZoneCount = state.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe').length;

  // Calculate infrastructure baseline scaling based on zones
  const baseBuildingsCount = useMemo(() => {
    return state.zones.reduce((acc, z) => acc + Math.round(z.populationDensity / 12), 0) || 1200;
  }, [state.zones]);

  const baseRoadSegments = useMemo(() => {
    return state.zones.length * 48; // e.g. ~240 road segments
  }, [state.zones]);

  // Generate 48-hour predicted impact data points (T+0h to T+48h in 6-hour increments)
  const impactData = useMemo(() => {
    const timePoints = [0, 6, 12, 18, 24, 30, 36, 42, 48];

    // Filter zones if a specific zone is selected
    const activeZones = selectedZoneFilter === 'all'
      ? state.zones
      : state.zones.filter(z => z.id === selectedZoneFilter);

    const activeZoneRatio = activeZones.length / (state.zones.length || 1);

    return timePoints.map((hour) => {
      // Hydrograph curve over 48h: crests around T+18h to T+24h, then gradual recession
      let progressionFactor = 0;
      if (hour <= 20) {
        progressionFactor = 0.2 + 0.8 * Math.sin((hour / 20) * (Math.PI / 2));
      } else {
        progressionFactor = 1.0 - 0.45 * Math.sin(((hour - 20) / 28) * (Math.PI / 2));
      }

      const effectiveMultiplier = progressionFactor * rainMultiplier * activeZoneRatio;

      // Calculate severity breakdown for impacted structures
      const criticalDepthRatio = Math.min(1.0, effectiveMultiplier * 0.35);
      const severeDepthRatio = Math.min(1.0, effectiveMultiplier * 0.30);
      const moderateDepthRatio = Math.min(1.0, effectiveMultiplier * 0.20);
      const lowDepthRatio = Math.min(1.0, effectiveMultiplier * 0.15);

      const criticalBuildings = Math.round(baseBuildingsCount * 0.12 * criticalDepthRatio);
      const severeBuildings = Math.round(baseBuildingsCount * 0.18 * severeDepthRatio);
      const moderateBuildings = Math.round(baseBuildingsCount * 0.22 * moderateDepthRatio);
      const lowBuildings = Math.round(baseBuildingsCount * 0.15 * lowDepthRatio);

      // Infrastructure types breakdown
      const buildingsImpacted = criticalBuildings + severeBuildings + moderateBuildings;
      const roadSegmentsCutoff = Math.round(baseRoadSegments * 0.38 * effectiveMultiplier);
      const powerGridNodesOffline = Math.round(activeZones.length * 4.2 * effectiveMultiplier);
      const criticalFacilitiesThreatened = Math.round(activeZones.length * 1.8 * effectiveMultiplier);

      return {
        timeLabel: `T+${hour}h`,
        hour,
        // Severity Breakdown counts
        criticalImpact: criticalBuildings,
        severeImpact: severeBuildings,
        moderateImpact: moderateBuildings,
        lowImpact: lowBuildings,
        // Infrastructure Type Breakdown counts
        buildingsImpacted,
        roadSegmentsCutoff,
        powerGridNodesOffline,
        criticalFacilitiesThreatened,
        totalImpactedUnits: buildingsImpacted + roadSegmentsCutoff + powerGridNodesOffline + criticalFacilitiesThreatened
      };
    });
  }, [state.zones, rainMultiplier, baseBuildingsCount, baseRoadSegments, selectedZoneFilter]);

  // Peak impact metrics
  const peakData = useMemo(() => {
    return impactData.reduce((max, pt) => (pt.totalImpactedUnits > max.totalImpactedUnits ? pt : max), impactData[0]);
  }, [impactData]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 font-mono">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-amber-950 to-red-950 border border-amber-800 rounded-xl shadow-inner">
            <Building2 className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[10px] text-amber-400 font-bold bg-amber-950/80 border border-amber-800 px-2.5 py-0.5 rounded-full mb-1">
              <Clock className="w-3 h-3" />
              <span>48-HOUR PREDICTIVE INFRASTRUCTURE DAMAGE FORECAST</span>
            </div>
            <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
              <span>Predicted Infrastructure Impact Breakdown</span>
            </h3>
          </div>
        </div>

        {/* View Mode & Filter Switches */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Zone Selector */}
          <div className="flex items-center space-x-1 bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 text-[11px]">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedZoneFilter}
              onChange={(e) => setSelectedZoneFilter(e.target.value)}
              className="bg-transparent text-slate-200 font-bold focus:outline-none cursor-pointer text-xs"
            >
              <option value="all" className="bg-slate-900 text-white">All City Zones ({state.zones.length})</option>
              {state.zones.map((zone) => (
                <option key={zone.id} value={zone.id} className="bg-slate-900 text-slate-200">
                  {zone.name}
                </option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle Button */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px]">
            <button
              onClick={() => setViewMode('severity')}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                viewMode === 'severity'
                  ? 'bg-amber-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By Risk Severity Level
            </button>
            <button
              onClick={() => setViewMode('type')}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                viewMode === 'type'
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              By Asset Category
            </button>
          </div>
        </div>
      </div>

      {/* Metric Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 shadow">
          <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Peak Impacted Buildings</span>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-amber-400 mt-1">
            {peakData.buildingsImpacted.toLocaleString()} <span className="text-xs font-normal text-slate-500">units</span>
          </div>
          <div className="text-[9px] text-slate-400 mt-1">Predicted at {peakData.timeLabel}</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 shadow">
          <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
            <Route className="w-3.5 h-3.5 text-red-400" />
            <span>Road Segments Cut-off</span>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-red-400 mt-1">
            {peakData.roadSegmentsCutoff} <span className="text-xs font-normal text-slate-500">segments</span>
          </div>
          <div className="text-[9px] text-slate-400 mt-1">Inundated Roads (&gt;0.3m water)</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 shadow">
          <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Power & Water Nodes</span>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-cyan-400 mt-1">
            {peakData.powerGridNodesOffline} <span className="text-xs font-normal text-slate-500">nodes</span>
          </div>
          <div className="text-[9px] text-slate-400 mt-1">Grid Substations at Risk</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 shadow">
          <div className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
            <ShieldAlert className="w-3.5 h-3.5 text-purple-400" />
            <span>Critical Facilities</span>
          </div>
          <div className="text-lg sm:text-xl font-extrabold text-purple-400 mt-1">
            {peakData.criticalFacilitiesThreatened} <span className="text-xs font-normal text-slate-500">facilities</span>
          </div>
          <div className="text-[9px] text-slate-400 mt-1">Hospitals, Schools & Shelters</div>
        </div>
      </div>

      {/* Main Recharts Bar Chart Container */}
      <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 shadow-2xl relative">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={impactData}
              margin={{ top: 15, right: 15, left: 0, bottom: 5 }}
              barGap={4}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="timeLabel"
                stroke="#cbd5e1"
                tick={{ fill: '#cbd5e1', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
              />
              <YAxis
                stroke="#38bdf8"
                tick={{ fill: '#38bdf8', fontSize: 11, fontWeight: 'bold', fontFamily: 'monospace' }}
                allowDecimals={false}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload || !payload.length) return null;
                  return (
                    <div className="bg-slate-950 border border-slate-800 p-3 rounded-xl shadow-2xl font-mono text-xs text-slate-200 space-y-1.5 max-w-xs">
                      <div className="font-bold text-cyan-400 border-b border-slate-800 pb-1 flex justify-between items-center">
                        <span>Forecast Horizon: {label}</span>
                        <span className="text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-slate-400">
                          Rain Intensity x{rainMultiplier}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {payload.map((entry: any, index: number) => (
                          <div key={index} className="flex justify-between items-center space-x-3">
                            <span className="flex items-center space-x-1.5">
                              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
                              <span className="text-slate-300 font-medium">{entry.name}:</span>
                            </span>
                            <span className="font-bold text-white">{entry.value.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '10px' }}
              />

              {viewMode === 'severity' ? (
                <>
                  <Bar
                    dataKey="criticalImpact"
                    name="Critical Inundation (>2.0m)"
                    stackId="a"
                    fill="#ef4444"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="severeImpact"
                    name="Severe Surge (1.0 - 2.0m)"
                    stackId="a"
                    fill="#f97316"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="moderateImpact"
                    name="Moderate Risk (0.3 - 1.0m)"
                    stackId="a"
                    fill="#eab308"
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="lowImpact"
                    name="Low Baseline (<0.3m)"
                    stackId="a"
                    fill="#06b6d4"
                    radius={[4, 4, 0, 0]}
                  />
                </>
              ) : (
                <>
                  <Bar
                    dataKey="buildingsImpacted"
                    name="Impacted Buildings"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="roadSegmentsCutoff"
                    name="Road Segments Cut-off"
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="powerGridNodesOffline"
                    name="Power/Water Nodes"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="criticalFacilitiesThreatened"
                    name="Critical Facilities"
                    fill="#a855f7"
                    radius={[4, 4, 0, 0]}
                  />
                </>
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Footer Insight Note */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800 font-mono">
        <div>Predictive hydrograph model synchronized with Digital Twin GIS topography map layers.</div>
        <div className="text-amber-400/90 font-bold">Peak Risk Horizon: T+18h to T+24h</div>
      </div>
    </div>
  );
};
