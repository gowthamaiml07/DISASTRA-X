import React from 'react';
import {
  Sparkles,
  ShieldCheck,
  MapPin,
  Building2,
  Users,
  Radio,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { AIStrategicRecommendation, DisasterCategory, AlertStage } from '../../types/alertEngine';

interface AIRecommendationPanelProps {
  recommendation: AIStrategicRecommendation;
  onAcceptRecommendation: (rec: AIStrategicRecommendation) => void;
}

export const AIRecommendationPanel: React.FC<AIRecommendationPanelProps> = ({
  recommendation,
  onAcceptRecommendation
}) => {
  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-900/60 rounded-2xl p-5 shadow-2xl space-y-4 relative overflow-hidden backdrop-blur-md">
      <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-900/50 pb-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                RESQ-AI STRATEGIC BROADCAST RECOMMENDATION
              </h3>
              <span className="text-[10px] font-mono font-bold bg-indigo-950 text-indigo-300 border border-indigo-700 px-2 py-0.5 rounded-full">
                ACTIVE AI ASSISTANT
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Deep Learning Recommendation Engine (XGBoost + R-tree + A* Pathfinding)
            </p>
          </div>
        </div>

        <button
          onClick={() => onAcceptRecommendation(recommendation)}
          className="bg-gradient-to-r from-indigo-600 via-cyan-600 to-blue-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-black text-xs font-mono px-4 py-2 rounded-xl shadow-lg shadow-indigo-900/50 flex items-center space-x-2 cursor-pointer transition active:scale-95"
        >
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>ACCEPT & DEPLOY AI PLAN</span>
          <ArrowRight className="w-3.5 h-3.5 text-white" />
        </button>
      </div>

      {/* Rationale Callout Box */}
      <div className="bg-slate-950/80 border border-indigo-900/60 rounded-xl p-3.5 text-xs text-indigo-200 leading-relaxed font-mono flex items-start space-x-3">
        <Cpu className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-cyan-300 block mb-0.5">AI TACTICAL JUSTIFICATION:</span>
          <p className="text-slate-300">{recommendation.rationale}</p>
        </div>
      </div>

      {/* Recommended Parameters Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        {/* Recommended Stage & Template */}
        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Optimal Directive:</span>
          </div>
          <div className="text-white font-bold uppercase text-sm">
            {recommendation.recommendedStage} DIRECTIVE
          </div>
          <div className="text-[10px] text-cyan-300 truncate">
            Category: {recommendation.recommendedCategory.toUpperCase()}
          </div>
        </div>

        {/* Hazard Radius & At-Risk Population */}
        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-red-400" />
            <span>Hazard Radius & Population:</span>
          </div>
          <div className="text-white font-bold text-sm">
            {recommendation.recommendedRadiusKm} KM RADIUS
          </div>
          <div className="text-[10px] text-emerald-400 font-bold">
            ~{recommendation.estimatedPopulationAtRisk.toLocaleString()} Citizens at Risk
          </div>
        </div>

        {/* Recommended Safe Shelter */}
        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
            <Building2 className="w-3.5 h-3.5 text-amber-400" />
            <span>A* Shelter Recommendation:</span>
          </div>
          <div className="text-white font-bold text-xs truncate">
            {recommendation.recommendedShelter.shelterName.split('(')[0]}
          </div>
          <div className="text-[10px] text-amber-300">
            {recommendation.recommendedShelter.distanceKm}km ({recommendation.recommendedShelter.etaMins}m ETA) • {recommendation.recommendedShelter.elevationMeters}m Alt
          </div>
        </div>

        {/* Best Broadcast Channels & Expected Delivery */}
        <div className="bg-slate-950/60 border border-slate-800 p-3 rounded-xl space-y-1">
          <div className="flex items-center space-x-1.5 text-slate-400 text-[11px]">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>Dispatch Channels:</span>
          </div>
          <div className="text-white font-bold text-xs uppercase flex items-center space-x-1">
            <span>{recommendation.bestBroadcastChannels.length} CHANNELS</span>
            <span className="text-emerald-400 font-bold">({recommendation.expectedDeliverySuccessRate}%)</span>
          </div>
          <div className="text-[10px] text-slate-400 truncate">
            SMS, Push, Google Messages, Web
          </div>
        </div>
      </div>
    </div>
  );
};
