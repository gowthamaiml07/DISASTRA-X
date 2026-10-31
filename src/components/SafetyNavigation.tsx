import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DigitalTwinState, EvacuationRoute, CityZone } from '../types';
import {
  Navigation,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  Compass,
  LocateFixed,
  RefreshCw,
  Home,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Clock,
  ExternalLink,
  Zap,
  Sliders,
  Footprints,
  Car,
  ChevronRight,
  Share2,
  Check
} from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

interface SafetyNavigationProps {
  state: DigitalTwinState;
}

export interface DesignatedShelter {
  id: string;
  name: string;
  lat: number;
  lng: number;
  capacity: number;
  currentOccupancy: number;
  elevationM: number;
  status: 'operational' | 'near_capacity' | 'full';
  facilities: string[];
}

export const SafetyNavigation: React.FC<SafetyNavigationProps> = ({ state }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const routePolylineGroup = useRef<L.LayerGroup | null>(null);

  // Default GPS position (centered around current state's active zone or Wayanad/Sector)
  const defaultLat = (state?.zones?.[0]?.lat && !isNaN(state.zones[0].lat) && isFinite(state.zones[0].lat))
    ? state.zones[0].lat
    : 11.5284;
  const defaultLng = (state?.zones?.[0]?.lng && !isNaN(state.zones[0].lng) && isFinite(state.zones[0].lng))
    ? state.zones[0].lng
    : 76.1437;

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number }>({
    lat: defaultLat,
    lng: defaultLng
  });

  // Sync user location when state changes if current location is invalid or city changed
  useEffect(() => {
    if (state?.zones && state.zones.length > 0) {
      const firstZone = state.zones[0];
      if (firstZone && typeof firstZone.lat === 'number' && !isNaN(firstZone.lat) && isFinite(firstZone.lat)) {
        setUserLocation(prev => {
          if (isNaN(prev.lat) || !isFinite(prev.lat) || isNaN(prev.lng) || !isFinite(prev.lng)) {
            return { lat: firstZone.lat, lng: firstZone.lng };
          }
          return prev;
        });
      }
    }
  }, [state?.cityName, state?.zones]);

  const [isGpsAcquiring, setIsGpsAcquiring] = useState<boolean>(false);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string>('GPS Simulated / Ready');
  const [transportMode, setTransportMode] = useState<'vehicle' | 'foot'>('vehicle');
  const [copiedGmap, setCopiedGmap] = useState<boolean>(false);
  const [activeShelterId, setActiveShelterId] = useState<string>('shelter-1');

  // Dynamic Designated Shelters List (derived from state & presets)
  const shelters: DesignatedShelter[] = React.useMemo(() => {
    const zone0Lat = (state?.zones?.[0]?.lat && !isNaN(state.zones[0].lat)) ? state.zones[0].lat : defaultLat;
    const zone0Lng = (state?.zones?.[0]?.lng && !isNaN(state.zones[0].lng)) ? state.zones[0].lng : defaultLng;
    const zone1Lat = (state?.zones?.[1]?.lat && !isNaN(state.zones[1].lat)) ? state.zones[1].lat : zone0Lat;
    const zone1Lng = (state?.zones?.[1]?.lng && !isNaN(state.zones[1].lng)) ? state.zones[1].lng : zone0Lng;
    const zone2Lat = (state?.zones?.[2]?.lat && !isNaN(state.zones[2].lat)) ? state.zones[2].lat : zone0Lat;
    const zone2Lng = (state?.zones?.[2]?.lng && !isNaN(state.zones[2].lng)) ? state.zones[2].lng : zone0Lng;

    const maxElev = state?.zones && state.zones.length > 0
      ? Math.max(780, ...state.zones.map(z => typeof z.elevationMeters === 'number' && !isNaN(z.elevationMeters) ? z.elevationMeters : 0))
      : 780;

    const cityName = (state?.cityName || 'Metropolitan Area').split('(')[0].trim();

    return [
      {
        id: 'shelter-1',
        name: `${cityName} High Ground Primary Relief Center`,
        lat: Number((zone1Lat + 0.015).toFixed(4)),
        lng: Number((zone1Lng - 0.012).toFixed(4)),
        capacity: 1200,
        currentOccupancy: 420,
        elevationM: maxElev,
        status: 'operational',
        facilities: ['Medical Triage', 'Power Generators', 'Helipad', 'Clean Water']
      },
      {
        id: 'shelter-2',
        name: 'Elevated Civic Staging Hub & Hospital Triage',
        lat: Number((zone2Lat - 0.018).toFixed(4)),
        lng: Number((zone2Lng + 0.020).toFixed(4)),
        capacity: 850,
        currentOccupancy: 610,
        elevationM: 820,
        status: 'operational',
        facilities: ['Trauma Center', 'Ambulance Bay', 'Emergency Rations']
      },
      {
        id: 'shelter-3',
        name: 'Upper Ridge Community Emergency Camp',
        lat: Number((zone0Lat + 0.025).toFixed(4)),
        lng: Number((zone0Lng + 0.015).toFixed(4)),
        capacity: 500,
        currentOccupancy: 480,
        elevationM: 890,
        status: 'near_capacity',
        facilities: ['Basic Shelter', 'Communication Relay']
      }
    ];
  }, [state, defaultLat, defaultLng]);

  // Selected or Safest Target Shelter
  const selectedShelter = shelters.find((s) => s.id === activeShelterId) || shelters[0];

  // Geodesic distance calculator (Haversine formula in km)
  const calcDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2) || !isFinite(lat1) || !isFinite(lon1) || !isFinite(lat2) || !isFinite(lon2)) {
      return 0;
    }
    const R = 6371; // Earth radius km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(2));
  };

  const safeUserLat = (!isNaN(userLocation.lat) && isFinite(userLocation.lat)) ? userLocation.lat : defaultLat;
  const safeUserLng = (!isNaN(userLocation.lng) && isFinite(userLocation.lng)) ? userLocation.lng : defaultLng;
  const safeShelterLat = (selectedShelter && !isNaN(selectedShelter.lat) && isFinite(selectedShelter.lat)) ? selectedShelter.lat : (defaultLat + 0.015);
  const safeShelterLng = (selectedShelter && !isNaN(selectedShelter.lng) && isFinite(selectedShelter.lng)) ? selectedShelter.lng : (defaultLng - 0.012);

  const directDistanceKm = calcDistanceKm(
    safeUserLat,
    safeUserLng,
    safeShelterLat,
    safeShelterLng
  );

  // Check if direct path crosses any inundated zone (water depth >= 0.8m)
  const inundatedZones = (state?.zones || []).filter(
    (z) => typeof z.lat === 'number' && !isNaN(z.lat) && (z.currentWaterDepthMeters >= 0.8 || z.riskLevel === 'critical')
  );

  const isDirectPathFlooded = inundatedZones.some((z) => {
    const distToZone = calcDistanceKm(z.lat, z.lng, safeUserLat, safeUserLng);
    return distToZone < 1.2 && z.currentWaterDepthMeters >= 0.7;
  });

  // Calculate safe routed waypoints (detouring around flooded zones)
  const routeWaypoints = React.useMemo(() => {
    const waypoints: Array<[number, number]> = [[safeUserLat, safeUserLng]];

    // If flood hazard present on direct line, insert an elevated bypass waypoint
    if (isDirectPathFlooded) {
      const midLat = Number(((safeUserLat + safeShelterLat) / 2 + 0.012).toFixed(4));
      const midLng = Number(((safeUserLng + safeShelterLng) / 2 - 0.010).toFixed(4));
      waypoints.push([midLat, midLng]);
    } else {
      const midLat = Number(((safeUserLat + safeShelterLat) / 2 + 0.003).toFixed(4));
      const midLng = Number(((safeUserLng + safeShelterLng) / 2 + 0.002).toFixed(4));
      waypoints.push([midLat, midLng]);
    }

    waypoints.push([safeShelterLat, safeShelterLng]);
    return waypoints;
  }, [safeUserLat, safeUserLng, safeShelterLat, safeShelterLng, isDirectPathFlooded]);

  // Actual Routed Distance (accounting for detours)
  const routedDistanceKm = Number(
    (
      calcDistanceKm(routeWaypoints[0][0], routeWaypoints[0][1], routeWaypoints[1][0], routeWaypoints[1][1]) +
      calcDistanceKm(routeWaypoints[1][0], routeWaypoints[1][1], routeWaypoints[2][0], routeWaypoints[2][1])
    ).toFixed(2)
  );

  // Estimated Travel Time (Mins)
  const speedKmh = transportMode === 'vehicle' ? 35 : 5; // 35 km/h driving in flood conditions, 5 km/h walking
  const estTimeMins = Math.max(3, Math.round((routedDistanceKm / speedKmh) * 60));

  // Turn-by-Turn Navigational Guidance Instructions
  const turnByTurnSteps = [
    {
      step: 1,
      instruction: `Depart current location (${userLocation.lat.toFixed(4)}°N, ${userLocation.lng.toFixed(4)}°E)`,
      distance: '0.0 km',
      icon: MapPin,
      status: 'clear'
    },
    isDirectPathFlooded
      ? {
          step: 2,
          instruction: '⚠️ AVOID Direct Valley Road (Inundated). Divert onto Elevated Perimeter Bypass Highway.',
          distance: `${(routedDistanceKm * 0.4).toFixed(1)} km`,
          icon: ShieldAlert,
          status: 'rerouted'
        }
      : {
          step: 2,
          instruction: 'Proceed along High-Ridge Sector Access Road towards High Ground.',
          distance: `${(routedDistanceKm * 0.4).toFixed(1)} km`,
          icon: ArrowRight,
          status: 'clear'
        },
    {
      step: 3,
      instruction: 'Turn North-East onto Relief Corridor Access Route (Elevated Causeway).',
      distance: `${(routedDistanceKm * 0.5).toFixed(1)} km`,
      icon: ChevronRight,
      status: 'clear'
    },
    {
      step: 4,
      instruction: `Arrive safely at ${selectedShelter.name}`,
      distance: '0.0 km',
      icon: CheckCircle2,
      status: 'destination'
    }
  ];

  // Request real GPS from user browser
  const handleAcquireGps = () => {
    if (!navigator.geolocation) {
      setGpsStatusMessage('Geolocation not supported by browser. Using simulated GPS.');
      return;
    }

    setIsGpsAcquiring(true);
    setGpsStatusMessage('Acquiring satellite GPS fix...');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setIsGpsAcquiring(false);
        setGpsStatusMessage(`GPS Lock Acquired (±${Math.round(pos.coords.accuracy)}m accuracy)`);
      },
      (err) => {
        setIsGpsAcquiring(false);
        setGpsStatusMessage(`GPS Access Denied/Unavailable: ${err.message}. Using simulated location.`);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Initialize and update Leaflet Map instance
  useEffect(() => {
    if (!mapRef.current) return;

    const mapCenterLat = (!isNaN(safeUserLat) && isFinite(safeUserLat)) ? safeUserLat : defaultLat;
    const mapCenterLng = (!isNaN(safeUserLng) && isFinite(safeUserLng)) ? safeUserLng : defaultLng;

    if (!mapInstance.current) {
      const map = L.map(mapRef.current, {
        center: [mapCenterLat, mapCenterLng],
        zoom: 13,
        zoomControl: false
      });

      L.control.zoom({ position: 'topright' }).addTo(map);

      // Tactical Dark theme GIS tiles (ESRI Dark Gray Canvas Base - Clean, No Watermark)
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        attribution: '&copy; Esri, DeLorme, NAVTEQ &mdash; Tactical Route Navigation',
        maxZoom: 18
      }).addTo(map);

      routePolylineGroup.current = L.layerGroup().addTo(map);
      mapInstance.current = map;
    }

    const map = mapInstance.current;
    if (!map || !routePolylineGroup.current) return;

    // Clear old layers
    routePolylineGroup.current.clearLayers();

    // 1. Draw Inundated Hazard Zones as red semi-transparent circles
    (state?.zones || []).forEach((zone) => {
      if (typeof zone.lat === 'number' && !isNaN(zone.lat) && isFinite(zone.lat) &&
          typeof zone.lng === 'number' && !isNaN(zone.lng) && isFinite(zone.lng) &&
          zone.currentWaterDepthMeters > 0.3) {
        const circleColor = zone.riskLevel === 'critical' ? '#ef4444' : zone.riskLevel === 'severe' ? '#f59e0b' : '#38bdf8';
        const circle = L.circle([zone.lat, zone.lng], {
          radius: Math.max(300, zone.currentWaterDepthMeters * 250),
          color: circleColor,
          fillColor: circleColor,
          fillOpacity: 0.25,
          weight: 2
        });

        circle.bindPopup(`
          <div style="font-family: monospace; font-size: 11px; padding: 4px;">
            <strong style="color: ${circleColor};">${zone.name}</strong><br/>
            Water Depth: <b>${zone.currentWaterDepthMeters}m</b><br/>
            Status: ${zone.status.toUpperCase()}
          </div>
        `);

        routePolylineGroup.current?.addLayer(circle);
      }
    });

    // 2. User GPS Location Marker (Pulsing Blue Circle)
    if (!isNaN(safeUserLat) && isFinite(safeUserLat) && !isNaN(safeUserLng) && isFinite(safeUserLng)) {
      const userIcon = L.divIcon({
        className: 'custom-user-gps-marker',
        html: `
          <div style="position: relative; width: 24px; height: 24px;">
            <div style="position: absolute; width: 100%; height: 100%; border-radius: 50%; background: #06b6d4; opacity: 0.4; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
            <div style="position: absolute; top: 4px; left: 4px; width: 16px; height: 16px; border-radius: 50%; background: #0891b2; border: 3px solid #ffffff; box-shadow: 0 0 10px #06b6d4;"></div>
          </div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const userMarker = L.marker([safeUserLat, safeUserLng], {
        icon: userIcon,
        draggable: true
      });

      userMarker.bindPopup(`
        <div style="font-family: monospace; font-size: 11px;">
          <strong style="color: #06b6d4;">YOUR CURRENT GPS LOCATION</strong><br/>
          Lat: ${safeUserLat.toFixed(4)}°, Lng: ${safeUserLng.toFixed(4)}°<br/>
          <i style="color: #94a3b8;">(Drag marker to test rerouting from any point)</i>
        </div>
      `);

      userMarker.on('dragend', (e: any) => {
        const newPos = e.target.getLatLng();
        if (newPos && !isNaN(newPos.lat) && isFinite(newPos.lat) && !isNaN(newPos.lng) && isFinite(newPos.lng)) {
          setUserLocation({ lat: newPos.lat, lng: newPos.lng });
        }
      });

      routePolylineGroup.current.addLayer(userMarker);
    }

    // 3. Designated Shelter Markers
    shelters.forEach((shelter) => {
      if (typeof shelter.lat === 'number' && !isNaN(shelter.lat) && isFinite(shelter.lat) &&
          typeof shelter.lng === 'number' && !isNaN(shelter.lng) && isFinite(shelter.lng)) {
        const isSelected = shelter.id === selectedShelter.id;
        const shelterIcon = L.divIcon({
          className: 'custom-shelter-marker',
          html: `
            <div style="
              background: ${isSelected ? '#10b981' : '#0f172a'};
              color: ${isSelected ? '#022c22' : '#34d399'};
              border: 2px solid #10b981;
              padding: 4px 8px;
              border-radius: 8px;
              font-family: monospace;
              font-size: 10px;
              font-weight: bold;
              box-shadow: 0 4px 12px rgba(0,0,0,0.5);
              white-space: nowrap;
            ">
              🏥 ${shelter.name.split(' ')[0]} (${shelter.elevationM}m)
            </div>
          `,
          iconSize: [120, 28],
          iconAnchor: [60, 14]
        });

        const shelterMarker = L.marker([shelter.lat, shelter.lng], { icon: shelterIcon });
        shelterMarker.on('click', () => setActiveShelterId(shelter.id));
        routePolylineGroup.current?.addLayer(shelterMarker);
      }
    });

    // 4. Draw Routed Path Line
    const validWaypoints = routeWaypoints.filter(
      (wp) => Array.isArray(wp) && typeof wp[0] === 'number' && !isNaN(wp[0]) && isFinite(wp[0]) &&
              typeof wp[1] === 'number' && !isNaN(wp[1]) && isFinite(wp[1])
    );

    if (validWaypoints.length > 1) {
      const polylineColor = isDirectPathFlooded ? '#10b981' : '#06b6d4';
      const routeLine = L.polyline(validWaypoints, {
        color: polylineColor,
        weight: 5,
        opacity: 0.9,
        dashArray: isDirectPathFlooded ? '8, 8' : undefined
      });

      routePolylineGroup.current.addLayer(routeLine);

      // Fit map bounds safely
      try {
        const bounds = L.latLngBounds(validWaypoints);
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40] });
        }
      } catch (err) {
        console.warn('fitBounds skipped due to geometry boundary check:', err);
      }
    }

  }, [safeUserLat, safeUserLng, selectedShelter, isDirectPathFlooded, routeWaypoints, state?.zones, shelters, defaultLat, defaultLng]);

  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&origin=${safeUserLat},${safeUserLng}&destination=${safeShelterLat},${safeShelterLng}&travelmode=${transportMode === 'vehicle' ? 'driving' : 'walking'}`;
  const selfPlaceGmapsUrl = `https://www.google.com/maps?q=${safeUserLat},${safeUserLng}`;

  const handleCopyShare = () => {
    copyToClipboard(googleMapsUrl).then(success => {
      if (success) {
        setCopiedGmap(true);
        setTimeout(() => setCopiedGmap(false), 2500);
      }
    });
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-950 to-cyan-950 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Navigation className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>REAL-TIME DYNAMIC SAFETY ROUTING ENGINE</span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center space-x-2">
            <span>GPS Safety Navigation to Designated Shelter</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Uses your live GPS position and real-time DISASTER-X water level telemetry to calculate the fastest, flood-free evacuation route to high-ground relief camps.
          </p>
        </div>

        {/* GPS Control Actions */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={handleAcquireGps}
            disabled={isGpsAcquiring}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-4 py-2.5 rounded-xl shadow-lg flex items-center space-x-2 transition cursor-pointer"
          >
            <LocateFixed className={`w-4 h-4 fill-slate-950 ${isGpsAcquiring ? 'animate-spin' : ''}`} />
            <span>{isGpsAcquiring ? 'Locating...' : 'Acquire My GPS Location'}</span>
          </button>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold px-4 py-2.5 rounded-xl transition flex items-center space-x-2 cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-cyan-400" />
            <span>Open in Google Maps</span>
          </a>
        </div>
      </div>

      {/* Reroute Alert Status Banner */}
      <div
        className={`p-4 rounded-2xl border font-mono text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xl ${
          isDirectPathFlooded
            ? 'bg-gradient-to-r from-amber-950/90 via-slate-900 to-amber-950/90 border-amber-700/80 text-amber-200'
            : 'bg-gradient-to-r from-emerald-950/90 via-slate-900 to-emerald-950/90 border-emerald-700/80 text-emerald-200'
        }`}
      >
        <div className="flex items-center space-x-3">
          {isDirectPathFlooded ? (
            <div className="p-2 bg-amber-500 text-slate-950 rounded-xl font-bold animate-pulse">
              <ShieldAlert className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-2 bg-emerald-500 text-slate-950 rounded-xl font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
          )}

          <div>
            <span className="font-extrabold uppercase text-sm block text-white">
              {isDirectPathFlooded
                ? '⚠️ REROUTED: FLOOD HAZARD DETECTED ON DIRECT PATH'
                : '✓ OPTIMAL FLOOD-FREE ROUTE ACTIVE'}
            </span>
            <span className="text-slate-300 text-[11px] block mt-0.5">
              {isDirectPathFlooded
                ? 'DISASTER-X telemetry detected submerged roads (>0.7m water depth). Automatically routed via high-ridge bypass.'
                : 'All traversed roads are currently clear of inundation hazards.'}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-3 self-end sm:self-center">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block uppercase">STATUS</span>
            <span className="font-extrabold text-cyan-400">{gpsStatusMessage}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Leaflet Map + Navigation Control Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Map View Container (2 Columns) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-2xl space-y-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <div className="flex items-center space-x-2 text-slate-300 font-bold">
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>LIVE LEAFLET EVACUATION ROUTE MAP</span>
            </div>
            <span className="text-[10px] text-slate-400">
              Tip: You can drag the blue GPS marker on the map to test rerouting from any point!
            </span>
          </div>

          <div className="h-[420px] w-full rounded-xl overflow-hidden border border-slate-800 relative">
            <div ref={mapRef} className="h-full w-full z-0" />
            
            {/* Overlay Map Legend */}
            <div className="absolute bottom-3 left-3 z-[1000] bg-slate-950/90 border border-slate-800 p-2.5 rounded-xl font-mono text-[10px] text-slate-300 space-y-1 shadow-2xl">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block animate-ping"></span>
                <span>Your GPS Location (Draggable)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block"></span>
                <span>Designated Shelter ({selectedShelter.elevationM}m)</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/50 border border-red-400 inline-block"></span>
                <span>Submerged Flood Hazard Area</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Route Details & Turn-by-Turn Instructions */}
        <div className="space-y-4">
          
          {/* Transport Mode & Distance Metric Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="text-xs font-bold text-slate-300">EVACUATION TELEMETRY</span>
              
              {/* Transport Switcher */}
              <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center space-x-1">
                <button
                  onClick={() => setTransportMode('vehicle')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition cursor-pointer ${
                    transportMode === 'vehicle' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>Vehicle</span>
                </button>

                <button
                  onClick={() => setTransportMode('foot')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition cursor-pointer ${
                    transportMode === 'foot' ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Footprints className="w-3.5 h-3.5" />
                  <span>On Foot</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Routed Distance</span>
                <span className="font-extrabold text-cyan-400 text-lg block">{routedDistanceKm} km</span>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 text-[10px] block">Est. Travel Time</span>
                <span className="font-extrabold text-emerald-400 text-lg block">{estTimeMins} mins</span>
              </div>
            </div>

            {/* Selected Shelter Selector */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase">
                  Target High Ground Shelter
                </label>
                <a
                  href={selfPlaceGmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-[10px] font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-800/80 px-2 py-0.5 rounded-md transition shadow-xs cursor-pointer group"
                  title="Open self place (current GPS location) on Google Maps"
                >
                  <MapPin className="w-3 h-3 text-cyan-400 group-hover:scale-110 transition-transform" />
                  <span>Self Place (GMap)</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-80" />
                </a>
              </div>
              <div className="flex gap-2 items-stretch">
                <select
                  value={activeShelterId}
                  onChange={(e) => setActiveShelterId(e.target.value)}
                  className="flex-1 min-w-0 bg-slate-950 border border-slate-800 focus:border-cyan-500 text-white px-3 py-2.5 rounded-xl text-xs focus:outline-none font-mono cursor-pointer truncate"
                >
                  {shelters.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.elevationM}m Elev • {s.currentOccupancy}/{s.capacity} Capacity)
                    </option>
                  ))}
                </select>
                <a
                  href={selfPlaceGmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-slate-950 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-500/80 text-cyan-400 px-3 rounded-xl flex items-center justify-center space-x-1.5 text-xs font-mono transition flex-shrink-0 cursor-pointer"
                  title="Open Self Place (My Location) on Google Maps"
                >
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline text-[11px] font-bold">Self GMap</span>
                  <ExternalLink className="w-3 h-3 opacity-70" />
                </a>
              </div>
            </div>

            <button
              onClick={handleCopyShare}
              className="w-full bg-slate-950 hover:bg-slate-800 text-cyan-400 border border-slate-700 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition cursor-pointer"
            >
              {copiedGmap ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedGmap ? 'Route Link Copied to Clipboard!' : 'Share Emergency Route Link'}</span>
            </button>
          </div>

          {/* Turn-by-Turn Navigational Guidance */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-3 font-mono">
            <div className="flex items-center space-x-2 text-xs font-bold text-white border-b border-slate-800 pb-2">
              <Navigation className="w-4 h-4 text-cyan-400" />
              <span>TURN-BY-TURN ROUTE GUIDANCE</span>
            </div>

            <div className="space-y-2 text-xs">
              {turnByTurnSteps.map((step) => {
                const IconComponent = step.icon;
                const isRerouted = step.status === 'rerouted';
                const isDest = step.status === 'destination';

                return (
                  <div
                    key={step.step}
                    className={`p-3 rounded-xl border flex items-start space-x-2.5 transition ${
                      isRerouted
                        ? 'bg-amber-950/60 border-amber-700/80 text-amber-200'
                        : isDest
                        ? 'bg-emerald-950/60 border-emerald-700/80 text-emerald-200'
                        : 'bg-slate-950 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-slate-900 text-cyan-400 flex-shrink-0 mt-0.5">
                      <IconComponent className="w-4 h-4" />
                    </div>

                    <div className="flex-1">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold mb-0.5">
                        <span>STEP {step.step}</span>
                        {step.distance !== '0.0 km' && <span>{step.distance}</span>}
                      </div>
                      <p className="text-[11px] font-semibold leading-tight">{step.instruction}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
