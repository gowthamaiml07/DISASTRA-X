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
  AlertTriangle
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { INDIAN_DISASTER_PRESETS, IndianDisasterDistrictPreset } from '../data/indianLocationsData';
import {
  getCurrentBrowserLocation,
  searchIndianLocations,
  LocationSearchResult,
  formatIndianAddressString
} from '../services/geocodingService';

interface ActiveLocationDashboardCardProps {
  state: DigitalTwinState;
  onDigitalTwinStateChange?: (newState: DigitalTwinState) => void;
}

export const ActiveLocationDashboardCard: React.FC<ActiveLocationDashboardCardProps> = ({
  state,
  onDigitalTwinStateChange
}) => {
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
      const locDetail = await getCurrentBrowserLocation();
      if (onDigitalTwinStateChange) {
        // Create dynamic zone set centered on detected user coordinates
        const dynamicZones = state.zones.map((z, idx) => ({
          ...z,
          name: `${idx === 0 ? locDetail.landmark : 'Sector Zone ' + (idx + 1)}, ${locDetail.subdivision}, ${locDetail.district}, ${locDetail.state} - ${locDetail.pincode}`,
          lat: Number((locDetail.lat + (idx - 2) * 0.005).toFixed(4)),
          lng: Number((locDetail.lng + (idx - 2) * 0.005).toFixed(4))
        }));

        onDigitalTwinStateChange({
          ...state,
          cityName: `${locDetail.landmark}, ${locDetail.district}, ${locDetail.state}`,
          zones: dynamicZones,
          prediction: {
            ...state.prediction,
            locationName: locDetail.formattedAddress,
            timestamp: new Date().toISOString()
          }
        });
      }
      setGpsNotice(`GPS Resolved: ${locDetail.formattedAddress}`);
      setTimeout(() => setGpsNotice(null), 5000);
    } catch (err) {
      console.error(err);
      setGpsNotice('GPS lookup failed. Reverting to default Indian district.');
    } finally {
      setIsDetectingGps(false);
      setIsEditing(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const results = await searchIndianLocations(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleSelectSearchResult = (res: LocationSearchResult) => {
    if (!onDigitalTwinStateChange) return;

    const dynamicZones = state.zones.map((z, idx) => ({
      ...z,
      name: `${res.title} Sector ${idx + 1}, ${res.district}, ${res.state} - ${res.pincode}`,
      lat: Number((res.lat + (idx - 2) * 0.006).toFixed(4)),
      lng: Number((res.lng + (idx - 2) * 0.006).toFixed(4))
    }));

    onDigitalTwinStateChange({
      ...state,
      cityName: `${res.title}, ${res.district}, ${res.state}`,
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

  return (
    <div className="bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5 font-sans">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start space-x-3">
          <div className="relative mt-1">
            <div className="p-3 bg-red-950/80 text-red-400 border border-red-800 rounded-2xl shadow-lg">
              <MapPin className="w-6 h-6 animate-bounce" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-400 bg-cyan-950 border border-cyan-800 px-2.5 py-0.5 rounded-full">
                VERIFIED INDIAN LOCATION DATA
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-semibold flex items-center space-x-1">
                <CheckCircle2 className="w-3 h-3 inline" />
                <span>GPS & BOUNDARY SYNC</span>
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
              {state.cityName}
            </h3>

            {/* Formatted Full Indian Address */}
            <div className="text-xs text-slate-300 mt-1 font-mono flex items-center space-x-2 bg-slate-950/80 p-2 rounded-xl border border-slate-800">
              <Globe className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
              <span className="text-cyan-200 font-semibold truncate">
                {activePreset.formattedAddress}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-center">
          <button
            onClick={handleDetectUserGps}
            disabled={isDetectingGps}
            className="px-3.5 py-2.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 font-mono text-xs font-bold rounded-xl transition flex items-center space-x-2 cursor-pointer shadow-lg disabled:opacity-50"
            title="Detect live location via browser GPS & reverse geocode to Indian address"
          >
            {isDetectingGps ? (
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            ) : (
              <Navigation className="w-4 h-4 text-emerald-400" />
            )}
            <span>{isDetectingGps ? 'Locating...' : 'Use My GPS'}</span>
          </button>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3.5 py-2.5 bg-slate-950 hover:bg-slate-800 text-cyan-400 border border-slate-700 font-mono text-xs font-bold rounded-xl transition flex items-center space-x-2 cursor-pointer shadow-lg"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>{isEditing ? 'Close Switcher' : 'Switch Indian Region'}</span>
          </button>
        </div>
      </div>

      {gpsNotice && (
        <div className="bg-emerald-950/90 border border-emerald-800 text-emerald-200 p-3 rounded-xl text-xs font-mono flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{gpsNotice}</span>
        </div>
      )}

      {/* Location Switcher Panel */}
      {isEditing && (
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 animate-in fade-in duration-200 font-mono">
          <div className="flex items-center justify-between text-xs text-slate-300 font-bold border-b border-slate-800 pb-2">
            <span className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>SELECT DISASTER MONITORING DISTRICT (INDIA)</span>
            </span>
            <span className="text-[10px] text-slate-500">Verified PIN & Local Boundaries</span>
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
                      ? 'bg-gradient-to-r from-cyan-950 to-indigo-950 border-cyan-500 text-white shadow-lg ring-1 ring-cyan-500'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-start">
                      <span className="font-extrabold text-sm text-white">{preset.district}</span>
                      {isSelected && <Check className="w-4 h-4 text-cyan-400 flex-shrink-0" />}
                    </div>
                    <div className="text-[11px] text-cyan-400 mt-1">{preset.state} - PIN: {preset.pincode}</div>
                    <div className="text-[10px] text-slate-400 mt-1 line-clamp-1">{preset.landmark}</div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400 space-y-0.5">
                    <div>GPS: {preset.coordinates.lat}°N, {preset.coordinates.lng}°E</div>
                    <div>River Gauge: {preset.riverDischargeM3s} m³/s</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Search Indian Street/Ward Locations */}
          <form onSubmit={handleSearchSubmit} className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row gap-2 text-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Indian landmark, district, or PIN (e.g. Chooralmala Wayanad / Adyar Chennai)..."
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 text-white px-3.5 py-2.5 rounded-xl focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-5 py-2.5 rounded-xl transition flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5 fill-slate-950" />}
              <span>Search Indian Location</span>
            </button>
          </form>

          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 space-y-2">
              <div className="text-[11px] text-cyan-400 font-bold">Matched Indian Addresses:</div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {searchResults.map((res) => (
                  <button
                    key={res.id}
                    onClick={() => handleSelectSearchResult(res)}
                    className="w-full text-left p-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500 rounded-lg text-xs text-slate-200 flex items-center justify-between cursor-pointer transition"
                  >
                    <div>
                      <span className="font-bold text-white">{res.title}</span>
                      <div className="text-[10px] text-slate-400">{res.formattedAddress}</div>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <span className="text-slate-400 text-[10px] block">District & State</span>
          <span className="font-bold text-white text-sm truncate block mt-0.5">
            {activePreset.district}, {activePreset.state}
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <span className="text-slate-400 text-[10px] block">PIN Code</span>
          <span className="font-bold text-cyan-400 text-sm mt-0.5 block">{activePreset.pincode}</span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <span className="text-slate-400 text-[10px] block">Coordinates</span>
          <span className="font-bold text-amber-400 text-xs truncate block mt-0.5">
            {activePreset.coordinates.lat}°N, {activePreset.coordinates.lng}°E
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/80">
          <span className="text-slate-400 text-[10px] block">Hydrological Gauge</span>
          <span className="font-bold text-emerald-400 text-sm block mt-0.5">{state.riverDischargeRate} m³/s</span>
        </div>
      </div>
    </div>
  );
};
