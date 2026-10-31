import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { HazardEvent, HazardType } from '../types';
import { Filter, Layers, Navigation, AlertTriangle, ShieldCheck, Cpu, Flame, Wind, Waves, Mountain, Radio, Search, MapPin, Loader2 } from 'lucide-react';
import { reverseGeocodeIndianAddress, searchIndianLocations, LocationSearchResult } from '../services/geocodingService';

interface HazardMapProps {
  hazards: HazardEvent[];
  onSelectHazard: (hazard: HazardEvent) => void;
  onRunPrediction: (location: string, lat: number, lng: number) => void;
  selectedHazard: HazardEvent | null;
}

export const HazardMap: React.FC<HazardMapProps> = ({
  hazards,
  onSelectHazard,
  onRunPrediction,
  selectedHazard
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<{ [id: string]: L.Marker }>({});
  const polylineRef = useRef<L.Polyline | null>(null);

  const [activeFilter, setActiveFilter] = useState<HazardType | 'all'>('all');
  const [clickedCoords, setClickedCoords] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [tileLayer, setTileLayer] = useState<'dark' | 'satellite'>('dark');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Initialize Map centered on Indian Disaster Region (Wayanad, Kerala)
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      const initialMap = L.map(mapContainerRef.current, {
        center: [11.6103, 76.0827], // Default Wayanad Kerala India
        zoom: 12,
        zoomControl: false,
        attributionControl: false
      });

      L.control.zoom({ position: 'bottomright' }).addTo(initialMap);

      // Dark theme GIS tiles (ESRI Dark Gray Canvas Base - Clean, No Watermark)
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri, DeLorme, NAVTEQ',
        maxZoom: 18
      }).addTo(initialMap);

      mapRef.current = initialMap;

      // Click event on map to select coordinates & reverse geocode Indian address
      initialMap.on('click', async (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        const addressDetails = await reverseGeocodeIndianAddress(lat, lng);

        setClickedCoords({
          lat: Number(lat.toFixed(4)),
          lng: Number(lng.toFixed(4)),
          address: addressDetails.formattedAddress
        });
      });
    }
  }, []);

  // Update map tiles when tileLayer state changes
  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        mapRef.current?.removeLayer(layer);
      }
    });

    if (tileLayer === 'dark') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri, DeLorme, NAVTEQ',
        maxZoom: 18
      }).addTo(mapRef.current);
    } else {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 18 }).addTo(mapRef.current);
    }
  }, [tileLayer]);

  // Render Hazard Markers
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach((marker: L.Marker) => marker.remove());
    markersRef.current = {};

    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }

    const filteredHazards = activeFilter === 'all'
      ? hazards
      : hazards.filter(h => h.type === activeFilter);

    filteredHazards.forEach(hazard => {
      if (typeof hazard.lat !== 'number' || isNaN(hazard.lat) || !isFinite(hazard.lat) ||
          typeof hazard.lng !== 'number' || isNaN(hazard.lng) || !isFinite(hazard.lng)) return;

      const isSelected = selectedHazard?.id === hazard.id;

      let markerColor = '#ef4444';
      let iconSvg = '⚠️';

      switch (hazard.type) {
        case 'earthquake':
          markerColor = '#f87171';
          iconSvg = '🌋';
          break;
        case 'hurricane':
          markerColor = '#38bdf8';
          iconSvg = '🌀';
          break;
        case 'flood':
          markerColor = '#60a5fa';
          iconSvg = '🌊';
          break;
        case 'wildfire':
          markerColor = '#fb923c';
          iconSvg = '🔥';
          break;
        case 'volcano':
          markerColor = '#c084fc';
          iconSvg = '🌋';
          break;
      }

      const pulseSize = isSelected ? 'w-10 h-10' : 'w-7 h-7';

      const customIcon = L.divIcon({
        className: 'custom-hazard-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <span class="animate-ping absolute inline-flex ${pulseSize} rounded-full opacity-60" style="background-color: ${markerColor}"></span>
            <div class="relative inline-flex items-center justify-center rounded-full ${isSelected ? 'w-8 h-8 border-2 border-white' : 'w-6 h-6'} shadow-lg text-xs" style="background-color: ${markerColor}; color: #0f172a;">
              <span style="font-size: 11px;">${iconSvg}</span>
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([hazard.lat, hazard.lng], { icon: customIcon }).addTo(mapRef.current!);

      // Rich Indian Popup
      const popupContent = `
        <div style="font-family: sans-serif; color: #f8fafc; padding: 4px; max-width: 260px;">
          <div style="font-size: 10px; font-weight: bold; color: #38bdf8; text-transform: uppercase;">
            ${hazard.severity} • ${hazard.type}
          </div>
          <div style="font-size: 13px; font-weight: bold; margin-top: 2px;">${hazard.title}</div>
          <div style="font-size: 11px; color: #94a3b8; margin-top: 4px; line-height: 1.4;">${hazard.locationName}</div>
          <div style="font-size: 10px; font-family: monospace; color: #34d399; margin-top: 6px;">
            GPS: ${hazard.lat}°N, ${hazard.lng}°E
          </div>
        </div>
      `;
      marker.bindPopup(popupContent);

      marker.on('click', () => {
        onSelectHazard(hazard);
      });

      markersRef.current[hazard.id] = marker;

      // Draw predicted trajectory path if present
      if (isSelected && hazard.predictedTrajectory && hazard.predictedTrajectory.length > 1) {
        const coords = hazard.predictedTrajectory
          .filter(pt => typeof pt?.lat === 'number' && !isNaN(pt.lat) && isFinite(pt.lat) &&
                        typeof pt?.lng === 'number' && !isNaN(pt.lng) && isFinite(pt.lng))
          .map(pt => [pt.lat, pt.lng] as [number, number]);

        if (coords.length > 1) {
          const line = L.polyline(coords, {
            color: '#38bdf8',
            weight: 3,
            dashArray: '6, 8',
            opacity: 0.9
          }).addTo(mapRef.current!);

          polylineRef.current = line;
        }
      }
    });

    // Fly to selected hazard if applicable
    if (selectedHazard && typeof selectedHazard.lat === 'number' && !isNaN(selectedHazard.lat) && isFinite(selectedHazard.lat) &&
        typeof selectedHazard.lng === 'number' && !isNaN(selectedHazard.lng) && isFinite(selectedHazard.lng) && mapRef.current) {
      try {
        mapRef.current.flyTo([selectedHazard.lat, selectedHazard.lng], 14, {
          duration: 1.5
        });
      } catch (err) {
        console.warn('Map flyTo error:', err);
      }
    }

  }, [hazards, activeFilter, selectedHazard]);

  const handleSearchIndianLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    const results = await searchIndianLocations(searchQuery);
    setSearchResults(results);
    setIsSearching(false);

    if (results.length > 0 && mapRef.current) {
      const first = results[0];
      if (typeof first.lat === 'number' && !isNaN(first.lat) && isFinite(first.lat) &&
          typeof first.lng === 'number' && !isNaN(first.lng) && isFinite(first.lng)) {
        try {
          mapRef.current.flyTo([first.lat, first.lng], 14, { duration: 1.5 });
        } catch (err) {
          console.warn('Map flyTo error:', err);
        }
        setClickedCoords({ lat: first.lat, lng: first.lng, address: first.formattedAddress });
      }
    }
  };

  return (
    <div className="relative w-full h-[calc(100vh-8.5rem)] min-h-[550px] bg-slate-950 flex flex-col md:flex-row overflow-hidden font-sans">
      {/* Sidebar Controls & Hazard Feed */}
      <div className="w-full md:w-96 bg-slate-900/90 border-r border-slate-800 p-4 flex flex-col space-y-4 overflow-y-auto z-10 shrink-0 backdrop-blur-md font-sans">
        {/* Map View Mode & Title */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-100 flex items-center space-x-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>Indian GIS Hazard Map</span>
            </h2>
            <p className="text-[11px] text-slate-400">Precision administrative boundary monitoring</p>
          </div>
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 font-mono text-[10px]">
            <button
              onClick={() => setTileLayer('dark')}
              className={`px-2 py-1 rounded font-medium transition cursor-pointer ${
                tileLayer === 'dark' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => setTileLayer('satellite')}
              className={`px-2 py-1 rounded font-medium transition cursor-pointer ${
                tileLayer === 'satellite' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Satellite
            </button>
          </div>
        </div>

        {/* Indian Location Quick Search */}
        <form onSubmit={handleSearchIndianLocation} className="space-y-2">
          <label className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block">
            Search Indian District / Ward
          </label>
          <div className="flex gap-2 font-mono text-xs">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="e.g. Wayanad / Saidapet / Kurla..."
              className="flex-1 bg-slate-950 border border-slate-800 text-white px-3 py-2 rounded-xl focus:border-cyan-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearching}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-3 py-2 rounded-xl font-bold transition flex items-center cursor-pointer disabled:opacity-50"
            >
              {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            </button>
          </div>
        </form>

        {/* Hazard Class Filters */}
        <div>
          <label className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Filter Hazard Type
          </label>
          <div className="grid grid-cols-3 gap-1.5 font-mono text-xs">
            {[
              { id: 'all', label: 'All Hazards', icon: Filter },
              { id: 'flood', label: 'Floods', icon: Waves },
              { id: 'earthquake', label: 'Quakes', icon: Mountain },
              { id: 'hurricane', label: 'Storms', icon: Wind },
              { id: 'wildfire', label: 'Fires', icon: Flame },
              { id: 'volcano', label: 'Volcano', icon: Flame }
            ].map((f) => {
              const Icon = f.icon;
              const isActive = activeFilter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id as any)}
                  className={`flex items-center justify-center space-x-1 py-1.5 px-2 rounded-lg border transition cursor-pointer ${
                    isActive
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-300 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{f.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Map Coordinates Inspector */}
        {clickedCoords && (
          <div className="bg-gradient-to-r from-cyan-950/80 to-blue-950/80 border border-cyan-800 p-3 rounded-xl flex flex-col gap-2 font-mono">
            <div>
              <div className="text-[10px] text-cyan-400 uppercase font-bold flex items-center space-x-1">
                <MapPin className="w-3 h-3 text-cyan-400" />
                <span>MAP PIN TARGET</span>
              </div>
              <div className="text-xs font-bold text-slate-100 mt-0.5">
                GPS: {clickedCoords.lat}°N, {clickedCoords.lng}°E
              </div>
              {clickedCoords.address && (
                <div className="text-[11px] text-slate-300 mt-1 line-clamp-2">
                  {clickedCoords.address}
                </div>
              )}
            </div>
            <button
              onClick={() => onRunPrediction(clickedCoords.address || `Target (${clickedCoords.lat}, ${clickedCoords.lng})`, clickedCoords.lat, clickedCoords.lng)}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs px-3 py-2 rounded-lg font-black flex items-center justify-center space-x-1 shadow-md cursor-pointer transition"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Simulate AI Twin Risk</span>
            </button>
          </div>
        )}

        {/* Active Hazards List */}
        <div className="flex-1 space-y-2 overflow-y-auto pr-1 font-mono">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Monitored Hazards ({hazards.length})
          </label>

          {hazards.map((h) => {
            const isSelected = selectedHazard?.id === h.id;
            const severityColor =
              h.severity === 'critical' ? 'bg-red-950 text-red-300 border-red-800' :
              h.severity === 'severe' ? 'bg-amber-950 text-amber-300 border-amber-800' :
              'bg-blue-950 text-blue-300 border-blue-800';

            return (
              <div
                key={h.id}
                onClick={() => onSelectHazard(h)}
                className={`p-3 rounded-xl border transition cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800 border-cyan-500 ring-1 ring-cyan-500/50'
                    : 'bg-slate-950/50 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${severityColor}`}>
                    {h.severity} • {h.type}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {h.magnitudeOrCategory || `${h.probability}% risk`}
                  </span>
                </div>

                <h3 className="text-xs font-bold text-slate-100 mt-1.5 font-sans line-clamp-1">{h.title}</h3>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{h.locationName}</p>

                <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
                  <span>GPS: {h.lat}°N, {h.lng}°E</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRunPrediction(h.locationName, h.lat, h.lng);
                    }}
                    className="text-cyan-400 hover:text-cyan-300 font-semibold flex items-center space-x-1"
                  >
                    <Cpu className="w-3 h-3" />
                    <span>Run Forecast</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Map Canvas */}
      <div className="flex-1 relative h-full">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Map Legend */}
        <div className="absolute bottom-6 left-6 z-20 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl p-3 text-xs shadow-2xl max-w-xs font-mono">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Live Map Legend</div>
          <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
              <span>Inundation Zone</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span>
              <span>Storm Surge</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span>River Overflow</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <span>Thermal Sensor</span>
            </div>
          </div>
        </div>

        {/* Selected Hazard Card */}
        {selectedHazard && (
          <div className="absolute top-6 right-6 z-20 w-80 sm:w-96 bg-slate-950/95 border border-cyan-800/80 rounded-2xl p-4 shadow-2xl backdrop-blur-lg font-sans">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800 font-mono">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                <span className="text-xs font-bold text-slate-100 uppercase tracking-wider">Hazard Record</span>
              </div>
              <button
                onClick={() => onSelectHazard(null as any)}
                className="text-slate-400 hover:text-slate-200 text-xs px-2 py-0.5 rounded bg-slate-800 cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <div className="mt-3 space-y-2">
              <h3 className="text-sm font-bold text-white">{selectedHazard.title}</h3>
              <p className="text-xs text-cyan-300 font-mono bg-slate-900 p-2 rounded-lg border border-slate-800">
                {selectedHazard.locationName}
              </p>
              <p className="text-xs text-slate-300 leading-relaxed">{selectedHazard.description}</p>

              <div className="grid grid-cols-2 gap-2 mt-3 text-xs font-mono">
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">Impact Radius</div>
                  <div className="font-bold text-amber-400 mt-0.5">{selectedHazard.affectedRadiusKm} km</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400">GPS Coordinates</div>
                  <div className="font-bold text-cyan-400 mt-0.5">{selectedHazard.lat}°, {selectedHazard.lng}°</div>
                </div>
              </div>

              <button
                onClick={() => onRunPrediction(selectedHazard.locationName, selectedHazard.lat, selectedHazard.lng)}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black py-2.5 px-3 rounded-xl flex items-center justify-center space-x-1.5 shadow-lg cursor-pointer transition mt-2 font-mono"
              >
                <Cpu className="w-4 h-4" />
                <span>Simulate DISASTER-X Risk</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
