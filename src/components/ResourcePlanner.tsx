import React, { useState, useEffect, useRef } from 'react';
import { ResourceAllocation, AITacticalPlan, DigitalTwinState } from '../types';
import { Truck, Anchor, Ambulance, Shield, Home, Droplets, Box, ArrowUpRight, CheckCircle2, Sparkles, Navigation, Plane, ExternalLink, RefreshCw, AlertCircle, MapPin, Radio, Zap, ShieldAlert, Sliders, ToggleLeft, ToggleRight, Clock, Flame } from 'lucide-react';

interface Props {
  resources: ResourceAllocation;
  onRecalculateResources: () => void;
  digitalTwinState?: DigitalTwinState;
  onUpdateResources?: (updatedResources: ResourceAllocation) => void;
}

export interface AutoDispatchLogEntry {
  id: string;
  timestamp: string;
  riskPercent: number;
  triggerReason: string;
  boatsDispatched: number;
  pumpsDispatched: number;
  status: 'dispatched' | 'rebalanced';
}

export interface EmergencyAsset {
  id: string;
  name: string;
  type: 'boat' | 'pump';
  sector: string;
  status: 'operational' | 'maintenance' | 'failed';
  healthScore: number;
  telemetry: string;
  lastCheck: string;
}

export const ResourcePlanner: React.FC<Props> = ({
  resources,
  onRecalculateResources,
  digitalTwinState,
  onUpdateResources
}) => {
  const [tacticalPlan, setTacticalPlan] = useState<AITacticalPlan | null>(null);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(false);

  // Individual Emergency Assets State (Boats & Pumps)
  const [assets, setAssets] = useState<EmergencyAsset[]>([
    { id: 'boat-1', name: 'Rescue Craft Alpha-1', type: 'boat', sector: 'Zone-1 Riverbank', status: 'operational', healthScore: 96, telemetry: 'Outboard Motor 40HP • Temp 68°C', lastCheck: '2m ago' },
    { id: 'boat-2', name: 'Rescue Craft Beta-2', type: 'boat', sector: 'Zone-2 Downtown', status: 'operational', healthScore: 91, telemetry: 'Outboard Motor 50HP • Temp 72°C', lastCheck: '5m ago' },
    { id: 'boat-3', name: 'Rescue Craft Gamma-3', type: 'boat', sector: 'Zone-4 Estuary Basin', status: 'maintenance', healthScore: 58, telemetry: 'Propeller Cavitation Warning • Temp 88°C', lastCheck: '1m ago' },
    { id: 'boat-4', name: 'Rescue Craft Delta-4', type: 'boat', sector: 'Zone-3 Hospital Sector', status: 'operational', healthScore: 88, telemetry: 'Twin Inflatable Rig • Temp 70°C', lastCheck: '10m ago' },
    { id: 'pump-1', name: 'Submersible Pump P-101', type: 'pump', sector: 'Zone-4 South Basin', status: 'operational', healthScore: 94, telemetry: 'Flow: 1200 L/min • Intake Clear', lastCheck: '3m ago' },
    { id: 'pump-2', name: 'Heavy Diesel Pump P-102', type: 'pump', sector: 'Zone-2 Power Substation', status: 'failed', healthScore: 22, telemetry: 'Debris Impeller Clog • Engine Stalled', lastCheck: 'Just now' },
    { id: 'pump-3', name: 'Auxiliary Trailer Pump P-103', type: 'pump', sector: 'Zone-1 North Catchment', status: 'operational', healthScore: 89, telemetry: 'Flow: 950 L/min • Fuel 82%', lastCheck: '8m ago' },
    { id: 'pump-4', name: 'High-Volume Turbine P-104', type: 'pump', sector: 'Zone-5 Foothills Drain', status: 'operational', healthScore: 97, telemetry: 'Flow: 1500 L/min • Fuel 95%', lastCheck: '4m ago' },
  ]);

  const [assetFilter, setAssetFilter] = useState<'all' | 'boat' | 'pump'>('all');

  // Toggle individual asset status
  const handleToggleAssetStatus = (assetId: string) => {
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id !== assetId) return a;
        const nextStatus: EmergencyAsset['status'] =
          a.status === 'operational' ? 'maintenance' : a.status === 'maintenance' ? 'failed' : 'operational';
        const nextHealth = nextStatus === 'operational' ? 95 : nextStatus === 'maintenance' ? 55 : 20;
        return {
          ...a,
          status: nextStatus,
          healthScore: nextHealth,
          lastCheck: 'Just now'
        };
      })
    );
  };

  // Simulate active flood strain (random maintenance/failure event)
  const handleSimulateFloodStrain = () => {
    setAssets((prev) => {
      const idxToModify = Math.floor(Math.random() * prev.length);
      return prev.map((a, i) => {
        if (i !== idxToModify) return a;
        const isFailure = Math.random() > 0.5;
        return {
          ...a,
          status: isFailure ? 'failed' : 'maintenance',
          healthScore: isFailure ? 15 : 48,
          telemetry: isFailure ? 'HIGH DEBRIS INTAKE CLOGGED • EMERGENCY STOP' : 'FLUID OVERHEAT • SERVICING REQUIRED',
          lastCheck: 'Just now'
        };
      });
    });
  };

  // Auto-Dispatch & Intensity States
  const [autoDispatchEnabled, setAutoDispatchEnabled] = useState<boolean>(true);
  const [triggerThresholdPercent, setTriggerThresholdPercent] = useState<number>(80);
  const [autoScaleIntensity, setAutoScaleIntensity] = useState<number>(100); // 50% to 150%
  const [dispatchLogs, setDispatchLogs] = useState<AutoDispatchLogEntry[]>([]);
  const [lastAutoDispatchTime, setLastAutoDispatchTime] = useState<string | null>(null);
  const [justDispatchedAnimation, setJustDispatchedAnimation] = useState<boolean>(false);

  const lastDispatchedKeyRef = useRef<string>('');

  // Calculate current risk score from DigitalTwinState prediction or water level
  const currentRiskPercent = digitalTwinState?.prediction.overallProbability || 88;
  const isThresholdBreached = currentRiskPercent >= triggerThresholdPercent;

  // Auto-Scale Intensity Info Helper
  const getIntensityInfo = (val: number) => {
    if (val >= 135) {
      return {
        label: 'MAXIMUM SURGE',
        description: 'Full mobile fleet deployment (+35% to +50% extra backup units for catastrophic flood survival)',
        badgeColor: 'bg-red-950 text-red-300 border-red-800',
        textColor: 'text-red-400',
        accentBg: 'bg-red-500',
        icon: Flame
      };
    } else if (val >= 110) {
      return {
        label: 'RAPID SURGE',
        description: 'Pre-emptive asset staging (+10% to +25% safety reserve ahead of flood crest)',
        badgeColor: 'bg-amber-950 text-amber-300 border-amber-800',
        textColor: 'text-amber-400',
        accentBg: 'bg-amber-500',
        icon: Zap
      };
    } else if (val >= 85) {
      return {
        label: 'STANDARD BALANCED',
        description: '1:1 Direct match with CNN flood inundation baseline requirements',
        badgeColor: 'bg-cyan-950 text-cyan-300 border-cyan-800',
        textColor: 'text-cyan-400',
        accentBg: 'bg-cyan-500',
        icon: Sliders
      };
    } else {
      return {
        label: 'CONSERVATIVE',
        description: 'Minimal essential allocation to conserve municipal reserve assets & fuel',
        badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-800',
        textColor: 'text-emerald-400',
        accentBg: 'bg-emerald-500',
        icon: Shield
      };
    }
  };

  const currentIntensityTier = getIntensityInfo(autoScaleIntensity);

  // Scaled resource targets based on intensity multiplier
  const intensityFactor = autoScaleIntensity / 100;

  // Supply gaps check (relative to scaled intensity target)
  const targetBoats = Math.round(resources.boatsRequired * intensityFactor);
  const targetPumps = Math.round(resources.waterPumpsRequired * intensityFactor);
  const targetAmbulances = Math.round(resources.ambulancesRequired * intensityFactor);
  const targetShelters = Math.round(resources.sheltersCapacityRequired * intensityFactor);
  const targetRescueTeams = Math.round(resources.rescueTeamsRequired * intensityFactor);
  const targetSandbags = Math.round(resources.sandbagsRequired * intensityFactor);

  const hasAnyGap =
    resources.boatsAllocated < targetBoats ||
    resources.waterPumpsAllocated < targetPumps ||
    resources.ambulancesAllocated < targetAmbulances ||
    resources.rescueTeamsAllocated < targetRescueTeams ||
    resources.sheltersCapacityAllocated < targetShelters ||
    resources.sandbagsAllocated < targetSandbags;

  // Execute dispatch based on intensity factor
  const executeDispatchWithIntensity = (intensity: number, isManualTrigger: boolean = false) => {
    const factor = intensity / 100;
    const scaledBoats = Math.round(resources.boatsRequired * factor);
    const scaledPumps = Math.round(resources.waterPumpsRequired * factor);
    const scaledAmbulances = Math.round(resources.ambulancesRequired * factor);
    const scaledShelters = Math.round(resources.sheltersCapacityRequired * factor);
    const scaledTeams = Math.round(resources.rescueTeamsRequired * factor);
    const scaledSandbags = Math.round(resources.sandbagsRequired * factor);

    if (onUpdateResources) {
      onUpdateResources({
        ...resources,
        boatsAllocated: scaledBoats,
        waterPumpsAllocated: scaledPumps,
        ambulancesAllocated: scaledAmbulances,
        sheltersCapacityAllocated: scaledShelters,
        rescueTeamsAllocated: scaledTeams,
        sandbagsAllocated: scaledSandbags
      });
    } else {
      onRecalculateResources();
    }

    const nowStr = new Date().toLocaleTimeString();
    setLastAutoDispatchTime(nowStr);
    setJustDispatchedAnimation(true);
    setTimeout(() => setJustDispatchedAnimation(false), 3000);

    const tierInfo = getIntensityInfo(intensity);
    const newLog: AutoDispatchLogEntry = {
      id: `dispatch-${Date.now()}`,
      timestamp: nowStr,
      riskPercent: currentRiskPercent,
      triggerReason: `${isManualTrigger ? 'Manual Rebalance' : 'Threshold Breach'}: Dispatched at ${intensity}% Intensity [${tierInfo.label}] for ${digitalTwinState?.cityName || 'Active Sector'}`,
      boatsDispatched: Math.max(0, scaledBoats - resources.boatsAllocated),
      pumpsDispatched: Math.max(0, scaledPumps - resources.waterPumpsAllocated),
      status: 'dispatched'
    };

    setDispatchLogs((prev) => [newLog, ...(prev || []).slice(0, 9)]);
  };

  // Auto-Dispatch Effect: Trigger automatically when threshold breached & supply gaps exist
  useEffect(() => {
    if (!autoDispatchEnabled) return;

    if (isThresholdBreached && hasAnyGap) {
      const stateKey = `${currentRiskPercent}-${autoScaleIntensity}-${resources.boatsRequired}-${resources.waterPumpsRequired}`;
      if (lastDispatchedKeyRef.current === stateKey) return;

      lastDispatchedKeyRef.current = stateKey;
      executeDispatchWithIntensity(autoScaleIntensity, false);
    }
  }, [
    autoDispatchEnabled,
    isThresholdBreached,
    hasAnyGap,
    currentRiskPercent,
    triggerThresholdPercent,
    autoScaleIntensity,
    resources,
    digitalTwinState?.cityName,
    onUpdateResources,
    onRecalculateResources
  ]);

  // Handle Intensity Change from Slider or Preset Buttons
  const handleIntensityChange = (newIntensity: number) => {
    setAutoScaleIntensity(newIntensity);
    // If auto-dispatch is active and threshold is breached, update dispatches instantly
    if (autoDispatchEnabled && isThresholdBreached) {
      executeDispatchWithIntensity(newIntensity, false);
    }
  };

  // Manual trigger simulation
  const handleSimulateThresholdBreachAndDispatch = () => {
    executeDispatchWithIntensity(autoScaleIntensity, true);
  };

  const handleGenerateTacticalPlan = async () => {
    setLoadingPlan(true);
    try {
      const response = await fetch('/api/tactical-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: "EVT-2026-NDRF-01",
          hazardType: "Flood Inundation & River Surge",
          regionName: "Central Catchment Basin",
          overallProbability: 88,
          severityLabel: "CRITICAL",
          impactSummary: "Submersion of primary power substation, rapid hydrograph surge to 3.4m depth."
        })
      });
      if (response.ok) {
        const data = await response.json();
        setTacticalPlan(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlan(false);
    }
  };

  const resourceItems = [
    {
      title: 'Inflatable Motorized Rescue Boats',
      icon: Anchor,
      required: resources.boatsRequired,
      allocated: resources.boatsAllocated,
      unit: 'Units',
      color: 'text-cyan-400'
    },
    {
      title: 'Emergency Medical Ambulances',
      icon: Ambulance,
      required: resources.ambulancesRequired,
      allocated: resources.ambulancesAllocated,
      unit: 'Units',
      color: 'text-red-400'
    },
    {
      title: 'High-Ground Emergency Shelter Beds',
      icon: Home,
      required: resources.sheltersCapacityRequired,
      allocated: resources.sheltersCapacityAllocated,
      unit: 'Beds',
      color: 'text-emerald-400'
    },
    {
      title: 'NDRF Rescue Personnel Teams',
      icon: Shield,
      required: resources.rescueTeamsRequired,
      allocated: resources.rescueTeamsAllocated,
      unit: 'Squads',
      color: 'text-purple-400'
    },
    {
      title: 'High-Capacity Mobile Water Pumps',
      icon: Droplets,
      required: resources.waterPumpsRequired,
      allocated: resources.waterPumpsAllocated,
      unit: 'Pumps',
      color: 'text-blue-400'
    },
    {
      title: 'Flood Barrier Sandbag Units',
      icon: Box,
      required: resources.sandbagsRequired,
      allocated: resources.sandbagsAllocated,
      unit: 'Bags',
      color: 'text-amber-400'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4 font-sans">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950 border border-slate-800 p-4 sm:p-5 rounded-xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center space-x-2 bg-amber-950 text-amber-400 border border-amber-800 text-xs px-2.5 py-1 rounded-full font-mono mb-1.5">
            <Truck className="w-3.5 h-3.5" />
            <span>PREDICTIVE EMERGENCY RESOURCE OPTIMIZATION ENGINE</span>
          </div>
          <h2 className="text-xl font-bold text-white">Automated Rescue Resource Logistics</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Predicts required boats, ambulances, shelters, rescue teams, water pumps, and sandbags dynamically based on CNN inundation maps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={handleGenerateTacticalPlan}
            disabled={loadingPlan}
            className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold text-xs px-3.5 py-2 rounded-lg shadow flex items-center space-x-2 cursor-pointer transition disabled:opacity-50"
          >
            {loadingPlan ? <RefreshCw className="w-4 h-4 animate-spin text-amber-100" /> : <Sparkles className="w-4 h-4 text-amber-100" />}
            <span>Generate NDRF Tactical Plan</span>
          </button>

          <button
            onClick={onRecalculateResources}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs px-3.5 py-2 rounded-lg shadow flex items-center space-x-2 cursor-pointer transition"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Recalculate Supply Gaps</span>
          </button>
        </div>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-amber-400 font-bold block text-[10px] uppercase">1. Live Fleet Tracker</span>
          <span className="text-white font-extrabold text-xs block">Moving Boats & Ambulances Pins</span>
          <span className="text-[10px] text-slate-400">GPS telemetry on live dispatch map</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-amber-400 font-bold block text-[10px] uppercase">2. Dispatch Status Board</span>
          <span className="text-cyan-300 font-extrabold text-xs block">Kanban: Available / En Route / At Site</span>
          <span className="text-[10px] text-slate-400">Real-time asset state workflow</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-amber-400 font-bold block text-[10px] uppercase">3. Request Relief Button</span>
          <span className="text-emerald-400 font-extrabold text-xs block">Single-Field Field Quick-Request</span>
          <span className="text-[10px] text-slate-400">Instant responder unit requisition</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-amber-400 font-bold block text-[10px] uppercase">4. Supply Stock Meter</span>
          <span className="text-rose-300 font-extrabold text-xs block">Food / Medkits / Water Fill-Bars</span>
          <span className="text-[10px] text-slate-400">Inventory levels per relief center</span>
        </div>
      </div>

      {/* Auto-Dispatch Control Panel & Live Threshold Monitor */}
      <div
        className={`p-4 sm:p-5 rounded-xl border transition-all duration-300 font-mono shadow-md space-y-3 ${
          justDispatchedAnimation
            ? 'bg-gradient-to-r from-emerald-950/90 via-slate-900 to-emerald-950/90 border-emerald-500 ring-2 ring-emerald-500/50'
            : autoDispatchEnabled
            ? 'bg-slate-900 border-cyan-800/80'
            : 'bg-slate-900/80 border-slate-800'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          {/* Left Title & Status */}
          <div className="flex items-start space-x-3">
            <div
              className={`p-2.5 rounded-xl border shrink-0 ${
                autoDispatchEnabled
                  ? 'bg-cyan-950 border-cyan-700 text-cyan-400'
                  : 'bg-slate-950 border-slate-800 text-slate-500'
              }`}
            >
              <Zap className={`w-5 h-5 ${autoDispatchEnabled ? 'animate-pulse' : ''}`} />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-bold text-white">Automated Resource Auto-Dispatch System</h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                    autoDispatchEnabled
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-slate-950 text-slate-400 border-slate-800'
                  }`}
                >
                  {autoDispatchEnabled ? '⚡ MONITORING ACTIVE' : 'OFFLINE'}
                </span>
              </div>

              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Automatically dispatches rescue boats and high-capacity water pumps to sectors whenever flood risk model exceeds threshold ({triggerThresholdPercent}%).
              </p>
            </div>
          </div>

          {/* Right Controls: Toggle Switch & Manual Trigger */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            
            {/* Auto-Dispatch Toggle Switch */}
            <button
              onClick={() => setAutoDispatchEnabled(!autoDispatchEnabled)}
              className={`px-3.5 py-2 rounded-lg border text-xs font-bold flex items-center space-x-2 transition cursor-pointer shadow ${
                autoDispatchEnabled
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {autoDispatchEnabled ? (
                <ToggleRight className="w-4 h-4 text-slate-950" />
              ) : (
                <ToggleLeft className="w-4 h-4 text-slate-400" />
              )}
              <span>Auto-Dispatch: {autoDispatchEnabled ? 'ENABLED' : 'DISABLED'}</span>
            </button>

            {/* Simulate Threshold Breach Button */}
            <button
              onClick={handleSimulateThresholdBreachAndDispatch}
              className="bg-slate-950 hover:bg-slate-800 text-amber-300 border border-amber-800/80 font-bold text-xs px-3.5 py-2 rounded-lg transition flex items-center space-x-2 cursor-pointer shadow"
            >
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>Force Dispatch Rebalance</span>
            </button>
          </div>

        </div>

        {/* Threshold Slider & Status Indicator Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2.5 border-t border-slate-800/80 text-xs">
          
          {/* Current Risk vs Trigger Threshold */}
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400 font-bold uppercase">MODEL RISK VS TRIGGER</span>
              <span className="text-cyan-400 font-bold">{currentRiskPercent}% Current Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-slate-400">Breach Threshold:</span>
              <div className="flex space-x-1">
                {[75, 80, 85, 90].map((val) => (
                  <button
                    key={val}
                    onClick={() => setTriggerThresholdPercent(val)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                      triggerThresholdPercent === val
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Trigger Condition Status */}
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">THRESHOLD BREACH STATUS</span>
            <div className="flex items-center space-x-2">
              {isThresholdBreached ? (
                <span className="text-amber-400 font-bold flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>BREACH DETECTED ({currentRiskPercent}% ≥ {triggerThresholdPercent}%)</span>
                </span>
              ) : (
                <span className="text-emerald-400 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Sub-threshold ({currentRiskPercent}% &lt; {triggerThresholdPercent}%)</span>
                </span>
              )}
            </div>
          </div>

          {/* Last Dispatched Timestamp */}
          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
            <span className="text-slate-400 text-[10px] uppercase font-bold block">LAST AUTO-DISPATCH ACTION</span>
            <div className="flex items-center space-x-1.5 text-slate-200 font-bold">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{lastAutoDispatchTime ? `Dispatched at ${lastAutoDispatchTime}` : 'Monitoring active (No recent breach)'}</span>
            </div>
          </div>

        </div>

        {/* Auto-Scale Deployment Intensity Control Block */}
        <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800/90 space-y-2.5 pt-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2">
            <div className="flex items-center space-x-2">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-xs font-bold text-white tracking-wide uppercase">
                AUTO-SCALE DEPLOYMENT INTENSITY
              </span>
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border uppercase ${currentIntensityTier.badgeColor}`}>
                {currentIntensityTier.label} ({autoScaleIntensity}%)
              </span>
            </div>

            {/* Quick Preset Buttons */}
            <div className="flex items-center space-x-1">
              {[
                { val: 50, label: '50% Cons.' },
                { val: 100, label: '100% Std.' },
                { val: 125, label: '125% Rapid' },
                { val: 150, label: '150% Max' }
              ].map((preset) => (
                <button
                  key={preset.val}
                  onClick={() => handleIntensityChange(preset.val)}
                  className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer border ${
                    autoScaleIntensity === preset.val
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Slider input & Visual Track */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-slate-400">
              <span>50% Conservative</span>
              <span className={`font-mono font-bold ${currentIntensityTier.textColor}`}>
                Multiplier: {intensityFactor.toFixed(2)}x Baseline Quota
              </span>
              <span>150% Maximum Surge</span>
            </div>

            <div className="relative flex items-center">
              <input
                type="range"
                min="50"
                max="150"
                step="5"
                value={autoScaleIntensity}
                onChange={(e) => handleIntensityChange(Number(e.target.value))}
                className="w-full h-2 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-cyan-400 border border-slate-800"
              />
            </div>

            <p className="text-[11px] text-slate-300 font-sans italic flex items-center space-x-1.5">
              <currentIntensityTier.icon className={`w-3.5 h-3.5 shrink-0 ${currentIntensityTier.textColor}`} />
              <span>{currentIntensityTier.description}</span>
            </p>
          </div>

          {/* Real-time Target Quota Preview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-2 border-t border-slate-900 text-[10px]">
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">Rescue Boats</span>
              <span className="text-cyan-400 font-bold text-xs">{targetBoats} Units</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">Water Pumps</span>
              <span className="text-blue-400 font-bold text-xs">{targetPumps} Pumps</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">Ambulances</span>
              <span className="text-red-400 font-bold text-xs">{targetAmbulances} Units</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">NDRF Teams</span>
              <span className="text-purple-400 font-bold text-xs">{targetRescueTeams} Squads</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">Shelter Beds</span>
              <span className="text-emerald-400 font-bold text-xs">{targetShelters} Beds</span>
            </div>
            <div className="bg-slate-900/80 p-2 rounded border border-slate-800">
              <span className="text-slate-400 block">Sandbags</span>
              <span className="text-amber-400 font-bold text-xs">{targetSandbags} Bags</span>
            </div>
          </div>
        </div>

        {/* Auto Dispatch Activity Log Stream (if entries exist) */}
        {dispatchLogs.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-800/60">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">RECENT AUTO-DISPATCH AUDIT LOGS</span>
            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
              {dispatchLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2 rounded bg-slate-950 border border-slate-800/80 flex items-center justify-between text-[11px] text-slate-300 font-mono"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-emerald-400 font-bold">⚡ [DISPATCH]</span>
                    <span>{log.triggerReason}</span>
                  </div>
                  <span className="text-slate-500 text-[10px] shrink-0 ml-2">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Individual Emergency Assets Status & Maintenance Telemetry Panel */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 sm:p-5 shadow-lg space-y-4 font-mono">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 bg-blue-950 border border-blue-800 text-cyan-400 rounded-xl shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-bold text-white">Individual Asset Health & Operational Readiness</h3>
                <span className="bg-blue-950 text-cyan-300 border border-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  ACTIVE FIELD TELEMETRY
                </span>
              </div>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Simulates operational risk, engine strain, and debris intake failures for deployed rescue craft and mobile water pumps during active inundation.
              </p>
            </div>
          </div>

          {/* Action Buttons & Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            {/* Filter Buttons */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setAssetFilter('all')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'all' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                All ({assets.length})
              </button>
              <button
                onClick={() => setAssetFilter('boat')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'boat' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Boats ({assets.filter((a) => a.type === 'boat').length})
              </button>
              <button
                onClick={() => setAssetFilter('pump')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'pump' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pumps ({assets.filter((a) => a.type === 'pump').length})
              </button>
            </div>

            {/* Flood Strain Simulation Trigger */}
            <button
              onClick={handleSimulateFloodStrain}
              className="bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 font-bold text-xs px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 cursor-pointer shadow"
              title="Simulate random engine strain or debris clog event"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Simulate Mechanical Strain</span>
            </button>
          </div>
        </div>

        {/* Assets Status Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {assets
            .filter((a) => assetFilter === 'all' || a.type === assetFilter)
            .map((asset) => {
              const isBoat = asset.type === 'boat';
              const isOp = asset.status === 'operational';
              const isMaint = asset.status === 'maintenance';

              return (
                <div
                  key={asset.id}
                  className={`p-3 rounded-lg border transition-all duration-300 space-y-2.5 relative ${
                    isOp
                      ? 'bg-slate-950 border-slate-800'
                      : isMaint
                      ? 'bg-amber-950/30 border-amber-800/80 ring-1 ring-amber-500/20'
                      : 'bg-red-950/40 border-red-800/90 ring-1 ring-red-500/30 animate-pulse'
                  }`}
                >
                  {/* Card Header: Icon, Title & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                          isBoat
                            ? 'bg-cyan-950 text-cyan-400 border-cyan-800'
                            : 'bg-blue-950 text-blue-400 border-blue-800'
                        }`}
                      >
                        {isBoat ? <Anchor className="w-3.5 h-3.5" /> : <Droplets className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white leading-tight">{asset.name}</h4>
                        <span className="text-[10px] text-slate-400">{asset.sector}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleAssetStatus(asset.id)}
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 cursor-pointer transition ${
                        isOp
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-800 hover:bg-emerald-900'
                          : isMaint
                          ? 'bg-amber-950 text-amber-300 border-amber-800 hover:bg-amber-900'
                          : 'bg-red-950 text-red-300 border-red-800 hover:bg-red-900'
                      }`}
                      title="Click to cycle status (Operational -> Maintenance -> Failed)"
                    >
                      {isOp ? 'OPERATIONAL' : isMaint ? 'IN MAINT.' : 'FAILED'}
                    </button>
                  </div>

                  {/* Health Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-slate-400">Asset Health Score</span>
                      <span
                        className={`font-bold ${
                          asset.healthScore > 80
                            ? 'text-emerald-400'
                            : asset.healthScore > 40
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {asset.healthScore}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          asset.healthScore > 80
                            ? 'bg-emerald-500'
                            : asset.healthScore > 40
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${asset.healthScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Telemetry snippet */}
                  <div className="bg-slate-900/90 p-2 rounded-lg border border-slate-800/80 text-[10px] text-slate-300 space-y-0.5">
                    <div className="text-slate-400 font-bold uppercase text-[9px]">LIVE TELEMETRY</div>
                    <div className="truncate font-mono">{asset.telemetry}</div>
                  </div>

                  {/* Toggle Status Action Link */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/50">
                    <span>Checked {asset.lastCheck}</span>
                    <button
                      onClick={() => handleToggleAssetStatus(asset.id)}
                      className="text-cyan-400 hover:underline font-bold cursor-pointer"
                    >
                      Cycle Status ↻
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Asset Operational Summary Footer */}
        <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 text-slate-300">
          <div className="flex items-center space-x-3">
            <span className="text-emerald-400 font-bold">
              ✓ Operational: {assets.filter((a) => a.status === 'operational').length} / {assets.length}
            </span>
            <span className="text-amber-400 font-bold">
              ⚠️ In Servicing: {assets.filter((a) => a.status === 'maintenance').length}
            </span>
            <span className="text-red-400 font-bold">
              ⛔ Failed/Stalled: {assets.filter((a) => a.status === 'failed').length}
            </span>
          </div>

          <div className="text-[11px] text-slate-400">
            Click any asset badge to test status failover & maintenance simulation.
          </div>
        </div>
      </div>

      {/* AI Tactical Plan Output (If generated) */}
      {tacticalPlan && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/80 border border-amber-800/70 rounded-xl p-4 sm:p-5 shadow-lg space-y-4 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-amber-950 rounded-xl border border-amber-800 shrink-0">
                <Navigation className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-extrabold text-white">NDRF Tactical Disaster Deployment Plan</h3>
                  <span className="bg-amber-950 text-amber-300 border border-amber-700 text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>Gemini Tactical Planner</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tactical unit dispatch, aerial cargo drop corridors, and Google Maps evacuation routing.
                </p>
              </div>
            </div>

            <span className="bg-red-950 text-red-300 border border-red-800 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider self-start md:self-auto">
              {tacticalPlan.sensitivity_level}
            </span>
          </div>

          {/* Threat Assessment */}
          <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono flex items-center space-x-2">
              <Radio className="w-3.5 h-3.5" />
              <span>Tactical Threat Assessment & Estimated Rescue Horizon ({tacticalPlan.estimated_rescue_time_hrs} Hours)</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {tacticalPlan.threat_assessment}
            </p>
          </div>

          {/* Strategic Directives */}
          <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono block">
              High-Priority Strategic Recommendations
            </span>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {tacticalPlan.ai_strategic_recommendation.map((rec, i) => (
                <li key={i} className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800/80 text-slate-300 flex items-start space-x-2">
                  <span className="font-bold text-amber-400 font-mono">{i + 1}.</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Grid: NDRF Deployments & Aerial Drop Zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NDRF Squad Deployments */}
            <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-purple-400 font-mono flex items-center space-x-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>NDRF Tactical Rescue Deployments</span>
              </div>
              <div className="space-y-2">
                {tacticalPlan.ndrf_deployments.map((unit, idx) => (
                  <div key={idx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between items-center font-bold text-slate-200">
                      <span>{unit.unit_id} ({unit.personnel_count} Officers)</span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                        ETA: T+{unit.eta_mins}m
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      <strong>Vehicle:</strong> {unit.vehicle_type}
                    </div>
                    <div className="text-[11px] text-amber-300 font-mono">
                      Target: {unit.target_sector} (Base: {unit.base_location.lat.toFixed(4)}, {unit.base_location.lng.toFixed(4)})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aerial Supply Drop Zones */}
            <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 font-mono flex items-center space-x-1.5">
                <Plane className="w-3.5 h-3.5" />
                <span>Aerial Emergency Supply Drop Corridors</span>
              </div>
              <div className="space-y-2">
                {tacticalPlan.aerial_drop_zones.map((drop, idx) => (
                  <div key={idx} className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between items-center font-bold text-slate-200">
                      <span>{drop.location_name}</span>
                      <span className="text-[10px] font-mono text-red-400 bg-red-950 px-1.5 py-0.5 rounded border border-red-800">
                        {drop.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300"><strong>Payload:</strong> {drop.cargo_payload}</p>
                    <div className="text-[10px] font-mono text-slate-400">
                      Coords: Lat {drop.lat.toFixed(4)}, Lng {drop.lng.toFixed(4)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Google Maps Evacuation Corridors */}
          <div className="bg-slate-950 p-3 sm:p-3.5 rounded-lg border border-slate-800 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-blue-400 font-mono flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5" />
              <span>Evacuation Route Links (Google Maps Direct Navigation)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {tacticalPlan.evacuation_corridors_gmap.map((corr, idx) => (
                <a
                  key={idx}
                  href={corr.gmap_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-slate-900 hover:bg-slate-800 p-3 rounded-lg border border-slate-800 hover:border-blue-500/50 transition flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-slate-200 group-hover:text-blue-300 transition">{corr.route_name}</div>
                    <div className="text-[10px] font-mono text-emerald-400 mt-0.5">{corr.status}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid of 6 Resource Predictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {resourceItems.map((item, idx) => {
          const Icon = item.icon;
          const pct = Math.min(100, Math.round((item.allocated / item.required) * 100));
          const isFulfilled = item.allocated >= item.required;

          return (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border ${
                  isFulfilled ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-amber-950 text-amber-300 border-amber-800'
                }`}>
                  {isFulfilled ? 'OPTIMALLY STAGED' : 'CAPACITY GAP'}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-white">{item.title}</h3>
                <div className="mt-2 flex items-baseline justify-between font-mono">
                  <div>
                    <span className="text-[10px] text-slate-500 block">AI PREDICTED NEED</span>
                    <span className="text-xl font-black text-white">{item.required.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 block">STAGED & DISPATCHED</span>
                    <span className={`text-xl font-black ${isFulfilled ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {item.allocated.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fulfillment Progress Bar */}
              <div className="space-y-1 pt-2">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Supply Fulfillment Coverage</span>
                  <span className={isFulfilled ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>{pct}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-500 ${isFulfilled ? 'bg-emerald-500' : 'bg-amber-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
