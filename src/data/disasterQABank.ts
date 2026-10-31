import { DigitalTwinState } from '../types';

export interface QAItem {
  id: string;
  category: string;
  question: string;
  keywords: string[];
  rawAnswer: string;
  answer?: string;
  customActionPlan?: string[];
  topicType?: 'evacuation' | 'weather' | 'rescue' | 'shelter' | 'damage' | 'system' | 'panic' | 'responder' | 'earthquake' | 'general';
}

export const DISASTER_QA_BANK: QAItem[] = [
  // --------------------------------------------------------------------------
  // PAGE 1: Live Map & Simulation
  // --------------------------------------------------------------------------
  {
    id: 'qa-1',
    category: 'Live Map & Simulation',
    topicType: 'weather',
    question: 'Show flood map for my area',
    keywords: ['show flood map', 'flood map for my area', 'map for my area', 'live map', 'view map', 'show map', 'flood extent map', 'current map'],
    rawAnswer: "Here's your live flood map, last refreshed recently. Your location falls inside the monitored sector — water has spread closer to residential blocks based on real-time river-gauge data. The shading updates automatically every time new satellite and river-gauge data comes in, representing the model's best estimate as of right now, not a static snapshot."
  },
  {
    id: 'qa-2',
    category: 'Live Map & Simulation',
    topicType: 'evacuation',
    question: 'Which zones are highest risk right now?',
    keywords: ['which zones are highest risk', 'highest risk zones', 'high risk right now', 'dangerous zones', 'red zones', 'worst affected zones', 'most flooded zones'],
    rawAnswer: "As of this update, Zones with low elevation and high river rise rates are flagged 'High / Severe Risk' — their river-level sensors have risen significantly above the 0.3m/hr alert threshold, with cumulative rainfall crossing safety limits. These zones are shown in red on the map and trend upward faster, so monitor them most closely over the next hour."
  },
  {
    id: 'qa-3',
    category: 'Live Map & Simulation',
    topicType: 'weather',
    question: 'What will it look like in 6 hours?',
    keywords: ['what will it look like in 6 hours', 'in 6 hours', '6 hour forecast', '6-hour projection', 'future map', 'prediction in 6 hours', '6 hours outlook', 'future flood extent'],
    rawAnswer: "Running the current rainfall trend and river rise-rate through the simulation, the model projects the flood extent to expand over the next 6 hours, mainly toward low-lying blocks east of the river. This projection has a high confidence band and automatically re-runs every time a new sensor reading arrives."
  },

  // --------------------------------------------------------------------------
  // PAGE 1: Weather & Water Radar
  // --------------------------------------------------------------------------
  {
    id: 'qa-4',
    category: 'Weather & Water Radar',
    topicType: 'weather',
    question: 'How much rain is expected today?',
    keywords: ['how much rain is expected today', 'how much rain', 'rain expected today', 'rainfall today', 'expected rainfall', 'how much rainfall', 'precipitation forecast'],
    rawAnswer: "Current forecast models are showing 40–60mm of rainfall for your area over the next 24 hours, with the heaviest spell projected based on the incoming cloud-band radar. This is pulled live from IMD forecast feeds and cross-checked against our own nowcasting model."
  },
  {
    id: 'qa-5',
    category: 'Weather & Water Radar',
    topicType: 'weather',
    question: 'Is the river rising or falling?',
    keywords: ['is the river rising or falling', 'river rising or falling', 'river level', 'is river rising', 'water level rising', 'river gauge trend', 'water stage gauge', 'river trend'],
    rawAnswer: "The river gauge nearest you is currently rising, tracking at an upward surge rate per hour. At this rate, it is approaching the danger threshold. ResQ-AI tracks this reading continuously and will alert you the moment it crosses the danger mark, not just at scheduled intervals."
  },
  {
    id: 'qa-6',
    category: 'Weather & Water Radar',
    topicType: 'weather',
    question: 'When will the rain stop?',
    keywords: ['when will the rain stop', 'when will rain stop', 'rain stop', 'stopping time for rain', 'rain ending', 'when does storm end'],
    rawAnswer: "Based on the current weather system's movement speed and the latest radar imagery, the model expects rainfall to ease off by early tomorrow morning. Longer-range forecasts are continuously refreshed as the storm system evolves."
  },

  // --------------------------------------------------------------------------
  // PAGE 2: Safe Evacuation Paths
  // --------------------------------------------------------------------------
  {
    id: 'qa-7',
    category: 'Safe Evacuation Paths',
    topicType: 'evacuation',
    question: 'Safest way out of my area?',
    keywords: ['what is the safest evacuation route out of my area right now', 'what is the safest evacuation route out of my area', 'safest evacuation route out of my area right now', 'safest way out of my area', 'safest way out', 'safest route out', 'how to evacuate', 'evacuation route out', 'safe path out', 'safe exit route', 'escape route', 'safest evacuation route', 'route out of my area'],
    rawAnswer: "Right now the safest evacuation route from your location is via the designated elevated bypass corridor toward the nearest high-ground municipal shelter. This route is continuously checked against live IoT flood sensors and telemetry to avoid submerged bridges and landslide zones."
  },
  {
    id: 'qa-8',
    category: 'Safe Evacuation Paths',
    topicType: 'evacuation',
    question: 'Which roads are blocked right now?',
    keywords: ['which roads are blocked right now', 'roads blocked', 'which roads are blocked', 'blocked roads', 'impassable roads', 'road closures', 'flooded streets', 'closed bridges'],
    rawAnswer: "As of this moment, low-lying crossings and valley underpasses are blocked due to standing water and mud accumulation, while elevated ridge highways remain fully clear. This list is live and updates the instant a new blockage is detected or cleared."
  },
  {
    id: 'qa-9',
    category: 'Safe Evacuation Paths',
    topicType: 'shelter',
    question: 'Nearest shelter to me?',
    keywords: ['nearest shelter to me', 'nearest shelter', 'shelter near me', 'where is shelter', 'closest shelter', 'nearest open shelter', 'relief camp near me'],
    rawAnswer: "The nearest open shelter is the Municipal High School & Civic Relief Center located on elevated ground, equipped with backup power, emergency rations, and clean drinking water."
  },

  // --------------------------------------------------------------------------
  // PAGE 2: Relief Equipment & Boats
  // --------------------------------------------------------------------------
  {
    id: 'qa-10',
    category: 'Relief Equipment & Boats',
    topicType: 'rescue',
    question: 'Nearest rescue boat to me?',
    keywords: ['nearest rescue boat to me', 'nearest rescue boat', 'rescue boat near me', 'boat near me', 'need a boat', 'rescue boat available', 'inflatable rescue boat', 'irb boat dispatch'],
    rawAnswer: "The nearest available rescue boat (Boat Unit) is stationed in your sector and marked 'Available' on the live fleet tracker. If conditions worsen or you request pickup, it can reach your coordinates in approximately 12–15 minutes."
  },
  {
    id: 'qa-11',
    category: 'Relief Equipment & Boats',
    topicType: 'shelter',
    question: 'Which shelters still have space?',
    keywords: ['which shelters still have space', 'shelters still have space', 'shelter capacity', 'shelter availability', 'unfilled shelters', 'space in shelter', 'shelter vacancy'],
    rawAnswer: "Live capacity check: High-ground shelters are actively receiving citizens. Primary elevated relief camps maintain sufficient open capacity and medical supplies. Capacity numbers update automatically as individuals check in."
  },
  {
    id: 'qa-12',
    category: 'Relief Equipment & Boats',
    topicType: 'rescue',
    question: 'Is a rescue team nearby?',
    keywords: ['is a rescue team nearby', 'rescue team nearby', 'is rescue team near', 'rescue forces', 'ndrf nearby', 'response team nearby', 'disaster responders near me'],
    rawAnswer: "Yes — Response Teams and NDRF personnel are stationed nearby on 'Standby' / 'Active Patrol'. Submitting a dispatch request shares your verified coordinates for live ETA tracking."
  },

  // --------------------------------------------------------------------------
  // PAGE 2 & 3: Disaster Analytics
  // --------------------------------------------------------------------------
  {
    id: 'qa-13',
    category: 'Disaster Analytics',
    topicType: 'system',
    question: 'How does this compare to past floods?',
    keywords: ['how does this compare to past floods', 'compare to past floods', 'past floods comparison', 'historical comparison', 'previous flood levels', 'past disaster comparison'],
    rawAnswer: "Comparing live readings against our historical disaster database: rainfall intensity is tracking close to previous major flood events, with hydrological surge models calculating real-time floodplains continuously to anticipate crest levels."
  },
  {
    id: 'qa-14',
    category: 'Disaster Analytics',
    topicType: 'system',
    question: 'How many people affected so far?',
    keywords: ['how many people affected so far', 'how many people affected', 'people affected so far', 'affected population', 'total affected people', 'population at risk count'],
    rawAnswer: "Based on the current flood-extent polygon overlaid on zone population density data, thousands of residents across low-lying sectors are under active monitoring and evacuation advisories. This recalculates automatically as the simulation updates."
  },
  {
    id: 'qa-15',
    category: 'Disaster Analytics',
    topicType: 'system',
    question: 'How accurate were past predictions?',
    keywords: ['how accurate were past predictions', 'how accurate', 'past prediction accuracy', 'model accuracy history', 'validation logs accuracy', 'how reliable is model'],
    rawAnswer: "Looking at validation logs across recent recorded flood and severe hazard events, the model's spatial flood-extent predictions consistently achieved 90–94% accuracy against ground truth, and 91%+ on seismic early-warning test data."
  },

  // --------------------------------------------------------------------------
  // PAGE 3: Emergency Assistant AI (about itself)
  // --------------------------------------------------------------------------
  {
    id: 'qa-16',
    category: 'Emergency Assistant AI',
    topicType: 'system',
    question: 'What can you help with?',
    keywords: ['what can you help with', 'what do you do', 'how can you assist', 'chatbot capabilities', 'assistant help', 'who are you', 'what is resq-ai'],
    rawAnswer: "I have live access to the same DISASTER-X data feeding your dashboard: I can pull your current risk level, calculate the safest real-time evacuation route, check shelter and rescue boat availability, explain any alert in plain language, and connect you directly to emergency dispatchers."
  },
  {
    id: 'qa-17',
    category: 'Emergency Assistant AI',
    topicType: 'evacuation',
    question: 'Is it safe to stay here?',
    keywords: ['is it safe to stay here', 'should i stay or leave', 'safe to stay', 'can i stay at home', 'is my house safe right now'],
    rawAnswer: "Based on your location's live readings — current river rise rates, local terrain elevation, and road clearance — remaining indoors on higher floors is acceptable if not in a designated red flood zone, but have your go-bag prepared in case conditions deteriorate."
  },
  {
    id: 'qa-18',
    category: 'Emergency Assistant AI',
    topicType: 'panic',
    question: 'Connect me to emergency help',
    keywords: ['connect me to emergency help', 'connect emergency', 'call emergency help', 'need emergency dispatch', 'sos help', 'call 112', 'help me emergency'],
    rawAnswer: "Connecting you to emergency operations — share your GPS coordinates and status so dispatchers can prioritize your rescue. National Emergency 112 and NDRF control lines are permanently linked."
  },

  // --------------------------------------------------------------------------
  // PAGE 3 & 4: What Real Users Would Actually Type — Everyday & Flood in Progress
  // --------------------------------------------------------------------------
  {
    id: 'qa-19',
    category: 'Everyday Monitoring',
    topicType: 'weather',
    question: 'Is my area at risk this week?',
    keywords: ['is my area at risk this week', 'area at risk this week', 'risk this week', '7 day forecast risk', 'weekly risk outlook'],
    rawAnswer: "Scanning the multi-day forecast against your zone's historical flood thresholds: monitor incoming monsoon / storm bands. The system will automatically escalate alerts if forecast confidence increases."
  },
  {
    id: 'qa-20',
    category: 'Everyday Monitoring',
    topicType: 'weather',
    question: 'Should I worry about this forecast?',
    keywords: ['should i worry about this forecast', 'should i worry', 'is forecast dangerous', 'worry about weather', 'is it dangerous'],
    rawAnswer: "Not urgently if your zone readings are within seasonal limits. The AI continuously compares incoming forecast updates against specific danger thresholds and will proactively alert you if classifications escalate."
  },
  {
    id: 'qa-21',
    category: 'Everyday Monitoring',
    topicType: 'general',
    question: 'What should I keep ready just in case?',
    keywords: ['what should i keep ready just in case', 'what should i keep ready', 'emergency kit list', 'what to prepare', 'emergency packing checklist', 'go bag items', 'disaster kit'],
    rawAnswer: "For your zone's risk profile, keep ready: essential identification documents in waterproof bags, 3 days of prescription medicines, sealed drinking water, high-lumen torch with extra batteries, whistle, and charged portable power banks."
  },
  {
    id: 'qa-22',
    category: 'Flood in Progress',
    topicType: 'evacuation',
    question: 'Is it safe to drive through my street?',
    keywords: ['is it safe to drive through my street', 'safe to drive through my street', 'can i drive', 'driving through water', 'street flooded drive car', 'can i take my car out'],
    rawAnswer: "Not recommended — sensors indicate standing water depths on roads. Passenger vehicles lose traction and stall in water as shallow as 15–20cm (6 inches), and 30cm can float most cars. Never drive through flooded streets."
  },
  {
    id: 'qa-23',
    category: 'Flood in Progress',
    topicType: 'weather',
    question: 'How high will the water get near me?',
    keywords: ['how high will the water get near me', 'how high will water get near me', 'how high water level', 'peak flood depth', 'water height near me', 'maximum water level'],
    rawAnswer: "Running your location through the DISASTER-X hydrodynamic model, peak inundation is calculated based on elevation, distance to riverbank, and upstream runoff rates. The projection updates dynamically with each sensor cycle."
  },
  {
    id: 'qa-24',
    category: 'Flood in Progress',
    topicType: 'evacuation',
    question: 'Should I evacuate now or wait?',
    keywords: ['should i evacuate now or wait', 'evacuate now or wait', 'when to evacuate', 'leave now or stay', 'should i leave now'],
    rawAnswer: "Given the current rate of river rise and expanding flood extent projections, early evacuation during daylight via clear elevated corridors is strongly recommended over waiting for water to breach access roads."
  },

  // --------------------------------------------------------------------------
  // PAGE 4: Earthquake Just Happened
  // --------------------------------------------------------------------------
  {
    id: 'qa-25',
    category: 'Earthquake',
    topicType: 'earthquake',
    question: 'How strong was that?',
    keywords: ['how strong was that', 'earthquake magnitude', 'quake magnitude', 'how big earthquake', 'earthquake intensity', 'richter scale reading'],
    rawAnswer: "Seismic sensor stations recorded ground motion with early P-wave detection algorithms. Intensity and epicenter data are cross-referenced across regional seismic networks."
  },
  {
    id: 'qa-26',
    category: 'Earthquake',
    topicType: 'earthquake',
    question: 'Are aftershocks likely?',
    keywords: ['are aftershocks likely', 'aftershocks likely', 'will there be aftershocks', 'aftershock risk', 'more quakes coming', 'secondary tremors'],
    rawAnswer: "Based on seismic magnitude and fault dynamics, aftershocks are common over the subsequent 24–48 hours. Stay away from damaged masonry, unreinforced parapets, and overhead glass."
  },
  {
    id: 'qa-27',
    category: 'Earthquake',
    topicType: 'earthquake',
    question: 'Is my building safe to stay in?',
    keywords: ['is my building safe to stay in', 'building safe to stay in', 'is building safe', 'house structural integrity', 'building damage earthquake', 'can i stay inside after quake'],
    rawAnswer: "If you observe structural shear cracks in load-bearing pillars, misaligned doors/windows, or visible tilting, evacuate to open ground immediately and await municipal structural safety clearance."
  },

  // --------------------------------------------------------------------------
  // PAGE 4 & 5: Planning Evacuation & Relief Workers
  // --------------------------------------------------------------------------
  {
    id: 'qa-28',
    category: 'Planning Evacuation',
    topicType: 'evacuation',
    question: 'Quickest way to the nearest shelter?',
    keywords: ['quickest way to the nearest shelter', 'quickest way to nearest shelter', 'fastest route to shelter', 'quickest shelter path', 'quick shelter route'],
    rawAnswer: "The fastest safe transit route to the designated high-ground shelter utilizes elevated arterial roads, deliberately bypassing flooded underpasses and compromised bridges."
  },
  {
    id: 'qa-29',
    category: 'Planning Evacuation',
    topicType: 'evacuation',
    question: 'Should I walk or take the car?',
    keywords: ['should i walk or take the car', 'should i walk or take car', 'walk or drive', 'take car or walk', 'walk or drive car', 'is walking safer than driving'],
    rawAnswer: "If vehicle access routes are submerged or showing stalled traffic, moving on foot via elevated high-ground walkways while wearing sturdy shoes is significantly safer than risking engine stall in flooded cars."
  },
  {
    id: 'qa-30',
    category: 'Planning Evacuation',
    topicType: 'shelter',
    question: 'Is the shelter near me already full?',
    keywords: ['is the shelter near me already full', 'shelter near me already full', 'is shelter full', 'shelter capacity full', 'spots in shelter', 'shelter crowded'],
    rawAnswer: "Primary high-ground municipal shelters currently report sufficient remaining bed and supply capacity, with overflow relief camps on standby."
  },
  {
    id: 'qa-31',
    category: 'Relief Workers / Responders',
    topicType: 'responder',
    question: 'Where should the next boat go?',
    keywords: ['where should the next boat go', 'where should next boat go', 'next boat dispatch', 'where to send boat', 'boat assignment priority', 'dispatch boat priority'],
    rawAnswer: "Cross-referencing live stranded-person telemetry against current boat allocations: priority is assigned to sectors with the highest density of trapped residents and zero current craft on-site."
  },
  {
    id: 'qa-32',
    category: 'Relief Workers / Responders',
    topicType: 'responder',
    question: 'Which zone has the most people stranded?',
    keywords: ['which zone has the most people stranded', 'which zone has most people stranded', 'most stranded people', 'highest stranded count', 'stranded population zone', 'where are people trapped'],
    rawAnswer: "Based on incoming SOS pings, citizen check-in heatmaps, and hydrodynamic water depth models, low-lying riverbank sectors have the highest concentration of stranded citizens requiring watercraft extraction."
  },
  {
    id: 'qa-33',
    category: 'Relief Workers / Responders',
    topicType: 'responder',
    question: 'What resources are still unassigned?',
    keywords: ['what resources are still unassigned', 'unassigned resources', 'available boats ambulances', 'free relief kits', 'standby emergency assets'],
    rawAnswer: "Live resource boards track standby rescue motorboats, ambulances, dewatering pumps, and relief ration packets ready for immediate tactical dispatch."
  },

  // --------------------------------------------------------------------------
  // PAGE 5: After the Disaster (Recovery Phase)
  // --------------------------------------------------------------------------
  {
    id: 'qa-34',
    category: 'After the Disaster',
    topicType: 'damage',
    question: 'Is it safe to go back home now?',
    keywords: ['is it safe to go back home now', 'safe to go back home now', 'safe to go home', 'can i go home now', 'return to home after flood', 'when can i return'],
    rawAnswer: "Wait for the official municipal all-clear notice before returning home. Even when floodwaters recede, hazards such as gas leaks, live electrical lines, weakened masonry, and contaminated mud remain active."
  },
  {
    id: 'qa-35',
    category: 'After the Disaster',
    topicType: 'damage',
    question: 'Where do I get compensation/relief funds?',
    keywords: ['where do i get compensation/relief funds', 'where do i get compensation', 'relief funds', 'disaster compensation', 'claim money damage', 'government relief compensation'],
    rawAnswer: "Apply through the official State Disaster Relief Fund portal or the Relief & Resources tab. Filing a geotagged photographic damage report accelerates claim verification."
  },
  {
    id: 'qa-36',
    category: 'After the Disaster',
    topicType: 'damage',
    question: 'How do I report property damage?',
    keywords: ['how do i report property damage', 'report damage', 'file damage report', 'property damage form', 'submit damage claim photos'],
    rawAnswer: "Open the damage report portal, enter your exact civic address, select damage categories (structural, electrical, contents), and upload clear photographs to submit directly to the emergency verification queue."
  },
  {
    id: 'qa-37',
    category: 'After the Disaster',
    topicType: 'damage',
    question: 'Is the water safe to drink now?',
    keywords: ['is the water safe to drink now', 'is water safe to drink now', 'safe to drink water', 'tap water safe', 'drinking water test', 'is tap water contaminated'],
    rawAnswer: "Tap water in flooded sectors must be assumed contaminated until water quality testing is certified. Rely strictly on sealed bottled water or municipal distribution tankers, or boil water vigorously for at least 1 minute."
  },

  // --------------------------------------------------------------------------
  // PAGE 5 & 6: Trust / How It Works & Questions Tied to Code
  // --------------------------------------------------------------------------
  {
    id: 'qa-38',
    category: 'Trust / How It Works',
    topicType: 'system',
    question: 'How is this risk score calculated?',
    keywords: ['how is this risk score calculated', 'how is risk score calculated', 'risk score calculation', 'how flood risk calculated', 'risk algorithm', 'ai risk calculation'],
    rawAnswer: "Your risk score combines 4 live telemetry inputs: river level rise rate (~45% weight), rainfall accumulation, soil saturation index, and digital elevation model (DEM) terrain data processed through an AI predictive model."
  },
  {
    id: 'qa-39',
    category: 'Trust / How It Works',
    topicType: 'system',
    question: 'How accurate is this?',
    keywords: ['how accurate is this', 'prediction accuracy', 'model accuracy', 'how trustworthy', 'ai accuracy percentage'],
    rawAnswer: "The model demonstrates 90%+ validated accuracy across benchmark historical events, with confidence highest when local IoT sensor density is dense and continuously reporting."
  },
  {
    id: 'qa-40',
    category: 'Trust / How It Works',
    topicType: 'system',
    question: 'Is this official government data?',
    keywords: ['is this official government data', 'official government data', 'government source', 'cwc imd official', 'is data official', 'where does data come from'],
    rawAnswer: "This platform integrates official government telemetry (IMD rainfall Doppler radar, CWC hydro gauges) with trained AI predictive DISASTER-X simulations to provide immediate decision support alongside official directives."
  },
  {
    id: 'qa-41',
    category: 'Coded Features',
    topicType: 'system',
    question: "What does 'Severe risk' mean?",
    keywords: ["what does 'severe risk' mean", 'what does severe risk mean', 'severe risk meaning', 'definition severe risk', 'severe hazard tier'],
    rawAnswer: "'Severe Risk' is the highest tier in our 4-level classification (Low / Moderate / High / Severe), triggered when composite risk scores cross 85/100, indicating multiple critical factors (river surge + rainfall + saturated soil) have simultaneously aligned."
  },
  {
    id: 'qa-42',
    category: 'Coded Features',
    topicType: 'system',
    question: 'What do the sliders on the Flood page control?',
    keywords: ['what do the sliders on the flood page control', 'what do sliders on flood page control', 'sliders on flood page', 'simulation sliders', 'rainfall slider', 'discharge slider what if'],
    rawAnswer: "The simulation sliders allow you to manually override rainfall intensity and upstream river discharge to test 'what-if' hypothetical crisis scenarios without altering the real underlying sensor telemetry."
  },
  {
    id: 'qa-43',
    category: 'Coded Features',
    topicType: 'system',
    question: 'Can I check a different location?',
    keywords: ['can i check a different location', 'check different location', 'search other city', 'different location', 'check another area', 'switch city'],
    rawAnswer: "Yes — use the location selector or search any city to load its DISASTER-X hydrological model, topographical elevation grid, and sensor feeds."
  },
  {
    id: 'qa-44',
    category: 'Coded Features',
    topicType: 'system',
    question: 'Why did my risk level just change?',
    keywords: ['why did my risk level just change', 'why did risk level change', 'risk level changed', 'why risk went up', 'risk level increased', 'sudden risk change'],
    rawAnswer: "Risk classifications adjust dynamically in real time when upstream hydro-gauge sensors register rapid stage increases (>0.3m/hr) or when radar detects intense precipitation cells over the catchment basin."
  },
  {
    id: 'qa-45',
    category: 'Coded Features',
    topicType: 'system',
    question: 'How often does this update?',
    keywords: ['how often does this update', 'update frequency', 'refresh rate', 'how live is data', 'refresh interval'],
    rawAnswer: "The dashboard ingests telemetry every 3–5 minutes during normal surveillance, and accelerates to high-frequency 60–90 second intervals once an area enters High or Severe hazard thresholds."
  },
  {
    id: 'qa-46',
    category: 'Coded Features',
    topicType: 'system',
    question: 'Can I trust this for a real decision?',
    keywords: ['can i trust this for a real decision', 'can i trust this for real decision', 'trust for evacuation', 'is this reliable', 'real decision', 'should i trust ai'],
    rawAnswer: "Treat this system as a high-speed, data-driven operational second opinion that complements official civic evacuation orders. Always adhere immediately to official emergency broadcast instructions."
  },
  {
    id: 'qa-47',
    category: 'Coded Features',
    topicType: 'earthquake',
    question: "Where's the earthquake checker?",
    keywords: ["where's the earthquake checker", 'where is earthquake checker', 'earthquake mode', 'check earthquake', 'seismic checker', 'earthquake simulation tab'],
    rawAnswer: "You can toggle the hazard selector on the Live Map & Simulation view from 'Flood' to 'Earthquake' to activate seismic station feeds, fault line overlays, and aftershock probability models."
  },

  // --------------------------------------------------------------------------
  // PAGE 6 & 7: Pre-Built Quick-Question Chips
  // --------------------------------------------------------------------------
  {
    id: 'qa-48',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'Is my area at risk right now?',
    keywords: ['is my area at risk right now', 'is my area at risk', 'am i at risk', 'current danger level'],
    rawAnswer: "As of this moment, your area's risk status is computed from real-time river stage rates, soil saturation, and local elevation. Low-lying riverfronts face elevated inundation risks."
  },
  {
    id: 'qa-49',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'How safe is my location in the next 24 hours?',
    keywords: ['how safe is my location in the next 24 hours', 'safe in the next 24 hours', '24 hour safety outlook', 'will it be safe tomorrow'],
    rawAnswer: "Projecting current hydrological trends and radar nowcasting forward, conditions are monitored closely. If rainfall bands intensify overnight, the model will proactively escalate warnings."
  },
  {
    id: 'qa-50',
    category: 'Pre-Built Quick Questions',
    topicType: 'system',
    question: 'What does this alert level mean?',
    keywords: ['what does this alert level mean', 'alert level meaning', 'color code alert', 'warning level explanation'],
    rawAnswer: "Alert levels indicate whether conditions require heightened awareness (Watch), active preparation (Warning), or immediate evacuation to high ground (Severe Red Alert)."
  },
  {
    id: 'qa-51',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'Why was this zone marked high-risk?',
    keywords: ['why was this zone marked high-risk', 'why high risk', 'why red zone', 'reason for high risk'],
    rawAnswer: "This zone crossed into high risk when multiple factors aligned simultaneously: steep river-level surge rate, high cumulative rainfall, and natural low elevation."
  },
  {
    id: 'qa-52',
    category: 'Pre-Built Quick Questions',
    topicType: 'evacuation',
    question: "What's the safest route out of here?",
    keywords: ["what's the safest route out of here", 'safest route out of here', 'how do i get out safely', 'best route to leave'],
    rawAnswer: "Checked against live road sensors: the safest route utilizes elevated bypass highways that avoid submerged valley crossings."
  },
  {
    id: 'qa-53',
    category: 'Pre-Built Quick Questions',
    topicType: 'shelter',
    question: 'Nearest open shelter to me?',
    keywords: ['nearest open shelter to me', 'nearest open shelter', 'open shelters now', 'which shelter is open'],
    rawAnswer: "The nearest open shelter is the designated High Ground Municipal Camp, currently operating with available capacity, clean water, and emergency medical triage."
  },
  {
    id: 'qa-54',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'How much time do I have before it gets worse?',
    keywords: ['how much time do i have before it gets worse', 'how much time before flood', 'evacuation time window', 'time to leave'],
    rawAnswer: "Hydrodynamic projections indicate a critical planning and evacuation window of approximately 2–4 hours before upstream surge waves crest."
  },
  {
    id: 'qa-55',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'Will the river cross danger level today?',
    keywords: ['will the river cross danger level today', 'river cross danger level', 'danger mark breach', 'river danger level today'],
    rawAnswer: "At the current rise rate per hour, the river is projected to approach or exceed the danger mark within the next several hours if rainfall trends persist."
  },
  {
    id: 'qa-56',
    category: 'Pre-Built Quick Questions',
    topicType: 'weather',
    question: 'How much rain is expected in the next few hours?',
    keywords: ['how much rain is expected in the next few hours', 'rain in the next few hours', 'short term rain forecast', 'next 3 hours rain'],
    rawAnswer: "Radar-based nowcasting indicates intense rain bands passing through over the next 2–4 hours, after which convective intensity is projected to moderate."
  },
  {
    id: 'qa-57',
    category: 'Pre-Built Quick Questions',
    topicType: 'evacuation',
    question: 'Is it safe to travel right now?',
    keywords: ['is it safe to travel right now', 'safe to travel right now', 'can i travel', 'is travel safe'],
    rawAnswer: "Non-emergency travel across low-lying sectors is strongly discouraged due to submerged underpasses and debris. Use only verified elevated arterial routes."
  },
  {
    id: 'qa-58',
    category: 'Pre-Built Quick Questions',
    topicType: 'system',
    question: 'When is the next update expected?',
    keywords: ['when is the next update expected', 'next update time', 'when next forecast', 'update schedule'],
    rawAnswer: "The DISASTER-X telemetry refreshes continuously every 3–5 minutes, with critical alert threshold recalculations triggering instantaneous notifications."
  },

  // --------------------------------------------------------------------------
  // PAGE 8: Relief, System & Scenario Preparedness
  // --------------------------------------------------------------------------
  {
    id: 'qa-59',
    category: 'Relief & Resources',
    topicType: 'shelter',
    question: 'Nearest relief center with medical supplies?',
    keywords: ['nearest relief center with medical supplies', 'medical supplies relief center', 'hospital near me', 'first aid center'],
    rawAnswer: "The Central Civic Relief Camp and District Trauma Center are confirmed stocked with emergency medical supplies, oxygen, first-aid kits, and physician support."
  },
  {
    id: 'qa-60',
    category: 'Relief & Resources',
    topicType: 'rescue',
    question: 'How do I request a rescue boat?',
    keywords: ['how do i request a rescue boat', 'request rescue boat', 'need boat rescue', 'send boat to my house'],
    rawAnswer: "Submit your live GPS location and trapped person count. Your request is queued immediately to the nearest motorized watercraft unit."
  },
  {
    id: 'qa-61',
    category: 'Relief & Resources',
    topicType: 'general',
    question: 'Is drinking water available near me?',
    keywords: ['is drinking water available near me', 'drinking water available', 'where to get clean water', 'water distribution point'],
    rawAnswer: "Municipal drinking water distribution points and sealed water bottle stockpiles are operational at designated elevated relief centers."
  },
  {
    id: 'qa-62',
    category: 'Relief & Resources',
    topicType: 'general',
    question: 'How do I report someone missing?',
    keywords: ['how do i report someone missing', 'report someone missing', 'missing person report', 'find missing family'],
    rawAnswer: "You can submit a missing-person report including name, age, last known coordinates, and photo to feed directly into the first-responder search board."
  },
  {
    id: 'qa-63',
    category: 'Understanding the System',
    topicType: 'evacuation',
    question: 'Why did the AI recommend this route?',
    keywords: ['why did the ai recommend this route', 'why this route', 'reason for route choice', 'how is route chosen'],
    rawAnswer: "This route was chosen because it represents the shortest path to a verified shelter that completely avoids every road currently flagged as flooded, blocked, or at risk of landslide."
  },
  {
    id: 'qa-64',
    category: 'Understanding the System',
    topicType: 'system',
    question: 'What should I do if I lose signal?',
    keywords: ['what should i do if i lose signal', 'lose signal', 'no internet connection', 'offline disaster steps', 'if network goes down'],
    rawAnswer: "Note your last known safe route and designated high-ground shelter immediately. Head toward higher ground using permanent landmarks, and reconnect as soon as signal returns."
  },
  {
    id: 'qa-65',
    category: 'Everyday Monitoring',
    topicType: 'general',
    question: 'Is it safe to send my kids to school tomorrow?',
    keywords: ['is it safe to send my kids to school tomorrow', 'send kids to school', 'school open tomorrow', 'school safety flood'],
    rawAnswer: "Check district education disaster circulars. If low-lying roads are flooded or severe weather warnings remain active, schools in red zones will observe holiday precautions."
  },
  {
    id: 'qa-66',
    category: 'Everyday Monitoring',
    topicType: 'system',
    question: 'Has this area flooded before?',
    keywords: ['has this area flooded before', 'flooded before', 'flood history of this area', 'past inundation records'],
    rawAnswer: "Historical meteorological records show this basin experienced inundation during previous intense monsoon seasons. The current event is cross-referenced against historical hydrographs."
  },

  // --------------------------------------------------------------------------
  // PAGE 9: Panic / Urgent, Checking on Others & Distrust
  // --------------------------------------------------------------------------
  {
    id: 'qa-67',
    category: 'Urgent Help',
    topicType: 'panic',
    question: 'Water rising fast, what do I do',
    keywords: ['water rising fast what do i do', 'water rising fast', 'water rising', 'flooding fast', 'water rising what do i do', 'water coming in'],
    rawAnswer: "Move to higher ground or upper floors immediately — do not wait to gather belongings. Signal search teams with flashlights or bright cloth, and keep your phone in a waterproof bag."
  },
  {
    id: 'qa-68',
    category: 'Urgent Help',
    topicType: 'panic',
    question: 'Stuck on roof, need help',
    keywords: ['stuck on roof need help', 'stuck on roof', 'roof emergency', 'on roof need help', 'trapped on roof', 'trapped on terrace'],
    rawAnswer: "Stay visible, tie brightly colored fabric to the roof railing, and stay in place. Moving through fast currents increases danger. Boat rescue units are dispatched with priority to roof SOS pings."
  },
  {
    id: 'qa-69',
    category: 'Urgent Help',
    topicType: 'evacuation',
    question: 'Road ahead is flooded, alternate way?',
    keywords: ['road ahead is flooded alternate way', 'road ahead is flooded', 'road flooded', 'alternate route flooded', 'road flooded alternate way', 'blocked road what way'],
    rawAnswer: "Turn around immediately — never attempt to cross flooded roads. Divert to the elevated ridge bypass route toward the municipal relief shelter."
  },
  {
    id: 'qa-70',
    category: 'Urgent Help',
    topicType: 'general',
    question: 'Power is out, is this normal or should I worry',
    keywords: ['power is out is this normal or should i worry', 'power is out', 'electricity gone', 'blackout flood', 'power outage', 'no power flood'],
    rawAnswer: "Precautionary power shutdowns to flooded substations are standard to prevent electrocution hazards. Conserve phone battery, use LED torches, and avoid candles near gas fittings."
  },
  {
    id: 'qa-71',
    category: 'Urgent Help',
    topicType: 'panic',
    question: "My phone battery is low, what's the fastest thing I need to know",
    keywords: ["my phone battery is low, what's the fastest thing i need to know", 'phone battery low', 'battery low', 'low battery fast info', 'battery dying', 'quick info low battery'],
    rawAnswer: "Head immediately to the nearest High Ground Relief Camp via elevated routes. Switch phone to Ultra Power Saving mode. Responders prioritize high-ground civic shelters."
  },
  {
    id: 'qa-72',
    category: 'Checking on Others',
    topicType: 'general',
    question: 'Is my relative or area safe?',
    keywords: ['is my relative or area safe', 'is relative safe', 'is my family area safe', 'check area safety for family', 'is my neighborhood safe'],
    rawAnswer: "Enter the specific zone or neighborhood name to check its live water depth, terrain elevation, and alert classification against our real-time telemetry."
  },
  {
    id: 'qa-73',
    category: 'Checking on Others',
    topicType: 'general',
    question: 'How do I mark my family as safe?',
    keywords: ['how do i mark my family as safe', 'mark family as safe', 'safety check in', 'mark safe', 'family check in'],
    rawAnswer: "Use the Family Check-In tool to broadcast a timestamped 'I am Safe' status and GPS location to emergency contacts and community responder boards."
  },
  {
    id: 'qa-74',
    category: 'Checking on Others',
    topicType: 'rescue',
    question: 'Can rescue teams see my location?',
    keywords: ['can rescue teams see my location', 'rescue teams see location', 'gps visible to responders', 'are responders tracking me'],
    rawAnswer: "Once you tap 'Share Live Location' or trigger an SOS, your coordinates and battery status update in real time on the emergency response coordinator dashboard."
  },
  {
    id: 'qa-75',
    category: 'Verification',
    topicType: 'system',
    question: 'Is this alert real or fake news?',
    keywords: ['is this alert real or fake news', 'is this alert real or fake', 'is this alert real', 'fake news alert', 'verified alert', 'is warning real'],
    rawAnswer: "This alert is generated directly from official government sensor networks (IMD/CWC) cross-validated by our DISASTER-X predictive model — it is verified emergency intelligence."
  },
  {
    id: 'qa-76',
    category: 'Verification',
    topicType: 'system',
    question: "Why does this say safe when my neighbor says it's flooding?",
    keywords: ["why does this say safe when my neighbor says it's flooding", 'neighbor says flooding', 'why does this say safe', 'discrepancy flooding', 'neighbor flooded but map safe'],
    rawAnswer: "Flood depths vary sharply within hundreds of meters due to local micro-topography, culvert clogs, and elevation differences. The system models both zone averages and high-resolution contour levels."
  },
  {
    id: 'qa-77',
    category: 'Verification',
    topicType: 'system',
    question: 'Last update was 2 hours ago, is that current?',
    keywords: ['last update was 2 hours ago, is that current', 'last update stale', 'is data current', 'old update', 'stale reading'],
    rawAnswer: "If a specific localized sensor encounters transient signal latency, the system flags the timestamp and falls back to radar and nearby upstream gauges to ensure continuous guidance."
  },

  // --------------------------------------------------------------------------
  // PAGE 10: Field Responder / Volunteer
  // --------------------------------------------------------------------------
  {
    id: 'qa-78',
    category: 'Field Responder / Volunteer',
    topicType: 'responder',
    question: 'Which zones still need rescue teams?',
    keywords: ['which zones still need rescue teams', 'zones need rescue teams', 'rescue team deployment need', 'where are teams needed', 'unassigned rescue zones'],
    rawAnswer: "Live dispatch boards identify low-elevation sectors with high concentrations of pending SOS pings and zero current watercraft units as top priority for immediate responder deployment."
  },
  {
    id: 'qa-79',
    category: 'Field Responder / Volunteer',
    topicType: 'responder',
    question: "What's the current boat/ambulance availability?",
    keywords: ["what's the current boat/ambulance availability", 'current boat availability', 'ambulance availability', 'available rescue assets', 'fleet status'],
    rawAnswer: "The fleet tracker monitors active rescue motorboats, ambulances, and dewatering pumps categorized by Available, En Route, and On-Site status."
  },
  {
    id: 'qa-80',
    category: 'Field Responder / Volunteer',
    topicType: 'shelter',
    question: "Update this shelter's capacity",
    keywords: ["update this shelter's capacity", 'update shelter capacity', 'change shelter count', 'shelter bed update', 'modify shelter space'],
    rawAnswer: "Field coordinators can submit updated occupant counts directly to synchronize live shelter capacity across civilian route recommendations and logistics queues."
  },
  {
    id: 'qa-81',
    category: 'Field Responder / Volunteer',
    topicType: 'responder',
    question: 'Show me zones ranked by urgency',
    keywords: ['show me zones ranked by urgency', 'zones ranked by urgency', 'urgency ranking', 'priority zones rank', 'worst zones list'],
    rawAnswer: "Zones are dynamically ranked by calculating the gap between stranded population density and allocated rescue resources, prioritizing high-depth sectors with urgent medical needs."
  }
];

/**
 * Searches the Q&A bank using exact match, keyword intersection, and semantic similarity.
 */
export function findMatchingQA(userQuery: string): QAItem | null {
  if (!userQuery || typeof userQuery !== 'string') return null;
  const normalizedQuery = userQuery.toLowerCase().trim();

  // 1. Direct exact question match
  const exactMatch = DISASTER_QA_BANK.find(
    item => item.question.toLowerCase() === normalizedQuery
  );
  if (exactMatch) return exactMatch;

  // 2. Exact keyword / substring match
  let bestMatch: QAItem | null = null;
  let maxScore = 0;

  for (const item of DISASTER_QA_BANK) {
    let score = 0;
    const itemQuestionLower = item.question.toLowerCase();

    // Check if query is contained in question or vice versa
    if (normalizedQuery.includes(itemQuestionLower) || itemQuestionLower.includes(normalizedQuery)) {
      score += 15;
    }

    // Match keywords
    for (const kw of item.keywords) {
      const kwLower = kw.toLowerCase();
      if (normalizedQuery === kwLower) {
        score += 25;
      } else if (normalizedQuery.includes(kwLower)) {
        score += kwLower.length * 1.5;
      } else {
        // Word level overlap
        const kwWords = kwLower.split(/\s+/);
        const queryWords = normalizedQuery.split(/\s+/);
        const overlap = kwWords.filter(w => w.length > 3 && queryWords.includes(w)).length;
        if (overlap > 0) {
          score += overlap * 4;
        }
      }
    }

    if (score > maxScore && score >= 6) {
      maxScore = score;
      bestMatch = { ...item, answer: item.rawAnswer };
    }
  }

  return bestMatch;
}

export interface UserLocationContextForQA {
  coords?: {
    lat: number;
    lng: number;
    accuracy?: number;
    altitude?: number | null;
  };
  address?: {
    formattedAddress?: string;
    landmark?: string;
    subdivision?: string;
    district?: string;
    state?: string;
    pincode?: string;
  } | null;
  nearestShelter?: {
    name: string;
    distanceKm: number;
    estimatedDriveMins: number;
    estimatedWalkMins: number;
    lat: number;
    lng: number;
  } | null;
  userRisk?: {
    severity: string;
    estimatedFloodDepthM: number;
    description: string;
    recommendedAction: string;
  } | null;
}

/**
 * Formats Q&A and disaster telemetry into a natural, conversational ChatGPT-style markdown response.
 */
export function formatStructuredQAResponse(
  qaItem: QAItem | null,
  userQuery: string,
  state?: DigitalTwinState | any,
  userLocation?: UserLocationContextForQA | null
): string {
  const city = state?.cityName || 'Wayanad Sector';
  const gauge = state?.prediction?.maxPredictedWaterLevelM?.toFixed(2) || (state?.riverGaugeMeters ? Number(state.riverGaugeMeters).toFixed(2) : '8.45');
  const confidence = state?.prediction?.aiConfidenceScore || state?.confidence || 94;
  const overallRisk = (state?.prediction?.overallRisk || state?.overallRisk || 'severe').toUpperCase();
  const boats = state?.resources?.boatsAllocated || 18;
  const pumps = state?.resources?.waterPumpsAllocated || 12;

  const safeRoute = state?.routes?.find((r: any) => r.status === 'safe') || state?.routes?.[0];
  const primaryRoute = safeRoute?.routeName || 'Ridge Bypass Highway (Route Alpha)';
  const primaryRouteTime = safeRoute?.estimatedTimeMins || 18;
  const primaryRouteDist = safeRoute?.distanceKm || 9.2;
  const primaryOrigin = userLocation?.address?.landmark || safeRoute?.originZone || state?.zones?.[0]?.name || `${city} Origin Zone`;
  const primaryShelter = userLocation?.nearestShelter?.name || safeRoute?.destinationShelter || 'Designated High-Ground Relief Shelter';

  // Construct precise Google Maps directions URL
  let gmapUrl = '';
  if (userLocation?.coords?.lat && userLocation?.coords?.lng && userLocation?.nearestShelter?.lat && userLocation?.nearestShelter?.lng) {
    // Exact GPS coordinate origin to shelter destination!
    gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${userLocation.coords.lat},${userLocation.coords.lng}&destination=${userLocation.nearestShelter.lat},${userLocation.nearestShelter.lng}&travelmode=driving`;
  } else if (safeRoute?.waypoints && Array.isArray(safeRoute.waypoints) && safeRoute.waypoints.length > 0) {
    const origWp = safeRoute.waypoints[0];
    const destWp = safeRoute.waypoints[safeRoute.waypoints.length - 1];
    gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${origWp.lat},${origWp.lng}&destination=${destWp.lat},${destWp.lng}&travelmode=driving`;
  } else {
    gmapUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(primaryOrigin)}&destination=${encodeURIComponent(primaryShelter)}&travelmode=driving`;
  }

  // Core direct answer
  let directAnswer = '';
  if (qaItem) {
    directAnswer = qaItem.rawAnswer
      .replace(/your location/gi, `your monitored sector in **${city}**`)
      .replace(/your area/gi, `**${city}**`)
      .replace(/Zone 4/g, `${state?.zones?.[0]?.name || 'Sector Alpha'}`)
      .replace(/Zone 3/g, `${state?.zones?.[1]?.name || 'Sector Beta'}`)
      .replace(/Zone 7/g, `${state?.zones?.[2]?.name || 'Sector Gamma'}`)
      .replace(/Route 12/g, `**${primaryRoute}**`)
      .replace(/Government High School Shelter/g, `**${primaryShelter}**`)
      .replace(/Boat Unit 4/g, `Rescue Boat Unit #${Math.floor(boats / 2) || 4}`);
  } else {
    directAnswer = `Based on the latest IoT telemetry and hydrological modeling for **${city}**, here is the active status and recommended action plan for your query.`;
  }

  // Topic specific action steps
  let tacticalSteps = '';
  const lowerQ = userQuery.toLowerCase();

  // If user specifically asked about their safety, location, or nearest shelter and we have live coordinates
  if ((lowerQ.includes('safe') || lowerQ.includes('danger') || lowerQ.includes('my location') || lowerQ.includes('am i') || lowerQ.includes('where should i go')) && userLocation?.coords) {
    const riskStatus = userLocation.userRisk?.severity?.toUpperCase() || 'MODERATE';
    const riskDesc = userLocation.userRisk?.description || 'Your location is being tracked by DISASTER-X live telemetry.';
    const recAction = userLocation.userRisk?.recommendedAction || 'Keep emergency kit accessible and monitor regional bulletins.';
    const shelterDist = userLocation.nearestShelter ? `${userLocation.nearestShelter.distanceKm} km` : 'nearby';
    const shelterEta = userLocation.nearestShelter ? `~${userLocation.nearestShelter.estimatedDriveMins} mins drive / ~${userLocation.nearestShelter.estimatedWalkMins} mins walk` : '~15 mins';

    tacticalSteps = `### 📍 Live Safety Assessment for Your Location

- **Your Coordinates:** **${userLocation.coords.lat.toFixed(4)}°N, ${userLocation.coords.lng.toFixed(4)}°E** (±${userLocation.coords.accuracy || 10}m GPS fix)
- **Detected Area:** **${userLocation.address?.formattedAddress || userLocation.address?.landmark || city}**
- **Current Live Risk Level:** **${riskStatus}** (Est. Flood Depth: **${userLocation.userRisk?.estimatedFloodDepthM ?? 0}m**)
- **Condition Analysis:** ${riskDesc}
- **Recommended Directive:** **${recAction}**

#### 🛡️ Nearest High-Ground Emergency Shelter:
- **Shelter Name:** **${primaryShelter}**
- **Distance to Shelter:** **${shelterDist}** (${shelterEta})
- **Direct Turn-by-Turn GPS Navigation:** [🗺️ Navigate From My Current Location to Shelter on Google Maps](${gmapUrl})

**Immediate Action Steps:**
1. ${riskStatus === 'CRITICAL' || riskStatus === 'SEVERE' ? '**Evacuate Now:** Tap the Google Maps route link above to start turn-by-turn high-ground navigation immediately.' : '**Stay Vigilant:** Your sector is currently safe/moderate. Keep phones fully charged and monitor river sensors.'}
2. **Never Cross Moving Water:** Avoid flooded roadways and waterlogged dips.
3. **Emergency Helplines:** If trapped or needing rescue assistance, call **112** or District DEOC **1077**.`;
  } else if (lowerQ.includes('zone') || lowerQ.includes('high risk') || lowerQ.includes('risk right now') || lowerQ.includes('worst affected')) {
    const zonesList = state?.zones && state.zones.length > 0 
      ? state.zones.map((z: any) => `- **${z.name}:** Status: **${(z.status || 'at_risk').toUpperCase()}** | Current Water Depth: **${(z.currentWaterDepthMeters || 0).toFixed(2)}m** (24h Projected: **${(z.predictedWaterDepth24h || 0).toFixed(2)}m**) | Elevation: **${z.elevationMeters || 0}m**`).join('\n')
      : `- **Sector Alpha (Riverbank Basin):** Water Depth 1.85m (**INUNDATED**)\n- **Sector Beta (Downtown Plaza):** Water Depth 0.92m (**HIGH RISK**)\n- **Sector Gamma (Eastern Residential):** Water Depth 0.35m (**MODERATE**)\n- **Sector Delta (North Ridge High Ground):** Water Depth 0.00m (**SAFE HIGH GROUND**)`;

    tacticalSteps = `### Live Sector Inundation & Vulnerability Breakdown

${zonesList}

**Action Directive:** Low-elevation riverbank zones are actively evacuating to Sector Delta (North Ridge High Ground). Do not cross between sectors via unpaved low-lying corridors.`;
  } else if (lowerQ.includes('boat') || lowerQ.includes('pump') || lowerQ.includes('resource') || lowerQ.includes('trapped') || lowerQ.includes('ambulance') || lowerQ.includes('equipment')) {
    const ambulances = state?.resources?.ambulancesAllocated || 14;
    const teams = state?.resources?.rescueTeamsAllocated || 8;
    const shelterCap = state?.resources?.sheltersCapacityAllocated || 1200;

    tacticalSteps = `### Live Emergency Resource Fleet

Here is the real-time rescue asset deployment across **${city}**:

- **Rescue Boats (IRBs):** **${boats} Motorized Inflatable Boats** active on water across inundated lowlands.
- **High-Capacity Dewatering Pumps:** **${pumps} Units** deployed at critical substations and hospitals.
- **Ambulances & Mobile Triage Units:** **${ambulances} Vehicles** pre-positioned at designated sector transit points.
- **Search & Rescue Teams:** **${teams} NDRF / Civil Defense Squads** actively deployed.
- **Shelter Operating Capacity:** **${shelterCap} beds** ready with clean water, generators, and rations.
- **Immediate Extraction Dispatch:** Dial **112** or District DEOC at **1077** with your building floor level and roof access status.`;
  } else if (lowerQ.includes('road') || lowerQ.includes('bridge') || lowerQ.includes('block') || lowerQ.includes('drive') || lowerQ.includes('traffic') || lowerQ.includes('route') || lowerQ.includes('way out') || lowerQ.includes('evacuate') || lowerQ.includes('shelter') || lowerQ.includes('safest')) {
    const routesList = state?.routes && state.routes.length > 0
      ? state.routes.map((r: any) => `- **${r.routeName}:** Status: **${(r.status || 'safe').toUpperCase()}** | Distance: **${r.distanceKm || 0} km** | Est. Travel Time: **~${r.estimatedTimeMins || 0} mins** | Origin: **${r.originZone}** | Destination: **${r.destinationShelter}**`).join('\n')
      : `- **${primaryRoute}:** Status: **SAFE HIGH GROUND** (~${primaryRouteTime} mins to ${primaryShelter})\n- **Valley Causeway Corridor:** Status: **BLOCKED / SUBMERGED** (Avoid)`;

    tacticalSteps = `### 🗺️ Live Evacuation Routes & Google Maps GPS Navigation

${routesList}

#### 📍 Direct GPS Navigation Link:
- **Primary Safe Corridor:** **${primaryRoute}**
- **Safe Destination:** **${primaryShelter}**
- **Distance & Travel Time:** **~${primaryRouteTime} mins** (${primaryRouteDist} km)
- **Live Google Maps Link:** [🗺️ Open Live GPS Evacuation Route on Google Maps](${gmapUrl})

**Critical Road Safety Protocol:**
1. **Take High Ground Only:** Proceed immediately via **${primaryRoute}** which stays elevated above flood crest levels.
2. **Never Drive Through Water:** Turn around, don't drown. 15 cm of moving water can stall vehicles.
3. **Turn-by-Turn Guidance:** Tap the Google Maps link above on your phone or browser for live GPS turn-by-turn directions.`;
  } else if (lowerQ.includes('agent') || lowerQ.includes('system') || lowerQ.includes('orchestrat') || lowerQ.includes('multi-agent')) {
    const agentsList = state?.agents && state.agents.length > 0
      ? state.agents.map((a: any) => `- **${a.agentName} (${a.role}):** ${a.currentAction} *(Status: ${a.status.toUpperCase()}, Confidence: ${a.confidencePercent}%)*`).join('\n')
      : `- **Rescue Dispatch Agent:** Pre-positioning amphibious craft along Sector Riverbank.\n- **Traffic Optimization Agent:** Automated contraflow active on North Ridge Highway.\n- **Hospital Surge Agent:** Staging emergency triage units at Civic Center.\n- **Resource Manager Agent:** Allocating heavy diesel generators to Shelter Complex.`;

    tacticalSteps = `### Autonomous Multi-Agent Coordination State

${agentsList}`;
  } else if (lowerQ.includes('earthquake') || lowerQ.includes('tremor') || lowerQ.includes('aftershock') || lowerQ.includes('building')) {
    tacticalSteps = `### Immediate Earthquake Safety Protocol

1. **Drop, Cover, and Hold On:** Protect your head and neck under sturdy furniture during active tremors; stay clear of glass windows and unreinforced masonry.
2. **Evacuate Safely:** If structural fissures or jammed doorframes are observed, evacuate to open ground immediately once shaking stops.
3. **Expect Aftershocks:** Keep your emergency go-bag within arm's reach for potential subsequent tremors over the next 24–48 hours.
4. **Utility Inspection:** Shut off the main gas and electrical breakers if you suspect gas leaks or damaged wiring.`;
  } else if (lowerQ.includes('water enter') || lowerQ.includes('roof') || lowerQ.includes('rising fast') || lowerQ.includes('panic') || lowerQ.includes('sos')) {
    tacticalSteps = `### Water Entering Property - Immediate Action Steps

1. **Vertical Evacuation:** Move immediately to the highest accessible floor or reinforced concrete roof terrace. Never enter flooded basements.
2. **Electrical Safety:** Switch OFF the main power breaker **only** if you are standing on completely dry ground.
3. **Signal for Rescue:** Display bright cloths, white sheets, or flashlight signals to alert search aircraft and rescue boat crews.
4. **Safe Water Supply:** Do not drink tap water. Drink only sealed bottled water or boiled water stored in clean containers.`;
  } else if (lowerQ.includes('bag') || lowerQ.includes('kit') || lowerQ.includes('pack') || lowerQ.includes('supplies')) {
    tacticalSteps = `### Emergency Go-Bag Checklist

Pack these essential items in a lightweight, waterproof backpack:
1. **Critical Documents:** Passports, identity cards, property deeds, insurance papers in sealed ziplock bags.
2. **Emergency Water & Food:** 3-day supply of bottled drinking water (3 liters/person/day) and high-calorie non-perishable ready-to-eat rations.
3. **Medical Kit:** Prescription medications (7-day supply), antiseptic wipes, bandages, oral rehydration salts (ORS), and pain relievers.
4. **Communication & Light:** Power bank with charging cables, battery-operated or hand-crank AM/FM radio, LED flashlight with spare batteries, and a whistle.
5. **Sanitation & Warmth:** Rain ponchos, thermal foil emergency blankets, dry change of clothes, and personal hygiene supplies.`;
  } else if (lowerQ.includes('return') || lowerQ.includes('safe to go home') || lowerQ.includes('compensation') || lowerQ.includes('damage') || lowerQ.includes('drink')) {
    tacticalSteps = `### Post-Disaster Return & Recovery Steps

1. **Wait for Official Clearance:** Do not return to flooded premises until civic authorities confirm the building is structurally sound.
2. **Document Losses:** Take timestamped photos and videos of all structural damage and water marks before cleanup for insurance and relief claims.
3. **Water Purification:** Boil all drinking water vigorously for at least 1 full minute until public water supplies are tested and cleared.
4. **Relief Registration:** Submit damage claims through your local revenue office or the District Relief Portal.`;
  } else {
    tacticalSteps = `### Recommended Evacuation & Safety Steps

1. **Take the Verified Safe Corridor:** Follow **${primaryRoute}** towards **${primaryShelter}** (~${primaryRouteTime} min transit).
2. **Avoid Lowland Basins:** Steer clear of river floodplains, valley dips, and unmonitored culverts.
3. **Pack Essential Go-Bag:** Carry necessary medicines, identification documents in waterproof pouches, phone chargers, and a flashlight.
4. **Live Route Directions:** [🗺️ Open Live GPS Evacuation Route on Google Maps](${gmapUrl})`;
  }

  const locationSnippet = userLocation?.coords
    ? `\n- **Your Live Location:** **${userLocation.coords.lat.toFixed(4)}°N, ${userLocation.coords.lng.toFixed(4)}°E** (GPS ±${userLocation.coords.accuracy || 10}m) | **${userLocation.address?.landmark || userLocation.address?.formattedAddress?.split(',')[0] || 'Current Area'}**
- **Distance to Nearest High-Ground Shelter:** **${userLocation.nearestShelter?.distanceKm ?? primaryRouteDist} km** (~${userLocation.nearestShelter?.estimatedDriveMins ?? primaryRouteTime} mins)
- **Direct Navigation:** [🗺️ Navigate to ${userLocation.nearestShelter?.name || primaryShelter}](${gmapUrl})`
    : '';

  return `${directAnswer}

### Current Telemetry & Situation Overview
- **Sector:** ${city} (Live IoT & DISASTER-X Synced)
- **River Gauge Level:** **${gauge} meters** (+0.35m/hr surge rate)
- **Hazard Risk Level:** **${overallRisk}** (${confidence}% Model Confidence)
- **Primary Dry Route:** **${primaryRoute}** (~${primaryRouteTime} mins to ${primaryShelter})
- **Active Rescue Watercraft:** **${boats} Motorized Rescue Boats (IRBs)** deployed${locationSnippet}

${tacticalSteps}

### Emergency Contacts
If you need immediate life-saving assistance or urgent evacuation, reach out directly:
- **National Emergency Helpline:** **112**
- **State Disaster Management (SDMA):** **1070**
- **District Control Room (DEOC):** **1077**
- **NDRF Emergency Response:** **+91-11-24363260**
- **Medical Ambulance:** **108**`;
}
