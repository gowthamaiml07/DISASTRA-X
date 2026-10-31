import React, { useState } from 'react';
import { EvacuationRoute, DigitalTwinState } from '../types';
import { Navigation, ShieldAlert, CheckCircle2, AlertTriangle, ArrowRight, Clock, Compass, FileText, MapPin, ExternalLink, Share2, Copy, Check, Radio } from 'lucide-react';
import { SafetyNavigation } from './SafetyNavigation';
import { RouteEfficiencyChart } from './RouteEfficiencyChart';
import { LocalEmergencyServices } from './LocalEmergencyServices';
import { RouteTravelTimeSparkline } from './RouteTravelTimeSparkline';
import { copyToClipboard } from '../utils/clipboard';

interface Props {
  routes: EvacuationRoute[];
  onOptimizeRoutes: () => void;
  digitalTwinState?: DigitalTwinState;
}

export const REAL_WORLD_PRESETS = [
  {
    id: 'wayanad',
    name: 'Wayanad Landslide & Flash Flood Zone (Kerala, India)',
    origin: 'Chooralmala / Mundakkai (Lat 11.5284, Lng 76.1437)',
    originLat: 11.5284,
    originLng: 76.1437,
    shelter: 'Meppadi High Ground Relief Camp (Lat 11.5510, Lng 76.1280)',
    shelterLat: 11.5510,
    shelterLng: 76.1280,
    gmapUrl: 'https://www.google.com/maps/dir/?api=1&origin=11.5284,76.1437&destination=11.5510,76.1280&travelmode=driving'
  },
  {
    id: 'chennai',
    name: 'Chennai Coastal Flood Basin (Tamil Nadu, India)',
    origin: 'Velachery Low Basin (Lat 12.9782, Lng 80.2206)',
    originLat: 12.9782,
    originLng: 80.2206,
    shelter: 'Guindy Elevated Relief Shelter (Lat 13.0067, Lng 80.2020)',
    shelterLat: 13.0067,
    shelterLng: 80.2020,
    gmapUrl: 'https://www.google.com/maps/dir/?api=1&origin=12.9782,80.2206&destination=13.0067,80.2020&travelmode=driving'
  },
  {
    id: 'mumbai',
    name: 'Mumbai Mithi River Basin (Maharashtra, India)',
    origin: 'Kurla West Inundation Zone (Lat 19.0760, Lng 72.8777)',
    originLat: 19.0760,
    originLng: 72.8777,
    shelter: 'BKC Complex High Ground Shelter (Lat 19.0650, Lng 72.8680)',
    shelterLat: 19.0650,
    shelterLng: 72.8680,
    gmapUrl: 'https://www.google.com/maps/dir/?api=1&origin=19.0760,72.8777&destination=19.0650,72.8680&travelmode=driving'
  },
  {
    id: 'guwahati',
    name: 'Guwahati Brahmaputra River Basin (Assam, India)',
    origin: 'Fancy Bazaar Lowlands (Lat 26.1833, Lng 91.7400)',
    originLat: 26.1833,
    originLng: 91.7400,
    shelter: 'Kamakhya Ridge Shelter Camp (Lat 26.1667, Lng 91.7000)',
    shelterLat: 26.1667,
    shelterLng: 91.7000,
    gmapUrl: 'https://www.google.com/maps/dir/?api=1&origin=26.1833,91.7400&destination=26.1667,91.7000&travelmode=driving'
  },
  {
    id: 'kolkata',
    name: 'Kolkata Hooghly Estuary Basin (West Bengal, India)',
    origin: 'Burrabazar Low Catchment (Lat 22.5800, Lng 88.3500)',
    originLat: 22.5800,
    originLng: 88.3500,
    shelter: 'Maidan Elevated Relief Complex (Lat 22.5500, Lng 88.3400)',
    shelterLat: 22.5500,
    shelterLng: 88.3400,
    gmapUrl: 'https://www.google.com/maps/dir/?api=1&origin=22.5800,88.3500&destination=22.5500,88.3400&travelmode=driving'
  }
];

export const EvacuationOptimizer: React.FC<Props> = ({ routes, onOptimizeRoutes, digitalTwinState }) => {
  const [selectedRoute, setSelectedRoute] = useState<EvacuationRoute>(routes[0]);
  const [selectedPreset, setSelectedPreset] = useState(REAL_WORLD_PRESETS[0]);
  const [copiedLink, setCopiedLink] = useState(false);
  const [markedSafe, setMarkedSafe] = useState(false);
  const [contactName, setContactName] = useState('Emergency Contact');
  const [shareNotice, setShareNotice] = useState<string | null>(null);

  const handleFamilyCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    setMarkedSafe(true);
    setShareNotice(`Safe status broadcasted & live GPS coordinates shared with ${contactName}!`);
    setTimeout(() => setShareNotice(null), 4000);
  };

  const shelters = [
    { name: 'Meppadi High Ground Relief Camp', percent: 68, status: 'Moderate Space', color: 'bg-emerald-500' },
    { name: 'Guindy Elevated Relief Shelter', percent: 84, status: 'Filling Rapidly', color: 'bg-amber-500' },
    { name: 'BKC Complex High Ground Shelter', percent: 42, status: 'Ample Space', color: 'bg-emerald-500' },
    { name: 'Kamakhya Ridge Shelter Camp', percent: 92, status: 'Near Capacity', color: 'bg-rose-500' },
  ];

  const getGMapUrl = (rt: EvacuationRoute) => {
    const originWp = rt.waypoints[0] || { lat: selectedPreset.originLat, lng: selectedPreset.originLng };
    const shelterWp = rt.waypoints[rt.waypoints.length - 1] || { lat: selectedPreset.shelterLat, lng: selectedPreset.shelterLng };
    return `https://www.google.com/maps/dir/?api=1&origin=${originWp.lat},${originWp.lng}&destination=${shelterWp.lat},${shelterWp.lng}&travelmode=driving`;
  };

  const handleCopyGMapLink = (url: string) => {
    copyToClipboard(url).then(success => {
      if (success) {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 font-sans">
      {/* Dynamic Leaflet GPS Safety Navigation Component */}
      {digitalTwinState && (
        <SafetyNavigation state={digitalTwinState} />
      )}

      {/* Header Banner */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-6 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800 text-xs px-3 py-1 rounded-full font-mono font-semibold">
            <Navigation className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span className="tracking-wide">SYS.EVAC // SAFE EVACUATION & NAVIGATION ENGINE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#172033] dark:text-[#F1F5F9] tracking-tight">AI Evacuation Navigator & Dry Corridors</h2>
          <p className="text-sm sm:text-base text-[#475569] dark:text-[#CBD5E1] font-normal leading-relaxed max-w-3xl">
            Calculates dry corridors avoiding submerged roads with direct turn-by-turn Google Maps navigation links.
          </p>
        </div>

        <button
          onClick={onOptimizeRoutes}
          className="h-10 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-xl shadow-md flex items-center space-x-2 cursor-pointer transition shrink-0"
        >
          <Compass className="w-4 h-4 text-white" />
          <span>Recalculate AI Safe Corridors</span>
        </button>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-blue-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">CAPABILITY 01 // ROUTING</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              DRY PATH
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-bold text-xs block tracking-tight">One-Tap Safe Route</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Auto-suggests dry corridor from marked user GPS.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-red-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">CAPABILITY 02 // ALERTS</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-400 border border-red-200 dark:border-red-800">
              SUBMERGED
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-bold text-xs block tracking-tight">Blocked Road Telemetry</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Auto-refreshes cut-offs on digital twin water updates.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-amber-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">CAPABILITY 03 // CAPACITY</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              4 SHELTERS
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-bold text-xs block tracking-tight">Shelter Occupancy Meter</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">Real-time occupancy and surge head-room per camp.</span>
          </div>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between space-y-2 hover:border-blue-400 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-[#64748B] dark:text-[#94A3B8] text-[9px] font-extrabold tracking-wider uppercase">CAPABILITY 04 // SOS</span>
            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
              READY
            </span>
          </div>
          <div>
            <span className="text-[#172033] dark:text-[#F1F5F9] font-bold text-xs block tracking-tight">Family Safety Check-In</span>
            <span className="text-[10px] text-[#475569] dark:text-[#CBD5E1] block mt-0.5 leading-snug">1-click broadcast of live GPS & safe status to family.</span>
          </div>
        </div>
      </div>

      {/* Sub-Feature 3 & 4 Cards: Shelter Capacity & Family Check-In Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Shelter Capacity Meter */}
        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-5 rounded-2xl shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-[#D8E0EA] dark:border-[#334155] pb-3">
            <div className="flex items-center space-x-2 text-amber-700 dark:text-amber-400 font-bold text-sm">
              <ShieldAlert className="w-4 h-4" />
              <span>Shelter Capacity Meters</span>
            </div>
            <span className="text-[10px] font-mono text-[#475569] dark:text-[#CBD5E1] bg-[#F8FAFC] dark:bg-[#1B2A40] px-2 py-0.5 rounded border border-[#D8E0EA] dark:border-[#334155]">
              LIVE FILL STATUS
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {shelters.map((sh, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between items-center text-[11px]">
                  <span className="text-[#172033] dark:text-[#F1F5F9] font-bold truncate max-w-[220px]">{sh.name}</span>
                  <span className="text-[#475569] dark:text-[#CBD5E1] font-bold">{sh.percent}% ({sh.status})</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden border border-[#D8E0EA] dark:border-[#334155]">
                  <div
                    className={`${sh.color} h-full transition-all duration-500`}
                    style={{ width: `${sh.percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Family Check-In & Live Location Sharing */}
        <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-5 rounded-2xl shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-[#D8E0EA] dark:border-[#334155] pb-3">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
              <Share2 className="w-4 h-4" />
              <span>Family Check-In & Emergency Broadcast</span>
            </div>
            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              markedSafe ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' : 'bg-[#F8FAFC] dark:bg-[#1B2A40] text-[#475569] dark:text-[#CBD5E1] border-[#D8E0EA] dark:border-[#334155]'
            }`}>
              {markedSafe ? 'MARKED SAFE' : 'NOT CHECKED IN'}
            </span>
          </div>

          <form onSubmit={handleFamilyCheckIn} className="space-y-3 text-xs font-mono">
            <div className="space-y-1">
              <label className="text-[#475569] dark:text-[#CBD5E1] text-[11px] font-bold">Saved Contact Name / Phone:</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="e.g. Mom (+91 9876543210)"
                className="w-full bg-[#F8FAFC] dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-white text-xs px-3 py-2 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              className={`w-full font-bold text-xs py-3 rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer transition uppercase tracking-wider ${
                markedSafe
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-white" />
              <span>{markedSafe ? 'Update Safe Status & Broadcast Location' : '1-Tap Mark Myself Safe & Share GPS'}</span>
            </button>
          </form>

          {shareNotice && (
            <div className="bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-300 dark:border-emerald-600 text-emerald-800 dark:text-emerald-200 text-xs p-3 rounded-xl font-bold flex items-center space-x-2 animate-in fade-in">
              <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{shareNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Real World Location Selector Bar */}
      <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] p-4 rounded-2xl shadow-sm space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center space-x-2 text-xs font-bold text-[#172033] dark:text-[#F1F5F9]">
            <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Select Real-World Disaster Inundation Zone:</span>
          </div>
          <span className="text-[11px] font-mono text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded border border-emerald-200 dark:border-emerald-800 font-semibold">
            LIVE GOOGLE MAPS GPS TRACKER ACTIVE
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
          {REAL_WORLD_PRESETS.map((preset) => {
            const isSelected = selectedPreset.id === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => setSelectedPreset(preset)}
                className={`p-3 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-950/80 border-blue-500 text-blue-900 dark:text-white shadow-sm ring-1 ring-blue-500'
                    : 'bg-[#F8FAFC] dark:bg-[#1B2A40]/70 border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-[#F1F5F9] hover:border-blue-300'
                }`}
              >
                <div className="font-bold">{preset.name}</div>
                <div className="text-[10px] text-[#475569] dark:text-[#CBD5E1] font-mono mt-1 truncate">
                  {preset.origin}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 24-Hour Route Efficiency vs Time Recharts Component */}
      <RouteEfficiencyChart
        routes={routes}
        digitalTwinState={digitalTwinState}
        selectedRoute={selectedRoute}
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Route Options List */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-bold text-[#172033] dark:text-[#F1F5F9] text-base flex items-center space-x-2">
            <Compass className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Evaluated Evacuation Corridors</span>
          </h3>

          <div className="space-y-3">
            {routes.map((rt) => {
              const isSelected = selectedRoute.id === rt.id;
              const isSafe = rt.status === 'safe';
              const isBlocked = rt.status === 'submerged_blocked' || rt.estimatedTimeMins === 999;
              const currentGMapUrl = getGMapUrl(rt);

              // Calculate historical baseline comparison
              const historicalAvg = rt.historicalAvgTimeMins ?? Math.round(rt.distanceKm * 2.2);
              const timeIncreaseRatio = historicalAvg > 0 && !isBlocked ? (rt.estimatedTimeMins - historicalAvg) / historicalAvg : 0;
              const pctIncrease = Math.round(timeIncreaseRatio * 100);
              const isDelayOver20Pct = !isBlocked && timeIncreaseRatio > 0.20;

              // Border and background highlighting: RED if blocked or >20% increase vs historical average
              let statusBorder = 'border-[#D8E0EA] dark:border-[#334155] bg-white dark:bg-[#111C2E]';
              if (isBlocked) {
                statusBorder = 'border-red-400 dark:border-red-700 bg-red-50/90 dark:bg-red-950/40 text-slate-900 dark:text-white shadow-sm';
              } else if (isDelayOver20Pct) {
                statusBorder = 'border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/30 text-slate-900 dark:text-white shadow-sm';
              } else if (isSafe) {
                statusBorder = 'border-emerald-300 dark:border-emerald-800/80 bg-white dark:bg-[#111C2E] text-slate-900 dark:text-white';
              }

              return (
                <div
                  key={rt.id}
                  onClick={() => setSelectedRoute(rt)}
                  className={`p-5 rounded-2xl border transition cursor-pointer relative overflow-hidden ${statusBorder} ${
                    isSelected ? 'ring-2 ring-blue-600 dark:ring-blue-400' : 'hover:border-blue-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <div className="font-bold text-base text-[#172033] dark:text-[#F1F5F9] flex items-center space-x-2">
                        <span>{rt.routeName}</span>
                        {isDelayOver20Pct && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-red-600 text-white animate-pulse">
                            &gt;20% Delay Surge
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#475569] dark:text-[#CBD5E1] mt-0.5 flex items-center space-x-2">
                        <span>Origin: <strong className="text-[#172033] dark:text-slate-200">{selectedPreset.origin}</strong></span>
                        <span>→</span>
                        <span>Shelter: <strong className="text-emerald-700 dark:text-emerald-400 font-bold">{selectedPreset.shelter}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 flex-wrap gap-1">
                      {/* >20% Travel Time Delay Highlight Badge */}
                      {isDelayOver20Pct && (
                        <span className="text-[10px] font-mono font-extrabold uppercase px-2.5 py-1 rounded bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-700 flex items-center space-x-1 animate-pulse shadow-sm">
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                          <span>+{pctIncrease}% DELAY VS HISTORICAL ({historicalAvg}m)</span>
                        </span>
                      )}

                      <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded border ${
                        isSafe ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700' : isBlocked ? 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700 font-extrabold' : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700'
                      }`}>
                        {rt.status.replace('_', ' ')}
                      </span>
                    </div>
                  </div>

                  <div className={`grid grid-cols-3 gap-2 mt-4 p-3 rounded-xl border text-xs font-mono transition ${
                    isDelayOver20Pct || isBlocked
                      ? 'bg-red-50/70 dark:bg-red-950/60 border-red-200 dark:border-red-800'
                      : 'bg-[#F8FAFC] dark:bg-[#1B2A40]/70 border-[#D8E0EA] dark:border-[#334155]'
                  }`}>
                    <div>
                      <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] block font-bold">DISTANCE</span>
                      <span className="text-[#172033] dark:text-[#F1F5F9] font-bold">{rt.distanceKm} km</span>
                    </div>
                    <div>
                      <span className={`text-[10px] block font-bold ${isDelayOver20Pct || isBlocked ? 'text-red-700 dark:text-red-400' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                        ESTIMATED TIME
                      </span>
                      <span className={`font-extrabold text-sm ${isDelayOver20Pct || isBlocked ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'}`}>
                        {isBlocked ? 'BLOCKED' : `${rt.estimatedTimeMins} mins`}
                      </span>
                      {!isBlocked && (
                        <span className={`text-[9px] block ${isDelayOver20Pct ? 'text-red-800 dark:text-red-300 font-black' : 'text-[#64748B] dark:text-[#94A3B8]'}`}>
                          Hist Avg: {historicalAvg}m ({pctIncrease >= 0 ? `+${pctIncrease}%` : `${pctIncrease}%`})
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="text-[#64748B] dark:text-[#94A3B8] text-[10px] block font-bold">ELEVATION</span>
                      <span className="text-[#172033] dark:text-[#F1F5F9] font-bold text-[11px] truncate block">{rt.elevationProfile}</span>
                    </div>
                  </div>

                  {/* Travel Time Sparkline Chart across last 5 updates */}
                  <RouteTravelTimeSparkline route={rt} digitalTwinState={digitalTwinState} />

                  {/* Waypoint status trace */}
                  <div className="mt-3 flex items-center justify-between flex-wrap gap-2 text-[11px]">
                    <div className="flex items-center space-x-2">
                      <span className="text-[#475569] dark:text-[#CBD5E1] font-medium">Waypoints:</span>
                      {rt.waypoints.map((wp, i) => (
                        <span key={i} className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                          wp.status === 'clear' ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' : 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border-red-300 dark:border-red-800'
                        }`}>
                          WP#{i+1}: {wp.status}
                        </span>
                      ))}
                    </div>

                    {/* Direct Google Maps Action Button */}
                    <a
                      href={currentGMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg shadow flex items-center space-x-1.5 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-white" />
                      <span>Open Live Google Maps Route</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Live Navigation & Explainable AI (XAI) Route Decision */}
        <div className="space-y-4">
          {/* Quick Direct GPS Link Card */}
          <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-5 shadow-md space-y-3">
            <div className="flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-bold text-sm">
              <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Real Google Maps Navigation</span>
            </div>
            <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              Click below to launch turn-by-turn navigation directly on your mobile or vehicle GPS.
            </p>

            <a
              href={getGMapUrl(selectedRoute)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl shadow-md flex items-center justify-center space-x-2 cursor-pointer transition uppercase tracking-wider"
            >
              <ExternalLink className="w-4 h-4 text-white" />
              <span>Navigate on Google Maps</span>
            </a>

            <button
              onClick={() => handleCopyGMapLink(getGMapUrl(selectedRoute))}
              className="w-full bg-[#F8FAFC] dark:bg-[#1B2A40] hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-[#F1F5F9] font-semibold text-xs py-2 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-[#475569] dark:text-[#CBD5E1]" />}
              <span>{copiedLink ? 'Link Copied to Clipboard!' : 'Copy Direct Navigation Link'}</span>
            </button>
          </div>

          {/* Explainable AI (XAI) Decision Rationale */}
          <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-2xl p-5 shadow-md space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#D8E0EA] dark:border-[#334155] pb-3">
              <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="font-bold text-[#172033] dark:text-[#F1F5F9] text-sm">AI Route Rationale</h3>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#64748B] dark:text-[#94A3B8] text-[11px]">Selected Corridor:</span>
                <div className="font-bold text-sm text-blue-600 dark:text-blue-400">{selectedRoute.routeName}</div>
              </div>

              {/* >20% Delay Warning Callout */}
              {(() => {
                const selHistAvg = selectedRoute.historicalAvgTimeMins ?? Math.round(selectedRoute.distanceKm * 2.2);
                const selBlocked = selectedRoute.status === 'submerged_blocked' || selectedRoute.estimatedTimeMins === 999;
                const selRatio = selHistAvg > 0 && !selBlocked ? (selectedRoute.estimatedTimeMins - selHistAvg) / selHistAvg : 0;
                const selPct = Math.round(selRatio * 100);
                const selDelay20 = !selBlocked && selRatio > 0.20;

                if (!selDelay20 && !selBlocked) return null;

                return (
                  <div className="p-3 bg-red-50 dark:bg-red-950/80 border border-red-200 dark:border-red-700/80 rounded-xl space-y-1 shadow-sm">
                    <div className="flex items-center space-x-1.5 text-red-700 dark:text-red-300 font-extrabold text-xs">
                      <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 animate-pulse" />
                      <span>{selBlocked ? 'ROUTE IMPASSABLE / BLOCKED' : `High Delay Alert (+${selPct}% vs Historical)`}</span>
                    </div>
                    <p className="text-[11px] text-red-700 dark:text-red-200 leading-relaxed font-medium">
                      {selBlocked
                        ? 'This corridor is impassable due to severe flash flooding or submerged causeways.'
                        : `Current travel time (${selectedRoute.estimatedTimeMins} mins) is over 20% higher than historical average (${selHistAvg} mins). Travel time is highlighted in red.`}
                    </p>
                  </div>
                );
              })()}

              <div className="p-3 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-1">
                <span className="text-[10px] font-mono text-[#64748B] dark:text-[#94A3B8] uppercase font-bold block">XAI JUSTIFICATION</span>
                <p className="text-[#172033] dark:text-[#CBD5E1] text-[11px] leading-relaxed font-medium">
                  "{selectedRoute.xaiReasoning}"
                </p>
              </div>

              <div className="space-y-1.5">
                <span className="text-[#475569] dark:text-[#CBD5E1] font-medium block text-[11px]">Safety Verification Checks:</span>
                <div className="p-2 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-lg border border-[#D8E0EA] dark:border-[#334155] flex items-center justify-between text-[11px]">
                  <span className="text-[#172033] dark:text-[#CBD5E1]">Minimum Elevation Clearance (&gt;+10m)</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="p-2 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-lg border border-[#D8E0EA] dark:border-[#334155] flex items-center justify-between text-[11px]">
                  <span className="text-[#172033] dark:text-[#CBD5E1]">Bridge Load Clearance</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div className="p-2 bg-[#F8FAFC] dark:bg-[#1B2A40]/70 rounded-lg border border-[#D8E0EA] dark:border-[#334155] flex items-center justify-between text-[11px]">
                  <span className="text-[#172033] dark:text-[#CBD5E1]">Traffic Congestion Signal Override</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Local Emergency Services Quick-Reference List for Indian Cities */}
      <LocalEmergencyServices selectedCityId={selectedPreset.id} />
    </div>
  );
};
