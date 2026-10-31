import { CityZone, EvacuationRoute } from '../types';

export interface RiverSegment {
  id: string;
  name: string;
  type: 'main_stem' | 'tributary' | 'drainage_canal';
  points: [number, number][];
  currentWaterLevelM: number;
  dangerLevelM: number;
  velocityMps: number;
  dischargeCumecs: number;
  floodStatus: 'normal' | 'bankfull' | 'overflow_active' | 'catastrophic_breach';
}

export interface HydroGaugeStation {
  id: string;
  name: string;
  code: string;
  agency: 'CWC (Central Water Commission)' | 'USGS Hydro' | 'State Irrigation Dept';
  lat: number;
  lng: number;
  currentStageM: number;
  warningStageM: number;
  dangerStageM: number; // Highest Flood Level (HFL)
  dischargeM3s: number;
  trend: 'rising' | 'steady' | 'receding';
  recordedAt: string;
}

export interface InundationPolygonData {
  zoneId: string;
  zoneName: string;
  elevationM: number;
  depthM: number;
  corePolygon: [number, number][];
  fringePolygon: [number, number][];
  runoffPolygon: [number, number][];
  flowVectors: {
    origin: [number, number];
    angleDeg: number;
    velocityMps: number;
  }[];
}

export interface SarRadarExtent {
  id: string;
  satellite: 'Sentinel-1A SAR (C-Band Synthetic Aperture Radar)' | 'RISAT-1A SAR';
  passTime: string;
  radarBand: 'VV / VH Cross-Polarization';
  detectedWaterAreaKm2: number;
  confidencePercent: number;
  polygons: [number, number][][];
}

export interface SubmergedRoadSegment {
  id: string;
  roadName: string;
  lat: number;
  lng: number;
  waterDepthM: number;
  status: 'submerged_impassable' | 'shallow_caution' | 'passable';
  detourRouteName: string;
}

/**
 * Generates realistic organic inundation polygons along topographic elevation lines
 */
export function generateOrganicInundationPolygons(
  zones: CityZone[],
  effectiveDepthMultiplier: number = 1.0
): InundationPolygonData[] {
  return zones.map((zone, zIdx) => {
    const depth = zone.predictedWaterDepth24h * effectiveDepthMultiplier;
    const elevation = zone.elevationMeters;

    // Organic deformation: low-lying basins spread wider in direction of natural drainage
    const numVertices = 16;
    const corePolygon: [number, number][] = [];
    const fringePolygon: [number, number][] = [];
    const runoffPolygon: [number, number][] = [];

    // Base radius in degrees (~111km per deg, 0.001 deg ≈ 111m)
    const baseCoreRadius = Math.max(0.0015, Math.min(0.008, (depth * 0.0022) + (100 / Math.max(15, elevation)) * 0.0008));
    const baseFringeRadius = baseCoreRadius * 1.55;
    const baseRunoffRadius = baseCoreRadius * 2.1;

    for (let i = 0; i < numVertices; i++) {
      const angle = (i / numVertices) * Math.PI * 2;
      // Topographic harmonic perturbations (seed with zone idx and angle)
      const harmonic1 = Math.sin(angle * 3 + zIdx) * 0.28;
      const harmonic2 = Math.cos(angle * 5 + zIdx * 2) * 0.16;
      const valleyElongation = Math.sin(angle - 0.45) * 0.35; // Valley drainage slope factor

      const rCore = baseCoreRadius * (1 + harmonic1 + harmonic2 + valleyElongation);
      const rFringe = baseFringeRadius * (1 + harmonic1 * 0.8 + valleyElongation * 1.2);
      const rRunoff = baseRunoffRadius * (1 + harmonic1 * 0.6 + harmonic2 * 0.7);

      // Convert polar offsets to lat/lng
      corePolygon.push([
        Number((zone.lat + Math.sin(angle) * rCore).toFixed(5)),
        Number((zone.lng + (Math.cos(angle) * rCore) / Math.cos((zone.lat * Math.PI) / 180)).toFixed(5))
      ]);

      fringePolygon.push([
        Number((zone.lat + Math.sin(angle) * rFringe).toFixed(5)),
        Number((zone.lng + (Math.cos(angle) * rFringe) / Math.cos((zone.lat * Math.PI) / 180)).toFixed(5))
      ]);

      runoffPolygon.push([
        Number((zone.lat + Math.sin(angle) * rRunoff).toFixed(5)),
        Number((zone.lng + (Math.cos(angle) * rRunoff) / Math.cos((zone.lat * Math.PI) / 180)).toFixed(5))
      ]);
    }

    // Directional flow velocity vectors pointing down-gradient
    const flowVectors = [
      {
        origin: [zone.lat + 0.0015, zone.lng - 0.0012] as [number, number],
        angleDeg: 135,
        velocityMps: Number(Math.min(4.5, (depth * 0.85 + 0.6)).toFixed(1))
      },
      {
        origin: [zone.lat - 0.0018, zone.lng + 0.0022] as [number, number],
        angleDeg: 155,
        velocityMps: Number(Math.min(3.8, (depth * 0.72 + 0.4)).toFixed(1))
      }
    ];

    return {
      zoneId: zone.id,
      zoneName: zone.name,
      elevationM: elevation,
      depthM: depth,
      corePolygon,
      fringePolygon,
      runoffPolygon,
      flowVectors
    };
  });
}

/**
 * Builds regional river network polylines flowing from high-elevation catchment to basin outlet
 */
export function generateRiverNetwork(centerLat: number, centerLng: number): RiverSegment[] {
  return [
    {
      id: 'riv-main-stem',
      name: 'Chaliyar River Main Stem Corridor',
      type: 'main_stem',
      points: [
        [centerLat + 0.024, centerLng - 0.028],
        [centerLat + 0.016, centerLng - 0.021],
        [centerLat + 0.009, centerLng - 0.014],
        [centerLat + 0.003, centerLng - 0.008],
        [centerLat - 0.004, centerLng - 0.002],
        [centerLat - 0.011, centerLng + 0.005],
        [centerLat - 0.018, centerLng + 0.012],
        [centerLat - 0.026, centerLng + 0.019],
        [centerLat - 0.034, centerLng + 0.026]
      ],
      currentWaterLevelM: 104.2,
      dangerLevelM: 102.5,
      velocityMps: 3.4,
      dischargeCumecs: 1480,
      floodStatus: 'overflow_active'
    },
    {
      id: 'riv-chooralmala-trib',
      name: 'Chooralmala Mountain Torrent Tributary',
      type: 'tributary',
      points: [
        [centerLat + 0.028, centerLng + 0.005],
        [centerLat + 0.021, centerLng - 0.002],
        [centerLat + 0.012, centerLng - 0.007],
        [centerLat + 0.003, centerLng - 0.008] // Confluence with main stem
      ],
      currentWaterLevelM: 98.6,
      dangerLevelM: 96.0,
      velocityMps: 4.8,
      dischargeCumecs: 620,
      floodStatus: 'catastrophic_breach'
    },
    {
      id: 'riv-meppadi-canal',
      name: 'Meppadi High-Ground Bypass Drainage Canal',
      type: 'drainage_canal',
      points: [
        [centerLat - 0.004, centerLng - 0.002], // Offshoot from main stem
        [centerLat - 0.008, centerLng + 0.016],
        [centerLat - 0.014, centerLng + 0.024],
        [centerLat - 0.022, centerLng + 0.031]
      ],
      currentWaterLevelM: 84.1,
      dangerLevelM: 83.5,
      velocityMps: 2.1,
      dischargeCumecs: 290,
      floodStatus: 'bankfull'
    }
  ];
}

/**
 * Builds CWC / USGS Hydrological Sensor Gaging Stations
 */
export function generateHydrologicalGauges(centerLat: number, centerLng: number): HydroGaugeStation[] {
  return [
    {
      id: 'cwc-01',
      name: 'Chaliyar Basin Central Bridge Gauge',
      code: 'CWC-KL-CHAL-01',
      agency: 'CWC (Central Water Commission)',
      lat: Number((centerLat - 0.004).toFixed(4)),
      lng: Number((centerLng - 0.002).toFixed(4)),
      currentStageM: 104.2,
      warningStageM: 101.0,
      dangerStageM: 102.5,
      dischargeM3s: 1480,
      trend: 'rising',
      recordedAt: 'LIVE (3m ago)'
    },
    {
      id: 'cwc-02',
      name: 'Chooralmala Mountain Fluvial Inflow Station',
      code: 'CWC-KL-CHOR-02',
      agency: 'CWC (Central Water Commission)',
      lat: Number((centerLat + 0.012).toFixed(4)),
      lng: Number((centerLng - 0.007).toFixed(4)),
      currentStageM: 98.6,
      warningStageM: 94.5,
      dangerStageM: 96.0,
      dischargeM3s: 620,
      trend: 'rising',
      recordedAt: 'LIVE (2m ago)'
    },
    {
      id: 'cwc-03',
      name: 'Meppadi Downstream Outfall Barrage',
      code: 'CWC-KL-MEPP-03',
      agency: 'State Irrigation Dept',
      lat: Number((centerLat - 0.026).toFixed(4)),
      lng: Number((centerLng + 0.019).toFixed(4)),
      currentStageM: 88.4,
      warningStageM: 87.0,
      dangerStageM: 89.0,
      dischargeM3s: 1850,
      trend: 'steady',
      recordedAt: 'LIVE (5m ago)'
    }
  ];
}

/**
 * Builds Sentinel-1 SAR Radar Water Extent Polygons (detected standing surface water)
 */
export function generateSarRadarExtent(centerLat: number, centerLng: number): SarRadarExtent {
  return {
    id: 'sar-sentinel-1a-pass-08',
    satellite: 'Sentinel-1A SAR (C-Band Synthetic Aperture Radar)',
    passTime: 'T-42 mins (Descending Orbit Pass #84)',
    radarBand: 'VV / VH Cross-Polarization',
    detectedWaterAreaKm2: 18.6,
    confidencePercent: 96.4,
    polygons: [
      // Major Valley Basin Water Extent
      [
        [centerLat + 0.008, centerLng - 0.016],
        [centerLat + 0.004, centerLng - 0.010],
        [centerLat - 0.002, centerLng - 0.005],
        [centerLat - 0.010, centerLng + 0.002],
        [centerLat - 0.015, centerLng + 0.008],
        [centerLat - 0.012, centerLng + 0.012],
        [centerLat - 0.006, centerLng + 0.006],
        [centerLat + 0.001, centerLng - 0.002],
        [centerLat + 0.006, centerLng - 0.008],
        [centerLat + 0.011, centerLng - 0.013]
      ],
      // Upper Mountain Catchment Ponding
      [
        [centerLat + 0.022, centerLng - 0.002],
        [centerLat + 0.018, centerLng + 0.004],
        [centerLat + 0.013, centerLng + 0.002],
        [centerLat + 0.015, centerLng - 0.005],
        [centerLat + 0.020, centerLng - 0.006]
      ]
    ]
  };
}

/**
 * Submerged road cut-offs where flood waters have cut off transport
 */
export function generateSubmergedRoadPoints(centerLat: number, centerLng: number): SubmergedRoadSegment[] {
  return [
    {
      id: 'sub-rd-1',
      roadName: 'Chooralmala River Causeway Link',
      lat: Number((centerLat - 0.0082).toFixed(4)),
      lng: Number((centerLng - 0.0115).toFixed(4)),
      waterDepthM: 1.85,
      status: 'submerged_impassable',
      detourRouteName: 'Route Charlie via Vellarimala Ridge Pass'
    },
    {
      id: 'sub-rd-2',
      roadName: 'State Highway SH-29 Low Culvert Segment',
      lat: Number((centerLat + 0.0035).toFixed(4)),
      lng: Number((centerLng - 0.0075).toFixed(4)),
      waterDepthM: 1.4,
      status: 'submerged_impassable',
      detourRouteName: 'Meppadi Elevated Flyover Bypass'
    },
    {
      id: 'sub-rd-3',
      roadName: 'Vellarimala Lower Access Trail',
      lat: Number((centerLat - 0.0152).toFixed(4)),
      lng: Number((centerLng + 0.0022).toFixed(4)),
      waterDepthM: 0.65,
      status: 'shallow_caution',
      detourRouteName: 'Emergency High-Ground Jeep Track'
    }
  ];
}
