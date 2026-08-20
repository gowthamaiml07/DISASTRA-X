import { AlertTemplate } from '../types/alertEngine';

export const DISASTER_TEMPLATES: AlertTemplate[] = [
  // 1. FLOOD
  {
    id: 'tmpl-flood-evac-01',
    category: 'flood',
    stage: 'evacuation',
    title: 'Flash Flood Immediate Low-Lying Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `🚨 NDMA CRITICAL FLOOD EVACUATION DIRECTIVE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
⚠️ SEVERITY: CRITICAL FLASH FLOOD INUNDATION
📍 SECTOR: {{ZONE_NAME}}
🌊 WATER DEPTH: {{WATER_DEPTH}}m (Surge: {{HYDRO_TREND}})
🌧️ 24HR RAINFALL: {{RAINFALL}}mm | River Discharge: {{DISCHARGE}} m³/s
🏃 DIRECTIVE: EVACUATE GROUND FLOORS & LOW ELEVATION HOMES IMMEDIATELY.
🏫 DESIGNATED SAFE SHELTER: {{SHELTER_NAME}} ({{SHELTER_DISTANCE}}km via {{SAFE_ROUTE}})
🗺️ EVACUATION ROUTE: {{NAV_URL}}
🚑 MEDICAL EMERGENCY EMS: {{EMS_UNIT}}
📞 24x7 DISASTER HELPLINES: 112 (ERSS) / 1077 (District Control)
🕒 DISPATCH TIME: {{TIMESTAMP}}
══════════════════════════════════════════════════════`,
    compactTemplate: `🚨 [CRITICAL FLOOD] {{ZONE_NAME}}: Water {{WATER_DEPTH}}m rising. Evacuate now to {{SHELTER_NAME}}. Route: {{NAV_URL}} | Helpline: 112 [{{TIMESTAMP}}]`,
    targetAudience: 'All Residents in Flood Inundation Polygon & Low-Lying Zones',
    urgency: 'Immediate',
    keywords: ['flash flood', 'water rising', 'river overflow', 'inundation', 'evacuate'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'google_messages', 'mobile_sms']
  },
  {
    id: 'tmpl-flood-warn-02',
    category: 'flood',
    stage: 'warning',
    title: 'River Basin Surge Early Precautionary Warning',
    severity: 'HIGH',
    fullTemplate: `⚠️ NDMA RIVER BASIN FLOOD ALERT: {{ZONE_NAME}}
══════════════════════════════════════════════════════
🌊 STATUS: River stage approaching danger mark ({{WATER_DEPTH}}m).
🌧️ PREDICTED RAINFALL: Heavy precipitation forecast next 6-12 hours.
🛡️ INSTRUCTIONS: Move valuable documents and electrical appliances to upper floors. Keep emergency go-bag ready with drinking water, dry rations, flashlight, and medications.
🏫 PREPARED SHELTER: {{SHELTER_NAME}} open for voluntary relocation.
📞 DISASTER HELPLINE: 112 / 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `⚠️ [FLOOD WARNING] {{ZONE_NAME}}: River water {{WATER_DEPTH}}m approaching danger mark. Prepare emergency kits. Relocate if needed. Helpline: 112`,
    targetAudience: 'River Basin Communities & Downstream Residents',
    urgency: 'High',
    keywords: ['flood warning', 'river alert', 'precaution', 'rising water'],
    recommendedChannels: ['sms', 'push', 'email', 'dashboard']
  },
  {
    id: 'tmpl-flood-shelter-03',
    category: 'flood',
    stage: 'shelter',
    title: 'Relief Shelter Staging & Bed Capacity Notice',
    severity: 'MODERATE',
    fullTemplate: `🏫 NDMA RELIEF CAMP & SHELTER DIRECTIVE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Designated High-Ground Relief Shelter: {{SHELTER_NAME}}
📍 Location: {{SHELTER_DISTANCE}}km from central sector
🛏️ Status: Open 24/7 with food, clean drinking water, medical triage, and power backup.
🚗 Recommended Safe Access: {{SAFE_ROUTE}}
📞 Camp Coordinator: 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🏫 [SHELTER OPEN] {{SHELTER_NAME}} is operational with beds, food & medical aid. Distance: {{SHELTER_DISTANCE}}km. Route: {{NAV_URL}}`,
    targetAudience: 'Evacuated Families & Displaced Citizens',
    urgency: 'Standard',
    keywords: ['shelter', 'relief camp', 'food', 'safe haven'],
    recommendedChannels: ['sms', 'push', 'dashboard']
  },
  {
    id: 'tmpl-flood-medical-04',
    category: 'flood',
    stage: 'medical',
    title: 'Waterborne Epidemic & Emergency Triage Dispatch',
    severity: 'HIGH',
    fullTemplate: `🚑 EMERGENCY MEDICAL RELIEF ADVISORY: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Mobile Medical Triage Units & SDRF Paramilitary Ambulances staged at {{SHELTER_NAME}}.
⚠️ HEALTH DIRECTIVE: Boil all drinking water. Avoid walking in stagnant flood water. Report fever or diarrhea immediately.
📞 Medical Emergency Hotline: 108 / 112
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🚑 [MEDICAL AID] Mobile health units deployed at {{SHELTER_NAME}}. Boil drinking water. Emergency EMS Call: 108 / 112`,
    targetAudience: 'Hospitals, Vulnerable Citizens, Elderly & Relief Camps',
    urgency: 'High',
    keywords: ['medical', 'ambulance', 'hospital', 'health alert'],
    recommendedChannels: ['sms', 'push', 'email']
  },
  {
    id: 'tmpl-flood-rescue-05',
    category: 'flood',
    stage: 'rescue',
    title: 'NDRF / SDRF Inundation Boat Rescue Operations',
    severity: 'CRITICAL',
    fullTemplate: `🛡️ NDRF SEARCH & RESCUE ACTIVE OPERATIONS: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Motorized Inflatable Rescue Boats (IRB) and SDRF personnel are conducting sweeps in submerged sectors.
📍 STRANDED CITIZENS: Move to highest rooftop or balcony. Wave bright colored cloth or flash phone lights for boat crews.
📞 SOS Dispatch Line: 112 (State Control Room)
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🛡️ [RESCUE IN PROGRESS] Boats operating in {{ZONE_NAME}}. If stranded, move to rooftop & signal with flashlight. SOS Call: 112`,
    targetAudience: 'Stranded Citizens & Disaster Response Units',
    urgency: 'Immediate',
    keywords: ['rescue boat', 'ndrf', 'sdrf', 'stranded', 'sos'],
    recommendedChannels: ['sms', 'push', 'google_messages', 'mobile_sms', 'dashboard']
  },
  {
    id: 'tmpl-flood-recovery-06',
    category: 'flood',
    stage: 'recovery',
    title: 'Flood Receding & All-Clear Safe Return Notice',
    severity: 'LOW',
    fullTemplate: `🟢 NDMA DISASTER ALL-CLEAR & RECOVERY NOTICE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Flood water levels have receded below threshold (Current: {{WATER_DEPTH}}m).
🛡️ STATUS: Primary flood emergency alert withdrawn.
🏠 SAFE RE-ENTRY: Residents may return under ward officer supervision. Inspect electrical wiring before turning on main breakers.
📞 Relief Support Helpline: 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🟢 [ALL-CLEAR] Flood receded in {{ZONE_NAME}}. Safe to return under ward guidance. Check electrical breakers. Info: 1077`,
    targetAudience: 'All Residents & Community Ward Members',
    urgency: 'Standard',
    keywords: ['all-clear', 'receding', 'safe return', 'recovery'],
    recommendedChannels: ['sms', 'push', 'email', 'dashboard']
  },

  // 2. CYCLONE
  {
    id: 'tmpl-cyclone-evac-01',
    category: 'cyclone',
    stage: 'evacuation',
    title: 'Severe Cyclonic Storm Coastal Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `🌪️ NDMA CYCLONE RED WARNING & EVACUATION: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Severe Cyclonic Storm landfall expected within 6 hours. Wind gusts exceeding 140 km/h with 3m storm surge.
🏃 DIRECTIVE: MANDATORY EVACUATION of all kutcha houses and coastal zones within 5km of coastline.
🏫 PUCCA CYCLONE SHELTER: {{SHELTER_NAME}} ({{SHELTER_DISTANCE}}km)
📞 Control Helpline: 112 / 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🌪️ [CYCLONE RED ALERT] Landfall near {{ZONE_NAME}}. Wind 140km/h. Evacuate coastal strip to {{SHELTER_NAME}}. Helpline: 112`,
    targetAudience: 'Coastal Settlements, Fishermen & Low-Lying Habitations',
    urgency: 'Immediate',
    keywords: ['cyclone', 'storm surge', 'gale wind', 'coastal evacuation'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'google_messages', 'mobile_sms']
  },
  {
    id: 'tmpl-cyclone-warn-02',
    category: 'cyclone',
    stage: 'warning',
    title: 'Cyclonic Weather Pre-Landfall Advisory',
    severity: 'HIGH',
    fullTemplate: `🌪️ CYCLONE TRACKING ADVISORY: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Deep depression intensifying into cyclonic storm. Strong squalls and heavy rainfall expected.
🛡️ DIRECTIVE: Fasten loose roof sheets. Keep mobile phones fully charged and power banks ready. Avoid venturing near sea or riverbanks.
📞 Helpline: 112 / 1077`,
    compactTemplate: `🌪️ [CYCLONE WARNING] Squall winds & rain heading to {{ZONE_NAME}}. Secure rooftops, charge devices & stay indoors. Helpline: 112`,
    targetAudience: 'General Public & Fishermen',
    urgency: 'High',
    keywords: ['cyclone alert', 'squall', 'landfall', 'precaution'],
    recommendedChannels: ['sms', 'push', 'email', 'dashboard']
  },

  // 3. EARTHQUAKE
  {
    id: 'tmpl-earthquake-evac-01',
    category: 'earthquake',
    stage: 'evacuation',
    title: 'High Magnitude Seismic Event Building Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `⚡ NDMA SEISMIC EMERGENCY NOTICE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Major seismic tremors recorded. Potential risk of building structural compromise and aftershocks.
🏃 DIRECTIVE: DROP, COVER, HOLD ON during tremors. Immediately evacuate multi-story buildings via stairs (DO NOT USE ELEVATORS).
📍 STAGING GROUNDS: Assemble at open park grounds away from power lines and high rises.
📞 Emergency Rescue: 112 / 101 (Fire)
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `⚡ [EARTHQUAKE ALERT] Major tremors in {{ZONE_NAME}}. Evacuate buildings via stairs. Gather in open fields. No elevators! Helpline: 112`,
    targetAudience: 'Urban High-Rise Residents, Offices, Schools',
    urgency: 'Immediate',
    keywords: ['earthquake', 'seismic', 'tremor', 'aftershock', 'open ground'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'mobile_sms']
  },

  // 4. LANDSLIDE
  {
    id: 'tmpl-landslide-evac-01',
    category: 'landslide',
    stage: 'evacuation',
    title: 'Hill Slope Debris Flow & Landslide Critical Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `⛰️ NDMA LANDSLIDE CRITICAL EVACUATION DIRECTIVE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
⚠️ HAZARD: Catastrophic slope saturation and hill debris flow detected in upper catchment.
🏃 DIRECTIVE: ALL RESIDENTS in hillside settlements must evacuate immediately along high-ground road {{SAFE_ROUTE}}.
🏫 SAFE HAVEN: {{SHELTER_NAME}} ({{SHELTER_DISTANCE}}km)
📞 Control Room: 112 / 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `⛰️ [LANDSLIDE EVACUATION] High slope debris risk in {{ZONE_NAME}}. Evacuate hillside homes immediately to {{SHELTER_NAME}}. Helpline: 112`,
    targetAudience: 'Hilly Catchment Residents, Tea Plantations, Valley Settlements',
    urgency: 'Immediate',
    keywords: ['landslide', 'debris flow', 'hill collapse', 'soil saturation'],
    recommendedChannels: ['sms', 'push', 'google_messages', 'mobile_sms', 'dashboard']
  },

  // 5. FOREST FIRE
  {
    id: 'tmpl-wildfire-evac-01',
    category: 'forest_fire',
    stage: 'evacuation',
    title: 'Rapid Wildfire Spread Perimeter Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `🔥 NDMA WILDFIRE EMERGENCY EVACUATION: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Fast-moving brush fire driven by high wind gusts approaching boundary perimeter.
🏃 DIRECTIVE: Evacuate towards upwind clear corridor {{SAFE_ROUTE}}. Close all home windows and turn off gas cylinders before leaving.
🏫 EMERGENCY CAMP: {{SHELTER_NAME}}
📞 Fire Dispatch: 101 / 112
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🔥 [WILDFIRE ALERT] Fire spread near {{ZONE_NAME}}. Evacuate via {{SAFE_ROUTE}} to {{SHELTER_NAME}}. Shut gas valves. Call: 101/112`,
    targetAudience: 'Forest Border Communities & Farmlands',
    urgency: 'Immediate',
    keywords: ['wildfire', 'forest fire', 'smoke', 'fire perimeter'],
    recommendedChannels: ['sms', 'push', 'dashboard']
  },

  // 6. HEAVY RAIN
  {
    id: 'tmpl-heavyrain-warn-01',
    category: 'heavy_rain',
    stage: 'warning',
    title: 'IMD Red Alert Cloudburst Precipitation Watch',
    severity: 'HIGH',
    fullTemplate: `🌧️ IMD RED ALERT HEAVY PRECIPITATION: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Extremely heavy rainfall (>200mm in 24 hours) predicted over district.
🛡️ ADVISORY: Avoid non-essential vehicular travel. Stay away from waterlogged underpasses, electrical poles, and swollen drains.
📞 District Control: 1077 / 112
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🌧️ [RED ALERT RAIN] Extremely heavy rainfall forecast in {{ZONE_NAME}}. Avoid road travel & underpasses. Helpline: 112 / 1077`,
    targetAudience: 'City Commuters & General Population',
    urgency: 'High',
    keywords: ['heavy rain', 'red alert', 'cloudburst', 'waterlogging'],
    recommendedChannels: ['sms', 'push', 'email', 'dashboard']
  },

  // 7. INDUSTRIAL ACCIDENT
  {
    id: 'tmpl-industrial-evac-01',
    category: 'industrial_accident',
    stage: 'evacuation',
    title: 'Chemical Toxic Gas Dispersion Perimeter Warning',
    severity: 'CRITICAL',
    fullTemplate: `☣️ NDMA HAZMAT TOXIC VAPOR EVACUATION: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Industrial hazardous vapor leakage reported. Vapor plume moving downwind.
🏃 DIRECTIVE: Cover nose and mouth with wet cloth or N95 mask. Evacuate perpendicular to wind direction towards {{SHELTER_NAME}}.
📞 Chemical Emergency Response: 112 / 108
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `☣️ [HAZMAT ALERT] Toxic vapor leak near {{ZONE_NAME}}. Cover mouth with wet cloth. Move upwind to {{SHELTER_NAME}}. Call: 112`,
    targetAudience: 'Industrial Zone Habitations & Surrounding Wards',
    urgency: 'Immediate',
    keywords: ['chemical leak', 'hazmat', 'gas dispersion', 'toxic vapor'],
    recommendedChannels: ['sms', 'push', 'google_messages', 'mobile_sms', 'dashboard']
  },

  // 8. URBAN FLOOD
  {
    id: 'tmpl-urbanflood-evac-01',
    category: 'urban_flood',
    stage: 'evacuation',
    title: 'Stormwater Grid Choke & Basin Inundation Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `🏢 URBAN BASIN FLOOD EMERGENCY: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Stormwater drainage capacity overwhelmed. Low elevation street water depth reaching {{WATER_DEPTH}}m.
🏃 DIRECTIVE: Disconnect basement parking power. Move motor vehicles to designated elevated multi-level parking or high ground.
🏫 DESIGNATED SHELTER: {{SHELTER_NAME}}
📞 Municipal Disaster Cell: 112 / 1077
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🏢 [URBAN FLOOD] Street water {{WATER_DEPTH}}m in {{ZONE_NAME}}. Evacuate basements & ground floor. Shelter: {{SHELTER_NAME}}. Call: 112`,
    targetAudience: 'Urban Apartment Complexes, Commercial Districts, Basements',
    urgency: 'Immediate',
    keywords: ['urban flood', 'basement water', 'drain choke', 'city street flooding'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'google_messages']
  },

  // 9. DAM RELEASE
  {
    id: 'tmpl-damrelease-warn-01',
    category: 'dam_release',
    stage: 'warning',
    title: 'Reservoir Shutter Spillway Discharge Alert',
    severity: 'CRITICAL',
    fullTemplate: `🌊 RESERVOIR EMERGENCY SPILLWAY RELEASE: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Dam reservoir capacity full. {{DISCHARGE}} m³/s discharge scheduled via spillway shutters starting within 60 minutes.
🏃 DIRECTIVE: Riverbanks will experience immediate 2.5m stage surge. ALL RESIDENTS within 500m of riverbanks MUST RELOCATE to {{SHELTER_NAME}}.
📞 Dam Control Room: 1077 / 112
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🌊 [DAM RELEASE ALERT] Spillway opening in 60 min. Surge +2.5m downstream in {{ZONE_NAME}}. Move away from riverbanks to {{SHELTER_NAME}}. Call: 112`,
    targetAudience: 'Downstream Riparian Habitations & River Bridges',
    urgency: 'Immediate',
    keywords: ['dam release', 'spillway', 'reservoir surge', 'discharge'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'google_messages', 'mobile_sms']
  },

  // 10. TSUNAMI
  {
    id: 'tmpl-tsunami-evac-01',
    category: 'tsunami',
    stage: 'evacuation',
    title: 'Coastal Tsunami Inundation High-Ground Evacuation',
    severity: 'CRITICAL',
    fullTemplate: `🌊 INCOIS TSUNAMI WARNING & IMMEDIATE EVACUATION: {{ZONE_NAME}}
══════════════════════════════════════════════════════
Undersea seismic activity triggered destructive tsunami waves. Ocean surge arriving at coast in 30-45 minutes.
🏃 MANDATORY DIRECTIVE: MOVE AT LEAST 2 KM INLAND OR REACH MINIMUM 15 METERS ELEVATION IMMEDIATELY. DO NOT WAIT TO WATCH THE OCEAN.
🏫 HIGH GROUND SHELTER: {{SHELTER_NAME}}
📞 National Disaster Command: 112
🕒 TIMESTAMP: {{TIMESTAMP}}`,
    compactTemplate: `🌊 [TSUNAMI WARNING] Destructive waves arriving in 30m. Move 2km inland or 15m high elevation now. Do not wait! Helpline: 112`,
    targetAudience: 'All Coastal Wards, Ports, Harbors, Beaches',
    urgency: 'Immediate',
    keywords: ['tsunami', 'ocean wave', 'coastal run-up', 'undersea earthquake'],
    recommendedChannels: ['sms', 'push', 'dashboard', 'google_messages', 'mobile_sms']
  }
];
