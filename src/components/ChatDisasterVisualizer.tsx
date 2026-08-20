import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell
} from 'recharts';
import {
  DigitalTwinState,
  CityZone,
  FloodSeverity
} from '../types';
import {
  BarChart3,
  TrendingUp,
  Shield,
  Navigation,
  AlertTriangle,
  Waves,
  CloudRain,
  LifeBuoy,
  CheckCircle2,
  AlertCircle,
  Eye,
  Info,
  Maximize2,
  Sparkles,
  Layers,
  ArrowUpRight,
  Droplets,
  Activity
} from 'lucide-react';

export type VisualizerTab = 'depth_bars' | 'surge_forecast' | 'resources' | 'routes' | 'citizen_meter';

interface Props {
  digitalTwinState: DigitalTwinState;
  initialTab?: VisualizerTab;
  compact?: boolean;
  onSelectPrompt?: (prompt: string) => void;
}

export const ChatDisasterVisualizer: React.FC<Props> = ({
  digitalTwinState,
  initialTab = 'depth_bars',
  compact = false,
  onSelectPrompt
}) => {
  const [activeTab, setActiveTab] = useState<VisualizerTab>(initialTab);
  const [depthMode, setDepthMode] = useState<'current' | 'predicted' | 'both'>('both');
  const [isCitizenFriendly, setIsCitizenFriendly] = useState<boolean>(true);

  // Helper for severity color codes
  const getRiskColor = (severity: FloodSeverity | string, alpha: number = 1) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return `rgba(239, 68, 68, ${alpha})`; // red-500
      case 'severe':
        return `rgba(249, 115, 22, ${alpha})`; // orange-500
      case 'moderate':
        return `rgba(234, 179, 8, ${alpha})`; // yellow-500
      case 'low':
      case 'safe':
        return `rgba(34, 197, 94, ${alpha})`; // green-500
      default:
        return `rgba(59, 130, 246, ${alpha})`; // blue-500
    }
  };

  // Helper for human-friendly depth interpretation
  const getHumanDepthMeaning = (meters: number) => {
    if (meters < 0.3) return { label: 'Ankle High (Safe)', status: 'Safe', color: 'text-emerald-400', icon: '🟢' };
    if (meters < 0.8) return { label: 'Knee High (Caution)', status: 'Caution', color: 'text-yellow-400', icon: '🟡' };
    if (meters < 1.5) return { label: 'Waist High (Dangerous)', status: 'Dangerous', color: 'text-orange-400', icon: '🟠' };
    if (meters < 2.5) return { label: 'Chest High (Life-Threatening)', status: 'Critical', color: 'text-red-400', icon: '🔴' };
    return { label: 'Roof/Submerged Level (Extreme Hazard)', status: 'Catastrophic', color: 'text-purple-400', icon: '⛔' };
  };

  // 1. Zone Depth Bar Chart Dataset
  const zoneChartData = useMemo(() => {
    return digitalTwinState.zones.map((zone) => {
      const current = Number((zone.currentWaterDepthMeters || 0).toFixed(2));
      const predicted = Number((zone.predictedWaterDepth24h || zone.currentWaterDepthMeters * 1.35 || 0).toFixed(2));
      const meaning = getHumanDepthMeaning(Math.max(current, predicted));
      return {
        id: zone.id,
        name: zone.name.length > 12 ? `${zone.name.substring(0, 10)}...` : zone.name,
        fullName: zone.name,
        currentDepth: current,
        predictedDepth: predicted,
        risk: zone.riskLevel,
        status: zone.status,
        humanMeaning: meaning.label,
        humanColor: meaning.color
      };
    });
  }, [digitalTwinState.zones]);

  // 2. Surge Forecast Line/Area Chart Dataset
  const surgeForecastData = useMemo(() => {
    const hydro = digitalTwinState.prediction?.lstmHydrograph || [];
    if (hydro.length > 0) {
      return hydro.map((h, i) => ({
        hourLabel: `T+${h.hour}h`,
        hour: h.hour,
        waterLevel: Number((h.predictedWaterLevel || 0).toFixed(2)),
        rainfall: Number((h.rainfall || 0).toFixed(1)),
        dangerThreshold: 6.5,
        extremeThreshold: 8.0
      }));
    }
    // Fallback simulation points if lstmHydrograph is empty
    return Array.from({ length: 12 }, (_, i) => {
      const h = i * 2;
      const base = digitalTwinState.prediction?.maxPredictedWaterLevelM || 4.2;
      const wave = Math.sin((i / 11) * Math.PI) * 2.8;
      const waterLevel = Number((base * 0.45 + wave).toFixed(2));
      const rainfall = Number((Math.max(10, 45 + Math.sin(i) * 35)).toFixed(1));
      return {
        hourLabel: `T+${h}h`,
        hour: h,
        waterLevel,
        rainfall,
        dangerThreshold: 6.5,
        extremeThreshold: 8.0
      };
    });
  }, [digitalTwinState.prediction]);

  // 3. Resources Allocation Dataset
  const resourcesData = useMemo(() => {
    const res = digitalTwinState.resources;
    if (!res) return [];
    return [
      {
        name: 'Rescue Boats (IRB)',
        allocated: res.boatsAllocated || 18,
        required: res.boatsRequired || 24,
        unit: 'Boats',
        percentage: Math.min(100, Math.round(((res.boatsAllocated || 18) / (res.boatsRequired || 24)) * 100)),
        color: '#38bdf8'
      },
      {
        name: 'NDRF & Rescue Teams',
        allocated: res.rescueTeamsAllocated || 12,
        required: res.rescueTeamsRequired || 15,
        unit: 'Teams',
        percentage: Math.min(100, Math.round(((res.rescueTeamsAllocated || 12) / (res.rescueTeamsRequired || 15)) * 100)),
        color: '#f59e0b'
      },
      {
        name: 'Emergency Ambulances',
        allocated: res.ambulancesAllocated || 14,
        required: res.ambulancesRequired || 16,
        unit: 'Units',
        percentage: Math.min(100, Math.round(((res.ambulancesAllocated || 14) / (res.ambulancesRequired || 16)) * 100)),
        color: '#ef4444'
      },
      {
        name: 'Shelter Capacity (Beds)',
        allocated: res.sheltersCapacityAllocated || 3400,
        required: res.sheltersCapacityRequired || 4500,
        unit: 'Beds',
        percentage: Math.min(100, Math.round(((res.sheltersCapacityAllocated || 3400) / (res.sheltersCapacityRequired || 4500)) * 100)),
        color: '#10b981'
      }
    ];
  }, [digitalTwinState.resources]);

  // 4. Routes Safety Dataset
  const routesData = useMemo(() => {
    return (digitalTwinState.routes || []).map((route) => {
      const isSafe = route.status === 'safe';
      const isCaution = route.status === 'caution';
      const safetyScore = isSafe ? 92 : isCaution ? 64 : 18;
      return {
        name: route.routeName,
        distance: route.distanceKm,
        time: route.estimatedTimeMins,
        status: route.status,
        safetyScore,
        destination: route.destinationShelter
      };
    });
  }, [digitalTwinState.routes]);

  // Overall Risk Score
  const overallRiskScore = useMemo(() => {
    const risk = digitalTwinState.prediction?.overallRisk;
    if (risk === 'critical') return 88;
    if (risk === 'severe') return 74;
    if (risk === 'moderate') return 48;
    return 22;
  }, [digitalTwinState.prediction]);

  return (
    <div className={`w-full bg-[#131417] border border-[#2b2d33] rounded-2xl overflow-hidden shadow-xl my-2 text-zinc-200 transition-all font-sans ${compact ? 'p-3' : 'p-4'}`}>
      
      {/* Visual Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#25272c]">
        
        {/* Title & Badge */}
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-cyan-950/80 text-cyan-400 border border-cyan-500/30">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-white tracking-wide">
                Live Disaster Visual Analytics
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                {digitalTwinState.cityName}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Interactive graphical representation for public awareness and response
            </p>
          </div>
        </div>

        {/* Citizen Mode Toggle Button */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsCitizenFriendly(!isCitizenFriendly)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition cursor-pointer flex items-center space-x-1.5 border ${
              isCitizenFriendly
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 shadow-sm shadow-emerald-950'
                : 'bg-zinc-800 text-zinc-300 border-zinc-700 hover:bg-zinc-700'
            }`}
            title="Toggle simple human height guide (Ankle/Knee/Waist)"
          >
            <Sparkles className="w-3 h-3 text-emerald-400" />
            <span>{isCitizenFriendly ? 'Simplified Citizen Guide: ON' : 'Technical Meters Mode'}</span>
          </button>
        </div>

      </div>

      {/* Tabs Navigation Toolbar */}
      <div className="flex items-center space-x-1.5 py-2.5 overflow-x-auto scrollbar-none border-b border-[#1f2125]">
        
        <button
          onClick={() => setActiveTab('depth_bars')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'depth_bars'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950 border border-blue-400/40'
              : 'bg-[#1a1b1f] hover:bg-[#22242a] text-zinc-400 hover:text-zinc-200 border border-[#2d2f36]'
          }`}
        >
          <Waves className="w-3.5 h-3.5" />
          <span>🌊 Zone Flood Depths (Bar Chart)</span>
        </button>

        <button
          onClick={() => setActiveTab('surge_forecast')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'surge_forecast'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950 border border-blue-400/40'
              : 'bg-[#1a1b1f] hover:bg-[#22242a] text-zinc-400 hover:text-zinc-200 border border-[#2d2f36]'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>📈 24h River Surge & Rain (Graph)</span>
        </button>

        <button
          onClick={() => setActiveTab('resources')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'resources'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950 border border-blue-400/40'
              : 'bg-[#1a1b1f] hover:bg-[#22242a] text-zinc-400 hover:text-zinc-200 border border-[#2d2f36]'
          }`}
        >
          <LifeBuoy className="w-3.5 h-3.5" />
          <span>🛡️ Shelters & Rescue Teams</span>
        </button>

        <button
          onClick={() => setActiveTab('routes')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'routes'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-950 border border-blue-400/40'
              : 'bg-[#1a1b1f] hover:bg-[#22242a] text-zinc-400 hover:text-zinc-200 border border-[#2d2f36]'
          }`}
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>🚗 Evacuation Routes Safety</span>
        </button>

        <button
          onClick={() => setActiveTab('citizen_meter')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex items-center space-x-1.5 ${
            activeTab === 'citizen_meter'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-950 border border-amber-400/40'
              : 'bg-[#1a1b1f] hover:bg-[#22242a] text-zinc-400 hover:text-zinc-200 border border-[#2d2f36]'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
          <span>🚨 Citizen Safety Action Meter</span>
        </button>

      </div>

      {/* Main Visual Display Body */}
      <div className="pt-3.5 space-y-3">
        
        {/* TAB 1: ZONE INUNDATION DEPTH BAR CHART */}
        {activeTab === 'depth_bars' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            
            {/* Sub-toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center space-x-1.5">
                <span className="text-zinc-400">View Data:</span>
                <button
                  onClick={() => setDepthMode('current')}
                  className={`px-2 py-0.5 rounded-lg font-mono text-[11px] transition ${
                    depthMode === 'current'
                      ? 'bg-cyan-600 text-white font-bold'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  Current Gauge
                </button>
                <button
                  onClick={() => setDepthMode('predicted')}
                  className={`px-2 py-0.5 rounded-lg font-mono text-[11px] transition ${
                    depthMode === 'predicted'
                      ? 'bg-indigo-600 text-white font-bold'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  24h Peak Forecast
                </button>
                <button
                  onClick={() => setDepthMode('both')}
                  className={`px-2 py-0.5 rounded-lg font-mono text-[11px] transition ${
                    depthMode === 'both'
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  Compare Both
                </button>
              </div>

              {/* Citizen Scale Legend */}
              <div className="flex items-center space-x-2 text-[10px] font-mono text-zinc-400">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span> &lt;0.5m Safe</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-500 inline-block"></span> 0.5-1.5m Caution</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span> &gt;1.5m Danger</span>
              </div>
            </div>

            {/* Recharts Bar Graph */}
            <div className="h-56 w-full bg-[#18191d] rounded-xl p-2 border border-[#26282e]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zoneChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2c33" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#9ca3af"
                    fontSize={10}
                    tickLine={false}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                  />
                  <YAxis
                    stroke="#9ca3af"
                    fontSize={10}
                    tickLine={false}
                    unit="m"
                    domain={[0, 'dataMax + 0.8']}
                  />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const meaning = getHumanDepthMeaning(data.predictedDepth || data.currentDepth);
                        return (
                          <div className="bg-[#1c1e24] border border-[#373942] p-2.5 rounded-xl shadow-2xl text-xs space-y-1.5">
                            <div className="font-bold text-white border-b border-[#2d2f36] pb-1 flex items-center justify-between gap-3">
                              <span>{data.fullName}</span>
                              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                                {data.risk}
                              </span>
                            </div>
                            <div className="space-y-1 font-mono text-[11px]">
                              <div className="text-cyan-300 flex justify-between gap-3">
                                <span>Current Water:</span>
                                <strong>{data.currentDepth} meters</strong>
                              </div>
                              <div className="text-indigo-300 flex justify-between gap-3">
                                <span>24h Peak Predicted:</span>
                                <strong>{data.predictedDepth} meters</strong>
                              </div>
                              <div className="pt-1 border-t border-zinc-800 text-[11px] font-sans font-semibold text-amber-300">
                                Citizen Scale: {meaning.label}
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={1.5} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Danger Threshold (1.5m)', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }} />
                  
                  {(depthMode === 'current' || depthMode === 'both') && (
                    <Bar
                      dataKey="currentDepth"
                      name="Current Depth (m)"
                      fill="#38bdf8"
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                  {(depthMode === 'predicted' || depthMode === 'both') && (
                    <Bar
                      dataKey="predictedDepth"
                      name="24h Peak Depth (m)"
                      fill="#818cf8"
                      radius={[4, 4, 0, 0]}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Easy-to-understand Citizen Zone Cards Grid */}
            {isCitizenFriendly && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                {zoneChartData.map((zone) => {
                  const meaning = getHumanDepthMeaning(zone.predictedDepth || zone.currentDepth);
                  const isHighRisk = zone.predictedDepth >= 1.5;
                  return (
                    <div
                      key={zone.id}
                      className={`p-2.5 rounded-xl border transition flex flex-col justify-between ${
                        isHighRisk
                          ? 'bg-red-950/30 border-red-800/60 text-red-200'
                          : 'bg-[#18191d] border-[#292b33] text-zinc-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-xs truncate max-w-[130px]">
                          {zone.fullName}
                        </span>
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/40 border border-white/10 font-bold">
                          {zone.predictedDepth}m
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center space-x-1.5 text-[11px]">
                        <span>{meaning.icon}</span>
                        <span className={`font-semibold ${meaning.color}`}>
                          {meaning.label}
                        </span>
                      </div>
                      {isHighRisk && (
                        <div className="mt-1 text-[10px] text-red-300 font-mono flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 text-red-400" />
                          <span>Evacuate to high-ground camp</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: SURGE & RAIN FORECAST LINE/AREA GRAPH */}
        {activeTab === 'surge_forecast' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            
            <div className="flex flex-wrap items-center justify-between text-xs text-zinc-400">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block"></span>
                <span className="text-white font-medium">Predicted River Stage (Meters)</span>
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500/40 inline-block ml-2"></span>
                <span className="text-blue-300">Rainfall (mm/h)</span>
              </div>
              <span className="text-amber-400 font-mono text-[11px]">
                Peak Inundation Window: Next 3 - 6 Hours
              </span>
            </div>

            {/* Recharts Hydrograph */}
            <div className="h-56 w-full bg-[#18191d] rounded-xl p-2 border border-[#26282e]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={surgeForecastData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="surgeWaterGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="surgeRainGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2c33" vertical={false} />
                  <XAxis dataKey="hourLabel" stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} unit="m" />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="bg-[#1c1e24] border border-[#373942] p-2.5 rounded-xl shadow-2xl text-xs space-y-1">
                            <div className="font-bold text-white border-b border-zinc-800 pb-1">
                              Timeline: {d.hourLabel} from now
                            </div>
                            <div className="text-cyan-300 font-mono flex justify-between gap-4">
                              <span>River Height:</span>
                              <strong>{d.waterLevel} meters</strong>
                            </div>
                            <div className="text-blue-300 font-mono flex justify-between gap-4">
                              <span>Rainfall Rate:</span>
                              <strong>{d.rainfall} mm/hr</strong>
                            </div>
                            {d.waterLevel >= 6.5 && (
                              <div className="text-red-400 font-bold text-[10px] pt-1">
                                🚨 EXCEEDS DANGER MARK (6.5m)
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={6.5} stroke="#ef4444" strokeDasharray="3 3" label={{ value: 'Danger Mark (6.5m)', fill: '#ef4444', fontSize: 10 }} />
                  <Area
                    type="monotone"
                    dataKey="waterLevel"
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#surgeWaterGrad)"
                    name="Water Level (m)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Citizen Takeaway Summary */}
            <div className="p-3 bg-blue-950/40 border border-blue-800/60 rounded-xl flex items-start space-x-3 text-xs">
              <CloudRain className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-semibold">
                  Key Citizen Takeaway:
                </strong>
                <p className="text-blue-200 mt-0.5 leading-relaxed">
                  Water levels will surge toward <span className="font-bold text-white">{(digitalTwinState.prediction?.maxPredictedWaterLevelM || 8.45).toFixed(2)} meters</span> over the next 4-6 hours. Low-lying ground floor residents must relocate to upper floors or designated relief camps prior to peak surge.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: RESCUE RESOURCES & SHELTERS CAPACITY */}
        {activeTab === 'resources' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {resourcesData.map((item, idx) => (
                <div key={idx} className="bg-[#18191d] border border-[#27292f] p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {item.name}
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-300">
                      {item.allocated} / {item.required} {item.unit}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-3 bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-700">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${item.percentage}%`,
                        backgroundColor: item.color
                      }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-zinc-400 font-mono">
                    <span>{item.percentage}% Deployed / Active</span>
                    <span className={item.percentage >= 80 ? 'text-emerald-400 font-semibold' : 'text-amber-400 font-semibold'}>
                      {item.percentage >= 80 ? '✓ Adequate Support' : '⚡ Additional Units En Route'}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Action Assistance */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center space-x-2">
                <LifeBuoy className="w-4 h-4 text-cyan-400" />
                <span className="text-slate-300">Need emergency rescue boat deployment in your sector?</span>
              </div>
              {onSelectPrompt && (
                <button
                  onClick={() => onSelectPrompt('Where is the nearest rescue boat stationed, and how many are currently deployed?')}
                  className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-medium text-xs transition cursor-pointer"
                >
                  Locate Rescue Boat
                </button>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: EVACUATION ROUTES SAFETY */}
        {activeTab === 'routes' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            
            <div className="space-y-2">
              {routesData.map((route, rIdx) => {
                const isSafe = route.status === 'safe';
                const isCaution = route.status === 'caution';
                return (
                  <div
                    key={rIdx}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition ${
                      isSafe
                        ? 'bg-emerald-950/20 border-emerald-800/60'
                        : isCaution
                        ? 'bg-yellow-950/20 border-yellow-800/60'
                        : 'bg-red-950/20 border-red-800/60'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-white text-xs">
                          {route.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                            isSafe
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : isCaution
                              ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40'
                              : 'bg-red-500/20 text-red-300 border-red-500/40'
                          }`}
                        >
                          {isSafe ? '🟢 Recommended Clear' : isCaution ? '🟡 Caution - Slow Transit' : '🔴 Blocked / Submerged'}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-400">
                        To: <span className="text-zinc-200 font-medium">{route.destination}</span> ({route.distance} km)
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 text-xs font-mono">
                      <div className="text-right">
                        <div className="text-white font-bold">{route.time} Mins</div>
                        <div className="text-[10px] text-zinc-400">Estimated Transit</div>
                      </div>

                      <div className="w-16 bg-zinc-800 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${isSafe ? 'bg-emerald-500' : isCaution ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${route.safetyScore}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {onSelectPrompt && (
              <button
                onClick={() => onSelectPrompt('What is the safest evacuation route out of my area right now?')}
                className="w-full py-2 bg-[#1e2024] hover:bg-[#27292f] text-blue-300 border border-[#30333a] rounded-xl text-xs font-medium transition cursor-pointer flex items-center justify-center space-x-1.5"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Ask AI for step-by-step turn guidance on safest route</span>
              </button>
            )}

          </div>
        )}

        {/* TAB 5: CITIZEN SAFETY ACTION METER */}
        {activeTab === 'citizen_meter' && (
          <div className="space-y-3 animate-in fade-in duration-200">
            
            <div className="bg-[#18191d] border border-[#2b2d34] p-4 rounded-xl space-y-3">
              
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                
                {/* Visual Dial / Progress Gauge */}
                <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#27272a"
                      strokeWidth="10"
                      fill="transparent"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke={overallRiskScore > 70 ? '#ef4444' : overallRiskScore > 40 ? '#f59e0b' : '#10b981'}
                      strokeWidth="10"
                      strokeDasharray={251.2}
                      strokeDashoffset={251.2 - (251.2 * overallRiskScore) / 100}
                      strokeLinecap="round"
                      fill="transparent"
                      className="transition-all duration-1000 ease-out"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-2xl font-black text-white font-mono leading-none">
                      {overallRiskScore}%
                    </span>
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">
                      Hazard Level
                    </span>
                  </div>
                </div>

                {/* Plain-Language Citizen Directives */}
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-red-950 text-red-300 border border-red-700">
                      Level: {digitalTwinState.prediction?.overallRisk?.toUpperCase() || 'CRITICAL'}
                    </span>
                    <span className="text-xs text-zinc-400">
                      Confidence: {digitalTwinState.prediction?.aiConfidenceScore || 94}%
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white">
                    Immediate Public Action Required:
                  </h4>

                  <ul className="space-y-1.5 text-xs text-zinc-300">
                    <li className="flex items-start space-x-2">
                      <span className="text-red-400 font-bold">1.</span>
                      <span><strong>Evacuate Ground Floors:</strong> Move vulnerable family members & pets to designated high-ground camps.</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-amber-400 font-bold">2.</span>
                      <span><strong>Turn off main power:</strong> Disconnect main electrical breakers before flood waters breach entryways.</span>
                    </li>
                    <li className="flex items-start space-x-2">
                      <span className="text-blue-400 font-bold">3.</span>
                      <span><strong>Emergency Helpline:</strong> Call <strong className="text-white font-mono">112</strong> or <strong className="text-white font-mono">1077</strong> for immediate water rescue boats.</span>
                    </li>
                  </ul>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
};
