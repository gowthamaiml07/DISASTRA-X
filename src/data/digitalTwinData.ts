import { INDIAN_DISASTER_PRESETS, INITIAL_INDIAN_DIGITAL_TWIN_STATE } from './indianLocationsData';
import { DigitalTwinState, CityZone, FloodPredictionModelOutput, EvacuationRoute, ResourceAllocation, AgentDecision } from '../types';

export const INITIAL_CITY_ZONES: CityZone[] = INDIAN_DISASTER_PRESETS[0].zones;
export const INITIAL_PREDICTION: FloodPredictionModelOutput = INDIAN_DISASTER_PRESETS[0].prediction;
export const INITIAL_ROUTES: EvacuationRoute[] = INDIAN_DISASTER_PRESETS[0].routes;
export const INITIAL_RESOURCES: ResourceAllocation = INDIAN_DISASTER_PRESETS[0].resources;
export const INITIAL_AGENTS: AgentDecision[] = INDIAN_DISASTER_PRESETS[0].agents;

export const INITIAL_DIGITAL_TWIN_STATE: DigitalTwinState = INITIAL_INDIAN_DIGITAL_TWIN_STATE;
