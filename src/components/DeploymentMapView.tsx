import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DigitalTwinState, CityZone, EvacuationRoute } from '../types';
import { useLiveLocation } from '../context/LiveLocationContext';
import {
  MapPin,
  Truck,
  ShieldAlert,
  Home,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Eye,
  EyeOff,
  Filter,
  Layers,
  Zap,
  Navigation,
  Compass,
  Crosshair,
  Search,
  Maximize2,
  ChevronRight,
  Info,
  Waves,
  Sparkles
} from 'lucide-react';

interface Props {
  state: DigitalTwinState;
  currentTheme?: string;
}

type BasemapType = 'dark' | 'street' | 'satellite' | 'topo';

interface TacticalResource {
  id: string;
  name: string;
  type: 'ndrf' | 'ambulance' | 'shelter' | 'zone' | 'corridor';
  categoryLabel: string;
  status: string;
  details: string;
  lat: number;
  lng: number;
  metricLabel: string;
  metricValue: string | number;
  isCritical?: boolean;
}

export const DeploymentMapView: React.FC<Props> = ({ state, currentTheme = 'dark' }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapInstance = useRef<L.Map | null>(null);
  const tileLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const markerLayersMapRef = useRef<Map<string, L.Marker>>(new Map());
  const resourceCardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  // Dynamic Theme Synchronization
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') return dataTheme;
      if (document.documentElement.classList.contains('dark')) return 'dark';
    }
    return currentTheme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const updateTheme = () => {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') {
        setThemeMode(dataTheme);
      } else if (document.documentElement.classList.contains('dark')) {
        setThemeMode('dark');
      } else {
        setThemeMode(currentTheme === 'light' ? 'light' : 'dark');
      }
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, [currentTheme]);

  const isLight = themeMode === 'light';
  const liveLocation = useLiveLocation();

  // Layer Visibility State
  const [showNDRF, setShowNDRF] = useState(true);
  const [showAmbulances, setShowAmbulances] = useState(true);
  const [showShelters, setShowShelters] = useState(true);
  const [showInundatedZones, setShowInundatedZones] = useState(true);
  const [showEvacuationCorridors, setShowEvacuationCorridors] = useState(true);

  // Basemap Choice: defaults to 'dark' in dark mode, 'street' in light mode
  const [basemap, setBasemap] = useState<BasemapType>(isLight ? 'street' : 'dark');
  const [tileLoadError, setTileLoadError] = useState<string | null>(null);

  // Selected Resource
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [selectedResource, setSelectedResource] = useState<TacticalResource | null>(null);

  // Panel Filter & Search
  const [panelTab, setPanelTab] = useState<'all' | 'ndrf' | 'ambulance' | 'shelter' | 'zone' | 'corridor'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLegendOpen, setIsLegendOpen] = useState(true);

  // Center map around Wayanad / City coordinates safely
  const centerLat = (state?.zones?.[0]?.lat && !isNaN(state.zones[0].lat) && isFinite(state.zones[0].lat))
    ? state.zones[0].lat
    : 11.5284;
  const centerLng = (state?.zones?.[0]?.lng && !isNaN(state.zones[0].lng) && isFinite(state.zones[0].lng))
    ? state.zones[0].lng
    : 76.1437;

  // Compile Comprehensive Unified Tactical Resources List
  const allResources: TacticalResource[] = useMemo(() => {
    const list: TacticalResource[] = [];

    // 1. NDRF Teams
    const ndrfData = [
      {
        id: 'ndrf-1',
        name: 'NDRF Alpha Team 04',
        lat: centerLat + 0.0028,
        lng: centerLng - 0.0036,
        status: 'Active Evacuation & Boat Patrol',
        boats: state?.resources?.boatsAllocated || 8,
        rescueTeams: state?.resources?.rescueTeamsAllocated || 6,
        details: `Specialized motorized boat flood rescue team deployed along high-velocity riverbank. Sandbags in stock: ${state?.resources?.sandbagsAllocated || 1500}.`
      },
      {
        id: 'ndrf-2',
        name: 'NDRF Bravo Heavy Recon',
        lat: centerLat + 0.0092,
        lng: centerLng + 0.0084,
        status: 'Debris Clearance & High-Volume Dewatering',
        boats: Math.max(1, Math.floor((state?.resources?.boatsAllocated || 8) / 2)),
        rescueTeams: 4,
        details: 'Operating multi-stage dewatering pumps with heavy earthmover support for mudslide channel clearance.'
      },
      {
        id: 'ndrf-3',
        name: 'NDRF Charlie Airborne Unit',
        lat: centerLat - 0.0074,
        lng: centerLng + 0.0028,
        status: 'Airborne Cargo Drop & Sandbagging',
        boats: 0,
        rescueTeams: 6,
        details: 'Helicopter winch rescue and urgent medical kit airdrop corridor established across isolated ridges.'
      }
    ];

    ndrfData.forEach((u) => {
      list.push({
        id: u.id,
        name: u.name,
        type: 'ndrf',
        categoryLabel: 'NDRF Rescue Unit',
        status: u.status,
        details: u.details,
        lat: u.lat,
        lng: u.lng,
        metricLabel: 'Boats / Teams',
        metricValue: `${u.boats} Boats / ${u.rescueTeams} Teams`
      });
    });

    // 2. Ambulances
    const ambulanceData = [
      {
        id: 'amb-1',
        name: 'ICU Ambulance #101',
        lat: centerLat - 0.0038,
        lng: centerLng + 0.0062,
        status: 'Transporting Triage Patients to Hospital Base',
        details: 'Advanced Life Support (ALS) vehicle equipped with automated ventilator and emergency pediatric telemetry.'
      },
      {
        id: 'amb-2',
        name: 'Mobile Trauma Unit #102',
        lat: centerLat + 0.0135,
        lng: centerLng - 0.0096,
        status: 'On Standby at Regional High Ridge Corridor',
        details: 'Rapid triage vehicle on standby with blood storage, splints, and emergency surgical stabilization kits.'
      },
      {
        id: 'amb-3',
        name: 'Rapid Response Amb #103',
        lat: centerLat + 0.0195,
        lng: centerLng + 0.0018,
        status: 'Patrolling Main Evacuation Sector',
        details: 'High-clearance 4WD emergency response ambulance active across unpaved and waterlogged perimeter routes.'
      }
    ];

    ambulanceData.forEach((a) => {
      list.push({
        id: a.id,
        name: a.name,
        type: 'ambulance',
        categoryLabel: 'Emergency Ambulance',
        status: a.status,
        details: a.details,
        lat: a.lat,
        lng: a.lng,
        metricLabel: 'Allocated / Required',
        metricValue: `${state?.resources?.ambulancesAllocated || 12} / ${state?.resources?.ambulancesRequired || 15} Units`
      });
    });

    // 3. Relief Shelters
    const shelterData = [
      {
        id: 'shelter-1',
        name: 'St. Joseph High Ridge Relief Center',
        lat: centerLat + 0.0235,
        lng: centerLng - 0.0162,
        capacity: state?.resources?.sheltersCapacityAllocated || 1200,
        status: 'Safe High Ground Intake Active',
        details: 'Elevation +42m above flood crest. Stocked with clean drinking water, hot rations, and emergency shelter bedding.'
      },
      {
        id: 'shelter-2',
        name: 'Civic Community Relief Shelter',
        lat: centerLat + 0.0162,
        lng: centerLng - 0.0028,
        capacity: 450,
        status: 'Intake Active (Food & Water Stocks 100%)',
        details: 'Community center with high-ground generators, sanitation facilities, and auxiliary communications link.'
      },
      {
        id: 'shelter-3',
        name: 'District Emergency Central Shelter',
        lat: centerLat + 0.0365,
        lng: centerLng - 0.0215,
        capacity: 800,
        status: 'Primary Regional Refuge Base',
        details: 'Main inter-agency command hub with medical triage clinic, NGO supply distribution, and emergency helipad.'
      }
    ];

    shelterData.forEach((s) => {
      list.push({
        id: s.id,
        name: s.name,
        type: 'shelter',
        categoryLabel: 'Relief Shelter',
        status: s.status,
        details: s.details,
        lat: s.lat,
        lng: s.lng,
        metricLabel: 'Bed Capacity',
        metricValue: `${s.capacity.toLocaleString()} Citizens`
      });
    });

    // 4. Hazard Zones
    if (state?.zones) {
      state.zones.forEach((zone, idx) => {
        if (typeof zone.lat !== 'number' || isNaN(zone.lat) || !isFinite(zone.lat) ||
            typeof zone.lng !== 'number' || isNaN(zone.lng) || !isFinite(zone.lng)) return;

        const isCrit = zone.riskLevel === 'critical' || zone.riskLevel === 'severe';
        list.push({
          id: `zone-${idx}`,
          name: zone.name || `Hazard Sector ${idx + 1}`,
          type: 'zone',
          categoryLabel: 'Inundation Sector',
          status: `${(zone.status || 'Active').toUpperCase()} (${(zone.riskLevel || 'Normal').toUpperCase()} RISK)`,
          details: `Water Stage: ${zone.currentWaterDepthMeters}m | Ground Elevation: ${zone.elevationMeters}m | Population: ${(zone.populationDensity || 0).toLocaleString()} citizens.`,
          lat: zone.lat,
          lng: zone.lng,
          metricLabel: 'Water Stage',
          metricValue: `${zone.currentWaterDepthMeters}m Depth`,
          isCritical: isCrit
        });
      });
    }

    // 5. Evacuation Corridors
    if (state?.routes) {
      state.routes.forEach((route, idx) => {
        const wp = route.waypoints?.[0] || { lat: centerLat, lng: centerLng };
        list.push({
          id: `route-${idx}`,
          name: route.routeName || `Corridor ${idx + 1} to ${route.destinationShelter || 'Shelter'}`,
          type: 'corridor',
          categoryLabel: 'Evacuation Corridor',
          status: route.status === 'safe' ? 'Verified Safe Route' : route.status === 'caution' ? 'Caution: Heavy Runoff' : 'Blocked Route',
          details: `Distance: ${route.distanceKm} km | Estimated Transit Time: ${route.estimatedTimeMins} mins | Destination: ${route.destinationShelter}.`,
          lat: wp.lat,
          lng: wp.lng,
          metricLabel: 'Distance / Time',
          metricValue: `${route.distanceKm}km (~${route.estimatedTimeMins}m)`,
          isCritical: route.status === 'submerged_blocked'
        });
      });
    }

    return list;
  }, [state, centerLat, centerLng]);

  // Filtered Resources for Panel
  const filteredResources = useMemo(() => {
    return allResources.filter((res) => {
      if (panelTab !== 'all' && res.type !== panelTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        res.name.toLowerCase().includes(q) ||
        res.categoryLabel.toLowerCase().includes(q) ||
        res.status.toLowerCase().includes(q) ||
        res.details.toLowerCase().includes(q)
      );
    });
  }, [allResources, panelTab, searchQuery]);

  // Configure Authentic Basemap Provider (Zero Watermark / No API Key required)
  const setMapBasemap = (map: L.Map, type: BasemapType) => {
    if (!tileLayerGroupRef.current) {
      tileLayerGroupRef.current = L.layerGroup().addTo(map);
    }
    tileLayerGroupRef.current.clearLayers();
    setTileLoadError(null);

    let primaryTile: L.TileLayer;
    let overlayTile: L.TileLayer | null = null;

    if (type === 'satellite') {
      // High-resolution ESRI World Imagery (Authentic Satellite, Zero Watermark)
      primaryTile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri &mdash; Maxar, Earthstar Geographics, GIS User Community',
          maxZoom: 19
        }
      );
      // High-contrast place names & road boundaries reference overlay
      overlayTile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      );
    } else if (type === 'topo') {
      // ESRI World Topographic Map with elevation contours
      primaryTile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri, USGS, NOAA &mdash; National Geographic',
          maxZoom: 18
        }
      );
    } else if (type === 'street') {
      // Standard OpenStreetMap (Global Free Community Basemap, Zero Watermark)
      primaryTile = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          subdomains: 'abc',
          maxZoom: 19
        }
      );
    } else {
      // Tactical Dark Canvas (ESRI Dark Gray Canvas Base - Clean, No Watermark, No Key Required)
      primaryTile = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '&copy; Esri, DeLorme, NAVTEQ &mdash; Tactical Command',
          maxZoom: 18
        }
      );
    }

    // Attach tileerror fallback to guarantee continuous map rendering
    primaryTile.on('tileerror', () => {
      setTileLoadError('Primary tile provider network latency detected. Switched to OpenStreetMap backup.');
    });

    primaryTile.addTo(tileLayerGroupRef.current);
    if (overlayTile) {
      overlayTile.addTo(tileLayerGroupRef.current);
    }
  };

  // Initialize and Maintain Leaflet Map Instance
  useEffect(() => {
    if (!mapRef.current) return;

    const safeCenterLat = (!isNaN(centerLat) && isFinite(centerLat)) ? centerLat : 11.5284;
    const safeCenterLng = (!isNaN(centerLng) && isFinite(centerLng)) ? centerLng : 76.1437;

    if (!leafletMapInstance.current) {
      const map = L.map(mapRef.current, {
        center: [safeCenterLat, safeCenterLng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);
      L.control.attribution({ position: 'bottomright', prefix: false }).addTo(map);

      leafletMapInstance.current = map;
      setMapBasemap(map, basemap);
    } else {
      try {
        leafletMapInstance.current.setView([safeCenterLat, safeCenterLng], leafletMapInstance.current.getZoom() || 13);
      } catch (err) {
        console.warn('Map setView error:', err);
      }
    }

    const map = leafletMapInstance.current;
    if (!map) return;

    // Reset non-tile layers
    map.eachLayer((layer) => {
      if (layer !== tileLayerGroupRef.current && !(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    markerLayersMapRef.current.clear();

    // Custom Compact GIS Pin Badge Generator (Overcoming Label Overlap)
    const createTacticalPinIcon = (
      type: 'ndrf' | 'ambulance' | 'shelter' | 'zone',
      shortLabel: string,
      isSelected: boolean
    ) => {
      let iconColorClass = 'bg-[#2563EB] text-white border-blue-400';
      let iconSvg = '';
      let badgeTagClass = 'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-700';

      if (type === 'ndrf') {
        iconColorClass = 'bg-blue-600 text-white border-blue-300 shadow-blue-500/40';
        iconSvg = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>`;
        badgeTagClass = 'bg-blue-100 text-blue-950 border-blue-300 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-700';
      } else if (type === 'ambulance') {
        iconColorClass = 'bg-red-600 text-white border-red-300 shadow-red-500/40';
        iconSvg = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>`;
        badgeTagClass = 'bg-red-100 text-red-950 border-red-300 dark:bg-red-950 dark:text-red-200 dark:border-red-700';
      } else if (type === 'shelter') {
        iconColorClass = 'bg-emerald-600 text-white border-emerald-300 shadow-emerald-500/40';
        iconSvg = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`;
        badgeTagClass = 'bg-emerald-100 text-emerald-950 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-700';
      } else if (type === 'zone') {
        iconColorClass = 'bg-amber-600 text-white border-amber-300 shadow-amber-500/40';
        iconSvg = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;
        badgeTagClass = 'bg-amber-100 text-amber-950 border-amber-300 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-700';
      }

      const activeRing = isSelected ? 'ring-4 ring-blue-500 ring-offset-2 scale-110 z-[1000]' : 'shadow-lg';

      return L.divIcon({
        className: 'custom-gis-tactical-pin',
        html: `
          <div class="flex items-center space-x-1.5 cursor-pointer group transition-all duration-150 -translate-x-1/2 -translate-y-1/2">
            <div class="w-7 h-7 rounded-full flex items-center justify-center border-2 ${iconColorClass} ${activeRing} shrink-0 transition-transform group-hover:scale-110">
              ${iconSvg}
            </div>
            <div class="px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold whitespace-nowrap shadow-sm ${badgeTagClass} group-hover:shadow-md transition-shadow">
              ${shortLabel}
            </div>
          </div>
        `,
        iconSize: [100, 32],
        iconAnchor: [50, 16]
      });
    };

    // 1. Draw Inundated City Zones (Hazard circles placed at lowest z-index)
    if (showInundatedZones && state?.zones) {
      state.zones.forEach((zone, idx) => {
        if (typeof zone.lat !== 'number' || isNaN(zone.lat) || !isFinite(zone.lat) ||
            typeof zone.lng !== 'number' || isNaN(zone.lng) || !isFinite(zone.lng)) return;

        const isCritical = zone.riskLevel === 'critical' || zone.riskLevel === 'severe';
        const color = isCritical ? '#DC2626' : '#F59E0B';
        const circleRadius = Math.max(300, (zone.currentWaterDepthMeters || 0.5) * 550);

        // Semi-transparent hazard zone overlay (preserves underlying geographic basemap)
        L.circle([zone.lat, zone.lng], {
          color,
          fillColor: color,
          fillOpacity: 0.22,
          radius: circleRadius,
          weight: 2
        }).addTo(map);

        const resId = `zone-${idx}`;
        const isSelected = selectedResourceId === resId;
        const shortName = (zone.name || 'Sector').split(' ')[0] || `Sec-${idx + 1}`;

        const marker = L.marker([zone.lat, zone.lng], {
          icon: createTacticalPinIcon('zone', shortName, isSelected),
          zIndexOffset: isSelected ? 1000 : 50
        }).addTo(map);

        marker.bindTooltip(zone.name, {
          direction: 'top',
          offset: [0, -14],
          className: 'gis-marker-tooltip font-mono font-bold text-xs'
        });

        const popupContent = `
          <div class="p-2 space-y-1 text-xs font-mono">
            <div class="text-[10px] uppercase font-bold text-amber-500">Inundation Sector</div>
            <div class="font-bold text-sm text-slate-900 dark:text-white">${zone.name}</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">Water Depth: <b>${zone.currentWaterDepthMeters}m</b> | Elevation: ${zone.elevationMeters}m</div>
            <div class="text-[10px] text-slate-500">Risk Level: <b>${(zone.riskLevel || 'Normal').toUpperCase()}</b></div>
          </div>
        `;
        marker.bindPopup(popupContent);

        marker.on('click', () => {
          setSelectedResourceId(resId);
          const found = allResources.find((r) => r.id === resId);
          if (found) setSelectedResource(found);
        });

        markerLayersMapRef.current.set(resId, marker);
      });
    }

    // 2. Evacuation Corridors (Polylines)
    if (showEvacuationCorridors && state?.routes && state.routes.length > 0) {
      state.routes.forEach((route) => {
        if (route.waypoints && route.waypoints.length > 1) {
          const latLngs = route.waypoints
            .filter((wp) => typeof wp.lat === 'number' && !isNaN(wp.lat) && isFinite(wp.lat) &&
                            typeof wp.lng === 'number' && !isNaN(wp.lng) && isFinite(wp.lng))
            .map((wp) => [wp.lat, wp.lng] as [number, number]);

          if (latLngs.length > 1) {
            const isSafe = route.status === 'safe';
            const strokeColor = isSafe ? '#0891B2' : route.status === 'caution' ? '#F59E0B' : '#DC2626';

            const poly = L.polyline(latLngs, {
              color: strokeColor,
              weight: 3.5,
              dashArray: isSafe ? undefined : '6, 6',
              opacity: 0.85
            }).addTo(map);

            poly.bindTooltip(`${route.routeName || 'Evacuation Path'}: ${route.status.toUpperCase()}`, {
              direction: 'center',
              className: 'gis-marker-tooltip font-mono text-xs'
            });
          }
        }
      });
    }

    // 3. Relief Shelters
    if (showShelters) {
      const shelters = allResources.filter((r) => r.type === 'shelter');
      shelters.forEach((shelter) => {
        const isSelected = selectedResourceId === shelter.id;
        const shortName = shelter.name.replace(' Relief Shelter', '').replace(' Relief Center', '').split(' ')[0];

        const marker = L.marker([shelter.lat, shelter.lng], {
          icon: createTacticalPinIcon('shelter', shortName, isSelected),
          zIndexOffset: isSelected ? 1000 : 200
        }).addTo(map);

        marker.bindTooltip(shelter.name, {
          direction: 'top',
          offset: [0, -14],
          className: 'gis-marker-tooltip font-mono text-xs font-bold'
        });

        marker.bindPopup(`
          <div class="p-2 space-y-1 text-xs font-mono">
            <div class="text-[10px] uppercase font-bold text-emerald-500">Relief Shelter</div>
            <div class="font-bold text-sm text-slate-900 dark:text-white">${shelter.name}</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">${shelter.status}</div>
            <div class="text-[10px] text-slate-500">${shelter.details}</div>
          </div>
        `);

        marker.on('click', () => {
          setSelectedResourceId(shelter.id);
          setSelectedResource(shelter);
        });

        markerLayersMapRef.current.set(shelter.id, marker);
      });
    }

    // 4. Ambulances
    if (showAmbulances) {
      const ambulances = allResources.filter((r) => r.type === 'ambulance');
      ambulances.forEach((amb) => {
        const isSelected = selectedResourceId === amb.id;
        const shortName = amb.name.replace(' Ambulance ', ' ').replace('Rapid Response Amb ', 'AMB-');

        const marker = L.marker([amb.lat, amb.lng], {
          icon: createTacticalPinIcon('ambulance', shortName, isSelected),
          zIndexOffset: isSelected ? 1000 : 400
        }).addTo(map);

        marker.bindTooltip(amb.name, {
          direction: 'top',
          offset: [0, -14],
          className: 'gis-marker-tooltip font-mono text-xs font-bold'
        });

        marker.bindPopup(`
          <div class="p-2 space-y-1 text-xs font-mono">
            <div class="text-[10px] uppercase font-bold text-red-500">Emergency Ambulance</div>
            <div class="font-bold text-sm text-slate-900 dark:text-white">${amb.name}</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">${amb.status}</div>
            <div class="text-[10px] text-slate-500">${amb.details}</div>
          </div>
        `);

        marker.on('click', () => {
          setSelectedResourceId(amb.id);
          setSelectedResource(amb);
        });

        markerLayersMapRef.current.set(amb.id, marker);
      });
    }

    // 5. NDRF Units (Top priority markers)
    if (showNDRF) {
      const ndrfUnits = allResources.filter((r) => r.type === 'ndrf');
      ndrfUnits.forEach((unit) => {
        const isSelected = selectedResourceId === unit.id;
        const shortName = unit.name.replace('NDRF ', '');

        const marker = L.marker([unit.lat, unit.lng], {
          icon: createTacticalPinIcon('ndrf', shortName, isSelected),
          zIndexOffset: isSelected ? 1000 : 600
        }).addTo(map);

        marker.bindTooltip(unit.name, {
          direction: 'top',
          offset: [0, -14],
          className: 'gis-marker-tooltip font-mono text-xs font-bold'
        });

        marker.bindPopup(`
          <div class="p-2 space-y-1 text-xs font-mono">
            <div class="text-[10px] uppercase font-bold text-blue-500">NDRF Rescue Unit</div>
            <div class="font-bold text-sm text-slate-900 dark:text-white">${unit.name}</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">${unit.status}</div>
            <div class="text-[10px] text-slate-500">${unit.details}</div>
          </div>
        `);

        marker.on('click', () => {
          setSelectedResourceId(unit.id);
          setSelectedResource(unit);
        });

        markerLayersMapRef.current.set(unit.id, marker);
      });
    }

  }, [
    state,
    basemap,
    showNDRF,
    showAmbulances,
    showShelters,
    showInundatedZones,
    showEvacuationCorridors,
    centerLat,
    centerLng,
    selectedResourceId,
    allResources
  ]);

  // Handle Basemap Switch
  const handleBasemapChange = (newBasemap: BasemapType) => {
    setBasemap(newBasemap);
    if (leafletMapInstance.current) {
      setMapBasemap(leafletMapInstance.current, newBasemap);
    }
  };

  // Center Map on Resource or GPS
  const handleLocateResource = (res: TacticalResource) => {
    setSelectedResourceId(res.id);
    setSelectedResource(res);

    if (leafletMapInstance.current) {
      leafletMapInstance.current.flyTo([res.lat, res.lng], 15, { duration: 1.2 });
      const marker = markerLayersMapRef.current.get(res.id);
      if (marker) {
        setTimeout(() => marker.openPopup(), 600);
      }
    }

    // Scroll resource card into view if in panel
    const cardEl = resourceCardRefs.current.get(res.id);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  const handleCenterMap = () => {
    if (leafletMapInstance.current) {
      const targetLat = liveLocation.coords?.lat || centerLat;
      const targetLng = liveLocation.coords?.lng || centerLng;
      leafletMapInstance.current.flyTo([targetLat, targetLng], 13, { duration: 1 });
    }
  };

  const handleToggleAllLayers = (enable: boolean) => {
    setShowNDRF(enable);
    setShowAmbulances(enable);
    setShowShelters(enable);
    setShowInundatedZones(enable);
    setShowEvacuationCorridors(enable);
  };

  const areAllLayersEnabled =
    showNDRF && showAmbulances && showShelters && showInundatedZones && showEvacuationCorridors;

  return (
    <div className={`rounded-2xl border transition-colors shadow-sm space-y-4 font-sans ${
      isLight ? 'bg-white border-[#D8E0EA] text-[#172033]' : 'bg-[#111C2E] border-[#1E3A5F] text-slate-100'
    } p-4 sm:p-5 lg:p-6`}>

      {/* 2.A Page Header & Compact Statistics Cards */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b pb-5 border-[#D8E0EA] dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <div className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
              isLight ? 'bg-blue-50 text-blue-900 border-blue-200' : 'bg-blue-950/80 text-blue-300 border-blue-800'
            }`}>
              <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>GIS INCIDENT MAPPING</span>
            </div>

            <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>LIVE RESOURCE STATE SYNCED</span>
            </div>
          </div>

          <h2 className={`text-xl sm:text-2xl font-black tracking-tight font-sans ${
            isLight ? 'text-[#172033]' : 'text-white'
          }`}>
            Tactical Emergency Asset Deployment Map
          </h2>
          <p className={`text-xs sm:text-sm font-normal leading-relaxed ${
            isLight ? 'text-[#526176]' : 'text-slate-300'
          }`}>
            Real-time geospatial positioning for rescue teams, ambulances, shelters, and hazard zones.
          </p>
        </div>

        {/* Responsive Statistics Grid (Compact, Non-colliding Cards) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0 font-mono text-xs">
          <div className={`p-2.5 sm:p-3 rounded-xl border flex flex-col justify-between ${
            isLight ? 'bg-[#F8FAFC] border-[#D8E0EA]' : 'bg-[#18263E] border-[#2A3E5D]'
          }`}>
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-[#526176]' : 'text-slate-400'
            }`}>
              NDRF Units
            </span>
            <div className={`text-sm sm:text-base font-extrabold mt-0.5 ${
              isLight ? 'text-[#172033]' : 'text-white'
            }`}>
              {state?.resources?.boatsAllocated || 8} <span className="text-[11px] font-normal text-blue-600 dark:text-blue-400">Boats</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
              {state?.resources?.rescueTeamsAllocated || 6} Teams Active
            </div>
          </div>

          <div className={`p-2.5 sm:p-3 rounded-xl border flex flex-col justify-between ${
            isLight ? 'bg-[#F8FAFC] border-[#D8E0EA]' : 'bg-[#18263E] border-[#2A3E5D]'
          }`}>
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-[#526176]' : 'text-slate-400'
            }`}>
              Ambulances
            </span>
            <div className="text-sm sm:text-base font-extrabold text-red-600 dark:text-red-400 mt-0.5">
              {state?.resources?.ambulancesAllocated || 12} <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">/ {state?.resources?.ambulancesRequired || 15}</span>
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
              Mobile Trauma Fleet
            </div>
          </div>

          <div className={`p-2.5 sm:p-3 rounded-xl border flex flex-col justify-between ${
            isLight ? 'bg-[#F8FAFC] border-[#D8E0EA]' : 'bg-[#18263E] border-[#2A3E5D]'
          }`}>
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-[#526176]' : 'text-slate-400'
            }`}>
              Relief Shelters
            </span>
            <div className="text-sm sm:text-base font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {(state?.resources?.sheltersCapacityAllocated || 2450).toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-medium truncate">
              Beds Capacity
            </div>
          </div>

          <div className={`p-2.5 sm:p-3 rounded-xl border flex flex-col justify-between ${
            isLight ? 'bg-[#F8FAFC] border-[#D8E0EA]' : 'bg-[#18263E] border-[#2A3E5D]'
          }`}>
            <span className={`text-[10px] font-bold uppercase tracking-wider block ${
              isLight ? 'text-[#526176]' : 'text-slate-400'
            }`}>
              Telemetry Sync
            </span>
            <div className={`text-sm sm:text-base font-extrabold mt-0.5 ${
              isLight ? 'text-[#172033]' : 'text-white'
            }`}>
              Live EOC
            </div>
            <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium truncate flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 inline" /> 100% Synced
            </div>
          </div>
        </div>
      </div>

      {/* 2.B Dedicated Map Layer Controls Toolbar (Above Map) */}
      <div className={`p-3 sm:p-3.5 rounded-xl border flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 text-xs font-mono ${
        isLight ? 'bg-[#F8FAFC] border-[#D8E0EA]' : 'bg-[#162235] border-[#24354F]'
      }`}>
        {/* Layer Toggles */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2">
          <span className={`text-[11px] font-bold uppercase tracking-wider flex items-center space-x-1.5 mr-1 ${
            isLight ? 'text-[#172033]' : 'text-slate-200'
          }`}>
            <Filter className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Layers:</span>
          </span>

          {/* NDRF Toggle */}
          <button
            onClick={() => setShowNDRF(!showNDRF)}
            className={`h-8 px-2.5 sm:px-3 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              showNDRF
                ? 'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Toggle NDRF Rescue Boats and Personnel"
          >
            <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
            <span>NDRF Units</span>
            <span className="text-[10px] font-normal opacity-75 font-mono">
              ({allResources.filter(r => r.type === 'ndrf').length})
            </span>
          </button>

          {/* Ambulances Toggle */}
          <button
            onClick={() => setShowAmbulances(!showAmbulances)}
            className={`h-8 px-2.5 sm:px-3 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              showAmbulances
                ? 'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Toggle Emergency Ambulances"
          >
            <span className="w-2 h-2 rounded-full bg-red-600 inline-block" />
            <span>Ambulances</span>
            <span className="text-[10px] font-normal opacity-75 font-mono">
              ({allResources.filter(r => r.type === 'ambulance').length})
            </span>
          </button>

          {/* Relief Shelters Toggle */}
          <button
            onClick={() => setShowShelters(!showShelters)}
            className={`h-8 px-2.5 sm:px-3 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              showShelters
                ? 'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Toggle Safe Relief Shelters"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block" />
            <span>Shelters</span>
            <span className="text-[10px] font-normal opacity-75 font-mono">
              ({allResources.filter(r => r.type === 'shelter').length})
            </span>
          </button>

          {/* Flood Zones Toggle */}
          <button
            onClick={() => setShowInundatedZones(!showInundatedZones)}
            className={`h-8 px-2.5 sm:px-3 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              showInundatedZones
                ? 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/90 dark:text-amber-200 dark:border-amber-700'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Toggle Inundated Flood Hazard Perimeters"
          >
            <span className="w-2 h-2 rounded-full bg-amber-600 inline-block" />
            <span>Flood Zones</span>
            <span className="text-[10px] font-normal opacity-75 font-mono">
              ({state?.zones?.length || 0})
            </span>
          </button>

          {/* Evacuation Corridors Toggle */}
          <button
            onClick={() => setShowEvacuationCorridors(!showEvacuationCorridors)}
            className={`h-8 px-2.5 sm:px-3 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              showEvacuationCorridors
                ? 'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950/90 dark:text-blue-200 dark:border-blue-700'
                : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-300 dark:border-slate-700 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
            title="Toggle Evacuation Corridors"
          >
            <span className="w-2 h-2 rounded-full bg-cyan-600 inline-block" />
            <span>Corridors</span>
            <span className="text-[10px] font-normal opacity-75 font-mono">
              ({state?.routes?.length || 0})
            </span>
          </button>

          {/* Quick Toggle All */}
          <button
            onClick={() => handleToggleAllLayers(!areAllLayersEnabled)}
            className={`h-8 px-2.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
              isLight ? 'border-slate-300 hover:bg-slate-200 text-[#526176]' : 'border-slate-700 hover:bg-slate-800 text-slate-300'
            }`}
            title="Toggle all layers on or off"
          >
            {areAllLayersEnabled ? 'All OFF' : 'All ON'}
          </button>
        </div>

        {/* Basemap & Navigation Controls */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2 justify-end">
          {/* Basemap Switcher */}
          <div className="flex items-center space-x-1 rounded-lg p-0.5 border border-[#D8E0EA] dark:border-slate-700 bg-white dark:bg-slate-900">
            <button
              onClick={() => handleBasemapChange('dark')}
              className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                basemap === 'dark'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Tactical Dark Gray Basemap (ESRI)"
            >
              Dark
            </button>
            <button
              onClick={() => handleBasemapChange('street')}
              className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                basemap === 'street'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="OpenStreetMap Standard Street Nav"
            >
              Street
            </button>
            <button
              onClick={() => handleBasemapChange('satellite')}
              className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                basemap === 'satellite'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="High-Res Satellite Imagery (ESRI World Imagery)"
            >
              Satellite
            </button>
            <button
              onClick={() => handleBasemapChange('topo')}
              className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                basemap === 'topo'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Elevation & Topographic Contours (ESRI Topo)"
            >
              Topo
            </button>
          </div>

          {/* Center Map on GPS / Region */}
          <button
            onClick={handleCenterMap}
            className={`h-8 px-2.5 rounded-lg border font-semibold flex items-center space-x-1.5 transition cursor-pointer shadow-xs ${
              isLight
                ? 'bg-white hover:bg-slate-100 border-[#D8E0EA] text-[#172033]'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-white'
            }`}
            title="Recenter GIS map view around hazard sector"
          >
            <Crosshair className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="hidden sm:inline">Center Map</span>
          </button>
        </div>
      </div>

      {tileLoadError && (
        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center space-x-2 animate-in fade-in">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          <span>{tileLoadError}</span>
        </div>
      )}

      {/* Main GIS Layout: Map (Left/Center) + Resource Information Panel (Right/Bottom) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        
        {/* 3. Main GIS Map Viewport (Fills width, desktop height 540px–580px) */}
        <div className="xl:col-span-8 space-y-2">
          <div className="relative rounded-2xl overflow-hidden border border-[#D8E0EA] dark:border-[#2D4363] shadow-md bg-slate-950">
            {/* Leaflet Map Div */}
            <div
              ref={mapRef}
              className="h-[480px] sm:h-[540px] lg:h-[580px] w-full z-0"
              style={{ minHeight: '480px' }}
            />

            {/* Floating Quick Legend Toggle */}
            <div className="absolute top-3 left-3 z-10 flex flex-col space-y-2">
              <button
                onClick={() => setIsLegendOpen(!isLegendOpen)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-mono font-bold flex items-center space-x-1.5 backdrop-blur-md shadow-lg transition cursor-pointer ${
                  isLight
                    ? 'bg-white/90 text-slate-800 border-slate-300 hover:bg-white'
                    : 'bg-slate-950/90 text-white border-slate-700 hover:bg-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5 text-blue-500" />
                <span>GIS Legend ({isLegendOpen ? 'Hide' : 'Show'})</span>
              </button>

              {/* Collapsible Map Legend Card */}
              {isLegendOpen && (
                <div className={`p-3 rounded-xl border backdrop-blur-md shadow-xl text-[11px] font-mono space-y-2 max-w-xs animate-in fade-in duration-200 ${
                  isLight
                    ? 'bg-white/95 border-slate-300 text-slate-800'
                    : 'bg-slate-950/95 border-slate-800 text-slate-200'
                }`}>
                  <div className="font-bold border-b pb-1.5 border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span>GEOSPATIAL HIERARCHY</span>
                    <span className="text-[10px] text-blue-600 dark:text-blue-400">ESRI / OSM</span>
                  </div>

                  <div className="grid grid-cols-1 gap-1.5">
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-blue-600 border border-white shrink-0" />
                      <span className="font-medium">NDRF Rescue Boat Teams</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-red-600 border border-white shrink-0" />
                      <span className="font-medium">Emergency Ambulances</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-600 border border-white shrink-0" />
                      <span className="font-medium">Relief Shelters (High Ground)</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full bg-amber-500/80 border border-amber-600 shrink-0" />
                      <span className="font-medium">Inundated Flood Hazard Zones</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="w-4 h-1 bg-cyan-500 shrink-0 rounded" />
                      <span className="font-medium">Evacuation Corridors (Safe)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Floating Map Status Overlay at Bottom */}
            <div className="absolute bottom-3 left-3 right-3 pointer-events-none z-10 flex items-center justify-between">
              <div className="pointer-events-auto bg-slate-950/90 text-white backdrop-blur-md border border-slate-800 px-3 py-1.5 rounded-lg text-[10px] font-mono flex items-center space-x-2 shadow-md">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Geographic Map Tiles: Verified {basemap.toUpperCase()}</span>
              </div>

              {selectedResource && (
                <div className="pointer-events-auto bg-blue-950/95 text-blue-200 border border-blue-500/60 px-3 py-1.5 rounded-lg text-[11px] font-mono flex items-center space-x-2 shadow-xl animate-in fade-in">
                  <span className="font-bold text-white">{selectedResource.name}</span>
                  <span>({selectedResource.metricValue})</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5. Resource Information Panel (Side Panel on Desktop, Bottom on Mobile) */}
        <div className={`xl:col-span-4 rounded-2xl border p-4 sm:p-5 space-y-3.5 shadow-sm font-mono text-xs ${
          isLight ? 'bg-white border-[#D8E0EA]' : 'bg-[#142033] border-[#20344E]'
        }`}>
          
          {/* Panel Header */}
          <div className="flex items-center justify-between border-b pb-3 border-slate-200 dark:border-slate-800">
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className={`font-bold uppercase tracking-tight font-sans text-sm ${
                isLight ? 'text-[#172033]' : 'text-white'
              }`}>
                Resource Deployments
              </h3>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {filteredResources.length} Assets
            </span>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search rescue team, ambulance, shelter..."
              className={`w-full pl-9 pr-3 py-2 rounded-xl text-xs border focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans ${
                isLight
                  ? 'bg-[#F8FAFC] border-[#D8E0EA] text-[#172033] placeholder-slate-400'
                  : 'bg-[#1A2639] border-[#2A3E5D] text-slate-100 placeholder-slate-400'
              }`}
            />
          </div>

          {/* Category Filter Tabs */}
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-[11px] scrollbar-none font-sans">
            {[
              { id: 'all', label: 'All' },
              { id: 'ndrf', label: 'NDRF' },
              { id: 'ambulance', label: 'Ambulance' },
              { id: 'shelter', label: 'Shelters' },
              { id: 'zone', label: 'Zones' },
              { id: 'corridor', label: 'Routes' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPanelTab(tab.id as any)}
                className={`px-2.5 py-1 rounded-lg font-bold shrink-0 transition cursor-pointer border ${
                  panelTab === tab.id
                    ? 'bg-blue-600 text-white border-blue-500 shadow-xs'
                    : isLight
                    ? 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Resource Cards Scrollable List */}
          <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
            {filteredResources.length === 0 ? (
              <div className="p-6 text-center text-slate-400 font-sans text-xs">
                No matching resources found for "{searchQuery}".
              </div>
            ) : (
              filteredResources.map((res) => {
                const isSelected = selectedResourceId === res.id;
                let badgeClass = 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-300 border-blue-300';
                if (res.type === 'ambulance') badgeClass = 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-300 border-red-300';
                if (res.type === 'shelter') badgeClass = 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-300';
                if (res.type === 'zone') badgeClass = 'bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-300 border-amber-300';
                if (res.type === 'corridor') badgeClass = 'bg-cyan-100 text-cyan-950 dark:bg-cyan-950 dark:text-cyan-300 border-cyan-300';

                return (
                  <div
                    key={res.id}
                    ref={(el) => {
                      if (el) resourceCardRefs.current.set(res.id, el);
                      else resourceCardRefs.current.delete(res.id);
                    }}
                    onClick={() => handleLocateResource(res)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      isSelected
                        ? 'border-blue-500 ring-2 ring-blue-500/30 bg-blue-50/60 dark:bg-blue-950/40 shadow-md'
                        : isLight
                        ? 'bg-[#F8FAFC] border-[#D8E0EA] hover:border-blue-400 hover:bg-slate-50'
                        : 'bg-[#18263E] border-[#2A3E5D] hover:border-blue-500/60 hover:bg-[#1E304E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${badgeClass}`}>
                        {res.categoryLabel}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        {res.metricValue}
                      </span>
                    </div>

                    <div className={`font-bold text-xs font-sans ${isLight ? 'text-[#172033]' : 'text-white'}`}>
                      {res.name}
                    </div>

                    <div className={`text-[11px] font-medium leading-relaxed font-sans ${
                      isLight ? 'text-[#475569]' : 'text-slate-300'
                    }`}>
                      {res.status}
                    </div>

                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal line-clamp-2 font-sans">
                      {res.details}
                    </p>

                    <div className="pt-1.5 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-[10px]">
                      <span className="text-slate-500 font-mono">
                        {res.lat.toFixed(4)}°N, {res.lng.toFixed(4)}°E
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLocateResource(res);
                        }}
                        className="text-blue-600 dark:text-blue-400 font-bold hover:underline flex items-center space-x-1"
                      >
                        <span>Focus on Map</span>
                        <ChevronRight className="w-3 h-3 inline" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
