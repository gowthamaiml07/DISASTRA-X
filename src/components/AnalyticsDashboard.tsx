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
  currentTheme?: string;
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
    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-4 sm:p-5 shadow-lg space-y-4 font-mono text-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#D8E0EA] dark:border-[#334155] pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-50 dark:bg-red-950/60 rounded-lg border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400">
            <GitCompare className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs bg-red-50 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-500/50 px-2 py-0.5 rounded-full font-bold">
                HISTORICAL COMPARISON OVERLAY ACTIVE
              </span>
              <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] font-bold">2025 vs 2026 BENCHMARK</span>
            </div>
            <h3 className="text-base font-bold text-[#172033] dark:text-[#F1F5F9] mt-1">
              Previous Year Flood Event Comparison & Differential
            </h3>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-xs font-bold text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-[#F1F5F9] bg-[#F8FAFC] dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] px-3 py-1.5 rounded-lg transition cursor-pointer self-end sm:self-auto"
        >
          Hide Overlay
        </button>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Peak Water Level */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] uppercase font-bold flex justify-between items-center">
            <span>Peak Flood Stage</span>
            <Waves className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Current (2026)</span>
              <span className="text-lg font-black text-red-600 dark:text-red-400">{currentMaxWater.toFixed(2)}m</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-[#172033] dark:text-slate-200">{prevMaxWater.toFixed(2)}m</span>
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-500/50 rounded p-1.5 flex items-center justify-between text-[11px] text-red-700 dark:text-red-400 font-bold">
            <span>Stage Increase:</span>
            <span className="flex items-center space-x-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              <span>+{waterDiff}m (+{waterDiffPct}%)</span>
            </span>
          </div>
        </div>

        {/* Population at Risk */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] uppercase font-bold flex justify-between items-center">
            <span>Population Displaced</span>
            <Building2 className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Current (2026)</span>
              <span className="text-lg font-black text-[#172033] dark:text-[#F1F5F9]">{currentPop.toLocaleString()}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-[#475569] dark:text-[#CBD5E1]">{prevPop.toLocaleString()}</span>
            </div>
          </div>
          <div className="bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 rounded p-1.5 flex items-center justify-between text-[11px] text-amber-800 dark:text-amber-300 font-bold">
            <span>Exposure Delta:</span>
            <span className="text-red-600 dark:text-red-400">+18.0% Vulnerability</span>
          </div>
        </div>

        {/* Blocked Roadways */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] uppercase font-bold flex justify-between items-center">
            <span>Inundated Corridors</span>
            <MapPin className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Current (2026)</span>
              <span className="text-lg font-black text-[#172033] dark:text-[#F1F5F9]">{currentRoadsBlockedKm} km</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-[#475569] dark:text-[#CBD5E1]">{prevRoadsBlockedKm} km</span>
            </div>
          </div>
          <div className="bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 rounded p-1.5 flex items-center justify-between text-[11px] text-red-700 dark:text-red-400 font-bold">
            <span>Traffic Impact:</span>
            <span className="text-red-600 dark:text-red-400">+{currentRoadsBlockedKm - prevRoadsBlockedKm} km Submerged</span>
          </div>
        </div>

        {/* AI Early Warning Advantage */}
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-2">
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] uppercase font-bold flex justify-between items-center">
            <span>AI Early Lead Time</span>
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="flex justify-between items-baseline">
            <div>
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Current (2026 AI)</span>
              <span className="text-lg font-black text-blue-600 dark:text-blue-400">18.0 Hours</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-[#64748B] dark:text-[#94A3B8] block">Prev. Year (2025)</span>
              <span className="text-base font-bold text-[#475569] dark:text-[#CBD5E1]">4.5 Hours</span>
            </div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 rounded p-1.5 flex items-center justify-between text-[11px] text-blue-700 dark:text-blue-300 font-bold">
            <span>Response Gain:</span>
            <span className="text-[#172033] dark:text-slate-200">+13.5 Hours Advance Warning</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AnalyticsDashboard: React.FC<Props> = ({ state, onDigitalTwinStateChange, onOpenExport, currentTheme }) => {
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-xs px-3 py-1 rounded-full font-mono font-semibold">
            <LayoutDashboard className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="tracking-wide">SYS.EOC // OPERATIONS SUMMARY</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#172033] dark:text-[#F1F5F9] flex flex-wrap items-center gap-2.5 tracking-tight">
            <span>Executive Disaster Intelligence & Telemetry Analytics</span>
            <span className="text-xs bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-500/50 px-2.5 py-0.5 rounded-full font-mono font-bold animate-pulse">
              LIVE SIMULATION
            </span>
          </h1>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] font-normal leading-relaxed max-w-3xl">
            Real-time multi-sensor integration across IoT telemetry, CNN/U-Net forecasts, evacuation route status, and multi-agent rescue logistics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center">
          <button
            onClick={handleExportPDF}
            className="h-10 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center space-x-2 cursor-pointer transition shadow-md"
            title="Generate and download formatted PDF 48-hour flood prediction & infrastructure impact report using jsPDF"
          >
            <FileText className="w-4 h-4 text-white" />
            <span>Generate EOC PDF</span>
          </button>

          {onOpenExport && (
            <button
              onClick={onOpenExport}
              className="h-10 px-4 bg-[#F8FAFC] dark:bg-[#1B2A40] hover:bg-slate-100 dark:hover:bg-slate-700 text-[#172033] dark:text-[#F1F5F9] border border-[#D8E0EA] dark:border-[#334155] font-semibold text-xs rounded-xl shadow flex items-center space-x-2 cursor-pointer transition"
            >
              <Download className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Export Telemetry</span>
            </button>
          )}

          <div className="h-10 flex items-center space-x-2 bg-[#F8FAFC] dark:bg-[#1B2A40] px-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] font-mono text-xs text-[#172033] dark:text-[#F1F5F9]">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-bold text-xs text-emerald-700 dark:text-emerald-400">HEALTH: 100% OPERATIONAL</span>
          </div>
        </div>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-red-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">METRIC 01 // CITIZENS</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800">
              AT RISK
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-black text-xs block tracking-tight">{totalPopAtRisk.toLocaleString()} Residents</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Continuous census exposure calculation across affected zones.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-blue-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">METRIC 02 // NEURAL</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
              STREAMING
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-black text-xs block tracking-tight">Confidence Trend Horizon</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Ensemble model confidence variance across prediction timeline.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-amber-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">METRIC 03 // ARCHIVE</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              2025 BASELINE
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-black text-xs block tracking-tight">Historical Benchmark Replay</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Scrub past benchmark inundation levels to measure resilience.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-emerald-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">METRIC 04 // DELTA</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              PAIRWISE
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-black text-xs block tracking-tight">Zone Comparative Snapshot</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Side-by-side differential telemetry comparing critical sectors.</span>
          </div>
        </div>
      </div>

      {/* Side-by-Side Zone Comparison View (Sub-Feature 4) */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-5 rounded-2xl shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#D8E0EA] dark:border-[#334155] pb-3">
          <div className="flex items-center space-x-2 text-[#172033] dark:text-[#F1F5F9] font-bold text-sm">
            <GitCompare className="w-4 h-4 text-red-600 dark:text-red-400" />
            <span>Zone Side-by-Side Risk Snapshot Comparison</span>
          </div>
          <span className="text-[10px] font-mono text-[#475569] dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#1B2A40] px-2 py-0.5 rounded border border-[#D8E0EA] dark:border-[#334155]">
            DYNAMIC SNAPSHOT ENGINE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          {/* Zone A Card */}
          <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-red-600 dark:text-red-400 font-bold text-xs">ZONE A:</span>
              <select
                value={selectedZoneAId}
                onChange={(e) => setSelectedZoneAId(e.target.value)}
                className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-[#F1F5F9] text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {state.zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>

            {zoneA && (
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Zone Name:</span>
                  <span className="font-bold text-[#172033] dark:text-[#F1F5F9]">{zoneA.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Risk Severity:</span>
                  <span className={`font-black uppercase ${zoneA.riskLevel === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {zoneA.riskLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Predicted Depth:</span>
                  <span className="font-bold text-red-600 dark:text-red-400">{(zoneA.predictedWaterDepth24h || zoneA.currentWaterDepthMeters).toFixed(2)} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Elevation:</span>
                  <span className="font-bold text-[#172033] dark:text-slate-200">{zoneA.elevationMeters} m ASL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Population:</span>
                  <span className="font-bold text-[#172033] dark:text-slate-200">{zoneA.populationDensity.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>

          {/* Zone B Card */}
          <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-blue-600 dark:text-blue-400 font-bold text-xs">ZONE B:</span>
              <select
                value={selectedZoneBId}
                onChange={(e) => setSelectedZoneBId(e.target.value)}
                className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-[#F1F5F9] text-xs px-2.5 py-1 rounded-lg focus:outline-none focus:border-blue-500"
              >
                {state.zones.map((z) => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>

            {zoneB && (
              <div className="space-y-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Zone Name:</span>
                  <span className="font-bold text-[#172033] dark:text-[#F1F5F9]">{zoneB.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Risk Severity:</span>
                  <span className={`font-black uppercase ${zoneB.riskLevel === 'critical' ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                    {zoneB.riskLevel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Predicted Depth:</span>
                  <span className="font-bold text-red-600 dark:text-red-400">{(zoneB.predictedWaterDepth24h || zoneB.currentWaterDepthMeters).toFixed(2)} m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Elevation:</span>
                  <span className="font-bold text-[#172033] dark:text-slate-200">{zoneB.elevationMeters} m ASL</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569] dark:text-[#CBD5E1]">Population:</span>
                  <span className="font-bold text-[#172033] dark:text-slate-200">{zoneB.populationDensity.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Analytics Category Sub-Navigation Bar */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-1.5 shadow-sm flex items-center justify-between overflow-x-auto gap-2">
        <div className="flex items-center space-x-1 min-w-max text-xs font-mono">
          <button
            onClick={() => setAnalyticsTab('all')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'all'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>All-In-One Dashboard</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('overview')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'overview'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Hydrograph & Risk Trend</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('infrastructure')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'infrastructure'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Infrastructure Impact</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('telemetry')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'telemetry'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>Precipitation Telemetry</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('geospatial')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'geospatial'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>GIS & Evacuation Map</span>
          </button>

          <button
            onClick={() => setAnalyticsTab('historical')}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer ${
              analyticsTab === 'historical'
                ? 'bg-blue-600 text-white shadow'
                : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Key Flood Metrics KPI Grid</span>
          </button>

          {/* Previous Year Comparison Toggle Button */}
          <button
            onClick={() => setShowPreviousYearOverlay(!showPreviousYearOverlay)}
            className={`px-3 py-2 rounded-lg font-bold flex items-center space-x-2 transition cursor-pointer border ${
              showPreviousYearOverlay
                ? 'bg-red-50 dark:bg-red-950/80 text-red-700 dark:text-red-300 border-red-300 dark:border-red-600 shadow'
                : 'bg-[#F8FAFC] dark:bg-[#1B2A40] text-[#475569] dark:text-[#CBD5E1] border-[#D8E0EA] dark:border-[#334155] hover:text-[#172033] dark:hover:text-white'
            }`}
            title="Toggle overlay comparing current metrics against previous year's 2025 flood event baseline"
          >
            <GitCompare className={`w-3.5 h-3.5 ${showPreviousYearOverlay ? 'text-red-600 dark:text-red-400' : 'text-[#475569] dark:text-[#CBD5E1]'}`} />
            <span>2025 Flood Comparison Overlay</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
              showPreviousYearOverlay ? 'bg-red-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-[#475569] dark:text-slate-300'
            }`}>
              {showPreviousYearOverlay ? 'ON' : 'OFF'}
            </span>
          </button>
        </div>

        <div className="hidden lg:flex items-center space-x-2 pr-2 text-[10px] text-[#64748B] dark:text-[#94A3B8] font-mono">
          <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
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

        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] font-mono uppercase block">Population at Risk</span>
            <div className="text-xl font-black font-mono text-red-600 dark:text-red-400 mt-1">
              {totalPopAtRisk.toLocaleString()}
            </div>
          </div>
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] mt-1.5 pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-mono">
            Across {criticalZones.length} Inundated Zones
          </div>
        </div>

        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] font-mono uppercase block">Max Predicted Water Level</span>
            <div className="text-xl font-black font-mono text-[#172033] dark:text-[#F1F5F9] mt-1">
              {state.prediction.maxPredictedWaterLevelM} <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">meters</span>
            </div>
          </div>
          <div className="text-[10px] text-red-600 dark:text-red-400 mt-1.5 pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-mono">
            Peak at T+{state.prediction.peakInundationHour} Hours
          </div>
        </div>

        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] font-mono uppercase block">Active AI Agents</span>
            <div className="text-xl font-black font-mono text-blue-600 dark:text-blue-400 mt-1">
              {state.agents.length} <span className="text-xs font-normal text-[#64748B] dark:text-[#94A3B8]">Agents</span>
            </div>
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1.5 pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-mono">
            100% Consensus Alignment
          </div>
        </div>

        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3 sm:p-3.5 shadow-md flex flex-col justify-between">
          <div>
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] font-mono uppercase block">Rescue Supply Staging</span>
            <div className="text-xl font-black font-mono text-[#172033] dark:text-[#F1F5F9] mt-1">
              94.2%
            </div>
          </div>
          <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] mt-1.5 pt-1.5 border-t border-[#D8E0EA] dark:border-[#334155] font-mono">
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
        <DeploymentMapView state={state} currentTheme={currentTheme} />
      )}

      {(analyticsTab === 'all' || analyticsTab === 'historical') && (
        <KeyFloodMetricsKPIGrid state={state} />
      )}

      {/* Main Bottom Grid for Sector Breakdown & AI Multi-Agent Directives */}
      {(analyticsTab === 'all' || analyticsTab === 'overview' || analyticsTab === 'historical') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Active Inundation Zones Summary */}
          <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-4 shadow-md space-y-3">
            <h3 className="font-bold text-[#172033] dark:text-[#F1F5F9] text-sm sm:text-base flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Waves className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span>DISASTER-X City Zones Inundation State</span>
              </span>
              <span className="text-xs font-mono text-[#64748B] dark:text-[#94A3B8] font-normal">
                {state.zones.length} Sectors Monitored
              </span>
            </h3>

            <div className="space-y-2">
              {state.zones.map((z) => (
                <div key={z.id} className="p-2.5 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-lg border border-[#D8E0EA] dark:border-[#334155] flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#172033] dark:text-[#F1F5F9]">{z.name}</div>
                    <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1]">Elevation: {z.elevationMeters}m | Pop: {z.populationDensity.toLocaleString()}</div>
                  </div>
                  <div className="text-right font-mono">
                    <div className={z.currentWaterDepthMeters > 1.0 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-[#172033] dark:text-slate-200 font-bold'}>
                      {z.currentWaterDepthMeters}m
                    </div>
                    <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-bold ${
                      z.riskLevel === 'critical' ? 'bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-400 border border-red-300 dark:border-red-500/50' : 'bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}>
                      {z.riskLevel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Multi-Agent Live Actions */}
          <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-4 shadow-md space-y-3">
            <h3 className="font-bold text-[#172033] dark:text-[#F1F5F9] text-sm sm:text-base flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Autonomous Multi-Agent Emergency Actions</span>
              </span>
              <span className="text-xs font-mono text-blue-700 dark:text-blue-400 font-bold bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                AI COORD ACTIVE
              </span>
            </h3>

            <div className="space-y-2">
              {state.agents.map((ag) => (
                <div key={ag.agentId} className="p-2.5 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-lg border border-[#D8E0EA] dark:border-[#334155] space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-[#172033] dark:text-[#F1F5F9]">{ag.agentName}</span>
                    <span className="text-[10px] font-mono bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-1.5 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                      {ag.confidencePercent}% CONF
                    </span>
                  </div>
                  <p className="text-[#475569] dark:text-[#CBD5E1] text-[11px] font-medium leading-relaxed">{ag.currentAction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
