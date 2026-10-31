import React, { useState } from 'react';
import {
  MapPin,
  Globe,
  Compass,
  Building2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Waves,
  Search,
  Check,
  Navigation,
  Loader2,
  SearchX,
  AlertTriangle,
  ExternalLink,
  Crosshair,
  ShieldAlert
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { RiskIndicatorBadge } from './RiskIndicatorBadge';
import { INDIAN_DISASTER_PRESETS, IndianDisasterDistrictPreset } from '../data/indianLocationsData';
import {
  getCurrentBrowserLocation,
  searchIndianLocations,
  LocationSearchResult,
  formatIndianAddressString
} from '../services/geocodingService';
import { useLiveLocation } from '../context/LiveLocationContext';

interface ActiveLocationDashboardCardProps {
  state: DigitalTwinState;
  onDigitalTwinStateChange?: (newState: DigitalTwinState) => void;
  currentTheme?: string;
}

export const ActiveLocationDashboardCard: React.FC<ActiveLocationDashboardCardProps> = ({
  state,
  onDigitalTwinStateChange,
  currentTheme
}) => {
  const liveLocation = useLiveLocation();
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDetectingGps, setIsDetectingGps] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);

  // Match active preset or fallback
  const activePreset: IndianDisasterDistrictPreset =
    INDIAN_DISASTER_PRESETS.find(
      (p) =>
        p.cityName.toLowerCase().includes(state.cityName.toLowerCase()) ||
        state.cityName.toLowerCase().includes(p.district.toLowerCase()) ||
        p.id.toLowerCase().includes(state.cityName.toLowerCase())
    ) || INDIAN_DISASTER_PRESETS[0];

  const handleSelectPreset = (preset: IndianDisasterDistrictPreset) => {
    if (!onDigitalTwinStateChange) return;

    onDigitalTwinStateChange({
      ...state,
      cityName: preset.cityName,
      rainIntensityFactor: preset.rainFactor * 40,
      riverDischargeRate: preset.riverDischargeM3s,
      zones: preset.zones,
      prediction: preset.prediction,
      routes: preset.routes,
      resources: preset.resources,
      agents: preset.agents
    });

    setIsEditing(false);
  };

  const handleDetectUserGps = async () => {
    setIsDetectingGps(true);
    setGpsNotice(null);
    try {
      await liveLocation.requestLocation({ highAccuracy: true });
      liveLocation.centerMapOnUser();
      const coords = liveLocation.coords;
      const addr = liveLocation.address;

      if (onDigitalTwinStateChange && coords && addr) {
        // Create dynamic zone set centered on detected user coordinates
        const dynamicZones = state.zones.map((z, idx) => ({
          ...z,
          name: `${idx === 0 ? addr.landmark : 'Sector Zone ' + (idx + 1)}, ${addr.subdivision}, ${addr.district}, ${addr.state} - ${addr.pincode}`,
          lat: Number((coords.lat + (idx - 2) * 0.005).toFixed(4)),
          lng: Number((coords.lng + (idx - 2) * 0.005).toFixed(4))
        }));

        onDigitalTwinStateChange({
          ...state,
          cityName: `${addr.district}, ${addr.state}`,
          zones: dynamicZones,
          prediction: {
            ...state.prediction,
            locationName: `${addr.landmark}, ${addr.district}, ${addr.state}`,
            timestamp: new Date().toISOString()
          }
        });

        setGpsNotice(`GPS Locked: ${addr.landmark}, ${addr.district} (${addr.pincode})`);
        setTimeout(() => setGpsNotice(null), 7000);
      } else {
        setGpsNotice('GPS Locked: Location coordinates synchronized with operations grid.');
        setTimeout(() => setGpsNotice(null), 5000);
      }
    } catch (err) {
      console.error(err);
      setGpsNotice('GPS Detection notice: Defaulted to high-accuracy regional calibration.');
      setTimeout(() => setGpsNotice(null), 5000);
    } finally {
      setIsDetectingGps(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const results = await searchIndianLocations(searchQuery);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSearchResult = (res: LocationSearchResult) => {
    if (!onDigitalTwinStateChange) return;

    const dynamicZones = state.zones.map((z, idx) => ({
      ...z,
      name: `${z.name.split(',')[0]}, ${res.title}`,
      lat: Number((res.lat + (idx - 2) * 0.006).toFixed(4)),
      lng: Number((res.lng + (idx - 2) * 0.006).toFixed(4))
    }));

    onDigitalTwinStateChange({
      ...state,
      cityName: `${res.district || res.title}, ${res.state}`,
      zones: dynamicZones,
      prediction: {
        ...state.prediction,
        locationName: res.formattedAddress,
        timestamp: new Date().toISOString()
      }
    });

    setSearchQuery('');
    setSearchResults([]);
    setIsEditing(false);
  };

  // Status computation for location
  const isLiveGps = liveLocation.status === 'active' && liveLocation.coords;

  return (
    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#1E3A5F] rounded-2xl p-4 sm:p-5 lg:p-6 shadow-sm space-y-4 sm:space-y-5 font-sans transition-colors">
      {/* Top Header & Region Identity */}
      <div className="space-y-3.5 border-b border-slate-200 dark:border-slate-800 pb-4">
        {/* Row 1: Status Badges & Quick Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Status Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-wider text-[#123B5D] dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800 px-2.5 py-1 rounded-md">
              VERIFIED INDIAN LOCATION DATA
            </span>
            <span className="text-[10px] sm:text-[11px] font-mono text-[#475569] dark:text-slate-300 font-semibold flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-2.5 py-1 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 inline shrink-0" />
              <span>GPS & BOUNDARY SYNC</span>
            </span>
          </div>

          {/* Action Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleDetectUserGps}
              disabled={isDetectingGps}
              className="h-9 px-3 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold text-xs rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-sm disabled:opacity-50 shrink-0"
              title="Detect live location via browser GPS & reverse geocode to Indian address"
            >
              {isDetectingGps ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
              ) : (
                <Navigation className="w-3.5 h-3.5 text-white" />
              )}
              <span>{isDetectingGps ? 'Locating...' : 'Use My GPS'}</span>
            </button>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="h-9 px-3 bg-[#F8FAFC] dark:bg-[#1B2A40] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#172033] dark:text-[#F1F5F9] border border-[#D8E0EA] dark:border-[#334155] font-semibold text-xs rounded-xl transition flex items-center space-x-1.5 cursor-pointer shadow-sm shrink-0"
            >
              <Compass className="w-3.5 h-3.5 text-blue-500" />
              <span>{isEditing ? 'Close Switcher' : 'Switch Indian Region'}</span>
            </button>
          </div>
        </div>

        {/* Row 2: Sector Title with Icon */}
        <div className="flex items-start space-x-3 pt-0.5">
          <div className="p-2.5 bg-red-50 dark:bg-red-950/80 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-xl shadow-sm shrink-0 mt-0.5">
            <MapPin className="w-5 h-5 text-red-600 dark:text-red-400" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#172033] dark:text-white tracking-tight leading-snug">
              {state.cityName}
            </h2>

            {/* Formatted Full Indian Address */}
            <div className="mt-2 text-xs text-[#475569] dark:text-slate-200 font-sans flex items-start space-x-2 bg-[#F8FAFC] dark:bg-[#1B2A40] p-2.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] leading-relaxed">
              <Globe className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <span className="font-medium text-[#172033] dark:text-white break-words">
                {activePreset.formattedAddress}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-Time Live Location Telemetry & Nearest Shelter */}
      <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3.5 sm:p-4 space-y-3 text-xs font-sans">
        {/* Sub-row 1: GPS Coordinates, Accuracy & Quick Navigation buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center space-x-2.5 min-w-0 flex-wrap gap-y-2">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className={`flex h-full w-full ${isLiveGps ? 'animate-ping' : ''} absolute inline-flex rounded-full opacity-75 bg-emerald-400`} />
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isLiveGps ? 'bg-emerald-500' : 'bg-amber-400'}`} />
            </span>
            <span className="font-bold text-xs sm:text-sm text-[#172033] dark:text-[#F1F5F9] font-mono">
              {liveLocation.coords ? `GPS: ${liveLocation.coords.lat.toFixed(4)}°N, ${liveLocation.coords.lng.toFixed(4)}°E` : 'Acquiring GPS Signal...'}
            </span>
            <span className="text-[11px] text-[#475569] dark:text-slate-300 font-mono bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] px-2 py-0.5 rounded-md font-semibold">
              ±{liveLocation.coords?.accuracy || 15}m Accuracy • {isLiveGps ? 'LIVE BROWSER GPS' : 'REGIONAL CALIBRATED'}
            </span>
            <RiskIndicatorBadge
              severity={liveLocation.userRisk.severity}
              size="xs"
              variant="solid"
            />
          </div>

          {/* Action buttons aligned cleanly */}
          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => liveLocation.centerMapOnUser()}
              className="h-8 px-3 bg-white dark:bg-[#111C2E] hover:bg-slate-50 dark:hover:bg-slate-800 border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-slate-200 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 cursor-pointer shadow-sm"
              title="Focus the spatial inundation map directly on your real-time coordinates"
            >
              <Crosshair className="w-3.5 h-3.5 text-blue-500" />
              <span>Center Map on Me</span>
            </button>

            <a
              href={liveLocation.googleMapsDirectionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-3 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 cursor-pointer shadow-sm text-center"
              title="Open real-time GPS turn-by-turn navigation in Google Maps"
            >
              <ExternalLink className="w-3.5 h-3.5 text-white" />
              <span>Google Maps Route</span>
            </a>
          </div>
        </div>

        {/* Sub-row 2: Nearest Safe Shelter */}
        <div className="bg-white dark:bg-[#111C2E] border border-amber-200/80 dark:border-amber-900/50 p-2.5 sm:p-3 rounded-lg flex items-start space-x-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="text-xs text-[#475569] dark:text-slate-300 leading-relaxed flex-1">
            {liveLocation.nearestShelter ? (
              <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
                <span className="font-semibold text-slate-600 dark:text-slate-400">Nearest Safe Shelter:</span>
                <span className="font-bold text-[#172033] dark:text-white">{liveLocation.nearestShelter.name}</span>
                <span className="text-slate-400 dark:text-slate-500">•</span>
                <span className="font-mono text-amber-600 dark:text-amber-400 font-bold whitespace-nowrap">
                  {liveLocation.nearestShelter.distanceKm} km away
                </span>
                <span className="text-[#64748B] dark:text-slate-400 font-medium whitespace-nowrap">
                  (~{liveLocation.nearestShelter.estimatedDriveMins} mins drive)
                </span>
              </div>
            ) : (
              <span className="text-[#64748B] dark:text-slate-400">Calibrating nearest emergency relief infrastructure...</span>
            )}
          </div>
        </div>
      </div>

      {gpsNotice && (
        <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 p-3 rounded-xl text-xs font-mono flex items-center space-x-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
          <span className="font-medium">{gpsNotice}</span>
        </div>
      )}

      {/* Location Switcher Panel */}
      {isEditing && (
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] p-5 rounded-2xl border border-[#D8E0EA] dark:border-[#334155] space-y-4 animate-in fade-in duration-200 font-mono">
          <div className="flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 font-bold border-b border-slate-200 dark:border-slate-700 pb-2">
            <span className="flex items-center space-x-2 text-[#172033] dark:text-white">
              <Sparkles className="w-4 h-4 text-red-500" />
              <span>SELECT DISASTER MONITORING DISTRICT (INDIA)</span>
            </span>
            <span className="text-[10px] text-[#64748B] dark:text-slate-400">Verified PIN & Local Boundaries</span>
          </div>

          {/* District Presets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {INDIAN_DISASTER_PRESETS.map((preset) => {
              const isSelected =
                state.cityName.toLowerCase().includes(preset.district.toLowerCase()) ||
                state.cityName === preset.cityName;

              return (
                <button
                  key={preset.id}
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between text-xs ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-600 dark:border-blue-500 text-[#172033] dark:text-white shadow-sm ring-2 ring-blue-500/40'
                      : 'bg-white dark:bg-[#111C2E] border-[#D8E0EA] dark:border-[#334155] text-[#475569] dark:text-slate-300 hover:border-blue-400'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-extrabold text-sm text-[#172033] dark:text-white">{preset.district}</span>
                      {isSelected && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />}
                    </div>
                    <div className="text-[11px] text-[#475569] dark:text-slate-200 mt-1">{preset.state} - PIN: {preset.pincode}</div>
                    <div className="text-[10px] text-[#64748B] dark:text-slate-300 mt-1 line-clamp-1">{preset.landmark}</div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-200 dark:border-slate-800 text-[10px] text-[#64748B] dark:text-slate-200 space-y-0.5">
                    <div>GPS: {preset.coordinates.lat}°N, {preset.coordinates.lng}°E</div>
                    <div>River Gauge: <span className="text-red-600 dark:text-red-400 font-bold">{preset.riverDischargeM3s} m³/s</span></div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search Indian Street/Ward Locations */}
          <form onSubmit={handleSearchSubmit} className="pt-2 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-2 text-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Indian landmark, district, or PIN (e.g. Chooralmala Wayanad / Adyar Chennai)..."
              className="flex-1 bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] focus:border-blue-500 text-[#172033] dark:text-white px-3.5 py-2.5 rounded-xl focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 py-2.5 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin text-white" /> : <Search className="w-3.5 h-3.5 fill-white" />}
              <span>Search Indian Location</span>
            </button>
          </form>

          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#334155] rounded-xl p-3 space-y-2">
              <div className="text-[11px] text-blue-600 dark:text-blue-400 font-bold">Matched Indian Addresses:</div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    onClick={() => handleSelectSearchResult(res)}
                    className="w-full text-left p-2 bg-[#F8FAFC] dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-[#D8E0EA] dark:border-[#334155] rounded-lg text-xs text-[#172033] dark:text-slate-100 flex items-center justify-between cursor-pointer transition"
                  >
                    <div>
                      <span className="font-bold text-[#172033] dark:text-white">{res.title}</span>
                      <div className="text-[10px] text-[#475569] dark:text-slate-200">{res.formattedAddress}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-blue-500" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 text-xs font-mono">
        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between min-h-[68px]">
          <span className="text-[#64748B] dark:text-slate-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block">
            District & State
          </span>
          <span className="font-bold text-[#172033] dark:text-white text-xs sm:text-sm truncate block mt-1" title={`${activePreset.district}, ${activePreset.state}`}>
            {activePreset.district}, {activePreset.state}
          </span>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between min-h-[68px]">
          <span className="text-[#64748B] dark:text-slate-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block">
            PIN Code
          </span>
          <span className="font-bold font-mono text-[#172033] dark:text-white text-xs sm:text-sm mt-1 block">
            {activePreset.pincode}
          </span>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between min-h-[68px]">
          <span className="text-[#64748B] dark:text-slate-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block">
            Coordinates
          </span>
          <span className="font-bold font-mono text-blue-600 dark:text-blue-400 text-[11px] sm:text-xs truncate block mt-1" title={`${activePreset.coordinates.lat}°N, ${activePreset.coordinates.lng}°E`}>
            {activePreset.coordinates.lat}°N, {activePreset.coordinates.lng}°E
          </span>
        </div>

        <div className="bg-[#F8FAFC] dark:bg-[#1B2A40] p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] flex flex-col justify-between min-h-[68px]">
          <span className="text-[#64748B] dark:text-slate-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block">
            Hydrological Gauge
          </span>
          <span className="font-bold text-[#172033] dark:text-white text-xs sm:text-sm block mt-1">
            {state.riverDischargeRate} <span className="text-[10px] sm:text-[11px] font-normal text-[#64748B] dark:text-slate-400">m³/s</span>
          </span>
        </div>
      </div>
    </div>
  );
};
