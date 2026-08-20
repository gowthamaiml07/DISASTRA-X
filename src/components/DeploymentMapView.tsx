import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DigitalTwinState, CityZone } from '../types';
import {
  MapPin,
  Truck,
  ShieldAlert,
  Home,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  Filter,
  Layers,
  Zap,
  Navigation,
  Compass
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
}

export const DeploymentMapView: React.FC<Props> = ({ state }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapInstance = useRef<L.Map | null>(null);

  const [showNDRF, setShowNDRF] = useState(true);
  const [showAmbulances, setShowAmbulances] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showInundatedZones, setShowInundatedZones] = useState(true);
  const [showEvacuationCorridors, setShowEvacuationCorridors] = useState(true);

  const [selectedMarkerInfo, setSelectedMarkerInfo] = useState<{
    title: string;
    type: 'NDRF Rescue Unit' | 'Ambulance' | 'Relief Shelter' | 'City Zone';
    status: string;
    details: string;
    coordinates: [number, number];
  } | null>(null);

  // Center map around Wayanad / City coordinates
  const centerLat = (state?.zones?.[0]?.lat && !isNaN(state.zones[0].lat) && isFinite(state.zones[0].lat))
    ? state.zones[0].lat
    : 11.5284;
  const centerLng = (state?.zones?.[0]?.lng && !isNaN(state.zones[0].lng) && isFinite(state.zones[0].lng))
    ? state.zones[0].lng
    : 76.1437;

  useEffect(() => {
    if (!mapRef.current) return;

    const safeCenterLat = (!isNaN(centerLat) && isFinite(centerLat)) ? centerLat : 11.5284;
    const safeCenterLng = (!isNaN(centerLng) && isFinite(centerLng)) ? centerLng : 76.1437;

    // Initialize Leaflet map if not already created
    if (!leafletMapInstance.current) {
      const map = L.map(mapRef.current, {
        center: [safeCenterLat, safeCenterLng],
        zoom: 12,
        zoomControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);

      // Dark theme OpenStreetMap tile layer (CartoDB Dark Matter)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 19
      }).addTo(map);

      leafletMapInstance.current = map;
    } else {
      try {
        leafletMapInstance.current.setView([safeCenterLat, safeCenterLng], leafletMapInstance.current.getZoom() || 12);
      } catch (err) {
        console.warn('Map setView error:', err);
      }
    }

    const map = leafletMapInstance.current;
    if (!map) return;

    // Clear existing layers except base tile layer
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    const createCustomMarker = (
      type: 'ndrf' | 'ambulance' | 'shelter' | 'zone',
      label: string,
      status: string
    ) => {
      let bgClass = 'bg-cyan-500 text-slate-950 border-cyan-300';
      let iconSvg = '';

      if (type === 'ndrf') {
        bgClass = 'bg-amber-500 text-slate-950 border-amber-200';
        iconSvg = `<svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`;
      } else if (type === 'ambulance') {
        bgClass = 'bg-red-500 text-white border-red-300';
        iconSvg = `<svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>`;
      } else if (type === 'shelter') {
        bgClass = 'bg-emerald-500 text-slate-950 border-emerald-200';
        iconSvg = `<svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`;
      } else if (type === 'zone') {
        bgClass = status === 'critical' ? 'bg-red-600 text-white border-red-300' : 'bg-cyan-600 text-white border-cyan-300';
        iconSvg = `<svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;
      }

      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div class="flex items-center space-x-1.5 px-2.5 py-1 rounded-full border-2 ${bgClass} shadow-2xl font-mono text-[10px] font-black whitespace-nowrap cursor-pointer transform hover:scale-110 transition-transform">
            ${iconSvg}
            <span>${label}</span>
          </div>
        `,
        iconSize: [120, 30],
        iconAnchor: [60, 15]
      });
    };

    // 1. Plot Inundated City Zones (Circles + Markers)
    if (showInundatedZones && state?.zones) {
      state.zones.forEach((zone) => {
        if (typeof zone.lat !== 'number' || isNaN(zone.lat) || !isFinite(zone.lat) ||
            typeof zone.lng !== 'number' || isNaN(zone.lng) || !isFinite(zone.lng)) return;

        const isCritical = zone.riskLevel === 'critical' || zone.riskLevel === 'severe';
        const color = isCritical ? '#ef4444' : '#06b6d4';

        // Inundation Circle Radius scaled by water depth
        const circleRadius = Math.max(300, (zone.currentWaterDepthMeters || 0.5) * 600);

        L.circle([zone.lat, zone.lng], {
          color,
          fillColor: color,
          fillOpacity: 0.25,
          radius: circleRadius,
          weight: 2
        }).addTo(map);

        const marker = L.marker([zone.lat, zone.lng], {
          icon: createCustomMarker('zone', (zone.name || 'Sector').split(' ')[0], zone.riskLevel)
        }).addTo(map);

        marker.on('click', () => {
          setSelectedMarkerInfo({
            title: zone.name,
            type: 'City Zone',
            status: `${(zone.status || 'Active').toUpperCase()} (${(zone.riskLevel || 'Normal').toUpperCase()} RISK)`,
            details: `Water Depth: ${zone.currentWaterDepthMeters}m | Elevation: ${zone.elevationMeters}m | Population: ${(zone.populationDensity || 0).toLocaleString()} citizens`,
            coordinates: [zone.lat, zone.lng]
          });
        });
      });
    }

    // 2. Plot Active NDRF Units (Derived from state.resources & state.agents)
    if (showNDRF) {
      const ndrfDeployments = [
        {
          id: 'ndrf-1',
          name: 'NDRF Alpha Team 04',
          lat: safeCenterLat + 0.002,
          lng: safeCenterLng - 0.003,
          status: 'Active Evacuation & Boat Patrol',
          boats: state?.resources?.boatsAllocated || 8,
          rescueTeams: state?.resources?.rescueTeamsAllocated || 6
        },
        {
          id: 'ndrf-2',
          name: 'NDRF Bravo Heavy Recon',
          lat: safeCenterLat + 0.008,
          lng: safeCenterLng + 0.007,
          status: 'Debris Flow Clearance & Dewatering',
          boats: Math.max(1, Math.floor((state?.resources?.boatsAllocated || 8) / 2)),
          rescueTeams: 4
        },
        {
          id: 'ndrf-3',
          name: 'NDRF Charlie Airborne Unit',
          lat: safeCenterLat - 0.006,
          lng: safeCenterLng + 0.002,
          status: 'Airborne Cargo Drop & Sandbagging',
          boats: 0,
          rescueTeams: 6
        }
      ];

      ndrfDeployments.forEach((unit) => {
        if (typeof unit.lat !== 'number' || isNaN(unit.lat) || !isFinite(unit.lat) ||
            typeof unit.lng !== 'number' || isNaN(unit.lng) || !isFinite(unit.lng)) return;

        const marker = L.marker([unit.lat, unit.lng], {
          icon: createCustomMarker('ndrf', unit.name, 'Active')
        }).addTo(map);

        marker.on('click', () => {
          setSelectedMarkerInfo({
            title: unit.name,
            type: 'NDRF Rescue Unit',
            status: unit.status,
            details: `Allocated Boats: ${unit.boats} | Rescue Personnel: ${unit.rescueTeams} Teams | Sandbags Deployed: ${state?.resources?.sandbagsAllocated || 1500}`,
            coordinates: [unit.lat, unit.lng]
          });
        });
      });
    }

    // 3. Plot Ambulance Locations
    if (showAmbulances) {
      const ambulanceDeployments = [
        {
          id: 'amb-1',
          name: 'ICU Ambulance #101',
          lat: safeCenterLat - 0.003,
          lng: safeCenterLng + 0.005,
          status: 'Transporting Triage Patients to Hospital Base'
        },
        {
          id: 'amb-2',
          name: 'Mobile Trauma Unit #102',
          lat: safeCenterLat + 0.012,
          lng: safeCenterLng - 0.008,
          status: 'On Standby at Regional High Ridge Corridor'
        },
        {
          id: 'amb-3',
          name: 'Rapid Response Amb #103',
          lat: safeCenterLat + 0.018,
          lng: safeCenterLng + 0.001,
          status: 'Patrolling Main Evacuation Sector'
        }
      ];

      ambulanceDeployments.forEach((amb) => {
        if (typeof amb.lat !== 'number' || isNaN(amb.lat) || !isFinite(amb.lat) ||
            typeof amb.lng !== 'number' || isNaN(amb.lng) || !isFinite(amb.lng)) return;

        const marker = L.marker([amb.lat, amb.lng], {
          icon: createCustomMarker('ambulance', amb.name, 'Emergency')
        }).addTo(map);

        marker.on('click', () => {
          setSelectedMarkerInfo({
            title: amb.name,
            type: 'Ambulance',
            status: amb.status,
            details: `Total Ambulances Allocated: ${state?.resources?.ambulancesAllocated || 12}/${state?.resources?.ambulancesRequired || 15} Units | Direct Hospital Link Active`,
            coordinates: [amb.lat, amb.lng]
          });
        });
      });
    }

    // 4. Plot Relief Shelters
    if (showShelters) {
      const shelters = [
        {
          id: 'shelter-1',
          name: 'St. Joseph High Ridge Relief Center',
          lat: safeCenterLat + 0.022,
          lng: safeCenterLng - 0.015,
          capacity: state?.resources?.sheltersCapacityAllocated || 1200,
          status: 'Safe High Ground Intake Active'
        },
        {
          id: 'shelter-2',
          name: 'Civic Community Relief Shelter',
          lat: safeCenterLat + 0.015,
          lng: safeCenterLng - 0.002,
          capacity: 450,
          status: 'Intake Active (Food & Water Stocks 100%)'
        },
        {
          id: 'shelter-3',
          name: 'District Emergency Central Shelter',
          lat: safeCenterLat + 0.035,
          lng: safeCenterLng - 0.020,
          capacity: 800,
          status: 'Primary Regional Refuge Base'
        }
      ];

      shelters.forEach((shelter) => {
        if (typeof shelter.lat !== 'number' || isNaN(shelter.lat) || !isFinite(shelter.lat) ||
            typeof shelter.lng !== 'number' || isNaN(shelter.lng) || !isFinite(shelter.lng)) return;

        const marker = L.marker([shelter.lat, shelter.lng], {
          icon: createCustomMarker('shelter', shelter.name.split(' ')[0], 'Safe')
        }).addTo(map);

        marker.on('click', () => {
          setSelectedMarkerInfo({
            title: shelter.name,
            type: 'Relief Shelter',
            status: shelter.status,
            details: `Capacity Allocated: ${shelter.capacity} citizens | Medical Triage Station: ACTIVE | Food & Emergency Rations: STOCKED`,
            coordinates: [shelter.lat, shelter.lng]
          });
        });
      });
    }

    // 5. Draw Evacuation Corridors as Polylines
    if (showEvacuationCorridors && state?.routes && state.routes.length > 0) {
      state.routes.forEach((route) => {
        if (route.waypoints && route.waypoints.length > 1) {
          const latLngs = route.waypoints
            .filter((wp) => typeof wp.lat === 'number' && !isNaN(wp.lat) && isFinite(wp.lat) &&
                            typeof wp.lng === 'number' && !isNaN(wp.lng) && isFinite(wp.lng))
            .map((wp) => [wp.lat, wp.lng] as [number, number]);

          if (latLngs.length > 1) {
            const isSafe = route.status === 'safe';
            const strokeColor = isSafe ? '#10b981' : route.status === 'caution' ? '#f59e0b' : '#ef4444';

            L.polyline(latLngs, {
              color: strokeColor,
              weight: 4,
              dashArray: isSafe ? undefined : '8, 8',
              opacity: 0.8
            }).addTo(map);
          }
        }
      });
    }

  }, [
    state,
    showNDRF,
    showAmbulances,
    showShelters,
    showInundatedZones,
    showEvacuationCorridors,
    centerLat,
    centerLng
  ]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-950 text-cyan-400 border border-indigo-800 text-xs px-3 py-1 rounded-full font-mono mb-1.5">
            <Compass className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>REAL-TIME LEAFLET GIS DEPLOYMENT MAPPING</span>
          </div>
          <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Tactical Emergency Asset Deployment Map</span>
            <span className="text-xs font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded">
              LIVE RESOURCE STATE SYNCED
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Interactive GIS geospatial positioning for active NDRF rescue boats, mobile trauma ambulances, emergency high-ground shelters, and inundated sector perimeters.
          </p>
        </div>

        {/* Legend KPI summary */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
          <div className="bg-amber-950/80 border border-amber-800 text-amber-300 px-3 py-1.5 rounded-xl flex items-center space-x-1.5 font-bold">
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            <span>NDRF: {state.resources.boatsAllocated} Boats / {state.resources.rescueTeamsAllocated} Teams</span>
          </div>

          <div className="bg-red-950/80 border border-red-800 text-red-300 px-3 py-1.5 rounded-xl flex items-center space-x-1.5 font-bold">
            <Truck className="w-3.5 h-3.5 text-red-400" />
            <span>Ambulances: {state.resources.ambulancesAllocated} Deployed</span>
          </div>

          <div className="bg-emerald-950/80 border border-emerald-800 text-emerald-300 px-3 py-1.5 rounded-xl flex items-center space-x-1.5 font-bold">
            <Home className="w-3.5 h-3.5 text-emerald-400" />
            <span>Shelters: {state.resources.sheltersCapacityAllocated} Beds</span>
          </div>
        </div>
      </div>

      {/* Layer Filter Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs font-mono">
        <div className="flex items-center space-x-2 text-slate-400 font-bold">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span>MAP LAYER TOGGLES:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setShowNDRF(!showNDRF)}
            className={`px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              showNDRF
                ? 'bg-amber-500 text-slate-950 border-amber-300 shadow-md'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            ⚡ NDRF Units ({showNDRF ? 'ON' : 'OFF'})
          </button>

          <button
            onClick={() => setShowAmbulances(!showAmbulances)}
            className={`px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              showAmbulances
                ? 'bg-red-500 text-white border-red-300 shadow-md'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            🚑 Ambulances ({showAmbulances ? 'ON' : 'OFF'})
          </button>

          <button
            onClick={() => setShowShelters(!showShelters)}
            className={`px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              showShelters
                ? 'bg-emerald-500 text-slate-950 border-emerald-300 shadow-md'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            🏠 Relief Shelters ({showShelters ? 'ON' : 'OFF'})
          </button>

          <button
            onClick={() => setShowInundatedZones(!showInundatedZones)}
            className={`px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              showInundatedZones
                ? 'bg-cyan-600 text-white border-cyan-400 shadow-md'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            🌊 Flood Zones ({showInundatedZones ? 'ON' : 'OFF'})
          </button>

          <button
            onClick={() => setShowEvacuationCorridors(!showEvacuationCorridors)}
            className={`px-3 py-1.5 rounded-lg border transition font-bold cursor-pointer ${
              showEvacuationCorridors
                ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                : 'bg-slate-900 text-slate-500 border-slate-800'
            }`}
          >
            🛣️ Evacuation Corridors ({showEvacuationCorridors ? 'ON' : 'OFF'})
          </button>
        </div>
      </div>

      {/* Main Leaflet Map Viewport Container */}
      <div className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
        <div ref={mapRef} className="h-96 w-full z-0" />

        {/* Floating Selected Asset Detail Drawer Overlay */}
        {selectedMarkerInfo && (
          <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-md bg-slate-900/95 backdrop-blur-md border-2 border-cyan-500 p-4 rounded-2xl shadow-2xl z-10 text-xs font-mono space-y-2 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded font-black uppercase">
                {selectedMarkerInfo.type}
              </span>
              <button
                onClick={() => setSelectedMarkerInfo(null)}
                className="text-slate-400 hover:text-white font-bold text-sm px-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <h4 className="text-sm font-black text-white">{selectedMarkerInfo.title}</h4>
            <div className="text-amber-400 font-bold">{selectedMarkerInfo.status}</div>
            <p className="text-slate-300 leading-relaxed text-[11px] font-medium">{selectedMarkerInfo.details}</p>

            <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-800 flex justify-between">
              <span>GPS: {selectedMarkerInfo.coordinates[0].toFixed(4)}°, {selectedMarkerInfo.coordinates[1].toFixed(4)}°</span>
              <span className="text-emerald-400 font-bold">✓ REAL-TIME MAPPED</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};
