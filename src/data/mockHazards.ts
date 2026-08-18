import { HazardEvent } from '../types';

export const INITIAL_HAZARDS: HazardEvent[] = [
  {
    id: 'haz-001',
    title: 'Wayanad Flash Flood & Landslide Debris Flow',
    type: 'flood',
    severity: 'critical',
    locationName: 'Wayanad (Chooralmala & Mundakkai), Kerala, India',
    lat: 11.5284,
    lng: 76.1437,
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    probability: 94,
    affectedRadiusKm: 120,
    magnitudeOrCategory: 'Catastrophic Cloudburst Inundation',
    description: 'Extreme 24h cloudburst precipitation (380mm) caused river overflow and massive soil slope saturation in Western Ghats catchment.',
    metrics: {
      precipitationMm: 380,
      soilSaturationPercent: 96,
      temperatureC: 24.2
    },
    predictedTrajectory: [
      { lat: 11.5284, lng: 76.1437, time: 'T+0', intensity: 'Chooralmala River Gauge Peak' },
      { lat: 11.5510, lng: 76.1280, time: 'T+2h', intensity: 'Mundakkai Valley Inundation' },
      { lat: 11.5800, lng: 76.1000, time: 'T+6h', intensity: 'Downstream Basin Outflow' }
    ],
    status: 'active'
  },
  {
    id: 'haz-002',
    title: 'Chennai Monsoon Urban Basin Inundation',
    type: 'flood',
    severity: 'critical',
    locationName: 'Velachery & Adyar Catchment, Chennai, Tamil Nadu, India',
    lat: 12.9782,
    lng: 80.2206,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    probability: 91,
    affectedRadiusKm: 150,
    magnitudeOrCategory: 'Severe Coastal Backwater Inundation',
    description: 'High tide combined with 320mm monsoon rain blocked natural canal outflow, causing urban basin submersion across low elevation zones.',
    metrics: {
      precipitationMm: 320,
      windSpeedKmh: 65,
      pressureHpa: 998,
      soilSaturationPercent: 92
    },
    predictedTrajectory: [
      { lat: 12.9782, lng: 80.2206, time: 'Current', intensity: 'Velachery Lake Overflow' },
      { lat: 13.0067, lng: 80.2020, time: '+6h', intensity: 'Adyar River Channel Surge' },
      { lat: 13.0827, lng: 80.2707, time: '+18h', intensity: 'Central Coastal Estuary Peak' }
    ],
    status: 'active'
  },
  {
    id: 'haz-003',
    title: 'Brahmaputra River Basin Monsoonal Overflow',
    type: 'flood',
    severity: 'severe',
    locationName: 'Guwahati & Kaziranga, Assam, India',
    lat: 26.1445,
    lng: 91.7362,
    timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    probability: 88,
    affectedRadiusKm: 220,
    magnitudeOrCategory: 'Level 4 Major Basin Overflow',
    description: 'Continuous upstream catchment rainfall (420mm) pushed Brahmaputra river stage 1.8 meters above danger level.',
    metrics: {
      precipitationMm: 420,
      soilSaturationPercent: 98,
      temperatureC: 28.5
    },
    status: 'active'
  },
  {
    id: 'haz-004',
    title: 'Mumbai Mithi River Surge & Tidal Overflow',
    type: 'flood',
    severity: 'severe',
    locationName: 'Mithi River Basin (Kurla / BKC), Mumbai, Maharashtra, India',
    lat: 19.0760,
    lng: 72.8777,
    timestamp: new Date(Date.now() - 1000 * 60 * 200).toISOString(),
    probability: 84,
    affectedRadiusKm: 95,
    magnitudeOrCategory: 'High Tide & Cloudburst Combination',
    description: 'Extreme heavy rainfall (280mm in 6 hours) coinciding with 4.5m Arabian Sea spring high tide caused rapid urban canal backup.',
    metrics: {
      precipitationMm: 280,
      windSpeedKmh: 58,
      temperatureC: 27.8,
      soilSaturationPercent: 88
    },
    status: 'active'
  },
  {
    id: 'haz-005',
    title: 'Uttarakhand Himalayan Debris Flow Risk',
    type: 'landslide',
    severity: 'moderate',
    locationName: 'Chamoli & Rishikesh Valley, Uttarakhand, India',
    lat: 30.0869,
    lng: 78.2676,
    timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    probability: 62,
    affectedRadiusKm: 140,
    magnitudeOrCategory: 'Himalayan Slope Instability',
    description: 'Glacial melt surge combined with 190mm intense cloudburst causing high sediment riverbed bedload transport.',
    metrics: {
      precipitationMm: 190,
      temperatureC: 18.5,
      soilSaturationPercent: 85
    },
    status: 'forecasted'
  },
  {
    id: 'haz-006',
    title: 'Odisha Bay of Bengal Severe Cyclone Depression',
    type: 'cyclone',
    severity: 'moderate',
    locationName: 'Puri & Mahanadi Delta, Odisha, India',
    lat: 20.2961,
    lng: 85.8245,
    timestamp: new Date(Date.now() - 1000 * 60 * 500).toISOString(),
    probability: 72,
    affectedRadiusKm: 300,
    magnitudeOrCategory: 'Deep Cyclonic Depression',
    description: 'Deep sea low-pressure system generating 90 km/h squally winds and storm surge risk along Mahanadi coastal delta.',
    metrics: {
      windSpeedKmh: 95,
      pressureHpa: 988,
      precipitationMm: 240
    },
    status: 'forecasted'
  }
];

export const PRESET_LOCATIONS = [
  { name: 'Wayanad, Kerala, India', lat: 11.5284, lng: 76.1437 },
  { name: 'Chennai, Tamil Nadu, India', lat: 13.0827, lng: 80.2707 },
  { name: 'Mumbai, Maharashtra, India', lat: 19.0760, lng: 72.8777 },
  { name: 'Guwahati, Assam, India', lat: 26.1445, lng: 91.7362 },
  { name: 'Chooralmala Valley, Kerala, India', lat: 11.5510, lng: 76.1280 },
  { name: 'Kolkata, West Bengal, India', lat: 22.5726, lng: 88.3639 },
  { name: 'Rishikesh, Uttarakhand, India', lat: 30.0869, lng: 78.2676 },
  { name: 'Puri / Bhubaneswar, Odisha, India', lat: 20.2961, lng: 85.8245 },
  { name: 'Bengaluru, Karnataka, India', lat: 12.9716, lng: 77.5946 },
  { name: 'Patna, Bihar, India', lat: 25.5941, lng: 85.1376 }
];
