export type DisasterCategory =
  | 'flood'
  | 'cyclone'
  | 'earthquake'
  | 'landslide'
  | 'forest_fire'
  | 'heavy_rain'
  | 'industrial_accident'
  | 'urban_flood'
  | 'dam_release'
  | 'tsunami';

export type AlertStage = 'warning' | 'evacuation' | 'shelter' | 'medical' | 'rescue' | 'recovery';

export type AlertSeverityLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export type BroadcastChannel =
  | 'sms'
  | 'push'
  | 'email'
  | 'dashboard'
  | 'google_messages'
  | 'mobile_sms';

export type RecipientGroup =
  | 'citizens'
  | 'nearby_contacts'
  | 'families'
  | 'hospitals'
  | 'police'
  | 'fire_rescue'
  | 'sdrf'
  | 'ndrf'
  | 'volunteers'
  | 'ward_officers';

export type PriorityGroup = 'P1' | 'P2' | 'P3' | 'P4';

export type DeliveryState =
  | 'created'
  | 'approved'
  | 'queued'
  | 'sending'
  | 'delivered'
  | 'failed'
  | 'retrying'
  | 'expired'
  | 'cancelled';

export interface AlertTemplate {
  id: string;
  category: DisasterCategory;
  stage: AlertStage;
  title: string;
  severity: AlertSeverityLevel;
  fullTemplate: string;
  compactTemplate: string;
  targetAudience: string;
  urgency: 'Immediate' | 'High' | 'Standard';
  keywords: string[];
  recommendedChannels: BroadcastChannel[];
}

export interface RecipientContact {
  id: string;
  name: string;
  phone: string;
  email?: string;
  group: RecipientGroup;
  zoneId: string;
  zoneName: string;
  lat: number;
  lng: number;
  distanceKm: number;
  riskScore: number; // 0 - 100
  vulnerabilityScore: number; // 0 - 100
  calculatedPriorityScore: number; // 0 - 100
  priorityGroup: PriorityGroup;
  isInsideHazardRadius: boolean;
  selected: boolean;
  deliveryStatus?: DeliveryState;
  lastDeliveredTime?: string;
  retryAttempts?: number;
}

export interface AISeverityAssessment {
  overallSeverity: AlertSeverityLevel;
  riskScorePercent: number; // 0 - 100
  confidenceScorePercent: number; // 0 - 100
  primaryModel: 'XGBoost v4.2' | 'Random Forest (Fallback)' | 'Gradient Boosting';
  predictedImpactLevel: 'Catastrophic Inundation' | 'Severe Structural Threat' | 'Localized Hazard' | 'Precautionary Monitoring';
  featureContributions: Array<{
    feature: string;
    weightPercent: number;
    value: string;
    impact: 'High' | 'Medium' | 'Low';
  }>;
}

export interface GISZoneMapping {
  centerLat: number;
  centerLng: number;
  hazardRadiusKm: number;
  affectedPopulationEstimate: number;
  redZonePolygon: Array<[number, number]>;
  orangeZonePolygon: Array<[number, number]>;
  yellowZonePolygon: Array<[number, number]>;
  safeGreenZones: Array<{ name: string; lat: number; lng: number; capacity: number; elevationM: number }>;
}

export interface SafeShelterRecommendation {
  shelterId: string;
  shelterName: string;
  distanceKm: number;
  etaMins: number;
  elevationMeters: number;
  capacityAvailable: number;
  totalCapacity: number;
  routeStatus: 'Safe Clear High Ground' | 'Caution Minor Water' | 'Submerged';
  aStarRouteCost: number;
  alternativeShelterName: string;
  alternativeDistanceKm: number;
  googleMapsNavUrl: string;
}

export interface BroadcastIncidentRecord {
  alertId: string;
  incidentId: string;
  fingerprintHash: string;
  operator: string;
  disasterCategory: DisasterCategory;
  zoneName: string;
  severity: AlertSeverityLevel;
  stage: AlertStage;
  targetRadiusKm: number;
  totalRecipients: number;
  channels: BroadcastChannel[];
  deliveryStatus: DeliveryState;
  timestamp: string;
  approvedAt?: string;
  completedAt?: string;
  deliveredCount: number;
  failedCount: number;
  retryingCount: number;
  retryAttempts: number;
  fullMessageText: string;
  compactMessageText: string;
  shelterAssigned: string;
  isRecoveryAllClear: boolean;
}

export interface PipelineStageState {
  id: number;
  title: string;
  subtitle: string;
  algorithm: string;
  status: 'idle' | 'running' | 'completed' | 'error';
  latencyMs: number;
  outputSummary: string;
}

export interface AIStrategicRecommendation {
  recommendedTemplateId: string;
  recommendedCategory: DisasterCategory;
  recommendedStage: AlertStage;
  recommendedRadiusKm: number;
  recommendedShelter: SafeShelterRecommendation;
  estimatedPopulationAtRisk: number;
  bestBroadcastChannels: BroadcastChannel[];
  expectedDeliverySuccessRate: number;
  rationale: string;
  urgencyLevel: 'Immediate' | 'Urgent' | 'Advisory';
}
