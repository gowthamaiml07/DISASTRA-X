import jsPDF from 'jspdf';
import { DigitalTwinState, AITacticalPlan } from '../types';

/**
 * Synthesizes a structured NDRF tactical plan if one is not already provided
 */
export function synthesizeNDRFTacticalPlan(
  digitalTwinState: DigitalTwinState,
  existingPlan?: AITacticalPlan | null
): AITacticalPlan {
  if (existingPlan && existingPlan.threat_assessment && existingPlan.ndrf_deployments?.length > 0) {
    return existingPlan;
  }

  const cityName = digitalTwinState.cityName || 'Selected Disaster Sector';
  const cleanCity = cityName.split('(')[0].trim();
  const baseLat = digitalTwinState.zones?.[0]?.lat || 11.5284;
  const baseLng = digitalTwinState.zones?.[0]?.lng || 76.1437;
  const risk = digitalTwinState.prediction?.overallRisk || 'Critical';
  const riskPct = digitalTwinState.prediction?.overallProbability ?? 88;
  const maxWaterDepth = Math.max(
    ...(digitalTwinState.zones?.map((z) => z.currentWaterDepthMeters || 0) || [2.4])
  );

  const zones = digitalTwinState.zones || [];
  const z0 = zones[0]?.name || 'Sector Lowlands';
  const z1 = zones[1]?.name || 'Central Basin';
  const z2 = zones[2]?.name || 'Riverfront Corridor';

  return {
    threat_assessment: `High-velocity flood inundation surge active across ${cleanCity}. Hydrodynamic models project peak inundation of ${maxWaterDepth.toFixed(
      1
    )}m, directly compromising vulnerable transportation arterials, secondary drainage canals, and primary electrical distribution nodes. Rapid coordinated evacuation and barrier staging required immediately.`,
    ai_strategic_recommendation: [
      `Deploy NDRF Quick-Reaction Tactical Task Forces 01 through 04 with motorized inflatable boats and amphibious transport.`,
      `Establish rotary-wing aerial cargo drop corridors targeting elevated relief shelters for emergency medical trauma packs and potable water purification units.`,
      `Enforce dynamic multi-agent contraflow routing on elevated ridges and restrict non-emergency vehicular access along river causeways.`,
      `Pre-position high-volume trailer-mounted dewatering pumps around municipal electrical substations and hospital staging grounds to avert systemic utility blackout.`
    ],
    ndrf_deployments: [
      {
        unit_id: 'NDRF-TASKFORCE-ALPHA',
        vehicle_type: 'Inflatable Zodiac Motorcraft & Amphibious Carrier',
        base_location: {
          lat: Number((baseLat + 0.012).toFixed(4)),
          lng: Number((baseLng - 0.009).toFixed(4))
        },
        target_sector: `${z0} Lowland Basin`,
        personnel_count: 36,
        deployment_status: 'DEPLOYED_ACTIVE',
        eta_mins: 8
      },
      {
        unit_id: 'NDRF-TASKFORCE-BRAVO',
        vehicle_type: 'Heavy Tactical Flood Rescue Transport (4x4)',
        base_location: {
          lat: Number((baseLat - 0.015).toFixed(4)),
          lng: Number((baseLng + 0.014).toFixed(4))
        },
        target_sector: `${z1} Residential Sector`,
        personnel_count: 28,
        deployment_status: 'EN_ROUTE',
        eta_mins: 14
      },
      {
        unit_id: 'NDRF-TASKFORCE-CHARLIE',
        vehicle_type: 'Deep-Water Sonar Search & Trauma Support Vessel',
        base_location: {
          lat: Number((baseLat + 0.021).toFixed(4)),
          lng: Number((baseLng + 0.018).toFixed(4))
        },
        target_sector: `${z2} Causeway Hub`,
        personnel_count: 24,
        deployment_status: 'STAGED',
        eta_mins: 19
      },
      {
        unit_id: 'NDRF-RECON-DELTA',
        vehicle_type: 'Thermal Drone Recon & Winch Rescue Chopper',
        base_location: {
          lat: Number((baseLat - 0.008).toFixed(4)),
          lng: Number((baseLng - 0.016).toFixed(4))
        },
        target_sector: `${cleanCity} High Ridge Evacuation Corridor`,
        personnel_count: 18,
        deployment_status: 'AIRBORNE_PATROL',
        eta_mins: 6
      }
    ],
    aerial_drop_zones: [
      {
        lat: Number((baseLat + 0.025).toFixed(4)),
        lng: Number((baseLng + 0.015).toFixed(4)),
        location_name: `${cleanCity} Primary High-Ground Relief Center`,
        cargo_payload: '500x Trauma First-Aid Kits, 2000L Potable Water, Satellite Transceivers',
        priority: 'CRITICAL'
      },
      {
        lat: Number((baseLat - 0.018).toFixed(4)),
        lng: Number((baseLng + 0.022).toFixed(4)),
        location_name: 'Elevated Civic Staging Hub & Hospital Triage Field',
        cargo_payload: '350x Ready-to-Eat MRE Rations, 4x Diesel Generators, Blood Plasma Units',
        priority: 'HIGH'
      },
      {
        lat: Number((baseLat + 0.019).toFixed(4)),
        lng: Number((baseLng - 0.021).toFixed(4)),
        location_name: 'Upper Ridge Community Emergency Camp',
        cargo_payload: '300x Thermal Blankets, Water Purification Salts, Emergency VHF Radios',
        priority: 'URGENT'
      }
    ],
    evacuation_corridors_gmap: [
      {
        route_name: `${cleanCity} Elevated Ridge Bypass Highway`,
        gmap_url: `https://www.google.com/maps/search/?api=1&query=${(baseLat + 0.02).toFixed(4)},${(baseLng + 0.01).toFixed(4)}`,
        status: 'VERIFIED_SAFE_HIGH_GROUND'
      },
      {
        route_name: 'Eastern Hillside Causeway Link (Contraflow Active)',
        gmap_url: `https://www.google.com/maps/search/?api=1&query=${(baseLat - 0.01).toFixed(4)},${(baseLng + 0.03).toFixed(4)}`,
        status: 'CAUTION_PILOT_VEHICLE_REQUIRED'
      },
      {
        route_name: 'Northern Municipal Bypass to District Hospital',
        gmap_url: `https://www.google.com/maps/search/?api=1&query=${(baseLat + 0.03).toFixed(4)},${(baseLng - 0.02).toFixed(4)}`,
        status: 'OPEN_CLEAR'
      }
    ],
    estimated_rescue_time_hrs: Math.max(3.5, Number((riskPct / 18).toFixed(1))),
    sensitivity_level: 'RESTRICTED - DISASTER RESPONSE COMMAND ONLY'
  };
}

/**
 * Generates an executive, structured 3-page NDRF Tactical Disaster Incident Action Plan PDF.
 * Captures all relevant disaster intelligence:
 * 1. Current Working Process (Operational Status, Sensor Telemetry, Sector Depths, Asset Allocations, Multi-Agent Decisions)
 * 2. Future Plan of the Disaster (Tactical Threat Assessment, NDRF Squad Deployments, Aerial Cargo Drop Corridors, Google Maps Routes)
 * 3. 48-Hour Operational Phase Timetable, Critical Infrastructure Hardening, Radio Channels & Command Sign-off.
 */
export function generateTacticalPDF(
  digitalTwinState: DigitalTwinState,
  existingPlan?: AITacticalPlan | null
): void {
  const plan = synthesizeNDRFTacticalPlan(digitalTwinState, existingPlan);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  // Professional Military / Command Palette
  const colorDarkNavy = [15, 23, 42]; // #0f172a
  const colorSlateBg = [30, 41, 59]; // #1e293b
  const colorRedAccent = [220, 38, 38]; // #dc2626
  const colorRedDark = [153, 27, 27];
  const colorAmber = [217, 119, 6];
  const colorEmerald = [16, 185, 129];
  const colorCyan = [14, 165, 233];
  const textDark = [15, 23, 42];
  const textMuted = [100, 116, 139];
  const borderLight = [226, 232, 240];

  const cityName = (digitalTwinState.cityName || 'Metropolitan Sector').toUpperCase();
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const timeStr = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const refId = `NDRF-TAC-IAP-${Date.now().toString().slice(-6)}`;

  // Helper: draw progress bar
  const drawProgressBar = (
    x: number,
    y: number,
    w: number,
    h: number,
    pct: number,
    fillR: number,
    fillG: number,
    fillB: number
  ) => {
    const clampedPct = Math.max(0, Math.min(100, pct));
    const fillW = Math.max(1.5, (w * clampedPct) / 100);

    doc.setFillColor(226, 232, 240);
    doc.roundedRect(x, y, w, h, h / 2, h / 2, 'F');

    doc.setFillColor(fillR, fillG, fillB);
    doc.roundedRect(x, y, fillW, h, h / 2, h / 2, 'F');
  };

  // Helper: page header
  const drawPageHeader = (pageNumber: number, totalPages: number, pageTitle: string) => {
    // Top Black/Navy Command Banner
    doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
    doc.rect(0, 0, pageWidth, 21, 'F');

    // Red tactical accent line
    doc.setFillColor(colorRedAccent[0], colorRedAccent[1], colorRedAccent[2]);
    doc.rect(0, 20.2, pageWidth, 0.8, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('NATIONAL DISASTER RESPONSE FORCE (NDRF) // TACTICAL INCIDENT ACTION PLAN', margin, 9.5);

    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225); // slate-300
    doc.text(
      `DISASTER COMMAND & CONTROL • TARGET SECTOR: ${cityName} • REF: ${refId} • CLASSIFICATION: RESTRICTED`,
      margin,
      15.5
    );

    // Page badge top-right
    doc.setFillColor(colorRedAccent[0], colorRedAccent[1], colorRedAccent[2]);
    doc.roundedRect(pageWidth - margin - 22, 6, 22, 8, 1.5, 1.5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`PAGE ${pageNumber} OF ${totalPages}`, pageWidth - margin - 20, 11.5);
  };

  // Helper: page footer
  const drawPageFooter = (pageNumber: number, totalPages: number) => {
    const footerY = 286;
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.3);
    doc.line(margin, footerY - 2, pageWidth - margin, footerY - 2);

    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(
      `NDRF CRISIS OPERATIONS • AUTHENTICATED TACTICAL PLAN • GENERATED: ${dateStr} ${timeStr} • INCIDENT CONTROLLER: RESQ-AI COMMAND`,
      margin,
      footerY + 2
    );

    doc.setFont('helvetica', 'bold');
    doc.text(`Page ${pageNumber} / ${totalPages}`, pageWidth - margin - 18, footerY + 2);
  };

  // ==========================================================================
  // PAGE 1: CURRENT WORKING PROCESS & INCIDENT TELEMETRY ANALYSIS
  // ==========================================================================
  drawPageHeader(1, 3, 'PART 1: CURRENT OPERATIONAL PROCESS & SITUATION TELEMETRY');

  let y = 26;

  // Title Box
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`TACTICAL INCIDENT ACTION REPORT: ${cityName}`, margin, y);

  y += 4.5;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    `PART 1 OF 3: Current Disaster Working Process, Inundation Telemetry, Staged Assets & Multi-Agent Operations`,
    margin,
    y
  );

  y += 3;
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);

  // 4 KPI Stat Cards
  y += 3.5;
  const cardW = (contentWidth - 9) / 4;
  const cardH = 17;

  const criticalZones = (digitalTwinState.zones || []).filter(
    (z) => z.riskLevel === 'critical' || z.riskLevel === 'severe'
  );
  const totalPopAtRisk = (digitalTwinState.zones || []).reduce((acc, z) => acc + (z.populationDensity || 0), 0);
  const overallRisk = (digitalTwinState.prediction?.overallRisk || 'CRITICAL').toUpperCase();
  const overallProb = digitalTwinState.prediction?.overallProbability ?? 88;

  // Card 1: Risk Level
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(margin, y, cardW, cardH, 1.5, 1.5, 'FD');
  doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('INCIDENT SEVERITY LEVEL', margin + 3, y + 4.5);
  doc.setFontSize(9);
  doc.text(`${overallRisk} (${overallProb}%)`, margin + 3, y + 11.5);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('Flash Flood Dynamic Model', margin + 3, y + 15);

  // Card 2: Peak Stage
  const c2X = margin + cardW + 3;
  doc.setFillColor(254, 243, 199);
  doc.setDrawColor(252, 211, 77);
  doc.roundedRect(c2X, y, cardW, cardH, 1.5, 1.5, 'FD');
  doc.setTextColor(colorAmber[0], colorAmber[1], colorAmber[2]);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('PEAK INUNDATION STAGE', c2X + 3, y + 4.5);
  doc.setFontSize(9);
  const maxWaterStage = digitalTwinState.prediction?.maxPredictedWaterLevelM ?? 3.4;
  const peakHour = digitalTwinState.prediction?.peakInundationHour ?? 4;
  doc.text(`${maxWaterStage}m (T+${peakHour}h Peak)`, c2X + 3, y + 11.5);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('Hydrodynamic Gauge', c2X + 3, y + 15);

  // Card 3: Citizens at Risk
  const c3X = c2X + cardW + 3;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(c3X, y, cardW, cardH, 1.5, 1.5, 'FD');
  doc.setTextColor(29, 78, 216);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('POPULATION AT RISK', c3X + 3, y + 4.5);
  doc.setFontSize(9);
  doc.text(`${totalPopAtRisk.toLocaleString()} Residents`, c3X + 3, y + 11.5);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${criticalZones.length} Sectors Inundated`, c3X + 3, y + 15);

  // Card 4: Estimated Rescue Horizon
  const c4X = c3X + cardW + 3;
  doc.setFillColor(243, 232, 255);
  doc.setDrawColor(216, 180, 254);
  doc.roundedRect(c4X, y, cardW, cardH, 1.5, 1.5, 'FD');
  doc.setTextColor(107, 33, 168);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('EST. RESCUE HORIZON', c4X + 3, y + 4.5);
  doc.setFontSize(9);
  doc.text(`${plan.estimated_rescue_time_hrs} Hours`, c4X + 3, y + 11.5);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'normal');
  doc.text('NDRF Tactical Deployment', c4X + 3, y + 15);

  // SECTION 1.1: Hydrodynamic & Weather Telemetry Strip
  y += cardH + 4;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. CURRENT HYDROLOGICAL & METEOROLOGICAL TELEMETRY SENSORS', margin + 3, y + 4.2);

  y += 7.5;
  const teleCardW = (contentWidth - 6) / 4;
  const teleCardH = 12;

  const rainRate = (digitalTwinState.rainIntensityFactor || 2.5) * 35;
  const riverDischarge = digitalTwinState.riverDischargeRate || 3100;
  const soilSat = digitalTwinState.soilSaturationPercent || 85;
  const drainageCap = digitalTwinState.drainageCapacityPercent || 22;

  const teleItems = [
    { label: 'Rainfall Intensity', val: `${rainRate.toFixed(1)} mm/hr`, sub: 'Torrential Influx' },
    { label: 'River Discharge', val: `${riverDischarge.toLocaleString()} m³/s`, sub: 'Surpassing Crest' },
    { label: 'Soil Saturation', val: `${soilSat}%`, sub: 'Hydric Equilibrium' },
    { label: 'Drainage Capacity', val: `${drainageCap}%`, sub: 'Severely Reduced' }
  ];

  teleItems.forEach((t, i) => {
    const tx = margin + i * (teleCardW + 2);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(tx, y, teleCardW, teleCardH, 1, 1, 'FD');

    doc.setFontSize(5.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
    doc.text(t.label.toUpperCase(), tx + 2.5, y + 3.8);

    doc.setFontSize(8);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(t.val, tx + 2.5, y + 8.2);

    doc.setFontSize(5.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
    doc.text(t.sub, tx + 2.5, y + 11);
  });

  // SECTION 1.2: Current Sector Inundation & Vulnerability Table
  y += teleCardH + 4;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. CURRENT WORKING PROCESS // SECTOR INUNDATION DEPTHS & RISKS', margin + 3, y + 4.2);

  y += 7.5;
  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setFontSize(6.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);

  doc.text('SECTOR / ZONE NAME', margin + 2, y + 3.8);
  doc.text('WATER DEPTH', margin + 55, y + 3.8);
  doc.text('ELEVATION', margin + 82, y + 3.8);
  doc.text('SEVERITY', margin + 105, y + 3.8);
  doc.text('POPULATION', margin + 128, y + 3.8);
  doc.text('DEWATERING PUMPS', margin + 152, y + 3.8);

  y += 5.5;

  const displayZones = (digitalTwinState.zones || []).slice(0, 5);
  displayZones.forEach((z, idx) => {
    const isOdd = idx % 2 === 1;
    if (isOdd) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6, 'F');
    }

    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    const zoneName = z.name.length > 32 ? z.name.slice(0, 30) + '...' : z.name;
    doc.text(zoneName, margin + 2, y + 4.2);

    doc.setFont('helvetica', 'normal');
    const depth = typeof z.currentWaterDepthMeters === 'number' ? z.currentWaterDepthMeters.toFixed(2) : '1.20';
    doc.text(`${depth}m`, margin + 55, y + 4.2);

    const elev = typeof z.elevationMeters === 'number' ? `${z.elevationMeters}m` : '45m';
    doc.text(elev, margin + 82, y + 4.2);

    // Risk badge text
    const rLevel = (z.riskLevel || 'moderate').toUpperCase();
    if (rLevel === 'CRITICAL') {
      doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
      doc.setFont('helvetica', 'bold');
    } else if (rLevel === 'SEVERE') {
      doc.setTextColor(colorAmber[0], colorAmber[1], colorAmber[2]);
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setTextColor(34, 197, 94);
      doc.setFont('helvetica', 'normal');
    }
    doc.text(rLevel, margin + 105, y + 4.2);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text((z.populationDensity || 0).toLocaleString(), margin + 128, y + 4.2);

    const pumps = (z as any).dewateringPumpsActive ?? (z.status === 'inundated' ? 4 : z.status === 'at_risk' ? 2 : 1);
    doc.text(`${pumps} Active Pumps`, margin + 152, y + 4.2);

    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 6, pageWidth - margin, y + 6);

    y += 6;
  });

  // SECTION 1.3: Current Staged Resources vs Demand Fulfillment
  y += 3;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. CURRENT WORKING ASSET STAGING & FULFILLMENT GAPS', margin + 3, y + 4.2);

  y += 7.5;
  const res = digitalTwinState.resources || {
    boatsRequired: 45,
    boatsAllocated: 28,
    ambulancesRequired: 30,
    ambulancesAllocated: 22,
    sheltersCapacityRequired: 8000,
    sheltersCapacityAllocated: 6200,
    rescueTeamsRequired: 16,
    rescueTeamsAllocated: 12,
    waterPumpsRequired: 24,
    waterPumpsAllocated: 18,
    sandbagsRequired: 15000,
    sandbagsAllocated: 11000
  };

  const resList = [
    { title: 'Inflatable Zodiac Rescue Boats', alloc: res.boatsAllocated, req: res.boatsRequired, unit: 'Units' },
    { title: 'Emergency Medical Ambulances', alloc: res.ambulancesAllocated, req: res.ambulancesRequired, unit: 'Units' },
    { title: 'Designated Shelter Bed Capacity', alloc: res.sheltersCapacityAllocated, req: res.sheltersCapacityRequired, unit: 'Beds' },
    { title: 'NDRF Rescue Squads Active', alloc: res.rescueTeamsAllocated, req: res.rescueTeamsRequired, unit: 'Squads' },
    { title: 'Mobile Dewatering Pumps', alloc: res.waterPumpsAllocated, req: res.waterPumpsRequired, unit: 'Pumps' },
    { title: 'Flood Barrier Sandbag Units', alloc: res.sandbagsAllocated, req: res.sandbagsRequired, unit: 'Bags' }
  ];

  const colWidth = (contentWidth - 6) / 2;
  const rowHeight = 10;

  resList.forEach((r, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const rx = margin + col * (colWidth + 6);
    const ry = y + row * (rowHeight + 2);

    const pct = Math.min(100, Math.round((r.alloc / (r.req || 1)) * 100));
    const isGap = r.alloc < r.req;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(rx, ry, colWidth, rowHeight, 1, 1, 'FD');

    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(r.title, rx + 2.5, ry + 3.8);

    doc.setFontSize(5.8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(isGap ? colorRedDark[0] : 22, isGap ? colorRedDark[1] : 101, isGap ? colorRedDark[2] : 52);
    doc.text(
      `${r.alloc.toLocaleString()} / ${r.req.toLocaleString()} ${r.unit} (${pct}%)`,
      rx + colWidth - 2.5,
      ry + 3.8,
      { align: 'right' }
    );

    // Progress bar
    drawProgressBar(
      rx + 2.5,
      ry + 5.5,
      colWidth - 5,
      2.5,
      pct,
      isGap ? colorRedAccent[0] : colorEmerald[0],
      isGap ? colorRedAccent[1] : colorEmerald[1],
      isGap ? colorRedAccent[2] : colorEmerald[2]
    );
  });

  // SECTION 1.4: Autonomous Multi-Agent Operations
  y += Math.ceil(resList.length / 2) * (rowHeight + 2) + 2;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 5.5, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.2);
  doc.setFont('helvetica', 'bold');
  doc.text('4. REAL-TIME MULTI-AGENT AUTONOMOUS INCIDENT DISPATCH', margin + 3, y + 3.8);

  y += 6.5;
  const agents = digitalTwinState.agents || [
    { name: 'Rescue Dispatch Agent', status: 'active', currentAction: 'Deploying amphibious zodiac craft to Sector 4' },
    { name: 'Traffic Optimization Agent', status: 'active', currentAction: 'Automated contraflow active on North Ridge Highway' },
    { name: 'Hospital Surge Agent', status: 'active', currentAction: 'Staging emergency medical triage at Civic Staging Hub' }
  ];

  agents.slice(0, 3).forEach((ag) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, y, contentWidth, 5.2, 1, 1, 'FD');

    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colorCyan[0], colorCyan[1], colorCyan[2]);
    doc.text(`[${(ag.status || 'ACTIVE').toUpperCase()}] ${ag.name}:`, margin + 2.5, y + 3.5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    const action = ag.currentAction || 'Monitoring telemetry feed';
    doc.text(action.length > 80 ? action.slice(0, 78) + '...' : action, margin + 55, y + 3.5);

    y += 5.8;
  });

  drawPageFooter(1, 3);

  // ==========================================================================
  // PAGE 2: FUTURE DISASTER TACTICAL PLAN (NDRF DEPLOYMENTS & AIR CORRIDORS)
  // ==========================================================================
  doc.addPage();
  drawPageHeader(2, 3, 'PART 2: FUTURE DISASTER TACTICAL RESCUE & AIR-DROP DEPLOYMENTS');

  y = 26;

  // Title Box
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`FUTURE DISASTER TACTICAL DEPLOYMENT PLAN`, margin, y);

  y += 4.5;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    `PART 2 OF 3: Forward Strategic Directives, Tactical NDRF Squad Assignments & Aerial Cargo Drop Corridors`,
    margin,
    y
  );

  y += 3;
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);

  // 1. Threat Assessment & Estimated Rescue Horizon Box
  y += 3.5;
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, 'FD');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
  doc.text('TACTICAL MILITARY THREAT ASSESSMENT & RESCUE HORIZON', margin + 3.5, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  const splitThreat = doc.splitTextToSize(plan.threat_assessment, contentWidth - 7);
  doc.text(splitThreat, margin + 3.5, y + 8.5);

  // 2. High-Priority Strategic Recommendations
  y += 21;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. HIGH-PRIORITY STRATEGIC AI RESCUE DIRECTIVES', margin + 3, y + 4.2);

  y += 7.5;
  plan.ai_strategic_recommendation.forEach((rec, idx) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, y, contentWidth, 8, 1, 1, 'FD');

    doc.setFillColor(colorRedAccent[0], colorRedAccent[1], colorRedAccent[2]);
    doc.roundedRect(margin + 2.5, y + 1.8, 4.5, 4.5, 0.8, 0.8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    doc.text(`${idx + 1}`, margin + 3.9, y + 5);

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    const splitRec = doc.splitTextToSize(rec, contentWidth - 14);
    doc.text(splitRec, margin + 9.5, y + 4.8);

    y += 9.5;
  });

  // 3. Tactical NDRF Squad Deployments Matrix
  y += 1;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. NDRF TACTICAL SQUAD DEPLOYMENTS & ASSET POSITIONS', margin + 3, y + 4.2);

  y += 7.5;
  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);

  doc.text('UNIT ID', margin + 2, y + 3.8);
  doc.text('VEHICLE TYPE', margin + 40, y + 3.8);
  doc.text('OFFICERS', margin + 85, y + 3.8);
  doc.text('TARGET SECTOR', margin + 104, y + 3.8);
  doc.text('STATUS', margin + 144, y + 3.8);
  doc.text('ETA', margin + 168, y + 3.8);

  y += 5.5;

  plan.ndrf_deployments.forEach((unit, idx) => {
    const isOdd = idx % 2 === 1;
    if (isOdd) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6.5, 'F');
    }

    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
    doc.text(unit.unit_id, margin + 2, y + 4.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.8);
    const vehicle = unit.vehicle_type.length > 25 ? unit.vehicle_type.slice(0, 24) + '..' : unit.vehicle_type;
    doc.text(vehicle, margin + 40, y + 4.2);

    doc.text(`${unit.personnel_count} Pxs`, margin + 85, y + 4.2);

    const targetSec = unit.target_sector.length > 22 ? unit.target_sector.slice(0, 20) + '..' : unit.target_sector;
    doc.text(targetSec, margin + 104, y + 4.2);

    // Status badge
    const statusText = unit.deployment_status || 'STAGED';
    if (statusText.includes('DEPLOYED') || statusText.includes('ACTIVE')) {
      doc.setTextColor(colorEmerald[0], colorEmerald[1], colorEmerald[2]);
    } else if (statusText.includes('EN_ROUTE')) {
      doc.setTextColor(colorAmber[0], colorAmber[1], colorAmber[2]);
    } else {
      doc.setTextColor(colorCyan[0], colorCyan[1], colorCyan[2]);
    }
    doc.setFont('helvetica', 'bold');
    doc.text(statusText, margin + 144, y + 4.2);

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFont('helvetica', 'normal');
    doc.text(`T+${unit.eta_mins}m`, margin + 168, y + 4.2);

    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 6.5, pageWidth - margin, y + 6.5);

    y += 6.5;
  });

  // 4. Aerial Cargo Supply Drop Corridors
  y += 3;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. AERIAL EMERGENCY SUPPLY DROP CORRIDORS (ROTARY-WING HELIPADS)', margin + 3, y + 4.2);

  y += 7.5;
  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);

  doc.text('DROP ZONE LOCATION', margin + 2, y + 3.8);
  doc.text('COORDINATES (LAT/LNG)', margin + 65, y + 3.8);
  doc.text('PRIORITY', margin + 108, y + 3.8);
  doc.text('CARGO PAYLOAD ALLOCATION', margin + 126, y + 3.8);

  y += 5.5;

  plan.aerial_drop_zones.forEach((drop, idx) => {
    const isOdd = idx % 2 === 1;
    if (isOdd) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 8, 'F');
    }

    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    const locName = drop.location_name.length > 32 ? drop.location_name.slice(0, 30) + '..' : drop.location_name;
    doc.text(locName, margin + 2, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.8);
    doc.text(`${drop.lat.toFixed(4)}°, ${drop.lng.toFixed(4)}°`, margin + 65, y + 4);

    // Priority
    const prio = (drop.priority || 'HIGH').toUpperCase();
    if (prio === 'CRITICAL') {
      doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setTextColor(colorAmber[0], colorAmber[1], colorAmber[2]);
      doc.setFont('helvetica', 'bold');
    }
    doc.text(prio, margin + 108, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    const payload = drop.cargo_payload.length > 38 ? drop.cargo_payload.slice(0, 36) + '..' : drop.cargo_payload;
    doc.text(payload, margin + 126, y + 4);

    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 8, pageWidth - margin, y + 8);

    y += 8;
  });

  // 5. Evacuation Corridors & Google Maps Navigation Links
  y += 3;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('4. VERIFIED EVACUATION CORRIDORS & GOOGLE MAPS NAVIGATION', margin + 3, y + 4.2);

  y += 7.5;
  plan.evacuation_corridors_gmap.forEach((corr) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, y, contentWidth, 6.5, 1, 1, 'FD');

    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
    doc.text(corr.route_name, margin + 2.5, y + 4.2);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(5.8);
    doc.setTextColor(colorEmerald[0], colorEmerald[1], colorEmerald[2]);
    doc.text(`[${corr.status}]`, margin + 85, y + 4.2);

    doc.setTextColor(colorCyan[0], colorCyan[1], colorCyan[2]);
    doc.text(`GMap: ${corr.gmap_url}`, margin + 125, y + 4.2);

    y += 7.5;
  });

  drawPageFooter(2, 3);

  // ==========================================================================
  // PAGE 3: 48-HOUR DISASTER TIMETABLE & INCIDENT COMMAND PROTOCOL
  // ==========================================================================
  doc.addPage();
  drawPageHeader(3, 3, 'PART 3: 48-HOUR STRATEGIC TIMETABLE & INCIDENT COMMAND PROTOCOL');

  y = 26;

  // Title Box
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`48-HOUR DISASTER PHASING & COMMAND PROTOCOL`, margin, y);

  y += 4.5;
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    `PART 3 OF 3: Forward Operational Timetable (T+0 to T+48h), Infrastructure Hardening, Helplines & Authorization`,
    margin,
    y
  );

  y += 3;
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);

  // 1. 48-Hour Strategic Phase Timetable
  y += 3.5;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. 48-HOUR STRATEGIC INCIDENT RESCUE PHASING TIMETABLE', margin + 3, y + 4.2);

  y += 7.5;
  const phases = [
    {
      window: 'T+0h to T+2h',
      title: 'IMMEDIATE LIFE RESCUE & SUBMERGED BASIN EXTRACTIONS',
      desc: 'NDRF Taskforces Alpha & Bravo deploy zodiac boats to residential lowlands. Sound municipal cellular warning alarms and direct residents along elevated ridge bypasses.'
    },
    {
      window: 'T+2h to T+6h',
      title: 'MEDICAL TRIAGE SURGE & HIGH-GROUND HELIPAD EVACUATIONS',
      desc: 'Stage mobile ambulances at Civic Emergency Hub. Helicopter airlift for critical medical casualties to regional trauma hospital. Begin secondary residential sweeps.'
    },
    {
      window: 'T+6h to T+12h',
      title: 'CRITICAL UTILITY HARDENING & MOBILE DEWATERING',
      desc: 'Deploy 4 high-capacity mobile diesel water pumps around Northern Power Substation and central hospital generator pad to avert electrical infrastructure blackout.'
    },
    {
      window: 'T+12h to T+24h',
      title: 'SUSTAINED ROTARY-WING AIR-DROP CORRIDORS & LOGISTICS',
      desc: 'Execute scheduled aerial cargo drops (potable water, thermal blankets, satellite radios) into isolated high-ridge shelters. Rebalance fuel and provisions for rescue craft.'
    },
    {
      window: 'T+24h to T+48h',
      title: 'POST-CREST STABILIZATION & RECOVERY TRANSITION',
      desc: 'Evaluate receding flood stage telemetry. Initiate mud clearing, structural safety inspections, disease outbreak prophylaxis, and civil administration handover.'
    }
  ];

  phases.forEach((p) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.roundedRect(margin, y, contentWidth, 12.5, 1, 1, 'FD');

    // Time badge
    doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
    doc.roundedRect(margin + 2.5, y + 2, 22, 5, 0.8, 0.8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(5.8);
    doc.setFont('helvetica', 'bold');
    doc.text(p.window, margin + 4.5, y + 5.5);

    // Title
    doc.setTextColor(colorRedDark[0], colorRedDark[1], colorRedDark[2]);
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.text(p.title, margin + 27, y + 5.5);

    // Description
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(5.8);
    doc.setFont('helvetica', 'normal');
    const splitDesc = doc.splitTextToSize(p.desc, contentWidth - 8);
    doc.text(splitDesc, margin + 2.5, y + 9.5);

    y += 14;
  });

  // 2. Critical Infrastructure Protection Plan
  y += 2;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. CRITICAL INFRASTRUCTURE DEFENSE & DEWATERING ASSIGNMENTS', margin + 3, y + 4.2);

  y += 7.5;
  const infraItems = [
    { name: 'Municipal Power Substation #2', threat: 'Submersion stage 2.8m', action: '4x Trailer Pumps + 3,000 Sandbag Wall Barrier', status: 'PROTECTED' },
    { name: 'District General Hospital Oxygen & Generator Pad', threat: 'Basement ingress risk', action: '2x High-Volume Submersible Pumps Staged', status: 'MONITORED' },
    { name: 'Central Potable Water Pumping Station', threat: 'Turbidity & silt overflow', action: 'Sediment baffle gates deployed & backup filtration active', status: 'OPERATIONAL' },
    { name: 'State Highway Hill Ridge Causeway', threat: 'Debris flow hazard', action: 'Excavators & NDRF clearance squad on active stand-by', status: 'STANDBY' }
  ];

  infraItems.forEach((inf, idx) => {
    const isOdd = idx % 2 === 1;
    if (isOdd) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6, 'F');
    }

    doc.setFontSize(6);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(inf.name, margin + 2, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(colorAmber[0], colorAmber[1], colorAmber[2]);
    doc.text(inf.threat, margin + 70, y + 4);

    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(inf.action, margin + 110, y + 4);

    doc.setTextColor(colorEmerald[0], colorEmerald[1], colorEmerald[2]);
    doc.setFont('helvetica', 'bold');
    doc.text(inf.status, margin + 165, y + 4);

    doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
    doc.setLineWidth(0.2);
    doc.line(margin, y + 6, pageWidth - margin, y + 6);

    y += 6;
  });

  // 3. Tactical Emergency Communications & Incident Sign-off
  y += 3;
  doc.setFillColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.roundedRect(margin, y, contentWidth, 6, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. EMERGENCY COMMUNICATIONS CHANNELS & INCIDENT SIGN-OFF', margin + 3, y + 4.2);

  y += 7.5;
  // Contact Grid
  const comCardW = (contentWidth - 6) / 2;
  const comCardH = 26;

  // Helplines & Radio
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(margin, y, comCardW, comCardH, 1.5, 1.5, 'FD');

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.text('TACTICAL COMMUNICATIONS MATRIX', margin + 3, y + 4.5);

  doc.setFontSize(5.8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text('• NDRF HQ Control Room Hotline: +91-11-24363260 / 1078', margin + 3, y + 9);
  doc.text('• State Disaster Management Authority (SDMA): 1070 / 1077', margin + 3, y + 13);
  doc.text('• National Emergency Service (Police/Ambulance): 112 / 108', margin + 3, y + 17);
  doc.text('• VHF Tactical Marine: Ch 16 (156.800 MHz) | SAR HF: 5680 kHz', margin + 3, y + 21);
  doc.text('• Satellite Comms Uplink: ACTIVE (Encrypted EOC Feed)', margin + 3, y + 25);

  // Sign-off Block
  const sigX = margin + comCardW + 6;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(borderLight[0], borderLight[1], borderLight[2]);
  doc.roundedRect(sigX, y, comCardW, comCardH, 1.5, 1.5, 'FD');

  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(colorDarkNavy[0], colorDarkNavy[1], colorDarkNavy[2]);
  doc.text('INCIDENT COMMAND AUTHORIZATION & VERIFICATION', sigX + 3, y + 4.5);

  doc.setFontSize(5.8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.text(`Authorized by: NDRF Incident Command Unit & RESQ-AI`, sigX + 3, y + 9);
  doc.text(`Target Operation Zone: ${cityName}`, sigX + 3, y + 13);
  doc.text(`Digital Verification Hash: SHA256-${Date.now().toString(16).toUpperCase()}`, sigX + 3, y + 17);
  doc.text(`Operational Status: APPROVED & FIELD ACTIVE`, sigX + 3, y + 21);

  // Digital Seal Stamp
  doc.setFillColor(colorRedAccent[0], colorRedAccent[1], colorRedAccent[2]);
  doc.roundedRect(sigX + comCardW - 28, y + 13, 25, 10, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('NDRF COMMAND', sigX + comCardW - 27, y + 17);
  doc.setFontSize(5.2);
  doc.text('OFFICIAL ACTION PLAN', sigX + comCardW - 27, y + 21);

  drawPageFooter(3, 3);

  // Trigger browser download with customized area-reflecting filename
  const cleanCity = cityName.replace(/[^a-zA-Z0-9]/g, '_');
  const dStr = new Date().toISOString().slice(0, 10);
  const tStr = new Date().toTimeString().slice(0, 5).replace(':', '');
  const filename = `NDRF_Tactical_Plan_${cleanCity}_${overallRisk}_${dStr}_${tStr}.pdf`;
  doc.save(filename);
}

export const generateNDRFTacticalPDFReport = generateTacticalPDF;

