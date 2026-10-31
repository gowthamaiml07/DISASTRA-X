import React, { useState, useMemo, useEffect } from 'react';
import { DigitalTwinState, CityZone } from '../types';
import {
  Waves,
  Sliders,
  Layers,
  AlertTriangle,
  ShieldCheck,
  Building2,
  Eye,
  Play,
  Pause,
  RotateCcw,
  CloudRain,
  Wind,
  Radio,
  Zap,
  RefreshCw,
  Calculator,
  Map,
  Flame,
  Crosshair,
  Target,
  ZoomIn,
  ShieldAlert,
  Navigation,
  Car,
  Send,
  Bell,
  BellOff,
  X,
  Minus
} from 'lucide-react';
import { fetchLiveWeatherTelemetry, updateDigitalTwinWithWeatherTelemetry } from '../services/weatherService';
import { SVGHeatmapOverlay } from './SVGHeatmapOverlay';
import { LeafletRiskHeatmapOverlay } from './LeafletRiskHeatmapOverlay';
import { HistoricalComparisonOverlay } from './HistoricalComparisonOverlay';
import { ImpactSimulator } from './ImpactSimulator';
import { RainfallWaterLevelChart } from './RainfallWaterLevelChart';
import { TimeScrubberSlider } from './TimeScrubberSlider';
import { ActiveLocationDashboardCard } from './ActiveLocationDashboardCard';
import { QuickActionsPanel } from './QuickActionsPanel';
import { RiskIndicatorBadge } from './RiskIndicatorBadge';
import { getDefaultDisasterPhone } from '../utils/disasterSmsSender';

interface Props {
  state: DigitalTwinState;
  onStateChange: (newState: DigitalTwinState) => void;
  onOpenAnalysis?: () => void;
  onOpenNotifications?: () => void;
  currentTheme?: string;
}

export const DigitalTwinSimulation: React.FC<Props> = ({
  state,
  onStateChange,
  onOpenAnalysis,
  onOpenNotifications,
  currentTheme
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedZone, setSelectedZone] = useState<CityZone | null>(state.zones[0]);
  const [isFetchingWeather, setIsFetchingWeather] = useState(false);
  const [weatherNotice, setWeatherNotice] = useState<string | null>(null);
  const [isImpactSimulatorOpen, setIsImpactSimulatorOpen] = useState(false);
  const [mapViewMode, setMapViewMode] = useState<'leaflet' | 'svg'>('leaflet');
  const [showVulnerabilityHeatmap, setShowVulnerabilityHeatmap] = useState<boolean>(false);
  const [showTrafficDensityHeatmap, setShowTrafficDensityHeatmap] = useState<boolean>(false);
  const [activeHazardLayer, setActiveHazardLayer] = useState<'flood' | 'quake' | 'cyclone'>('flood');
  const [autoZoomNotice, setAutoZoomNotice] = useState<string | null>(null);
  const [autoZoomTrigger, setAutoZoomTrigger] = useState<number>(0);

  // Mute Map Notifications toggle so user can cancel/silence disturbing map popups
  const [mapAlertsMuted, setMapAlertsMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cfdt_mute_map_alerts') === 'true';
    } catch {
      return false;
    }
  });

  const toggleMuteMapAlerts = () => {
    setMapAlertsMuted(prev => {
      const next = !prev;
      try {
        localStorage.setItem('cfdt_mute_map_alerts', String(next));
      } catch (e) {
        console.warn(e);
      }
      if (next) {
        setAutoZoomNotice(null);
      }
      return next;
    });
  };

  // Compute current highest-risk evacuation zone
  const highestRiskZone = useMemo(() => {
    if (!state.zones || state.zones.length === 0) return null;
    return [...state.zones].sort((a, b) => {
      const riskRank = { critical: 4, severe: 3, moderate: 2, low: 1 };
      const aRank = riskRank[a.riskLevel] || 0;
      const bRank = riskRank[b.riskLevel] || 0;
      if (aRank !== bRank) return bRank - aRank;

      const aDepth = a.predictedWaterDepth24h || a.currentWaterDepthMeters;
      const bDepth = b.predictedWaterDepth24h || b.currentWaterDepthMeters;
      if (aDepth !== bDepth) return bDepth - aDepth;

      return b.populationDensity - a.populationDensity;
    })[0];
  }, [state.zones]);

  const handleAutoZoomHighRiskZone = () => {
    if (!highestRiskZone) return;

    if (mapViewMode !== 'leaflet') {
      setMapViewMode('leaflet');
    }

    setSelectedZone(highestRiskZone);
    setAutoZoomTrigger(prev => prev + 1);

    if (!mapAlertsMuted) {
      const depth = highestRiskZone.predictedWaterDepth24h || highestRiskZone.currentWaterDepthMeters;
      setAutoZoomNotice(`🎯 Auto-Zoomed Map View to High-Risk Evacuation Zone: ${highestRiskZone.name} (${depth.toFixed(2)}m predicted depth, ${highestRiskZone.populationDensity.toLocaleString()} citizens at risk)`);
      setTimeout(() => setAutoZoomNotice(null), 6000);
    }
  };

  const handleFetchLiveWeather = async () => {
    setIsFetchingWeather(true);
    try {
      const data = await fetchLiveWeatherTelemetry(11.5284, 76.1437, state.cityName || 'Wayanad Sector');
      const updated = updateDigitalTwinWithWeatherTelemetry(state, data);
      onStateChange(updated);
      setWeatherNotice(`Updated DISASTER-X with live weather: ${data.currentTelemetry.precipitationMmHr} mm/h rain & ${data.currentTelemetry.windSpeedKmh} km/h wind!`);
      setTimeout(() => setWeatherNotice(null), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingWeather(false);
    }
  };

  const handleWaterLevelChange = (newLevel: number) => {
    const updatedZones = state.zones.map(z => {
      const depth = Math.max(0, newLevel - z.elevationMeters);
      let risk: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
      if (depth > 1.5) risk = 'critical';
      else if (depth > 0.5) risk = 'severe';
      else if (depth > 0.0) risk = 'moderate';

      let status: 'safe' | 'at_risk' | 'inundated' | 'evacuating' = 'safe';
      if (depth > 1.0) status = 'inundated';
      else if (depth > 0.1) status = 'at_risk';

      return {
        ...z,
        currentWaterDepthMeters: Number(depth.toFixed(2)),
        riskLevel: risk,
        status
      };
    });

    onStateChange({
      ...state,
      simulatedTimeHour: Math.round(newLevel * 3),
      zones: updatedZones
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Hazard Layer & Live Telemetry Controls */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#1E3A5F] p-5 rounded-2xl shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 rounded-xl shrink-0">
            <Radio className="w-5 h-5 text-blue-500 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-sm tracking-tight text-[#172033] dark:text-white">
                MULTI-HAZARD TOPOGRAPHIC SIMULATION
              </span>
              <span className="text-[10px] bg-red-50 dark:bg-red-950/80 text-[#DC2626] dark:text-red-300 border border-red-200 dark:border-red-800 px-2 py-0.5 rounded font-mono font-bold">
                HYDRODYNAMIC MESH
              </span>
            </div>
            <p className="text-xs text-[#526176] dark:text-slate-400 mt-0.5 font-sans">
              Switch multi-hazard layers and observe 2D/3D elevation and flood runoff interactions.
            </p>
          </div>
        </div>

        {/* Hazard Overlay Toggle Controls with Clean GIS styling */}
        <div className="bg-slate-50 dark:bg-slate-900/90 p-1.5 rounded-xl border border-[#D8E0EA] dark:border-slate-800 flex items-center space-x-1 text-xs font-mono shrink-0">
          <button
            onClick={() => setActiveHazardLayer('flood')}
            className={`h-8 px-3 rounded-lg font-bold transition-all cursor-pointer text-xs flex items-center space-x-1.5 ${
              activeHazardLayer === 'flood'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800'
            }`}
            title="Activate Flood Inundation & Hydrological Depth Mesh"
          >
            <Waves className="w-3.5 h-3.5" />
            <span>Flood Inundation</span>
          </button>
          <button
            onClick={() => setActiveHazardLayer('quake')}
            className={`h-8 px-3 rounded-lg font-bold transition-all cursor-pointer text-xs flex items-center space-x-1.5 ${
              activeHazardLayer === 'quake'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800'
            }`}
            title="Activate Seismic Faults & Liquefaction Zones"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Quake Faults</span>
          </button>
          <button
            onClick={() => setActiveHazardLayer('cyclone')}
            className={`h-8 px-3 rounded-lg font-bold transition-all cursor-pointer text-xs flex items-center space-x-1.5 ${
              activeHazardLayer === 'cyclone'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-slate-800'
            }`}
            title="Activate Cyclone Wind & Storm Surge Swell Lines"
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Cyclone Surge</span>
          </button>
        </div>
      </div>

      {/* Section E item 2: Location & GPS Panel alongside Operational Quick Actions Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ActiveLocationDashboardCard
          state={state}
          onDigitalTwinStateChange={onStateChange}
          currentTheme={currentTheme}
        />
        <QuickActionsPanel
          state={state}
          onDigitalTwinStateChange={onStateChange}
          onOpenNotifications={onOpenNotifications}
          onOpenAnalysis={() => setIsImpactSimulatorOpen(true)}
          onRefreshWeather={handleFetchLiveWeather}
          isRefreshingWeather={isFetchingWeather}
          currentTheme={currentTheme}
        />
      </div>

      {/* 48-Hour Flood Progression Time Scrubber Control */}
      <TimeScrubberSlider state={state} onStateChange={onStateChange} />

      {/* Main Simulation Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive City Map Canvas simulation */}
        <div className="lg:col-span-2 bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#1E3A5F] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
              <span className="text-xs font-mono font-bold text-[#172033] dark:text-white uppercase tracking-wide">
                Interactive Elevation Inundation Map • {state.cityName}
              </span>
            </div>

            {/* Map Controls: View Switcher & Notification Toggle */}
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              {/* Map Notification Silence / Mute Toggle Button */}
              <button
                type="button"
                onClick={toggleMuteMapAlerts}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 transition cursor-pointer border ${
                  mapAlertsMuted
                    ? 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-slate-700'
                    : 'bg-red-50 dark:bg-red-950/80 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
                }`}
                title={mapAlertsMuted ? "Map notifications are currently muted. Click to re-enable." : "Click to silence/mute map notification popups"}
              >
                {mapAlertsMuted ? <BellOff className="w-3 h-3 text-slate-400" /> : <Bell className="w-3 h-3 text-red-500 animate-pulse" />}
                <span className="text-[10px]">{mapAlertsMuted ? 'Alerts: Muted' : 'Alerts: Active'}</span>
              </button>

              {/* Map View Mode Switcher */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-mono">
                <button
                  onClick={() => setMapViewMode('leaflet')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                    mapViewMode === 'leaflet'
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Map className="w-3.5 h-3.5" />
                  <span>Leaflet Heatmap</span>
                </button>
                <button
                  onClick={() => setMapViewMode('svg')}
                  className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                    mapViewMode === 'svg'
                      ? 'bg-[#2563EB] text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>SVG Topo Grid</span>
                </button>
              </div>
            </div>
          </div>

          {/* Auto-Zoom Notice Banner Toast with Window Icon & Cancel Controls */}
          {autoZoomNotice && !mapAlertsMuted && (
            <div className="bg-slate-900 text-white border border-red-500/70 p-3 rounded-xl shadow-xl text-xs font-mono flex flex-col sm:flex-row sm:items-center justify-between gap-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center space-x-2.5">
                <div className="w-6 h-6 rounded-md bg-red-950 border border-red-800/60 flex items-center justify-center shrink-0">
                  <Crosshair className="w-3.5 h-3.5 text-red-400 animate-spin" />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-1.5">
                    <span className="text-[9px] uppercase tracking-wider font-extrabold text-red-400 bg-red-950/80 px-1.5 py-0.2 rounded border border-red-800/50">
                      MAP NOTIFICATION
                    </span>
                  </div>
                  <span className="text-slate-200 text-[11px] leading-tight block">{autoZoomNotice}</span>
                </div>
              </div>

              {/* Window Cancel / Dismiss Action Group */}
              <div className="flex items-center space-x-1.5 self-end sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={toggleMuteMapAlerts}
                  className="text-slate-300 hover:text-white text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 transition cursor-pointer"
                  title="Mute future automated map alert popups"
                >
                  Mute Alerts
                </button>
                <button
                  type="button"
                  onClick={() => setAutoZoomNotice(null)}
                  className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-red-900 text-slate-300 hover:text-white border border-slate-700 hover:border-red-500 transition cursor-pointer shadow"
                  title="Cancel & Close notification window (✕)"
                  aria-label="Cancel map notification window"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Map Component according to selected mode */}
          {mapViewMode === 'leaflet' ? (
            <LeafletRiskHeatmapOverlay
              zones={state.zones}
              selectedZone={selectedZone}
              onSelectZone={(z) => setSelectedZone(z)}
              cityName={state.cityName}
              prediction={state.prediction}
              routes={state.routes}
              showVulnerabilityHeatmap={showVulnerabilityHeatmap}
              onToggleVulnerabilityHeatmap={(val) => setShowVulnerabilityHeatmap(val)}
              showTrafficDensityHeatmap={showTrafficDensityHeatmap}
              onToggleTrafficDensityHeatmap={(val) => setShowTrafficDensityHeatmap(val)}
              autoZoomTrigger={autoZoomTrigger}
              onAutoZoomHighRisk={handleAutoZoomHighRiskZone}
            />
          ) : (
            <SVGHeatmapOverlay
              zones={state.zones}
              selectedZone={selectedZone}
              onSelectZone={(z) => setSelectedZone(z)}
              showVulnerabilityHeatmap={showVulnerabilityHeatmap}
              onToggleVulnerabilityHeatmap={(val) => setShowVulnerabilityHeatmap(val)}
            />
          )}

          {/* Interactive Topography Grid Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {state.zones.map((zone) => {
              const isSelected = selectedZone?.id === zone.id;
              const isFlooded = zone.currentWaterDepthMeters > 0.5;
              const isCritical = zone.riskLevel === 'critical';

              let cardBg = 'bg-slate-50 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800';
              if (isCritical) cardBg = 'bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-500/60';
              else if (isFlooded) cardBg = 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-700';

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`p-4 rounded-xl border transition cursor-pointer relative overflow-hidden ${cardBg} ${
                    isSelected ? 'ring-2 ring-blue-500 border-blue-500' : 'hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-sm text-[#172033] dark:text-white flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-blue-500" />
                        <span>{zone.name}</span>
                      </div>
                      <div className="text-[11px] text-[#526176] dark:text-slate-200 mt-0.5">
                        Elevation: <span className="font-mono text-[#172033] dark:text-white font-semibold">{zone.elevationMeters}m</span> • Pop: {zone.populationDensity.toLocaleString()}
                      </div>
                    </div>
                    <RiskIndicatorBadge
                      severity={zone.riskLevel}
                      size="xs"
                      variant="solid"
                    />
                  </div>

                  {/* Water Inundation Bar Visualizer */}
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-[#526176] dark:text-slate-300">Current Depth:</span>
                      <span className={zone.currentWaterDepthMeters > 1.0 ? 'text-red-500 font-bold' : 'text-[#172033] dark:text-white'}>
                        {zone.currentWaterDepthMeters}m
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700">
                      <div
                        className={`h-full transition-all duration-500 ${
                          zone.currentWaterDepthMeters > 1.5 ? 'bg-red-600' : zone.currentWaterDepthMeters > 0.5 ? 'bg-red-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${Math.min(100, (zone.currentWaterDepthMeters / 4.0) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Infrastructure indicators */}
                  <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-1">
                    {zone.criticalInfrastructure.map((infra, idx) => (
                      <span key={idx} className="text-[9px] bg-white dark:bg-slate-800 text-slate-800 dark:text-white px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {infra}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Water Surge Simulation Slider */}
          <div className="bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-4 rounded-xl space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-[#172033] dark:text-white flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-blue-500" />
                <span>River Stage Inundation Slider (Simulate Flood Surge)</span>
              </span>
              <span className="font-mono text-blue-600 dark:text-blue-400 font-bold text-sm">
                {(state.zones[0]?.currentWaterDepthMeters || 0.65).toFixed(2)}m Depth
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="5.0"
              step="0.1"
              value={state.zones[0]?.currentWaterDepthMeters || 0.65}
              onChange={(e) => handleWaterLevelChange(Number(e.target.value))}
              className="w-full accent-blue-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#526176] dark:text-slate-300 font-mono">
              <span>0.0m (Baseline River Bed)</span>
              <span>2.5m (Bank Overflow)</span>
              <span>5.0m (Catastrophic Inundation)</span>
            </div>
          </div>
        </div>

        {/* Right Inspector Column: Zone Inspector & 24H Historical Flood Risk Chart */}
        <div className="space-y-4">
          {/* Selected Zone Inspector */}
          <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#1E3A5F] rounded-2xl p-5 shadow-sm space-y-4">
            {selectedZone ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <span className="text-[#66758A] dark:text-slate-300 text-[9px] font-mono font-extrabold uppercase tracking-wider block">
                      SYS.INSPECTOR // SECTOR TELEMETRY
                    </span>
                    <h3 className="font-bold text-[#172033] dark:text-white text-base tracking-tight">{selectedZone.name}</h3>
                  </div>
                  <RiskIndicatorBadge
                    severity={selectedZone.riskLevel}
                    size="xs"
                    variant="solid"
                  />
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800 font-mono">
                    <div>
                      <span className="text-[#66758A] dark:text-slate-300 text-[10px] font-bold">ELEVATION</span>
                      <div className="text-[#172033] dark:text-white font-bold text-sm">{selectedZone.elevationMeters}m</div>
                    </div>
                    <div>
                      <span className="text-[#66758A] dark:text-slate-300 text-[10px] font-bold">CURRENT DEPTH</span>
                      <div className="text-red-600 dark:text-red-400 font-bold text-sm">{selectedZone.currentWaterDepthMeters}m</div>
                    </div>
                    <div>
                      <span className="text-[#66758A] dark:text-slate-300 text-[10px] font-bold">PREDICTED 24H</span>
                      <div className="text-red-600 dark:text-red-400 font-bold text-sm">{selectedZone.predictedWaterDepth24h}m</div>
                    </div>
                    <div>
                      <span className="text-[#66758A] dark:text-slate-300 text-[10px] font-bold">POPULATION</span>
                      <div className="text-[#172033] dark:text-white font-bold text-sm">{selectedZone.populationDensity.toLocaleString()}</div>
                    </div>
                  </div>

                  <div>
                    <span className="text-[#172033] dark:text-white font-bold block mb-1.5">Critical Infrastructure Inundation Status:</span>
                    <div className="space-y-1.5">
                      {selectedZone.criticalInfrastructure.map((infra, i) => (
                        <div key={i} className="p-2 bg-slate-50 dark:bg-slate-900/60 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between text-[11px]">
                          <span className="text-[#172033] dark:text-white font-medium">{infra}</span>
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                            selectedZone.currentWaterDepthMeters > 0.8
                              ? 'bg-red-50 text-[#DC2626] border border-red-200 dark:bg-red-950/80 dark:text-red-300 dark:border-red-800'
                              : 'bg-emerald-50 text-[#059669] border border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-800'
                          }`}>
                            {selectedZone.currentWaterDepthMeters > 0.8 ? 'Submerged' : 'Operational'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
                    <div className="text-[11px] text-[#172033] dark:text-white bg-slate-50 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200 dark:border-slate-800 leading-relaxed font-sans">
                      <span className="text-red-600 dark:text-red-400 font-bold">DISASTER-X Assessment:</span> High probability of localized structural basements taking on water. Automated flood barrier gates deployed at power sub-stations.
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-xs text-[#66758A] dark:text-slate-300 font-mono">Select a zone on the map to inspect telemetry details.</div>
            )}
          </div>
        </div>
      </div>

      {/* Recharts Overlay Chart: Historical Rainfall vs 24-Hour Predicted Water Levels */}
      <RainfallWaterLevelChart
        state={state}
        selectedZone={selectedZone}
        onSelectZone={(z) => setSelectedZone(z)}
      />

      {/* Historical Comparison Overlay */}
      <HistoricalComparisonOverlay
        state={state}
        onApplyHistoricalToTwin={(updatedZones) =>
          onStateChange({
            ...state,
            zones: updatedZones
          })
        }
      />

      {/* Impact Simulator Modal */}
      <ImpactSimulator
        isOpen={isImpactSimulatorOpen}
        onClose={() => setIsImpactSimulatorOpen(false)}
        state={state}
      />
    </div>
  );
};
