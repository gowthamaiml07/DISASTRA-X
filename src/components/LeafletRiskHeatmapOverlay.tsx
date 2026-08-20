import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DigitalTwinState, CityZone, FloodPredictionModelOutput, EvacuationRoute } from '../types';
import { Layers, Flame, Eye, Filter, Radio, MapPin, AlertTriangle, ShieldCheck, Waves, Info, Compass, Sliders, Building2, Zap, Droplets, ShieldAlert, Navigation, Route, CheckCircle2, Crosshair, Target, ZoomIn, Car, Gauge, AlertOctagon, Clock, Activity } from 'lucide-react';

interface Props {
  zones: CityZone[];
  selectedZone: CityZone | null;
  onSelectZone: (zone: CityZone) => void;
  cityName?: string;
  prediction?: FloodPredictionModelOutput;
  routes?: EvacuationRoute[];
  showVulnerabilityHeatmap?: boolean;
  onToggleVulnerabilityHeatmap?: (active: boolean) => void;
  showTrafficDensityHeatmap?: boolean;
  onToggleTrafficDensityHeatmap?: (active: boolean) => void;
  autoZoomTrigger?: number;
  onAutoZoomHighRisk?: () => void;
}

interface InfraAsset {
  id: string;
  name: string;
  category: 'medical' | 'power' | 'water' | 'transport' | 'shelter' | 'education' | 'general';
  categoryLabel: string;
  icon: string;
  zoneId: string;
  zoneName: string;
  lat: number;
  lng: number;
  predictedDepth: number;
  currentDepth: number;
  isHighRisk: boolean;
  riskSeverity: 'critical' | 'severe' | 'moderate' | 'low';
  mitigationAdvice: string;
}

export const LeafletRiskHeatmapOverlay: React.FC<Props> = ({
  zones,
  selectedZone,
  onSelectZone,
  cityName = 'City District',
  prediction,
  routes = [],
  showVulnerabilityHeatmap = false,
  onToggleVulnerabilityHeatmap,
  showTrafficDensityHeatmap = false,
  onToggleTrafficDensityHeatmap,
  autoZoomTrigger = 0,
  onAutoZoomHighRisk
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  // User controls
  const [usePredictedDepth, setUsePredictedDepth] = useState<boolean>(true); // true = 24h Predicted, false = Current
  const [tileTheme, setTileTheme] = useState<'dark' | 'satellite'>('dark');
  const [radiusMultiplier, setRadiusMultiplier] = useState<number>(1.0);
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'severe' | 'moderate' | 'low'>('all');
  const [isVulnerabilityActive, setIsVulnerabilityActive] = useState<boolean>(showVulnerabilityHeatmap);
  const [isTrafficDensityActive, setIsTrafficDensityActive] = useState<boolean>(showTrafficDensityHeatmap);
  const [selectedBottleneckId, setSelectedBottleneckId] = useState<string | null>(null);

  useEffect(() => {
    setIsVulnerabilityActive(showVulnerabilityHeatmap);
  }, [showVulnerabilityHeatmap]);

  useEffect(() => {
    setIsTrafficDensityActive(showTrafficDensityHeatmap);
  }, [showTrafficDensityHeatmap]);

  // Infrastructure Markers Controls
  const [showHighRiskInfra, setShowHighRiskInfra] = useState<boolean>(true);
  const [onlyHighRiskInfra, setOnlyHighRiskInfra] = useState<boolean>(true);
  const [infraCategoryFilter, setInfraCategoryFilter] = useState<'all' | 'medical' | 'power' | 'water' | 'transport' | 'shelter'>('all');

  // Evacuation Routes Map Layer Controls
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [routeFilter, setRouteFilter] = useState<'all' | 'safe' | 'caution' | 'submerged_blocked'>('all');

  // Compute map center from zones safely
  const center = useMemo(() => {
    if (!zones || !zones.length) return { lat: 11.6103, lng: 76.0827 };
    const validZones = zones.filter(
      (z) => typeof z.lat === 'number' && !isNaN(z.lat) && isFinite(z.lat) &&
             typeof z.lng === 'number' && !isNaN(z.lng) && isFinite(z.lng)
    );
    if (!validZones.length) return { lat: 11.6103, lng: 76.0827 };
    const totalLat = validZones.reduce((sum, z) => sum + z.lat, 0);
    const totalLng = validZones.reduce((sum, z) => sum + z.lng, 0);
    const cLat = totalLat / validZones.length;
    const cLng = totalLng / validZones.length;
    return {
      lat: (!isNaN(cLat) && isFinite(cLat)) ? cLat : 11.6103,
      lng: (!isNaN(cLng) && isFinite(cLng)) ? cLng : 76.0827
    };
  }, [zones]);

  // Compute Evacuation Traffic Bottlenecks where evacuation traffic exceeds road capacity
  const trafficBottlenecks = useMemo(() => {
    if (!zones || !zones.length) return [];
    const cLat = (!isNaN(center.lat) && isFinite(center.lat)) ? center.lat : 11.6103;
    const cLng = (!isNaN(center.lng) && isFinite(center.lng)) ? center.lng : 76.0827;

    return [
      {
        id: 'bot-1',
        name: 'Chooralmala River Causeway Choke Point',
        locationName: 'Chooralmala Bridge Sector',
        lat: Number((cLat - 0.0082).toFixed(4)),
        lng: Number((cLng - 0.0115).toFixed(4)),
        routeId: routes[0]?.id || 'rt-1',
        routeName: routes[0]?.routeName || 'Route Alpha: SH-29 Highway',
        trafficVolumeVehHr: 4850,
        roadCapacityVehHr: 2600,
        congestionPercent: 186.5,
        status: 'critical_overflow',
        queueLengthKm: 3.8,
        delayMinutes: 52,
        criticalReason: 'Submerged bridge shoulder forces 3-lane exit into single lane bottle. Evacuation volume exceeds limit by 86%.',
        contraflowActive: true
      },
      {
        id: 'bot-2',
        name: 'State Highway SH-29 Meppadi Junction',
        locationName: 'Meppadi Town Sector',
        lat: Number((cLat + 0.0095).toFixed(4)),
        lng: Number((cLng + 0.0078).toFixed(4)),
        routeId: routes[1]?.id || 'rt-2',
        routeName: routes[1]?.routeName || 'Route Bravo: Mundakkai Cut-Off',
        trafficVolumeVehHr: 3920,
        roadCapacityVehHr: 2400,
        congestionPercent: 163.3,
        status: 'critical_overflow',
        queueLengthKm: 2.9,
        delayMinutes: 38,
        criticalReason: 'Mass evacuation surge from low-lying Chooralmala basin converges with shelter-bound NDRF trucks.',
        contraflowActive: false
      },
      {
        id: 'bot-3',
        name: 'Punchirimattom Ridge Pass Entrance',
        locationName: 'Vellarimala High Ridge',
        lat: Number((cLat + 0.0142).toFixed(4)),
        lng: Number((cLng - 0.0085).toFixed(4)),
        routeId: routes[2]?.id || 'rt-3',
        routeName: routes[2]?.routeName || 'Route Charlie: Upper Ridge Arterial',
        trafficVolumeVehHr: 3100,
        roadCapacityVehHr: 2200,
        congestionPercent: 140.9,
        status: 'severe_congestion',
        queueLengthKm: 1.8,
        delayMinutes: 24,
        criticalReason: 'Slope runoff debris near ridge portal slows vehicle speed to 12 km/h.',
        contraflowActive: false
      },
      {
        id: 'bot-4',
        name: 'Meppadi Emergency Flyover Link',
        locationName: 'High-Ground Flyover Link',
        lat: Number((cLat - 0.0032).toFixed(4)),
        lng: Number((cLng + 0.0112).toFixed(4)),
        routeId: routes[0]?.id || 'rt-1',
        routeName: 'Meppadi Ridge Highway',
        trafficVolumeVehHr: 4100,
        roadCapacityVehHr: 2500,
        congestionPercent: 164.0,
        status: 'critical_overflow',
        queueLengthKm: 3.2,
        delayMinutes: 42,
        criticalReason: 'Signal override required. Heavy emergency rescue vehicle traffic sharing narrow ramp.',
        contraflowActive: true
      },
      {
        id: 'bot-5',
        name: 'Chaliyar River Basin Bridge Crossing',
        locationName: 'Riverbank Causeway Sector',
        lat: Number((cLat - 0.0152).toFixed(4)),
        lng: Number((cLng + 0.0022).toFixed(4)),
        routeId: routes[2]?.id || 'rt-3',
        routeName: 'Chaliyar Basin Route',
        trafficVolumeVehHr: 2780,
        roadCapacityVehHr: 2400,
        congestionPercent: 115.8,
        status: 'severe_congestion',
        queueLengthKm: 1.2,
        delayMinutes: 16,
        criticalReason: 'Encroaching river water level on lower service lane forces reduced lane width.',
        contraflowActive: false
      }
    ];
  }, [center, routes, zones]);

  // Build infrastructure asset markers dynamically from zone critical infrastructure lists
  const infraAssets = useMemo<InfraAsset[]>(() => {
    const assets: InfraAsset[] = [];

    zones.forEach((zone) => {
      const predictedDepth = zone.predictedWaterDepth24h;
      const currentDepth = zone.currentWaterDepthMeters;
      const depth = usePredictedDepth ? predictedDepth : currentDepth;

      zone.criticalInfrastructure.forEach((infraName, idx) => {
        const totalItems = zone.criticalInfrastructure.length || 1;
        const angle = (idx / totalItems) * Math.PI * 2 + 0.45;
        const radius = 0.0032 + (idx % 2) * 0.0016; // approx 300 - 500m offset
        const assetLat = zone.lat + Math.sin(angle) * radius;
        const assetLng = zone.lng + Math.cos(angle) * radius;

        const nameLower = infraName.toLowerCase();
        let category: InfraAsset['category'] = 'general';
        let categoryLabel = 'Utility Infrastructure';
        let icon = '🏛️';
        let mitigationAdvice = 'Implement perimeter sandbagging and monitor real-time telemetry.';

        if (nameLower.includes('hospital') || nameLower.includes('health') || nameLower.includes('medical') || nameLower.includes('trauma') || nameLower.includes('clinic')) {
          category = 'medical';
          categoryLabel = 'Healthcare Facility';
          icon = '🏥';
          mitigationAdvice = 'Deploy mobile emergency flood barriers & activate elevated roof-level diesel backup generators.';
        } else if (nameLower.includes('power') || nameLower.includes('substation') || nameLower.includes('grid') || nameLower.includes('electrical')) {
          category = 'power';
          categoryLabel = 'Power Grid Node';
          icon = '⚡';
          mitigationAdvice = 'Isolate vulnerable ground switchgear and reroute power via high-voltage bypass lines.';
        } else if (nameLower.includes('water') || nameLower.includes('pump') || nameLower.includes('sewage') || nameLower.includes('treatment') || nameLower.includes('reservoir')) {
          category = 'water';
          categoryLabel = 'Water Sanitation Hub';
          icon = '💧';
          mitigationAdvice = 'Engage high-capacity auxiliary drainage pumps and seal intake manifolds.';
        } else if (nameLower.includes('station') || nameLower.includes('rail') || nameLower.includes('transit') || nameLower.includes('terminal') || nameLower.includes('airport') || nameLower.includes('bridge') || nameLower.includes('highway')) {
          category = 'transport';
          categoryLabel = 'Transport Infrastructure';
          icon = nameLower.includes('bridge') ? '🌉' : '🚉';
          mitigationAdvice = 'Broadcast automated traffic rerouting and deploy water deflection barriers along access corridors.';
        } else if (nameLower.includes('shelter') || nameLower.includes('relief') || nameLower.includes('refuge') || nameLower.includes('camp')) {
          category = 'shelter';
          categoryLabel = 'Emergency Relief Shelter';
          icon = '🛡️';
          mitigationAdvice = 'Pre-position emergency medical rations, potable water, and elevate emergency sleeping quarters.';
        } else if (nameLower.includes('school') || nameLower.includes('college') || nameLower.includes('university') || nameLower.includes('campus')) {
          category = 'education';
          categoryLabel = 'Educational Campus';
          icon = '🏫';
          mitigationAdvice = 'Suspend academic operations, secure ground floor IT hardware, and prepare building as secondary evacuation staging ground.';
        }

        let riskSeverity: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
        if (depth >= 1.8 || zone.riskLevel === 'critical') {
          riskSeverity = 'critical';
        } else if (depth >= 0.8 || zone.riskLevel === 'severe') {
          riskSeverity = 'severe';
        } else if (depth >= 0.3 || zone.riskLevel === 'moderate') {
          riskSeverity = 'moderate';
        }

        const isHighRisk = riskSeverity === 'critical' || riskSeverity === 'severe';

        assets.push({
          id: `${zone.id}-infra-${idx}`,
          name: infraName,
          category,
          categoryLabel,
          icon,
          zoneId: zone.id,
          zoneName: zone.name,
          lat: assetLat,
          lng: assetLng,
          predictedDepth,
          currentDepth,
          isHighRisk,
          riskSeverity,
          mitigationAdvice
        });
      });
    });

    return assets;
  }, [zones, usePredictedDepth]);

  const highRiskAssetCount = useMemo(() => {
    return infraAssets.filter(a => a.isHighRisk).length;
  }, [infraAssets]);

  // Color & severity utility based on water depth
  const getRiskColorConfig = (depth: number) => {
    if (depth >= 2.0) {
      return {
        severity: 'critical' as const,
        color: '#ef4444',
        strokeColor: '#dc2626',
        fillOpacity: 0.45,
        badgeBg: 'bg-red-950 text-red-300 border-red-700',
        label: 'CRITICAL INUNDATION (>2.0m)'
      };
    } else if (depth >= 1.0) {
      return {
        severity: 'severe' as const,
        color: '#f97316',
        strokeColor: '#ea580c',
        fillOpacity: 0.38,
        badgeBg: 'bg-orange-950 text-orange-300 border-orange-700',
        label: 'SEVERE SURGE (1.0 - 2.0m)'
      };
    } else if (depth >= 0.3) {
      return {
        severity: 'moderate' as const,
        color: '#eab308',
        strokeColor: '#ca8a04',
        fillOpacity: 0.32,
        badgeBg: 'bg-amber-950 text-amber-300 border-amber-700',
        label: 'MODERATE RISK (0.3 - 1.0m)'
      };
    } else {
      return {
        severity: 'low' as const,
        color: '#06b6d4',
        strokeColor: '#0891b2',
        fillOpacity: 0.22,
        badgeBg: 'bg-cyan-950 text-cyan-300 border-cyan-800',
        label: 'LOW BASELINE (<0.3m)'
      };
    }
  };

  // Topography Vulnerability Color Config Utility for Indian City Zones
  const getTopographyVulnerabilityConfig = (elevationMeters: number) => {
    if (elevationMeters <= 12) {
      return {
        level: 'EXTREME LOW-LYING BASIN',
        vulnerabilityScore: Math.min(98, Math.max(85, Math.round(100 - elevationMeters * 1.2))),
        color: '#ff0055', // High contrast Electric Magenta
        strokeColor: '#f43f5e',
        fillOpacity: 0.65,
        badgeBg: 'bg-rose-950 text-rose-300 border-rose-500',
        badgeText: '⚡ LOW-LYING BASIN (<12m)',
        icon: '⚠️',
        desc: 'Low-lying topographical basin trap. High water retention during rainfall and coastal/river surge.'
      };
    } else if (elevationMeters <= 25) {
      return {
        level: 'MODERATE CATCHMENT SLOPE',
        vulnerabilityScore: Math.round(82 - (elevationMeters - 12) * 2.2),
        color: '#ffaa00', // High contrast Electric Amber/Orange
        strokeColor: '#f97316',
        fillOpacity: 0.48,
        badgeBg: 'bg-amber-950 text-amber-300 border-amber-500',
        badgeText: '🔶 MID CATCHMENT (12-25m)',
        icon: '🌊',
        desc: 'Sloped drainage channel. Runoff velocity flows into surrounding lower basins.'
      };
    } else {
      return {
        level: 'SAFE ELEVATED RIDGE',
        vulnerabilityScore: Math.max(12, Math.round(45 - (elevationMeters - 25) * 0.8)),
        color: '#10b981', // High contrast Electric Emerald
        strokeColor: '#059669',
        fillOpacity: 0.28,
        badgeBg: 'bg-emerald-950 text-emerald-300 border-emerald-500',
        badgeText: '🛡️ ELEVATED RIDGE (>25m)',
        icon: '⛰️',
        desc: 'Elevated topography buffer. Safe staging location for emergency evacuation.'
      };
    }
  };

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const safeCenterLat = (!isNaN(center.lat) && isFinite(center.lat)) ? center.lat : 11.6103;
    const safeCenterLng = (!isNaN(center.lng) && isFinite(center.lng)) ? center.lng : 76.0827;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [safeCenterLat, safeCenterLng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);

      // CartoDB Dark Matter tiles by default
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      try {
        mapInstanceRef.current.setView([safeCenterLat, safeCenterLng], mapInstanceRef.current.getZoom() || 13);
      } catch (err) {
        console.warn('Leaflet setView error:', err);
      }
    }
  }, [center]);

  // Update Tile Layer Theme
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    if (tileTheme === 'dark') {
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd'
      }).addTo(map);
    } else {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18
      }).addTo(map);
    }
  }, [tileTheme]);

  // Render Risk Intensity Heatmap Circles & Markers (Zone Circles + Infrastructure Markers)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear existing non-tile layers
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    const filteredZones = zones.filter((z) => {
      if (severityFilter === 'all') return true;
      const depth = usePredictedDepth ? z.predictedWaterDepth24h : z.currentWaterDepthMeters;
      const config = getRiskColorConfig(depth);
      return config.severity === severityFilter;
    });

    // 1. Draw Risk / Topography Vulnerability Circles and Zone Telemetry Pins
    filteredZones.forEach((zone) => {
      if (typeof zone.lat !== 'number' || isNaN(zone.lat) || !isFinite(zone.lat) ||
          typeof zone.lng !== 'number' || isNaN(zone.lng) || !isFinite(zone.lng)) return;

      const isSelected = selectedZone?.id === zone.id;
      const depth = usePredictedDepth ? zone.predictedWaterDepth24h : zone.currentWaterDepthMeters;
      const config = getRiskColorConfig(depth);
      const topoConfig = getTopographyVulnerabilityConfig(zone.elevationMeters);

      // Color and stroke based on vulnerability mode
      const activeColor = isVulnerabilityActive ? topoConfig.color : config.color;
      const activeStroke = isVulnerabilityActive ? topoConfig.strokeColor : config.strokeColor;
      const activeFillOpacity = isVulnerabilityActive ? topoConfig.fillOpacity : config.fillOpacity;

      // Radius scales with predicted water depth or elevation vulnerability
      const baseRadiusMeters = isVulnerabilityActive
        ? Math.max(500, Math.min(1800, Math.round((100 - zone.elevationMeters) * 16 + 450)))
        : Math.max(300, Math.min(1500, Math.round(depth * 380 + 350)));
      const heatRadius = Math.round(baseRadiusMeters * radiusMultiplier);

      // Draw Risk / Topography Intensity Halo Circle
      const riskCircle = L.circle([zone.lat, zone.lng], {
        radius: heatRadius,
        color: activeStroke,
        weight: isSelected ? 4 : (isVulnerabilityActive ? 2.5 : 1.5),
        fillColor: activeColor,
        fillOpacity: isSelected ? Math.min(0.9, activeFillOpacity + 0.2) : activeFillOpacity,
        className: isSelected ? 'leaflet-selected-zone-circle' : ''
      }).addTo(map);

      // Custom DivIcon Marker for Zone Telemetry Label
      const isHighVuln = zone.elevationMeters <= 12;
      const pulseHtml = (isVulnerabilityActive ? isHighVuln : config.severity === 'critical')
        ? `<span class="animate-ping absolute inline-flex h-full w-full rounded-full ${isVulnerabilityActive ? 'bg-rose-400' : 'bg-red-400'} opacity-80"></span>`
        : '';

      const markerHtml = isVulnerabilityActive
        ? `
          <div class="relative flex flex-col items-center group cursor-pointer z-30">
            <div class="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-950 shadow-2xl" style="background-color: ${topoConfig.color};">
              ${pulseHtml}
              <span class="text-[11px] font-extrabold text-slate-950">${topoConfig.icon}</span>
            </div>

            <div class="mt-1 px-2.5 py-1 rounded-lg bg-slate-950/95 border ${isSelected ? 'border-rose-400 ring-2 ring-rose-500/80' : 'border-slate-800'} text-[10px] font-mono shadow-2xl text-center whitespace-nowrap">
              <div class="font-extrabold text-white truncate max-w-[150px]">${zone.name.split(',')[0]}</div>
              <div class="flex items-center justify-center space-x-1.5 mt-0.5">
                <span class="text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded ${topoConfig.badgeBg}">
                  Elev: ${zone.elevationMeters}m
                </span>
                <span class="text-[9px] font-extrabold text-rose-300">
                  ${topoConfig.vulnerabilityScore}% VULN
                </span>
              </div>
            </div>
          </div>
        `
        : `
          <div class="relative flex flex-col items-center group cursor-pointer">
            <div class="relative flex h-6 w-6 items-center justify-center rounded-full" style="background-color: ${config.color}; border: 2px solid #0f172a;">
              ${pulseHtml}
              <span class="text-[10px] font-extrabold text-slate-950">🌊</span>
            </div>

            <div class="mt-1 px-2 py-1 rounded-lg bg-slate-950/95 border ${isSelected ? 'border-cyan-400 ring-2 ring-cyan-500/50' : 'border-slate-800'} text-[10px] font-mono shadow-2xl text-center whitespace-nowrap">
              <div class="font-bold text-white truncate max-w-[140px]">${zone.name.split(',')[0]}</div>
              <div class="flex items-center justify-center space-x-1.5 mt-0.5">
                <span class="text-[9px] font-bold uppercase px-1 rounded ${
                  config.severity === 'critical' ? 'bg-red-950 text-red-300' :
                  config.severity === 'severe' ? 'bg-orange-950 text-orange-300' :
                  config.severity === 'moderate' ? 'bg-amber-950 text-amber-300' :
                  'bg-cyan-950 text-cyan-300'
                }">
                  ${depth.toFixed(2)}m
                </span>
                <span class="text-[9px] text-slate-400 font-sans">
                  ${usePredictedDepth ? '24H Pred' : 'Observed'}
                </span>
              </div>
            </div>
          </div>
        `;

      const customIcon = L.divIcon({
        className: 'custom-risk-zone-icon',
        html: markerHtml,
        iconSize: [150, 52],
        iconAnchor: [75, 16]
      });

      const marker = L.marker([zone.lat, zone.lng], { icon: customIcon }).addTo(map);

      // Bind Rich Popup
      const popupContent = isVulnerabilityActive
        ? `
          <div style="font-family: monospace; color: #f8fafc; padding: 4px; max-width: 280px;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              <span style="font-size: 10px; font-weight: bold; color: ${topoConfig.color}; text-transform: uppercase;">
                ${topoConfig.level}
              </span>
              <span style="font-size: 9px; color: #94a3b8;">${zone.id}</span>
            </div>

            <div style="font-size: 13px; font-weight: bold; color: #ffffff; margin-bottom: 4px;">${zone.name}</div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; border: 1px solid #1e293b; margin-bottom: 8px;">
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">TOPOGRAPHY ELEVATION</span>
                <span style="font-size: 12px; font-weight: bold; color: #38bdf8;">${zone.elevationMeters}m MSL</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">VULNERABILITY INDEX</span>
                <span style="font-size: 12px; font-weight: bold; color: #f43f5e;">${topoConfig.vulnerabilityScore}%</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">24H PREDICTED SURGE</span>
                <span style="font-size: 11px; font-weight: bold; color: #f87171;">${zone.predictedWaterDepth24h}m</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">POPULATION DENSITY</span>
                <span style="font-size: 11px; font-weight: bold; color: #e2e8f0;">${zone.populationDensity.toLocaleString()}</span>
              </div>
            </div>

            <div style="background: #0f172a; padding: 6px; border-radius: 6px; border: 1px solid #334155; margin-bottom: 6px;">
              <div style="font-size: 9px; font-weight: bold; color: #fb7285; text-transform: uppercase; margin-bottom: 2px;">
                🗺️ LOCAL TOPOGRAPHY PROFILE
              </div>
              <div style="font-size: 10px; color: #cbd5e1; line-height: 1.3;">
                ${topoConfig.desc}
              </div>
            </div>
          </div>
        `
        : `
          <div style="font-family: monospace; color: #f8fafc; padding: 4px; max-width: 260px;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              <span style="font-size: 10px; font-weight: bold; color: ${config.color}; text-transform: uppercase;">
                ${config.severity.toUpperCase()} RISK ZONE
              </span>
              <span style="font-size: 9px; color: #94a3b8;">${zone.id}</span>
            </div>

            <div style="font-size: 13px; font-weight: bold; color: #ffffff; margin-bottom: 4px;">${zone.name}</div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; border: 1px solid #1e293b; margin-bottom: 8px;">
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">PREDICTED 24H</span>
                <span style="font-size: 12px; font-weight: bold; color: #f87171;">${zone.predictedWaterDepth24h}m</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">CURRENT DEPTH</span>
                <span style="font-size: 12px; font-weight: bold; color: #fbbf24;">${zone.currentWaterDepthMeters}m</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">ELEVATION</span>
                <span style="font-size: 11px; font-weight: bold; color: #38bdf8;">${zone.elevationMeters}m</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">POPULATION</span>
                <span style="font-size: 11px; font-weight: bold; color: #e2e8f0;">${zone.populationDensity.toLocaleString()}</span>
              </div>
            </div>

            <div style="font-size: 10px; color: #cbd5e1; margin-bottom: 4px;">
              <strong style="color: #38bdf8;">Critical Infrastructure:</strong>
              <ul style="margin-top: 2px; padding-left: 12px; color: #94a3b8;">
                ${zone.criticalInfrastructure.map(i => `<li>${i}</li>`).join('')}
              </ul>
            </div>
          </div>
        `;

      marker.bindPopup(popupContent);

      const handleZoneClick = () => {
        onSelectZone(zone);
      };

      riskCircle.on('click', handleZoneClick);
      marker.on('click', handleZoneClick);
    });

    // 2. Draw Dynamic High Risk Infrastructure Markers on Leaflet Map
    if (showHighRiskInfra) {
      const activeInfra = infraAssets.filter((asset) => {
        if (onlyHighRiskInfra && !asset.isHighRisk) return false;
        if (infraCategoryFilter !== 'all' && asset.category !== infraCategoryFilter) return false;
        return true;
      });

      activeInfra.forEach((asset) => {
        if (typeof asset.lat !== 'number' || isNaN(asset.lat) || !isFinite(asset.lat) ||
            typeof asset.lng !== 'number' || isNaN(asset.lng) || !isFinite(asset.lng)) return;

        const depthVal = usePredictedDepth ? asset.predictedDepth : asset.currentDepth;

        const pulseRing = asset.riskSeverity === 'critical'
          ? `<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-80"></span>`
          : asset.riskSeverity === 'severe'
          ? `<span class="animate-pulse absolute inline-flex h-full w-full rounded-full bg-orange-500 opacity-60"></span>`
          : '';

        const badgeStyle = asset.riskSeverity === 'critical'
          ? 'border-red-500 bg-red-950/95 ring-2 ring-red-500/50'
          : asset.riskSeverity === 'severe'
          ? 'border-orange-500 bg-orange-950/95 ring-2 ring-orange-500/40'
          : asset.riskSeverity === 'moderate'
          ? 'border-amber-500 bg-amber-950/90'
          : 'border-slate-700 bg-slate-950/90';

        const assetMarkerHtml = `
          <div class="relative flex flex-col items-center group cursor-pointer z-30">
            <!-- Icon Circle Pin -->
            <div class="relative flex h-7 w-7 items-center justify-center rounded-full border-2 ${badgeStyle} shadow-2xl">
              ${pulseRing}
              <span class="text-xs font-black">${asset.icon}</span>
            </div>

            <!-- Asset Callout Badge -->
            <div class="mt-1 px-2 py-0.5 rounded-md ${badgeStyle} text-[9px] font-mono shadow-2xl text-center whitespace-nowrap flex items-center space-x-1 border">
              <span class="font-bold text-white max-w-[110px] truncate">${asset.name}</span>
              <span class="font-extrabold px-1 rounded ${
                asset.riskSeverity === 'critical' ? 'bg-red-600 text-white animate-pulse' :
                asset.riskSeverity === 'severe' ? 'bg-orange-600 text-white' :
                asset.riskSeverity === 'moderate' ? 'bg-amber-500 text-slate-950' :
                'bg-slate-800 text-slate-300'
              }">
                ${depthVal.toFixed(1)}m
              </span>
            </div>
          </div>
        `;

        const infraDivIcon = L.divIcon({
          className: 'custom-infra-asset-icon',
          html: assetMarkerHtml,
          iconSize: [120, 45],
          iconAnchor: [60, 12]
        });

        const infraMarker = L.marker([asset.lat, asset.lng], { icon: infraDivIcon }).addTo(map);

        const infraPopupContent = `
          <div style="font-family: monospace; color: #f8fafc; padding: 6px; max-width: 280px;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              <span style="font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${
                asset.riskSeverity === 'critical' ? '#991b1b' : asset.riskSeverity === 'severe' ? '#9a3412' : asset.riskSeverity === 'moderate' ? '#854d0e' : '#1e293b'
              }; color: #ffffff; text-transform: uppercase;">
                ${asset.icon} ${asset.riskSeverity.toUpperCase()} RISK ASSET
              </span>
              <span style="font-size: 9px; color: #94a3b8;">${asset.categoryLabel}</span>
            </div>

            <div style="font-size: 13px; font-weight: bold; color: #ffffff; margin-bottom: 2px;">${asset.name}</div>
            <div style="font-size: 10px; color: #38bdf8; margin-bottom: 6px;">Host District: ${asset.zoneName}</div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px; background: #020617; padding: 6px; border-radius: 6px; border: 1px solid #1e293b; margin-bottom: 8px;">
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">PREDICTED 24H DEPTH</span>
                <span style="font-size: 12px; font-weight: bold; color: #f87171;">${asset.predictedDepth.toFixed(2)}m</span>
              </div>
              <div>
                <span style="font-size: 9px; color: #64748b; display: block;">OBSERVED DEPTH</span>
                <span style="font-size: 12px; font-weight: bold; color: #fbbf24;">${asset.currentDepth.toFixed(2)}m</span>
              </div>
            </div>

            <div style="background: #0f172a; padding: 6px; border-radius: 6px; border: 1px solid #334155;">
              <div style="font-size: 9px; font-weight: bold; color: #38bdf8; text-transform: uppercase; margin-bottom: 2px;">
                🤖 AI RECOMMENDED MITIGATION
              </div>
              <div style="font-size: 10px; color: #cbd5e1; line-height: 1.3;">
                ${asset.mitigationAdvice}
              </div>
            </div>
          </div>
        `;

        infraMarker.bindPopup(infraPopupContent);

        infraMarker.on('click', () => {
          const parentZone = zones.find(z => z.id === asset.zoneId);
          if (parentZone) onSelectZone(parentZone);
        });
      });
    }

    // 3. Render AI Optimized Evacuation Route Paths color-coded by safety status
    if (showRoutes && routes && routes.length > 0) {
      const activeRoutes = routes.filter(r => {
        if (routeFilter === 'all') return true;
        return r.status === routeFilter;
      });

      activeRoutes.forEach((rt) => {
        const isSelectedRoute = selectedRouteId === rt.id;

        // Color coding by route safety status
        let statusColor = '#10b981'; // safe -> Emerald green
        let strokeColor = '#059669';
        let dashStyle: string | undefined = undefined;
        let badgeText = 'SAFE CORRIDOR';
        let badgeBg = '#022c22';
        let badgeBorder = '#10b981';

        if (rt.status === 'caution') {
          statusColor = '#f59e0b'; // caution -> Amber yellow
          strokeColor = '#d97706';
          dashStyle = '10, 6';
          badgeText = 'CAUTION REQUIRED';
          badgeBg = '#451a03';
          badgeBorder = '#f59e0b';
        } else if (rt.status === 'submerged_blocked') {
          statusColor = '#ef4444'; // submerged_blocked -> Crimson Red
          strokeColor = '#dc2626';
          dashStyle = '6, 6';
          badgeText = 'SUBMERGED / BLOCKED';
          badgeBg = '#450a0a';
          badgeBorder = '#ef4444';
        }

        const latLngs: L.LatLngTuple[] = (rt.waypoints || [])
          .filter(wp => typeof wp?.lat === 'number' && !isNaN(wp.lat) && isFinite(wp.lat) &&
                        typeof wp?.lng === 'number' && !isNaN(wp.lng) && isFinite(wp.lng))
          .map(wp => [wp.lat, wp.lng] as L.LatLngTuple);

        if (latLngs.length > 1) {
          // Dark ambient halo outline for high contrast
          L.polyline(latLngs, {
            color: '#020617',
            weight: isSelectedRoute ? 10 : 7,
            opacity: 0.85
          }).addTo(map);

          // Main Route Polyline
          const routePolyline = L.polyline(latLngs, {
            color: statusColor,
            weight: isSelectedRoute ? 6 : 4,
            opacity: isSelectedRoute ? 1.0 : 0.85,
            dashArray: dashStyle
          }).addTo(map);

          // Start / Origin Marker
          const startWp = latLngs[0];
          const startDivIcon = L.divIcon({
            className: 'custom-route-start-icon',
            html: `
              <div style="background: #020617; color: ${statusColor}; border: 2px solid ${statusColor}; border-radius: 6px; padding: 2px 6px; font-family: monospace; font-size: 9px; font-weight: bold; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 4px;">
                <span>🚩</span>
                <span>START: ${rt.routeName.split(':')[0]}</span>
              </div>
            `,
            iconSize: [120, 24],
            iconAnchor: [10, 12]
          });
          const startMarker = L.marker(startWp, { icon: startDivIcon }).addTo(map);

          // End / Destination Shelter Marker
          const endWp = latLngs[latLngs.length - 1];
          const endDivIcon = L.divIcon({
            className: 'custom-route-end-icon',
            html: `
              <div style="background: ${badgeBg}; color: ${statusColor}; border: 2px solid ${badgeBorder}; border-radius: 6px; padding: 3px 6px; font-family: monospace; font-size: 9px; font-weight: bold; white-space: nowrap; box-shadow: 0 4px 10px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 4px;">
                <span>🏥</span>
                <span>SHELTER: ${rt.destinationShelter.split(',')[0]}</span>
              </div>
            `,
            iconSize: [140, 26],
            iconAnchor: [70, 13]
          });
          const endMarker = L.marker(endWp, { icon: endDivIcon }).addTo(map);

          // Waypoints Dots along the route
          (rt.waypoints || []).forEach((wp, wpIdx) => {
            if (typeof wp?.lat !== 'number' || isNaN(wp.lat) || !isFinite(wp.lat) ||
                typeof wp?.lng !== 'number' || isNaN(wp.lng) || !isFinite(wp.lng)) return;

            const isClear = wp.status === 'clear';
            const wpDot = L.circleMarker([wp.lat, wp.lng], {
              radius: isClear ? 4 : 6,
              color: '#0f172a',
              weight: 2,
              fillColor: isClear ? '#10b981' : '#ef4444',
              fillOpacity: 0.95
            }).addTo(map);

            wpDot.bindTooltip(`WP #${wpIdx + 1}: ${wp.status.toUpperCase()}`, {
              direction: 'top',
              className: 'custom-wp-tooltip'
            });
          });

          // Interactive Popup
          const gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${startWp[0]},${startWp[1]}&destination=${endWp[0]},${endWp[1]}&travelmode=driving`;

          const popupHtml = `
            <div style="font-family: monospace; color: #f8fafc; padding: 4px; max-width: 280px;">
              <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
                <span style="font-size: 9px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${badgeBg}; color: ${statusColor}; border: 1px solid ${badgeBorder}; text-transform: uppercase;">
                  ${badgeText}
                </span>
                <span style="font-size: 9px; color: #94a3b8;">${rt.id}</span>
              </div>

              <div style="font-size: 12px; font-weight: bold; color: #ffffff; margin-bottom: 4px;">${rt.routeName}</div>

              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; border: 1px solid #1e293b; margin-bottom: 6px; font-size: 10px;">
                <div>
                  <span style="font-size: 8px; color: #64748b; display: block;">DISTANCE</span>
                  <span style="font-weight: bold; color: #e2e8f0;">${rt.distanceKm} km</span>
                </div>
                <div>
                  <span style="font-size: 8px; color: #64748b; display: block;">EST. TIME</span>
                  <span style="font-weight: bold; color: #38bdf8;">${rt.estimatedTimeMins === 999 ? 'BLOCKED' : `${rt.estimatedTimeMins} mins`}</span>
                </div>
              </div>

              <div style="font-size: 9px; color: #cbd5e1; background: #0f172a; padding: 6px; border-radius: 6px; border: 1px solid #334155; margin-bottom: 6px;">
                <strong style="color: #38bdf8; font-size: 8px; display: block; text-transform: uppercase;">🤖 AI XAI RATIONALE:</strong>
                <span style="color: #94a3b8; font-style: italic;">"${rt.xaiReasoning}"</span>
              </div>

              <a href="${gmapUrl}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; background: #0284c7; color: #ffffff; font-weight: bold; font-size: 10px; padding: 6px; border-radius: 6px; text-decoration: none;">
                📍 Open Turn-by-Turn in Google Maps
              </a>
            </div>
          `;

          routePolyline.bindPopup(popupHtml);

          const handleRouteClick = () => {
            setSelectedRouteId(rt.id);
          };

          routePolyline.on('click', handleRouteClick);
          startMarker.on('click', handleRouteClick);
          endMarker.on('click', handleRouteClick);
        }
      });
    }

    // 4. Render Real-Time Evacuation Traffic Bottleneck Density Heatmap Layer
    if (isTrafficDensityActive && trafficBottlenecks.length > 0) {
      trafficBottlenecks.forEach((b) => {
        if (typeof b?.lat !== 'number' || isNaN(b.lat) || !isFinite(b.lat) ||
            typeof b?.lng !== 'number' || isNaN(b.lng) || !isFinite(b.lng)) return;

        const isSelected = selectedBottleneckId === b.id;

        // Color coding by congestion overflow percentage
        let haloColor = '#ef4444'; // Crimson
        let innerColor = '#ea580c'; // Orange
        let badgeBg = '#450a0a';
        let badgeBorder = '#ef4444';
        let badgeText = `${b.congestionPercent.toFixed(0)}% OVER CAPACITY`;

        if (b.congestionPercent >= 160) {
          haloColor = '#dc2626';
          innerColor = '#b91c1c';
          badgeBg = '#450a0a';
          badgeBorder = '#f87171';
        } else if (b.congestionPercent >= 130) {
          haloColor = '#f97316';
          innerColor = '#c2410c';
          badgeBg = '#431407';
          badgeBorder = '#fb923c';
        } else {
          haloColor = '#eab308';
          innerColor = '#a16207';
          badgeBg = '#422006';
          badgeBorder = '#fde047';
        }

        // Outer Density Heatmap Halo Blob (Simulating density heatmap gradient)
        const densityRadius = 380 + (b.congestionPercent * 1.8);
        L.circle([b.lat, b.lng], {
          radius: densityRadius,
          fillColor: haloColor,
          fillOpacity: isSelected ? 0.55 : 0.38,
          color: innerColor,
          weight: 2,
          opacity: 0.6
        }).addTo(map);

        // Core Dense Choke Point Circle
        const coreCircle = L.circle([b.lat, b.lng], {
          radius: 120,
          fillColor: innerColor,
          fillOpacity: 0.85,
          color: '#ffffff',
          weight: 2.5
        }).addTo(map);

        // Animated DivIcon Badge Marker
        const divIcon = L.divIcon({
          className: 'custom-traffic-bottleneck-icon',
          html: `
            <div style="background: ${badgeBg}; color: #ffffff; border: 2px solid ${badgeBorder}; border-radius: 8px; padding: 4px 8px; font-family: monospace; font-size: 10px; font-weight: bold; white-space: nowrap; box-shadow: 0 4px 15px rgba(220,38,38,0.7); display: flex; align-items: center; gap: 5px;">
              <span style="font-size: 12px;">🚦</span>
              <span style="background: #ef4444; color: #ffffff; padding: 1px 5px; border-radius: 4px; font-weight: 900;">${badgeText}</span>
              <span style="color: #fdba74;">+${b.delayMinutes}m delay</span>
            </div>
          `,
          iconSize: [210, 30],
          iconAnchor: [105, 15]
        });

        const marker = L.marker([b.lat, b.lng], { icon: divIcon }).addTo(map);

        // Interactive Popup with Volume vs Capacity Meter
        const popupHtml = `
          <div style="font-family: monospace; color: #f8fafc; padding: 4px; max-width: 290px;">
            <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              <span style="font-size: 9px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${badgeBg}; color: #fca5a5; border: 1px solid ${badgeBorder}; text-transform: uppercase;">
                🚦 TRAFFIC BOTTLENECK
              </span>
              <span style="font-size: 9px; color: #94a3b8;">${b.id}</span>
            </div>

            <div style="font-size: 13px; font-weight: bold; color: #ffffff; margin-bottom: 2px;">${b.name}</div>
            <div style="font-size: 10px; color: #38bdf8; margin-bottom: 6px;">📍 ${b.locationName} (${b.routeName})</div>

            <!-- Volume vs Capacity Progress Bar -->
            <div style="background: #020617; padding: 8px; border-radius: 8px; border: 1px solid #1e293b; margin-bottom: 6px;">
              <div style="display: flex; justify-content: space-between; font-size: 9px; margin-bottom: 4px;">
                <span style="color: #94a3b8;">TRAFFIC VOLUME VS CAPACITY:</span>
                <span style="color: #ef4444; font-weight: bold;">${b.congestionPercent.toFixed(1)}% OVERFLOW</span>
              </div>
              <div style="width: 100%; height: 8px; background: #1e293b; border-radius: 4px; overflow: hidden; display: flex;">
                <div style="width: 100%; height: 100%; background: #10b981;"></div>
                <div style="width: ${Math.min(100, b.congestionPercent - 100)}%; height: 100%; background: #ef4444;"></div>
              </div>
              <div style="display: flex; justify-content: space-between; font-size: 9px; color: #cbd5e1; margin-top: 4px;">
                <span>Volume: <strong>${b.trafficVolumeVehHr.toLocaleString()} veh/h</strong></span>
                <span>Limit: <strong>${b.roadCapacityVehHr.toLocaleString()} veh/h</strong></span>
              </div>
            </div>

            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #0f172a; padding: 6px; border-radius: 6px; border: 1px solid #334155; margin-bottom: 6px; font-size: 10px;">
              <div>
                <span style="font-size: 8px; color: #64748b; display: block;">QUEUE BACKLOG</span>
                <span style="font-weight: bold; color: #f87171;">${b.queueLengthKm} km line</span>
              </div>
              <div>
                <span style="font-size: 8px; color: #64748b; display: block;">EST. DELAY IMPACT</span>
                <span style="font-weight: bold; color: #fb923c;">+${b.delayMinutes} mins</span>
              </div>
            </div>

            <div style="font-size: 9px; color: #cbd5e1; background: #18181b; padding: 6px; border-radius: 6px; border: 1px solid #3f3f46; margin-bottom: 6px;">
              <strong style="color: #facc15; font-size: 8px; display: block; text-transform: uppercase;">⚠️ BOTTLENECK CAUSE:</strong>
              <span>${b.criticalReason}</span>
            </div>

            <div style="font-size: 9px; color: #10b981; background: #022c22; padding: 5px; border-radius: 6px; border: 1px solid #059669; text-align: center; font-weight: bold;">
              ${b.contraflowActive ? '✅ Contraflow Reverse Lanes Active (+40% Capacity)' : '⚡ AI Traffic Agent Recommends Signal Override'}
            </div>
          </div>
        `;

        coreCircle.bindPopup(popupHtml);
        marker.bindPopup(popupHtml);

        const handleBottleneckClick = () => {
          setSelectedBottleneckId(b.id);
        };
        coreCircle.on('click', handleBottleneckClick);
        marker.on('click', handleBottleneckClick);
      });
    }

    // Fly to selected zone if changed or auto-zoom triggered
    if (selectedZone && typeof selectedZone.lat === 'number' && !isNaN(selectedZone.lat) && isFinite(selectedZone.lat) &&
        typeof selectedZone.lng === 'number' && !isNaN(selectedZone.lng) && isFinite(selectedZone.lng) && map) {
      try {
        map.flyTo([selectedZone.lat, selectedZone.lng], 15, { duration: 1.4, easeLinearity: 0.25 });
      } catch (err) {
        console.warn('Leaflet flyTo error:', err);
      }
    }

  }, [zones, selectedZone, autoZoomTrigger, usePredictedDepth, tileTheme, radiusMultiplier, severityFilter, showHighRiskInfra, onlyHighRiskInfra, infraCategoryFilter, infraAssets, showRoutes, selectedRouteId, routeFilter, routes, isVulnerabilityActive, isTrafficDensityActive, selectedBottleneckId, trafficBottlenecks]);

  // Zone severity counts
  const counts = useMemo(() => {
    let crit = 0, sev = 0, mod = 0, low = 0;
    zones.forEach((z) => {
      const depth = usePredictedDepth ? z.predictedWaterDepth24h : z.currentWaterDepthMeters;
      if (depth >= 2.0) crit++;
      else if (depth >= 1.0) sev++;
      else if (depth >= 0.3) mod++;
      else low++;
    });
    return { crit, sev, mod, low };
  }, [zones, usePredictedDepth]);

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl space-y-4 font-mono relative overflow-hidden">
      {/* Compact Interactive Map Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 text-xs">
        <div className="flex items-center space-x-2">
          <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></span>
          <span className="font-bold text-white uppercase text-xs">GIS Spatial Inundation & Infrastructure Map</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {/* Depth Metric Switcher */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setUsePredictedDepth(true)}
              className={`px-2 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                usePredictedDepth ? 'bg-red-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              24H Depth
            </button>
            <button
              onClick={() => setUsePredictedDepth(false)}
              className={`px-2 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                !usePredictedDepth ? 'bg-amber-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Live Depth
            </button>
          </div>

          {/* Tile Layer Toggle */}
          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setTileTheme('dark')}
              className={`px-2 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                tileTheme === 'dark' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Dark
            </button>
            <button
              onClick={() => setTileTheme('satellite')}
              className={`px-2 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                tileTheme === 'satellite' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Satellite
            </button>
          </div>
        </div>
      </div>

      {/* Infrastructure Asset Category & Scope Filter Bar (When Markers Enabled) */}
      {showHighRiskInfra && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 p-2.5 rounded-xl border border-slate-800 text-xs">
          <div className="flex items-center space-x-2 text-[11px]">
            <span className="text-amber-400 font-bold flex items-center space-x-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Asset Filter:</span>
            </span>

            <button
              onClick={() => setOnlyHighRiskInfra(!onlyHighRiskInfra)}
              className={`px-2.5 py-1 rounded-lg font-bold border transition text-[10px] cursor-pointer ${
                onlyHighRiskInfra
                  ? 'bg-red-950 text-red-300 border-red-700'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {onlyHighRiskInfra ? '⚠️ High Risk Assets Only' : 'All Infrastructure Assets'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 text-[10px]">
            {[
              { id: 'all', label: 'All Types' },
              { id: 'medical', label: '🏥 Medical' },
              { id: 'power', label: '⚡ Power' },
              { id: 'water', label: '💧 Water' },
              { id: 'transport', label: '🚉 Transport' },
              { id: 'shelter', label: '🛡️ Shelters' }
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setInfraCategoryFilter(cat.id as any)}
                className={`px-2.5 py-1 rounded-md font-bold border transition cursor-pointer ${
                  infraCategoryFilter === cat.id
                    ? 'bg-cyan-950 text-cyan-300 border-cyan-700 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Evacuation Corridors Safety Status Filter Bar (When Routes Enabled) */}
      {showRoutes && routes && routes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 text-xs">
          <div className="flex items-center space-x-2 text-[11px]">
            <span className="text-emerald-400 font-bold flex items-center space-x-1">
              <Navigation className="w-3.5 h-3.5" />
              <span>Corridor Safety Status:</span>
            </span>

            <div className="flex flex-wrap items-center gap-1 text-[10px]">
              <button
                onClick={() => setRouteFilter('all')}
                className={`px-2.5 py-1 rounded-md font-bold border transition cursor-pointer ${
                  routeFilter === 'all'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-600 shadow-sm'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                All Corridors ({routes.length})
              </button>
              <button
                onClick={() => setRouteFilter('safe')}
                className={`px-2.5 py-1 rounded-md font-bold border transition cursor-pointer flex items-center space-x-1 ${
                  routeFilter === 'safe'
                    ? 'bg-emerald-950 text-emerald-300 border-emerald-500 ring-1 ring-emerald-500/50 shadow-sm'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-emerald-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Safe Dry ({routes.filter(r => r.status === 'safe').length})</span>
              </button>
              <button
                onClick={() => setRouteFilter('caution')}
                className={`px-2.5 py-1 rounded-md font-bold border transition cursor-pointer flex items-center space-x-1 ${
                  routeFilter === 'caution'
                    ? 'bg-amber-950 text-amber-300 border-amber-500 ring-1 ring-amber-500/50 shadow-sm'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>Caution ({routes.filter(r => r.status === 'caution').length})</span>
              </button>
              <button
                onClick={() => setRouteFilter('submerged_blocked')}
                className={`px-2.5 py-1 rounded-md font-bold border transition cursor-pointer flex items-center space-x-1 ${
                  routeFilter === 'submerged_blocked'
                    ? 'bg-red-950 text-red-300 border-red-500 ring-1 ring-red-500/50 shadow-sm'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-red-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-red-400"></span>
                <span>Submerged ({routes.filter(r => r.status === 'submerged_blocked').length})</span>
              </button>
            </div>
          </div>

          {/* Quick Route Selector Pills */}
          <div className="flex items-center space-x-1.5 overflow-x-auto max-w-full text-[10px]">
            <span className="text-slate-400 font-bold text-[10px] hidden sm:inline">Highlight Route:</span>
            {routes.map((r) => {
              const isSel = selectedRouteId === r.id;
              const colorClass = r.status === 'safe'
                ? 'border-emerald-700/80 text-emerald-300'
                : r.status === 'caution'
                ? 'border-amber-700/80 text-amber-300'
                : 'border-red-700/80 text-red-300';
              return (
                <button
                  key={r.id}
                  onClick={() => setSelectedRouteId(r.id)}
                  className={`px-2 py-0.5 rounded font-mono border whitespace-nowrap transition cursor-pointer ${
                    isSel ? 'bg-slate-800 text-white font-bold ring-1 ring-cyan-400' : `bg-slate-950 ${colorClass} hover:bg-slate-900`
                  }`}
                >
                  {r.routeName.split(':')[0]}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Leaflet Map Viewport */}
      <div className="relative w-full aspect-[16/9] min-h-[380px] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Heat Radius Intensity Slider Floating Widget */}
        <div className="absolute bottom-4 right-4 z-20 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl p-3 shadow-2xl font-mono text-xs max-w-xs space-y-1">
          <div className="flex justify-between items-center text-[10px] text-slate-300 font-bold">
            <span className="flex items-center space-x-1">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Heat Dispersion Radius</span>
            </span>
            <span className="text-cyan-400">{radiusMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={radiusMultiplier}
            onChange={(e) => setRadiusMultiplier(Number(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
          />
        </div>

        {/* Selected Zone Floating Callout Card */}
        {selectedZone && (
          <div className="absolute top-4 left-4 z-20 bg-slate-950/95 border border-cyan-500/80 rounded-xl p-3.5 shadow-2xl backdrop-blur-md max-w-xs font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-[10px] text-cyan-400 uppercase font-bold flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>SELECTED ZONE INSPECTOR</span>
              </span>
              <span className="text-[10px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-300 font-bold">{selectedZone.id}</span>
            </div>

            <div className="font-bold text-white text-sm leading-tight">{selectedZone.name}</div>

            <div className="grid grid-cols-2 gap-2 bg-slate-900 p-2 rounded-lg border border-slate-800 text-[11px]">
              <div>
                <span className="text-[9px] text-slate-400 block">24H PREDICTED</span>
                <span className="text-red-400 font-bold">{selectedZone.predictedWaterDepth24h}m</span>
              </div>
              <div>
                <span className="text-[9px] text-slate-400 block">CURRENT DEPTH</span>
                <span className="text-amber-400 font-bold">{selectedZone.currentWaterDepthMeters}m</span>
              </div>
            </div>

            <div className="text-[10px] text-slate-300 flex justify-between pt-1 border-t border-slate-800">
              <span>Elevation: <strong className="text-cyan-400">{selectedZone.elevationMeters}m</strong></span>
              <span>Pop: <strong className="text-slate-200">{selectedZone.populationDensity.toLocaleString()}</strong></span>
            </div>
          </div>
        )}
      </div>

      {/* Real-Time Evacuation Traffic Density Heatmap Active Banner & Legend */}
      {isTrafficDensityActive && (
        <div className="bg-gradient-to-r from-orange-950/90 via-slate-900 to-red-950/90 border-2 border-orange-500/80 p-3.5 rounded-xl shadow-2xl space-y-2 animate-in fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-orange-900/60 pb-2">
            <div className="flex items-center space-x-2">
              <Car className="w-4 h-4 text-orange-400 animate-bounce" />
              <span className="font-extrabold text-white text-xs sm:text-sm">
                REAL-TIME EVACUATION TRAFFIC DENSITY &amp; BOTTLENECK HEATMAP
              </span>
              <span className="text-[10px] bg-orange-600 text-white font-black px-2 py-0.5 rounded-full uppercase animate-pulse">
                TRAFFIC OVERLAY ACTIVE
              </span>
            </div>
            <span className="text-[10px] text-orange-300 font-mono">
              Displaying Choke Points Where Vehicles/Hr Exceed Design Road Capacity
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            {trafficBottlenecks.map((b) => (
              <div
                key={b.id}
                onClick={() => setSelectedBottleneckId(b.id)}
                className={`p-2 rounded-lg border cursor-pointer transition ${
                  selectedBottleneckId === b.id
                    ? 'bg-orange-950/90 border-orange-400 text-white shadow-md'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-1 text-[11px]">
                  <span className="truncate max-w-[150px] text-white flex items-center space-x-1">
                    <span>🚦</span>
                    <span>{b.name}</span>
                  </span>
                  <span className="text-red-400 font-mono font-black">{b.congestionPercent.toFixed(0)}% Limit</span>
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>Flow: <strong className="text-amber-300">{b.trafficVolumeVehHr.toLocaleString()} v/h</strong></span>
                  <span>Delay: <strong className="text-rose-400">+{b.delayMinutes}m</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* High-Contrast Topography Vulnerability Heatmap Active Banner & Legend */}
      {isVulnerabilityActive && (
        <div className="bg-gradient-to-r from-rose-950/90 via-slate-900 to-amber-950/90 border-2 border-rose-600/80 p-3.5 rounded-xl shadow-2xl space-y-2 animate-in fade-in">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-rose-900/60 pb-2">
            <div className="flex items-center space-x-2">
              <Flame className="w-4 h-4 text-rose-400 animate-bounce" />
              <span className="font-extrabold text-white text-xs sm:text-sm">
                HIGH-CONTRAST TOPOGRAPHY VULNERABILITY HEATMAP (INDIAN CITIES)
              </span>
              <span className="text-[10px] bg-rose-600 text-white font-black px-2 py-0.5 rounded-full uppercase animate-pulse">
                TOPOGRAPHY ACTIVE
              </span>
            </div>
            <span className="text-[10px] text-rose-300 font-mono">
              Highlighting Low-Lying Basins &amp; Elevation Runoff Traps
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] pt-1">
            <div className="flex items-center space-x-2 bg-rose-950/80 p-2 rounded-lg border border-rose-500/80">
              <span className="w-3.5 h-3.5 rounded-full bg-[#ff0055] ring-2 ring-rose-400 shrink-0"></span>
              <div>
                <span className="font-extrabold text-rose-200 block">Low-Lying Basin Trap (&lt;12m)</span>
                <span className="text-[10px] text-rose-300">Chooralmala Valley, Adyar Basin, Mithi Basin</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-amber-950/80 p-2 rounded-lg border border-amber-500/80">
              <span className="w-3.5 h-3.5 rounded-full bg-[#ffaa00] ring-2 ring-amber-400 shrink-0"></span>
              <div>
                <span className="font-extrabold text-amber-200 block">Mid Catchment (12m - 25m)</span>
                <span className="text-[10px] text-amber-300">Sloped runoff velocity toward lower basins</span>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-emerald-950/80 p-2 rounded-lg border border-emerald-500/80">
              <span className="w-3.5 h-3.5 rounded-full bg-[#10b981] ring-2 ring-emerald-400 shrink-0"></span>
              <div>
                <span className="font-extrabold text-emerald-200 block">Elevated Upland Ridge (&gt;25m)</span>
                <span className="text-[10px] text-emerald-300">Natural topography buffer &amp; safe staging</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive Severity Legend & Zone Isolation Bar */}
      <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-2.5 font-mono text-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-slate-400 text-[11px] font-bold">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <span>RISK SEVERITY COLOR-CODE SCALE ({usePredictedDepth ? '24H Forecast' : 'Current Depth'}):</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
            <button
              onClick={() => setSeverityFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold border transition cursor-pointer ${
                severityFilter === 'all'
                  ? 'bg-slate-800 text-white border-slate-600'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              All ({zones.length})
            </button>

            <button
              onClick={() => setSeverityFilter('critical')}
              className={`px-2.5 py-1 rounded-lg font-bold border flex items-center space-x-1.5 transition cursor-pointer ${
                severityFilter === 'critical'
                  ? 'bg-red-950 text-red-300 border-red-500 ring-1 ring-red-500/50'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-red-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
              <span>Critical &gt;2.0m ({counts.crit})</span>
            </button>

            <button
              onClick={() => setSeverityFilter('severe')}
              className={`px-2.5 py-1 rounded-lg font-bold border flex items-center space-x-1.5 transition cursor-pointer ${
                severityFilter === 'severe'
                  ? 'bg-orange-950 text-orange-300 border-orange-500 ring-1 ring-orange-500/50'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-orange-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span>Severe 1.0-2.0m ({counts.sev})</span>
            </button>

            <button
              onClick={() => setSeverityFilter('moderate')}
              className={`px-2.5 py-1 rounded-lg font-bold border flex items-center space-x-1.5 transition cursor-pointer ${
                severityFilter === 'moderate'
                  ? 'bg-amber-950 text-amber-300 border-amber-500 ring-1 ring-amber-500/50'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>Moderate 0.3-1.0m ({counts.mod})</span>
            </button>

            <button
              onClick={() => setSeverityFilter('low')}
              className={`px-2.5 py-1 rounded-lg font-bold border flex items-center space-x-1.5 transition cursor-pointer ${
                severityFilter === 'low'
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500 ring-1 ring-cyan-500/50'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-cyan-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
              <span>Low &lt;0.3m ({counts.low})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
