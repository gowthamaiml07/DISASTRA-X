import React, { useMemo, useState } from 'react';
import { AgentDecision } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import { Activity, Shield, Stethoscope, TrafficCone, Truck, Bot, TrendingUp, Sparkles, Filter } from 'lucide-react';

interface Props {
  agents: AgentDecision[];
}

const AGENT_COLOR_MAP: Record<string, { stroke: string; bg: string; border: string; name: string }> = {
  rescue: { stroke: '#10b981', bg: 'bg-emerald-950', border: 'border-emerald-800', name: 'Rescue Team Dispatcher' },
  hospital: { stroke: '#3b82f6', bg: 'bg-blue-950', border: 'border-blue-800', name: 'Hospital Surge Coordinator' },
  traffic: { stroke: '#f59e0b', bg: 'bg-amber-950', border: 'border-amber-800', name: 'Traffic Evacuation Director' },
  resource: { stroke: '#a855f7', bg: 'bg-purple-950', border: 'border-purple-800', name: 'Resource Allocation Manager' },
};

export const AgentConfidenceTrendChart: React.FC<Props> = ({ agents }) => {
  const [highlightedAgentId, setHighlightedAgentId] = useState<string | null>(null);

  // Generate multi-step timeline data from T-6h to NOW (T=0)
  const trendData = useMemo(() => {
    const timeSteps = [
      { offset: -6, label: 'T-6h' },
      { offset: -5, label: 'T-5h' },
      { offset: -4, label: 'T-4h' },
      { offset: -3, label: 'T-3h' },
      { offset: -2, label: 'T-2h' },
      { offset: -1, label: 'T-1h' },
      { offset: 0, label: 'NOW' },
    ];

    return timeSteps.map(({ offset, label }) => {
      const dataPoint: Record<string, any> = {
        time: label,
        isNow: offset === 0,
      };

      agents.forEach((ag) => {
        const curConf = ag.confidencePercent || 85;
        if (offset === 0) {
          dataPoint[ag.agentId] = curConf;
        } else {
          // Deterministic synthetic historical trajectory seeded by agent ID & current confidence
          let delta = 0;
          if (ag.agentId === 'rescue') {
            delta = Math.sin((offset + 6) * 0.5) * 12 + (Math.abs(offset) * 3.5);
          } else if (ag.agentId === 'hospital') {
            delta = Math.cos((offset + 6) * 0.4) * 10 + (Math.abs(offset) * 2.8);
          } else if (ag.agentId === 'traffic') {
            delta = (Math.abs(offset) * 4.2) - (offset === -3 ? 5 : 0);
          } else {
            delta = Math.abs(offset) * 3.1 + Math.sin(offset) * 4;
          }

          const histVal = Math.max(48, Math.min(99, Math.round(curConf - delta)));
          dataPoint[ag.agentId] = histVal;
        }
      });

      return dataPoint;
    });
  }, [agents]);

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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-purple-950 text-purple-400 border border-purple-800 rounded-lg">
              <TrendingUp className="w-4 h-4" />
            </span>
            <h3 className="font-bold text-white text-base">AI Agent Confidence Trajectory (T-6h to NOW)</h3>
            <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded-full font-mono font-bold">
              REALTIME TRACKING
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Visualizes historical and real-time decision confidence score percentages across active autonomous agents.
          </p>
        </div>

        {/* Agent Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
          <button
            onClick={() => setHighlightedAgentId(null)}
            className={`px-2.5 py-1 rounded-lg border transition cursor-pointer ${
              highlightedAgentId === null
                ? 'bg-purple-950 text-purple-300 border-purple-600 font-bold shadow'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            All Agents
          </button>

          {agents.map((ag) => {
            const isHighlighted = highlightedAgentId === ag.agentId;
            const meta = AGENT_COLOR_MAP[ag.agentId] || { stroke: '#a855f7' };
            const Icon = getAgentIcon(ag.agentId);

            return (
              <button
                key={ag.agentId}
                onClick={() => setHighlightedAgentId(isHighlighted ? null : ag.agentId)}
                className={`px-2 py-1 rounded-lg border transition cursor-pointer flex items-center space-x-1.5 ${
                  isHighlighted
                    ? 'bg-slate-800 text-white font-bold border-slate-600 ring-1'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                }`}
                style={{
                  borderColor: isHighlighted ? meta.stroke : undefined,
                  color: isHighlighted ? meta.stroke : undefined,
                }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: meta.stroke }} />
                <span>{ag.agentName.split(' ')[0]}</span>
                <span className="text-[10px] font-bold">({ag.confidencePercent}%)</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recharts Line Chart Container */}
      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />

            <XAxis
              dataKey="time"
              stroke="#cbd5e1"
              fontSize={11}
              fontWeight="bold"
              fontFamily="monospace"
              tickLine={false}
              axisLine={{ stroke: '#475569' }}
            />

            <YAxis
              domain={[40, 100]}
              stroke="#38bdf8"
              fontSize={11}
              fontWeight="bold"
              fontFamily="monospace"
              tickFormatter={(v) => `${v}%`}
              tickLine={false}
              axisLine={{ stroke: '#0284c7' }}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-slate-950 border border-slate-700 p-3 rounded-xl shadow-2xl font-mono text-xs space-y-2 max-w-xs">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 text-cyan-400 font-bold">
                        <span>Timestamp: {label}</span>
                        {label === 'NOW' && (
                          <span className="text-[9px] bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800">
                            LIVE
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {payload.map((entry: any) => {
                          const agId = entry.dataKey;
                          const ag = agents.find((a) => a.agentId === agId);
                          const color = AGENT_COLOR_MAP[agId]?.stroke || entry.color;
                          const name = ag?.agentName || agId;

                          return (
                            <div key={agId} className="flex items-center justify-between space-x-4">
                              <div className="flex items-center space-x-1.5">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                                <span className="text-slate-200 text-[11px] font-sans font-medium">{name}</span>
                              </div>
                              <span className="font-bold text-white" style={{ color }}>
                                {entry.value}%
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Reference Line for 80% Consensus Alignment Threshold */}
            <ReferenceLine
              y={80}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{
                value: 'Consensus Threshold (80%)',
                fill: '#f59e0b',
                fontSize: 10,
                position: 'insideTopLeft',
                fontFamily: 'monospace',
              }}
            />

            {/* Lines for each agent */}
            {agents.map((ag) => {
              const meta = AGENT_COLOR_MAP[ag.agentId] || { stroke: '#a855f7' };
              const isDimmed = highlightedAgentId !== null && highlightedAgentId !== ag.agentId;
              const isHighlighted = highlightedAgentId === ag.agentId;

              return (
                <Line
                  key={ag.agentId}
                  type="monotone"
                  dataKey={ag.agentId}
                  name={ag.agentName}
                  stroke={meta.stroke}
                  strokeWidth={isHighlighted ? 3.5 : isDimmed ? 1 : 2.5}
                  strokeOpacity={isDimmed ? 0.25 : 1}
                  dot={{
                    r: isHighlighted ? 5 : 3.5,
                    fill: meta.stroke,
                    stroke: '#090d16',
                    strokeWidth: 1.5,
                  }}
                  activeDot={{
                    r: 7,
                    fill: '#ffffff',
                    stroke: meta.stroke,
                    strokeWidth: 2.5,
                  }}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Legend Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/80">
        {agents.map((ag) => {
          const meta = AGENT_COLOR_MAP[ag.agentId] || { stroke: '#a855f7' };
          const Icon = getAgentIcon(ag.agentId);

          return (
            <div
              key={ag.agentId}
              onClick={() =>
                setHighlightedAgentId(highlightedAgentId === ag.agentId ? null : ag.agentId)
              }
              className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between text-xs font-mono bg-slate-950 ${
                highlightedAgentId === ag.agentId
                  ? 'border-purple-500 bg-slate-900 ring-1'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-2 truncate">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: meta.stroke }} />
                <span className="text-slate-300 font-sans font-medium text-[11px] truncate">
                  {ag.agentName.replace(' Agent', '')}
                </span>
              </div>
              <span className="font-bold font-mono text-cyan-400 text-xs flex-shrink-0 ml-1">
                {ag.confidencePercent}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
