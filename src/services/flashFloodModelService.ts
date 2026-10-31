import { DigitalTwinState, CityZone, FloodSeverity, RiskCycleLogEntry, ModelRiskFactorsBreakdown } from '../types';

export interface FlashFloodModelCalculationResult {
  probability: number;
  criticalRiskPercent: number;
  delta: number;
  trend: 'rising' | 'falling' | 'stable';
  severity: FloodSeverity;
  isCritical: boolean;
  factorsBreakdown: ModelRiskFactorsBreakdown;
  criticalZoneCount: number;
  avgWaterDepthMeters: number;
  rainRateMmHr: number;
}

/**
 * Hydrological and Topographic Physics-ML Flash Flood Model Calculator.
 * Synthesizes 4 core real-time telemetry inputs:
 * 1. Precipitation Intensity (Rainfall Factor * 40 mm/hr)
 * 2. Basin River Discharge Rate (m³/s vs channel flood stage capacity)
 * 3. Urban Zone Inundation Depth & Terrain Topography Elevation Vulnerability
 * 4. Catchment Soil Moisture Saturation Index
 */
export function calculateFlashFloodRiskFromModelData(data: {
  rainIntensityFactor: number;
  riverDischargeRate: number;
  zones: CityZone[];
  soilSaturationPercent?: number;
  previousProbability?: number;
}): FlashFloodModelCalculationResult {
  const {
    rainIntensityFactor,
    riverDischargeRate,
    zones,
    soilSaturationPercent = 78,
    previousProbability
  } = data;

  // 1. Precipitation Metric (Normalized against 120mm/hr extreme monsoon cloudburst threshold)
  const rainRateMmHr = Number((rainIntensityFactor * 40).toFixed(1));
  const rainScore = Math.min(100, Math.max(0, (rainRateMmHr / 120) * 100));

  // 2. River Discharge Metric (Normalized against 3,400 m³/s critical basin overflow capacity)
  const riverScore = Math.min(100, Math.max(0, (riverDischargeRate / 3400) * 100));

  // 3. Urban Topography & Inundation Depth across monitored zones
  const totalZones = zones.length || 1;
  const criticalZones = zones.filter(
    (z) => z.riskLevel === 'critical' || z.currentWaterDepthMeters > 1.2
  );
  const avgWaterDepthMeters = zones.length > 0
    ? zones.reduce((acc, z) => acc + z.currentWaterDepthMeters, 0) / zones.length
    : 0;

  // Weighted zone inundation score
  const zoneScore = Math.min(
    100,
    (criticalZones.length / totalZones) * 55 + (avgWaterDepthMeters / 2.8) * 45
  );

  // 4. Catchment Soil Saturation (Antecedent moisture reduces infiltration, amplifying flash runoff)
  const soilScore = Math.min(100, Math.max(0, soilSaturationPercent));

  // Weights: Rain 35%, River Flow 30%, Zone Depth & Topography 20%, Soil Saturation 15%
  const rainfallContribution = Number((rainScore * 0.35).toFixed(1));
  const riverDischargeContribution = Number((riverScore * 0.30).toFixed(1));
  const zoneInundationContribution = Number((zoneScore * 0.20).toFixed(1));
  const soilSaturationContribution = Number((soilScore * 0.15).toFixed(1));

  const rawProbability =
    rainfallContribution +
    riverDischargeContribution +
    zoneInundationContribution +
    soilSaturationContribution;

  const probability = Number(Math.min(99.4, Math.max(5.0, rawProbability)).toFixed(1));

  const delta =
    previousProbability !== undefined
      ? Number((probability - previousProbability).toFixed(1))
      : 0;

  let severity: FloodSeverity = 'low';
  if (probability >= 75) severity = 'critical';
  else if (probability >= 50) severity = 'severe';
  else if (probability >= 25) severity = 'moderate';

  const isCritical = probability >= 75;

  let trend: 'rising' | 'falling' | 'stable' = 'stable';
  if (delta > 0.2) trend = 'rising';
  else if (delta < -0.2) trend = 'falling';

  return {
    probability,
    criticalRiskPercent: probability,
    delta,
    trend,
    severity,
    isCritical,
    factorsBreakdown: {
      rainfallContribution,
      riverDischargeContribution,
      zoneInundationContribution,
      soilSaturationContribution
    },
    criticalZoneCount: criticalZones.length,
    avgWaterDepthMeters: Number(avgWaterDepthMeters.toFixed(2)),
    rainRateMmHr
  };
}

/**
 * Generates initial 4 cycle history records so the tracking history is immediate.
 */
export function generateInitialRiskHistory(
  baseProbability: number,
  baseSeverity: FloodSeverity,
  rainIntensity: number,
  riverDischarge: number,
  criticalZoneCount: number
): RiskCycleLogEntry[] {
  const now = Date.now();
  const entries: RiskCycleLogEntry[] = [];

  const offsets = [60, 40, 20, 0]; // 60s ago, 40s ago, 20s ago, NOW
  let runningProb = Math.max(15, baseProbability - 3.5);

  offsets.forEach((offsetSec, idx) => {
    const timeMs = now - offsetSec * 1000;
    const timeDate = new Date(timeMs);
    const timeFormatted = timeDate.toTimeString().split(' ')[0];

    const stepDelta = idx === 0 ? 0 : Number(((Math.random() - 0.45) * 2.8).toFixed(1));
    runningProb = idx === offsets.length - 1 ? baseProbability : Number((runningProb + stepDelta).toFixed(1));

    let sev: FloodSeverity = 'low';
    if (runningProb >= 75) sev = 'critical';
    else if (runningProb >= 50) sev = 'severe';
    else if (runningProb >= 25) sev = 'moderate';

    entries.push({
      id: `cycle-init-${idx}-${timeMs}`,
      timestamp: timeDate.toISOString(),
      timeFormatted,
      probability: Math.min(99.4, Math.max(5.0, runningProb)),
      delta: stepDelta,
      severity: sev,
      rainfallMmHr: Number((rainIntensity * 40 + (Math.random() - 0.5) * 4).toFixed(1)),
      riverDischargeM3s: Math.round(riverDischarge + (Math.random() - 0.5) * 60),
      criticalZoneCount,
      isAutoCycle: true
    });
  });

  return entries;
}

/**
 * Executes a 20-Second Automated Model Telemetry Cycle.
 * Simulates micro-fluctuations in weather, river surge, and soil saturation,
 * recalculates zone inundation, computes new Flash Flood Risk % and critical tracking delta,
 * and appends to the live history timeline.
 */
export function executeAutoRiskCycle(
  currentState: DigitalTwinState,
  isAuto: boolean = true
): DigitalTwinState {
  const prevProbability =
    currentState.prediction.overallProbability ??
    (currentState.prediction.overallRisk === 'critical' ? 84 : 65);

  // 1. Natural micro-telemetry fluctuations for 20-second cadence
  const rainDeltaFactor = (Math.random() - 0.47) * 0.14; // e.g. -0.06 to +0.07
  const newRainFactor = Number(
    Math.max(0.5, Math.min(4.8, currentState.rainIntensityFactor + rainDeltaFactor)).toFixed(2)
  );

  const riverDelta = Math.round((Math.random() - 0.47) * 75); // e.g. -35 to +40 m³/s
  const newRiverDischarge = Math.max(
    450,
    Math.min(4200, currentState.riverDischargeRate + riverDelta)
  );

  const prevSoil = currentState.soilSaturationPercent ?? 78;
  const soilDelta = (Math.random() - 0.48) * 1.6;
  const newSoil = Number(Math.max(30, Math.min(99, prevSoil + soilDelta)).toFixed(1));

  // 2. Recalculate zone water depths based on new rain and elevation
  const updatedZones: CityZone[] = currentState.zones.map((zone) => {
    // Lower elevation zones accumulate more runoff during rainfall shifts
    const topoVulnerability = Math.max(0.3, (800 - zone.elevationMeters) / 100.0);
    const depthChange = (rainDeltaFactor * 0.4) * topoVulnerability + (riverDelta / 4000);
    const newDepth = Number(
      Math.max(0, zone.currentWaterDepthMeters + depthChange * 0.2).toFixed(2)
    );

    let risk: FloodSeverity = 'low';
    if (newDepth > 1.5) risk = 'critical';
    else if (newDepth > 0.6) risk = 'severe';
    else if (newDepth > 0.1) risk = 'moderate';

    let status: 'safe' | 'at_risk' | 'inundated' | 'evacuating' = 'safe';
    if (newDepth > 1.2) status = 'inundated';
    else if (newDepth > 0.3) status = 'at_risk';

    return {
      ...zone,
      currentWaterDepthMeters: newDepth,
      riskLevel: risk,
      status
    };
  });

  // 3. Compute new Flash Flood Risk Model Output
  const modelCalc = calculateFlashFloodRiskFromModelData({
    rainIntensityFactor: newRainFactor,
    riverDischargeRate: newRiverDischarge,
    zones: updatedZones,
    soilSaturationPercent: newSoil,
    previousProbability: prevProbability
  });

  // 4. Update LSTM temporal hydrograph with updated peak arrival
  const maxZoneDepth = Math.max(...updatedZones.map((z) => z.currentWaterDepthMeters));
  const newMaxWaterLevel = Number(
    Math.max(1.5, Math.min(6.2, maxZoneDepth + 1.2)).toFixed(2)
  );

  const updatedLstm = currentState.prediction.lstmHydrograph.map((pt) => {
    const surgeMultiplier = newRainFactor / 2.0;
    return {
      ...pt,
      predictedWaterLevel: Number(
        (pt.predictedWaterLevel * (0.95 + 0.05 * surgeMultiplier)).toFixed(2)
      ),
      rainfall: Math.round(pt.rainfall * (0.96 + 0.04 * surgeMultiplier))
    };
  });

  // 5. Update U-Net spatial grid
  const updatedUnet = currentState.prediction.unetSpatialGrid.map((grid) => {
    const matchedZone = updatedZones.find((z) => z.id === grid.zoneId);
    return {
      ...grid,
      inundationDepth: matchedZone
        ? matchedZone.currentWaterDepthMeters
        : grid.inundationDepth
    };
  });

  // 6. Record in Risk Cycle History (keeping up to 25 latest records)
  const now = new Date();
  const historyEntry: RiskCycleLogEntry = {
    id: `cycle-${now.getTime()}`,
    timestamp: now.toISOString(),
    timeFormatted: now.toTimeString().split(' ')[0],
    probability: modelCalc.probability,
    delta: modelCalc.delta,
    severity: modelCalc.severity,
    rainfallMmHr: modelCalc.rainRateMmHr,
    riverDischargeM3s: newRiverDischarge,
    criticalZoneCount: modelCalc.criticalZoneCount,
    isAutoCycle: isAuto
  };

  const existingHistory = currentState.riskCycleHistory || [];
  const updatedHistory = [historyEntry, ...existingHistory].slice(0, 25);

  // 7. Fire browser events for real-time reactivity (scheduled asynchronously so it never interrupts React render or state-transition cycles)
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent('cfdt-risk-autocycle', {
          detail: {
            probability: modelCalc.probability,
            delta: modelCalc.delta,
            severity: modelCalc.severity,
            isCritical: modelCalc.isCritical,
            timestamp: now.toISOString()
          }
        })
      );
      window.dispatchEvent(
        new CustomEvent('cfdt-data-sync-cycle', {
          detail: { timestamp: now.getTime(), source: '20s-auto-risk-cycle' }
        })
      );
    }, 0);
  }

  return {
    ...currentState,
    rainIntensityFactor: newRainFactor,
    riverDischargeRate: newRiverDischarge,
    soilSaturationPercent: newSoil,
    zones: updatedZones,
    riskDelta: modelCalc.delta,
    riskCycleHistory: updatedHistory,
    isAutoCycleActive: currentState.isAutoCycleActive ?? true,
    prediction: {
      ...currentState.prediction,
      overallRisk: modelCalc.severity,
      overallProbability: modelCalc.probability,
      criticalRiskPercent: modelCalc.criticalRiskPercent,
      riskDelta: modelCalc.delta,
      maxPredictedWaterLevelM: newMaxWaterLevel,
      factorsBreakdown: modelCalc.factorsBreakdown,
      timestamp: now.toISOString(),
      lstmHydrograph: updatedLstm,
      unetSpatialGrid: updatedUnet
    }
  };
}
