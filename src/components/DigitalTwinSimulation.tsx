import React, { useState, useMemo } from 'react';
import { DigitalTwinState, CityZone } from '../types';
import { Waves, Sliders, Layers, AlertTriangle, ShieldCheck, Building2, Eye, Play, Pause, RotateCcw, CloudRain, Wind, Radio, Zap, RefreshCw, Calculator, Map, Flame, Crosshair, Target, ZoomIn, ShieldAlert, Navigation, Car, Send, Bell } from 'lucide-react';
import { fetchLiveWeatherTelemetry, updateDigitalTwinWithWeatherTelemetry } from '../services/weatherService';
import { SVGHeatmapOverlay } from './SVGHeatmapOverlay';
import { LeafletRiskHeatmapOverlay } from './LeafletRiskHeatmapOverlay';
import { HistoricalComparisonOverlay } from './HistoricalComparisonOverlay';
import { ImpactSimulator } from './ImpactSimulator';
import { RainfallWaterLevelChart } from './RainfallWaterLevelChart';
import { TimeScrubberSlider } from './TimeScrubberSlider';
import { ActiveLocationDashboardCard } from './ActiveLocationDashboardCard';
import { LiveCriticalRiskTracker } from './LiveCriticalRiskTracker';
import { getDefaultDisasterPhone } from '../utils/disasterSmsSender';

interface Props {
  state: DigitalTwinState;
  onStateChange: (newState: DigitalTwinState) => void;
  onOpenAnalysis?: () => void;
  onOpenNotifications?: () => void;
}

export const DigitalTwinSimulation: React.FC<Props> = ({ state, onStateChange, onOpenAnalysis, onOpenNotifications }) => {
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

    const depth = highestRiskZone.predictedWaterDepth24h || highestRiskZone.currentWaterDepthMeters;
    setAutoZoomNotice(`🎯 Auto-Zoomed Map View to High-Risk Evacuation Zone: ${highestRiskZone.name} (${depth.toFixed(2)}m predicted depth, ${highestRiskZone.populationDensity.toLocaleString()} citizens at risk)`);
    setTimeout(() => setAutoZoomNotice(null), 6000);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner */}
      <div className="bg-[#092634] border border-[#144d67] p-6 rounded-2xl shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-[#004E72] text-[#F9F9F9] border border-[#144d67] text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Waves className="w-3.5 h-3.5 text-[#38b4f0]" />
            <span>DISASTER-X SIMULATION ENGINE</span>
          </div>
          <h2 className="text-2xl font-extrabold text-[#F9F9F9]">3D Urban Topographic DISASTER-X</h2>
        </div>

        {/* Hazard Overlay Toggle Controls */}
        <div className="bg-[#061a24] p-2 rounded-xl border border-[#144d67] flex flex-col sm:flex-row items-start sm:items-center gap-2 text-xs font-mono">
          <span className="text-slate-400 text-[11px] font-bold px-1">HAZARD LAYER:</span>
          <div className="flex items-center bg-[#092634] p-1 rounded-lg border border-[#144d67]">
            <button
              onClick={() => setActiveHazardLayer('flood')}
              className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer text-[11px] flex items-center space-x-1.5 ${
                activeHazardLayer === 'flood' ? 'bg-[#004E72] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Waves className="w-3.5 h-3.5 text-[#38b4f0]" />
              <span>🌊 Flood Layer</span>
            </button>
            <button
              onClick={() => setActiveHazardLayer('quake')}
              className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer text-[11px] flex items-center space-x-1.5 ${
                activeHazardLayer === 'quake' ? 'bg-[#FF6E42] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>⚡ Quake Faults</span>
            </button>
            <button
              onClick={() => setActiveHazardLayer('cyclone')}
              className={`px-3 py-1.5 rounded-md font-bold transition cursor-pointer text-[11px] flex items-center space-x-1.5 ${
                activeHazardLayer === 'cyclone' ? 'bg-[#FF6E42] text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              <span>🌀 Cyclone Surge</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Core Sub-Features Quick Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-[#092634] p-3 rounded-xl border border-[#144d67] space-y-1">
          <span className="text-[#38b4f0] font-bold block text-[10px] uppercase">1. Hazard Overlay Toggle</span>
          <span className="text-[#F9F9F9] font-extrabold text-xs block capitalize">{activeHazardLayer} Inundation Grid Active</span>
          <span className="text-[10px] text-slate-400">Switch between flood, quake, and cyclone layers</span>
        </div>
        <div className="bg-[#092634] p-3 rounded-xl border border-[#144d67] space-y-1">
          <span className="text-[#38b4f0] font-bold block text-[10px] uppercase">2. Impact Timeline Slider</span>
          <span className="text-[#F9F9F9] font-extrabold text-xs block">T-24h Past → NOW → T+24h Future</span>
          <span className="text-[10px] text-slate-400">Scrub continuous water level & spread progression</span>
        </div>
        <div className="bg-[#092634] p-3 rounded-xl border border-[#144d67] space-y-1">
          <span className="text-[#FF6E42] font-bold block text-[10px] uppercase">3. Zone Risk Badges</span>
          <span className="text-[#F9F9F9] font-extrabold text-xs block">Low / Medium / High / Critical Tags</span>
          <span className="text-[10px] text-slate-400">Tap map cluster badge to inspect zone details</span>
        </div>
        <div className="bg-[#092634] p-3 rounded-xl border border-[#144d67] space-y-1">
          <span className="text-[#FF6E42] font-bold block text-[10px] uppercase">4. What-If Scenario Simulator</span>
          <button
            onClick={() => setIsImpactSimulatorOpen(true)}
            className="text-[#FF6E42] font-extrabold text-xs hover:underline cursor-pointer block text-left"
          >
            War-Game Dam Breach / Cloudburst ➔
          </button>
          <span className="text-[10px] text-slate-400">Trigger hypothetical events & calculate damage</span>
        </div>
      </div>

      {/* Weather Telemetry Quick-Sync Bar */}
      <div className="bg-[#092634] border border-[#144d67] p-4 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-[#061a24] border border-[#144d67] rounded-xl">
            <Radio className="w-4 h-4 text-[#38b4f0] animate-pulse" />
          </div>
          <div>
            <div className="text-[#F9F9F9] font-extrabold flex items-center space-x-2">
              <span>LIVE EXTERNAL WEATHER TELEMETRY FEED</span>
              <span className="text-[10px] bg-[#004E72] text-[#F9F9F9] border border-[#144d67] px-2 py-0.5 rounded">OPEN-METEO API</span>
            </div>
            <div className="text-[11px] text-slate-400">
              Rain Intensity Factor: <span className="text-[#38b4f0] font-bold">{state.rainIntensityFactor}x</span> • River Discharge Rate: <span className="text-[#FF6E42] font-bold">{state.riverDischargeRate} m³/s</span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          {weatherNotice && (
            <span className="text-[11px] text-[#38b4f0] font-bold animate-in fade-in">{weatherNotice}</span>
          )}
          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              className="px-3.5 py-1.5 rounded-xl font-bold bg-[#FF6E42] hover:bg-[#e65328] border border-[#ff8a65] text-white flex items-center space-x-1.5 cursor-pointer transition shadow-md"
              title="Trigger 1-Click D-Alert Email using Prebuilt Structure"
            >
              <Send className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>🚨 1-Click D-Alert Email</span>
            </button>
          )}
          <button
            onClick={handleFetchLiveWeather}
            disabled={isFetchingWeather}
            className="px-3.5 py-1.5 rounded-xl font-bold bg-[#004E72] hover:bg-[#006797] border border-[#144d67] text-[#F9F9F9] flex items-center space-x-2 cursor-pointer transition disabled:opacity-50 shadow"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isFetchingWeather ? 'animate-spin text-[#38b4f0]' : ''}`} />
            <span>{isFetchingWeather ? 'Connecting to Open-Meteo...' : 'Sync Live Weather Data'}</span>
          </button>
        </div>
      </div>

      {/* Automated Flash Flood Risk & Critical % Live Tracker (20-Second Model Engine) */}
      <LiveCriticalRiskTracker state={state} onStateChange={onStateChange} />

      {/* Active Indian Disaster Location & Relocation Card */}
      <ActiveLocationDashboardCard state={state} onDigitalTwinStateChange={onStateChange} />

      {/* 48-Hour Flood Progression Time Scrubber Control */}
      <TimeScrubberSlider state={state} onStateChange={onStateChange} />

      {/* Main Simulation Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive City Map Canvas simulation */}
        <div className="lg:col-span-2 bg-[#092634] border border-[#144d67] rounded-2xl p-6 shadow-2xl space-y-4 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#144d67] pb-3">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-[#FF6E42] rounded-full animate-ping"></span>
              <span className="text-xs font-mono font-bold text-[#F9F9F9] uppercase">
                Interactive Elevation Inundation Map • {state.cityName}
              </span>
            </div>

            {/* Map View Mode Switcher */}
            <div className="flex items-center bg-[#061a24] p-1 rounded-xl border border-[#144d67] text-xs font-mono">
              <button
                onClick={() => setMapViewMode('leaflet')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                  mapViewMode === 'leaflet'
                    ? 'bg-[#004E72] text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Map className="w-3.5 h-3.5 text-[#38b4f0]" />
                <span>Leaflet Risk Heatmap</span>
              </button>
              <button
                onClick={() => setMapViewMode('svg')}
                className={`px-3 py-1.5 rounded-lg font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                  mapViewMode === 'svg'
                    ? 'bg-[#004E72] text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-[#FF6E42]" />
                <span>SVG Topo Grid</span>
              </button>
            </div>
          </div>

          {/* Auto-Zoom Notice Banner Toast */}
          {autoZoomNotice && (
            <div className="bg-[#061a24] border border-[#FF6E42] p-3 rounded-xl shadow-2xl text-xs font-mono text-[#F9F9F9] flex items-center justify-between space-x-2 animate-in fade-in slide-in-from-top-2">
              <div className="flex items-center space-x-2">
                <Crosshair className="w-4 h-4 text-[#FF6E42] animate-spin" />
                <span>{autoZoomNotice}</span>
              </div>
              <button
                onClick={() => setAutoZoomNotice(null)}
                className="text-slate-300 hover:text-white text-xs px-2 py-0.5 rounded bg-[#092634] border border-[#144d67]"
              >
                Dismiss
              </button>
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

              let cardBg = 'bg-[#061a24] border-[#144d67]';
              if (isCritical) cardBg = 'bg-[#0d212b] border-[#FF6E42]';
              else if (isFlooded) cardBg = 'bg-[#0a2736] border-[#004E72]';

              return (
                <div
                  key={zone.id}
                  onClick={() => setSelectedZone(zone)}
                  className={`p-4 rounded-xl border transition cursor-pointer relative overflow-hidden ${cardBg} ${
                    isSelected ? 'ring-2 ring-[#004E72]' : 'hover:border-[#004E72]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-sm text-[#F9F9F9] flex items-center space-x-2">
                        <Building2 className="w-4 h-4 text-[#38b4f0]" />
                        <span>{zone.name}</span>
                      </div>
                      <div className="text-[11px] text-slate-300 mt-0.5">
                        Elevation: <span className="font-mono text-[#F9F9F9] font-semibold">{zone.elevationMeters}m</span> • Pop: {zone.populationDensity.toLocaleString()}
                      </div>
                    </div>
                    <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                      isCritical ? 'bg-[#FF6E42] text-white border-[#ff8a65]' : 'bg-[#004E72] text-[#F9F9F9] border-[#144d67]'
                    }`}>
                      {zone.riskLevel}
                    </span>
                  </div>

                  {/* Water Inundation Bar Visualizer */}
                  <div className="mt-3 space-y-1">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Current Depth:</span>
                      <span className={zone.currentWaterDepthMeters > 1.0 ? 'text-[#FF6E42] font-bold' : 'text-[#38b4f0]'}>
                        {zone.currentWaterDepthMeters}m
                      </span>
                    </div>
                    <div className="w-full bg-[#092634] h-2 rounded-full overflow-hidden border border-[#144d67]">
                      <div
                        className={`h-full transition-all duration-500 ${
                          zone.currentWaterDepthMeters > 1.5 ? 'bg-[#FF6E42]' : zone.currentWaterDepthMeters > 0.5 ? 'bg-[#38b4f0]' : 'bg-[#004E72]'
                        }`}
                        style={{ width: `${Math.min(100, (zone.currentWaterDepthMeters / 4.0) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Infrastructure indicators */}
                  <div className="mt-3 pt-2 border-t border-[#144d67]/80 flex flex-wrap gap-1">
                    {zone.criticalInfrastructure.map((infra, idx) => (
                      <span key={idx} className="text-[9px] bg-[#092634] text-slate-300 px-1.5 py-0.5 rounded border border-[#144d67]">
                        {infra}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Water Surge Simulation Slider */}
          <div className="bg-[#061a24] border border-[#144d67] p-4 rounded-xl space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-[#F9F9F9] flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-[#38b4f0]" />
                <span>River Stage Inundation Slider (Simulate Flood Surge)</span>
              </span>
              <span className="font-mono text-[#FF6E42] font-bold text-sm">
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
              className="w-full accent-[#004E72] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>0.0m (Baseline River Bed)</span>
              <span>2.5m (Bank Overflow)</span>
              <span>5.0m (Catastrophic Inundation)</span>
            </div>
          </div>
        </div>

        {/* Right Inspector Column: Zone Inspector & 24H Historical Flood Risk Chart */}
        <div className="space-y-4">
          {/* Selected Zone Inspector */}
          <div className="bg-[#092634] border border-[#144d67] rounded-2xl p-5 shadow-xl space-y-4">
            {selectedZone ? (
              <>
                <div className="flex items-center justify-between border-b border-[#144d67] pb-3">
                  <h3 className="font-bold text-[#F9F9F9] text-base">Zone Inspector</h3>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-slate-400">Zone Name:</span>
                    <div className="text-sm font-bold text-[#F9F9F9]">{selectedZone.name}</div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 bg-[#061a24] p-3 rounded-xl border border-[#144d67] font-mono">
                    <div>
                      <span className="text-slate-400 text-[10px]">ELEVATION</span>
                      <div className="text-[#38b4f0] font-bold text-sm">{selectedZone.elevationMeters}m</div>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">CURRENT DEPTH</span>
                      <div className="text-[#FF6E42] font-bold text-sm">{selectedZone.currentWaterDepthMeters}m</div>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">PREDICTED 24H</span>
                      <div className="text-[#FF6E42] font-bold text-sm">{selectedZone.predictedWaterDepth24h}m</div>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px]">POPULATION</span>
                      <div className="text-[#F9F9F9] font-bold text-sm">{selectedZone.populationDensity.toLocaleString()}</div>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-400 font-medium block mb-1">Critical Infrastructure Inundation Status:</span>
                    <div className="space-y-1.5">
                      {selectedZone.criticalInfrastructure.map((infra, i) => (
                        <div key={i} className="p-2 bg-[#061a24] rounded-lg border border-[#144d67] flex items-center justify-between text-[11px]">
                          <span className="text-[#F9F9F9]">{infra}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono ${
                            selectedZone.currentWaterDepthMeters > 0.8
                              ? 'bg-[#FF6E42] text-white border border-[#ff8a65]'
                              : 'bg-[#004E72] text-[#F9F9F9] border border-[#144d67]'
                          }`}>
                            {selectedZone.currentWaterDepthMeters > 0.8 ? 'Submerged' : 'Operational'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#144d67]">
                    <div className="text-[11px] text-slate-300 bg-[#061a24] p-3 rounded-xl border border-[#144d67] leading-relaxed">
                      <span className="text-[#38b4f0] font-bold">DISASTER-X Assessment:</span> High probability of localized structural basements taking on water. Automated flood barrier gates deployed at power sub-stations.
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-xs text-slate-400">Select a zone on the map to inspect telemetry details.</div>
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
