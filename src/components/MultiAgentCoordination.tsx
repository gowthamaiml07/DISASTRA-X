import React, { useState } from 'react';
import { AgentDecision, CrossHazardArbitration } from '../types';
import { Bot, Shield, Stethoscope, TrafficCone, Truck, CheckCircle2, RefreshCw, Terminal, Activity, ArrowRight, Zap, Scale, BellRing, AlertTriangle, ArrowRightLeft, Sparkles } from 'lucide-react';
import { AgentConfidenceTrendChart } from './AgentConfidenceTrendChart';
import { AgentDecisionHistoryTable } from './AgentDecisionHistoryTable';

interface Props {
  agents: AgentDecision[];
  onTriggerAgentCycle: () => void;
}

export const MultiAgentCoordination: React.FC<Props> = ({ agents, onTriggerAgentCycle }) => {
  const [selectedAgent, setSelectedAgent] = useState<AgentDecision>(agents[0]);
  const [arbitrationResult, setArbitrationResult] = useState<CrossHazardArbitration | null>(null);
  const [loadingArbitration, setLoadingArbitration] = useState<boolean>(false);

  const handleRunArbitration = async () => {
    setLoadingArbitration(true);
    try {
      const response = await fetch('/api/arbitrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          predictionAlert: { hazard: "Flood Inundation + Hydrograph Surge", riskScore: 88 },
          logisticsStatus: { boatsAvailable: 28, ambulancesAvailable: 18, sheltersOpen: 8 },
          publicAlertStatus: { warningsActive: true, sirensState: "Standby" }
        })
      });
      if (response.ok) {
        const data = await response.json();
        setArbitrationResult(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingArbitration(false);
    }
  };

  const getAgentIcon = (id: string) => {
    switch (id) {
      case 'rescue': return Shield;
      case 'hospital': return Stethoscope;
      case 'traffic': return TrafficCone;
      case 'resource': return Truck;
      default: return Bot;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-purple-950 text-purple-400 border border-purple-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Bot className="w-3.5 h-3.5" />
            <span>COORDINATED MULTI-AGENT AI SYSTEM</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Multi-Agent AI Emergency Response Mesh</h2>
          <p className="text-xs text-slate-400 mt-1">
            4 Specialized Autonomous Agents (Rescue, Hospital, Traffic, Resource) coordinating in real-time to save lives and deploy resources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleRunArbitration}
            disabled={loadingArbitration}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-cyan-950/50 flex items-center space-x-2 cursor-pointer transition disabled:opacity-50"
          >
            {loadingArbitration ? <RefreshCw className="w-4 h-4 animate-spin text-cyan-200" /> : <Scale className="w-4 h-4 text-cyan-200" />}
            <span>Run Cross-Hazard Arbitration</span>
          </button>

          <button
            onClick={onTriggerAgentCycle}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-purple-950 flex items-center space-x-2 cursor-pointer transition"
          >
            <Zap className="w-4 h-4" />
            <span>Execute Agent Consensus Cycle</span>
          </button>
        </div>
      </div>

      {/* Cross-Hazard Arbitration Card (If triggered or default preview) */}
      {arbitrationResult && (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/80 border border-cyan-800/70 rounded-2xl p-6 shadow-2xl space-y-6 animate-fadeIn">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cyan-950 rounded-xl border border-cyan-800">
                <Scale className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-lg font-extrabold text-white">Autonomous Cross-Hazard Arbitration Summary</h3>
                  <span className="bg-cyan-950 text-cyan-300 border border-cyan-700 text-[10px] font-mono px-2 py-0.5 rounded-full flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Gemini Arbitration Agent</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Resolves multi-hazard resource bottlenecks and prioritizes life safety over physical asset standby.
                </p>
              </div>
            </div>

            {/* Siren Trigger Badge */}
            <div className={`px-4 py-2 rounded-xl border font-mono text-xs flex items-center space-x-2 ${
              arbitrationResult.siren_trigger_warranted
                ? 'bg-red-950 text-red-300 border-red-800 animate-pulse'
                : 'bg-emerald-950 text-emerald-300 border-emerald-800'
            }`}>
              <BellRing className="w-4 h-4" />
              <span>
                {arbitrationResult.siren_trigger_warranted
                  ? `AUTOMATED SIREN TRIGGERED (>75% RISK THRESHOLD)`
                  : 'PUBLIC SIREN STANDBY'}
              </span>
            </div>
          </div>

          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 text-xs text-slate-200 leading-relaxed font-sans">
            <strong className="text-cyan-300">Conflict Resolution:</strong> {arbitrationResult.arbitration_summary}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Asset Re-allocation Matrix */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center space-x-1.5 font-mono">
                <ArrowRightLeft className="w-4 h-4" />
                <span>High-Capacity Asset Re-allocations</span>
              </div>
              <div className="space-y-2">
                {arbitrationResult.resource_reallocations.map((realloc, idx) => (
                  <div key={idx} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between items-center font-bold text-slate-200">
                      <span>{realloc.asset_type} (x{realloc.quantity})</span>
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                        {realloc.from_sector} → {realloc.to_sector}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{realloc.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Priority Sector Order */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center space-x-1.5 font-mono">
                <AlertTriangle className="w-4 h-4" />
                <span>Cross-Hazard Sector Priority Matrix</span>
              </div>
              <div className="space-y-2">
                {arbitrationResult.priority_matrix.map((p, idx) => (
                  <div key={idx} className="bg-slate-900/80 p-3 rounded-lg border border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-200">{p.sector}</span>
                      <span className="font-mono text-red-400 font-bold text-xs bg-red-950 px-2 py-0.5 rounded border border-red-800">
                        Severity: {p.severity_score}/100
                      </span>
                    </div>
                    <div className="text-[11px] text-purple-300 font-mono">
                      Hazards: {p.hazard_combination}
                    </div>
                    <p className="text-[11px] text-slate-400">{p.recommended_action}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Agents Confidence Score Trend Chart */}
      <AgentConfidenceTrendChart agents={agents} />

      {/* Grid of 4 Agents */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {agents.map((ag) => {
          const Icon = getAgentIcon(ag.agentId);
          const isSelected = selectedAgent.agentId === ag.agentId;

          return (
            <div
              key={ag.agentId}
              onClick={() => setSelectedAgent(ag)}
              className={`p-5 rounded-2xl border transition cursor-pointer bg-slate-900 ${
                isSelected ? 'ring-2 ring-purple-400 border-purple-800' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-800 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-purple-400" />
                </div>
                <span className="text-[10px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded">
                  {ag.status.toUpperCase()}
                </span>
              </div>

              <div className="mt-3">
                <div className="font-bold text-sm text-white">{ag.agentName}</div>
                <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">{ag.role}</div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-xs space-y-1 font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Consensus Conf:</span>
                  <span className="text-cyan-400 font-bold">{ag.confidencePercent}%</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Target Zone:</span>
                  <span className="text-purple-300 font-bold truncate max-w-[120px]">{ag.allocatedTarget}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Agent Terminal & Log Inspector */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2">
            <Terminal className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-white text-base">
              Agent Terminal Logs: {selectedAgent.agentName}
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">Last Synced: {selectedAgent.lastDecisionTimestamp}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">CURRENT ACTION</span>
            <div className="font-bold text-white text-sm">{selectedAgent.currentAction}</div>
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">XAI REASONING</span>
            <div className="text-slate-300 leading-relaxed text-[11px]">{selectedAgent.xaiRationale}</div>
          </div>

          <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">CONSENSUS CONFIDENCE</span>
            <div className="text-2xl font-black font-mono text-emerald-400">{selectedAgent.confidencePercent}%</div>
          </div>
        </div>

        {/* Live Terminal Output */}
        <div className="bg-black/80 rounded-xl p-4 border border-slate-800 font-mono text-xs space-y-2 text-slate-300">
          <div className="text-slate-500 flex items-center justify-between">
            <span>[AGENT_TERMINAL_STREAM] {selectedAgent.agentId.toUpperCase()}</span>
            <span className="text-[10px] text-emerald-400">REALTIME</span>
          </div>
          <div className="space-y-1 font-mono text-[11px] text-emerald-400/90">
            {selectedAgent.agentLogs.map((log, i) => (
              <div key={i} className="flex space-x-2">
                <span className="text-slate-600">&gt;</span>
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Agents Decision Log History Table */}
      <AgentDecisionHistoryTable agents={agents} />
    </div>
  );
};
