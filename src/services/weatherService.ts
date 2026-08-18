import { DigitalTwinState, CityZone } from '../types';

export interface LiveWeatherTelemetry {
  success: boolean;
  locationName: string;
  coordinates: { lat: number; lng: number };
  apiSource: string;
  timestamp: string;
  currentTelemetry: {
    temperatureC: number;
    humidityPercent: number;
    precipitationMmHr: number;
    windSpeedKmh: number;
    windDirectionDeg: number;
    windCompass: string;
    windGustsKmh: number;
    surfacePressureHpa: number;
    weatherCode: number;
    weatherDescription: string;
    impactLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'NORMAL';
  };
  digitalTwinImpact: {
    rainIntensityFactor: number;
    floodImpactMultiplier: number;
    calculatedRiverGaugeMeters: number;
    recommendedAction: string;
  };
  hourlyForecast: Array<{
    time: string;
    precipitationMm: number;
    windSpeedKmh: number;
  }>;
}

export const PRESET_WEATHER_LOCATIONS = [
  { name: 'Wayanad Hazard Sector (Kerala, India)', lat: 11.5284, lng: 76.1437 },
  { name: 'Chennai Coastal Basin (Tamil Nadu, India)', lat: 13.0827, lng: 80.2707 },
  { name: 'Mumbai Mithi River Basin (Maharashtra, India)', lat: 19.0760, lng: 72.8777 },
  { name: 'Guwahati Brahmaputra Valley (Assam, India)', lat: 26.1445, lng: 91.7362 },
  { name: 'Kolkata Hooghly Estuary (West Bengal, India)', lat: 22.5726, lng: 88.3639 },
  { name: 'Puri Mahanadi Delta (Odisha, India)', lat: 20.2961, lng: 85.8245 }
];

export async function fetchLiveWeatherTelemetry(
  lat: number = 11.5284,
  lng: number = 76.1437,
  locationName: string = 'Wayanad Sector'
): Promise<LiveWeatherTelemetry> {
  const url = `/api/weather?lat=${lat}&lng=${lng}&location=${encodeURIComponent(locationName)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Weather Service API failed with status ${res.status}`);
  }
  return await res.json();
}

export function updateDigitalTwinWithWeatherTelemetry(
  currentState: DigitalTwinState,
  telemetry: LiveWeatherTelemetry
): DigitalTwinState {
  const { currentTelemetry, digitalTwinImpact } = telemetry;
  const precipMmHr = currentTelemetry.precipitationMmHr;
  const windKmh = currentTelemetry.windSpeedKmh;

  // Recalculate water depth for all zones based on real-time precipitation and terrain elevation
  const updatedZones: CityZone[] = currentState.zones.map((zone) => {
    // Lower elevation zones get higher water accumulation from precipitation
    const elevationFactor = Math.max(0.2, (20 - zone.elevationMeters) / 10.0);
    const addedDepth = (precipMmHr / 25.0) * elevationFactor + (windKmh / 150.0);
    const newDepth = Math.max(0, Number((zone.currentWaterDepthMeters + addedDepth * 0.15).toFixed(2)));

    let risk: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
    if (newDepth > 1.5) risk = 'critical';
    else if (newDepth > 0.6) risk = 'severe';
    else if (newDepth > 0.1) risk = 'moderate';

    let status: 'safe' | 'at_risk' | 'inundated' | 'evacuating' = 'safe';
    if (newDepth > 1.0) status = 'inundated';
    else if (newDepth > 0.15) status = 'at_risk';

    return {
      ...zone,
      currentWaterDepthMeters: newDepth,
      riskLevel: risk,
      status
    };
  });

  const maxDepth = Math.max(...updatedZones.map(z => z.currentWaterDepthMeters));
  let overallRisk: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
  if (maxDepth > 1.5 || precipMmHr > 35) overallRisk = 'critical';
  else if (maxDepth > 0.6 || precipMmHr > 15) overallRisk = 'severe';
  else if (maxDepth > 0.1 || precipMmHr > 5) overallRisk = 'moderate';

  return {
    ...currentState,
    cityName: telemetry.locationName,
    rainIntensityFactor: digitalTwinImpact.rainIntensityFactor,
    riverDischargeRate: Math.round(digitalTwinImpact.calculatedRiverGaugeMeters * 120),
    zones: updatedZones,
    prediction: {
      ...currentState.prediction,
      overallRisk,
      maxPredictedWaterLevelM: digitalTwinImpact.calculatedRiverGaugeMeters,
      locationName: telemetry.locationName,
      timestamp: new Date().toISOString(),
      lstmHydrograph: currentState.prediction.lstmHydrograph.map((pt, idx) => ({
        ...pt,
        predictedWaterLevel: Number((digitalTwinImpact.calculatedRiverGaugeMeters + Math.sin(idx * 0.4) * 0.8).toFixed(2)),
        rainfall: Number((precipMmHr + Math.cos(idx * 0.3) * 5).toFixed(1))
      }))
    }
  };
}
