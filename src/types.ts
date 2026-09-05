export type HazardType = 'flood' | 'earthquake' | 'hurricane' | 'wildfire' | 'tsunami' | 'volcano' | 'extreme_weather' | 'landslide' | 'cyclone';

export type AlertSeverity = 'critical' | 'severe' | 'moderate' | 'low';

export type FloodSeverity = 'critical' | 'severe' | 'moderate' | 'low';

export interface WeatherDataPoint {
  time: string;
  rainfallMmHr: number;
  riverLevelMeters: number;
  soilMoisturePercent: number;
  upstreamDischargeM3s: number;
  satelliteMoistureIndex: number;
}

export interface CityZone {
  id: string;
  name: string;
  elevationMeters: number;
  populationDensity: number;
  currentWaterDepthMeters: number;
  predictedWaterDepth24h: number;
  riskLevel: FloodSeverity;
  criticalInfrastructure: string[];
  status: 'safe' | 'at_risk' | 'inundated' | 'evacuating';
  lat: number;
  lng: number;
}

export interface ModelRiskFactorsBreakdown {
  rainfallContribution: number;
  riverDischargeContribution: number;
  soilSaturationContribution: number;
  zoneInundationContribution: number;
}

export interface RiskCycleLogEntry {
  id: string;
  timestamp: string;
  timeFormatted: string;
  probability: number;
  delta: number;
  severity: FloodSeverity;
  rainfallMmHr: number;
  riverDischargeM3s: number;
  criticalZoneCount: number;
  isAutoCycle: boolean;
}

export interface FloodPredictionModelOutput {
  locationName: string;
  timestamp: string;
  overallRisk: FloodSeverity;
  peakInundationHour: number;
  maxPredictedWaterLevelM: number;
  lstmHydrograph: Array<{ hour: number; predictedWaterLevel: number; rainfall: number }>;
  unetSpatialGrid: Array<{ zoneId: string; inundationDepth: number; certaintyScore: number }>;
  xaiAttribution: Array<{ factor: string; importancePercent: number; explanation: string }>;
  aiConfidenceScore: number;
  overallProbability?: number;
  criticalRiskPercent?: number;
  riskDelta?: number;
  factorsBreakdown?: ModelRiskFactorsBreakdown;
}

export interface EvacuationRoute {
  id: string;
  routeName: string;
  originZone: string;
  destinationShelter: string;
  distanceKm: number;
  estimatedTimeMins: number;
  historicalAvgTimeMins?: number;
  status: 'safe' | 'caution' | 'submerged_blocked';
  elevationProfile: string;
  waypoints: Array<{ lat: number; lng: number; status: 'clear' | 'flooded' }>;
  xaiReasoning: string;
}

export interface ResourceAllocation {
  boatsRequired: number;
  boatsAllocated: number;
  ambulancesRequired: number;
  ambulancesAllocated: number;
  sheltersCapacityRequired: number;
  sheltersCapacityAllocated: number;
  rescueTeamsRequired: number;
  rescueTeamsAllocated: number;
  waterPumpsRequired: number;
  waterPumpsAllocated: number;
  sandbagsRequired: number;
  sandbagsAllocated: number;
}

export interface AgentDecision {
  agentId: 'rescue' | 'hospital' | 'traffic' | 'resource';
  agentName: string;
  role: string;
  currentAction: string;
  status: 'active' | 'coordinating' | 'standby';
  confidencePercent: number;
  lastDecisionTimestamp: string;
  agentLogs: string[];
  allocatedTarget: string;
  xaiRationale: string;
}

export interface DigitalTwinState {
  cityName: string;
  simulatedTimeHour: number;
  rainIntensityFactor: number;
  riverDischargeRate: number;
  zones: CityZone[];
  prediction: FloodPredictionModelOutput;
  routes: EvacuationRoute[];
  resources: ResourceAllocation;
  agents: AgentDecision[];
  telemetryLog?: Array<{ timestamp: string; rainfallMmPerHour: number; riverStageMeters: number }>;
  soilSaturationPercent?: number;
  drainageCapacityPercent?: number;
  riskCycleHistory?: RiskCycleLogEntry[];
  riskDelta?: number;
  isAutoCycleActive?: boolean;
}

export interface HazardEvent {
  id: string;
  title: string;
  type: HazardType;
  severity: AlertSeverity;
  locationName: string;
  lat: number;
  lng: number;
  timestamp: string;
  probability: number;
  affectedRadiusKm: number;
  magnitudeOrCategory?: string;
  description: string;
  metrics: {
    seismicActivity?: number;
    windSpeedKmh?: number;
    precipitationMm?: number;
    riverLevelMeters?: number;
    flowVelocityMs?: number;
    temperatureC?: number;
    seaSurfaceTempC?: number;
    pressureHpa?: number;
    soilSaturationPercent?: number;
    fireWeatherIndex?: number;
  };
  predictedTrajectory?: Array<{ lat: number; lng: number; time: string; intensity: string }>;
  status: 'active' | 'forecasted' | 'resolved';
}

export interface MultiAgentSystemState {
  rescueAgent: {
    status: 'Active Dispatch' | 'Standby' | 'Executing Evacuation';
    boatsDispatched: number;
    rescueTeamsActive: number;
    amphibiousVehicles: number;
    currentDirective: string;
  };
  hospitalAgent: {
    status: 'Surge Capacity' | 'Optimal' | 'Triage Alert';
    icuBedsAvailable: number;
    traumaUnitsReady: number;
    patientEvacuationsCompleted: number;
    currentDirective: string;
  };
  trafficAgent: {
    status: 'Corridor Overridden' | 'Monitoring' | 'Rerouting';
    contraflowLanesActive: boolean;
    signalsOverriddenCount: number;
    roadClosurePoints: number;
    currentDirective: string;
  };
  resourceManagerAgent: {
    status: 'Optimizing Allocation' | 'Supplies Deployed';
    sheltersActive: number;
    foodPacksDistributed: number;
    generatorsDeployed: number;
    currentDirective: string;
  };
}

export interface ExplainableAIReport {
  overallConfidenceScore: number;
  modelArchitecture: 'CNN/U-Net (Spatial) + LSTM (Temporal)';
  featureImportances: Array<{
    feature: string;
    weightPercent: number;
    impactDirection: 'Increases Flood Risk' | 'Mitigates Risk';
    description: string;
  }>;
  decisionJustification: {
    floodSeverityReasoning: string;
    evacuationRouteReasoning: string;
    resourceAllocationReasoning: string;
  };
  counterfactualAnalysis: string;
}

export interface PredictedResourceNeeds {
  rescueBoats: number;
  ambulances: number;
  highGroundSheltersNeeded: number;
  searchAndRescueTeams: number;
  waterPumpsHeavyDuty: number;
  emergencyRationsKg: number;
  medicalTriageKits: number;
}

export interface FloodDigitalTwinState {
  cityName: string;
  riverGaugeMeters: number;
  riverThresholdMeters: number;
  rainfall24hMm: number;
  soilMoisturePercent: number;
  projectedPeakInundationHours: number;
  inundationAreaSqKm: number;
  affectedPopulation: number;
  submergedCriticalAssets: string[];
  gridCells: Array<{
    id: string;
    zoneName: string;
    elevationMeters: number;
    floodDepthMeters: number;
    riskStatus: 'Submerged' | 'High Risk' | 'Moderate' | 'Safe High Ground';
    lat: number;
    lng: number;
  }>;
}

export interface AITacticalPlan {
  threat_assessment: string;
  ai_strategic_recommendation: string[];
  ndrf_deployments: Array<{
    unit_id: string;
    vehicle_type: string;
    base_location: { lat: number; lng: number };
    target_sector: string;
    personnel_count: number;
    deployment_status: string;
    eta_mins: number;
  }>;
  aerial_drop_zones: Array<{
    lat: number;
    lng: number;
    location_name: string;
    cargo_payload: string;
    priority: string;
  }>;
  evacuation_corridors_gmap: Array<{
    route_name: string;
    gmap_url: string;
    status: string;
  }>;
  estimated_rescue_time_hrs: number;
  sensitivity_level: string;
}

export interface CrossHazardArbitration {
  event_id: string;
  arbitration_summary: string;
  siren_trigger_warranted: boolean;
  siren_target_sectors: string[];
  resource_reallocations: Array<{
    asset_type: string;
    from_sector: string;
    to_sector: string;
    quantity: number;
    reason: string;
  }>;
  priority_matrix: Array<{
    sector: string;
    hazard_combination: string;
    severity_score: number;
    recommended_action: string;
  }>;
}

export interface SituationReport {
  title: string;
  incidentLevel: string;
  timestamp: string;
  executiveSummary: string;
  tacticalThreats: string[];
  responderDirectives: Array<{
    phase: string;
    priority: string;
    unitTarget: string;
    actionItem: string;
  }>;
  transitLogistics: string;
  resourceStagingGuidance: string;
  fullMarkdownReport: string;
}

export interface PredictionRequest {
  location: string;
  lat?: number;
  lng?: number;
  hazardTypes: HazardType[];
  timeframeHours: number;
  includeClimateTrends?: boolean;
}

export interface PredictionResult {
  id: string;
  location: string;
  lat: number;
  lng: number;
  overallRiskLevel: AlertSeverity;
  overallRiskScore: number;
  timestamp: string;
  timeframe: string;
  summary: string;
  primaryHazard: HazardType;
  xaiReport?: ExplainableAIReport;
  resourceNeeds?: PredictedResourceNeeds;
  multiAgentState?: MultiAgentSystemState;
  digitalTwin?: FloodDigitalTwinState;
  hazardsBreakdown: Array<{
    type: HazardType;
    riskScore: number;
    severity: AlertSeverity;
    likelihoodPercent: number;
    estimatedOnset: string;
    impactRadiusKm: number;
    keyDriverFactors: string[];
    cascadingRisks: string[];
  }>;
  environmentalFactors: {
    barometricTrend: string;
    riverLevelMeters?: number;
    rainfall24hMm?: number;
    seismicAnomalyScore: number;
    soilSaturation: number;
    windShearIndex: number;
    seaSurfaceAnomalyC: number;
  };
  infrastructureVulnerabilities: Array<{
    sector: string;
    riskLevel: string;
    details: string;
  }>;
  actionableRecommendations: Array<{
    priority: 'Immediate' | 'Prepare' | 'Monitor';
    phase: '0-6 Hours' | '6-24 Hours' | 'Pre-Impact';
    action: string;
    targetAudience: string;
  }>;
  historicalMatches: Array<{
    eventName: string;
    year: number;
    similarityPercent: number;
    keyDifference: string;
  }>;
}

export interface SimulationRequest {
  disasterType: HazardType;
  location: string;
  magnitudeOrIntensity: string;
  environmentalConditions: string;
  populationDensity: 'Sparse' | 'Moderate' | 'Dense Urban' | 'Mega City';
}

export interface SimulationStep {
  hour: number;
  phase: string;
  title: string;
  description: string;
  affectedPopulationEstimate: number;
  criticalInfrastructureStatus: string;
  emergencyResponseLevel: string;
  keyHazardsPresent: string[];
}

export interface SimulationResult {
  simulationTitle: string;
  disasterType: HazardType;
  location: string;
  severityIndex: number;
  estimatedEconomicImpactUSD: string;
  estimatedCasualtyRisk: string;
  timeline: SimulationStep[];
  criticalFailurePoints: string[];
  mitigationStrategy: string[];
  digitalTwinWaterDepthMap?: Array<{ zone: string; depthMeters: number; status: string }>;
  xaiExplanation?: string;
  resourceAllocation?: PredictedResourceNeeds;
}

export interface TelemetryDataPoint {
  time: string;
  seismicMagnitude: number;
  pressureHpa: number;
  windSpeed: number;
  rainfall: number;
  riverLevel?: number;
  temperature: number;
  soilMoisture: number;
}

export interface CollaborativeNote {
  id: string;
  x: number; // SVG coordinate X (0-800)
  y: number; // SVG coordinate Y (0-500)
  zoneId?: string;
  author: string;
  role: string;
  color: 'yellow' | 'red' | 'blue' | 'green' | 'purple';
  category: 'observation' | 'hazard' | 'sensor_reading' | 'safe_route' | 'staging';
  text: string;
  timestamp: string;
  likesCount: number;
  resolved: boolean;
}

