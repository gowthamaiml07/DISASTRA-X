import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  MapPin,
  Users,
  Search,
  ShieldCheck,
  Building2,
  FileText,
  Sparkles,
  Eye,
  CheckCircle2,
  ListOrdered,
  Radio,
  BarChart3,
  RotateCcw,
  History,
  ChevronRight,
  Zap,
  Play,
  Pause,
  ArrowRight
} from 'lucide-react';

export interface PipelineStageInfo {
  id: number;
  title: string;
  subtitle: string;
  algorithm: string;
  complexity: string;
  icon: any;
  status: 'completed' | 'active' | 'pending';
  outputNote: string;
  latencyMs: number;
}

interface PipelineVisualizerProps {
  currentStageId?: number;
  isBroadcasting?: boolean;
  onSelectStage?: (stageId: number) => void;
}

export const PIPELINE_STAGES: PipelineStageInfo[] = [
  { id: 1, title: 'Disaster Detection', subtitle: 'Sensor & IoT Telemetry Ingestion', algorithm: 'Time-Series Hydro Analysis', complexity: 'O(1)', icon: Activity, status: 'completed', outputNote: 'Cloudburst & 2.45m Hydro Surge Detected', latencyMs: 14 },
  { id: 2, title: 'AI Severity Classification', subtitle: 'Disaster Risk & Confidence Score', algorithm: 'XGBoost v4.2 + Random Forest', complexity: 'O(trees)', icon: Cpu, status: 'completed', outputNote: 'CRITICAL (94% Score, 96.8% Confidence)', latencyMs: 42 },
  { id: 3, title: 'Hazard Zone Mapping', subtitle: 'Geospatial Buffer & Polygon Overlay', algorithm: 'GeoPandas + Shapely GIS', complexity: 'O(V log V)', icon: MapPin, status: 'completed', outputNote: '5.0 KM Red/Orange Inundation Zone', latencyMs: 65 },
  { id: 4, title: 'Affected Population Detection', subtitle: 'Demographic Census Geo-Intersect', algorithm: 'Spatial Point-in-Polygon', complexity: 'O(N)', icon: Users, status: 'completed', outputNote: '8,520 Citizens in High Inundation Zone', latencyMs: 38 },
  { id: 5, title: 'Nearby Contact Identification', subtitle: 'Spatial Index Contact Query', algorithm: 'R-tree Spatial Index + Haversine', complexity: 'O(log N)', icon: Search, status: 'completed', outputNote: '1,264 Eligible Contacts Verified', latencyMs: 24 },
  { id: 6, title: 'Recipient Prioritization', subtitle: 'Multi-Factor Risk Scoring Engine', algorithm: '40% Risk + 25% Dist + 20% Vuln + 15% Sev', complexity: 'O(N log N)', icon: ShieldCheck, status: 'completed', outputNote: 'P1: 420 (Evac) | P2: 512 | P3: 240 | P4: 92', latencyMs: 31 },
  { id: 7, title: 'Safe Shelter Recommendation', subtitle: 'Optimal High-Ground Shelter & ETA', algorithm: 'A* Pathfinding Cost Optimization', complexity: 'O(E + V log V)', icon: Building2, status: 'completed', outputNote: 'Govt Higher Secondary School (2.3 KM, 8m ETA)', latencyMs: 55 },
  { id: 8, title: 'AI Message Selection', subtitle: 'Rule-Based & Category Classifier', algorithm: 'Expert System + Category Rule Engine', complexity: 'O(1)', icon: FileText, status: 'completed', outputNote: 'Selected: Flash Flood Immediate Evacuation', latencyMs: 18 },
  { id: 9, title: 'Dynamic Message Generation', subtitle: 'NDMA Format Variable Interpolation', algorithm: 'LLM + Strict Template Engine', complexity: '< 1s', icon: Sparkles, status: 'completed', outputNote: 'Format A (Full), Format B (160c), Format C (Clear)', latencyMs: 85 },
  { id: 10, title: 'Message Preview & Visualizer', subtitle: 'Multi-Channel Multi-Device Preview', algorithm: 'Responsive DOM Rendering Engine', complexity: 'O(1)', icon: Eye, status: 'completed', outputNote: 'SMS, Push, Email & Dashboard Previews Ready', latencyMs: 12 },
  { id: 11, title: 'Human Authorization Modal', subtitle: 'Incident Commander Dual-Key Signoff', algorithm: 'Cryptographic Auth & Role Verification', complexity: 'O(1)', icon: CheckCircle2, status: 'completed', outputNote: 'Authorized by Incident Commander (Gowtham)', latencyMs: 0 },
  { id: 12, title: 'Priority Queue Manager', subtitle: 'Critical Alert First Dispatch', algorithm: 'Max Binary Heap Priority Queue', complexity: 'O(log N)', icon: ListOrdered, status: 'completed', outputNote: 'Max Heap: P1 Dispatched First, followed by P2-P4', latencyMs: 16 },
  { id: 13, title: 'Multi-Channel Alert Broadcast', subtitle: 'Parallel Worker Dispatch Channels', algorithm: 'Parallel Worker Threads (6 Channels)', complexity: 'O(N/k)', icon: Radio, status: 'completed', outputNote: 'SMS, Push, Email, Dash, Messages, Mobile', latencyMs: 120 },
  { id: 14, title: 'Real-Time Delivery Tracking', subtitle: 'State Machine Status Telemetry', algorithm: 'WebSocket Live State Machine', complexity: 'O(1)', icon: BarChart3, status: 'completed', outputNote: '98.4% Delivered | 0.8% Retrying | 0.8% Failed', latencyMs: 45 },
  { id: 15, title: 'Retry & Failover Engine', subtitle: 'Telecom Resiliency Fallback Protocol', algorithm: 'Exponential Backoff (2s,4s,8s,16s,32s) + Jitter', complexity: 'O(retries)', icon: RotateCcw, status: 'completed', outputNote: 'SMS → Push → Email Failover Active', latencyMs: 90 },
  { id: 16, title: 'Audit Log & Incident History', subtitle: 'Immutable Disaster Record Archive', algorithm: 'SHA-256 Fingerprinted Audit Ledger', complexity: 'O(1)', icon: History, status: 'completed', outputNote: 'Incident Saved to Permanent Audit Ledger', latencyMs: 25 }
];

export const PipelineVisualizer: React.FC<PipelineVisualizerProps> = ({
  currentStageId = 13,
  isBroadcasting = false,
  onSelectStage
}) => {
  const [selectedStage, setSelectedStage] = useState<number>(currentStageId);
  const [isPlayingAnimation, setIsPlayingAnimation] = useState<boolean>(true);
  const [animatedStep, setAnimatedStep] = useState<number>(currentStageId);

  useEffect(() => {
    if (!isPlayingAnimation) return;
    const interval = setInterval(() => {
      setAnimatedStep(prev => (prev >= 16 ? 1 : prev + 1));
    }, 2800);
    return () => clearInterval(interval);
  }, [isPlayingAnimation]);

  const activeStage = PIPELINE_STAGES.find(s => s.id === (selectedStage || animatedStep)) || PIPELINE_STAGES[0];
  const IconComponent = activeStage.icon;

  const totalPipelineLatency = PIPELINE_STAGES.reduce((sum, s) => sum + s.latencyMs, 0);

  return (
    <div className="bg-slate-900/90 border border-cyan-900/60 rounded-2xl p-5 shadow-2xl space-y-4 backdrop-blur-md relative overflow-hidden">
      {/* Background Cyber Tech Grid */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-cyan-500/30">
            <Zap className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                DISASTRA-X • 16-STAGE AI EMERGENCY ALERT PIPELINE
              </h3>
              <span className="text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-700 px-2 py-0.5 rounded-full flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                <span>REAL-TIME ENGINE</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Deterministic GIS + Spatial R-tree Index + XGBoost Severity Classifier + Multi-Channel High-Volume Dispatch
            </p>
          </div>
        </div>

        {/* Animation Play/Pause & Latency Badge */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <div className="bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-lg text-slate-300 flex items-center space-x-2">
            <span className="text-slate-500">Pipeline Latency:</span>
            <span className="font-bold text-cyan-400">{totalPipelineLatency} ms</span>
            <span className="text-emerald-400 text-[10px] font-bold">(&lt; 1.0s)</span>
          </div>

          <button
            onClick={() => setIsPlayingAnimation(!isPlayingAnimation)}
            className={`px-3 py-1.5 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              isPlayingAnimation
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-700 hover:bg-cyan-900'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
            title={isPlayingAnimation ? 'Pause pipeline animation' : 'Play pipeline animation'}
          >
            {isPlayingAnimation ? (
              <>
                <Pause className="w-3.5 h-3.5 text-cyan-400" />
                <span>ACTIVE SCAN</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-slate-300" />
                <span>STEP MANUAL</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 16-Stage Horizontal Interactive Step Track */}
      <div className="overflow-x-auto pb-2 pt-1 no-scrollbar">
        <div className="flex items-center space-x-1.5 min-w-[1200px]">
          {PIPELINE_STAGES.map((stage, idx) => {
            const isCurrent = animatedStep === stage.id || selectedStage === stage.id;
            const StepIcon = stage.icon;

            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => {
                    setSelectedStage(stage.id);
                    setAnimatedStep(stage.id);
                    if (onSelectStage) onSelectStage(stage.id);
                  }}
                  className={`flex flex-col items-center p-2 rounded-xl border text-center transition-all duration-300 cursor-pointer min-w-[70px] max-w-[76px] shrink-0 relative group ${
                    isCurrent
                      ? 'bg-gradient-to-b from-cyan-950 via-slate-900 to-slate-950 border-cyan-400 shadow-lg shadow-cyan-500/20 scale-105 z-10'
                      : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/80 opacity-80 hover:opacity-100'
                  }`}
                  title={`${stage.id}. ${stage.title} (${stage.algorithm})`}
                >
                  {/* Step ID Pill */}
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full mb-1 ${
                    isCurrent ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                  }`}>
                    #{stage.id}
                  </span>

                  {/* Icon */}
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center mb-1 transition ${
                    isCurrent ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-900 text-slate-400 group-hover:text-slate-200'
                  }`}>
                    <StepIcon className="w-3.5 h-3.5" />
                  </div>

                  {/* Short Title */}
                  <span className={`text-[10px] font-bold leading-tight line-clamp-2 ${
                    isCurrent ? 'text-white' : 'text-slate-400 group-hover:text-slate-300'
                  }`}>
                    {stage.title.split(' ')[0]}
                  </span>

                  {/* Latency badge */}
                  <span className="text-[8px] font-mono text-slate-500 mt-0.5">
                    {stage.latencyMs}ms
                  </span>
                </button>

                {/* Connector arrow between stages */}
                {idx < PIPELINE_STAGES.length - 1 && (
                  <ChevronRight className={`w-3 h-3 shrink-0 ${
                    animatedStep > stage.id ? 'text-cyan-400/80' : 'text-slate-800'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Active Stage Detailed Diagnostic Drawer */}
      <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono text-xs">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800/80 flex items-center justify-center text-cyan-400 shrink-0 shadow-inner">
            <IconComponent className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-bold text-cyan-400">STAGE {activeStage.id} OF 16:</span>
              <span className="font-extrabold text-white text-sm tracking-wide">{activeStage.title}</span>
              <span className="text-[10px] bg-slate-900 text-emerald-400 border border-emerald-800/60 px-2 py-0.2 rounded font-bold">
                {activeStage.complexity}
              </span>
            </div>
            <p className="text-slate-400 text-xs">{activeStage.subtitle}</p>
          </div>
        </div>

        {/* Algorithm & Telemetry Output */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-900/90 border border-slate-800 px-3.5 py-2 rounded-lg self-stretch md:self-auto">
          <div>
            <span className="text-slate-500 text-[10px] block">ALGORITHM / MATH:</span>
            <span className="text-cyan-300 font-bold">{activeStage.algorithm}</span>
          </div>

          <div className="h-6 w-px bg-slate-800 hidden sm:block" />

          <div>
            <span className="text-slate-500 text-[10px] block">ENGINE OUTPUT:</span>
            <span className="text-emerald-400 font-bold">{activeStage.outputNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
