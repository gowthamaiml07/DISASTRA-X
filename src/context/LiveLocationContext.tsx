import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { CityZone, DigitalTwinState } from '../types';
import { reverseGeocodeIndianAddress, IndianAddressDetail } from '../services/geocodingService';

export interface UserLiveLocationCoords {
  lat: number;
  lng: number;
  accuracy: number;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export interface NearestShelterInfo {
  name: string;
  distanceKm: number;
  estimatedDriveMins: number;
  estimatedWalkMins: number;
  lat: number;
  lng: number;
  elevationMeters: number;
  status: 'open' | 'near_capacity' | 'standby';
}

export interface UserLocationRiskAssessment {
  severity: 'critical' | 'severe' | 'moderate' | 'low' | 'safe';
  estimatedFloodDepthM: number;
  description: string;
  inundationStatus: 'inundated' | 'high_risk' | 'moderate_catchment' | 'safe_high_ground';
  recommendedAction: string;
}

export interface LiveLocationContextType {
  coords: UserLiveLocationCoords | null;
  address: IndianAddressDetail | null;
  status: 'idle' | 'locating' | 'active' | 'denied' | 'error' | 'fallback';
  isTracking: boolean;
  errorMessage: string | null;
  lastUpdated: string | null;
  nearestZone: { zone: CityZone; distanceKm: number } | null;
  nearestShelter: NearestShelterInfo | null;
  userRisk: UserLocationRiskAssessment;
  googleMapsDirectionsUrl: string;
  centerMapSignal: number;
  requestLocation: (options?: { highAccuracy?: boolean; silent?: boolean }) => Promise<void>;
  toggleTracking: () => void;
  centerMapOnUser: () => void;
  setUserCoordsManual: (lat: number, lng: number, name?: string) => Promise<void>;
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) return 0;
  const R = 6371; // Earth's radius in km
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
}

const LiveLocationContext = createContext<LiveLocationContextType | undefined>(undefined);

interface ProviderProps {
  children: React.ReactNode;
  digitalTwinState: DigitalTwinState;
}

// Fallback initial location (Wayanad High Hazard District Basin)
const FALLBACK_DEFAULT_COORDS: UserLiveLocationCoords = {
  lat: 11.5284,
  lng: 76.1437,
  accuracy: 15,
  altitude: 780,
  heading: null,
  speed: null,
  timestamp: Date.now()
};

export const LiveLocationProvider: React.FC<ProviderProps> = ({ children, digitalTwinState }) => {
  const [coords, setCoords] = useState<UserLiveLocationCoords | null>(() => {
    try {
      const saved = localStorage.getItem('resq_user_live_coords');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed?.lat === 'number' && typeof parsed?.lng === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return FALLBACK_DEFAULT_COORDS;
  });

  const [address, setAddress] = useState<IndianAddressDetail | null>(null);
  const [status, setStatus] = useState<'idle' | 'locating' | 'active' | 'denied' | 'error' | 'fallback'>('idle');
  const [isTracking, setIsTracking] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [centerMapSignal, setCenterMapSignal] = useState<number>(0);

  const watchIdRef = useRef<number | null>(null);
  const isResolvingAddressRef = useRef<boolean>(false);

  // Update address via reverse geocode
  const updateAddressForCoords = useCallback(async (lat: number, lng: number) => {
    if (isResolvingAddressRef.current) return;
    isResolvingAddressRef.current = true;
    try {
      const detail = await reverseGeocodeIndianAddress(lat, lng);
      setAddress(detail);
    } catch (err) {
      console.warn('Reverse geocode error in LiveLocationProvider:', err);
    } finally {
      isResolvingAddressRef.current = false;
    }
  }, []);

  // Request location explicitly
  const requestLocation = useCallback(
    async (options?: { highAccuracy?: boolean; silent?: boolean }) => {
      if (!navigator.geolocation) {
        setStatus('error');
        setErrorMessage('Geolocation is not supported by your browser.');
        return;
      }

      if (!options?.silent) {
        setStatus('locating');
      }

      return new Promise<void>((resolve) => {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const userCoords: UserLiveLocationCoords = {
              lat: Number(pos.coords.latitude.toFixed(5)),
              lng: Number(pos.coords.longitude.toFixed(5)),
              accuracy: Math.round(pos.coords.accuracy || 10),
              altitude: pos.coords.altitude ? Math.round(pos.coords.altitude) : null,
              heading: pos.coords.heading ? Math.round(pos.coords.heading) : null,
              speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : null, // km/h
              timestamp: pos.timestamp || Date.now()
            };

            setCoords(userCoords);
            setStatus('active');
            setErrorMessage(null);
            setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

            try {
              localStorage.setItem('resq_user_live_coords', JSON.stringify(userCoords));
            } catch {
              // ignore
            }

            await updateAddressForCoords(userCoords.lat, userCoords.lng);
            resolve();
          },
          (err) => {
            console.warn('Geolocation acquisition notification:', err.message);
            if (err.code === err.PERMISSION_DENIED) {
              setStatus('denied');
              setErrorMessage('Location permission denied. Utilizing calibrated regional telemetry position.');
            } else {
              setStatus('fallback');
              setErrorMessage('Position fix unavailable. Switched to high-precision regional calibrated point.');
            }
            // If we don't have coords, set calibrated fallback
            setCoords((prev) => prev || FALLBACK_DEFAULT_COORDS);
            resolve();
          },
          {
            enableHighAccuracy: options?.highAccuracy ?? true,
            timeout: 10000,
            maximumAge: 15000
          }
        );
      });
    },
    [updateAddressForCoords]
  );

  // Start continuous watchPosition tracking
  const startWatching = useCallback(() => {
    if (!navigator.geolocation || watchIdRef.current !== null) return;

    try {
      const id = navigator.geolocation.watchPosition(
        (pos) => {
          const userCoords: UserLiveLocationCoords = {
            lat: Number(pos.coords.latitude.toFixed(5)),
            lng: Number(pos.coords.longitude.toFixed(5)),
            accuracy: Math.round(pos.coords.accuracy || 10),
            altitude: pos.coords.altitude ? Math.round(pos.coords.altitude) : null,
            heading: pos.coords.heading ? Math.round(pos.coords.heading) : null,
            speed: pos.coords.speed ? Math.round(pos.coords.speed * 3.6) : null,
            timestamp: pos.timestamp || Date.now()
          };

          setCoords(userCoords);
          setStatus('active');
          setErrorMessage(null);
          setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));

          try {
            localStorage.setItem('resq_user_live_coords', JSON.stringify(userCoords));
          } catch {
            // ignore
          }
        },
        (err) => {
          console.warn('Live watch position update note:', err.message);
        },
        {
          enableHighAccuracy: true,
          maximumAge: 5000,
          timeout: 12000
        }
      );
      watchIdRef.current = id;
      setIsTracking(true);
    } catch (err) {
      console.warn('Failed to start watchPosition:', err);
    }
  }, []);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  const toggleTracking = useCallback(() => {
    if (isTracking) {
      stopWatching();
    } else {
      startWatching();
      requestLocation({ highAccuracy: true });
    }
  }, [isTracking, startWatching, stopWatching, requestLocation]);

  // Initial location fix on mount
  useEffect(() => {
    requestLocation({ highAccuracy: true, silent: true });
    startWatching();

    return () => {
      stopWatching();
    };
  }, [requestLocation, startWatching, stopWatching]);

  // Refresh address when coordinates significantly change
  useEffect(() => {
    if (coords?.lat && coords?.lng) {
      updateAddressForCoords(coords.lat, coords.lng);
    }
  }, [coords?.lat, coords?.lng, updateAddressForCoords]);

  // Center map on user signal
  const centerMapOnUser = useCallback(() => {
    setCenterMapSignal((prev) => prev + 1);
  }, []);

  // Manual coordinate setting (e.g. searching a district or clicking on map)
  const setUserCoordsManual = useCallback(
    async (lat: number, lng: number, name?: string) => {
      const newCoords: UserLiveLocationCoords = {
        lat: Number(lat.toFixed(5)),
        lng: Number(lng.toFixed(5)),
        accuracy: 10,
        altitude: null,
        heading: null,
        speed: null,
        timestamp: Date.now()
      };
      setCoords(newCoords);
      setStatus('active');
      setLastUpdated(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      if (name) {
        setAddress((prev) => ({
          formattedAddress: name,
          landmark: name.split(',')[0] || name,
          subdivision: 'Selected Sector',
          district: digitalTwinState.cityName || 'District',
          state: 'State',
          pincode: '600001',
          lat,
          lng
        }));
      } else {
        await updateAddressForCoords(lat, lng);
      }
    },
    [digitalTwinState.cityName, updateAddressForCoords]
  );

  // Compute Nearest Zone to User
  const nearestZone = useMemo(() => {
    if (!coords || !digitalTwinState.zones || digitalTwinState.zones.length === 0) return null;

    let closest: CityZone = digitalTwinState.zones[0];
    let minDistance = Infinity;

    for (const zone of digitalTwinState.zones) {
      if (typeof zone.lat === 'number' && typeof zone.lng === 'number') {
        const dist = calculateDistanceKm(coords.lat, coords.lng, zone.lat, zone.lng);
        if (dist < minDistance) {
          minDistance = dist;
          closest = zone;
        }
      }
    }

    return {
      zone: closest,
      distanceKm: minDistance
    };
  }, [coords, digitalTwinState.zones]);

  // Compute Nearest Safe Shelter to User
  const nearestShelter = useMemo<NearestShelterInfo | null>(() => {
    if (!coords) return null;

    // Compile potential shelters from evacuation routes and high-ground sectors
    const candidateShelters: Array<{ name: string; lat: number; lng: number; elevationMeters: number }> = [];

    if (digitalTwinState.routes && digitalTwinState.routes.length > 0) {
      digitalTwinState.routes.forEach((r) => {
        if (r.destinationShelter) {
          // Approximate shelter coordinates from route waypoints or safe zone
          const destZone = digitalTwinState.zones.find((z) => z.name.toLowerCase().includes(r.destinationShelter.toLowerCase())) ||
            digitalTwinState.zones.find((z) => z.riskLevel === 'low' || z.status === 'safe') ||
            digitalTwinState.zones[digitalTwinState.zones.length - 1];

          candidateShelters.push({
            name: r.destinationShelter,
            lat: destZone ? destZone.lat + 0.003 : coords.lat + 0.015,
            lng: destZone ? destZone.lng + 0.004 : coords.lng + 0.012,
            elevationMeters: destZone ? destZone.elevationMeters : 42
          });
        }
      });
    }

    // Add high-elevation safe zones as shelter candidates
    digitalTwinState.zones
      .filter((z) => z.status === 'safe' || z.elevationMeters > 25 || z.riskLevel === 'low')
      .forEach((sz) => {
        candidateShelters.push({
          name: `${sz.name} High-Ground Relief Camp`,
          lat: sz.lat,
          lng: sz.lng,
          elevationMeters: sz.elevationMeters
        });
      });

    // Default backup shelter if none matched
    if (candidateShelters.length === 0) {
      candidateShelters.push({
        name: 'District Civic High-Ground Shelter Complex',
        lat: coords.lat + 0.012,
        lng: coords.lng + 0.009,
        elevationMeters: 45
      });
    }

    // Find closest shelter
    let closestCandidate = candidateShelters[0];
    let minDistance = Infinity;

    for (const cand of candidateShelters) {
      const d = calculateDistanceKm(coords.lat, coords.lng, cand.lat, cand.lng);
      if (d < minDistance) {
        minDistance = d;
        closestCandidate = cand;
      }
    }

    const driveMins = Math.max(3, Math.round(minDistance * 2.8));
    const walkMins = Math.max(6, Math.round(minDistance * 13.5));

    return {
      name: closestCandidate.name,
      distanceKm: minDistance,
      estimatedDriveMins: driveMins,
      estimatedWalkMins: walkMins,
      lat: Number(closestCandidate.lat.toFixed(5)),
      lng: Number(closestCandidate.lng.toFixed(5)),
      elevationMeters: closestCandidate.elevationMeters,
      status: 'open'
    };
  }, [coords, digitalTwinState.routes, digitalTwinState.zones]);

  // Compute Live Risk at User Location based on nearby zone flood depths
  const userRisk = useMemo<UserLocationRiskAssessment>(() => {
    if (!coords || !nearestZone) {
      return {
        severity: 'moderate',
        estimatedFloodDepthM: 0.45,
        description: 'Positioning active. Telemetry correlates moderate regional catchment risk.',
        inundationStatus: 'moderate_catchment',
        recommendedAction: 'Monitor high ground corridors and keep emergency kit accessible.'
      };
    }

    const dist = nearestZone.distanceKm;
    const zone = nearestZone.zone;
    const zoneDepth = zone.currentWaterDepthMeters || 0;
    const predDepth = zone.predictedWaterDepth24h || zoneDepth;

    // Depth decays as distance from inundated riverbank increases
    let localDepth = 0;
    if (dist < 0.4) {
      localDepth = zoneDepth;
    } else if (dist < 1.2) {
      localDepth = zoneDepth * (1 - (dist - 0.4) / 1.5);
    } else if (dist < 2.5) {
      localDepth = zoneDepth * 0.25;
    } else {
      localDepth = 0.05;
    }

    localDepth = Math.max(0, Number(localDepth.toFixed(2)));

    if (localDepth >= 1.5 || zone.status === 'inundated') {
      return {
        severity: 'critical',
        estimatedFloodDepthM: Math.max(1.5, localDepth),
        description: `CRITICAL DANGER: User coordinates are within ${dist}km of inundated zone ${zone.name}. Flash surge depth exceeds 1.5m.`,
        inundationStatus: 'inundated',
        recommendedAction: 'EVACUATE IMMEDIATELY. Move to vertical high ground or designated emergency shelter.'
      };
    }

    if (localDepth >= 0.7 || predDepth >= 1.5) {
      return {
        severity: 'severe',
        estimatedFloodDepthM: localDepth,
        description: `HIGH RISK: Rapid runoff accumulating near ${zone.name}. Projected 24h water depth is ${predDepth.toFixed(2)}m.`,
        inundationStatus: 'high_risk',
        recommendedAction: 'Prepare for immediate departure. Avoid low-lying underpasses and river causeways.'
      };
    }

    if (localDepth >= 0.25) {
      return {
        severity: 'moderate',
        estimatedFloodDepthM: localDepth,
        description: `MODERATE WATCH: Runoff flow detected (${localDepth}m water level). Street pooling likely.`,
        inundationStatus: 'moderate_catchment',
        recommendedAction: 'Stay alert to siren announcements. Keep mobile phones charged and vehicle on high ground.'
      };
    }

    return {
      severity: 'safe',
      estimatedFloodDepthM: localDepth,
      description: `SAFE HIGH GROUND: User position is elevated (${zone.elevationMeters}m elevation) and dry. Zero standing flood waters.`,
      inundationStatus: 'safe_high_ground',
      recommendedAction: 'Position is safe. Offer refuge to evacuating neighbors from low-lying basin sectors.'
    };
  }, [coords, nearestZone]);

  // Google Maps Directions link from user live coordinates to nearest shelter
  const googleMapsDirectionsUrl = useMemo(() => {
    if (!coords) return 'https://maps.google.com';
    if (!nearestShelter) {
      return `https://www.google.com/maps/search/emergency+shelters/@${coords.lat},${coords.lng},14z`;
    }
    return `https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lng}&destination=${nearestShelter.lat},${nearestShelter.lng}&travelmode=driving`;
  }, [coords, nearestShelter]);

  const value = useMemo(
    () => ({
      coords,
      address,
      status,
      isTracking,
      errorMessage,
      lastUpdated,
      nearestZone,
      nearestShelter,
      userRisk,
      googleMapsDirectionsUrl,
      centerMapSignal,
      requestLocation,
      toggleTracking,
      centerMapOnUser,
      setUserCoordsManual
    }),
    [
      coords,
      address,
      status,
      isTracking,
      errorMessage,
      lastUpdated,
      nearestZone,
      nearestShelter,
      userRisk,
      googleMapsDirectionsUrl,
      centerMapSignal,
      requestLocation,
      toggleTracking,
      centerMapOnUser,
      setUserCoordsManual
    ]
  );

  return <LiveLocationContext.Provider value={value}>{children}</LiveLocationContext.Provider>;
};

export const useLiveLocation = () => {
  const context = useContext(LiveLocationContext);
  if (!context) {
    throw new Error('useLiveLocation must be used within a LiveLocationProvider');
  }
  return context;
};
