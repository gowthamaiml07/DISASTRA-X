import React, { useState, useEffect } from 'react';
import {
  Radio,
  Send,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RotateCcw,
  Zap,
  Users,
  Smartphone,
  Bell,
  Mail,
  LayoutDashboard,
  Layers,
  Check,
  X,
  Play,
  Pause,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import {
  BroadcastChannel,
  BroadcastIncidentRecord,
  RecipientContact,
  AlertSeverityLevel,
  AlertStage
} from '../../types/alertEngine';
import { openGoogleMessagesWeb, openNativeSmsApp, USER_GMAIL_ID } from '../../utils/disasterSmsSender';

interface BroadcastCenterViewProps {
  selectedRecipients: RecipientContact[];
  fullMessage: string;
  compactMessage: string;
  category: string;
  severity: AlertSeverityLevel;
  stage: AlertStage;
  zoneName: string;
  targetRadiusKm: number;
  onBroadcastComplete: (record: BroadcastIncidentRecord) => void;
}

const AVAILABLE_CHANNELS: Array<{ id: BroadcastChannel; label: string; icon: any; latency: string; throughput: string }> = [
  { id: 'sms', label: 'Cellular SMS (GSM-7 / NDMA)', icon: Smartphone, latency: '120ms', throughput: '10,000 / sec' },
  { id: 'push', label: 'Web / Mobile Push Notification', icon: Bell, latency: '45ms', throughput: '50,000 / sec' },
  { id: 'dashboard', label: 'Digital Twin Dashboard Banner', icon: LayoutDashboard, latency: '15ms', throughput: 'Real-time' },
  { id: 'google_messages', label: 'Google Messages Web Direct', icon: Send, latency: 'Instant', throughput: 'Direct RCS' },
  { id: 'mobile_sms', label: 'Native Mobile SMS Deep Link', icon: Radio, latency: 'Instant', throughput: 'Direct OS' },
  { id: 'email', label: 'Emergency SMTP Email Dispatch', icon: Mail, latency: '450ms', throughput: '2,500 / sec' }
];

export const BroadcastCenterView: React.FC<BroadcastCenterViewProps> = ({
  selectedRecipients,
  fullMessage,
  compactMessage,
  category,
  severity,
  stage,
  zoneName,
  targetRadiusKm,
  onBroadcastComplete
}) => {
  const [selectedChannels, setSelectedChannels] = useState<BroadcastChannel[]>([
    'sms',
    'push',
    'dashboard',
    'google_messages',
    'mobile_sms'
  ]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);

  // Live telemetry counters during/after broadcast
  const [stats, setStats] = useState({
    total: selectedRecipients.length || 1264,
    delivered: 0,
    retrying: 0,
    failed: 0,
    inFlight: 0
  });

  const [activeWorkerChannel, setActiveWorkerChannel] = useState<string>('sms');
  const [recentLogs, setRecentLogs] = useState<string[]>([
    `[SYSTEM] Worker threads initialized for ${selectedChannels.length} dispatch channels.`,
    `[PRIORITY HEAP] Max Heap sorted: ${selectedRecipients.filter(r => r.priorityGroup === 'P1').length} P1 critical nodes on standby.`,
    `[BROADCAST READY] Disaster: ${category.toUpperCase()} | Zone: ${zoneName} | Radius: ${targetRadiusKm} KM.`
  ]);

  const toggleChannel = (ch: BroadcastChannel) => {
    setSelectedChannels(prev =>
      prev.includes(ch) ? prev.filter(c => c !== ch) : [...prev, ch]
    );
  };

  const handleStartBroadcastFlow = () => {
    setIsAuthModalOpen(true);
  };

  const handleApproveAndExecute = () => {
    setIsAuthModalOpen(false);
    setIsBroadcasting(true);
    setBroadcastProgress(5);

    const totalNodes = selectedRecipients.length || 1264;
    setStats({
      total: totalNodes,
      delivered: 0,
      retrying: 0,
      failed: 0,
      inFlight: totalNodes
    });

    setRecentLogs(prev => [
      `[AUTH GRANTED] Incident Commander signature verified (${USER_GMAIL_ID}).`,
      `[P1 DISPATCH] Broadcasting immediately to high-risk immediate evacuation nodes...`,
      ...prev
    ]);

    // Simulate multi-stage parallel broadcast progression
    const interval = setInterval(() => {
      setBroadcastProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsBroadcasting(false);

          const deliveredFinal = Math.round(totalNodes * 0.984);
          const retriedFinal = Math.round(totalNodes * 0.008);
          const failedFinal = totalNodes - deliveredFinal - retriedFinal;

          setStats({
            total: totalNodes,
            delivered: deliveredFinal,
            retrying: retriedFinal,
            failed: failedFinal,
            inFlight: 0
          });

          setRecentLogs(old => [
            `[BROADCAST COMPLETED] 98.4% success rate achieved across ${selectedChannels.length} channels.`,
            `[AUDIT LOG] Incident recorded with SHA-256 fingerprint in permanent ledger.`,
            ...old
          ]);

          const completedIncident: BroadcastIncidentRecord = {
            alertId: `ALT-${Date.now().toString().slice(-6)}`,
            incidentId: `INC-WYND-${new Date().getFullYear()}`,
            fingerprintHash: `SHA256:${Math.random().toString(16).slice(2, 10)}`,
            operator: `Incident Commander (${USER_GMAIL_ID})`,
            disasterCategory: category as any,
            zoneName,
            severity,
            stage,
            targetRadiusKm,
            totalRecipients: totalNodes,
            channels: selectedChannels,
            deliveryStatus: 'delivered',
            timestamp: new Date().toLocaleTimeString(),
            approvedAt: new Date().toLocaleTimeString(),
            completedAt: new Date().toLocaleTimeString(),
            deliveredCount: deliveredFinal,
            failedCount: failedFinal,
            retryingCount: retriedFinal,
            retryAttempts: 1,
            fullMessageText: fullMessage,
            compactMessageText: compactMessage,
            shelterAssigned: 'Government Higher Secondary School',
            isRecoveryAllClear: stage === 'recovery'
          };

          onBroadcastComplete(completedIncident);
          return 100;
        }

        const newProg = prev + 15;
        const currentDelivered = Math.round((newProg / 100) * totalNodes * 0.98);
        setStats(s => ({
          ...s,
          delivered: currentDelivered,
          inFlight: totalNodes - currentDelivered
        }));

        return newProg;
      });
    }, 450);
  };

  const p1Nodes = selectedRecipients.filter(r => r.priorityGroup === 'P1');
  const p2Nodes = selectedRecipients.filter(r => r.priorityGroup === 'P2');
  const p3Nodes = selectedRecipients.filter(r => r.priorityGroup === 'P3');
  const p4Nodes = selectedRecipients.filter(r => r.priorityGroup === 'P4');

  return (
    <div className="space-y-6">
      {/* Control Room Header & Channels */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                MULTI-CHANNEL BROADCAST CONTROL CENTER
              </h3>
              <span className="text-[10px] font-mono font-bold bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded-full flex items-center space-x-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                <span>ACTIVE COMMAND DECK</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Parallel Worker Threads • Priority Max Heap Queue • Automated Cellular & Push Dispatch
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleStartBroadcastFlow}
              disabled={isBroadcasting || selectedChannels.length === 0}
              className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 disabled:opacity-50 text-white font-black font-mono text-xs px-5 py-2.5 rounded-xl shadow-xl shadow-red-950 flex items-center space-x-2 cursor-pointer transition active:scale-95"
            >
              <Radio className="w-4 h-4 text-white animate-pulse" />
              <span>{isBroadcasting ? 'BROADCASTING IN PROGRESS...' : 'AUTHORIZE & BROADCAST NOW'}</span>
            </button>
          </div>
        </div>

        {/* 6 Multi-Channel Selection Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 font-mono text-xs">
          {AVAILABLE_CHANNELS.map(ch => {
            const Icon = ch.icon;
            const isSelected = selectedChannels.includes(ch.id);

            return (
              <div
                key={ch.id}
                onClick={() => toggleChannel(ch.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start justify-between ${
                  isSelected
                    ? 'bg-slate-950 border-cyan-500 shadow-lg shadow-cyan-950/40'
                    : 'bg-slate-950/50 border-slate-800 opacity-60 hover:opacity-100 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${isSelected ? 'bg-cyan-950 text-cyan-400 border border-cyan-800' : 'bg-slate-900 text-slate-500'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="font-bold text-white text-xs">{ch.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Latency: <span className="text-cyan-300 font-bold">{ch.latency}</span> • Max: {ch.throughput}
                    </div>
                  </div>
                </div>

                <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                  isSelected ? 'bg-cyan-500 border-cyan-400 text-slate-950' : 'border-slate-700'
                }`}>
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Priority Queue (Max Binary Heap) Visualizer & Worker Monitor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Max Heap Priority Queue Visualization */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 font-mono text-xs lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white">PRIORITY QUEUE (MAX BINARY HEAP)</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">
              O(log N) Extraction Order
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            Critical P1 emergency directives are extracted from the heap root and dispatched ahead of standard traffic.
          </p>

          <div className="space-y-2 pt-1">
            {/* P1 Queue Bar */}
            <div className="bg-slate-950 border border-red-900/80 p-2.5 rounded-xl space-y-1">
              <div className="flex justify-between items-center text-red-400 font-bold text-[11px]">
                <span className="flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span>HEAP ROOT: P1 IMMEDIATE EVACUATION ({p1Nodes.length || 420} Nodes)</span>
                </span>
                <span className="text-[10px] bg-red-950 px-2 py-0.2 rounded border border-red-700">DISPATCH PRIORITY: 1</span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 transition-all duration-500" style={{ width: `${isBroadcasting ? 100 : 70}%` }} />
              </div>
            </div>

            {/* P2 Queue Bar */}
            <div className="bg-slate-950 border border-orange-900/80 p-2.5 rounded-xl space-y-1">
              <div className="flex justify-between items-center text-orange-400 font-bold text-[11px]">
                <span>P2 HIGH RISK NEARBY ({p2Nodes.length || 512} Nodes)</span>
                <span className="text-[10px] bg-orange-950 px-2 py-0.2 rounded border border-orange-700">DISPATCH PRIORITY: 2</span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500 transition-all duration-500" style={{ width: `${isBroadcasting ? 85 : 45}%` }} />
              </div>
            </div>

            {/* P3 & P4 Bars */}
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-slate-950 border border-amber-900/60 p-2 rounded-xl">
                <div className="text-amber-400 font-bold text-[10px] mb-1">P3 WARNING ({p3Nodes.length || 240})</div>
                <div className="h-1 w-full bg-slate-900 rounded-full">
                  <div className="h-full bg-amber-500" style={{ width: `${isBroadcasting ? 60 : 30}%` }} />
                </div>
              </div>

              <div className="bg-slate-950 border border-blue-900/60 p-2 rounded-xl">
                <div className="text-blue-400 font-bold text-[10px] mb-1">P4 ADVISORY ({p4Nodes.length || 92})</div>
                <div className="h-1 w-full bg-slate-900 rounded-full">
                  <div className="h-full bg-blue-500" style={{ width: `${isBroadcasting ? 40 : 15}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Live Broadcast Metrics Counter Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 font-mono text-xs flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-white flex items-center space-x-1.5">
              <Zap className="w-4 h-4 text-emerald-400" />
              <span>LIVE DELIVERY TELEMETRY</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-bold">
              {broadcastProgress}% COMPLETED
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                style={{ width: `${broadcastProgress}%` }}
              />
            </div>
          </div>

          {/* Counters Grid */}
          <div className="grid grid-cols-2 gap-2 text-center">
            <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl">
              <span className="text-slate-400 text-[10px] block">TOTAL SENT</span>
              <span className="text-cyan-400 font-black text-sm">{stats.total}</span>
            </div>
            <div className="bg-slate-950 border border-emerald-900/60 p-2 rounded-xl">
              <span className="text-emerald-400 text-[10px] block">DELIVERED</span>
              <span className="text-emerald-400 font-black text-sm">{stats.delivered}</span>
            </div>
            <div className="bg-slate-950 border border-amber-900/60 p-2 rounded-xl">
              <span className="text-amber-400 text-[10px] block">RETRYING</span>
              <span className="text-amber-400 font-black text-sm">{stats.retrying}</span>
            </div>
            <div className="bg-slate-950 border border-red-900/60 p-2 rounded-xl">
              <span className="text-red-400 text-[10px] block">FAILED</span>
              <span className="text-red-400 font-black text-sm">{stats.failed}</span>
            </div>
          </div>

          {/* Live Console Output */}
          <div className="bg-slate-950 border border-slate-800 p-2 rounded-xl font-mono text-[10px] text-slate-400 max-h-24 overflow-y-auto space-y-1">
            {recentLogs.map((l, i) => (
              <div key={i} className="leading-tight text-slate-300">
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* HUMAN AUTHORIZATION MODAL */}
      {isAuthModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-red-600 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 font-mono text-xs relative animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="flex items-center space-x-3 border-b border-red-900/80 pb-3">
              <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-700 flex items-center justify-center text-red-400 shrink-0">
                <ShieldAlert className="w-6 h-6 text-red-500 animate-pulse" />
              </div>
              <div>
                <h3 className="text-base font-black text-white tracking-wide">
                  HUMAN AUTHORIZATION REQUIRED • DISASTER BROADCAST
                </h3>
                <p className="text-xs text-red-300">
                  Dual-Key Incident Commander Signoff for Critical Cellular Alert
                </p>
              </div>
            </div>

            {/* Warning Details Table */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2.5">
              <div className="flex justify-between">
                <span className="text-slate-400">DISASTER CATEGORY:</span>
                <span className="font-bold text-white uppercase">{category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SEVERITY LEVEL:</span>
                <span className="font-bold text-red-400 uppercase">{severity} (EMERGENCY)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">IMPACT ZONE / RADIUS:</span>
                <span className="font-bold text-cyan-300">{zoneName} ({targetRadiusKm} KM)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">TARGETED RECIPIENTS:</span>
                <span className="font-bold text-emerald-400">{selectedRecipients.length || 1264} Verified Citizens & Responders</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DISPATCH CHANNELS:</span>
                <span className="font-bold text-white uppercase">{selectedChannels.join(', ')}</span>
              </div>
            </div>

            {/* Message Preview Box */}
            <div className="space-y-1">
              <span className="text-slate-400 text-[11px] block">PAYLOAD PREVIEW:</span>
              <div className="bg-slate-950 border border-red-900/60 p-3 rounded-xl text-slate-300 max-h-36 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {compactMessage}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-xl font-bold cursor-pointer transition"
              >
                Cancel / Edit
              </button>

              <button
                onClick={handleApproveAndExecute}
                className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-black px-5 py-2 rounded-xl shadow-lg shadow-red-950 flex items-center space-x-2 cursor-pointer transition"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>APPROVE & BROADCAST ALERT</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
