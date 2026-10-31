import React, { useState, useEffect, useRef } from 'react';
import { ResourceAllocation, AITacticalPlan, DigitalTwinState } from '../types';
import { Truck, Anchor, Ambulance, Shield, Home, Droplets, Box, ArrowUpRight, CheckCircle2, Sparkles, Navigation, Plane, ExternalLink, RefreshCw, AlertCircle, MapPin, Radio, Zap, ShieldAlert, Sliders, ToggleLeft, ToggleRight, Clock, Flame, FileText, Download, Printer } from 'lucide-react';
import { generateTacticalPDF, generateNDRFTacticalPDFReport } from '../utils/ndrfTacticalPdfGenerator';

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
        badgeColor: 'bg-red-950/80 text-red-400 border-red-500/50',
        textColor: 'text-red-400',
        accentBg: 'bg-red-600',
        icon: Flame
      };
    } else if (val >= 110) {
      return {
        label: 'RAPID SURGE',
        description: 'Pre-emptive asset staging (+10% to +25% safety reserve ahead of flood crest)',
        badgeColor: 'bg-red-950/40 text-red-300 border-red-500/30',
        textColor: 'text-red-400',
        accentBg: 'bg-red-700',
        icon: Zap
      };
    } else if (val >= 85) {
      return {
        label: 'STANDARD BALANCED',
        description: '1:1 Direct match with CNN flood inundation baseline requirements',
        badgeColor: 'bg-zinc-900 text-zinc-300 border-zinc-700',
        textColor: 'text-zinc-300',
        accentBg: 'bg-zinc-700',
        icon: Sliders
      };
    } else {
      return {
        label: 'CONSERVATIVE',
        description: 'Minimal essential allocation to conserve municipal reserve assets & fuel',
        badgeColor: 'bg-zinc-900 text-zinc-400 border-zinc-800',
        textColor: 'text-zinc-400',
        accentBg: 'bg-zinc-800',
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

  const [isExportingPDF, setIsExportingPDF] = useState<boolean>(false);

  const handleGenerateTacticalPlan = async () => {
    setLoadingPlan(true);
    try {
      const activeCity = digitalTwinState?.cityName || "Wayanad Sector";
      const baseLat = digitalTwinState?.zones?.[0]?.lat || 11.5284;
      const baseLng = digitalTwinState?.zones?.[0]?.lng || 76.1437;
      const critZones = (digitalTwinState?.zones || []).filter(
        (z) => z.riskLevel === 'critical' || z.riskLevel === 'severe'
      );
      const maxWaterDepth = Math.max(
        ...(digitalTwinState?.zones?.map((z) => z.currentWaterDepthMeters || 0) || [2.4])
      );
      const popAtRisk = (digitalTwinState?.zones || []).reduce(
        (acc, z) => acc + (z.populationDensity || 0),
        0
      );

      const response = await fetch('/api/tactical-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: `EVT-2026-NDRF-${Date.now().toString().slice(-4)}`,
          hazardType: 'Flash Flood Inundation & River Surge',
          regionName: activeCity,
          overallProbability: Math.round(currentRiskPercent),
          severityLabel: currentRiskPercent >= 75 ? 'CRITICAL' : currentRiskPercent >= 50 ? 'SEVERE' : 'MODERATE',
          impactSummary: `Submersion across ${critZones.length} critical sectors with peak water depth ${maxWaterDepth.toFixed(1)}m. Approximately ${popAtRisk.toLocaleString()} citizens at risk in ${activeCity}. Immediate amphibious rescue and aerial supply staging required.`,
          lat: baseLat,
          lng: baseLng
        })
      });
      if (response.ok) {
        const data = await response.json();
        setTacticalPlan(data);
      }
    } catch (err) {
      console.error('Tactical plan fetch error:', err);
    } finally {
      setLoadingPlan(false);
    }
  };

  // Generate and download structured 3-page NDRF Tactical Incident Action Plan PDF
  const handleDownloadTacticalPDF = async () => {
    setIsExportingPDF(true);
    try {
      let currentPlan = tacticalPlan;
      if (!currentPlan) {
        try {
          const activeCity = digitalTwinState?.cityName || "Wayanad Sector";
          const baseLat = digitalTwinState?.zones?.[0]?.lat || 11.5284;
          const baseLng = digitalTwinState?.zones?.[0]?.lng || 76.1437;
          const critZones = (digitalTwinState?.zones || []).filter(
            (z) => z.riskLevel === 'critical' || z.riskLevel === 'severe'
          );
          const maxWaterDepth = Math.max(
            ...(digitalTwinState?.zones?.map((z) => z.currentWaterDepthMeters || 0) || [2.4])
          );
          const popAtRisk = (digitalTwinState?.zones || []).reduce(
            (acc, z) => acc + (z.populationDensity || 0),
            0
          );

          const res = await fetch('/api/tactical-plan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventId: `EVT-2026-NDRF-${Date.now().toString().slice(-4)}`,
              hazardType: 'Flash Flood Inundation & River Surge',
              regionName: activeCity,
              overallProbability: Math.round(currentRiskPercent),
              severityLabel: currentRiskPercent >= 75 ? 'CRITICAL' : currentRiskPercent >= 50 ? 'SEVERE' : 'MODERATE',
              impactSummary: `Submersion across ${critZones.length} critical sectors with peak water depth ${maxWaterDepth.toFixed(1)}m. Approximately ${popAtRisk.toLocaleString()} citizens at risk in ${activeCity}. Immediate amphibious rescue and aerial supply staging required.`,
              lat: baseLat,
              lng: baseLng
            })
          });
          if (res.ok) {
            currentPlan = await res.json();
            setTacticalPlan(currentPlan);
          }
        } catch (fetchErr) {
          console.warn('API plan fetch failed, fallback synthesis used:', fetchErr);
        }
      }

      if (digitalTwinState) {
        generateTacticalPDF(digitalTwinState, currentPlan);
      }
    } catch (err) {
      console.error('Failed to generate NDRF Tactical Plan PDF:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const resourceItems = [
    {
      title: 'Inflatable Motorized Rescue Boats',
      icon: Anchor,
      required: resources.boatsRequired,
      allocated: resources.boatsAllocated,
      unit: 'Units',
      color: 'text-red-400'
    },
    {
      title: 'Emergency Medical Ambulances',
      icon: Ambulance,
      required: resources.ambulancesRequired,
      allocated: resources.ambulancesAllocated,
      unit: 'Units',
      color: 'text-red-500'
    },
    {
      title: 'High-Ground Emergency Shelter Beds',
      icon: Home,
      required: resources.sheltersCapacityRequired,
      allocated: resources.sheltersCapacityAllocated,
      unit: 'Beds',
      color: 'text-zinc-300'
    },
    {
      title: 'NDRF Rescue Personnel Teams',
      icon: Shield,
      required: resources.rescueTeamsRequired,
      allocated: resources.rescueTeamsAllocated,
      unit: 'Squads',
      color: 'text-zinc-200'
    },
    {
      title: 'High-Capacity Mobile Water Pumps',
      icon: Droplets,
      required: resources.waterPumpsRequired,
      allocated: resources.waterPumpsAllocated,
      unit: 'Pumps',
      color: 'text-zinc-300'
    },
    {
      title: 'Flood Barrier Sandbag Units',
      icon: Box,
      required: resources.sandbagsRequired,
      allocated: resources.sandbagsAllocated,
      unit: 'Bags',
      color: 'text-zinc-300'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-zinc-900 text-blue-400 border border-zinc-800 text-xs px-3 py-1 rounded-full font-mono font-semibold">
            <Truck className="w-3.5 h-3.5 text-blue-400" />
            <span className="tracking-wide">SYS.RESOURCES // RESCUE LOGISTICS</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">
            Automated Rescue Resource Logistics & Supply Gaps
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed max-w-3xl">
            Predicts required boats, ambulances, shelters, rescue teams, water pumps, and sandbags dynamically based on hydrodynamic inundation forecasts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
          <button
            onClick={handleGenerateTacticalPlan}
            disabled={loadingPlan}
            className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md flex items-center space-x-2 cursor-pointer transition disabled:opacity-50"
          >
            {loadingPlan ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
            <span>Generate NDRF Tactical Plan</span>
          </button>

          <button
            onClick={handleDownloadTacticalPDF}
            disabled={isExportingPDF}
            className="h-10 px-4 bg-zinc-900 hover:bg-zinc-800 text-blue-400 hover:text-blue-300 border border-zinc-700 font-semibold text-xs rounded-xl shadow-sm flex items-center space-x-2 cursor-pointer transition group"
            title="Download structured NDRF Tactical Plan & Current Operations Report as a formatted PDF"
          >
            {isExportingPDF ? <RefreshCw className="w-4 h-4 animate-spin text-blue-400" /> : <FileText className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />}
            <span>Export Tactical Plan (PDF)</span>
          </button>

          <button
            onClick={onRecalculateResources}
            className="h-10 px-4 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-semibold text-xs rounded-xl shadow-sm flex items-center space-x-2 cursor-pointer transition"
          >
            <ArrowUpRight className="w-4 h-4 text-zinc-400" />
            <span>Recalculate Gaps</span>
          </button>
        </div>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-black p-3.5 rounded-xl border border-zinc-800 space-y-1">
          <span className="text-red-400 font-bold block text-[10px] uppercase">1. Live Fleet Tracker</span>
          <span className="text-zinc-100 font-bold text-xs block">Moving Boats & Ambulances Pins</span>
          <span className="text-[10px] text-zinc-400">GPS telemetry on live dispatch map</span>
        </div>
        <div className="bg-black p-3.5 rounded-xl border border-zinc-800 space-y-1">
          <span className="text-red-400 font-bold block text-[10px] uppercase">2. Dispatch Status Board</span>
          <span className="text-zinc-100 font-bold text-xs block">Kanban: Available / En Route / At Site</span>
          <span className="text-[10px] text-zinc-400">Real-time asset state workflow</span>
        </div>
        <div className="bg-black p-3.5 rounded-xl border border-zinc-800 space-y-1">
          <span className="text-red-400 font-bold block text-[10px] uppercase">3. Request Relief Button</span>
          <span className="text-zinc-100 font-bold text-xs block">Single-Field Quick-Request</span>
          <span className="text-[10px] text-zinc-400">Instant responder unit requisition</span>
        </div>
        <div className="bg-black p-3.5 rounded-xl border border-zinc-800 space-y-1">
          <span className="text-red-400 font-bold block text-[10px] uppercase">4. Supply Stock Meter</span>
          <span className="text-zinc-100 font-bold text-xs block">Food / Medkits / Water Fill-Bars</span>
          <span className="text-[10px] text-zinc-400">Inventory levels per relief center</span>
        </div>
      </div>

      {/* Auto-Dispatch Control Panel & Live Threshold Monitor */}
      <div
        className={`p-4 sm:p-5 rounded-xl border transition-all duration-300 font-mono shadow-md space-y-3 ${
          justDispatchedAnimation
            ? 'bg-zinc-950 border-red-500 ring-1 ring-red-500/50'
            : autoDispatchEnabled
            ? 'bg-black border-zinc-800'
            : 'bg-black/90 border-zinc-900'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          
          {/* Left Title & Status */}
          <div className="flex items-start space-x-3">
            <div
              className={`p-2.5 rounded-xl border shrink-0 ${
                autoDispatchEnabled
                  ? 'bg-zinc-900 border-zinc-700 text-red-500'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-600'
              }`}
            >
              <Zap className={`w-5 h-5 ${autoDispatchEnabled ? 'animate-pulse text-red-500' : ''}`} />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-bold text-zinc-100">Automated Resource Auto-Dispatch System</h3>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                    autoDispatchEnabled
                      ? 'bg-red-950/80 text-red-400 border-red-500/40'
                      : 'bg-zinc-950 text-zinc-500 border-zinc-800'
                  }`}
                >
                  {autoDispatchEnabled ? '⚡ MONITORING ACTIVE' : 'OFFLINE'}
                </span>
              </div>

              <p className="text-xs text-zinc-400 font-mono mt-0.5">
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
                  ? 'bg-red-600 text-white border-red-500 font-bold'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {autoDispatchEnabled ? (
                <ToggleRight className="w-4 h-4 text-white" />
              ) : (
                <ToggleLeft className="w-4 h-4 text-zinc-400" />
              )}
              <span>Auto-Dispatch: {autoDispatchEnabled ? 'ENABLED' : 'DISABLED'}</span>
            </button>

            {/* Simulate Threshold Breach Button */}
            <button
              onClick={handleSimulateThresholdBreachAndDispatch}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-bold text-xs px-3.5 py-2 rounded-lg transition flex items-center space-x-2 cursor-pointer shadow"
            >
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>Force Dispatch Rebalance</span>
            </button>
          </div>

        </div>

        {/* Threshold Slider & Status Indicator Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2.5 border-t border-zinc-800 text-xs">
          
          {/* Current Risk vs Trigger Threshold */}
          <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 space-y-1">
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-zinc-400 font-bold uppercase">MODEL RISK VS TRIGGER</span>
              <span className="text-red-400 font-bold">{currentRiskPercent}% Current Risk</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] text-zinc-400">Breach Threshold:</span>
              <div className="flex space-x-1">
                {[75, 80, 85, 90].map((val) => (
                  <button
                    key={val}
                    onClick={() => setTriggerThresholdPercent(val)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                      triggerThresholdPercent === val
                        ? 'bg-red-600 text-white'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Trigger Condition Status */}
          <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 space-y-1">
            <span className="text-zinc-400 text-[10px] uppercase font-bold block">THRESHOLD BREACH STATUS</span>
            <div className="flex items-center space-x-2">
              {isThresholdBreached ? (
                <span className="text-red-400 font-bold flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-red-500" />
                  <span>BREACH DETECTED ({currentRiskPercent}% ≥ {triggerThresholdPercent}%)</span>
                </span>
              ) : (
                <span className="text-zinc-300 font-bold flex items-center space-x-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Sub-threshold ({currentRiskPercent}% &lt; {triggerThresholdPercent}%)</span>
                </span>
              )}
            </div>
          </div>

          {/* Last Dispatched Timestamp */}
          <div className="bg-zinc-950 p-2.5 rounded-lg border border-zinc-800 space-y-1">
            <span className="text-zinc-400 text-[10px] uppercase font-bold block">LAST AUTO-DISPATCH ACTION</span>
            <div className="flex items-center space-x-1.5 text-zinc-200 font-bold">
              <Clock className="w-3.5 h-3.5 text-red-400" />
              <span>{lastAutoDispatchTime ? `Dispatched at ${lastAutoDispatchTime}` : 'Monitoring active (No recent breach)'}</span>
            </div>
          </div>

        </div>

        {/* Auto-Scale Deployment Intensity Control Block */}
        <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-2.5 pt-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-2">
            <div className="flex items-center space-x-2">
              <Sliders className="w-3.5 h-3.5 text-red-400" />
              <span className="text-xs font-bold text-zinc-100 tracking-wide uppercase">
                AUTO-SCALE DEPLOYMENT INTENSITY
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${currentIntensityTier.badgeColor}`}>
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
                      ? 'bg-red-600 text-white border-red-500 font-bold'
                      : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Slider input & Visual Track */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[10px] text-zinc-400">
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
                className="w-full h-2 bg-zinc-900 rounded-lg appearance-none cursor-pointer accent-red-500 border border-zinc-800"
              />
            </div>

            <p className="text-[11px] text-zinc-400 font-mono italic flex items-center space-x-1.5">
              <currentIntensityTier.icon className={`w-3.5 h-3.5 shrink-0 ${currentIntensityTier.textColor}`} />
              <span>{currentIntensityTier.description}</span>
            </p>
          </div>

          {/* Real-time Target Quota Preview Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-2 border-t border-zinc-900 text-[10px]">
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">Rescue Boats</span>
              <span className="text-red-400 font-bold text-xs">{targetBoats} Units</span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">Water Pumps</span>
              <span className="text-zinc-200 font-bold text-xs">{targetPumps} Pumps</span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">Ambulances</span>
              <span className="text-red-400 font-bold text-xs">{targetAmbulances} Units</span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">NDRF Teams</span>
              <span className="text-zinc-200 font-bold text-xs">{targetRescueTeams} Squads</span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">Shelter Beds</span>
              <span className="text-zinc-200 font-bold text-xs">{targetShelters} Beds</span>
            </div>
            <div className="bg-zinc-900/80 p-2 rounded border border-zinc-800">
              <span className="text-zinc-400 block">Sandbags</span>
              <span className="text-zinc-200 font-bold text-xs">{targetSandbags} Bags</span>
            </div>
          </div>
        </div>

        {/* Auto Dispatch Activity Log Stream (if entries exist) */}
        {dispatchLogs.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-zinc-800">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block">RECENT AUTO-DISPATCH AUDIT LOGS</span>
            <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
              {dispatchLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-2 rounded bg-zinc-950 border border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-300 font-mono"
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-red-400 font-bold">⚡ [DISPATCH]</span>
                    <span>{log.triggerReason}</span>
                  </div>
                  <span className="text-zinc-500 text-[10px] shrink-0 ml-2">{log.timestamp}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Individual Emergency Assets Status & Maintenance Telemetry Panel */}
      <div className="bg-black border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-xl space-y-4 font-mono">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
          <div className="flex items-start space-x-3">
            <div className="p-2.5 bg-zinc-900 border border-zinc-700 text-red-400 rounded-xl shrink-0">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm sm:text-base font-bold text-zinc-100">Individual Asset Health & Operational Readiness</h3>
                <span className="bg-zinc-900 text-zinc-300 border border-zinc-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  ACTIVE FIELD TELEMETRY
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Simulates operational risk, engine strain, and debris intake failures for deployed rescue craft and mobile water pumps during active inundation.
              </p>
            </div>
          </div>

          {/* Action Buttons & Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
            {/* Filter Buttons */}
            <div className="flex items-center space-x-1 bg-zinc-950 p-1 rounded-lg border border-zinc-800 text-xs">
              <button
                onClick={() => setAssetFilter('all')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'all' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                All ({assets.length})
              </button>
              <button
                onClick={() => setAssetFilter('boat')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'boat' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Boats ({assets.filter((a) => a.type === 'boat').length})
              </button>
              <button
                onClick={() => setAssetFilter('pump')}
                className={`px-2.5 py-1 rounded font-bold transition cursor-pointer ${
                  assetFilter === 'pump' ? 'bg-red-600 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Pumps ({assets.filter((a) => a.type === 'pump').length})
              </button>
            </div>

            {/* Flood Strain Simulation Trigger */}
            <button
              onClick={handleSimulateFloodStrain}
              className="bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-bold text-xs px-3 py-1.5 rounded-lg transition flex items-center space-x-1.5 cursor-pointer shadow"
              title="Simulate random engine strain or debris clog event"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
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
                      ? 'bg-zinc-950 border-zinc-800'
                      : isMaint
                      ? 'bg-zinc-950 border-amber-800/80 ring-1 ring-amber-500/20'
                      : 'bg-zinc-950 border-red-500/80 ring-1 ring-red-500/30 animate-pulse'
                  }`}
                >
                  {/* Card Header: Icon, Title & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${
                          isBoat
                            ? 'bg-zinc-900 text-red-400 border-zinc-800'
                            : 'bg-zinc-900 text-zinc-300 border-zinc-800'
                        }`}
                      >
                        {isBoat ? <Anchor className="w-3.5 h-3.5" /> : <Droplets className="w-3.5 h-3.5" />}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-100 leading-tight">{asset.name}</h4>
                        <span className="text-[10px] text-zinc-400">{asset.sector}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleAssetStatus(asset.id)}
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase shrink-0 cursor-pointer transition ${
                        isOp
                          ? 'bg-zinc-900 text-zinc-300 border-zinc-700 hover:bg-zinc-800'
                          : isMaint
                          ? 'bg-amber-950 text-amber-300 border-amber-800 hover:bg-amber-900'
                          : 'bg-red-950 text-red-400 border-red-800 hover:bg-red-900'
                      }`}
                      title="Click to cycle status (Operational -> Maintenance -> Failed)"
                    >
                      {isOp ? 'OPERATIONAL' : isMaint ? 'IN MAINT.' : 'FAILED'}
                    </button>
                  </div>

                  {/* Health Bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px]">
                      <span className="text-zinc-400">Asset Health Score</span>
                      <span
                        className={`font-bold ${
                          asset.healthScore > 80
                            ? 'text-zinc-200'
                            : asset.healthScore > 40
                            ? 'text-amber-400'
                            : 'text-red-400'
                        }`}
                      >
                        {asset.healthScore}%
                      </span>
                    </div>
                    <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className={`h-full transition-all duration-300 ${
                          asset.healthScore > 80
                            ? 'bg-zinc-400'
                            : asset.healthScore > 40
                            ? 'bg-amber-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${asset.healthScore}%` }}
                      />
                    </div>
                  </div>

                  {/* Telemetry snippet */}
                  <div className="bg-black p-2 rounded-lg border border-zinc-800 text-[10px] text-zinc-300 space-y-0.5">
                    <div className="text-zinc-500 font-bold uppercase text-[9px]">LIVE TELEMETRY</div>
                    <div className="truncate font-mono">{asset.telemetry}</div>
                  </div>

                  {/* Toggle Status Action Link */}
                  <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-1 border-t border-zinc-800">
                    <span>Checked {asset.lastCheck}</span>
                    <button
                      onClick={() => handleToggleAssetStatus(asset.id)}
                      className="text-red-400 hover:underline font-bold cursor-pointer"
                    >
                      Cycle Status ↻
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        {/* Asset Operational Summary Footer */}
        <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800 text-xs flex flex-col sm:flex-row items-center justify-between gap-2 text-zinc-300">
          <div className="flex items-center space-x-3">
            <span className="text-zinc-200 font-bold">
              ✓ Operational: {assets.filter((a) => a.status === 'operational').length} / {assets.length}
            </span>
            <span className="text-amber-400 font-bold">
              ⚠️ In Servicing: {assets.filter((a) => a.status === 'maintenance').length}
            </span>
            <span className="text-red-400 font-bold">
              ⛔ Failed/Stalled: {assets.filter((a) => a.status === 'failed').length}
            </span>
          </div>

          <div className="text-[11px] text-zinc-400">
            Click any asset badge to test status failover & maintenance simulation.
          </div>
        </div>
      </div>

      {/* AI Tactical Plan Output (If generated) */}
      {tacticalPlan && (
        <div className="bg-black border border-zinc-800 rounded-xl p-4 sm:p-5 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-zinc-900 rounded-xl border border-zinc-700 shrink-0">
                <Navigation className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-bold text-zinc-100">NDRF Tactical Disaster Deployment Plan</h3>
                  <span className="bg-zinc-900 text-zinc-300 border border-zinc-700 text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-red-400" />
                    <span>Gemini Tactical Planner</span>
                  </span>
                </div>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Tactical unit dispatch, aerial cargo drop corridors, and Google Maps evacuation routing.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 flex-wrap gap-2 self-start md:self-auto">
              <button
                onClick={handleDownloadTacticalPDF}
                disabled={isExportingPDF}
                className="bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 cursor-pointer shadow-sm transition"
                title="Download this NDRF Tactical Plan and Current Working Process as a structured multi-page PDF"
              >
                {isExportingPDF ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                <span>Download Tactical Plan (PDF)</span>
              </button>

              <span className="bg-red-950/80 text-red-400 border border-red-500/50 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                {tacticalPlan.sensitivity_level}
              </span>
            </div>
          </div>

          {/* Threat Assessment */}
          <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-red-400 font-mono flex items-center space-x-2">
              <Radio className="w-3.5 h-3.5" />
              <span>Tactical Threat Assessment & Estimated Rescue Horizon ({tacticalPlan.estimated_rescue_time_hrs} Hours)</span>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed font-mono">
              {tacticalPlan.threat_assessment}
            </p>
          </div>

          {/* Strategic Directives */}
          <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-200 font-mono block">
              High-Priority Strategic Recommendations
            </span>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              {tacticalPlan.ai_strategic_recommendation.map((rec, i) => (
                <li key={i} className="bg-zinc-900/80 p-2.5 rounded-lg border border-zinc-800 text-zinc-300 flex items-start space-x-2 font-mono">
                  <span className="font-bold text-red-400">{i + 1}.</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Grid: NDRF Deployments & Aerial Drop Zones */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NDRF Squad Deployments */}
            <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-red-400 font-mono flex items-center space-x-1.5">
                <Shield className="w-3.5 h-3.5" />
                <span>NDRF Tactical Rescue Deployments</span>
              </div>
              <div className="space-y-2">
                {tacticalPlan.ndrf_deployments.map((unit, idx) => (
                  <div key={idx} className="bg-zinc-900 p-2.5 rounded-lg border border-zinc-800 text-xs space-y-1 font-mono">
                    <div className="flex justify-between items-center font-bold text-zinc-200">
                      <span>{unit.unit_id} ({unit.personnel_count} Officers)</span>
                      <span className="text-[10px] text-zinc-300 bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-700">
                        ETA: T+{unit.eta_mins}m
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400">
                      <strong>Vehicle:</strong> {unit.vehicle_type}
                    </div>
                    <div className="text-[11px] text-red-400">
                      Target: {unit.target_sector} (Base: {unit.base_location.lat.toFixed(4)}, {unit.base_location.lng.toFixed(4)})
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Aerial Supply Drop Zones */}
            <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-zinc-200 font-mono flex items-center space-x-1.5">
                <Plane className="w-3.5 h-3.5 text-red-400" />
                <span>Aerial Emergency Supply Drop Corridors</span>
              </div>
              <div className="space-y-2">
                {tacticalPlan.aerial_drop_zones.map((drop, idx) => (
                  <div key={idx} className="bg-zinc-900 p-2.5 rounded-lg border border-zinc-800 text-xs space-y-1 font-mono">
                    <div className="flex justify-between items-center font-bold text-zinc-200">
                      <span>{drop.location_name}</span>
                      <span className="text-[10px] text-red-400 bg-red-950/80 px-1.5 py-0.5 rounded border border-red-500/40">
                        {drop.priority}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-300"><strong>Payload:</strong> {drop.cargo_payload}</p>
                    <div className="text-[10px] text-zinc-500">
                      Coords: Lat {drop.lat.toFixed(4)}, Lng {drop.lng.toFixed(4)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Google Maps Evacuation Corridors */}
          <div className="bg-zinc-950 p-3 sm:p-3.5 rounded-lg border border-zinc-800 space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-zinc-200 font-mono flex items-center space-x-1.5">
              <MapPin className="w-3.5 h-3.5 text-red-400" />
              <span>Evacuation Route Links (Google Maps Direct Navigation)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
              {tacticalPlan.evacuation_corridors_gmap.map((corr, idx) => (
                <a
                  key={idx}
                  href={corr.gmap_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-zinc-900 hover:bg-zinc-800 p-3 rounded-lg border border-zinc-800 hover:border-red-500/50 transition flex items-center justify-between group"
                >
                  <div>
                    <div className="font-bold text-zinc-200 group-hover:text-red-400 transition">{corr.route_name}</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">{corr.status}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-red-400 transition shrink-0 ml-2" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Grid of 6 Resource Predictions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 font-mono">
        {resourceItems.map((item, idx) => {
          const Icon = item.icon;
          const pct = Math.min(100, Math.round((item.allocated / item.required) * 100));
          const isFulfilled = item.allocated >= item.required;

          return (
            <div key={idx} className="bg-black border border-zinc-800 rounded-xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <span className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded border ${
                  isFulfilled ? 'bg-zinc-900 text-zinc-300 border-zinc-700' : 'bg-red-950/80 text-red-400 border-red-500/60'
                }`}>
                  {isFulfilled ? 'OPTIMALLY STAGED' : 'CAPACITY GAP'}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-sm text-zinc-100">{item.title}</h3>
                <div className="mt-2 flex items-baseline justify-between font-mono">
                  <div>
                    <span className="text-[10px] text-zinc-500 block">AI PREDICTED NEED</span>
                    <span className="text-xl font-bold text-zinc-100">{item.required.toLocaleString()}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-zinc-500 block">STAGED & DISPATCHED</span>
                    <span className={`text-xl font-bold ${isFulfilled ? 'text-zinc-200' : 'text-red-400'}`}>
                      {item.allocated.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Fulfillment Progress Bar */}
              <div className="space-y-1 pt-2">
                <div className="flex justify-between text-[11px] font-mono text-zinc-400">
                  <span>Supply Fulfillment Coverage</span>
                  <span className={isFulfilled ? 'text-zinc-300 font-bold' : 'text-red-400 font-bold'}>{pct}%</span>
                </div>
                <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className={`h-full transition-all duration-500 ${isFulfilled ? 'bg-zinc-400' : 'bg-red-600'}`}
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
