import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  CheckSquare,
  Square,
  ShieldCheck,
  MapPin,
  Phone,
  Building2,
  AlertTriangle,
  Flame,
  ArrowUpDown,
  Plus,
  RefreshCw
} from 'lucide-react';
import { RecipientContact, RecipientGroup, PriorityGroup } from '../../types/alertEngine';
import { RECIPIENT_GROUPS_CONFIG } from '../../data/alertRecipientsData';

interface RecipientManagerViewProps {
  contacts: RecipientContact[];
  selectedRadiusKm: number;
  onRadiusChange: (radiusKm: number) => void;
  onToggleContact: (id: string) => void;
  onSelectAll: (select: boolean) => void;
  onAddCustomContact?: (contact: Partial<RecipientContact>) => void;
}

const RADIUS_OPTIONS = [0.5, 1.0, 2.0, 5.0, 10.0, 25.0];

export const RecipientManagerView: React.FC<RecipientManagerViewProps> = ({
  contacts,
  selectedRadiusKm,
  onRadiusChange,
  onToggleContact,
  onSelectAll
}) => {
  const [selectedGroup, setSelectedGroup] = useState<RecipientGroup | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<PriorityGroup | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContacts = contacts.filter(c => {
    const matchesGroup = selectedGroup === 'all' || c.group === selectedGroup;
    const matchesPriority = selectedPriority === 'all' || c.priorityGroup === selectedPriority;
    const matchesSearch =
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      c.zoneName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesGroup && matchesPriority && matchesSearch;
  });

  const totalSelected = contacts.filter(c => c.selected).length;
  const insideRadiusCount = contacts.filter(c => c.isInsideHazardRadius).length;

  const p1Count = contacts.filter(c => c.priorityGroup === 'P1').length;
  const p2Count = contacts.filter(c => c.priorityGroup === 'P2').length;
  const p3Count = contacts.filter(c => c.priorityGroup === 'P3').length;
  const p4Count = contacts.filter(c => c.priorityGroup === 'P4').length;

  return (
    <div className="space-y-6">
      {/* Priority Summary Grid & Formula Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                RECIPIENT RISK PRIORITIZATION & GIS R-TREE INDEX
              </h3>
              <span className="text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full">
                O(log N) Performance
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Priority Formula: 40% Inundation Risk + 25% Distance Proximity + 20% Vulnerability + 15% Severity Score
            </p>
          </div>

          <div className="flex items-center space-x-2 text-xs font-mono">
            <span className="text-slate-400">Total Selected:</span>
            <span className="text-cyan-400 font-black text-sm bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
              {totalSelected} / {contacts.length}
            </span>
          </div>
        </div>

        {/* 4 Priority Group Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div
            onClick={() => setSelectedPriority(selectedPriority === 'P1' ? 'all' : 'P1')}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              selectedPriority === 'P1'
                ? 'bg-red-950 border-red-500 shadow-lg shadow-red-900/30'
                : 'bg-slate-950 border-red-950/60 hover:border-red-800'
            }`}
          >
            <div className="flex justify-between items-center text-red-400 font-bold text-[11px] mb-1">
              <span>P1 - IMMEDIATE EVAC</span>
              <span className="text-xs bg-red-900/60 px-1.5 py-0.2 rounded border border-red-700">{p1Count}</span>
            </div>
            <p className="text-[10px] text-slate-400">Critical hazard ground floors & infants/elderly</p>
          </div>

          <div
            onClick={() => setSelectedPriority(selectedPriority === 'P2' ? 'all' : 'P2')}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              selectedPriority === 'P2'
                ? 'bg-orange-950 border-orange-500 shadow-lg shadow-orange-900/30'
                : 'bg-slate-950 border-orange-950/60 hover:border-orange-800'
            }`}
          >
            <div className="flex justify-between items-center text-orange-400 font-bold text-[11px] mb-1">
              <span>P2 - HIGH RISK NEARBY</span>
              <span className="text-xs bg-orange-900/60 px-1.5 py-0.2 rounded border border-orange-700">{p2Count}</span>
            </div>
            <p className="text-[10px] text-slate-400">Perimeter wards & medical emergency staging</p>
          </div>

          <div
            onClick={() => setSelectedPriority(selectedPriority === 'P3' ? 'all' : 'P3')}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              selectedPriority === 'P3'
                ? 'bg-amber-950 border-amber-500 shadow-lg shadow-amber-900/30'
                : 'bg-slate-950 border-amber-950/60 hover:border-amber-800'
            }`}
          >
            <div className="flex justify-between items-center text-amber-400 font-bold text-[11px] mb-1">
              <span>P3 - WARNING ZONE</span>
              <span className="text-xs bg-amber-900/60 px-1.5 py-0.2 rounded border border-amber-700">{p3Count}</span>
            </div>
            <p className="text-[10px] text-slate-400">Upstream sectors on high alert standby</p>
          </div>

          <div
            onClick={() => setSelectedPriority(selectedPriority === 'P4' ? 'all' : 'P4')}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              selectedPriority === 'P4'
                ? 'bg-blue-950 border-blue-500 shadow-lg shadow-blue-900/30'
                : 'bg-slate-950 border-blue-950/60 hover:border-blue-800'
            }`}
          >
            <div className="flex justify-between items-center text-blue-400 font-bold text-[11px] mb-1">
              <span>P4 - AWARENESS ZONE</span>
              <span className="text-xs bg-blue-900/60 px-1.5 py-0.2 rounded border border-blue-700">{p4Count}</span>
            </div>
            <p className="text-[10px] text-slate-400">District command desks & general advisory</p>
          </div>
        </div>
      </div>

      {/* Radius & Group Filters Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4 font-mono text-xs">
        {/* Radius Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-slate-400 font-bold flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-red-400" />
              <span>GIS HAZARD RADIUS:</span>
            </span>
            <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
              {RADIUS_OPTIONS.map(r => (
                <button
                  key={r}
                  onClick={() => onRadiusChange(r)}
                  className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer border ${
                    selectedRadiusKm === r
                      ? 'bg-red-600 text-white border-red-500 shadow-md shadow-red-600/30'
                      : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {r >= 1 ? `${r} KM` : `${r * 1000}m`}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => onSelectAll(true)}
              className="bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-cyan-800/80 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Select All ({contacts.length})
            </button>
            <button
              onClick={() => onSelectAll(false)}
              className="bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800 px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* 10 Group Filter Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setSelectedGroup('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 border ${
              selectedGroup === 'all'
                ? 'bg-cyan-950 text-cyan-300 border-cyan-600'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            All Groups ({contacts.length})
          </button>

          {RECIPIENT_GROUPS_CONFIG.map(grp => {
            const count = contacts.filter(c => c.group === grp.id).length;
            const isSelected = selectedGroup === grp.id;
            return (
              <button
                key={grp.id}
                onClick={() => setSelectedGroup(grp.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition cursor-pointer shrink-0 border flex items-center space-x-1.5 ${
                  isSelected
                    ? `${grp.defaultColor} shadow-md font-extrabold`
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <span>{grp.icon}</span>
                <span>{grp.label}</span>
                <span className="text-[10px] opacity-70">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search recipient by name, phone (+91), or sector ward..."
            className="bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-3 py-2 w-full focus:outline-none focus:border-cyan-500 text-xs"
          />
        </div>
      </div>

      {/* Recipient Contacts Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl overflow-hidden font-mono text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase">
                <th className="py-3 px-4 w-12 text-center">Select</th>
                <th className="py-3 px-4">Priority / Score</th>
                <th className="py-3 px-4">Recipient Name & Role</th>
                <th className="py-3 px-4">Phone / Channel Node</th>
                <th className="py-3 px-4">Sector / Ward</th>
                <th className="py-3 px-4 text-right">Distance (KM)</th>
                <th className="py-3 px-4 text-center">Hazard Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {filteredContacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No recipients match the filter criteria.
                  </td>
                </tr>
              ) : (
                filteredContacts.map(c => {
                  return (
                    <tr
                      key={c.id}
                      onClick={() => onToggleContact(c.id)}
                      className={`hover:bg-slate-800/50 cursor-pointer transition ${
                        c.selected ? 'bg-slate-900/80' : 'opacity-60 bg-slate-950/40'
                      }`}
                    >
                      <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onToggleContact(c.id)}
                          className="text-cyan-400 hover:text-cyan-300 transition cursor-pointer"
                        >
                          {c.selected ? <CheckSquare className="w-4 h-4 text-cyan-400" /> : <Square className="w-4 h-4 text-slate-600" />}
                        </button>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase ${
                            c.priorityGroup === 'P1'
                              ? 'bg-red-950 text-red-300 border-red-700'
                              : c.priorityGroup === 'P2'
                              ? 'bg-orange-950 text-orange-300 border-orange-700'
                              : c.priorityGroup === 'P3'
                              ? 'bg-amber-950 text-amber-300 border-amber-700'
                              : 'bg-blue-950 text-blue-300 border-blue-700'
                          }`}>
                            {c.priorityGroup}
                          </span>
                          <span className="font-bold text-white text-xs">{c.calculatedPriorityScore}%</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-bold text-white text-xs flex items-center space-x-1.5">
                          <span>{c.name}</span>
                        </div>
                        <div className="text-[10px] text-cyan-400 capitalize">
                          Group: {c.group.replace('_', ' ')}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-cyan-300 font-bold flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-slate-500" />
                          <span>+91 {c.phone}</span>
                        </div>
                        {c.email && (
                          <div className="text-[10px] text-slate-500 truncate max-w-[180px]">
                            {c.email}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="text-slate-200">{c.zoneName}</div>
                        <div className="text-[10px] text-slate-500">Zone: {c.zoneId}</div>
                      </td>

                      <td className="py-3 px-4 text-right font-bold">
                        <span className={c.distanceKm <= selectedRadiusKm ? 'text-red-400' : 'text-slate-400'}>
                          {c.distanceKm} KM
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          c.isInsideHazardRadius
                            ? 'bg-red-950 text-red-300 border-red-700'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}>
                          {c.isInsideHazardRadius ? 'INSIDE RADIUS' : 'OUTSIDE'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
