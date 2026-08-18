import { CityZone, FloodPredictionModelOutput, EvacuationRoute, ResourceAllocation, AgentDecision, DigitalTwinState } from '../types';

export interface IndianDisasterDistrictPreset {
  id: string;
  cityName: string;
  district: string;
  state: string;
  pincode: string;
  landmark: string;
  formattedAddress: string;
  coordinates: { lat: number; lng: number };
  basinName: string;
  riverDischargeM3s: number;
  rainFactor: number;
  zones: CityZone[];
  prediction: FloodPredictionModelOutput;
  routes: EvacuationRoute[];
  resources: ResourceAllocation;
  agents: AgentDecision[];
}

/**
 * Verified real-world Indian disaster location presets with:
 * - District & State Name
 * - Local Sub-divisions / Wards / Landmarks
 * - 6-digit Indian PIN Codes
 * - Exact GPS Coordinates (Lat & Lng)
 * - Full address format: [Landmark/Ward], [Taluk/Zone], [District], [State] - [PIN Code]
 */
export const INDIAN_DISASTER_PRESETS: IndianDisasterDistrictPreset[] = [
  {
    id: 'wayanad-kerala',
    cityName: 'Wayanad Sector (Chooralmala-Meppadi)',
    district: 'Wayanad',
    state: 'Kerala',
    pincode: '673577',
    landmark: 'Chooralmala Riverbank & Meppadi Panchayat',
    formattedAddress: 'Chooralmala Riverbank, Meppadi Panchayat, Vythiri Taluk, Wayanad District, Kerala - 673577',
    coordinates: { lat: 11.6103, lng: 76.0827 },
    basinName: 'Chaliyar & Kabini River Basin',
    riverDischargeM3s: 2850,
    rainFactor: 2.1,
    zones: [
      {
        id: 'zone-1',
        name: 'Chooralmala Bridge & Riverbank, Meppadi, Wayanad, Kerala - 673577',
        elevationMeters: 710,
        populationDensity: 8400,
        currentWaterDepthMeters: 1.85,
        predictedWaterDepth24h: 3.45,
        riskLevel: 'critical',
        criticalInfrastructure: ['Chooralmala Bailey Bridge Causeway', 'Vellarimala Govt Primary School', 'Chaliyar River Gage Sensor Station'],
        status: 'inundated',
        lat: 11.6120,
        lng: 76.0840
      },
      {
        id: 'zone-2',
        name: 'Meppadi Town Center & Triage Hub, Wayanad, Kerala - 673577',
        elevationMeters: 780,
        populationDensity: 14200,
        currentWaterDepthMeters: 0.45,
        predictedWaterDepth24h: 1.15,
        riskLevel: 'severe',
        criticalInfrastructure: ['Meppadi Community Health Centre (CHC)', 'KSRTC Bus Station Yard', 'Meppadi Fire & Rescue Station'],
        status: 'at_risk',
        lat: 11.6050,
        lng: 76.0810
      },
      {
        id: 'zone-3',
        name: 'Vellarimala Landslide Relief Base, Wayanad, Kerala - 673577',
        elevationMeters: 850,
        populationDensity: 3200,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.1,
        riskLevel: 'moderate',
        criticalInfrastructure: ['NDRF Base Camp 12', 'St. Joseph Higher Secondary School Shelter', 'District Helipad Field'],
        status: 'safe',
        lat: 11.6200,
        lng: 76.0900
      },
      {
        id: 'zone-4',
        name: 'Mundakkai Primary Basin, Meppadi, Wayanad, Kerala - 673577',
        elevationMeters: 725,
        populationDensity: 5100,
        currentWaterDepthMeters: 2.10,
        predictedWaterDepth24h: 4.10,
        riskLevel: 'critical',
        criticalInfrastructure: ['Mundakkai Tea Estate Power Substation', 'Mundakkai Culvert Water Gauge', 'Estate Workers Colony'],
        status: 'inundated',
        lat: 11.6150,
        lng: 76.0860
      },
      {
        id: 'zone-5',
        name: 'Punchirimattom Upper Reach Staging Ground, Wayanad, Kerala - 673577',
        elevationMeters: 920,
        populationDensity: 2100,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.0,
        riskLevel: 'low',
        criticalInfrastructure: ['Primary Forest Staging Camp', 'High Ridge Water Supply Tank', 'Mobile Emergency Telecom Relay'],
        status: 'safe',
        lat: 11.6280,
        lng: 76.0950
      }
    ],
    prediction: {
      locationName: 'Chooralmala Riverbank, Meppadi Panchayat, Vythiri Taluk, Wayanad District, Kerala - 673577',
      timestamp: new Date().toISOString(),
      overallRisk: 'critical',
      peakInundationHour: 18,
      maxPredictedWaterLevelM: 4.10,
      aiConfidenceScore: 96.8,
      lstmHydrograph: [
        { hour: 0, predictedWaterLevel: 0.5, rainfall: 18 },
        { hour: 3, predictedWaterLevel: 1.1, rainfall: 42 },
        { hour: 6, predictedWaterLevel: 1.8, rainfall: 88 },
        { hour: 9, predictedWaterLevel: 2.8, rainfall: 115 },
        { hour: 12, predictedWaterLevel: 3.4, rainfall: 130 },
        { hour: 15, predictedWaterLevel: 3.9, rainfall: 95 },
        { hour: 18, predictedWaterLevel: 4.1, rainfall: 50 },
        { hour: 21, predictedWaterLevel: 3.7, rainfall: 25 },
        { hour: 24, predictedWaterLevel: 2.9, rainfall: 10 }
      ],
      unetSpatialGrid: [
        { zoneId: 'zone-1', inundationDepth: 3.45, certaintyScore: 0.97 },
        { zoneId: 'zone-2', inundationDepth: 1.15, certaintyScore: 0.92 },
        { zoneId: 'zone-3', inundationDepth: 0.10, certaintyScore: 0.98 },
        { zoneId: 'zone-4', inundationDepth: 4.10, certaintyScore: 0.99 },
        { zoneId: 'zone-5', inundationDepth: 0.00, certaintyScore: 0.99 }
      ],
      xaiAttribution: [
        {
          factor: 'Monsoon Cloudburst Rainfall (mm/hr)',
          importancePercent: 42,
          explanation: 'Extreme heavy precipitation (>120mm/hr) over Chaliyar catchment exceeded soil saturation limits in Western Ghats.'
        },
        {
          factor: 'Debris Flow & River Discharge (m³/s)',
          importancePercent: 29,
          explanation: 'Upstream Chaliyar gauge registered severe surge of 2,850 m³/s rushing toward Chooralmala bridge.'
        },
        {
          factor: 'Western Ghats Steep Terrain Elevation (m)',
          importancePercent: 17,
          explanation: 'High elevation gradient between Punchirimattom (920m) and Chooralmala (710m) funneled flash water into lowlands.'
        },
        {
          factor: 'Soil Saturation & Landslide Vulnerability Index',
          importancePercent: 12,
          explanation: 'Continuous 72h rains brought soil moisture index to 96%, triggering zero water infiltration.'
        }
      ]
    },
    routes: [
      {
        id: 'route-wayanad-1',
        routeName: 'Route Alpha: Meppadi-Kalpetta State Highway (SH-29)',
        originZone: 'Chooralmala Riverbank, Meppadi, Wayanad, Kerala - 673577',
        destinationShelter: 'Vellarimala Relief Camp, Wayanad, Kerala - 673577',
        distanceKm: 9.2,
        estimatedTimeMins: 24,
        historicalAvgTimeMins: 22,
        status: 'safe',
        elevationProfile: 'Ascending +140m incline along Vythiri ridge',
        waypoints: [
          { lat: 11.6120, lng: 76.0840, status: 'flooded' },
          { lat: 11.6160, lng: 76.0880, status: 'clear' },
          { lat: 11.6200, lng: 76.0900, status: 'clear' }
        ],
        xaiReasoning: 'Selected by NDRF Evacuation AI: Bypasses submerged Chooralmala Causeway via elevated SH-29 Meppadi ridge ramp.'
      },
      {
        id: 'route-wayanad-2',
        routeName: 'Route Bravo: Mundakkai Estate Cut-Off Road',
        originZone: 'Mundakkai Primary Basin, Meppadi, Wayanad, Kerala - 673577',
        destinationShelter: 'Punchirimattom Staging Camp, Wayanad, Kerala - 673577',
        distanceKm: 5.4,
        estimatedTimeMins: 28,
        historicalAvgTimeMins: 18,
        status: 'caution',
        elevationProfile: 'Steep hill incline +195m',
        waypoints: [
          { lat: 11.6150, lng: 76.0860, status: 'flooded' },
          { lat: 11.6220, lng: 76.0910, status: 'clear' },
          { lat: 11.6280, lng: 76.0950, status: 'clear' }
        ],
        xaiReasoning: 'Severe 55% travel delay spike due to landslide debris and mud accumulation at Mundakkai culvert.'
      },
      {
        id: 'route-wayanad-3',
        routeName: 'Route Charlie: Chooralmala Lowland Causeway Link',
        originZone: 'Chooralmala Riverbank, Meppadi, Wayanad, Kerala - 673577',
        destinationShelter: 'Vythiri High School Camp, Wayanad, Kerala - 673576',
        distanceKm: 6.8,
        estimatedTimeMins: 999,
        historicalAvgTimeMins: 16,
        status: 'submerged_blocked',
        elevationProfile: 'Low basin river crossing (0m clearance)',
        waypoints: [
          { lat: 11.6110, lng: 76.0830, status: 'flooded' },
          { lat: 11.6140, lng: 76.0850, status: 'flooded' }
        ],
        xaiReasoning: 'COMPLETELY BLOCKED: River water overflow exceeds 2.1m over Chooralmala Bailey bridge approach.'
      }
    ],
    resources: {
      boatsRequired: 24,
      boatsAllocated: 24,
      ambulancesRequired: 18,
      ambulancesAllocated: 18,
      sheltersCapacityRequired: 8500,
      sheltersCapacityAllocated: 10200,
      rescueTeamsRequired: 28,
      rescueTeamsAllocated: 28,
      waterPumpsRequired: 35,
      waterPumpsAllocated: 32,
      sandbagsRequired: 65000,
      sandbagsAllocated: 60000
    },
    agents: [
      {
        agentId: 'rescue',
        agentName: 'NDRF 4th Battalion Rescue Agent',
        role: 'Coordinates NDRF & Fire Force Zodiac boats in Chooralmala and Mundakkai.',
        currentAction: 'Deployed 10 motorboats to Chooralmala Bridge sector to evacuate 85 trapped citizens.',
        status: 'active',
        confidencePercent: 97,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Scanned Chooralmala depth sensor: 1.85m water overflow.',
          'Dispatched 10 NDRF Zodiac boats from Meppadi Staging Hub.',
          'Established satellite comms link with District Collector Wayanad.'
        ],
        allocatedTarget: 'Chooralmala Riverbank, Meppadi, Wayanad - 673577',
        xaiRationale: 'Chooralmala has maximum population density near flooded riverbank. Priority tier 1 evacuation.'
      },
      {
        agentId: 'hospital',
        agentName: 'Wayanad Health & Medical Triage Agent',
        role: 'Manages ICU beds at WIMS Medical College & Meppadi CHC.',
        currentAction: 'Reserved 35 trauma ICU beds at WIMS Medical College Meppadi and dispatched 8 ambulances.',
        status: 'coordinating',
        confidencePercent: 98,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Confirmed Meppadi CHC is operating on 100% backup solar generator.',
          'Locked emergency oxygen reserves for hypothermia patients.'
        ],
        allocatedTarget: 'Meppadi CHC & WIMS Medical College, Wayanad - 673577',
        xaiRationale: 'Meppadi CHC is located on high elevation (+780m) safe zone with immediate ambulance access.'
      },
      {
        agentId: 'traffic',
        agentName: 'Kerala Traffic Police Smart Control Agent',
        role: 'Regulates SH-29 emergency corridor and locks flooded causeway entries.',
        currentAction: 'Barricaded Chooralmala causeway and opened green wave signal for ambulances on SH-29.',
        status: 'active',
        confidencePercent: 96,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Automatic boom barrier deployed at Chooralmala bridge approach.',
          'Green signal sequence active for rescue convoy on Kalpetta-Meppadi road.'
        ],
        allocatedTarget: 'SH-29 Meppadi Highway Corridor',
        xaiRationale: 'Prevents civilian vehicles from entering 1.85m deep flash flood zone.'
      },
      {
        agentId: 'resource',
        agentName: 'District Disaster Supply Logistics Agent',
        role: 'Dispatches high-power dewatering pumps and food relief packages.',
        currentAction: 'Sent 12 high-capacity water pumps & 15,000 sandbags to Mundakkai Power Substation.',
        status: 'active',
        confidencePercent: 94,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Substation threat alert: Water level approaching transformer coil.',
          'Dispatched 12 diesel pumps from Kalpetta Central Warehouse.'
        ],
        allocatedTarget: 'Mundakkai Substation, Wayanad - 673577',
        xaiRationale: 'Protecting substation prevents power blackout across 42,000 homes in Meppadi panchayat.'
      }
    ]
  },
  {
    id: 'chennai-tamilnadu',
    cityName: 'Chennai Coastal & Adyar Delta',
    district: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600020',
    landmark: 'Adyar River Basin & Saidapet Bridge',
    formattedAddress: 'Adyar River Basin, Saidapet Zone, Chennai District, Tamil Nadu - 600020',
    coordinates: { lat: 13.0827, lng: 80.2707 },
    basinName: 'Adyar & Cooum Coastal Estuary',
    riverDischargeM3s: 3100,
    rainFactor: 2.3,
    zones: [
      {
        id: 'zone-c1',
        name: 'Adyar Riverbank, Saidapet Zone, Chennai, Tamil Nadu - 600015',
        elevationMeters: 2.5,
        populationDensity: 28500,
        currentWaterDepthMeters: 1.40,
        predictedWaterDepth24h: 2.80,
        riskLevel: 'critical',
        criticalInfrastructure: ['Saidapet Adyar Bridge', 'Chennai Corporation Primary Health Centre', 'Maraimalai Adigar Bridge'],
        status: 'inundated',
        lat: 13.0220,
        lng: 80.2240
      },
      {
        id: 'zone-c2',
        name: 'Velachery Underground Metro Causeway, Chennai, Tamil Nadu - 600042',
        elevationMeters: 1.9,
        populationDensity: 34000,
        currentWaterDepthMeters: 1.10,
        predictedWaterDepth24h: 2.20,
        riskLevel: 'critical',
        criticalInfrastructure: ['Velachery MRTS Railway Station', 'Phoenix Substation Gate', 'Grand Southern Trunk Highway'],
        status: 'inundated',
        lat: 12.9800,
        lng: 80.2200
      },
      {
        id: 'zone-c3',
        name: 'Rajiv Gandhi Govt General Hospital, Park Town, Chennai, Tamil Nadu - 600003',
        elevationMeters: 6.8,
        populationDensity: 18000,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.15,
        riskLevel: 'moderate',
        criticalInfrastructure: ['Rajiv Gandhi Govt General Hospital Trauma Wing', 'Chennai Central Metro Hub', 'Southern Railway HQ'],
        status: 'safe',
        lat: 13.0820,
        lng: 80.2750
      },
      {
        id: 'zone-c4',
        name: 'Tambaram Mudichur Submerged Basin, Chennai, Tamil Nadu - 600048',
        elevationMeters: 3.2,
        populationDensity: 21000,
        currentWaterDepthMeters: 1.65,
        predictedWaterDepth24h: 3.10,
        riskLevel: 'critical',
        criticalInfrastructure: ['Mudichur Lake Sluice Gate', 'Tambaram Bus Terminus', 'Air Force Station Staging Base'],
        status: 'inundated',
        lat: 12.9250,
        lng: 80.1150
      },
      {
        id: 'zone-c5',
        name: 'OMR IT Corridor, Perungudi, Chennai, Tamil Nadu - 600096',
        elevationMeters: 4.8,
        populationDensity: 26000,
        currentWaterDepthMeters: 0.20,
        predictedWaterDepth24h: 0.60,
        riskLevel: 'moderate',
        criticalInfrastructure: ['Perungudi Emergency Relief Shelter', 'Old Mahabalipuram Road Substation', 'Taramani Tech Park'],
        status: 'at_risk',
        lat: 12.9650,
        lng: 80.2430
      }
    ],
    prediction: {
      locationName: 'Adyar River Basin, Saidapet Zone, Chennai District, Tamil Nadu - 600020',
      timestamp: new Date().toISOString(),
      overallRisk: 'critical',
      peakInundationHour: 15,
      maxPredictedWaterLevelM: 3.10,
      aiConfidenceScore: 95.4,
      lstmHydrograph: [
        { hour: 0, predictedWaterLevel: 0.4, rainfall: 22 },
        { hour: 3, predictedWaterLevel: 0.9, rainfall: 58 },
        { hour: 6, predictedWaterLevel: 1.6, rainfall: 95 },
        { hour: 9, predictedWaterLevel: 2.4, rainfall: 125 },
        { hour: 12, predictedWaterLevel: 2.9, rainfall: 110 },
        { hour: 15, predictedWaterLevel: 3.1, rainfall: 70 },
        { hour: 18, predictedWaterLevel: 2.8, rainfall: 35 },
        { hour: 21, predictedWaterLevel: 2.2, rainfall: 15 },
        { hour: 24, predictedWaterLevel: 1.5, rainfall: 5 }
      ],
      unetSpatialGrid: [
        { zoneId: 'zone-c1', inundationDepth: 2.80, certaintyScore: 0.96 },
        { zoneId: 'zone-c2', inundationDepth: 2.20, certaintyScore: 0.94 },
        { zoneId: 'zone-c3', inundationDepth: 0.15, certaintyScore: 0.98 },
        { zoneId: 'zone-c4', inundationDepth: 3.10, certaintyScore: 0.97 },
        { zoneId: 'zone-c5', inundationDepth: 0.60, certaintyScore: 0.93 }
      ],
      xaiAttribution: [
        {
          factor: 'Northeast Monsoon Extreme Rainfall (mm/hr)',
          importancePercent: 40,
          explanation: 'Cyclone coastal feeder band delivered 125mm/hr rain across Chennai city catchment.'
        },
        {
          factor: 'Chembarambakkam Lake Reservoir Discharge Rate',
          importancePercent: 32,
          explanation: 'Emergency release gates opened discharging 18,000 cusecs into Adyar river channel.'
        },
        {
          factor: 'High Tide Ocean Backwater Lock',
          importancePercent: 18,
          explanation: 'Bay of Bengal spring tide (+1.2m) restricted estuarine outflow at Adyar mouth.'
        },
        {
          factor: 'Urban Drainage Bottlenecks & Low Elevation Sinks',
          importancePercent: 10,
          explanation: 'Velachery and Mudichur basin elevations (<3m) created immediate surface pooling.'
        }
      ]
    },
    routes: [
      {
        id: 'route-chennai-1',
        routeName: 'Route Alpha: Anna Salai Elevated Corridor (GST Highway)',
        originZone: 'Adyar Riverbank, Saidapet, Chennai, Tamil Nadu - 600015',
        destinationShelter: 'OMR Perungudi Relief Base, Chennai, Tamil Nadu - 600096',
        distanceKm: 7.8,
        estimatedTimeMins: 20,
        historicalAvgTimeMins: 18,
        status: 'safe',
        elevationProfile: 'Elevated flyover corridor +8m above street level',
        waypoints: [
          { lat: 13.0220, lng: 80.2240, status: 'flooded' },
          { lat: 13.0000, lng: 80.2350, status: 'clear' },
          { lat: 12.9650, lng: 80.2430, status: 'clear' }
        ],
        xaiReasoning: 'Bypasses flooded Saidapet Adyar causeway via Gemini & Guindy elevated flyover network.'
      },
      {
        id: 'route-chennai-2',
        routeName: 'Route Bravo: Velachery Main Road Arterial',
        originZone: 'Velachery Low Basin, Chennai, Tamil Nadu - 600042',
        destinationShelter: 'Guindy Elevated Relief Shelter, Chennai, Tamil Nadu - 600032',
        distanceKm: 6.2,
        estimatedTimeMins: 36,
        historicalAvgTimeMins: 20,
        status: 'caution',
        elevationProfile: 'Flat urban basin with 0.8m surface water logging',
        waypoints: [
          { lat: 12.9780, lng: 80.2200, status: 'flooded' },
          { lat: 12.9900, lng: 80.2100, status: 'clear' },
          { lat: 13.0060, lng: 80.2020, status: 'clear' }
        ],
        xaiReasoning: 'Critical +80% travel delay surge due to monsoon waterlogging along Velachery Bypass road.'
      }
    ],
    resources: {
      boatsRequired: 50,
      boatsAllocated: 46,
      ambulancesRequired: 35,
      ambulancesAllocated: 35,
      sheltersCapacityRequired: 22000,
      sheltersCapacityAllocated: 25000,
      rescueTeamsRequired: 40,
      rescueTeamsAllocated: 38,
      waterPumpsRequired: 80,
      waterPumpsAllocated: 72,
      sandbagsRequired: 150000,
      sandbagsAllocated: 140000
    },
    agents: [
      {
        agentId: 'rescue',
        agentName: 'Tamil Nadu Fire & Rescue Services (TNFRS) Agent',
        role: 'Coordinates rubber dinghies and NDRF motorboats in Velachery and Saidapet.',
        currentAction: 'Deploying 16 inflatable boats to Velachery Lake View street to evacuate 210 residents.',
        status: 'active',
        confidencePercent: 96,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Velachery water level reached 1.10m.',
          'Dispatched 16 TNFRS Zodiac boats from Guindy Depot.',
          'Established shelter staging at Perungudi IT Park.'
        ],
        allocatedTarget: 'Velachery Metro Causeway, Chennai - 600042',
        xaiRationale: 'High population density in low-elevation Velachery requires immediate amphibious deployment.'
      },
      {
        agentId: 'hospital',
        agentName: 'Greater Chennai Health & Emergency Agent',
        role: 'Monitors RGGGH and Stanley Medical College ICU bed availability.',
        currentAction: 'Re-routing trauma ambulances to RGGGH Park Town and locking 60 emergency beds.',
        status: 'coordinating',
        confidencePercent: 98,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Confirmed RGGGH power backup online on high elevation ground (+6.8m).',
          'Reserved emergency blood bank supplies.'
        ],
        allocatedTarget: 'RGGGH Park Town, Chennai - 600003',
        xaiRationale: 'RGGGH is the primary tertiary trauma facility unaffected by river inundation.'
      },
      {
        agentId: 'traffic',
        agentName: 'Greater Chennai Traffic Police Control Agent',
        role: 'Manages smart signals on GST Road and closes flooded subways.',
        currentAction: 'Locking Saidapet Adyar bridge and directing vehicles to Guindy flyover.',
        status: 'active',
        confidencePercent: 95,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Saidapet bridge water sensor triggered closure alarm.',
          'GST Road flyover converted to 100% emergency green wave.'
        ],
        allocatedTarget: 'GST Road Elevated Corridor',
        xaiRationale: 'Prevents commuter vehicles from entering submerged Adyar river overflow.'
      },
      {
        agentId: 'resource',
        agentName: 'GCC Disaster Logistics & Supply Agent',
        role: 'Coordinates high-volume heavy duty dewatering pumps.',
        currentAction: 'Dispatched 20 heavy-duty 100HP pumps to Velachery underground railway causeway.',
        status: 'active',
        confidencePercent: 93,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Dispatched 20 high-capacity pumps from Central GCC Yard.',
          'Positioned 30,000 sandbags along Mudichur lake bund.'
        ],
        allocatedTarget: 'Velachery Causeway & Mudichur Bund',
        xaiRationale: 'Dewatering Velachery causeway restores road access to 80,000 trapped residents.'
      }
    ]
  },
  {
    id: 'mumbai-maharashtra',
    cityName: 'Mumbai Coastal & Mithi Basin',
    district: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400013',
    landmark: 'Mithi River Causeway & BKC Hub',
    formattedAddress: 'Mithi River Causeway, Kurla West Ward, Mumbai District, Maharashtra - 400013',
    coordinates: { lat: 19.0760, lng: 72.8777 },
    basinName: 'Mithi River & Mahim Creek Estuary',
    riverDischargeM3s: 3400,
    rainFactor: 2.5,
    zones: [
      {
        id: 'zone-m1',
        name: 'Kurla West Mithi Causeway, Kurla, Mumbai, Maharashtra - 400070',
        elevationMeters: 3.1,
        populationDensity: 42000,
        currentWaterDepthMeters: 1.60,
        predictedWaterDepth24h: 3.20,
        riskLevel: 'critical',
        criticalInfrastructure: ['Kurla Local Railway Junction', 'Mithi River Outfall Gate', 'LBS Marg Causeway'],
        status: 'inundated',
        lat: 19.0650,
        lng: 72.8790
      },
      {
        id: 'zone-m2',
        name: 'Bandra Kurla Complex (BKC), Bandra East, Mumbai, Maharashtra - 400051',
        elevationMeters: 5.5,
        populationDensity: 38000,
        currentWaterDepthMeters: 0.35,
        predictedWaterDepth24h: 1.10,
        riskLevel: 'severe',
        criticalInfrastructure: ['BKC Financial Center', 'MMRDA Relief Base', 'City Telecom Exchange'],
        status: 'at_risk',
        lat: 19.0600,
        lng: 72.8680
      },
      {
        id: 'zone-m3',
        name: 'KEM Hospital & Parel Trauma Hub, Parel, Mumbai, Maharashtra - 400012',
        elevationMeters: 12.4,
        populationDensity: 24000,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.05,
        riskLevel: 'moderate',
        criticalInfrastructure: ['KEM Hospital Level-1 Trauma Wing', 'Tata Memorial Center', 'Emergency Blood Reserve'],
        status: 'safe',
        lat: 19.0020,
        lng: 72.8410
      },
      {
        id: 'zone-m4',
        name: 'Hindmata Dadar Lowland Basin, Dadar East, Mumbai, Maharashtra - 400014',
        elevationMeters: 1.8,
        populationDensity: 31000,
        currentWaterDepthMeters: 1.25,
        predictedWaterDepth24h: 2.60,
        riskLevel: 'critical',
        criticalInfrastructure: ['Hindmata Underground Pumping Storage', 'Dadar TT Circle Junction', 'Parel Flyover Ramp'],
        status: 'inundated',
        lat: 19.0120,
        lng: 72.8430
      },
      {
        id: 'zone-m5',
        name: 'Andheri Subway Sector, Andheri East, Mumbai, Maharashtra - 400069',
        elevationMeters: 4.0,
        populationDensity: 35000,
        currentWaterDepthMeters: 0.90,
        predictedWaterDepth24h: 1.90,
        riskLevel: 'severe',
        criticalInfrastructure: ['Andheri Railway Subway', 'WEH Metro Station', 'SEEPZ Substation Gate'],
        status: 'at_risk',
        lat: 19.1190,
        lng: 72.8460
      }
    ],
    prediction: {
      locationName: 'Mithi River Causeway, Kurla West Ward, Mumbai District, Maharashtra - 400013',
      timestamp: new Date().toISOString(),
      overallRisk: 'critical',
      peakInundationHour: 16,
      maxPredictedWaterLevelM: 3.20,
      aiConfidenceScore: 96.1,
      lstmHydrograph: [
        { hour: 0, predictedWaterLevel: 0.5, rainfall: 30 },
        { hour: 3, predictedWaterLevel: 1.2, rainfall: 75 },
        { hour: 6, predictedWaterLevel: 2.0, rainfall: 110 },
        { hour: 9, predictedWaterLevel: 2.7, rainfall: 140 },
        { hour: 12, predictedWaterLevel: 3.1, rainfall: 120 },
        { hour: 16, predictedWaterLevel: 3.2, rainfall: 80 },
        { hour: 20, predictedWaterLevel: 2.6, rainfall: 40 },
        { hour: 24, predictedWaterLevel: 1.8, rainfall: 15 }
      ],
      unetSpatialGrid: [
        { zoneId: 'zone-m1', inundationDepth: 3.20, certaintyScore: 0.98 },
        { zoneId: 'zone-m2', inundationDepth: 1.10, certaintyScore: 0.92 },
        { zoneId: 'zone-m3', inundationDepth: 0.05, certaintyScore: 0.99 },
        { zoneId: 'zone-m4', inundationDepth: 2.60, certaintyScore: 0.96 },
        { zoneId: 'zone-m5', inundationDepth: 1.90, certaintyScore: 0.94 }
      ],
      xaiAttribution: [
        {
          factor: 'Monsoon Extreme Cloudburst (mm/hr)',
          importancePercent: 44,
          explanation: 'Extratropical monsoon trough generated 140mm/hr intense cloudburst over Powai & Vihar lake catchments.'
        },
        {
          factor: 'Mithi River Basin Overflow & Vihar Spillway Discharge',
          importancePercent: 30,
          explanation: 'Vihar lake water level reached 100% capacity, spilling 3,400 m³/s into narrow Mithi river bed.'
        },
        {
          factor: 'Mahim Bay High Tide Spring Tide Lock',
          importancePercent: 16,
          explanation: 'Arabian Sea high tide (+4.6m) created hydrodynamic backwater pressure locking Mithi river mouth.'
        },
        {
          factor: 'Urban Lowland Pockets & Drainage Saturation',
          importancePercent: 10,
          explanation: 'Hindmata & Kurla West low elevations (<2m) caused immediate city storm drainage reversal.'
        }
      ]
    },
    routes: [
      {
        id: 'route-mumbai-1',
        routeName: 'Route Alpha: Eastern Express Highway Elevated Viaduct',
        originZone: 'Kurla West Mithi Causeway, Mumbai, Maharashtra - 400070',
        destinationShelter: 'KEM Hospital Relief Base, Parel, Mumbai - 400012',
        distanceKm: 8.5,
        estimatedTimeMins: 22,
        status: 'safe',
        elevationProfile: 'Elevated flyover highway +12m clearance',
        waypoints: [
          { lat: 19.0650, lng: 72.8790, status: 'flooded' },
          { lat: 19.0300, lng: 72.8600, status: 'clear' },
          { lat: 19.0020, lng: 72.8410, status: 'clear' }
        ],
        xaiReasoning: 'Bypasses submerged LBS Marg and Kurla railway underpass via Eastern Express Highway flyover.'
      }
    ],
    resources: {
      boatsRequired: 45,
      boatsAllocated: 42,
      ambulancesRequired: 30,
      ambulancesAllocated: 30,
      sheltersCapacityRequired: 18000,
      sheltersCapacityAllocated: 21000,
      rescueTeamsRequired: 36,
      rescueTeamsAllocated: 35,
      waterPumpsRequired: 90,
      waterPumpsAllocated: 84,
      sandbagsRequired: 140000,
      sandbagsAllocated: 130000
    },
    agents: [
      {
        agentId: 'rescue',
        agentName: 'BMC Disaster Management & NDRF Unit Agent',
        role: 'Coordinates NDRF 5th Battalion boats along Mithi River and Kurla.',
        currentAction: 'Deploying 14 inflatable boats at Kurla Kranti Nagar to rescue stranded families.',
        status: 'active',
        confidencePercent: 97,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Mithi gauge sensor alarm: 1.60m water depth on LBS causeway.',
          'Dispatched 14 NDRF Zodiac boats from Kalina Staging Hub.',
          'Established evacuation shelter at MMRDA Grounds BKC.'
        ],
        allocatedTarget: 'Kurla West Mithi Causeway, Mumbai - 400070',
        xaiRationale: 'Kurla Kranti Nagar is a low-elevation informal settlement directly on Mithi river bank.'
      },
      {
        agentId: 'hospital',
        agentName: 'BMC Medical & KEM Hospital Emergency Agent',
        role: 'Monitors KEM, Sion, and Nair hospital trauma emergency wings.',
        currentAction: 'Redirecting trauma cases to KEM Hospital Parel (+12.4m elevation) and reserving 50 ICU beds.',
        status: 'coordinating',
        confidencePercent: 98,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'KEM Hospital trauma center power generators confirmed 100% operational.',
          'Sion hospital low-lying basement evacuated to KEM upper floor.'
        ],
        allocatedTarget: 'KEM Hospital, Parel, Mumbai - 400012',
        xaiRationale: 'KEM Hospital is elevated +12.4m above flood level, immune to Mithi river backwater surge.'
      },
      {
        agentId: 'traffic',
        agentName: 'Mumbai Traffic Police Smart Controller Agent',
        role: 'Locks flooded railway subways and enforces green corridors on flyovers.',
        currentAction: 'Closing Andheri and Milan subways; opening EEH flyover green wave for ambulances.',
        status: 'active',
        confidencePercent: 95,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Automatic subway flood barrier activated at Andheri subway.',
          'EEH signal timings locked to 180s green phase.'
        ],
        allocatedTarget: 'Eastern Express Highway Flyover',
        xaiRationale: 'Subways are lethal water traps during high tide cloudbursts. Lock enforcement is mandatory.'
      },
      {
        agentId: 'resource',
        agentName: 'BMC Stormwater Drainage Supply Agent',
        role: 'Operates heavy dewatering pumps at Hindmata and Milan subway.',
        currentAction: 'Running 12 high-capacity 3000GPM pumps at Hindmata underground holding tank.',
        status: 'active',
        confidencePercent: 94,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Hindmata underground water tank filled to 85% capacity.',
          'Pumps discharging water toward Mahim bay via dedicated pipeline.'
        ],
        allocatedTarget: 'Hindmata Dadar Holding Tank, Mumbai - 400014',
        xaiRationale: 'Hindmata dewatering prevents water stagnation on main arterial road connecting South Mumbai.'
      }
    ]
  },
  {
    id: 'guwahati-assam',
    cityName: 'Guwahati Brahmaputra Riverfront',
    district: 'Kamrup Metropolitan',
    state: 'Assam',
    pincode: '781001',
    landmark: 'Zoo Road Canal & Bharalu Riverbank',
    formattedAddress: 'Zoo Road Canal, Bharalu Sector, Kamrup Metropolitan District, Assam - 781001',
    coordinates: { lat: 26.1445, lng: 91.7362 },
    basinName: 'Brahmaputra & Bharalu River Basin',
    riverDischargeM3s: 4200,
    rainFactor: 2.2,
    zones: [
      {
        id: 'zone-g1',
        name: 'Zoo Road Bharalu Canal Riverbank, Guwahati, Assam - 781024',
        elevationMeters: 48.0,
        populationDensity: 19500,
        currentWaterDepthMeters: 1.20,
        predictedWaterDepth24h: 2.50,
        riskLevel: 'critical',
        criticalInfrastructure: ['Zoo Road Bharalu Sluice Gate', 'Geetanagar Substation', 'RBG Civil Hospital'],
        status: 'inundated',
        lat: 26.1680,
        lng: 91.7760
      },
      {
        id: 'zone-g2',
        name: 'GS Road Commercial Hub, Ulubari, Guwahati, Assam - 781007',
        elevationMeters: 51.5,
        populationDensity: 24000,
        currentWaterDepthMeters: 0.50,
        predictedWaterDepth24h: 1.20,
        riskLevel: 'severe',
        criticalInfrastructure: ['GS Road Flyover Junction', 'Ulubari Police Control Hub', 'Central Telecom Tower'],
        status: 'at_risk',
        lat: 26.1520,
        lng: 91.7580
      },
      {
        id: 'zone-g3',
        name: 'Gauhati Medical College & Hospital (GMCH), Bhangagarh, Guwahati, Assam - 781032',
        elevationMeters: 62.0,
        populationDensity: 11000,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.10,
        riskLevel: 'moderate',
        criticalInfrastructure: ['GMCH Level-1 Super-Specialty Trauma Center', 'Regional Blood Reserve', 'Helipad Pad'],
        status: 'safe',
        lat: 26.1480,
        lng: 91.7690
      },
      {
        id: 'zone-g4',
        name: 'Pandu Port & Maligaon Lowland Basin, Guwahati, Assam - 781011',
        elevationMeters: 44.5,
        populationDensity: 16000,
        currentWaterDepthMeters: 1.55,
        predictedWaterDepth24h: 3.10,
        riskLevel: 'critical',
        criticalInfrastructure: ['Pandu Brahmaputra Freight Port', 'Maligaon Railway HQ Yard', 'Inland Waterways Jetty'],
        status: 'inundated',
        lat: 26.1580,
        lng: 91.6980
      },
      {
        id: 'zone-g5',
        name: 'Jalukbari Gauhati University Foothills, Guwahati, Assam - 781014',
        elevationMeters: 75.0,
        populationDensity: 12000,
        currentWaterDepthMeters: 0.0,
        predictedWaterDepth24h: 0.0,
        riskLevel: 'low',
        criticalInfrastructure: ['Gauhati University Emergency Relief Shelter', 'State Disaster Staging Camp', 'High Reservoir Tank'],
        status: 'safe',
        lat: 26.1450,
        lng: 91.6620
      }
    ],
    prediction: {
      locationName: 'Zoo Road Canal, Bharalu Sector, Kamrup Metropolitan District, Assam - 781001',
      timestamp: new Date().toISOString(),
      overallRisk: 'critical',
      peakInundationHour: 17,
      maxPredictedWaterLevelM: 3.10,
      aiConfidenceScore: 94.8,
      lstmHydrograph: [
        { hour: 0, predictedWaterLevel: 0.4, rainfall: 20 },
        { hour: 3, predictedWaterLevel: 0.9, rainfall: 50 },
        { hour: 6, predictedWaterLevel: 1.5, rainfall: 85 },
        { hour: 9, predictedWaterLevel: 2.2, rainfall: 115 },
        { hour: 12, predictedWaterLevel: 2.8, rainfall: 100 },
        { hour: 17, predictedWaterLevel: 3.1, rainfall: 60 },
        { hour: 24, predictedWaterLevel: 2.1, rainfall: 10 }
      ],
      unetSpatialGrid: [
        { zoneId: 'zone-g1', inundationDepth: 2.50, certaintyScore: 0.95 },
        { zoneId: 'zone-g2', inundationDepth: 1.20, certaintyScore: 0.91 },
        { zoneId: 'zone-g3', inundationDepth: 0.10, certaintyScore: 0.98 },
        { zoneId: 'zone-g4', inundationDepth: 3.10, certaintyScore: 0.97 },
        { zoneId: 'zone-g5', inundationDepth: 0.00, certaintyScore: 0.99 }
      ],
      xaiAttribution: [
        {
          factor: 'Brahmaputra River Surge Discharge (m³/s)',
          importancePercent: 45,
          explanation: 'Brahmaputra river water level breached danger mark at Pandu Port (49.68m) causing backflow into Bharalu river.'
        },
        {
          factor: 'Pre-Monsoon & Monsoon Heavy Downpour (mm/hr)',
          importancePercent: 32,
          explanation: 'Severe convective cloudburst delivered 115mm/hr rain over Guwahati hills causing rapid surface runoff.'
        },
        {
          factor: 'Bharalu Sluice Gate Outflow Lock',
          importancePercent: 15,
          explanation: 'High Brahmaputra stage forced emergency closure of Bharalu sluice gates to prevent river inundation.'
        },
        {
          factor: 'Hill Cutting & Urban Siltation Index',
          importancePercent: 8,
          explanation: 'Soil siltation clogged drainage channels in Zoo Road and Anil Nagar lowlands.'
        }
      ]
    },
    routes: [
      {
        id: 'route-guwahati-1',
        routeName: 'Route Alpha: GS Road Elevated Highway to Jalukbari',
        originZone: 'Zoo Road Bharalu Canal, Guwahati, Assam - 781024',
        destinationShelter: 'Gauhati University Relief Shelter, Jalukbari, Assam - 781014',
        distanceKm: 11.2,
        estimatedTimeMins: 26,
        status: 'safe',
        elevationProfile: 'Ascending +27m toward university hill ridge',
        waypoints: [
          { lat: 26.1680, lng: 91.7760, status: 'flooded' },
          { lat: 26.1520, lng: 91.7580, status: 'clear' },
          { lat: 26.1450, lng: 91.6620, status: 'clear' }
        ],
        xaiReasoning: 'Directs rescue vehicles along elevated GS Road flyover and National Highway 37 to Jalukbari high ground.'
      }
    ],
    resources: {
      boatsRequired: 30,
      boatsAllocated: 28,
      ambulancesRequired: 20,
      ambulancesAllocated: 20,
      sheltersCapacityRequired: 12000,
      sheltersCapacityAllocated: 14500,
      rescueTeamsRequired: 25,
      rescueTeamsAllocated: 25,
      waterPumpsRequired: 45,
      waterPumpsAllocated: 40,
      sandbagsRequired: 90000,
      sandbagsAllocated: 85000
    },
    agents: [
      {
        agentId: 'rescue',
        agentName: 'Assam State Disaster Response Force (SDRF) Agent',
        role: 'Coordinates SDRF and NDRF 1st Battalion boats on Brahmaputra & Bharalu.',
        currentAction: 'Deploying 12 motorboats in Pandu Port and Anil Nagar to evacuate 140 residents.',
        status: 'active',
        confidencePercent: 96,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Pandu Brahmaputra gauge reading 49.68m (Above Danger Level).',
          'Dispatched 12 SDRF boats from Azara Base.',
          'Established shelter camp at Jalukbari university campus.'
        ],
        allocatedTarget: 'Pandu Port & Anil Nagar, Guwahati - 781011',
        xaiRationale: 'Pandu Port and Anil Nagar sit below Brahmaputra high water mark. Immediate rescue essential.'
      },
      {
        agentId: 'hospital',
        agentName: 'GMCH Emergency Medical Response Agent',
        role: 'Monitors GMCH Bhangagarh super-specialty trauma beds.',
        currentAction: 'Reserving 40 trauma ICU beds at GMCH Bhangagarh (+62m elevation) and dispatching 6 ambulances.',
        status: 'coordinating',
        confidencePercent: 98,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'GMCH elevation (+62m) confirmed 100% immune from flood backwater.',
          'Emergency oxygen plant locked on full capacity.'
        ],
        allocatedTarget: 'GMCH Bhangagarh, Guwahati - 781032',
        xaiRationale: 'GMCH is the premiere medical hub in Northeast India with high elevation security.'
      },
      {
        agentId: 'traffic',
        agentName: 'Guwahati City Traffic Police Agent',
        role: 'Regulates GS Road green corridors and locks Zoo Road inundated underpasses.',
        currentAction: 'Closing Zoo Road tiniali causeway and maintaining green signals on GS Road flyovers.',
        status: 'active',
        confidencePercent: 95,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Zoo Road water level exceeded 1.2m safety mark.',
          'Diverted city traffic to Ganeshguri flyover.'
        ],
        allocatedTarget: 'GS Road & Ganeshguri Flyover Corridor',
        xaiRationale: 'Prevents commuters from driving into submerged Bharalu canal overflow.'
      },
      {
        agentId: 'resource',
        agentName: 'Guwahati Metropolitan Development Logistics Agent',
        role: 'Operates heavy dewatering pumps at Bharalu sluice gates.',
        currentAction: 'Running 8 diesel high-flow pumps at Bharalu outfall sluice gate.',
        status: 'active',
        confidencePercent: 92,
        lastDecisionTimestamp: new Date().toLocaleTimeString(),
        agentLogs: [
          'Bharalu sluice gates closed against Brahmaputra backflow.',
          'Pumps operating at 4,500 m³/hr discharge capacity.'
        ],
        allocatedTarget: 'Bharalu Sluice Gate, Guwahati - 781001',
        xaiRationale: 'Pumping water over closed sluice gates reduces urban flood depth across Guwahati city core.'
      }
    ]
  }
];

export const INITIAL_INDIAN_DIGITAL_TWIN_STATE: DigitalTwinState = {
  cityName: INDIAN_DISASTER_PRESETS[0].cityName,
  simulatedTimeHour: 6,
  rainIntensityFactor: 85,
  riverDischargeRate: INDIAN_DISASTER_PRESETS[0].riverDischargeM3s,
  zones: INDIAN_DISASTER_PRESETS[0].zones,
  prediction: INDIAN_DISASTER_PRESETS[0].prediction,
  routes: INDIAN_DISASTER_PRESETS[0].routes,
  resources: INDIAN_DISASTER_PRESETS[0].resources,
  agents: INDIAN_DISASTER_PRESETS[0].agents
};
