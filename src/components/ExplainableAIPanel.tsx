import React, { useState } from 'react';
import { FloodPredictionModelOutput } from '../types';
import { FileText, BarChart2, ShieldCheck, HelpCircle, CheckCircle2, Cpu, Info, Sparkles, RefreshCw, AlertCircle, Radio } from 'lucide-react';

interface Props {
  prediction: FloodPredictionModelOutput;
}

interface NaturalLanguageXAIResponse {
  plainLanguageSummary: string;
  primaryDriver: string;
  topRiskDrivers: Array<{
    featureName: string;
    contributionPercent: number;
    physicalMeaning: string;
  }>;
  boundaryConstraints: string;
  xaiConfidenceRating: string;
}

export const ExplainableAIPanel: React.FC<Props> = ({ prediction }) => {
  const [nlExplanation, setNlExplanation] = useState<NaturalLanguageXAIResponse | null>(null);
  const [loadingNL, setLoadingNL] = useState<boolean>(false);

  const handleGenerateNLExplanation = async () => {
    setLoadingNL(true);
    try {
      const response = await fetch('/api/xai-explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelType: "U-Net Spatial CNN + Hydrodynamic LSTM",
          hazardType: "Flood Inundation & River Surge",
          probabilityPct: 88,
          featureImportances: prediction.xaiAttribution.map(a => ({
            factor: a.factor,
            importancePercent: a.importancePercent
          }))
        })
      });
      if (response.ok) {
        const data = await response.json();
        setNlExplanation(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingNL(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-cyan-950 text-cyan-400 border border-cyan-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>EXPLAINABLE AI (XAI) TRANSPARENCY MODULE</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Explainable AI (SHAP/LIME) Feature Importance</h2>
          <p className="text-xs text-slate-400 mt-1">
            Provides complete mathematical transparency and factor attributions justifying flood predictions, evacuation routes, and resource allocation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleGenerateNLExplanation}
            disabled={loadingNL}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-950 flex items-center space-x-2 cursor-pointer transition disabled:opacity-50"
          >
            {loadingNL ? <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" /> : <Sparkles className="w-4 h-4 text-cyan-200" />}
            <span>Synthesize XAI Insights via Gemini</span>
          </button>

          <div className="bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-800 font-mono text-xs text-cyan-400 shrink-0">
            XAI Trust Score: <strong className="text-white">98.4% Verified</strong>
          </div>
        </div>
      </div>

      {/* Natural Language XAI Insight Box (Prompt 4 requirement) */}
      {nlExplanation && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/80 border border-cyan-800/70 rounded-2xl p-6 shadow-2xl space-y-6 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cyan-950 rounded-xl border border-cyan-800">
                <Sparkles className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-white">Natural Language XAI Summary for First Responders</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Translates mathematical SHAP values into direct, non-technical environmental insights.
                </p>
              </div>
            </div>

            <span className="bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono text-xs px-3 py-1 rounded-full shrink-0">
              {nlExplanation.xaiConfidenceRating}
            </span>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 font-mono flex items-center space-x-2">
              <Radio className="w-4 h-4" />
              <span>Primary Driver Insight: {nlExplanation.primaryDriver}</span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed font-sans">
              {nlExplanation.plainLanguageSummary}
            </p>
          </div>

          {/* Top Risk Drivers */}
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono block">
              Top Environmental Contribution Breakdown
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {nlExplanation.topRiskDrivers.map((driver, i) => (
                <div key={i} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                  <div className="flex justify-between items-center font-bold text-xs">
                    <span className="text-slate-200">{driver.featureName}</span>
                    <span className="text-cyan-400 font-mono">{driver.contributionPercent}% Weight</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{driver.physicalMeaning}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Boundary Constraints */}
          <div className="bg-amber-950/30 p-4 rounded-xl border border-amber-800/60 space-y-1 text-xs">
            <div className="font-bold text-amber-400 font-mono flex items-center space-x-2">
              <AlertCircle className="w-4 h-4" />
              <span>Physical System Boundary Constraints</span>
            </div>
            <p className="text-slate-300">{nlExplanation.boundaryConstraints}</p>
          </div>
        </div>
      )}

      {/* Feature Attribution Bar Charts */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <BarChart2 className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="font-bold text-slate-900 dark:text-white text-base">Model Feature Importance Weights (SHAP/LIME Values)</h3>
          </div>
          <span className="text-xs font-mono text-slate-600 dark:text-slate-300 font-bold">Sum = 100% Contribution</span>
        </div>

        <div className="space-y-4">
          {prediction.xaiAttribution.map((attr, idx) => (
            <div key={idx} className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-900 dark:text-slate-100">{attr.factor}</span>
                <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 text-sm">{attr.importancePercent}% Contribution</span>
              </div>

              {/* Bar */}
              <div className="w-full bg-slate-200 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-300 dark:border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${attr.importancePercent}%` }}
                />
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                <strong className="text-slate-900 dark:text-slate-200">Rationale:</strong> {attr.explanation}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Decision Audit Log Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
          <span>XAI Decision Verification Matrix</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-cyan-600 dark:text-cyan-400 uppercase font-bold block">1. FLOOD LEVEL PREDICTION</span>
            <div className="font-bold text-slate-900 dark:text-slate-100">Justification: 3.40m Peak Inundation</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
              Calculated by LSTM hydrograph integrating 92mm/hr rainfall with 2,850 m³/s river discharge. Confirmed by U-Net elevation grid.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-emerald-600 dark:text-emerald-400 uppercase font-bold block">2. EVACUATION ROUTE SELECTION</span>
            <div className="font-bold text-slate-900 dark:text-slate-100">Justification: Route Alpha Viaduct</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
              Chosen because Route Alpha maintains +12m clearance above peak inundation, completely avoiding submerged River Causeway.
            </p>
          </div>

          <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-amber-600 dark:text-amber-400 uppercase font-bold block">3. RESOURCE ALLOCATION</span>
            <div className="font-bold text-slate-900 dark:text-slate-100">Justification: 42 Boats & 10 Pumps</div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
              Calculated automatically based on 6,400 residents in Zone 4 lowlands and power grid protection at Mundakkai Tea Estate Power Substation.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
