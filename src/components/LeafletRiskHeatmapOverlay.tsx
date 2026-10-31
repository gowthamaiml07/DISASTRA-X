import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { CityZone, FloodPredictionModelOutput, EvacuationRoute } from '../types';
import {
  Layers,
  Flame,
  Eye,
  Filter,
  MapPin,
  AlertTriangle,
  Waves,
  Compass,
  Sliders,
  ShieldAlert,
  Navigation,
  Crosshair,
  Target,
  Car,
  Clock,
  Activity,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  Mountain,
  Satellite,
  Map as MapIcon,
  Sparkles,
  ExternalLink,
  ChevronDown,
  Volume2,
  X,
  Minus
} from 'lucide-react';
import {
  generateOrganicInundationPolygons,
  generateRiverNetwork,
  generateHydrologicalGauges,
  generateSarRadarExtent,
  generateSubmergedRoadPoints,
  RiverSegment,
  HydroGaugeStation,
  InundationPolygonData,
  SubmergedRoadSegment
} from '../utils/gisMapUtils';
import { useLiveLocation } from '../context/LiveLocationContext';
import { RiskIndicatorBadge } from './RiskIndicatorBadge';

interface Props {
  zones: CityZone[];
  selectedZone: CityZone | null;
  onSelectZone?: (zone: CityZone | null) => void;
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

type BasemapId = 'satellite' | 'topo' | 'dark' | 'light' | 'streets';
type TimeHorizon = '0h' | '3h' | '6h' | '12h' | '24h';

interface ProbeMeasurement {
  lat: number;
  lng: number;
  elevationM: number;
  estimatedDepthM: number;
  riskSeverity: 'critical' | 'severe' | 'moderate' | 'low';
  nearestZoneName: string;
  distanceToRiverM: number;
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
  const tileLayersRef = useRef<L.Layer[]>([]);
  const probeMarkerRef = useRef<L.Marker | null>(null);

  // Basemap and Layout State
  const [basemap, setBasemap] = useState<BasemapId>('satellite');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [radiusMultiplier, setRadiusMultiplier] = useState<number>(1.0);
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'severe' | 'moderate' | 'low'>('all');

  // Interactive Layer Toggles
  const [showInundationPolygons, setShowInundationPolygons] = useState<boolean>(true);
  const [showRiverNetwork, setShowRiverNetwork] = useState<boolean>(true);
  const [showHydroGauges, setShowHydroGauges] = useState<boolean>(true);
  const [showSarRadar, setShowSarRadar] = useState<boolean>(false);
  const [showSubmergedRoads, setShowSubmergedRoads] = useState<boolean>(true);
  const [showHighRiskInfra, setShowHighRiskInfra] = useState<boolean>(true);
  const [onlyHighRiskInfra, setOnlyHighRiskInfra] = useState<boolean>(true);
  const [infraCategoryFilter, setInfraCategoryFilter] = useState<'all' | 'medical' | 'power' | 'water' | 'transport' | 'shelter'>('all');
  const [showRoutes, setShowRoutes] = useState<boolean>(true);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [routeFilter, setRouteFilter] = useState<'all' | 'safe' | 'caution' | 'submerged_blocked'>('all');
  const [isVulnerabilityActive, setIsVulnerabilityActive] = useState<boolean>(showVulnerabilityHeatmap);
  const [isTrafficDensityActive, setIsTrafficDensityActive] = useState<boolean>(showTrafficDensityHeatmap);
  const [selectedBottleneckId, setSelectedBottleneckId] = useState<string | null>(null);

  // Live Location & Radar beacon state
  const liveLocation = useLiveLocation();
  const [showLiveUserRadar, setShowLiveUserRadar] = useState<boolean>(true);

  // Auto-center map on live user coordinates when signal fires
  useEffect(() => {
    if (liveLocation.centerMapSignal > 0 && liveLocation.coords && mapInstanceRef.current) {
      mapInstanceRef.current.setView([liveLocation.coords.lat, liveLocation.coords.lng], 16, { animate: true });
    }
  }, [liveLocation.centerMapSignal, liveLocation.coords]);

  // Zone Inspector window visibility & minimize state
  const [isInspectorDismissed, setIsInspectorDismissed] = useState<boolean>(false);
  const [isInspectorMinimized, setIsInspectorMinimized] = useState<boolean>(false);

  // When a zone is clicked or selected, automatically un-dismiss the inspector
  useEffect(() => {
    if (selectedZone) {
      setIsInspectorDismissed(false);
    }
  }, [selectedZone?.id]);

  // Temporal Simulation Scrub State
  const [timeHorizon, setTimeHorizon] = useState<TimeHorizon>('24h');
  const [isPlayingSimulation, setIsPlayingSimulation] = useState<boolean>(false);

  // Coordinate Inspector Crosshair State
  const [isInspectModeActive, setIsInspectModeActive] = useState<boolean>(false);
  const [inspectedProbe, setInspectedProbe] = useState<ProbeMeasurement | null>(null);
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [currentZoomLevel, setCurrentZoomLevel] = useState<number>(13);

  // Voice readout state for critical telemetry
  const [isSpeakingSummary, setIsSpeakingSummary] = useState<boolean>(false);

  // Sync external props with local state
  useEffect(() => {
    setIsVulnerabilityActive(showVulnerabilityHeatmap);
  }, [showVulnerabilityHeatmap]);

  useEffect(() => {
    setIsTrafficDensityActive(showTrafficDensityHeatmap);
  }, [showTrafficDensityHeatmap]);

  // Compute District Map Center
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

  // Depth multiplier based on temporal simulation horizon
  const timeDepthMultiplier = useMemo(() => {
    switch (timeHorizon) {
      case '0h': return 0.28; // Current Baseline
      case '3h': return 0.65; // Rapid Runoff Surge
      case '6h': return 0.92; // Flash Crest
      case '12h': return 1.08; // Backwater Peak
      case '24h': return 1.0; // Standard 24h Model Output
      default: return 1.0;
    }
  }, [timeHorizon]);

  // Auto-Play Simulation Loop
  useEffect(() => {
    if (!isPlayingSimulation) return;
    const horizonSteps: TimeHorizon[] = ['0h', '3h', '6h', '12h', '24h'];
    const interval = setInterval(() => {
      setTimeHorizon((prev) => {
        const nextIdx = (horizonSteps.indexOf(prev) + 1) % horizonSteps.length;
        return horizonSteps[nextIdx];
      });
    }, 2800);
    return () => clearInterval(interval);
  }, [isPlayingSimulation]);

  // Hydrological Features and Realistic Layers
  const riverNetwork = useMemo(() => {
    return generateRiverNetwork(center.lat, center.lng);
  }, [center]);

  const hydroGauges = useMemo(() => {
    return generateHydrologicalGauges(center.lat, center.lng);
  }, [center]);

  const sarRadarData = useMemo(() => {
    return generateSarRadarExtent(center.lat, center.lng);
  }, [center]);

  const submergedRoadPoints = useMemo(() => {
    return generateSubmergedRoadPoints(center.lat, center.lng);
  }, [center]);

  const organicInundationPolygons = useMemo(() => {
    return generateOrganicInundationPolygons(zones, timeDepthMultiplier * radiusMultiplier);
  }, [zones, timeDepthMultiplier, radiusMultiplier]);

  // Traffic Bottlenecks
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
        criticalReason: 'Mass evacuation surge from low-lying Chooralmala basin converges with shelter-bound NDRF rescue convoys.',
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
        criticalReason: 'Slope runoff debris near ridge portal slows vehicle exit speed to 12 km/h.',
        contraflowActive: false
      }
    ];
  }, [center, routes, zones]);

  // Critical Infrastructure Assets
  const infraAssets = useMemo<InfraAsset[]>(() => {
    const assets: InfraAsset[] = [];

    zones.forEach((zone) => {
      const predictedDepth = zone.predictedWaterDepth24h * timeDepthMultiplier;
      const currentDepth = zone.currentWaterDepthMeters;
      const depth = predictedDepth;

      zone.criticalInfrastructure.forEach((infraName, idx) => {
        const totalItems = zone.criticalInfrastructure.length || 1;
        const angle = (idx / totalItems) * Math.PI * 2 + 0.45;
        const radius = 0.0032 + (idx % 2) * 0.0016;
        const assetLat = zone.lat + Math.sin(angle) * radius;
        const assetLng = zone.lng + Math.cos(angle) * radius;

        const nameLower = infraName.toLowerCase();
        let category: InfraAsset['category'] = 'general';
        let categoryLabel = 'Civic Infrastructure';
        let icon = '🏛️';
        let mitigationAdvice = 'Implement perimeter sandbagging and monitor water ingress telemetry.';

        if (nameLower.includes('hospital') || nameLower.includes('health') || nameLower.includes('medical') || nameLower.includes('trauma') || nameLower.includes('clinic')) {
          category = 'medical';
          categoryLabel = 'Healthcare Center';
          icon = '🏥';
          mitigationAdvice = 'Deploy mobile flood gates, elevate ICU backup power, and ready medevac teams.';
        } else if (nameLower.includes('power') || nameLower.includes('substation') || nameLower.includes('grid') || nameLower.includes('electrical')) {
          category = 'power';
          categoryLabel = 'Electrical Substation';
          icon = '⚡';
          mitigationAdvice = 'De-energize low-lying busbars and switch to secondary elevated feeder.';
        } else if (nameLower.includes('water') || nameLower.includes('pump') || nameLower.includes('sewage') || nameLower.includes('treatment') || nameLower.includes('reservoir')) {
          category = 'water';
          categoryLabel = 'Water Sanitation Hub';
          icon = '💧';
          mitigationAdvice = 'Start auxiliary dewatering pumps and seal chemical storage valves.';
        } else if (nameLower.includes('station') || nameLower.includes('rail') || nameLower.includes('transit') || nameLower.includes('bridge') || nameLower.includes('highway')) {
          category = 'transport';
          categoryLabel = 'Transport Node';
          icon = nameLower.includes('bridge') ? '🌉' : '🚉';
          mitigationAdvice = 'Deploy dynamic message signs and activate safety barriers.';
        } else if (nameLower.includes('shelter') || nameLower.includes('relief') || nameLower.includes('refuge') || nameLower.includes('camp')) {
          category = 'shelter';
          categoryLabel = 'Emergency Shelter';
          icon = '🛡️';
          mitigationAdvice = 'Pre-position dry rations, water filters, and emergency medical kits.';
        }

        let riskSeverity: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
        if (depth >= 2.0) riskSeverity = 'critical';
        else if (depth >= 1.0) riskSeverity = 'severe';
        else if (depth >= 0.3) riskSeverity = 'moderate';

        assets.push({
          id: `infra-${zone.id}-${idx}`,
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
          isHighRisk: depth >= 0.8,
          riskSeverity,
          mitigationAdvice
        });
      });
    });

    return assets;
  }, [zones, timeDepthMultiplier]);

  // Highest Risk Hotspot zone for 1-Click Teleport
  const highestRiskZone = useMemo(() => {
    if (!zones.length) return null;
    return [...zones].sort((a, b) => b.predictedWaterDepth24h - a.predictedWaterDepth24h)[0];
  }, [zones]);

  // Risk Color Utility
  const getRiskColorConfig = (depth: number) => {
    if (depth >= 2.0) {
      return {
        severity: 'critical' as const,
        color: '#dc2626',
        strokeColor: '#b91c1c',
        fillOpacity: 0.55,
        badgeBg: 'bg-red-950 text-red-200 border-red-600',
        label: 'CRITICAL INUNDATION (>2.0m)'
      };
    } else if (depth >= 1.0) {
      return {
        severity: 'severe' as const,
        color: '#f97316',
        strokeColor: '#ea580c',
        fillOpacity: 0.45,
        badgeBg: 'bg-orange-950 text-orange-200 border-orange-600',
        label: 'SEVERE SURGE (1.0 - 2.0m)'
      };
    } else if (depth >= 0.3) {
      return {
        severity: 'moderate' as const,
        color: '#eab308',
        strokeColor: '#ca8a04',
        fillOpacity: 0.35,
        badgeBg: 'bg-amber-950 text-amber-200 border-amber-600',
        label: 'MODERATE RISK (0.3 - 1.0m)'
      };
    } else {
      return {
        severity: 'low' as const,
        color: '#06b6d4',
        strokeColor: '#0891b2',
        fillOpacity: 0.25,
        badgeBg: 'bg-cyan-950 text-cyan-200 border-cyan-700',
        label: 'LOW BASELINE (<0.3m)'
      };
    }
  };

  // Topography Vulnerability Utility
  const getTopographyConfig = (elevationM: number) => {
    if (elevationM <= 12) {
      return {
        level: 'EXTREME LOW-LYING BASIN',
        score: Math.min(98, Math.max(85, Math.round(100 - elevationM * 1.2))),
        color: '#ff0055',
        strokeColor: '#f43f5e',
        fillOpacity: 0.65,
        badgeBg: 'bg-rose-950 text-rose-200 border-rose-500',
        desc: 'Low-lying basin depression. High water accumulation during flash floods.'
      };
    } else if (elevationM <= 25) {
      return {
        level: 'MODERATE CATCHMENT SLOPE',
        score: Math.round(82 - (elevationM - 12) * 2.2),
        color: '#ffaa00',
        strokeColor: '#f97316',
        fillOpacity: 0.48,
        badgeBg: 'bg-amber-950 text-amber-200 border-amber-500',
        desc: 'Sloped runoff catchment channel draining into surrounding basins.'
      };
    } else {
      return {
        level: 'SAFE ELEVATED RIDGE',
        score: Math.max(12, Math.round(45 - (elevationM - 25) * 0.8)),
        color: '#10b981',
        strokeColor: '#059669',
        fillOpacity: 0.28,
        badgeBg: 'bg-emerald-950 text-emerald-200 border-emerald-500',
        desc: 'Elevated topography buffer. Safe elevated staging ground for evacuation.'
      };
    }
  };

  // 1-Click Action: Jump to Critical Hotspot
  const handleJumpToHotspot = useCallback(() => {
    const targetZone = highestRiskZone;
    if (!targetZone || !mapInstanceRef.current) return;
    mapInstanceRef.current.flyTo([targetZone.lat, targetZone.lng], 15, {
      duration: 1.4,
      easeLinearity: 0.25
    });
    onSelectZone(targetZone);
    if (onAutoZoomHighRisk) onAutoZoomHighRisk();
  }, [highestRiskZone, onSelectZone, onAutoZoomHighRisk]);

  // 1-Click Action: Reset View to Full District Bounds
  const handleResetDistrictView = useCallback(() => {
    const map = mapInstanceRef.current;
    if (!map || !zones.length) return;
    const validPoints: [number, number][] = zones
      .filter(z => typeof z.lat === 'number' && isFinite(z.lat) && typeof z.lng === 'number' && isFinite(z.lng))
      .map(z => [z.lat, z.lng]);
    if (validPoints.length) {
      map.flyToBounds(validPoints, { padding: [40, 40], duration: 1.2 });
    }
  }, [zones]);

  // Voice Readout of Map Intelligence Summary
  const handleSpeakMapBriefing = () => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeakingSummary) {
      window.speechSynthesis.cancel();
      setIsSpeakingSummary(false);
      return;
    }

    const maxZone = highestRiskZone;
    const critCount = zones.filter(z => (z.predictedWaterDepth24h * timeDepthMultiplier) >= 2.0).length;
    const text = `GIS Inundation Telemetry for ${cityName}. Inundation horizon: plus ${timeHorizon}. ${critCount} critical zones detected. Highest risk sector is ${maxZone?.name || 'basin'} with predicted water depth of ${(maxZone ? maxZone.predictedWaterDepth24h * timeDepthMultiplier : 0).toFixed(1)} meters. Chaliyar River stage is above danger level. Evacuate low-lying river corridors immediately.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeakingSummary(false);
    utterance.onerror = () => setIsSpeakingSummary(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setIsSpeakingSummary(true);
  };

  // 1. Initialize Map Instance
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

      // Track cursor position and zoom level
      map.on('mousemove', (e) => {
        setCursorCoords({
          lat: Number(e.latlng.lat.toFixed(5)),
          lng: Number(e.latlng.lng.toFixed(5))
        });
      });

      map.on('zoomend', () => {
        setCurrentZoomLevel(map.getZoom());
      });

      // Spatial Probe Tool click handler
      map.on('click', (e) => {
        const clickedLat = e.latlng.lat;
        const clickedLng = e.latlng.lng;

        // Find nearest zone to interpolate elevation and depth
        let nearestZone = zones[0];
        let minDistanceKm = 9999;

        zones.forEach((z) => {
          const d = Math.sqrt(Math.pow(z.lat - clickedLat, 2) + Math.pow(z.lng - clickedLng, 2)) * 111;
          if (d < minDistanceKm) {
            minDistanceKm = d;
            nearestZone = z;
          }
        });

        const distFactor = Math.max(0.2, 1 - minDistanceKm / 4.0);
        const estDepth = Number((nearestZone.predictedWaterDepth24h * timeDepthMultiplier * distFactor).toFixed(2));
        const estElev = Math.round(nearestZone.elevationMeters + (1 - distFactor) * 8);

        let probeSeverity: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
        if (estDepth >= 2.0) probeSeverity = 'critical';
        else if (estDepth >= 1.0) probeSeverity = 'severe';
        else if (estDepth >= 0.3) probeSeverity = 'moderate';

        const probeData: ProbeMeasurement = {
          lat: Number(clickedLat.toFixed(5)),
          lng: Number(clickedLng.toFixed(5)),
          elevationM: estElev,
          estimatedDepthM: estDepth,
          riskSeverity: probeSeverity,
          nearestZoneName: nearestZone.name,
          distanceToRiverM: Math.round(minDistanceKm * 420)
        };

        setInspectedProbe(probeData);
      });

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView([safeCenterLat, safeCenterLng], mapInstanceRef.current.getZoom() || 13);
    }
  }, [center, zones, timeDepthMultiplier]);

  // Handle Map Invalidation when toggling fullscreen
  useEffect(() => {
    const timer = setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 200);
    return () => clearTimeout(timer);
  }, [isFullscreen]);

  // 2. Update Basemap Tiles
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Clear previous tile layers
    tileLayersRef.current.forEach((l) => map.removeLayer(l));
    tileLayersRef.current = [];

    const newLayers: L.Layer[] = [];

    if (basemap === 'satellite') {
      // High-res ESRI satellite imagery
      const satLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      ).addTo(map);
      newLayers.push(satLayer);

      // Add high-contrast road network & place name labels overlay
      const labelLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 19 }
      ).addTo(map);
      newLayers.push(labelLayer);
    } else if (basemap === 'topo') {
      // ESRI World Topo with elevation contours and hillshading
      const topoLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18 }
      ).addTo(map);
      newLayers.push(topoLayer);
    } else if (basemap === 'dark') {
      // ESRI Dark Gray Canvas for tactical night command (Zero Watermark)
      const darkLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18, attribution: '&copy; Esri, DeLorme, NAVTEQ' }
      ).addTo(map);
      newLayers.push(darkLayer);
    } else if (basemap === 'light') {
      // ESRI Light Gray Canvas for clean daytime planning (Zero Watermark)
      const lightLayer = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        { maxZoom: 18, attribution: '&copy; Esri, NAVTEQ' }
      ).addTo(map);
      newLayers.push(lightLayer);
    } else {
      // Street Nav OpenStreetMap
      const streetLayer = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        { maxZoom: 19, subdomains: 'abc' }
      ).addTo(map);
      newLayers.push(streetLayer);
    }

    tileLayersRef.current = newLayers;
  }, [basemap]);

  // 3. Render All GIS Feature Layers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove existing non-tile vectors and markers
    map.eachLayer((layer) => {
      if (!(layer instanceof L.TileLayer)) {
        map.removeLayer(layer);
      }
    });

    // ----------------------------------------------------------------------
    // LAYER A: River Network Channels & Velocity Vector Flow Paths
    // ----------------------------------------------------------------------
    if (showRiverNetwork && riverNetwork.length > 0) {
      riverNetwork.forEach((river) => {
        const isMainStem = river.type === 'main_stem';
        const riverColor = isMainStem ? '#00b4d8' : '#38bdf8';

        // Outer river channel bed
        L.polyline(river.points, {
          color: '#03045e',
          weight: isMainStem ? 9 : 6,
          opacity: 0.85
        }).addTo(map);

        // Core water polyline with animated flow pulse
        const stream = L.polyline(river.points, {
          color: riverColor,
          weight: isMainStem ? 5 : 3.5,
          opacity: 0.95,
          className: 'leaflet-river-animated-flow'
        }).addTo(map);

        // Interactive river channel popup
        const riverPopup = `
          <div style="font-family: monospace; padding: 4px; max-width: 250px;">
            <div style="font-size: 10px; font-weight: bold; color: #00b4d8; border-bottom: 1px solid #1e293b; padding-bottom: 4px; margin-bottom: 6px;">
              🌊 FLUVIAL CORRIDOR: ${river.name}
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; font-size: 10px;">
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">STAGE LEVEL</span>
                <span style="color: #f87171; font-weight: bold;">${river.currentWaterLevelM}m MSL</span>
              </div>
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">DANGER MARK</span>
                <span style="color: #fbbf24; font-weight: bold;">${river.dangerLevelM}m MSL</span>
              </div>
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">FLOW VELOCITY</span>
                <span style="color: #38bdf8; font-weight: bold;">${river.velocityMps} m/s</span>
              </div>
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">DISCHARGE</span>
                <span style="color: #e2e8f0; font-weight: bold;">${river.dischargeCumecs} m³/s</span>
              </div>
            </div>
          </div>
        `;
        stream.bindPopup(riverPopup);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER B: Organic Inundation Flood Polygons & Water Surface Shimmer
    // ----------------------------------------------------------------------
    if (showInundationPolygons && organicInundationPolygons.length > 0) {
      organicInundationPolygons.forEach((poly) => {
        const config = getRiskColorConfig(poly.depthM);
        const topoConfig = getTopographyConfig(poly.elevationM);

        if (severityFilter !== 'all' && config.severity !== severityFilter) return;

        // 1. Outer Runoff / Shallow Buffer
        L.polygon(poly.runoffPolygon, {
          color: isVulnerabilityActive ? topoConfig.color : '#06b6d4',
          fillColor: isVulnerabilityActive ? topoConfig.color : '#06b6d4',
          fillOpacity: 0.18,
          weight: 1,
          dashArray: '4, 4'
        }).addTo(map);

        // 2. Secondary Mid-Depth Inundation Fringe
        L.polygon(poly.fringePolygon, {
          color: isVulnerabilityActive ? topoConfig.strokeColor : config.strokeColor,
          fillColor: isVulnerabilityActive ? topoConfig.color : config.color,
          fillOpacity: 0.32,
          weight: 1.5
        }).addTo(map);

        // 3. Deep Inundation Core with Water Shimmer Animation
        const coreShape = L.polygon(poly.corePolygon, {
          color: config.strokeColor,
          fillColor: config.color,
          fillOpacity: Math.min(0.75, config.fillOpacity + 0.15),
          weight: 2,
          className: 'leaflet-inundation-shimmer'
        }).addTo(map);

        // Interactive Popup for Inundation Extent
        const inundationPopup = `
          <div style="font-family: monospace; color: #f8fafc; padding: 4px; max-width: 270px;">
            <div style="font-size: 10px; font-weight: bold; color: ${config.color}; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              🌊 INUNDATION CONTOUR: ${poly.zoneName}
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; margin-bottom: 6px; font-size: 10px;">
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">HORIZON (+${timeHorizon})</span>
                <span style="color: #f87171; font-weight: bold;">${poly.depthM.toFixed(2)}m Depth</span>
              </div>
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">ELEVATION</span>
                <span style="color: #38bdf8; font-weight: bold;">${poly.elevationM}m MSL</span>
              </div>
            </div>
            <div style="font-size: 9px; color: #94a3b8; background: #0f172a; padding: 4px; border-radius: 4px;">
              Natural drainage slope pushes flood front south-east towards Chaliyar Basin.
            </div>
          </div>
        `;
        coreShape.bindPopup(inundationPopup);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER C: Sentinel-1 SAR Radar Detected Surface Water Boundary Mask
    // ----------------------------------------------------------------------
    if (showSarRadar && sarRadarData) {
      sarRadarData.polygons.forEach((sarPoly) => {
        const radarMask = L.polygon(sarPoly, {
          color: '#a855f7',
          fillColor: '#7e22ce',
          fillOpacity: 0.45,
          weight: 2,
          dashArray: '3, 6',
          className: 'leaflet-radar-mask-pulse'
        }).addTo(map);

        radarMask.bindPopup(`
          <div style="font-family: monospace; padding: 4px; max-width: 260px;">
            <div style="font-size: 10px; font-weight: bold; color: #c084fc; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 4px;">
              🛰️ SENTINEL-1 SAR RADAR FLOOD MASK
            </div>
            <div style="font-size: 10px; color: #e2e8f0; margin-bottom: 4px;">
              Satellite: ${sarRadarData.satellite}
            </div>
            <div style="font-size: 9px; color: #94a3b8; background: #020617; padding: 4px; border-radius: 4px;">
              Pass: ${sarRadarData.passTime} | Confidence: ${sarRadarData.confidencePercent}%
            </div>
          </div>
        `);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER D: Hydrological River Gaging Stations (CWC / USGS)
    // ----------------------------------------------------------------------
    if (showHydroGauges && hydroGauges.length > 0) {
      hydroGauges.forEach((gauge) => {
        const isExceeded = gauge.currentStageM >= gauge.dangerStageM;
        const gaugeDiv = L.divIcon({
          className: 'custom-hydro-gauge-icon',
          html: `
            <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;">
              <div style="background: ${isExceeded ? '#dc2626' : '#0284c7'}; color: #ffffff; border: 2px solid #ffffff; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: bold; box-shadow: 0 4px 10px rgba(0,0,0,0.6);">
                ${isExceeded ? '⚠️' : '📊'}
              </div>
              <div style="background: #020617; border: 1px solid ${isExceeded ? '#dc2626' : '#0284c7'}; color: #ffffff; padding: 1px 5px; border-radius: 4px; font-size: 8px; font-weight: bold; margin-top: 2px; white-space: nowrap; font-family: monospace;">
                ${gauge.currentStageM}m
              </div>
            </div>
          `,
          iconSize: [60, 42],
          iconAnchor: [30, 13]
        });

        const gaugeMarker = L.marker([gauge.lat, gauge.lng], { icon: gaugeDiv }).addTo(map);
        gaugeMarker.bindPopup(`
          <div style="font-family: monospace; padding: 4px; max-width: 260px;">
            <div style="font-size: 10px; font-weight: bold; color: ${isExceeded ? '#f87171' : '#38bdf8'}; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
              📊 ${gauge.name}
            </div>
            <div style="font-size: 9px; color: #94a3b8; margin-bottom: 4px;">Agency: ${gauge.agency}</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 4px; background: #020617; padding: 6px; border-radius: 6px; font-size: 10px; margin-bottom: 4px;">
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">LIVE WATER STAGE</span>
                <span style="color: ${isExceeded ? '#ef4444' : '#38bdf8'}; font-weight: bold;">${gauge.currentStageM}m MSL</span>
              </div>
              <div>
                <span style="color: #64748b; font-size: 8px; display: block;">DANGER LEVEL (HFL)</span>
                <span style="color: #fbbf24; font-weight: bold;">${gauge.dangerStageM}m MSL</span>
              </div>
            </div>
            <div style="font-size: 9px; color: ${isExceeded ? '#fca5a5' : '#86efac'}; background: ${isExceeded ? '#450a0a' : '#052e16'}; padding: 4px; border-radius: 4px; font-weight: bold; text-align: center;">
              ${isExceeded ? `🚨 DANGER LEVEL EXCEEDED BY ${(gauge.currentStageM - gauge.dangerStageM).toFixed(1)}m` : '✅ WATER STAGE WITHIN SAFE MARGIN'}
            </div>
          </div>
        `);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER E: Submerged Road Segments (Hazard Flashers & Detours)
    // ----------------------------------------------------------------------
    if (showSubmergedRoads && submergedRoadPoints.length > 0) {
      submergedRoadPoints.forEach((pt) => {
        const subDiv = L.divIcon({
          className: 'custom-submerged-road-icon',
          html: `
            <div style="background: #dc2626; color: #ffffff; border: 2px solid #ffffff; padding: 2px 6px; border-radius: 6px; font-size: 9px; font-weight: bold; white-space: nowrap; font-family: monospace; box-shadow: 0 4px 12px rgba(220,38,38,0.7); display: flex; align-items: center; gap: 4px;">
              <span>⛔</span>
              <span>SUBMERGED (${pt.waterDepthM}m)</span>
            </div>
          `,
          iconSize: [120, 24],
          iconAnchor: [60, 12]
        });

        const subMarker = L.marker([pt.lat, pt.lng], { icon: subDiv }).addTo(map);
        subMarker.bindPopup(`
          <div style="font-family: monospace; padding: 4px; max-width: 250px;">
            <div style="font-size: 10px; font-weight: bold; color: #f87171; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 4px;">
              ⛔ ROAD CORRIDOR SUBMERGED
            </div>
            <div style="font-size: 11px; font-weight: bold; color: #ffffff; margin-bottom: 4px;">${pt.roadName}</div>
            <div style="font-size: 9px; color: #cbd5e1; background: #020617; padding: 6px; border-radius: 6px; margin-bottom: 4px;">
              Current Submersion: <strong style="color: #ef4444;">${pt.waterDepthM}m Water</strong><br />
              Status: Impassable to civilian traffic.
            </div>
            <div style="font-size: 9px; color: #38bdf8;">
              Recommended Detour: <strong>${pt.detourRouteName}</strong>
            </div>
          </div>
        `);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER F: Zone Telemetry Markers & Center Badges
    // ----------------------------------------------------------------------
    zones.forEach((zone) => {
      if (typeof zone.lat !== 'number' || isNaN(zone.lat) || !isFinite(zone.lat) ||
          typeof zone.lng !== 'number' || isNaN(zone.lng) || !isFinite(zone.lng)) return;

      const isSelected = selectedZone?.id === zone.id;
      const depth = zone.predictedWaterDepth24h * timeDepthMultiplier;
      const config = getRiskColorConfig(depth);
      const topoConfig = getTopographyConfig(zone.elevationMeters);

      if (severityFilter !== 'all' && config.severity !== severityFilter) return;

      const pulseHtml = (config.severity === 'critical')
        ? `<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-80"></span>`
        : '';

      const markerHtml = `
        <div class="relative flex flex-col items-center group cursor-pointer select-none">
          <div class="relative flex h-6 w-6 items-center justify-center rounded-full" style="background-color: ${config.color}; border: 2px solid #0f172a;">
            ${pulseHtml}
            <span class="text-[10px] font-extrabold text-slate-950">🌊</span>
          </div>
          <div class="mt-1 px-2 py-0.5 rounded-lg bg-slate-950/95 border ${isSelected ? 'border-cyan-400 ring-2 ring-cyan-500/50' : 'border-slate-800'} text-[10px] font-mono shadow-2xl text-center whitespace-nowrap">
            <div class="font-bold text-white truncate max-w-[130px]">${zone.name.split(',')[0]}</div>
            <div class="flex items-center justify-center space-x-1 mt-0.5">
              <span class="text-[9px] font-bold uppercase px-1 rounded ${config.badgeBg}">
                ${depth.toFixed(2)}m
              </span>
              <span class="text-[8px] text-slate-400">
                +${timeHorizon}
              </span>
            </div>
          </div>
        </div>
      `;

      const zoneIcon = L.divIcon({
        className: 'custom-risk-zone-icon',
        html: markerHtml,
        iconSize: [140, 48],
        iconAnchor: [70, 14]
      });

      const zoneMarker = L.marker([zone.lat, zone.lng], { icon: zoneIcon }).addTo(map);
      zoneMarker.on('click', () => onSelectZone(zone));
    });

    // ----------------------------------------------------------------------
    // LAYER G: Critical Infrastructure Markers
    // ----------------------------------------------------------------------
    if (showHighRiskInfra) {
      const activeInfra = infraAssets.filter((asset) => {
        if (onlyHighRiskInfra && !asset.isHighRisk) return false;
        if (infraCategoryFilter !== 'all' && asset.category !== infraCategoryFilter) return false;
        return true;
      });

      activeInfra.forEach((asset) => {
        const depthVal = asset.predictedDepth;
        const pulseRing = asset.riskSeverity === 'critical'
          ? `<span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-80"></span>`
          : '';

        const badgeStyle = asset.riskSeverity === 'critical'
          ? 'border-red-500 bg-red-950/95 ring-2 ring-red-500/50'
          : asset.riskSeverity === 'severe'
          ? 'border-orange-500 bg-orange-950/95'
          : 'border-slate-700 bg-slate-950/90';

        const assetHtml = `
          <div class="relative flex flex-col items-center group cursor-pointer z-30">
            <div class="relative flex h-6 w-6 items-center justify-center rounded-full border-2 ${badgeStyle} shadow-xl">
              ${pulseRing}
              <span class="text-[11px]">${asset.icon}</span>
            </div>
            <div class="mt-0.5 px-1.5 py-0.5 rounded ${badgeStyle} text-[9px] font-mono shadow-xl text-center whitespace-nowrap flex items-center space-x-1 border">
              <span class="font-bold text-white max-w-[100px] truncate">${asset.name}</span>
              <span class="font-extrabold px-1 rounded ${asset.riskSeverity === 'critical' ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300'}">
                ${depthVal.toFixed(1)}m
              </span>
            </div>
          </div>
        `;

        const infraIcon = L.divIcon({
          className: 'custom-infra-asset-icon',
          html: assetHtml,
          iconSize: [110, 40],
          iconAnchor: [55, 12]
        });

        const infraMarker = L.marker([asset.lat, asset.lng], { icon: infraIcon }).addTo(map);

        infraMarker.bindPopup(`
          <div style="font-family: monospace; padding: 4px; max-width: 270px;">
            <div style="font-size: 10px; font-weight: bold; color: ${asset.riskSeverity === 'critical' ? '#f87171' : '#38bdf8'}; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 4px;">
              ${asset.icon} ${asset.name}
            </div>
            <div style="font-size: 9px; color: #94a3b8; margin-bottom: 4px;">Sector: ${asset.categoryLabel} | Zone: ${asset.zoneName}</div>
            <div style="background: #020617; padding: 6px; border-radius: 6px; font-size: 10px; margin-bottom: 4px;">
              Predicted Inundation: <strong style="color: #ef4444;">${asset.predictedDepth.toFixed(2)}m</strong>
            </div>
            <div style="font-size: 9px; color: #cbd5e1; background: #0f172a; padding: 4px; border-radius: 4px;">
              🤖 Mitigation: ${asset.mitigationAdvice}
            </div>
          </div>
        `);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER H: Evacuation Routes & Waypoints
    // ----------------------------------------------------------------------
    if (showRoutes && routes.length > 0) {
      const activeRoutes = routes.filter(r => {
        if (routeFilter === 'all') return true;
        return r.status === routeFilter;
      });

      activeRoutes.forEach((rt) => {
        const isSelectedRoute = selectedRouteId === rt.id;
        let statusColor = '#10b981';
        let dashStyle: string | undefined = undefined;

        if (rt.status === 'caution') {
          statusColor = '#f59e0b';
          dashStyle = '10, 6';
        } else if (rt.status === 'submerged_blocked') {
          statusColor = '#ef4444';
          dashStyle = '6, 6';
        }

        const latLngs: L.LatLngTuple[] = (rt.waypoints || [])
          .filter(wp => typeof wp?.lat === 'number' && isFinite(wp.lat) && typeof wp?.lng === 'number' && isFinite(wp.lng))
          .map(wp => [wp.lat, wp.lng] as L.LatLngTuple);

        if (latLngs.length > 1) {
          L.polyline(latLngs, {
            color: '#020617',
            weight: isSelectedRoute ? 9 : 6,
            opacity: 0.85
          }).addTo(map);

          const routePolyline = L.polyline(latLngs, {
            color: statusColor,
            weight: isSelectedRoute ? 5 : 3.5,
            opacity: isSelectedRoute ? 1.0 : 0.85,
            dashArray: dashStyle
          }).addTo(map);

          routePolyline.bindPopup(`
            <div style="font-family: monospace; padding: 4px; max-width: 260px;">
              <div style="font-size: 10px; font-weight: bold; color: ${statusColor}; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 4px;">
                🛣️ ${rt.routeName}
              </div>
              <div style="font-size: 9px; color: #cbd5e1; margin-bottom: 4px;">
                Status: <strong>${rt.status.toUpperCase()}</strong> | Distance: <strong>${rt.distanceKm} km</strong>
              </div>
              <div style="font-size: 9px; color: #94a3b8; background: #020617; padding: 4px; border-radius: 4px;">
                Destination: ${rt.destinationShelter}
              </div>
            </div>
          `);
        }
      });
    }

    // ----------------------------------------------------------------------
    // LAYER I: Traffic Bottlenecks
    // ----------------------------------------------------------------------
    if (isTrafficDensityActive && trafficBottlenecks.length > 0) {
      trafficBottlenecks.forEach((b) => {
        L.circle([b.lat, b.lng], {
          radius: 350 + b.congestionPercent * 1.5,
          fillColor: '#ef4444',
          fillOpacity: 0.35,
          color: '#ea580c',
          weight: 2
        }).addTo(map);

        const botIcon = L.divIcon({
          className: 'custom-traffic-icon',
          html: `
            <div style="background: #450a0a; color: #ffffff; border: 2px solid #ef4444; border-radius: 6px; padding: 2px 6px; font-size: 9px; font-weight: bold; white-space: nowrap; font-family: monospace; display: flex; align-items: center; gap: 4px;">
              <span>🚦</span>
              <span>${b.congestionPercent.toFixed(0)}% LIMIT (+${b.delayMinutes}m)</span>
            </div>
          `,
          iconSize: [140, 22],
          iconAnchor: [70, 11]
        });

        const botMarker = L.marker([b.lat, b.lng], { icon: botIcon }).addTo(map);
        botMarker.bindPopup(`
          <div style="font-family: monospace; padding: 4px; max-width: 260px;">
            <div style="font-size: 10px; font-weight: bold; color: #f87171; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 4px;">
              🚦 ${b.name}
            </div>
            <div style="font-size: 9px; color: #cbd5e1; margin-bottom: 4px;">
              Volume: ${b.trafficVolumeVehHr} v/h | Road Capacity: ${b.roadCapacityVehHr} v/h
            </div>
            <div style="font-size: 9px; color: #fca5a5; background: #020617; padding: 4px; border-radius: 4px;">
              Queue: ${b.queueLengthKm} km backlog | Delay: +${b.delayMinutes} mins
            </div>
          </div>
        `);
      });
    }

    // ----------------------------------------------------------------------
    // LAYER J: Active Probe Crosshair Pin (When Spatial Inspector is Used)
    // ----------------------------------------------------------------------
    if (inspectedProbe) {
      const probeIcon = L.divIcon({
        className: 'custom-probe-icon',
        html: `
          <div style="display: flex; flex-direction: column; align-items: center; z-index: 9999;">
            <div style="width: 14px; height: 14px; border: 2px solid #00f0ff; border-radius: 50%; background: #ffffff; box-shadow: 0 0 10px #00f0ff; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="width: 2px; height: 10px; background: #00f0ff;"></div>
          </div>
        `,
        iconSize: [20, 26],
        iconAnchor: [10, 26]
      });

      if (probeMarkerRef.current) {
        map.removeLayer(probeMarkerRef.current);
      }
      probeMarkerRef.current = L.marker([inspectedProbe.lat, inspectedProbe.lng], { icon: probeIcon }).addTo(map);
    }

    // ----------------------------------------------------------------------
    // LAYER K: User Real-Time Live GPS Radar Beacon & Evacuation Trajectory
    // ----------------------------------------------------------------------
    if (showLiveUserRadar && liveLocation.coords) {
      const uCoords = liveLocation.coords;
      const riskColor =
        liveLocation.userRisk.severity === 'critical' ? '#ef4444' :
        liveLocation.userRisk.severity === 'severe' ? '#ea580c' :
        liveLocation.userRisk.severity === 'moderate' ? '#eab308' : '#10b981';

      // 1. User GPS Accuracy circle
      L.circle([uCoords.lat, uCoords.lng], {
        radius: Math.max(20, uCoords.accuracy || 25),
        color: '#06b6d4',
        fillColor: '#06b6d4',
        fillOpacity: 0.15,
        weight: 1.5,
        dashArray: '3, 4'
      }).addTo(map);

      // 2. Trajectory corridor to nearest shelter
      if (liveLocation.nearestShelter) {
        const shelter = liveLocation.nearestShelter;
        L.polyline([[uCoords.lat, uCoords.lng], [shelter.lat, shelter.lng]], {
          color: '#38bdf8',
          weight: 3,
          dashArray: '6, 6',
          opacity: 0.9
        }).addTo(map);
      }

      // 3. User Pinpoint Radar DivIcon
      const userMarkerIcon = L.divIcon({
        className: 'user-live-gps-marker',
        html: `
          <div style="position: relative; display: flex; flex-direction: column; align-items: center; cursor: pointer;">
            <div style="position: absolute; top: -5px; width: 32px; height: 32px; border-radius: 50%; background: ${riskColor}; opacity: 0.45; animation: ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="position: relative; z-index: 10; width: 20px; height: 20px; border-radius: 50%; background: #0284c7; border: 3px solid #ffffff; box-shadow: 0 0 14px #38bdf8; display: flex; align-items: center; justify-content: center;">
              <div style="width: 6px; height: 6px; border-radius: 50%; background: #ffffff;"></div>
            </div>
            <div style="margin-top: 4px; background: rgba(2, 6, 23, 0.92); border: 1.5px solid #06b6d4; color: #38bdf8; font-family: monospace; font-weight: bold; font-size: 10px; padding: 2px 8px; border-radius: 9999px; white-space: nowrap; box-shadow: 0 4px 12px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 4px;">
              <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: #10b981; animation: pulse 1s infinite;"></span>
              <span>YOU (LIVE GPS)</span>
            </div>
          </div>
        `,
        iconSize: [130, 52],
        iconAnchor: [65, 14]
      });

      const userMarker = L.marker([uCoords.lat, uCoords.lng], { icon: userMarkerIcon, zIndexOffset: 2000 }).addTo(map);

      // Interactive popup
      const shelterInfoHtml = liveLocation.nearestShelter ? `
        <div style="background: rgba(15, 23, 42, 0.95); border: 1px solid #1e293b; border-radius: 6px; padding: 6px; margin-top: 6px;">
          <div style="font-size: 9px; color: #94a3b8; font-weight: bold; text-transform: uppercase;">Nearest Safe Relief Shelter</div>
          <div style="font-size: 11px; font-weight: bold; color: #e2e8f0; margin-top: 2px;">${liveLocation.nearestShelter.name}</div>
          <div style="display: flex; gap: 8px; font-size: 10px; color: #38bdf8; margin-top: 4px;">
            <span>🚗 ~${liveLocation.nearestShelter.estimatedDriveMins} mins</span>
            <span>🚶 ~${liveLocation.nearestShelter.estimatedWalkMins} mins</span>
            <span>📏 ${liveLocation.nearestShelter.distanceKm} km</span>
          </div>
          <a href="${liveLocation.googleMapsDirectionsUrl}" target="_blank" rel="noopener noreferrer" style="display: inline-flex; align-items: center; justify-content: center; width: 100%; margin-top: 6px; padding: 4px 8px; background: #0284c7; color: #ffffff; border-radius: 4px; font-size: 10px; font-weight: bold; text-decoration: none; text-align: center;">
            🗺️ Open Turn-by-Turn GPS Navigation
          </a>
        </div>
      ` : '';

      userMarker.bindPopup(`
        <div style="font-family: system-ui, sans-serif; padding: 4px; max-width: 280px;">
          <div style="display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #334155; padding-bottom: 4px; margin-bottom: 6px;">
            <div style="display: flex; align-items: center; gap: 4px; font-weight: bold; font-size: 12px; color: #38bdf8;">
              <span>📍</span>
              <span>Verified Live Location</span>
            </div>
            <span style="font-size: 9px; background: ${riskColor}; color: #ffffff; padding: 1px 6px; border-radius: 4px; font-weight: bold;">
              ${liveLocation.userRisk.severity.toUpperCase()}
            </span>
          </div>
          <div style="font-size: 10px; color: #cbd5e1; margin-bottom: 4px;">
            <strong>Coordinates:</strong> ${uCoords.lat.toFixed(5)}°N, ${uCoords.lng.toFixed(5)}°E (±${uCoords.accuracy}m)
          </div>
          <div style="font-size: 10px; color: #cbd5e1; margin-bottom: 4px;">
            <strong>Address:</strong> ${liveLocation.address?.formattedAddress || liveLocation.address?.landmark || 'Active Sector'}
          </div>
          <div style="font-size: 10px; color: #f87171; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); border-radius: 4px; padding: 4px; margin-bottom: 4px;">
            <strong>Water Depth at Location:</strong> ${liveLocation.userRisk.estimatedFloodDepthM}m
            <div style="font-size: 9px; color: #e2e8f0; margin-top: 2px;">${liveLocation.userRisk.recommendedAction}</div>
          </div>
          ${shelterInfoHtml}
        </div>
      `);
    }

  }, [
    zones,
    selectedZone,
    riverNetwork,
    organicInundationPolygons,
    hydroGauges,
    sarRadarData,
    submergedRoadPoints,
    infraAssets,
    routes,
    trafficBottlenecks,
    inspectedProbe,
    showInundationPolygons,
    showRiverNetwork,
    showHydroGauges,
    showSarRadar,
    showSubmergedRoads,
    showHighRiskInfra,
    onlyHighRiskInfra,
    infraCategoryFilter,
    showRoutes,
    routeFilter,
    selectedRouteId,
    isTrafficDensityActive,
    isVulnerabilityActive,
    severityFilter,
    timeHorizon,
    timeDepthMultiplier,
    showLiveUserRadar,
    liveLocation.coords,
    liveLocation.nearestShelter,
    liveLocation.userRisk
  ]);

  // Zone Severity Counts
  const counts = useMemo(() => {
    let crit = 0, sev = 0, mod = 0, low = 0;
    zones.forEach((z) => {
      const depth = z.predictedWaterDepth24h * timeDepthMultiplier;
      if (depth >= 2.0) crit++;
      else if (depth >= 1.0) sev++;
      else if (depth >= 0.3) mod++;
      else low++;
    });
    return { crit, sev, mod, low };
  }, [zones, timeDepthMultiplier]);

  return (
    <div
      className={`bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl font-mono relative overflow-hidden transition-all duration-300 ${
        isFullscreen ? 'fixed inset-3 z-50 p-4 sm:p-6 flex flex-col justify-between' : 'p-4 sm:p-5 space-y-3'
      }`}
    >
      {/* 1. TOP COMMAND BAR: Title, 1-Click Hotspot Teleport & Basemap Quick-Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 pb-3 text-xs">
        <div className="flex items-center space-x-2.5">
          <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping"></span>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-white text-xs sm:text-sm tracking-wide">
                GIS SPATIAL INUNDATION &amp; INFRASTRUCTURE MAP
              </span>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-700 px-1.5 py-0.2 rounded font-bold">
                PRO GIS v3.4
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Hydro-Topographical Inundation Modeling &bull; River Catchment &bull; CWC Telemetry
            </div>
          </div>
        </div>

        {/* Quick-Access Operational Actions */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          {/* 1-Click Jump to Critical Risk Hotspot */}
          <button
            onClick={handleJumpToHotspot}
            className="h-7 px-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-black text-[10px] uppercase flex items-center space-x-1.5 transition shadow-lg shadow-red-600/30 cursor-pointer animate-pulse"
            title="1-Click Jump: Smoothly fly to the highest-risk critical inundation hotspot"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-white shrink-0" />
            <span>🚨 Hotspot Teleport</span>
          </button>

          {/* Voice Briefing Broadcast Button */}
          <button
            onClick={handleSpeakMapBriefing}
            className={`h-7 px-2.5 rounded-lg border font-bold text-[10px] flex items-center space-x-1.5 transition cursor-pointer ${
              isSpeakingSummary
                ? 'bg-red-600 text-white border-red-500 animate-pulse'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
            }`}
            title="Listen to automated voice briefing of active flood situation"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span>{isSpeakingSummary ? 'Speaking' : 'Voice Brief'}</span>
          </button>

          {/* Reset District View Button */}
          <button
            onClick={handleResetDistrictView}
            className="h-7 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 font-bold text-[10px] flex items-center space-x-1 transition cursor-pointer"
            title="Reset map view to fit all district zones"
          >
            <RotateCcw className="w-3 h-3 text-cyan-400" />
            <span className="hidden sm:inline">Reset Extent</span>
          </button>

          {/* Fullscreen Map Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 font-bold text-[10px] flex items-center space-x-1 transition cursor-pointer"
            title={isFullscreen ? 'Exit Fullscreen Map' : 'Expand to Fullscreen GIS Console'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-amber-400" /> : <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Minimize' : 'Expand'}</span>
          </button>
        </div>
      </div>

      {/* 2. EASILY ACCESSIBLE GIS SYSTEM FEATURES: Basemap Selector, Time Horizon Slider, Layer Quick Toggles */}
      <div className="bg-slate-900/95 border border-slate-800/90 p-2.5 rounded-xl space-y-2 text-xs">
        {/* Row A: Basemap Selector Pills + 5-Stage Temporal Scrub Horizon */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2.5">
          {/* Basemap Switcher */}
          <div className="flex items-center space-x-1.5">
            <span className="text-slate-400 text-[10px] font-bold uppercase shrink-0 flex items-center space-x-1">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>Basemap:</span>
            </span>
            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px]">
              {[
                { id: 'satellite', label: '🛰️ Satellite', desc: 'ESRI High-Res Hybrid' },
                { id: 'topo', label: '⛰️ Topo', desc: 'Contour Relief' },
                { id: 'dark', label: '🌑 Dark', desc: 'Tactical Night' },
                { id: 'light', label: '☀️ Light', desc: 'Daylight Survey' },
                { id: 'streets', label: '🗺️ Streets', desc: 'OSM Urban' }
              ].map((bm) => (
                <button
                  key={bm.id}
                  onClick={() => setBasemap(bm.id as BasemapId)}
                  className={`px-2 py-0.5 rounded font-bold transition cursor-pointer whitespace-nowrap ${
                    basemap === bm.id
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={bm.desc}
                >
                  {bm.label}
                </button>
              ))}
            </div>
          </div>

          {/* Temporal Simulation Horizon Scrub Bar */}
          <div className="flex items-center space-x-1.5 overflow-x-auto max-w-full">
            <span className="text-slate-400 text-[10px] font-bold uppercase shrink-0 flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-amber-400" />
              <span>Inundation Horizon:</span>
            </span>

            <div className="flex items-center bg-slate-950 p-1 rounded-lg border border-slate-800 text-[10px]">
              {[
                { id: '0h', label: 'T+0h Live', desc: 'Observed Depth' },
                { id: '3h', label: 'T+3h Surge', desc: 'Flash Inflow' },
                { id: '6h', label: 'T+6h Crest', desc: 'Peak Inundation' },
                { id: '12h', label: 'T+12h Backwater', desc: 'Basin Retention' },
                { id: '24h', label: 'T+24h Forecast', desc: 'Full Model Horizon' }
              ].map((th) => (
                <button
                  key={th.id}
                  onClick={() => {
                    setTimeHorizon(th.id as TimeHorizon);
                    setIsPlayingSimulation(false);
                  }}
                  className={`px-2 py-0.5 rounded font-bold transition cursor-pointer whitespace-nowrap ${
                    timeHorizon === th.id
                      ? 'bg-amber-600 text-white shadow-sm ring-1 ring-amber-400/50'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  title={th.desc}
                >
                  {th.label}
                </button>
              ))}

              {/* Auto-Play Temporal Simulation Button */}
              <button
                onClick={() => setIsPlayingSimulation(!isPlayingSimulation)}
                className={`ml-1 px-2 py-0.5 rounded font-bold flex items-center space-x-1 transition cursor-pointer ${
                  isPlayingSimulation
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'bg-slate-800 text-slate-300 hover:text-white'
                }`}
                title="Automatically advance through 24-hour flood propagation cycle"
              >
                {isPlayingSimulation ? <Pause className="w-2.5 h-2.5" /> : <Play className="w-2.5 h-2.5" />}
                <span>{isPlayingSimulation ? 'Pause' : 'Loop'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Row B: 1-Click Layer Quick Toggles Dock */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-800/80 text-[10px]">
          <span className="text-slate-400 font-bold uppercase text-[9px] flex items-center space-x-1">
            <Filter className="w-3 h-3 text-cyan-400" />
            <span>Map Layers:</span>
          </span>

          <div className="flex flex-wrap items-center gap-1">
            {/* Live GPS Radar & Trajectory */}
            <button
              onClick={() => setShowLiveUserRadar(!showLiveUserRadar)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer flex items-center space-x-1 ${
                showLiveUserRadar
                  ? 'bg-sky-950 text-sky-300 border-sky-500 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
              title="Toggle Live GPS Radar location beacon and shelter escape trajectory"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${showLiveUserRadar ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              <span>📍 Live GPS Radar</span>
            </button>

            {/* Flood Inundation Contours */}
            <button
              onClick={() => setShowInundationPolygons(!showInundationPolygons)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showInundationPolygons
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              🌊 Flood Contours
            </button>

            {/* River Channels & Flow */}
            <button
              onClick={() => setShowRiverNetwork(!showRiverNetwork)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showRiverNetwork
                  ? 'bg-sky-950 text-sky-300 border-sky-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              🏞️ Rivers &amp; Flow
            </button>

            {/* CWC Hydro Gauges */}
            <button
              onClick={() => setShowHydroGauges(!showHydroGauges)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showHydroGauges
                  ? 'bg-blue-950 text-blue-300 border-blue-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              📊 CWC Gauges ({hydroGauges.length})
            </button>

            {/* Sentinel-1 SAR Satellite Mask */}
            <button
              onClick={() => setShowSarRadar(!showSarRadar)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showSarRadar
                  ? 'bg-purple-950 text-purple-300 border-purple-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              🛰️ Sentinel-1 SAR
            </button>

            {/* Submerged Road Points */}
            <button
              onClick={() => setShowSubmergedRoads(!showSubmergedRoads)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showSubmergedRoads
                  ? 'bg-rose-950 text-rose-300 border-rose-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              ⛔ Road Submersion
            </button>

            {/* Critical Infrastructure */}
            <button
              onClick={() => setShowHighRiskInfra(!showHighRiskInfra)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showHighRiskInfra
                  ? 'bg-amber-950 text-amber-300 border-amber-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              ⚡ Infrastructure ({infraAssets.length})
            </button>

            {/* Evacuation Routes */}
            <button
              onClick={() => setShowRoutes(!showRoutes)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                showRoutes
                  ? 'bg-emerald-950 text-emerald-300 border-emerald-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              🛣️ Evac Routes ({routes.length})
            </button>

            {/* Traffic Bottlenecks */}
            <button
              onClick={() => {
                const nextVal = !isTrafficDensityActive;
                setIsTrafficDensityActive(nextVal);
                if (onToggleTrafficDensityHeatmap) onToggleTrafficDensityHeatmap(nextVal);
              }}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                isTrafficDensityActive
                  ? 'bg-orange-950 text-orange-300 border-orange-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              🚦 Traffic Choke Points
            </button>

            {/* Topography Vulnerability */}
            <button
              onClick={() => {
                const nextVal = !isVulnerabilityActive;
                setIsVulnerabilityActive(nextVal);
                if (onToggleVulnerabilityHeatmap) onToggleVulnerabilityHeatmap(nextVal);
              }}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer ${
                isVulnerabilityActive
                  ? 'bg-rose-950 text-rose-300 border-rose-600 shadow-sm'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}
            >
              ⛰️ Topography Catchment
            </button>

            {/* Spatial Probe / Crosshair Measure Tool */}
            <button
              onClick={() => setIsInspectModeActive(!isInspectModeActive)}
              className={`px-2 py-0.5 rounded border font-bold transition cursor-pointer flex items-center space-x-1 ${
                isInspectModeActive
                  ? 'bg-red-600 text-white border-red-400 ring-1 ring-red-500'
                  : 'bg-black text-zinc-400 border-zinc-800 hover:text-white'
              }`}
              title="Click anywhere on map to probe coordinates, elevation, and flood risk"
            >
              <Crosshair className="w-3 h-3" />
              <span>Probe Tool {isInspectModeActive ? '(ON)' : ''}</span>
            </button>
          </div>
        </div>

        {/* Row C: Quick Zone Teleport Chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto max-w-full pt-1 text-[10px]">
          <span className="text-zinc-400 font-bold shrink-0">Fly to Zone:</span>
          {zones.map((z) => {
            const isSelected = selectedZone?.id === z.id;
            return (
              <button
                key={z.id}
                onClick={() => {
                  mapInstanceRef.current?.flyTo([z.lat, z.lng], 15, { duration: 1.2 });
                  onSelectZone?.(z);
                }}
                className={`px-2 py-0.5 rounded border whitespace-nowrap transition cursor-pointer font-mono ${
                  isSelected
                    ? 'bg-zinc-900 text-red-400 border-red-500 font-bold ring-1 ring-red-500'
                    : 'bg-black text-zinc-300 border-zinc-800 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                {z.name.split(',')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. MAIN INTERACTIVE MAP VIEWPORT */}
      <div className={`relative w-full rounded-xl border border-zinc-800 overflow-hidden shadow-2xl ${
        isFullscreen ? 'flex-1 min-h-[500px]' : 'aspect-[16/9] min-h-[420px]'
      }`}>
        <div
          ref={mapContainerRef}
          className={`w-full h-full z-0 ${isInspectModeActive ? 'cursor-crosshair' : ''}`}
        />

        {/* Floating Quick Live Location / Radar Focus Widget */}
        <div className="absolute top-4 right-4 z-20 flex flex-col items-end gap-1.5">
          <button
            onClick={() => {
              liveLocation.requestLocation({ highAccuracy: true });
              liveLocation.centerMapOnUser();
            }}
            className="bg-black/95 hover:bg-zinc-900 border-2 border-red-500/80 text-white rounded-xl py-2 px-3 shadow-2xl backdrop-blur-md flex items-center space-x-2 font-mono text-xs cursor-pointer group transition active:scale-95"
            title="Focus map on verified browser GPS position & show nearest safe shelter trajectory"
          >
            <div className="relative flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping absolute" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 relative" />
            </div>
            <Crosshair className="w-3.5 h-3.5 text-red-400 group-hover:rotate-90 transition-transform" />
            <span className="font-bold text-zinc-100">
              {liveLocation.coords ? 'Live Location' : 'Locate Me (GPS)'}
            </span>
            {liveLocation.coords && (
              <span className="text-[10px] text-zinc-400 border-l border-zinc-700 pl-1.5 hidden sm:inline">
                ±{liveLocation.coords.accuracy}m
              </span>
            )}
          </button>
        </div>

        {/* Heat Radius Intensity Slider Floating Widget */}
        <div className="absolute bottom-4 right-4 z-20 bg-black/90 backdrop-blur-md border border-zinc-800 rounded-xl p-2.5 shadow-2xl font-mono text-xs max-w-xs space-y-1">
          <div className="flex justify-between items-center text-[10px] text-zinc-300 font-bold">
            <span className="flex items-center space-x-1">
              <Sliders className="w-3.5 h-3.5 text-red-400" />
              <span>Contour Dispersion:</span>
            </span>
            <span className="text-red-400">{radiusMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={radiusMultiplier}
            onChange={(e) => setRadiusMultiplier(Number(e.target.value))}
            className="w-full accent-red-500 cursor-pointer h-1.5 bg-zinc-800 rounded-lg"
          />
        </div>

        {/* Selected Zone Inspector Floating Callout with Window Controls */}
        {selectedZone && !isInspectorDismissed && (
          <div className={`absolute top-4 left-4 z-20 transition-all duration-200 ${
            isInspectorMinimized
              ? 'bg-black/95 border border-red-500/70 rounded-xl px-3 py-2 shadow-2xl backdrop-blur-md font-mono text-xs max-w-xs'
              : 'bg-black/95 border border-red-500/80 rounded-xl p-3 shadow-2xl backdrop-blur-md max-w-xs font-mono text-xs space-y-2'
          }`}>
            {/* Window Titlebar */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5 gap-2">
              <span className="text-[10px] text-red-400 uppercase font-bold flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                <span>ZONE INSPECTOR</span>
              </span>

              {/* Window Controls: Zone ID, Minimize (-), Cancel / Close (✕) */}
              <div className="flex items-center space-x-1">
                <span className="text-[10px] bg-zinc-900 px-1.5 py-0.5 rounded text-zinc-300 font-bold mr-1 border border-zinc-800">
                  {selectedZone.id}
                </span>

                {/* Window Minimize / Restore (-) */}
                <button
                  type="button"
                  onClick={() => setIsInspectorMinimized(!isInspectorMinimized)}
                  className="w-5 h-5 flex items-center justify-center rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition cursor-pointer border border-zinc-800"
                  title={isInspectorMinimized ? "Restore / Expand window" : "Minimize window (-)"}
                  aria-label={isInspectorMinimized ? "Restore Zone Inspector" : "Minimize Zone Inspector"}
                >
                  {isInspectorMinimized ? (
                    <Maximize2 className="w-2.5 h-2.5" />
                  ) : (
                    <Minus className="w-2.5 h-2.5" />
                  )}
                </button>

                {/* Window Cancel / Close (✕) */}
                <button
                  type="button"
                  onClick={() => {
                    setIsInspectorDismissed(true);
                    onSelectZone?.(null);
                  }}
                  className="w-5 h-5 flex items-center justify-center rounded bg-zinc-900 hover:bg-red-950 text-zinc-400 hover:text-red-400 transition cursor-pointer border border-zinc-800 hover:border-red-600/60"
                  title="Cancel & Dismiss window (✕)"
                  aria-label="Close Zone Inspector"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Window Content */}
            {!isInspectorMinimized ? (
              <>
                <div className="font-bold text-zinc-100 text-sm leading-tight">{selectedZone.name}</div>

                <div className="grid grid-cols-2 gap-2 bg-zinc-950 p-2 rounded-lg border border-zinc-800 text-[11px]">
                  <div>
                    <span className="text-[9px] text-zinc-500 block">DEPTH (+{timeHorizon})</span>
                    <span className="text-red-400 font-bold">{(selectedZone.predictedWaterDepth24h * timeDepthMultiplier).toFixed(2)}m</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-zinc-500 block">ELEVATION</span>
                    <span className="text-zinc-200 font-bold">{selectedZone.elevationMeters}m MSL</span>
                  </div>
                </div>

                <div className="text-[10px] text-zinc-400 flex items-center justify-between pt-1 border-t border-zinc-800">
                  <span>Pop: <strong className="text-zinc-200">{selectedZone.populationDensity.toLocaleString()}</strong></span>
                  <div className="flex items-center gap-1">
                    <span className="text-zinc-500 text-[9px]">Risk:</span>
                    <RiskIndicatorBadge
                      severity={selectedZone.riskLevel}
                      size="xs"
                      variant="solid"
                    />
                  </div>
                </div>
              </>
            ) : (
              <div className="text-[10px] text-zinc-400 flex items-center justify-between gap-2 pt-1">
                <span className="text-zinc-200 font-medium truncate max-w-[130px]">{selectedZone.name.split(',')[0]}</span>
                <span className="text-red-400 font-bold">{(selectedZone.predictedWaterDepth24h * timeDepthMultiplier).toFixed(2)}m</span>
                <button
                  type="button"
                  onClick={() => setIsInspectorMinimized(false)}
                  className="text-red-400 hover:underline text-[9px] cursor-pointer"
                >
                  Details
                </button>
              </div>
            )}
          </div>
        )}

        {/* Discreet Restore button if notification was closed but zone is still highlighted */}
        {isInspectorDismissed && selectedZone && (
          <button
            type="button"
            onClick={() => setIsInspectorDismissed(false)}
            className="absolute top-4 left-4 z-20 bg-black/90 hover:bg-zinc-900 border border-zinc-800 hover:border-red-500/60 text-zinc-400 hover:text-red-400 rounded-lg px-2.5 py-1.5 shadow-xl backdrop-blur-md font-mono text-[10px] flex items-center space-x-1.5 cursor-pointer transition"
            title="Restore Zone Inspector window"
          >
            <MapPin className="w-3 h-3 text-red-500" />
            <span>Show Zone Info ({selectedZone.id})</span>
          </button>
        )}

        {/* Spatial Probe Measurement Floating Callout (When clicked anywhere) */}
        {inspectedProbe && (
          <div className="absolute top-4 right-14 z-20 bg-black/95 border border-red-500/80 rounded-xl p-3 shadow-2xl backdrop-blur-md max-w-xs font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
              <span className="text-[10px] text-red-400 font-bold flex items-center space-x-1">
                <Crosshair className="w-3.5 h-3.5 text-red-500" />
                <span>COORDINATE PROBE</span>
              </span>
              <button
                type="button"
                onClick={() => setInspectedProbe(null)}
                className="w-5 h-5 flex items-center justify-center rounded bg-zinc-900 hover:bg-red-950 text-zinc-400 hover:text-red-400 transition cursor-pointer border border-zinc-800 hover:border-red-600/60"
                title="Cancel & Dismiss probe window (✕)"
                aria-label="Close Coordinate Probe window"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="text-[10px] text-slate-300 space-y-1">
              <div>Coordinates: <strong className="text-white">{inspectedProbe.lat}° N, {inspectedProbe.lng}° E</strong></div>
              <div>Estimated Depth: <strong className="text-red-400">{inspectedProbe.estimatedDepthM}m</strong></div>
              <div>Elevation: <strong className="text-cyan-400">{inspectedProbe.elevationM}m MSL</strong></div>
              <div>Nearest Sector: <strong className="text-slate-200">{inspectedProbe.nearestZoneName.split(',')[0]}</strong></div>
              <div>Distance to River: <strong className="text-amber-300">~{inspectedProbe.distanceToRiverM}m</strong></div>
            </div>
          </div>
        )}

        {/* Bottom Coordinates & Elevation HUD Status Strip */}
        <div className="absolute bottom-4 left-4 z-20 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-lg px-2.5 py-1 text-[10px] font-mono text-slate-300 flex items-center space-x-3 shadow-lg">
          <div className="flex items-center space-x-1">
            <Compass className="w-3 h-3 text-cyan-400" />
            <span>
              {cursorCoords ? `${cursorCoords.lat}° N, ${cursorCoords.lng}° E` : `${center.lat.toFixed(4)}° N, ${center.lng.toFixed(4)}° E`}
            </span>
          </div>
          <span className="text-slate-600">&bull;</span>
          <span>Zoom: <strong className="text-cyan-400">{currentZoomLevel}</strong></span>
          <span className="text-slate-600">&bull;</span>
          <span>Datum: <strong className="text-slate-200">WGS-84 / MSL</strong></span>
        </div>
      </div>

      {/* 4. SEVERITY SCALE FILTER BAR */}
      <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2 font-mono text-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
          <div className="flex items-center space-x-2 text-slate-400 text-[11px] font-bold">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <span>FILTER BY DEPTH SEVERITY (+{timeHorizon}):</span>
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
              All Sectors ({zones.length})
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
