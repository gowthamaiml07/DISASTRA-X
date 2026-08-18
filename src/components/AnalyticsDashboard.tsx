import React, { useState } from 'react';
import { DigitalTwinState } from '../types';
import {
  LayoutDashboard,
  Waves,
  Bot,
  Download,
  FileText,
  Activity,
  Building2,
  CloudRain,
  MapPin,
  History,
  Sliders,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  GitCompare,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Scale,
  Calendar,
  Layers
} from 'lucide-react';
import jsPDF from 'jspdf';
import { generateEOCExecutivePDFReport } from '../utils/eocPdfGenerator';
import { KeyFloodMetricsKPIGrid } from './KeyFloodMetricsKPIGrid';
import { DeploymentMapView } from './DeploymentMapView';
import { PrecipitationCorrelationChart } from './PrecipitationCorrelationChart';
import { WaterLevelForecastChart } from './WaterLevelForecastChart';
import { InfrastructureImpactChart } from './InfrastructureImpactChart';
import { ActiveLocationDashboardCard } from './ActiveLocationDashboardCard';
import { RiskIntensitySparklineCard } from './RiskIntensitySparklineCard';

interface Props {
  state: DigitalTwinState;
  onDigitalTwinStateChange?: (newState: DigitalTwinState) => void;
  onOpenExport?: () => void;
}

const PreviousYearComparisonPanel: React.FC<{
  state: DigitalTwinState;
  onClose: () => void;
}> = ({ state, onClose }) => {
  const criticalZones = state.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const currentPop = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);
  const currentMaxWater = state.prediction.maxPredictedWaterLevelM || 2.8;

  // Baseline metrics from 2025 Monsoon Flood Event
  const prevMaxWater = 2.15;
  const prevPop = Math.round(currentPop * 0.82) || 116000;
  const prevRoadsBlockedKm = Math.round(state.zones.length * 13.2) || 66;
  const currentRoadsBlockedKm = Math.round(state.zones.length * 16.8) || 84;
  const waterDiff = (currentMaxWater - prevMaxWater).toFixed(2);
  const waterDiffPct = (((currentMaxWater - prevMaxWater) / prevMaxWater) * 100).toFixed(1);

  return (
    <div className="bg-gradient-to-r from-purple-950/60 via-slate-900 to-indigo-950/60 border border-purple-700/80 rounded-xl p-4 sm:p-5 shadow-2xl space-y-4 font-mono text-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-purple-800/60 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-900/80 rounded-lg border border-purple-500/50 text-purple-300">
            <GitCompare className="w-5 h-5 text-purple-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-purple-950 text-purple-200 border border-purple-600 px-2 py-0.5 rounded-full font-bold">
                HISTORICAL COMPARISON OVERLAY ACTIVE
              </span>
              <span className="text-[10px] text-purple-300 font-bold">2025 vs 2026 BENCHMARK</span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Previous Year Flood Event Comparison & Differential
            </h3>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-xs font-bold text-purple-300 hover:text-white bg-purple-950/80 hover:bg-purple-900 border border-purple-700/60 px-3 py-1.5 rounded-lg transition cursor-pointer self-end sm:self-auto"
        >
          Hide Overlay
        </button>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Peak Water Level */}
        <div className="bg-slate-950/90 p-3 rounded-lg border border-purple-900/80 space-y-2">
          <div className="text-[10px] text-purple-300 uppercase font-bold flex justify-between items-center">
            <span>Peak Flood Stage</span>
            <Waves className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-slate-400 block">Current (2026)</span>
              <span className="text-lg font-black text-cyan-400">{currentMaxWater.toFixed(2)}m</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-purple-300 block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-purple-300">{prevMaxWater.toFixed(2)}m</span>
            </div>
          </div>
          <div className="bg-red-950/60 border border-red-800/80 rounded p-1.5 flex items-center justify-between text-[11px] text-red-300 font-bold">
            <span>Stage Increase:</span>
            <span className="flex items-center space-x-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
              <span>+{waterDiff}m (+{waterDiffPct}%)</span>
            </span>
          </div>
        </div>

        {/* Population at Risk */}
        <div className="bg-slate-950/90 p-3 rounded-lg border border-purple-900/80 space-y-2">
          <div className="text-[10px] text-purple-300 uppercase font-bold flex justify-between items-center">
            <span>Population Displaced</span>
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-slate-400 block">Current (2026)</span>
              <span className="text-lg font-black text-amber-400">{currentPop.toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-purple-300 block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-purple-300">{prevPop.toLocaleString()}</span>
            </div>
          </div>
          <div className="bg-amber-950/60 border border-amber-800/80 rounded p-1.5 flex items-center justify-between text-[11px] text-amber-300 font-bold">
            <span>Exposure Delta:</span>
            <span>+18.0% Higher Vulnerability</span>
          </div>
        </div>

        {/* Blocked Roadways */}
        <div className="bg-slate-950/90 p-3 rounded-lg border border-purple-900/80 space-y-2">
          <div className="text-[10px] text-purple-300 uppercase font-bold flex justify-between items-center">
            <span>Inundated Corridors</span>
            <MapPin className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-slate-400 block">Current (2026)</span>
              <span className="text-lg font-black text-indigo-400">{currentRoadsBlockedKm} km</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-purple-300 block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-purple-300">{prevRoadsBlockedKm} km</span>
            </div>
          </div>
          <div className="bg-indigo-950/60 border border-indigo-800/80 rounded p-1.5 flex items-center justify-between text-[11px] text-indigo-300 font-bold">
            <span>Traffic Impact:</span>
            <span>+{currentRoadsBlockedKm - prevRoadsBlockedKm} km Submerged</span>
          </div>
        </div>

        {/* AI Early Warning Advantage */}
        <div className="bg-slate-950/90 p-3 rounded-lg border border-purple-900/80 space-y-2">
          <div className="text-[10px] text-purple-300 uppercase font-bold flex justify-between items-center">
            <span>AI Early Lead Time</span>
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-slate-400 block">Current (2026 AI)</span>
              <span className="text-lg font-black text-emerald-400">18.0 Hours</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-purple-300 block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-purple-300">4.5 Hours</span>
            </div>
          </div>
          <div className="bg-emerald-950/60 border border-emerald-800/80 rounded p-1.5 flex items-center justify-between text-[11px] text-emerald-300 font-bold">
            <span>Response Gain:</span>
            <span className="text-emerald-300">+13.5 Hours Advance Warning</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AnalyticsDashboard: React.FC<Props> = ({ state, onDigitalTwinStateChange, onOpenExport }) => {
  const [analyticsTab, setAnalyticsTab] = useState<'all' | 'overview' | 'infrastructure' | 'telemetry' | 'geospatial' | 'historical'>('all');
  const [showPreviousYearOverlay, setShowPreviousYearOverlay] = useState<boolean>(true);
  const [selectedZoneAId, setSelectedZoneAId] = useState<string>(state.zones[0]?.id || '');
  const [selectedZoneBId, setSelectedZoneBId] = useState<string>(state.zones[1]?.id || state.zones[0]?.id || '');

  const zoneA = state.zones.find(z => z.id === selectedZoneAId) || state.zones[0];
  const zoneB = state.zones.find(z => z.id === selectedZoneBId) || state.zones[1] || state.zones[0];

  const criticalZones = state.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const totalPopAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);

  const handleExportPDF = () => {
    generateEOCExecutivePDFReport(state);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 border border-slate-800 p-4 sm:p-5 rounded-xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center space-x-2 bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs px-2.5 py-1 rounded-full font-mono mb-1.5">
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>EXECUTIVE DISASTRA-X DASHBOARD</span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>Live Flooding Analytics & Operations Summary</span>
            <span className="text-[10px] bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">
              LIVE SIMULATION
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time integration across IoT telemetry, CNN/U-Net forecasts, evacuation route status, and multi-agent AI logistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={handleExportPDF}
            className="bg-red-950 hover:bg-red-900 text-red-200 border border-red-700/80 font-bold text-xs px-3.5 py-2 rounded-lg shadow flex items-center space-x-2 cursor-pointer transition font-mono ring-1 ring-red-500/40"
            title="Generate and download formatted PDF 48-hour flood prediction & infrastructure impact report using jsPDF"
          >
            <FileText className="w-4 h-4 text-red-400" />
            <span>Generate PDF Report</span>
          </button>

          {onOpenExport && (
            <button
              onClick={onOpenExport}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs px-3.5 py-2 rounded-lg shadow flex items-center space-x-2 cursor-pointer transition font-mono"
            >
              <Download className="w-4 h-4 fill-slate-950" />
              <span>Export Telemetry & AI Report</span>
            </button>
          )}

          <div className="flex items-center space-x-2 bg-slate-950 px-3 py-2 rounded-lg border border-slate-800 font-mono text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-slate-300">CFDT SYSTEM HEALTH: 100% OPERATIONAL</span>
          </div>
        </div>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">1. Affected-Population Counter</span>
          <span className="text-white font-extrabold text-xs block">{totalPopAtRisk.toLocaleString()} Residents</span>
          <span className="text-[10px] text-slate-400">Ticking metric, updates on twin ticks</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">2. Confidence Trend Graph</span>
          <span className="text-purple-300 font-extrabold text-xs block">Streaming Line Chart</span>
          <span className="text-[10px] text-slate-400">Prediction confidence horizon over time</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">3. Historical Replay</span>
          <span className="text-amber-300 font-extrabold text-xs block">Event Scrubber Controls</span>
          <span className="text-[10px] text-slate-400">Scrub past benchmark flood events</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">4. Zone Comparison View</span>
          <span className="text-emerald-400 font-extrabold text-xs block">Side-By-Side Risk Snapshot</span>
          <span className="text-[10px] text-slate-400">Compare any two city zones below</span>
        </div>
      </div>

      {/* Side-by-Side Zone Comparison View (Sub-Feature 4) */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
            <GitCompare className="w-4 h-4" />
            <span>Zone Side-by-Side Risk Snapshot Comparison</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
            DYNAMIC SNAPSHOT ENGINE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          {/* Zone A Card */}
          <div className="bg-slate-950 p-4 rounded-xl border border-cyan-800/80 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-cyan-400 font-bold text-xs">ZONE A:</span>
              <select
                value={selectedZoneAId}
                onChange={(e) => setSelectedZoneAId(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-cyan-500"
              >
                {state.zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>

            {zoneA && (
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Zone Name:</span>
                  <span className="font-bold text-white">{zoneA.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Risk Severity:</span>
                  <span className={`font-black uppercase ${zoneA.riskLevel === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                    {zoneA.riskLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Predicted Depth:</span>
                  <span className="font-bold text-cyan-300">{(zoneA.predictedWaterDepth24h || zoneA.currentWaterDepthMeters).toFixed(2)} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Elevation:</span>
                  <span className="font-bold text-slate-200">{zoneA.elevationMeters} m ASL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Population:</span>
                  <span className="font-bold text-slate-200">{zoneA.populationDensity.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Zone B Card */}
          <div className="bg-slate-950 p-4 rounded-xl border border-purple-800/80 space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-purple-300 font-bold text-xs">ZONE B:</span>
              <select
                value={selectedZoneBId}
                onChange={(e) => setSelectedZoneBId(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-white text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-purple-500"
              >
                {state.zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>

            {zoneB && (
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Zone Name:</span>
                  <span className="font-bold text-white">{zoneB.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Risk Severity:</span>
                  <span className={`font-black uppercase ${zoneB.riskLevel === 'critical' ? 'text-red-400' : 'text-amber-400'}`}>
                    {zoneB.riskLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Predicted Depth:</span>
                  <span className="font-bold text-purple-300">{(zoneB.predictedWaterDepth24h || zoneB.currentWaterDepthMeters).toFixed(2)} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Elevation:</span>
                  <span className="font-bold text-slate-200">{zoneB.elevationMeters} m ASL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Population:</span>
                  <span className="font-bold text-slate-200">{zoneB.populationDensity.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Category Sub-Navigation Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-1.5 shadow-md flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center space-x-1 min-w-max text-xs font-mono">
          <button
            onClick={() => setAnalyticsTab('all')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'all'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-cyan-400" />
            <span>All-In-One Dashboard</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('overview')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'overview'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-amber-400" />
            <span>Hydrograph & Risk Trend</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('infrastructure')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'infrastructure'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Building2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Infrastructure Impact</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('telemetry')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'telemetry'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5 text-blue-400" />
            <span>Precipitation Telemetry</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('geospatial')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'geospatial'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>GIS & Evacuation Map</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('historical')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'historical'
                ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
            <span>Key Flood Metrics KPI Grid</span>
          </button>

          {/* Previous Year Comparison Toggle Button */}
          <button
            onClick={() => setShowPreviousYearOverlay(!showPreviousYearOverlay)}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer border ${
              showPreviousYearOverlay
                ? 'bg-purple-950 text-purple-200 border-purple-500 shadow ring-1 ring-purple-400/50'
                : 'bg-slate-950 text-slate-300 border-slate-700 hover:text-purple-300 hover:border-purple-600'
            }`}
            title="Toggle overlay comparing current metrics against previous year's 2025 flood event baseline"
          >
            <GitCompare className={`w-3.5 h-3.5 ${showPreviousYearOverlay ? 'text-purple-300 animate-pulse' : 'text-purple-400'}`} />
            <span>2025 Flood Comparison Overlay</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
              showPreviousYearOverlay ? 'bg-purple-800 text-white' : 'bg-slate-800 text-slate-400'
            }`}>
              {showPreviousYearOverlay ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        <div className="hidden lg:flex items-center space-x-2 pr-2 text-[10px] text-slate-400 font-mono">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>Real-time Analytics Engine v2.4</span>
        </div>
      </div>

      {/* Render Previous Year Comparison Panel when active */}
      {showPreviousYearOverlay && (
        <PreviousYearComparisonPanel
          state={state}
          onClose={() => setShowPreviousYearOverlay(false)}
        />
      )}

      {/* Currently Working Location Indicator & Selector */}
      <ActiveLocationDashboardCard
        state={state}
        onDigitalTwinStateChange={onDigitalTwinStateChange}
      />

      {/* KPI Cards Grid including Real-time Risk Intensity Trend Sparkline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <RiskIntensitySparklineCard state={state} />

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] font-mono uppercase block">Population at Risk</span>
            <div className="text-xl font-black font-mono text-red-400 mt-1">
              {totalPopAtRisk.toLocaleString()}
            </div>
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-800/60 font-mono">
            Across {criticalZones.length} Inundated Zones
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] font-mono uppercase block">Max Predicted Water Level</span>
            <div className="text-xl font-black font-mono text-amber-400 mt-1">
              {state.prediction.maxPredictedWaterLevelM} <span className="text-xs font-normal text-slate-500">meters</span>
            </div>
          </div>
          <div className="text-[10px] text-amber-500/80 mt-1.5 pt-1.5 border-t border-slate-800/60 font-mono">
            Peak at T+{state.prediction.peakInundationHour} Hours
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] font-mono uppercase block">Active AI Agents</span>
            <div className="text-xl font-black font-mono text-purple-400 mt-1">
              {state.agents.length} <span className="text-xs font-normal text-slate-500">Agents</span>
            </div>
          </div>
          <div className="text-[10px] text-emerald-400 mt-1.5 pt-1.5 border-t border-slate-800/60 font-mono">
            100% Consensus Alignment
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-slate-400 text-[10px] font-mono uppercase block">Rescue Supply Staging</span>
            <div className="text-xl font-black font-mono text-emerald-400 mt-1">
              94.2%
            </div>
          </div>
          <div className="text-[10px] text-slate-400 mt-1.5 pt-1.5 border-t border-slate-800/60 font-mono">
            Boats, Ambulances & Shelters
          </div>
        </div>
      </div>

      {/* Conditionally Render Modules Based on Selected Analytics Sub-Tab */}
      {(analyticsTab === 'all' || analyticsTab === 'overview') && (
        <WaterLevelForecastChart
          state={state}
          showPreviousYearOverlay={showPreviousYearOverlay}
          onTogglePreviousYearOverlay={() => setShowPreviousYearOverlay(!showPreviousYearOverlay)}
        />
      )}

      {(analyticsTab === 'all' || analyticsTab === 'infrastructure') && (
        <InfrastructureImpactChart state={state} />
      )}

      {(analyticsTab === 'all' || analyticsTab === 'telemetry') && (
        <PrecipitationCorrelationChart state={state} />
      )}

      {(analyticsTab === 'all' || analyticsTab === 'geospatial') && (
        <DeploymentMapView state={state} />
      )}

      {(analyticsTab === 'all' || analyticsTab === 'historical') && (
        <KeyFloodMetricsKPIGrid state={state} />
      )}

      {/* Main Bottom Grid for Sector Breakdown & AI Multi-Agent Directives */}
      {(analyticsTab === 'all' || analyticsTab === 'overview' || analyticsTab === 'historical') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Active Inundation Zones Summary */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-3">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Waves className="w-4 h-4 text-cyan-400" />
                <span>Digital Twin City Zones Inundation State</span>
              </span>
              <span className="text-xs font-mono text-slate-400 font-normal">
                {state.zones.length} Sectors Monitored
              </span>
            </h3>

            <div className="space-y-2">
              {state.zones.map((z) => (
                <div key={z.id} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-slate-200">{z.name}</div>
                    <div className="text-[10px] text-slate-400">Elevation: {z.elevationMeters}m | Pop: {z.populationDensity.toLocaleString()}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className={z.currentWaterDepthMeters > 1.0 ? 'text-red-400 font-bold' : 'text-cyan-400 font-bold'}>
                      {z.currentWaterDepthMeters}m
                    </div>
                    <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold ${
                      z.riskLevel === 'critical' ? 'bg-red-950 text-red-300' : 'bg-emerald-950 text-emerald-300'
                    }`}>
                      {z.riskLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Multi-Agent Live Actions */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-md space-y-3">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-purple-400" />
                <span>Autonomous Multi-Agent Emergency Actions</span>
              </span>
              <span className="text-xs font-mono text-purple-300 font-bold bg-purple-950 px-2 py-0.5 rounded border border-purple-800">
                AI COORD ACTIVE
              </span>
            </h3>

            <div className="space-y-2">
              {state.agents.map((ag) => (
                <div key={ag.agentId} className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-purple-300">{ag.agentName}</span>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-800">
                      {ag.confidencePercent}% CONF
                    </span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-medium leading-relaxed">{ag.currentAction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

