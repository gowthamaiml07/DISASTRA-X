import React, { useState } from 'react';
import { FloodPredictionModelOutput, SituationReport, DigitalTwinState } from '../types';
import { generateSituationReport } from './PredictionEngine';
import { Cpu, Activity, BarChart3, TrendingUp, Layers, RefreshCw, AlertTriangle, CheckCircle2, Sparkles, FileText, Copy, Check, Download, Radio, ShieldCheck, MapPin, AlertCircle } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

interface Props {
  prediction: FloodPredictionModelOutput;
  onRunPrediction: () => void;
  loading: boolean;
  digitalTwinState?: DigitalTwinState;
  onStateChange?: (newState: DigitalTwinState) => void;
}

export const AIFloodPrediction: React.FC<Props> = ({
  prediction,
  onRunPrediction,
  loading,
  digitalTwinState,
  onStateChange
}) => {
  const [modelType, setModelType] = useState<'both' | 'unet' | 'lstm'>('both');
  const [situationReport, setSituationReport] = useState<SituationReport | null>(null);
  const [generatingReport, setGeneratingReport] = useState<boolean>(false);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      const report = await generateSituationReport(prediction);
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

  const maxHydro = Math.max(...prediction.lstmHydrograph.map(h => h.predictedWaterLevel));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Header Banner */}
      <div className="bg-zinc-950 border border-zinc-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-zinc-900 text-blue-400 border border-zinc-800 text-xs px-3 py-1 rounded-full font-mono font-semibold">
            <Cpu className="w-3.5 h-3.5 text-blue-400" />
            <span className="tracking-wide">SYS.PREDICT // DEEP LEARNING PIPELINE</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-zinc-100 tracking-tight">Pre-Disaster AI Inundation Prediction Engine</h1>
          <p className="text-sm sm:text-base text-zinc-400 font-normal leading-relaxed max-w-3xl">
            Predicts river inundation depth, cloudburst runoff curves, and spatial water buildup before disaster strikes.
          </p>
        </div>

        <button
          onClick={onRunPrediction}
          disabled={loading}
          className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md flex items-center space-x-2 cursor-pointer transition disabled:opacity-50 shrink-0"
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <Sparkles className="w-4 h-4 text-white" />}
          <span>{loading ? 'Executing Neural Inference...' : 'Re-run CNN/U-Net & LSTM Model'}</span>
        </button>
      </div>

      {/* Model Selector Bar */}
      <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3 font-sans">
        <div className="flex items-center space-x-2 text-xs font-semibold text-zinc-200">
          <Layers className="w-4 h-4 text-blue-400" />
          <span>Active Deep Learning Pipeline View:</span>
        </div>

        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          <button
            onClick={() => setModelType('both')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              modelType === 'both'
                ? 'bg-[#2563EB] text-white border-blue-600 shadow-md font-bold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-[#D8E0EA] dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            Combined Hybrid Pipeline
          </button>
          <button
            onClick={() => setModelType('lstm')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              modelType === 'lstm'
                ? 'bg-[#2563EB] text-white border-blue-600 shadow-md font-bold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-[#D8E0EA] dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            LSTM Temporal Hydrograph
          </button>
          <button
            onClick={() => setModelType('unet')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer border ${
              modelType === 'unet'
                ? 'bg-[#2563EB] text-white border-blue-600 shadow-md font-bold'
                : 'bg-slate-100 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-[#D8E0EA] dark:border-zinc-800 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-zinc-800'
            }`}
          >
            CNN/U-Net Spatial Map
          </button>
        </div>
      </div>

      {/* Main Grid: LSTM Hydrograph Curve & CNN/U-Net Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LSTM Rainfall-Runoff Temporal Forecast */}
        {(modelType === 'both' || modelType === 'lstm') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <TrendingUp className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">LSTM Rainfall-Runoff Hydrograph</h3>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">48-Hour Ahead Temporal Forecast Sequence</p>
              </div>
              <span className="bg-cyan-50 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                Model Acc: {prediction.aiConfidenceScore}%
              </span>
            </div>

            {/* Hydrograph Visualizer Bar Graph */}
            <div className="space-y-2 pt-2">
              <div className="flex justify-between text-[11px] font-mono text-slate-600 dark:text-slate-300">
                <span>Timeline Horizon</span>
                <span>Water Level Peak: <strong className="text-red-500 dark:text-red-400 font-bold">{prediction.maxPredictedWaterLevelM}m</strong> at T+{prediction.peakInundationHour}h</span>
              </div>

              <div className="h-44 bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-end justify-between space-x-2">
                {prediction.lstmHydrograph.map((pt) => {
                  const heightPct = Math.round((pt.predictedWaterLevel / (maxHydro || 4)) * 100);
                  const isPeak = pt.hour === prediction.peakInundationHour;

                  return (
                    <div key={pt.hour} className="flex-1 flex flex-col items-center group relative">
                      {/* Tooltip */}
                      <div className="opacity-0 group-hover:opacity-100 transition absolute -top-12 bg-slate-900 border border-slate-700 text-[10px] font-mono p-1.5 rounded shadow-lg z-20 whitespace-nowrap text-cyan-300">
                        Hour +{pt.hour}h: {pt.predictedWaterLevel}m water | {pt.rainfall}mm rain
                      </div>

                      <div
                        className={`w-full rounded-t transition-all duration-300 ${
                          isPeak ? 'bg-red-500 shadow-lg shadow-red-950' : 'bg-cyan-500/80 group-hover:bg-cyan-400'
                        }`}
                        style={{ height: `${Math.max(8, heightPct)}%` }}
                      />
                      <span className="text-[9px] font-mono text-slate-600 dark:text-slate-400 mt-2 font-bold">+{pt.hour}h</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-600 dark:text-slate-300 font-mono pt-2">
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                  <span>Predicted Flood Level (m)</span>
                </span>
                <span className="flex items-center space-x-1">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  <span>Peak Inundation Window</span>
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CNN/U-Net Spatial Inundation Grid */}
        {(modelType === 'both' || modelType === 'unet') && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <Layers className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                  <h3 className="font-bold text-slate-900 dark:text-white text-base">CNN/U-Net Spatial Depth Matrix</h3>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">GIS Satellite & Topographic Pixel Segmentation</p>
              </div>
              <span className="bg-indigo-50 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                U-Net ResNet-50 Encoder
              </span>
            </div>

            <div className="space-y-3 pt-2">
              {prediction.unetSpatialGrid.map((grid) => {
                const isHigh = grid.inundationDepth > 1.5;
                const isMed = grid.inundationDepth > 0.5;

                return (
                  <div key={grid.zoneId} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-slate-100 capitalize">{grid.zoneId.replace('-', ' ')}</div>
                      <div className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5 font-medium">
                        U-Net Confidence: <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold">{(grid.certaintyScore * 100).toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={`font-mono font-bold text-sm ${isHigh ? 'text-red-500 dark:text-red-400' : isMed ? 'text-amber-500 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        {grid.inundationDepth.toFixed(2)}m
                      </div>
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded ${
                        isHigh ? 'bg-red-50 dark:bg-red-950 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800' : isMed ? 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800' : 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                      }`}>
                        {isHigh ? 'High Inundation' : isMed ? 'Moderate' : 'Low/Dry'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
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
              Synthesizes CNN/U-Net spatial grid and LSTM hydrograph outputs into natural-language emergency dispatch briefings for first responders.
            </p>
          </div>

          <button
            onClick={handleGenerateReport}
            disabled={generatingReport}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-cyan-950/50 flex items-center justify-center space-x-2 transition cursor-pointer disabled:opacity-50 shrink-0"
          >
            {generatingReport ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" />
                <span>Generating SITREP with Gemini AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-200" />
                <span>{situationReport ? 'Regenerate Situation Report' : 'Generate Natural-Language SITREP'}</span>
              </>
            )}
          </button>
        </div>

        {situationReport ? (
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

            {/* Executive Briefing Box */}
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5">
                <Radio className="w-3.5 h-3.5" />
                <span>Executive Tactical Briefing</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed font-sans">
                {situationReport.executiveSummary}
              </p>
            </div>

            {/* Threats & Logistics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
        ) : (
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-8 text-center space-y-3">
            <Radio className="w-8 h-8 text-cyan-500 mx-auto animate-pulse" />
            <h4 className="text-sm font-bold text-slate-200">First Responder Situation Report Ready to Generate</h4>
            <p className="text-xs text-slate-400 max-w-lg mx-auto">
              Click the button above to synthesize technical hydrographs, river gauges, and CNN/U-Net depth predictions into an authoritative natural-language SITREP via Gemini AI.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
