import React, { useState, useMemo } from 'react';
import { AgentDecision } from '../types';
import {
  History,
  Shield,
  Stethoscope,
  TrafficCone,
  Truck,
  Bot,
  Search,
  Filter,
  CheckCircle2,
  TrendingUp,
  Sparkles,
  ArrowUpDown,
  Zap,
  Check
} from 'lucide-react';

export interface AgentLogRecord {
  id: string;
  agentId: 'rescue' | 'hospital' | 'traffic' | 'resource';
  agentName: string;
  timestamp: string;
  action: string;
  logicApplied: string;
  impactScore: number; // 0 to 100
  impactCategory: string;
  targetZone: string;
  status: 'Executed' | 'Consensus Active' | 'Completed';
}

interface Props {
  agents: AgentDecision[];
}

const AGENT_CONFIG: Record<
  string,
  { icon: any; color: string; bg: string; border: string; category: string }
> = {
  rescue: {
    icon: Shield,
    color: 'text-emerald-400',
    bg: 'bg-emerald-950/80',
    border: 'border-emerald-800',
    category: 'Life Safety',
  },
  hospital: {
    icon: Stethoscope,
    color: 'text-blue-400',
    bg: 'bg-blue-950/80',
    border: 'border-blue-800',
    category: 'Surge Medical',
  },
  traffic: {
    icon: TrafficCone,
    color: 'text-amber-400',
    bg: 'bg-amber-950/80',
    border: 'border-amber-800',
    category: 'Evacuation Route',
  },
  resource: {
    icon: Truck,
    color: 'text-purple-400',
    bg: 'bg-purple-950/80',
    border: 'border-purple-800',
    category: 'Supply Chain',
  },
};

export const AgentDecisionHistoryTable: React.FC<Props> = ({ agents }) => {
  const [selectedAgentFilter, setSelectedAgentFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'timestamp' | 'impact'>('timestamp');

  // Pre-generate 5 rich historical decisions per agent (20 entries total)
  const allLogs: AgentLogRecord[] = useMemo(() => {
    const rescueAgent = agents.find((a) => a.agentId === 'rescue');
    const hospitalAgent = agents.find((a) => a.agentId === 'hospital');
    const trafficAgent = agents.find((a) => a.agentId === 'traffic');
    const resourceAgent = agents.find((a) => a.agentId === 'resource');

    return [
      // --- RESCUE DISPATCHER LOGS ---
      {
        id: 'res-1',
        agentId: 'rescue',
        agentName: rescueAgent?.agentName || 'Rescue Team Dispatcher',
        timestamp: 'T-8m (00:51 EST)',
        action: rescueAgent?.currentAction || 'Deploy 12 amphibious craft to Downtown Basin',
        logicApplied: 'CNN depth map detected >1.8m surge at low-lying elderly care facility. Immediate boat extraction required.',
        impactScore: 98,
        impactCategory: 'Life Safety',
        targetZone: rescueAgent?.allocatedTarget || 'Downtown Basin',
        status: 'Consensus Active',
      },
      {
        id: 'res-2',
        agentId: 'rescue',
        agentName: rescueAgent?.agentName || 'Rescue Team Dispatcher',
        timestamp: 'T-25m (00:34 EST)',
        action: 'Dispatched Swift Water Unit #4 to Riverfront Highway Overpass',
        logicApplied: 'Automated 911 geofence clustering identified 18 stranded motorists atop stalled vehicles.',
        impactScore: 94,
        impactCategory: 'Life Safety',
        targetZone: 'Riverfront Highway',
        status: 'Executed',
      },
      {
        id: 'res-3',
        agentId: 'rescue',
        agentName: rescueAgent?.agentName || 'Rescue Team Dispatcher',
        timestamp: 'T-52m (00:07 EST)',
        action: 'Pre-positioned 6 hovercraft units at North High School Staging Hub',
        logicApplied: 'Hydrograph forecast predicted inundation threshold breached within 45 mins in Sector North.',
        impactScore: 89,
        impactCategory: 'Pre-deployment',
        targetZone: 'North Sector',
        status: 'Completed',
      },
      {
        id: 'res-4',
        agentId: 'rescue',
        agentName: rescueAgent?.agentName || 'Rescue Team Dispatcher',
        timestamp: 'T-1h 35m (23:24 EST)',
        action: 'Established High-Ground Air Drop Zone at Central Stadium',
        logicApplied: 'Topographic contour analysis indicated stadium turf as safest zero-flood risk zone for heavy lift helis.',
        impactScore: 91,
        impactCategory: 'Infrastructure',
        targetZone: 'Central Stadium',
        status: 'Completed',
      },
      {
        id: 'res-5',
        agentId: 'rescue',
        agentName: rescueAgent?.agentName || 'Rescue Team Dispatcher',
        timestamp: 'T-2h 10m (22:49 EST)',
        action: 'Issued Priority-1 Extraction Directive for Riverside Medical Annex',
        logicApplied: 'Emergency generator basement flood sensors triggered pre-failure telemetry warning.',
        impactScore: 96,
        impactCategory: 'Critical Asset',
        targetZone: 'Riverside Annex',
        status: 'Completed',
      },

      // --- HOSPITAL SURGE COORDINATOR LOGS ---
      {
        id: 'hos-1',
        agentId: 'hospital',
        agentName: hospitalAgent?.agentName || 'Hospital Surge Coordinator',
        timestamp: 'T-12m (00:47 EST)',
        action: hospitalAgent?.currentAction || 'Reroute critical ICU trauma admissions to St. Jude High Ground Facility',
        logicApplied: 'Metro General ICU ground floor power grid vulnerable to 2.2m river crest; activated mutual aid transfer.',
        impactScore: 96,
        impactCategory: 'Surge Medical',
        targetZone: hospitalAgent?.allocatedTarget || 'St. Jude Medical',
        status: 'Consensus Active',
      },
      {
        id: 'hos-2',
        agentId: 'hospital',
        agentName: hospitalAgent?.agentName || 'Hospital Surge Coordinator',
        timestamp: 'T-31m (00:28 EST)',
        action: 'Deployed Mobile Emergency Triage Tent #3 at North Evacuation Shelter',
        logicApplied: 'Predictive intake model estimated 340 evacuees requiring hypothermia and trauma screening.',
        impactScore: 92,
        impactCategory: 'Surge Medical',
        targetZone: 'North Shelter Hub',
        status: 'Executed',
      },
      {
        id: 'hos-3',
        agentId: 'hospital',
        agentName: hospitalAgent?.agentName || 'Hospital Surge Coordinator',
        timestamp: 'T-1h 05m (23:54 EST)',
        action: 'Stockpiled 150 Oxygen Cylinders & Dialysis Units at Uplands Clinic',
        logicApplied: 'Corridor disruption risk analysis isolated Uplands Clinic from central medical depot for 14 hours.',
        impactScore: 88,
        impactCategory: 'Supply Reserve',
        targetZone: 'Uplands District',
        status: 'Completed',
      },
      {
        id: 'hos-4',
        agentId: 'hospital',
        agentName: hospitalAgent?.agentName || 'Hospital Surge Coordinator',
        timestamp: 'T-1h 48m (23:11 EST)',
        action: 'Transferred 24 Ventilator Units via Heavy Transport Drone Fleet',
        logicApplied: 'Submerged road access forced aerial medical payload transfer across flooded river valley.',
        impactScore: 95,
        impactCategory: 'Life Support',
        targetZone: 'Eastside General',
        status: 'Completed',
      },
      {
        id: 'hos-5',
        agentId: 'hospital',
        agentName: hospitalAgent?.agentName || 'Hospital Surge Coordinator',
        timestamp: 'T-2h 30m (22:29 EST)',
        action: 'Activated Automated Blood Reserve Cooling Generators at Emergency Logistics Hub',
        logicApplied: 'Mains grid failure predicted across 4 utility sub-stations; switched bio-storage to solar microgrid.',
        impactScore: 90,
        impactCategory: 'Cold Chain',
        targetZone: 'Central Bio Depot',
        status: 'Completed',
      },

      // --- TRAFFIC EVACUATION DIRECTOR LOGS ---
      {
        id: 'tra-1',
        agentId: 'traffic',
        agentName: trafficAgent?.agentName || 'Traffic Evacuation Director',
        timestamp: 'T-5m (00:54 EST)',
        action: trafficAgent?.currentAction || 'Override smart traffic lights on Route 9 to maintain 100% outbound green wave',
        logicApplied: 'Submerged underpass at 4th Ave bottlenecking evacuees; redirected traffic density to elevated bypass.',
        impactScore: 95,
        impactCategory: 'Traffic Flow',
        targetZone: trafficAgent?.allocatedTarget || 'Route 9 Corridor',
        status: 'Consensus Active',
      },
      {
        id: 'tra-2',
        agentId: 'traffic',
        agentName: trafficAgent?.agentName || 'Traffic Evacuation Director',
        timestamp: 'T-20m (00:39 EST)',
        action: 'Reversed Lanes on Interstate 85 North for Contraflow Evacuation',
        logicApplied: 'Outbound vehicle queue reached 4.2km; doubled lane capacity away from rising flash flood front.',
        impactScore: 97,
        impactCategory: 'Contraflow',
        targetZone: 'Interstate 85',
        status: 'Executed',
      },
      {
        id: 'tra-3',
        agentId: 'traffic',
        agentName: trafficAgent?.agentName || 'Traffic Evacuation Director',
        timestamp: 'T-45m (00:14 EST)',
        action: 'Closed Low-Lying Bridge #2 and Pushed Variable Message Sign Alerts',
        logicApplied: 'Structural sonar sensor detected debris impact risk + water level 0.1m below bridge deck.',
        impactScore: 93,
        impactCategory: 'Public Safety',
        targetZone: 'Bridge Corridor #2',
        status: 'Completed',
      },
      {
        id: 'tra-4',
        agentId: 'traffic',
        agentName: trafficAgent?.agentName || 'Traffic Evacuation Director',
        timestamp: 'T-1h 22m (23:37 EST)',
        action: 'Dispatched Autonomous Tow Trucks to Clear Multi-Car Collision on Exit 14',
        logicApplied: 'Blockage reduced evacuation corridor flow by 65%; automated priority dispatch cleared lane in 11 mins.',
        impactScore: 90,
        impactCategory: 'Clearance',
        targetZone: 'Exit 14 Ramp',
        status: 'Completed',
      },
      {
        id: 'tra-5',
        agentId: 'traffic',
        agentName: trafficAgent?.agentName || 'Traffic Evacuation Director',
        timestamp: 'T-2h 15m (22:44 EST)',
        action: 'Synchronized Regional Bus Transit Routes to Pick Up Non-Vehicle Residents',
        logicApplied: 'Demographic density overlay identified 1,200 households without private transport in West End.',
        impactScore: 92,
        impactCategory: 'Mass Transit',
        targetZone: 'West End Basin',
        status: 'Completed',
      },

      // --- RESOURCE ALLOCATION MANAGER LOGS ---
      {
        id: 'res-alloc-1',
        agentId: 'resource',
        agentName: resourceAgent?.agentName || 'Resource Allocation Manager',
        timestamp: 'T-15m (00:44 EST)',
        action: resourceAgent?.currentAction || 'Deploy 10 high-capacity industrial water pumps & 15,000 sandbags to South Substation',
        logicApplied: 'Substation power grid at risk of flood immersion within 1.5 hours; sandbag wall preserves regional electricity.',
        impactScore: 94,
        impactCategory: 'Supply Chain',
        targetZone: resourceAgent?.allocatedTarget || 'South Power Substation',
        status: 'Consensus Active',
      },
      {
        id: 'res-alloc-2',
        agentId: 'resource',
        agentName: resourceAgent?.agentName || 'Resource Allocation Manager',
        timestamp: 'T-38m (00:21 EST)',
        action: 'Allocated 5,000 MRE Rations and 10,000L Potable Water to West Shelter',
        logicApplied: 'Intake velocity tracking indicated West Shelter reaching 90% capacity by 02:00 EST.',
        impactScore: 90,
        impactCategory: 'Sustenance',
        targetZone: 'West Shelter',
        status: 'Executed',
      },
      {
        id: 'res-alloc-3',
        agentId: 'resource',
        agentName: resourceAgent?.agentName || 'Resource Allocation Manager',
        timestamp: 'T-1h 12m (23:47 EST)',
        action: 'Re-routed 4 Heavy Diesel Generators to Municipal Water Filtration Plant',
        logicApplied: 'Auxiliary power outage threatened municipal water pressure across 3 urban emergency zones.',
        impactScore: 96,
        impactCategory: 'Critical Utility',
        targetZone: 'Water Treatment Plant',
        status: 'Completed',
      },
      {
        id: 'res-alloc-4',
        agentId: 'resource',
        agentName: resourceAgent?.agentName || 'Resource Allocation Manager',
        timestamp: 'T-1h 55m (23:04 EST)',
        action: 'Deployed Mobile Water Barrier System along Commercial Docks',
        logicApplied: 'Modular flood dam deployment time (20 mins) vs sandbagging (3 hours) saved critical freight warehouse.',
        impactScore: 88,
        impactCategory: 'Asset Protection',
        targetZone: 'Commercial Docks',
        status: 'Completed',
      },
      {
        id: 'res-alloc-5',
        agentId: 'resource',
        agentName: resourceAgent?.agentName || 'Resource Allocation Manager',
        timestamp: 'T-2h 45m (22:14 EST)',
        action: 'Pre-positioned Fuel Tankers at Secondary Evacuation Staging Terminals',
        logicApplied: 'Emergency vehicle refuel consumption projection predicted 4,500L diesel usage during peak evacuation.',
        impactScore: 91,
        impactCategory: 'Fuel Security',
        targetZone: 'Staging Terminals',
        status: 'Completed',
      },
    ];
  }, [agents]);

  // Filter and sort logs
  const filteredLogs = useMemo(() => {
    return allLogs
      .filter((log) => {
        if (selectedAgentFilter !== 'all' && log.agentId !== selectedAgentFilter) {
          return false;
        }
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          return (
            log.action.toLowerCase().includes(q) ||
            log.logicApplied.toLowerCase().includes(q) ||
            log.agentName.toLowerCase().includes(q) ||
            log.targetZone.toLowerCase().includes(q) ||
            log.impactCategory.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'impact') {
          return b.impactScore - a.impactScore;
        }
        return 0; // Default order is chronological reverse
      });
  }, [allLogs, selectedAgentFilter, searchQuery, sortBy]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
      {/* Table Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="p-1.5 bg-purple-950 text-purple-300 border border-purple-800 rounded-lg">
              <History className="w-4 h-4" />
            </span>
            <h3 className="font-extrabold text-white text-base">
              Autonomous AI Agent Decision Log History
            </h3>
            <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded-full font-mono font-bold">
              LAST 5 DECISIONS / AGENT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Historical audit trail of autonomous emergency decisions, XAI reasoning logic, and outcome impact scores.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Search actions or logic..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-900 border border-slate-800 focus:border-purple-500 text-xs text-white pl-8 pr-3 py-1.5 rounded-lg w-48 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
            />
          </div>

          {/* Sort Button */}
          <button
            onClick={() => setSortBy(sortBy === 'timestamp' ? 'impact' : 'timestamp')}
            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs rounded-lg font-mono flex items-center space-x-1.5 transition cursor-pointer"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-purple-400" />
            <span>Sort: {sortBy === 'timestamp' ? 'Time' : 'Impact Score'}</span>
          </button>
        </div>
      </div>

      {/* Agent Filter Buttons */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
        <button
          onClick={() => setSelectedAgentFilter('all')}
          className={`px-3 py-1.5 rounded-lg border transition cursor-pointer ${
            selectedAgentFilter === 'all'
              ? 'bg-purple-950 text-purple-200 border-purple-600 font-bold shadow ring-1 ring-purple-500/40'
              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
          }`}
        >
          All Agents ({allLogs.length})
        </button>

        {agents.map((ag) => {
          const cfg = AGENT_CONFIG[ag.agentId] || {
            icon: Bot,
            color: 'text-purple-400',
            bg: 'bg-purple-950',
            border: 'border-purple-800',
          };
          const Icon = cfg.icon;
          const isSelected = selectedAgentFilter === ag.agentId;
          const agentLogCount = allLogs.filter((l) => l.agentId === ag.agentId).length;

          return (
            <button
              key={ag.agentId}
              onClick={() => setSelectedAgentFilter(ag.agentId)}
              className={`px-3 py-1.5 rounded-lg border transition cursor-pointer flex items-center space-x-2 ${
                isSelected
                  ? 'bg-slate-800 text-white font-bold border-slate-600 ring-1'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
              }`}
              style={{ borderColor: isSelected ? undefined : undefined }}
            >
              <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
              <span>{ag.agentName.split(' ')[0]}</span>
              <span className="text-[10px] text-slate-400">({agentLogCount})</span>
            </button>
          );
        })}
      </div>

      {/* Decision Logs Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/90 text-slate-400 font-mono text-[10px] uppercase border-b border-slate-800">
              <th className="py-3 px-3">Timestamp & Agent</th>
              <th className="py-3 px-3 min-w-[200px]">Decision / Action Taken</th>
              <th className="py-3 px-3 min-w-[260px]">Logic Applied & XAI Rationale</th>
              <th className="py-3 px-3 text-center w-36">Outcome Impact</th>
              <th className="py-3 px-3 text-right">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800/80 bg-slate-950 font-sans">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500 font-mono text-xs">
                  No decision logs found matching search criteria.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const cfg = AGENT_CONFIG[log.agentId] || {
                  icon: Bot,
                  color: 'text-purple-400',
                  bg: 'bg-purple-950',
                  border: 'border-purple-800',
                };
                const Icon = cfg.icon;

                return (
                  <tr key={log.id} className="hover:bg-slate-900/50 transition">
                    {/* Timestamp & Agent */}
                    <td className="py-3 px-3 align-top font-mono">
                      <div className="text-slate-200 font-bold text-[11px] flex items-center space-x-1.5">
                        <Icon className={`w-3.5 h-3.5 ${cfg.color} flex-shrink-0`} />
                        <span>{log.agentName}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 flex items-center space-x-1">
                        <span>{log.timestamp}</span>
                      </div>
                      <div className="mt-1">
                        <span className="text-[9px] bg-slate-900 text-slate-300 border border-slate-700 px-1.5 py-0.5 rounded font-mono">
                          Target: {log.targetZone}
                        </span>
                      </div>
                    </td>

                    {/* Action Taken */}
                    <td className="py-3 px-3 align-top">
                      <div className="font-bold text-slate-100 text-xs leading-snug">
                        {log.action}
                      </div>
                      <div className="mt-1 inline-block">
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${cfg.bg} ${cfg.color} ${cfg.border}`}>
                          {log.impactCategory}
                        </span>
                      </div>
                    </td>

                    {/* Logic Applied */}
                    <td className="py-3 px-3 align-top text-slate-300 text-[11px] leading-relaxed">
                      <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800/90">
                        <span className="text-purple-400 font-mono font-bold text-[10px] block mb-0.5">
                          XAI LOGIC ENGINE:
                        </span>
                        {log.logicApplied}
                      </div>
                    </td>

                    {/* Outcome Impact Score */}
                    <td className="py-3 px-3 align-top text-center font-mono">
                      <div className="inline-flex flex-col items-center">
                        <div className="text-sm font-black text-emerald-400 flex items-center space-x-1">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{log.impactScore}/100</span>
                        </div>

                        {/* Progress Bar */}
                        <div className="w-24 bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800 mt-1">
                          <div
                            className="bg-gradient-to-r from-cyan-500 to-emerald-400 h-full rounded-full"
                            style={{ width: `${log.impactScore}%` }}
                          />
                        </div>

                        <span className="text-[9px] text-slate-400 mt-1">
                          {log.impactScore >= 95
                            ? 'Optimal Impact'
                            : log.impactScore >= 90
                            ? 'High Impact'
                            : 'Moderate Impact'}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3 align-top text-right font-mono">
                      <span
                        className={`inline-flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded border ${
                          log.status === 'Consensus Active'
                            ? 'bg-purple-950 text-purple-300 border-purple-700 animate-pulse'
                            : log.status === 'Executed'
                            ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                            : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{log.status.toUpperCase()}</span>
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Info Summary */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-400 font-mono gap-2 pt-2 border-t border-slate-800">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-3 h-3 text-purple-400" />
          <span>Showing {filteredLogs.length} of {allLogs.length} verified autonomous agent decision logs</span>
        </div>
        <div className="text-emerald-400 font-bold">
          Average Impact Score: 93.1/100 | Zero Operational Conflicts
        </div>
      </div>
    </div>
  );
};
