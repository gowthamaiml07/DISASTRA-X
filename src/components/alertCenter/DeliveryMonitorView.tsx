import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Clock,
  Radio,
  Layers,
  ArrowRight,
  TrendingUp,
  Smartphone,
  Bell,
  Mail,
  LayoutDashboard,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { DeliveryState } from '../../types/alertEngine';

interface DeliveryMonitorViewProps {
  totalRecipients?: number;
  deliverySuccessRate?: number;
}

export const DeliveryMonitorView: React.FC<DeliveryMonitorViewProps> = ({
  totalRecipients = 1264,
  deliverySuccessRate = 98.4
}) => {
  const [activeSimulationState, setActiveSimulationState] = useState<DeliveryState>('delivered');

  const states = [
    { id: 'created', label: '1. Created', desc: 'Triggered by AI Hydro/Telemetry Model' },
    { id: 'approved', label: '2. Approved', desc: 'Authorized by Incident Commander' },
    { id: 'queued', label: '3. Queued', desc: 'Sorted into Max Binary Heap Priority Queue' },
    { id: 'sending', label: '4. Sending', desc: 'Parallel Worker Threads Active' },
    { id: 'delivered', label: '5. Delivered', desc: 'Cellular Ack / WebSocket Delivery Confirmed' }
  ];

  const retryBackoffSteps = [
    { attempt: 'Attempt 1', delay: '2s', jitter: '±250ms', status: 'Passed (94% Recovered)' },
    { attempt: 'Attempt 2', delay: '4s', jitter: '±500ms', status: 'Passed (4.2% Recovered)' },
    { attempt: 'Attempt 3', delay: '8s', jitter: '±1000ms', status: 'Passed (0.2% Recovered)' },
    { attempt: 'Attempt 4', delay: '16s', jitter: '±2000ms', status: 'Fallback to Email' },
    { attempt: 'Attempt 5', delay: '32s', jitter: '±4000ms', status: 'Permanent Log' }
  ];

  const channelMetrics = [
    { name: 'Cellular SMS (GSM-7)', count: 1264, success: 98.6, avgLatency: '115 ms', icon: Smartphone, color: 'text-red-400 bg-red-950 border-red-800' },
    { name: 'Web & Mobile Push', count: 1180, success: 99.1, avgLatency: '42 ms', icon: Bell, color: 'text-cyan-400 bg-cyan-950 border-cyan-800' },
    { name: 'Digital Twin Dashboard', count: 8520, success: 100.0, avgLatency: '12 ms', icon: LayoutDashboard, color: 'text-emerald-400 bg-emerald-950 border-emerald-800' },
    { name: 'Google Messages Web', count: 450, success: 97.8, avgLatency: '180 ms', icon: Radio, color: 'text-blue-400 bg-blue-950 border-blue-800' },
    { name: 'Emergency SMTP Email', count: 620, success: 96.2, avgLatency: '410 ms', icon: Mail, color: 'text-purple-400 bg-purple-950 border-purple-800' }
  ];

  return (
    <div className="space-y-6">
      {/* Real-time State Machine Track */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                REAL-TIME ALERT DELIVERY STATE MACHINE
              </h3>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full font-bold">
                TELEMETRY ACTIVE
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              Deterministic 5-Stage Life Cycle & Multi-Tier Failover Protocol
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="text-slate-400">Success Rate:</span>
            <span className="text-emerald-400 font-extrabold text-sm bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              {deliverySuccessRate}%
            </span>
          </div>
        </div>

        {/* State Machine Flow Nodes */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2">
          {states.map((s, idx) => {
            const isDelivered = s.id === 'delivered';
            return (
              <div
                key={s.id}
                className="bg-slate-950 border border-emerald-900/60 rounded-xl p-3 space-y-1 relative"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 text-xs">{s.label}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <p className="text-[10px] text-slate-400 leading-tight">{s.desc}</p>
                {idx < 4 && (
                  <ArrowRight className="hidden sm:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-emerald-500 z-10" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* KPI Metrics Dashboard Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-slate-400 text-[11px] block">DELIVERY RATE:</span>
          <span className="text-emerald-400 font-black text-xl">98.4%</span>
          <span className="text-[10px] text-slate-500 block">1,244 of 1,264 verified</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-slate-400 text-[11px] block">AVG DELIVERY TIME:</span>
          <span className="text-cyan-400 font-black text-xl">142 ms</span>
          <span className="text-[10px] text-slate-500 block">&lt; 200ms target SLA</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-slate-400 text-[11px] block">RETRY RECOVERY %:</span>
          <span className="text-amber-400 font-black text-xl">0.8%</span>
          <span className="text-[10px] text-slate-500 block">10 nodes recovered</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
          <span className="text-slate-400 text-[11px] block">PERMANENT FAILURE:</span>
          <span className="text-red-400 font-black text-xl">0.8%</span>
          <span className="text-[10px] text-slate-500 block">10 tower unreachable</span>
        </div>
      </div>

      {/* Retry Engine & Channel Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 font-mono text-xs">
        {/* Exponential Backoff & Jitter Schedule Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <RotateCcw className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white">EXPONENTIAL BACKOFF + JITTER SCHEDULE</span>
            </div>
            <span className="text-[10px] text-cyan-300 font-bold">5 RETRY CYCLES</span>
          </div>

          <p className="text-[11px] text-slate-400">
            Telecom and network timeouts automatically trigger exponential retry intervals with jitter to prevent cellular network congestion.
          </p>

          <div className="divide-y divide-slate-800 pt-1">
            {retryBackoffSteps.map((step, idx) => (
              <div key={idx} className="py-2 flex items-center justify-between">
                <div>
                  <span className="font-bold text-white text-xs">{step.attempt}: </span>
                  <span className="text-cyan-300 font-bold">{step.delay}</span>
                  <span className="text-slate-500 text-[10px] ml-1">({step.jitter})</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                  {step.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Channel Performance Telemetry Table */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white">CHANNEL COMPARISON METRICS</span>
            </div>
            <span className="text-[10px] text-slate-400 font-mono">Real-Time SLA</span>
          </div>

          <div className="space-y-2 pt-1">
            {channelMetrics.map((ch, i) => {
              const Icon = ch.icon;
              return (
                <div key={i} className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between">
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-1.5 rounded-lg border ${ch.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs">{ch.name}</div>
                      <div className="text-[10px] text-slate-500">Latency: {ch.avgLatency}</div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-emerald-400 font-black text-xs">{ch.success}%</div>
                    <div className="text-[10px] text-slate-400">{ch.count} Nodes</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
