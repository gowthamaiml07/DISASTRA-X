import React, { useState } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  X,
  CheckCircle2,
  Database,
  Radio,
  Bot,
  Truck,
  Cpu,
  ShieldAlert,
  Sparkles,
  Layers,
  Copy,
  Check,
  Printer,
  Shield,
  Activity
} from 'lucide-react';
import jsPDF from 'jspdf';
import { DigitalTwinState } from '../types';
import { generateEOCExecutivePDFReport } from '../utils/eocPdfGenerator';
import { generateTacticalPDF, generateNDRFTacticalPDFReport } from '../utils/ndrfTacticalPdfGenerator';
import { copyToClipboard } from '../utils/clipboard';

interface DataExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  digitalTwinState: DigitalTwinState;
}

export const DataExportModal: React.FC<DataExportModalProps> = ({
  isOpen,
  onClose,
  digitalTwinState
}) => {
  const [exportFormat, setExportFormat] = useState<'json' | 'csv'>('json');
  const [includeZones, setIncludeZones] = useState(true);
  const [includeTelemetry, setIncludeTelemetry] = useState(true);
  const [includeAgents, setIncludeAgents] = useState(true);
  const [includeResources, setIncludeResources] = useState(true);
  const [includePredictions, setIncludePredictions] = useState(true);

  const [copiedToClipboard, setCopiedToClipboard] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [isGeneratingTacticalPDF, setIsGeneratingTacticalPDF] = useState(false);

  if (!isOpen) return null;

  // Generate formal structured 2-page EOC crisis report PDF for disaster response teams
  const handleGeneratePDFReport = () => {
    setIsGeneratingPDF(true);
    try {
      generateEOCExecutivePDFReport(digitalTwinState);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to generate PDF report:', err);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Generate military-grade structured 3-page NDRF Tactical Incident Action Plan PDF capturing all disaster intelligence
  const handleDownloadTacticalPDF = () => {
    setIsGeneratingTacticalPDF(true);
    try {
      generateTacticalPDF(digitalTwinState);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (err) {
      console.error('Failed to generate Tactical PDF:', err);
    } finally {
      setIsGeneratingTacticalPDF(false);
    }
  };

  const handleGenerateNDRFTacticalPDF = handleDownloadTacticalPDF;

  // Generate structured export payload
  const generateExportData = () => {
    const timestamp = new Date().toISOString();
    const payload: any = {
      exportMetadata: {
        title: 'DISASTER-X Post-Disaster Analysis Export',
        location: digitalTwinState.cityName,
        exportedAt: timestamp,
        overallRiskLevel: digitalTwinState.prediction.overallRisk,
        modelConfidence: `${digitalTwinState.prediction.aiConfidenceScore}%`,
        rainfallFactor: digitalTwinState.rainIntensityFactor,
        riverDischargeM3s: digitalTwinState.riverDischargeRate
      }
    };

    if (includePredictions) {
      payload.aiFloodPrediction = digitalTwinState.prediction;
    }

    if (includeZones) {
      payload.cityZones = digitalTwinState.zones;
    }

    if (includeTelemetry) {
      payload.telemetry = {
        weatherSensors: digitalTwinState.telemetryLog,
        soilSaturationPct: digitalTwinState.soilSaturationPercent,
        drainageCapacityPct: digitalTwinState.drainageCapacityPercent
      };
    }

    if (includeAgents) {
      payload.multiAgentAIDecisions = digitalTwinState.agents;
    }

    if (includeResources) {
      payload.resourceAllocations = {
        resources: digitalTwinState.resources,
        evacuationRoutes: digitalTwinState.routes
      };
    }

    return payload;
  };

  // Convert payload to CSV string
  const convertToCSV = (data: any) => {
    let csv = '';
    
    // Section 1: Metadata
    csv += '# DISASTER-X - DISASTER REPORT EXPORT\n';
    csv += `# Location: ${data.exportMetadata.location}\n`;
    csv += `# Export Time: ${data.exportMetadata.exportedAt}\n`;
    csv += `# Overall Risk: ${data.exportMetadata.overallRiskLevel}\n`;
    csv += `# Model Confidence: ${data.exportMetadata.modelConfidence}\n\n`;

    // Section 2: City Zones Inundation Table
    if (data.cityZones) {
      csv += '--- CITY ZONES INUNDATION & RISK TELEMETRY ---\n';
      csv += 'Zone ID,Zone Name,Risk Level,Status,Water Depth (m),Elevation (m),Population,Dewatering Pumps\n';
      data.cityZones.forEach((z: any) => {
        csv += `"${z.id}","${z.name}","${z.riskLevel}","${z.status}",${z.currentWaterDepthMeters},${z.elevationMeters},${z.populationDensity},${z.dewateringPumpsActive}\n`;
      });
      csv += '\n';
    }

    // Section 3: Telemetry Logs
    if (data.telemetry && Array.isArray(data.telemetry.weatherSensors)) {
      csv += '--- WEATHER & HYDROGRAPH SENSOR LOGS ---\n';
      csv += 'Timestamp,Rainfall (mm/hr),River Stage (m),Soil Saturation (%),Drainage Capacity (%)\n';
      data.telemetry.weatherSensors.forEach((log: any) => {
        csv += `"${log.timestamp}",${log.rainfallMmPerHour},${log.riverStageMeters},${data.telemetry.soilSaturationPct},${data.telemetry.drainageCapacityPct}\n`;
      });
      csv += '\n';
    }

    // Section 4: Multi-Agent AI Decisions
    if (data.multiAgentAIDecisions) {
      csv += '--- MULTI-AGENT AI DECISION LOGS ---\n';
      csv += 'Agent ID,Agent Name,Role,Status,Current Action,Confidence (%)\n';
      data.multiAgentAIDecisions.forEach((a: any) => {
        csv += `"${a.id}","${a.name}","${a.role}","${a.status}","${a.currentAction.replace(/"/g, '""')}",${a.confidence}\n`;
      });
      csv += '\n';
    }

    // Section 5: Evacuation Routes
    if (data.resourceAllocations && data.resourceAllocations.evacuationRoutes) {
      csv += '--- EVACUATION CORRIDORS & CAPACITY ---\n';
      csv += 'Route ID,Route Name,Status,Capacity (citizens/hr),Congestion (%),Estimated Travel (mins)\n';
      data.resourceAllocations.evacuationRoutes.forEach((r: any) => {
        csv += `"${r.id}","${r.name}","${r.status}",${r.capacityPerHour},${r.congestionLevelPct},${r.estimatedTravelTimeMins}\n`;
      });
    }

    return csv;
  };

  const exportData = generateExportData();
  const jsonString = JSON.stringify(exportData, null, 2);
  const csvString = convertToCSV(exportData);

  const handleDownload = () => {
    const isJson = exportFormat === 'json';
    const content = isJson ? jsonString : csvString;
    const mimeType = isJson ? 'application/json' : 'text/csv;charset=utf-8;';
    const dateStr = new Date().toISOString().slice(0, 10);
    const timeStr = new Date().toTimeString().slice(0, 5).replace(':', '');
    const cleanCity = digitalTwinState.cityName.replace(/[^a-zA-Z0-9]/g, '_');
    const riskTag = (digitalTwinState.prediction.overallRisk || 'CRITICAL').toUpperCase();
    const waterStage = (digitalTwinState.prediction.maxPredictedWaterLevelM || 0).toFixed(1).replace('.', 'p');
    const filename = `DISASTER_X_Live_State_${cleanCity}_${riskTag}_${waterStage}m_${dateStr}_${timeStr}.${exportFormat}`;

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 4000);
  };

  const handleCopyClipboard = () => {
    const content = exportFormat === 'json' ? jsonString : csvString;
    copyToClipboard(content).then(success => {
      if (success) {
        setCopiedToClipboard(true);
        setTimeout(() => setCopiedToClipboard(false), 3000);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-mono animate-in fade-in duration-200">
      <div className="bg-black border border-zinc-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 bg-black border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-zinc-900 text-red-400 border border-zinc-800 rounded-xl">
              <Download className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-zinc-100 flex items-center space-x-2">
                <span>Disaster Telemetry & State Export</span>
                <span className="text-[10px] bg-red-950/60 text-red-400 border border-red-500/40 px-2 py-0.5 rounded font-bold">
                  POST-DISASTER AUDIT
                </span>
              </h3>
              <p className="text-xs text-zinc-400 font-mono">
                Download structured simulation state, telemetry logs, and agent decision streams.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-zinc-900 text-zinc-400 hover:text-white rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs">
          
          {/* Format Selector & PDF Crisis Report Card */}
          <div className="space-y-3">
            {/* Executive PDF Report Card */}
            <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-zinc-900 text-red-400 border border-zinc-800 rounded-xl">
                  <FileText className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] bg-zinc-900 text-zinc-300 border border-zinc-700 px-2 py-0.5 rounded font-bold">
                      FORMAL EOC DOCUMENT
                    </span>
                    <span className="text-[10px] text-red-400 font-bold">CRISIS MANAGEMENT TEAMS</span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-0.5">
                    Generate Executive PDF Briefing Report
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5 font-mono">
                    Converts current snapshots, sector inundations, and AI directives into a downloadable PDF document.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGeneratePDFReport}
                disabled={isGeneratingPDF}
                className="w-full sm:w-auto px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-100 border border-zinc-700 font-bold rounded-xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer flex-shrink-0"
              >
                <Printer className="w-4 h-4 text-red-400" />
                <span>{isGeneratingPDF ? 'Generating PDF...' : 'Generate EOC Report'}</span>
              </button>
            </div>

            {/* NDRF Tactical Plan Document Card */}
            <div className="p-4 bg-zinc-950 border border-red-900/60 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-red-950/60 text-red-400 border border-red-800/80 rounded-xl">
                  <Shield className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded font-bold">
                      NDRF TACTICAL IAP
                    </span>
                    <span className="text-[10px] text-red-400 font-bold">CURRENT PROCESS & FUTURE DISASTER PLAN</span>
                  </div>
                  <h4 className="text-sm font-bold text-zinc-100 mt-0.5">
                    Generate NDRF Tactical Plan (PDF)
                  </h4>
                  <p className="text-[11px] text-zinc-400 mt-0.5 font-mono">
                    Structured 3-page Incident Action Plan: Analyzes live working process telemetry, sector inundations, and generates a 48h future tactical rescue & aerial drop plan.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadTacticalPDF}
                disabled={isGeneratingTacticalPDF}
                id="download-tactical-pdf-btn"
                className="w-full sm:w-auto px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-sm transition flex items-center justify-center space-x-2 cursor-pointer flex-shrink-0"
              >
                <Download className="w-4 h-4 text-white" />
                <span>{isGeneratingTacticalPDF ? 'Generating...' : 'Download Tactical PDF'}</span>
              </button>
            </div>

            <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">1. OR SELECT RAW DATA EXPORT FORMAT</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExportFormat('json')}
                className={`p-3.5 rounded-xl border flex items-center space-x-3 transition cursor-pointer text-left ${
                  exportFormat === 'json'
                    ? 'bg-zinc-900 border-red-500/70 text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <FileJson className={`w-5 h-5 ${exportFormat === 'json' ? 'text-red-400' : 'text-zinc-500'}`} />
                <div>
                  <div className="font-bold text-xs">Structured JSON Format</div>
                  <div className="text-[10px] text-zinc-500">Nested object tree with full metadata</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setExportFormat('csv')}
                className={`p-3.5 rounded-xl border flex items-center space-x-3 transition cursor-pointer text-left ${
                  exportFormat === 'csv'
                    ? 'bg-zinc-900 border-red-500/70 text-white shadow-sm'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <FileSpreadsheet className={`w-5 h-5 ${exportFormat === 'csv' ? 'text-red-400' : 'text-zinc-500'}`} />
                <div>
                  <div className="font-bold text-xs">Tabular CSV Format</div>
                  <div className="text-[10px] text-zinc-500">Excel / Pandas spreadsheet compatible</div>
                </div>
              </button>
            </div>
          </div>

          {/* Dataset Checkbox Options */}
          <div className="space-y-2">
            <span className="text-[10px] text-zinc-400 font-bold uppercase block tracking-wider">2. SELECT DATASETS TO INCLUDE</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-zinc-950 p-3.5 rounded-xl border border-zinc-800">
              <label className="flex items-center space-x-2 text-zinc-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeZones}
                  onChange={(e) => setIncludeZones(e.target.checked)}
                  className="accent-red-600 rounded cursor-pointer"
                />
                <span>City Inundation Zones</span>
              </label>

              <label className="flex items-center space-x-2 text-zinc-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeTelemetry}
                  onChange={(e) => setIncludeTelemetry(e.target.checked)}
                  className="accent-red-600 rounded cursor-pointer"
                />
                <span>Telemetry & Weather Logs</span>
              </label>

              <label className="flex items-center space-x-2 text-zinc-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAgents}
                  onChange={(e) => setIncludeAgents(e.target.checked)}
                  className="accent-red-600 rounded cursor-pointer"
                />
                <span>Multi-Agent AI Decisions</span>
              </label>

              <label className="flex items-center space-x-2 text-zinc-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeResources}
                  onChange={(e) => setIncludeResources(e.target.checked)}
                  className="accent-red-600 rounded cursor-pointer"
                />
                <span>Resource Allocations</span>
              </label>

              <label className="flex items-center space-x-2 text-zinc-300 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePredictions}
                  onChange={(e) => setIncludePredictions(e.target.checked)}
                  className="accent-red-600 rounded cursor-pointer"
                />
                <span>AI Predictions & Confidence</span>
              </label>
            </div>
          </div>

          {/* Live Code / Text Preview */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">3. EXPORT CONTENT PREVIEW ({exportFormat.toUpperCase()})</span>
              <button
                onClick={handleCopyClipboard}
                className="text-[11px] text-red-400 hover:text-red-300 flex items-center space-x-1 font-bold cursor-pointer"
              >
                {copiedToClipboard ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedToClipboard ? 'Copied!' : 'Copy to Clipboard'}</span>
              </button>
            </div>

            <div className="bg-zinc-950 p-3.5 rounded-xl border border-zinc-800 h-44 overflow-y-auto font-mono text-[11px] text-zinc-300 whitespace-pre">
              {exportFormat === 'json' ? jsonString : csvString}
            </div>
          </div>

          {downloadSuccess && (
            <div className="bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 p-3 rounded-xl flex items-center space-x-2 font-bold animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>✓ Structured export file downloaded successfully!</span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-black border-t border-zinc-800 flex items-center justify-between gap-3">
          <div className="text-[10px] text-zinc-500 font-mono">
            Export Payload Size: ~{(exportFormat === 'json' ? jsonString : csvString).length} bytes
          </div>

          <div className="flex flex-wrap items-center space-x-2">
            <button
              onClick={onClose}
              className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl transition cursor-pointer text-xs"
            >
              Cancel
            </button>

            <button
              onClick={handleDownloadTacticalPDF}
              disabled={isGeneratingTacticalPDF}
              id="footer-download-tactical-pdf-btn"
              className="px-3.5 py-2.5 bg-red-950/80 hover:bg-red-900/90 text-red-200 border border-red-700/80 font-bold rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer text-xs"
              title="Download comprehensive 3-page NDRF Tactical Incident Action Plan PDF"
            >
              <Shield className="w-3.5 h-3.5 text-red-400" />
              <span>{isGeneratingTacticalPDF ? 'Generating...' : 'Download Tactical PDF'}</span>
            </button>

            <button
              onClick={handleGeneratePDFReport}
              disabled={isGeneratingPDF}
              className="px-3.5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-700 font-bold rounded-xl shadow-sm transition flex items-center space-x-1.5 cursor-pointer text-xs"
            >
              <FileText className="w-3.5 h-3.5 text-red-400" />
              <span>{isGeneratingPDF ? 'Generating EOC...' : 'EOC Briefing (PDF)'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-sm transition flex items-center space-x-2 cursor-pointer text-xs"
            >
              <Download className="w-4 h-4" />
              <span>Download {exportFormat.toUpperCase()}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
