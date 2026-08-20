import React, { useState } from 'react';
import { PredictionRequest, PredictionResult, HazardType, SituationReport } from '../types';
import { PRESET_LOCATIONS } from '../data/mockHazards';
import { Cpu, Search, MapPin, AlertCircle, Clock, ShieldCheck, Activity, BarChart3, History, CheckCircle2, ChevronRight, Zap, RefreshCw, Flame, Wind, Waves, Mountain, FileText, Sparkles, Copy, Check, Download, Radio } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

/**
 * Uses Gemini API (server-side via /api/situation-report) to summarize technical flood prediction results
 * into a natural-language 'Situation Report' (SITREP) tailored for emergency responders.
 */
export async function generateSituationReport(
  prediction: PredictionResult | any
): Promise<SituationReport | null> {
  try {
    const response = await fetch('/api/situation-report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ predictionResult: prediction })
    });
    if (!response.ok) {
      throw new Error(`Server returned status ${response.status}`);
    }
    const data: SituationReport = await response.json();
    return data;
  } catch (error) {
    console.error('Failed to generate Situation Report via Gemini API:', error);
    return null;
  }
}

interface PredictionEngineProps {
  onRunPrediction: (req: PredictionRequest) => Promise<PredictionResult | null>;
  currentResult: PredictionResult | null;
  loading: boolean;
  initialLocation?: string;
  initialLat?: number;
  initialLng?: number;
}

export const PredictionEngine: React.FC<PredictionEngineProps> = ({
  onRunPrediction,
  currentResult,
  loading,
  initialLocation = 'Wayanad, Kerala, India',
  initialLat = 11.5284,
  initialLng = 76.1437
}) => {
  const [location, setLocation] = useState(initialLocation);
  const [lat, setLat] = useState<number | undefined>(initialLat);
  const [lng, setLng] = useState<number | undefined>(initialLng);
  const [timeframe, setTimeframe] = useState<number>(72);
  const [selectedHazards, setSelectedHazards] = useState<HazardType[]>([
    'earthquake', 'hurricane', 'flood', 'wildfire', 'volcano'
  ]);
  const [includeClimate, setIncludeClimate] = useState<boolean>(true);

  // Situation Report state
  const [situationReport, setSituationReport] = useState<SituationReport | null>(null);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  const handleGenerateSituationReport = async () => {
    if (!currentResult) return;
    setGeneratingReport(true);
    try {
      const report = await generateSituationReport(currentResult);
      if (report) {
        setSituationReport(report);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleCopyReport = () => {
    if (situationReport?.fullMarkdownReport) {
      copyToClipboard(situationReport.fullMarkdownReport).then(success => {
        if (success) {
          setCopiedReport(true);
          setTimeout(() => setCopiedReport(false), 2000);
        }
      });
    }
  };

  const handleDownloadReport = () => {
    if (!situationReport) return;
    const element = document.createElement("a");
    const file = new Blob([situationReport.fullMarkdownReport], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `SITREP_${situationReport.title.replace(/[^a-zA-Z0-9]/g, '_')}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const toggleHazard = (h: HazardType) => {
    if (selectedHazards.includes(h)) {
      if (selectedHazards.length > 1) {
        setSelectedHazards(selectedHazards.filter(item => item !== h));
      }
    } else {
      setSelectedHazards([...selectedHazards, h]);
    }
  };

  const handlePresetSelect = (preset: { name: string; lat: number; lng: number }) => {
    setLocation(preset.name);
    setLat(preset.lat);
    setLng(preset.lng);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!location.trim()) return;

    onRunPrediction({
      location,
      lat,
      lng,
      hazardTypes: selectedHazards,
      timeframeHours: timeframe,
      includeClimateTrends: includeClimate
    });
  };

  const getSeverityBadgeClass = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'critical':
        return 'bg-red-950 text-red-300 border-red-700';
      case 'severe':
        return 'bg-amber-950 text-amber-300 border-amber-700';
      case 'moderate':
        return 'bg-blue-950 text-blue-300 border-blue-700';
      default:
        return 'bg-emerald-950 text-emerald-300 border-emerald-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-cyan-950/80 text-cyan-400 border border-cyan-800 text-xs px-3 py-1 rounded-full font-mono mb-3">
            <Cpu className="w-3.5 h-3.5" />
            <span>AI MULTI-HAZARD PREDICTIVE ENGINE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Target Location Disaster Risk Forecasting
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Analyze localized crustal strain, atmospheric pressure drops, hydrological soil saturation, and climate anomalies using Google Gemini AI.
          </p>
        </div>

        {/* Prediction Form Input */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 relative">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Target Region / Coordinates
              </label>
              <div className="relative">
                <MapPin className="w-5 h-5 text-cyan-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Wayanad, Kerala or Chennai, Tamil Nadu"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1.5">
                Forecast Time Horizon
              </label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
              >
                <option value={24}>Next 24 Hours (Immediate)</option>
                <option value={72}>Next 72 Hours (3 Days)</option>
                <option value={168}>Next 7 Days (Weekly Outlook)</option>
                <option value={720}>Next 30 Days (Seasonal Risk)</option>
              </select>
            </div>
          </div>

          {/* Preset Buttons Quick Bar */}
          <div>
            <span className="text-xs text-slate-400 mr-2 font-medium">Quick Location Presets:</span>
            <div className="flex flex-wrap gap-1.5 mt-1">
              {PRESET_LOCATIONS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handlePresetSelect(preset)}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition cursor-pointer ${
                    location === preset.name
                      ? 'bg-cyan-900/80 border-cyan-500 text-cyan-200'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Hazard Filter Checkboxes & Submit Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-medium mr-1">Include Risks:</span>
              {[
                { id: 'earthquake', label: 'Earthquakes', icon: Mountain },
                { id: 'hurricane', label: 'Hurricanes', icon: Wind },
                { id: 'flood', label: 'Floods', icon: Waves },
                { id: 'wildfire', label: 'Wildfires', icon: Flame },
                { id: 'volcano', label: 'Volcanoes', icon: Flame }
              ].map((h) => {
                const isSelected = selectedHazards.includes(h.id as HazardType);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => toggleHazard(h.id as HazardType)}
                    className={`text-xs px-2.5 py-1 rounded-lg border flex items-center space-x-1 cursor-pointer transition ${
                      isSelected
                        ? 'bg-slate-800 border-cyan-500 text-cyan-300 font-medium'
                        : 'bg-slate-950 border-slate-800 text-slate-500 opacity-60'
                    }`}
                  >
                    <span>{h.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-cyan-950 flex items-center justify-center space-x-2 cursor-pointer transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>Computing AI Disaster Models...</span>
                </>
              ) : (
                <>
                  <Cpu className="w-4 h-4 text-white" />
                  <span>Run Deep Risk Assessment</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results Display */}
      {currentResult ? (
        <div className="space-y-6">
          {/* Executive Overview Banner */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-3">
                  <h3 className="text-xl font-bold text-white">{currentResult.location}</h3>
                  <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full border ${getSeverityBadgeClass(currentResult.overallRiskLevel)}`}>
                    {currentResult.overallRiskLevel} Risk Level
                  </span>
                  {currentResult.xaiReport && (
                    <span className="bg-cyan-950 text-cyan-300 border border-cyan-800 text-[10px] font-mono px-2.5 py-0.5 rounded-full">
                      CNN/U-Net + LSTM Powered
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Assessment Time horizon: {currentResult.timeframe}</span>
                  <span>•</span>
                  <span>Evaluated at {new Date(currentResult.timestamp).toLocaleTimeString()}</span>
                </p>
              </div>

              {/* Overall Risk Score Meter */}
              <div className="flex items-center space-x-4 bg-slate-950 p-3.5 rounded-xl border border-slate-800">
                <div className="text-right">
                  <div className="text-xs text-slate-400 font-mono uppercase">Flood Risk Index</div>
                  <div className="text-2xl font-black text-cyan-400 font-mono">
                    {currentResult.overallRiskScore}<span className="text-sm text-slate-500">/100</span>
                  </div>
                </div>
                <div className="w-12 h-12 rounded-full border-4 border-cyan-500 flex items-center justify-center bg-cyan-950/40 font-bold font-mono text-cyan-300 text-sm">
                  {currentResult.overallRiskScore}%
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-200 mt-4 leading-relaxed bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
              {currentResult.summary}
            </p>
          </div>

          {/* Emergency Responder Situation Report (Gemini AI Feature) */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/80 border border-cyan-800/60 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-lg font-extrabold text-white">Emergency Responder Situation Report (SITREP)</h3>
                  <span className="bg-cyan-950 text-cyan-300 border border-cyan-700 text-[10px] font-mono px-2.5 py-0.5 rounded-full flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Gemini AI Engine</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Summarizes technical CNN/U-Net spatial grids & LSTM hydrograph metrics into natural-language tactical directives for first responders.
                </p>
              </div>

              <button
                onClick={handleGenerateSituationReport}
                disabled={generatingReport}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-cyan-950/50 flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50 shrink-0"
              >
                {generatingReport ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" />
                    <span>Generating Natural-Language SITREP...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    <span>{situationReport ? 'Regenerate Situation Report' : 'Generate Situation Report for Responders'}</span>
                  </>
                )}
              </button>
            </div>

            {situationReport && (
              <div className="space-y-5 animate-fadeIn">
                {/* Header Bar */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-cyan-300 font-mono tracking-wide">{situationReport.title}</h4>
                    <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1 font-mono">
                      <span className="text-red-400 font-bold bg-red-950/80 px-2 py-0.5 rounded border border-red-800">
                        {situationReport.incidentLevel}
                      </span>
                      <span>•</span>
                      <span>Issued: {situationReport.timestamp}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopyReport}
                      className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                    >
                      {copiedReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{copiedReport ? 'Copied to Clipboard' : 'Copy SITREP'}</span>
                    </button>
                    <button
                      onClick={handleDownloadReport}
                      className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-slate-400" />
                      <span>Download .TXT</span>
                    </button>
                  </div>
                </div>

                {/* Executive Summary Box */}
                <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
                    <Radio className="w-3.5 h-3.5" />
                    <span>Executive Tactical Briefing</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {situationReport.executiveSummary}
                  </p>
                </div>

                {/* Tactical Threats & Directives Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Tactical Threats */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center space-x-1.5">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Immediate Operational Threats</span>
                    </div>
                    <ul className="space-y-2">
                      {situationReport.tacticalThreats.map((threat, idx) => (
                        <li key={idx} className="text-xs text-slate-300 flex items-start space-x-2 bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0"></span>
                          <span>{threat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Transit & Access Logistics */}
                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Transit & Route Logistics</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/60">
                      {situationReport.transitLogistics}
                    </p>
                    <div className="text-xs text-slate-400 font-mono pt-1">
                      <strong>Resource Staging:</strong> {situationReport.resourceStagingGuidance}
                    </div>
                  </div>
                </div>

                {/* Action Directives Table */}
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Priority First Responder Action Directives</span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-900 text-[10px] uppercase font-mono text-slate-400 border-b border-slate-800">
                        <tr>
                          <th className="p-2.5">Timeline Phase</th>
                          <th className="p-2.5">Priority</th>
                          <th className="p-2.5">Target Unit</th>
                          <th className="p-2.5">Action Directive</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {situationReport.responderDirectives.map((dir, idx) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="p-2.5 font-mono text-cyan-300 whitespace-nowrap">{dir.phase}</td>
                            <td className="p-2.5 whitespace-nowrap">
                              <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded ${
                                dir.priority.toLowerCase().includes('critical') ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-amber-950 text-amber-300 border border-amber-800'
                              }`}>
                                {dir.priority}
                              </span>
                            </td>
                            <td className="p-2.5 font-bold text-slate-200 whitespace-nowrap">{dir.unitTarget}</td>
                            <td className="p-2.5 text-slate-300">{dir.actionItem}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Explainable AI (XAI) & Model Justification (Document Requirement) */}
          {currentResult.xaiReport && (
            <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/60 border border-indigo-900/60 rounded-2xl p-6 shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-base font-bold text-white">Explainable AI (XAI) Feature Importance & Decision Rationale</h3>
                </div>
                <span className="text-xs font-mono text-indigo-300 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full">
                  Model Confidence: {currentResult.xaiReport.overallConfidenceScore}%
                </span>
              </div>

              {/* Feature Importance SHAP Weights */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                  SHAP / Feature Importance Weights (CNN/U-Net + LSTM Spatial-Temporal Decomposition)
                </h4>
                <div className="space-y-3">
                  {currentResult.xaiReport.featureImportances.map((feat, idx) => (
                    <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-200">{feat.feature}</span>
                        <div className="flex items-center space-x-2">
                          <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                            feat.impactDirection.includes('Increases') ? 'bg-red-950 text-red-300 border border-red-800' : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          }`}>
                            {feat.impactDirection}
                          </span>
                          <span className="font-mono font-black text-cyan-400">{feat.weightPercent}% Weight</span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500"
                          style={{ width: `${feat.weightPercent * 2}%` }}
                        ></div>
                      </div>

                      <p className="text-[11px] text-slate-400 mt-1">{feat.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Decision Justification Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-cyan-400 uppercase tracking-wider block text-[10px]">Flood Severity Rationale</span>
                  <p className="text-slate-300 leading-relaxed">{currentResult.xaiReport.decisionJustification.floodSeverityReasoning}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider block text-[10px]">Evacuation Route Rationale</span>
                  <p className="text-slate-300 leading-relaxed">{currentResult.xaiReport.decisionJustification.evacuationRouteReasoning}</p>
                </div>
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-amber-400 uppercase tracking-wider block text-[10px]">Resource Allocation Rationale</span>
                  <p className="text-slate-300 leading-relaxed">{currentResult.xaiReport.decisionJustification.resourceAllocationReasoning}</p>
                </div>
              </div>

              {/* Counterfactual Analysis */}
              <div className="bg-indigo-950/40 border border-indigo-800/80 p-4 rounded-xl text-xs space-y-1">
                <span className="font-bold text-indigo-300 font-mono uppercase tracking-wider block text-[10px]">Counterfactual What-If Reasoning</span>
                <p className="text-indigo-100 italic">"{currentResult.xaiReport.counterfactualAnalysis}"</p>
              </div>
            </div>
          )}

          {/* City Flooding Digital Twin (CFDT) Grid Simulation */}
          {currentResult.digitalTwin && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Waves className="w-5 h-5 text-cyan-400" />
                  <span>City Flooding Digital Twin (CFDT) Spatial Inundation Grid</span>
                </h3>
                <span className="text-xs font-mono text-cyan-400">
                  Peak Hydrograph Inundation: T+{currentResult.digitalTwin.projectedPeakInundationHours}h
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">River Stage Gauge</span>
                  <span className="font-mono font-bold text-cyan-400 text-lg">{currentResult.digitalTwin.riverGaugeMeters} m</span>
                  <span className="text-[10px] text-slate-500 block">Threshold: {currentResult.digitalTwin.riverThresholdMeters} m</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Inundation Coverage</span>
                  <span className="font-mono font-bold text-amber-400 text-lg">{currentResult.digitalTwin.inundationAreaSqKm} sq km</span>
                  <span className="text-[10px] text-slate-500 block">24h Rain: {currentResult.digitalTwin.rainfall24hMm} mm</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Soil Saturation</span>
                  <span className="font-mono font-bold text-blue-400 text-lg">{currentResult.digitalTwin.soilMoisturePercent}%</span>
                  <span className="text-[10px] text-slate-500 block">Immediate Runoff</span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Affected Population</span>
                  <span className="font-mono font-bold text-red-400 text-lg">{currentResult.digitalTwin.affectedPopulation.toLocaleString()}</span>
                  <span className="text-[10px] text-slate-500 block">High Priority Evacuation</span>
                </div>
              </div>

              {/* Spatial Elevation & Water Depth Cells */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {currentResult.digitalTwin.gridCells.map((cell) => {
                  const isSubmerged = cell.riskStatus === 'Submerged';
                  const isHighRisk = cell.riskStatus === 'High Risk';
                  return (
                    <div
                      key={cell.id}
                      className={`p-4 rounded-xl border space-y-2 ${
                        isSubmerged
                          ? 'bg-red-950/40 border-red-800/80 text-red-200'
                          : isHighRisk
                          ? 'bg-amber-950/40 border-amber-800/80 text-amber-200'
                          : 'bg-slate-950 border-slate-800 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{cell.zoneName}</span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          isSubmerged ? 'bg-red-900 text-red-200 border-red-700' : 'bg-slate-900 text-slate-300 border-slate-700'
                        }`}>
                          {cell.riskStatus}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-400">Elevation: {cell.elevationMeters}m</span>
                        <span className="font-bold text-cyan-300">Depth: {cell.floodDepthMeters}m</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Multi-Agent AI Coordination & Automated Resource Prediction */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Multi-Agent AI System */}
            {currentResult.multiAgentState && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2 pb-2 border-b border-slate-800">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span>Multi-Agent AI Coordination Engine</span>
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Rescue Agent</span>
                      <span className="text-emerald-400 font-mono">{currentResult.multiAgentState.rescueAgent.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{currentResult.multiAgentState.rescueAgent.currentDirective}</div>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Hospital Agent</span>
                      <span className="text-amber-400 font-mono">{currentResult.multiAgentState.hospitalAgent.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{currentResult.multiAgentState.hospitalAgent.currentDirective}</div>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Traffic Control Agent</span>
                      <span className="text-cyan-400 font-mono">{currentResult.multiAgentState.trafficAgent.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{currentResult.multiAgentState.trafficAgent.currentDirective}</div>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>Resource Manager Agent</span>
                      <span className="text-indigo-400 font-mono">{currentResult.multiAgentState.resourceManagerAgent.status}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{currentResult.multiAgentState.resourceManagerAgent.currentDirective}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Automated Rescue Resource Allocation */}
            {currentResult.resourceNeeds && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2 pb-2 border-b border-slate-800">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Automated Emergency Resource Needs Prediction</span>
                </h3>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Rescue Boats</span>
                    <span className="text-xl font-bold font-mono text-cyan-400">{currentResult.resourceNeeds.rescueBoats} Units</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Ambulances</span>
                    <span className="text-xl font-bold font-mono text-amber-400">{currentResult.resourceNeeds.ambulances} Units</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">High Ground Shelters</span>
                    <span className="text-xl font-bold font-mono text-emerald-400">{currentResult.resourceNeeds.highGroundSheltersNeeded} Active</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Search & Rescue Teams</span>
                    <span className="text-xl font-bold font-mono text-indigo-400">{currentResult.resourceNeeds.searchAndRescueTeams} Teams</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Heavy Water Pumps</span>
                    <span className="text-xl font-bold font-mono text-blue-400">{currentResult.resourceNeeds.waterPumpsHeavyDuty} Units</span>
                  </div>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Emergency Rations</span>
                    <span className="text-xl font-bold font-mono text-purple-400">{currentResult.resourceNeeds.emergencyRationsKg} kg</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Hazard Breakdown Grid */}
          <div>
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4">
              <AlertCircle className="w-5 h-5 text-amber-400" />
              <span>Multi-Hazard Impact Analysis</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentResult.hazardsBreakdown.map((item, idx) => {
                const severityClass = getSeverityBadgeClass(item.severity);
                return (
                  <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="capitalize font-bold text-base text-white">{item.type} Risk</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${severityClass}`}>
                          {item.severity}
                        </span>
                      </div>
                      <div className="font-mono text-sm font-bold text-amber-400">
                        {item.likelihoodPercent}% Likelihood
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Estimated Onset</span>
                        <span className="font-mono font-bold text-slate-200">{item.estimatedOnset}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Affected Radius</span>
                        <span className="font-mono font-bold text-slate-200">{item.impactRadiusKm} km</span>
                      </div>
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-slate-300 block mb-1">Key Driver Factors:</span>
                      <ul className="space-y-1">
                        {item.keyDriverFactors.map((df, i) => (
                          <li key={i} className="text-xs text-slate-400 flex items-start space-x-1.5">
                            <span className="text-cyan-400 mt-0.5">•</span>
                            <span>{df}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-slate-300 block mb-1">Cascading Risks:</span>
                      <div className="flex flex-wrap gap-1">
                        {item.cascadingRisks.map((cr, i) => (
                          <span key={i} className="text-[10px] bg-red-950/60 text-red-300 border border-red-900/50 px-2 py-0.5 rounded">
                            {cr}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Environmental Telemetry & Infrastructure Risk Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Environmental Factors */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-3 pb-2 border-b border-slate-800">
                <Activity className="w-4 h-4 text-cyan-400" />
                <span>Environmental Anomaly Parameters</span>
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Barometric Pressure Trend</span>
                  <span className="font-mono font-bold text-slate-200">{currentResult.environmentalFactors.barometricTrend}</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Seismic Anomaly Score</span>
                  <span className="font-mono font-bold text-amber-400">{currentResult.environmentalFactors.seismicAnomalyScore} / 10</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Soil Saturation Level</span>
                  <span className="font-mono font-bold text-cyan-400">{currentResult.environmentalFactors.soilSaturation}%</span>
                </div>
                <div className="flex items-center justify-between p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                  <span className="text-slate-400">Sea Surface Temperature Anomaly</span>
                  <span className="font-mono font-bold text-red-400">+{currentResult.environmentalFactors.seaSurfaceAnomalyC}°C</span>
                </div>
              </div>
            </div>

            {/* Critical Infrastructure Vulnerabilities */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2 mb-3 pb-2 border-b border-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Critical Infrastructure Vulnerabilities</span>
              </h3>

              <div className="space-y-2 text-xs">
                {currentResult.infrastructureVulnerabilities.map((iv, idx) => (
                  <div key={idx} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800">
                    <div className="flex items-center justify-between font-semibold">
                      <span className="text-slate-200">{iv.sector}</span>
                      <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-800 px-2 py-0.5 rounded">
                        {iv.riskLevel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1">{iv.details}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Actionable Response Recommendations */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4">
              <Zap className="w-5 h-5 text-cyan-400" />
              <span>Prioritized Disaster Preparedness Directives</span>
            </h3>

            <div className="space-y-3">
              {currentResult.actionableRecommendations.map((rec, idx) => (
                <div key={idx} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 flex items-start space-x-3">
                  <div className={`px-2.5 py-1 rounded text-xs font-bold font-mono shrink-0 ${
                    rec.priority === 'Immediate' ? 'bg-red-900 text-red-200' : 'bg-amber-900 text-amber-200'
                  }`}>
                    {rec.priority} ({rec.phase})
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-slate-200">{rec.action}</p>
                    <span className="text-[10px] text-slate-500 font-mono mt-1 block">
                      Target Authority: {rec.targetAudience}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Historical Disaster Pattern Matching */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4">
              <History className="w-5 h-5 text-indigo-400" />
              <span>Historical Disaster Pattern Comparison</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase text-[10px]">
                    <th className="py-2.5 px-3">Historical Event</th>
                    <th className="py-2.5 px-3">Year</th>
                    <th className="py-2.5 px-3">Pattern Match</th>
                    <th className="py-2.5 px-3">Key Structural Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {currentResult.historicalMatches.map((hm, idx) => (
                    <tr key={idx} className="hover:bg-slate-950/40">
                      <td className="py-3 px-3 font-semibold text-slate-200">{hm.eventName}</td>
                      <td className="py-3 px-3 font-mono text-slate-400">{hm.year}</td>
                      <td className="py-3 px-3 font-mono font-bold text-cyan-400">{hm.similarityPercent}% Match</td>
                      <td className="py-3 px-3 text-slate-400">{hm.keyDifference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Cpu className="w-10 h-10 text-cyan-500 mx-auto opacity-80 animate-pulse" />
          <p className="text-sm font-medium text-slate-200">No Disaster Risk Assessment Generated Yet</p>
          <p className="text-xs max-w-md mx-auto">
            Select a target location above and click "Run Deep Risk Assessment" to execute real-time AI forecasting.
          </p>
        </div>
      )}
    </div>
  );
};
