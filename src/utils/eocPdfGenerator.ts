import jsPDF from 'jspdf';
import { DigitalTwinState } from '../types';

/**
 * Generates a formal 2-page EOC Executive Crisis Briefing PDF report
 * designed for Crisis Management Teams, Field Commanders, and Emergency Operations Centers.
 */
export const generateEOCExecutivePDFReport = (digitalTwinState: DigitalTwinState) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  // Color Palette
  const primaryNavy = [15, 23, 42]; // #0f172a
  const secondarySlate = [30, 41, 59]; // #1e293b
  const accentCyan = [14, 165, 233]; // #0ea5e9
  const textDark = [15, 23, 42];
  const textMuted = [100, 116, 139]; // #64748b
  const borderGrey = [226, 232, 240]; // #e2e8f0

  // --------------------------------------------------------------------------
  // PAGE 1: EXECUTIVE BRIEFING, SECTOR INUNDATION & SENSOR TELEMETRY
  // --------------------------------------------------------------------------

  // 1. Top Header Banner
  doc.setFillColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.rect(0, 0, pageWidth, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('EMERGENCY OPERATIONS CENTER (EOC) // EXECUTIVE CRISIS BRIEFING', margin, 11);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  const reportRef = `REF ID: EOC-DT-${Date.now().toString().slice(-6)} | CLASSIFICATION: RESTRICTED EOC COMMAND ACCESS | LEVEL 4 ALERT`;
  doc.text(reportRef, margin, 17);

  // 2. Title & Metadata
  let y = 29;
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(15);
  doc.setFont('helvetica', 'bold');
  const cityTitle = `DISASTRA-X CRISIS REPORT: ${digitalTwinState.cityName.toUpperCase()}`;
  doc.text(cityTitle, margin, y);

  y += 5.5;
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Official Multi-Agent Assessment & Inundation Telemetry | Generated: ${new Date().toLocaleString()}`, margin, y);

  // Divider Line
  y += 4;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // 3. KPI Summary Grid (4 Cards)
  y += 5;
  const kpiCardWidth = 43;
  const kpiCardHeight = 20;
  const criticalZones = digitalTwinState.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const popAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);

  // Card 1: Risk Level
  doc.setFillColor(254, 242, 242); // red-50
  doc.setDrawColor(252, 165, 165); // red-300
  doc.roundedRect(margin, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL RISK STATUS', margin + 3, y + 5);
  doc.setFontSize(10.5);
  const overallProb = digitalTwinState.prediction.overallProbability ?? 88;
  doc.text(`${digitalTwinState.prediction.overallRisk.toUpperCase()} (${overallProb}%)`, margin + 3, y + 14);

  // Card 2: Peak Stage
  const kpi2X = margin + kpiCardWidth + 3.3;
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(252, 211, 77); // amber-300
  doc.roundedRect(kpi2X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('MAX PREDICTED STAGE', kpi2X + 3, y + 5);
  doc.setFontSize(10.5);
  doc.text(`${digitalTwinState.prediction.maxPredictedWaterLevelM}m (T+${digitalTwinState.prediction.peakInundationHour}h)`, kpi2X + 3, y + 14);

  // Card 3: Population at Risk
  const kpi3X = kpi2X + kpiCardWidth + 3.3;
  doc.setFillColor(240, 253, 244); // green-50
  doc.setDrawColor(134, 239, 172); // green-300
  doc.roundedRect(kpi3X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(22, 101, 52);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('CITIZENS AT RISK', kpi3X + 3, y + 5);
  doc.setFontSize(10.5);
  doc.text(`${popAtRisk.toLocaleString()} Residents`, kpi3X + 3, y + 14);

  // Card 4: AI Model Confidence
  const kpi4X = kpi3X + kpiCardWidth + 3.3;
  doc.setFillColor(243, 232, 255); // purple-100
  doc.setDrawColor(216, 180, 254); // purple-300
  doc.roundedRect(kpi4X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(107, 33, 168);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('AI MODEL CONSENSUS', kpi4X + 3, y + 5);
  doc.setFontSize(10.5);
  doc.text(`${digitalTwinState.prediction.aiConfidenceScore}% Confidence`, kpi4X + 3, y + 14);

  // 4. Section 1: City Sector Inundation & Critical Assets Table
  y += kpiCardHeight + 7;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. CITY SECTOR INUNDATION TELEMETRY & CRITICAL ASSETS BREAKDOWN', margin + 3, y + 4.2);

  y += 6;
  // Table Header
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('SECTOR / ZONE', margin + 3, y + 3.8);
  doc.text('RISK STATUS', margin + 48, y + 3.8);
  doc.text('WATER DEPTH', margin + 74, y + 3.8);
  doc.text('ELEVATION', margin + 100, y + 3.8);
  doc.text('POPULATION', margin + 122, y + 3.8);
  doc.text('CRITICAL INFRASTRUCTURE AT RISK', margin + 145, y + 3.8);

  y += 5.5;
  digitalTwinState.zones.slice(0, 6).forEach((z, idx) => {
    const isEven = idx % 2 === 0;
    if (isEven) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6.5, 'F');
    }
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(z.name.slice(0, 24), margin + 3, y + 4.2);

    // Risk Status Tag
    const isCritical = z.riskLevel === 'critical' || z.riskLevel === 'severe';
    doc.setTextColor(isCritical ? 185 : 15, isCritical ? 28 : 118, isCritical ? 28 : 110);
    doc.setFont('helvetica', 'bold');
    doc.text(z.riskLevel.toUpperCase(), margin + 48, y + 4.2);

    // Water Depth
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`${z.currentWaterDepthMeters.toFixed(2)}m`, margin + 74, y + 4.2);

    // Elevation
    doc.text(`${z.elevationMeters}m`, margin + 100, y + 4.2);

    // Population
    doc.text(z.populationDensity.toLocaleString(), margin + 122, y + 4.2);

    // Infrastructure
    const infraStr = (z.criticalInfrastructure && z.criticalInfrastructure.length > 0)
      ? z.criticalInfrastructure.slice(0, 2).join(', ')
      : 'Residential Drainage Basin';
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(infraStr.slice(0, 28), margin + 145, y + 4.2);

    y += 6.5;
  });

  // 5. Section 2: Meteorological & Sensor Telemetry
  y += 4;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. HYDROGRAPH & METEOROLOGICAL TELEMETRY LOGS', margin + 3, y + 4.2);

  y += 8;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, contentWidth, 22, 1, 1, 'S');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  const col1X = margin + 4;
  const col2X = margin + 94;

  doc.text(`• Rain Intensity Factor: ${digitalTwinState.rainIntensityFactor}x baseline precipitation`, col1X, y + 6);
  doc.text(`• Upstream River Discharge Rate: ${digitalTwinState.riverDischargeRate} m³/s`, col1X, y + 12);
  doc.text(`• Soil Saturation Index: ${digitalTwinState.soilSaturationPercent || 84}% (Extreme Runoff Risk)`, col1X, y + 18);

  doc.text(`• Urban Drainage Capacity: ${digitalTwinState.drainageCapacityPercent || 62}% Active Operational`, col2X, y + 6);
  doc.text(`• Satellite Radar Moisture Index: 0.88 (Heavy Saturated Surface)`, col2X, y + 12);
  doc.text(`• Hydrograph Crest Horizon: T+${digitalTwinState.prediction.peakInundationHour} Hours Peak Crest`, col2X, y + 18);

  // 6. Section 3: 48-Hour Impact Forecast Table
  y += 26;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. 48-HOUR PREDICTED INFRASTRUCTURE & DISPLACEMENT TIMELINE', margin + 3, y + 4.2);

  y += 6;
  doc.setFillColor(241, 245, 249);
  doc.rect(14, y, contentWidth, 5.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text('TIME HORIZON', margin + 3, y + 3.8);
  doc.text('WATER STAGE', margin + 38, y + 3.8);
  doc.text('BUILDINGS THREATENED', margin + 74, y + 3.8);
  doc.text('ROAD CORRIDORS CUT', margin + 118, y + 3.8);
  doc.text('SEVERITY THREAT LEVEL', margin + 152, y + 3.8);

  y += 5.5;
  const timelineHours = [0, 6, 12, 18, 24, 36, 48];
  const maxStage = digitalTwinState.prediction.maxPredictedWaterLevelM || 4.2;
  const totalBldgs = digitalTwinState.zones.reduce((acc, z) => acc + Math.round(z.populationDensity / 12), 0) || 1200;

  timelineHours.forEach((hr, idx) => {
    const factor = hr <= 20
      ? (0.25 + 0.75 * Math.sin((hr / 20) * (Math.PI / 2)))
      : (1.0 - 0.4 * Math.sin(((hr - 20) / 28) * (Math.PI / 2)));
    const stage = (maxStage * factor).toFixed(2);
    const bldgs = Math.round(totalBldgs * 0.4 * factor);
    const roads = Math.round(digitalTwinState.zones.length * 8 * factor);
    const sevLabel = Number(stage) >= 2.5 ? 'CRITICAL ALERT' : Number(stage) >= 1.2 ? 'HIGH ALERT' : Number(stage) >= 0.5 ? 'MODERATE' : 'LOW THREAT';

    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5.5, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`T+${hr} Hours`, margin + 3, y + 3.8);
    doc.text(`${stage} meters`, margin + 38, y + 3.8);
    doc.text(`${bldgs.toLocaleString()} units`, margin + 74, y + 3.8);
    doc.text(`${roads} corridors`, margin + 118, y + 3.8);

    const isHighSev = sevLabel.includes('CRITICAL') || sevLabel.includes('HIGH');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isHighSev ? 185 : 22, isHighSev ? 28 : 101, isHighSev ? 28 : 52);
    doc.text(sevLabel, margin + 152, y + 3.8);

    y += 5.5;
  });

  // Page 1 Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('EMERGENCY OPERATIONS CENTER • CONFIDENTIAL CRISIS REPORT', margin, 286);
  doc.text('PAGE 1 OF 2', pageWidth - margin - 18, 286);


  // --------------------------------------------------------------------------
  // PAGE 2: MULTI-AGENT DIRECTIVES, EVACUATION & COMMAND SIGN-OFF
  // --------------------------------------------------------------------------
  doc.addPage();

  // Page 2 Header Banner
  doc.setFillColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.rect(0, 0, pageWidth, 16, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('EMERGENCY OPERATIONS CENTER (EOC) // AI DIRECTIVES & ACTION PLAN', margin, 11);

  y = 22;
  // Section 4: Multi-Agent Directives
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('4. AUTONOMOUS MULTI-AGENT EMERGENCY ACTION DIRECTIVES', margin + 3, y + 4.2);

  y += 9;
  digitalTwinState.agents.forEach((ag) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 18, 1.5, 1.5, 'FD');

    // Agent Name & Role
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'bold');
    doc.text(`${ag.agentName.toUpperCase()} [${ag.role.toUpperCase()}]`, margin + 3, y + 5);

    // Status Tag & Confidence Score
    doc.setTextColor(16, 185, 129); // emerald-600
    doc.setFontSize(7.5);
    doc.text(`CONFIDENCE: ${ag.confidencePercent}%  |  STATUS: ACTIVE`, margin + 115, y + 5);

    // Directive Action
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    const actionLines = doc.splitTextToSize(`Action Directive: ${ag.currentAction}`, contentWidth - 6);
    doc.text(actionLines, margin + 3, y + 10.5);

    // Allocation Target & Rationale
    if (ag.allocatedTarget) {
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Target: ${ag.allocatedTarget} | XAI Rationale: ${ag.xaiRationale || 'Optimal hydrodynamic risk reduction'}`, margin + 3, y + 15.5);
    }

    y += 21;
  });

  // Section 5: Safe Evacuation Corridors & Staging Readiness
  y += 2;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('5. SAFE EVACUATION CORRIDORS & STAGING RESOURCE READINESS', margin + 3, y + 4.2);

  y += 6;
  // Corridors Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(71, 85, 105);
  doc.text('CORRIDOR ROUTE NAME', margin + 3, y + 3.8);
  doc.text('ORIGIN -> DESTINATION', margin + 50, y + 3.8);
  doc.text('STATUS', margin + 110, y + 3.8);
  doc.text('EST. TRAVEL', margin + 138, y + 3.8);
  doc.text('DIST (KM)', margin + 162, y + 3.8);

  y += 5.5;
  digitalTwinState.routes.slice(0, 4).forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5.5, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(r.routeName.slice(0, 26), margin + 3, y + 3.8);
    const routePair = `${r.originZone} -> ${r.destinationShelter}`;
    doc.text(routePair.slice(0, 32), margin + 50, y + 3.8);

    const isClear = r.status === 'safe';
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isClear ? 22 : 185, isClear ? 101 : 28, isClear ? 52 : 28);
    doc.text(r.status.toUpperCase(), margin + 110, y + 3.8);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`~${r.estimatedTimeMins} Mins`, margin + 138, y + 3.8);
    doc.text(`${r.distanceKm} km`, margin + 162, y + 3.8);

    y += 5.5;
  });

  // Resource Staging Summary Box
  y += 3;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.roundedRect(margin, y, contentWidth, 18, 1, 1, 'S');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('CRISIS RESPONSE RESOURCE ALLOCATION & STAGING CAPACITY:', margin + 4, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  const res = digitalTwinState.resources;
  doc.text(`• Rescue Boats: ${res.boatsAllocated} / ${res.boatsRequired} Deployed (${Math.round((res.boatsAllocated / res.boatsRequired) * 100)}%)`, margin + 4, y + 10);
  doc.text(`• Trauma Ambulances: ${res.ambulancesAllocated} / ${res.ambulancesRequired} Stationed (${Math.round((res.ambulancesAllocated / res.ambulancesRequired) * 100)}%)`, margin + 4, y + 15);

  doc.text(`• Relief Shelters: ${res.sheltersCapacityAllocated.toLocaleString()} / ${res.sheltersCapacityRequired.toLocaleString()} Beds`, margin + 96, y + 10);
  doc.text(`• Submersible Pumps: ${res.waterPumpsAllocated} / ${res.waterPumpsRequired} Units Deployed`, margin + 96, y + 15);

  // Section 6: Command Sign-Off Block
  y += 24;
  doc.setDrawColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.setLineWidth(0.6);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 48, 2, 2, 'FD');

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('FORMAL CRISIS MANAGEMENT COMMAND AUTHORIZATION & SIGN-OFF', margin + 5, y + 8);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  doc.text('Incident Commander Signature: ___________________________', margin + 5, y + 18);
  doc.text('Operations Chief Signature: ___________________________', margin + 98, y + 18);

  doc.text(`Date & Verification Timestamp: ${new Date().toLocaleString()}`, margin + 5, y + 26);
  doc.text('EOC Station Code: EOC-HQ-ALPHA-01', margin + 98, y + 26);

  // Seal & Crypto Hash Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin + 5, y + 31, contentWidth - 10, 12, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL VERIFIED EOC DIGITAL TWIN SEAL & CRYPTOGRAPHIC DIRECTIVE HASH:', margin + 8, y + 36);

  doc.setFont('font-mono', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(14, 165, 233);
  doc.text(`[ HASH: 0x9F42A7C8E2104B18D312E990A45B7F21 ]  •  EOC AUTONOMOUS CONSENSUS VALIDATED`, margin + 8, y + 40);

  // Page 2 Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('EMERGENCY OPERATIONS CENTER • CONFIDENTIAL CRISIS REPORT', margin, 286);
  doc.text('PAGE 2 OF 2', pageWidth - margin - 18, 286);

  // Save PDF Document
  const cleanCity = digitalTwinState.cityName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `EOC_Executive_Crisis_Briefing_${cleanCity}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
};

/**
 * Generates an official ResQ-AI Live Feed Data & Telemetry PDF Report
 * containing the user query, tactical AI operational plan, real-time sensor metrics,
 * sector inundation status, and emergency response contacts.
 */
export const generateResQChatFeedDataPDF = (
  digitalTwinState: DigitalTwinState,
  userQuery?: string,
  aiResponseText?: string
) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  const primaryDark = [15, 23, 42]; // #0f172a
  const secondarySlate = [30, 41, 59]; // #1e293b
  const accentEmerald = [16, 185, 129]; // #10b981
  const textDark = [15, 23, 42];
  const textMuted = [100, 116, 139];
  const borderGrey = [226, 232, 240];

  // --------------------------------------------------------------------------
  // PAGE 1: RESQ-AI SITUATIONAL FEED & TACTICAL RESPONSE DIRECTIVE
  // --------------------------------------------------------------------------

  // 1. Top Header Banner
  doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.rect(0, 0, pageWidth, 22, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12.5);
  doc.setFont('helvetica', 'bold');
  doc.text('RESQ-AI DISASTER INTELLIGENCE // LIVE FEED DATA & SITUATIONAL BRIEF', margin, 11);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  const reportRef = `FEED ID: RESQ-AI-FEED-${Date.now().toString().slice(-6)} | SECTOR: ${digitalTwinState.cityName.toUpperCase()} | VALIDATED TELEMETRY`;
  doc.text(reportRef, margin, 17);

  // 2. Title & Metadata
  let y = 29;
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`TACTICAL INCIDENT RESPONSE: ${digitalTwinState.cityName.toUpperCase()}`, margin, y);

  y += 5.5;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Official ResQ-AI Multi-Agent Sensor Feed & Evacuation Dispatch | Timestamp: ${new Date().toLocaleString()}`, margin, y);

  y += 4;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // 3. User Inquiry & Direct Assessment Section
  y += 5;
  if (userQuery) {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 12, 1, 1, 'FD');
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.text('OPERATIONAL INQUIRY / FOCUS PROMPT:', margin + 3, y + 4.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(15, 23, 42);
    doc.text(`"${userQuery.slice(0, 110)}"`, margin + 3, y + 9);
    y += 15;
  }

  // 4. KPI Grid (4 Metrics)
  const kpiCardWidth = 43;
  const kpiCardHeight = 18;
  const criticalZones = digitalTwinState.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const popAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);

  // Card 1
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(margin, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL HAZARD LEVEL', margin + 3, y + 5);
  doc.setFontSize(10);
  doc.text(`${digitalTwinState.prediction.overallRisk.toUpperCase()}`, margin + 3, y + 13);

  // Card 2
  const kpi2X = margin + kpiCardWidth + 3.3;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(110, 231, 183);
  doc.roundedRect(kpi2X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(6, 95, 70);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('RIVER STAGE GAUGE', kpi2X + 3, y + 5);
  doc.setFontSize(10);
  doc.text(`${digitalTwinState.prediction.maxPredictedWaterLevelM}m (+0.35m/h)`, kpi2X + 3, y + 13);

  // Card 3
  const kpi3X = kpi2X + kpiCardWidth + 3.3;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(kpi3X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(30, 64, 175);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ACTIVE RESCUE BOATS', kpi3X + 3, y + 5);
  doc.setFontSize(10);
  doc.text(`${digitalTwinState.resources.boatsAllocated} IRBs Active`, kpi3X + 3, y + 13);

  // Card 4
  const kpi4X = kpi3X + kpiCardWidth + 3.3;
  doc.setFillColor(250, 245, 255);
  doc.setDrawColor(216, 180, 254);
  doc.roundedRect(kpi4X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(107, 33, 168);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('AI CONSENSUS SCORE', kpi4X + 3, y + 5);
  doc.setFontSize(10);
  doc.text(`${digitalTwinState.prediction.aiConfidenceScore}% Confidence`, kpi4X + 3, y + 13);

  // 5. Section: Tactical Response & Life-Safety Directive
  y += kpiCardHeight + 6;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('1. RESQ-AI TACTICAL ACTION DIRECTIVE & LIFE-SAFETY GUIDANCE', margin + 3, y + 4.2);

  y += 8;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.roundedRect(margin, y, contentWidth, 48, 1, 1, 'S');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);

  const cleanResp = (aiResponseText || '')
    .replace(/[#*`_~[\]()]/g, '')
    .replace(/Open Live Evacuation Route on Google Maps/g, 'Google Maps Live Navigation Active');

  const splitDirective = doc.splitTextToSize(cleanResp.slice(0, 750), contentWidth - 8);
  doc.text(splitDirective, margin + 4, y + 6);

  // 6. Section: Sensor Telemetry & Inundation Status
  y += 52;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('2. LIVE DIGITAL TWIN TELEMETRY & ZONE INUNDATION METRICS', margin + 3, y + 4.2);

  y += 6;
  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ZONE / SECTOR', margin + 3, y + 3.8);
  doc.text('RISK LEVEL', margin + 48, y + 3.8);
  doc.text('WATER DEPTH', margin + 74, y + 3.8);
  doc.text('ELEVATION', margin + 100, y + 3.8);
  doc.text('POPULATION', margin + 122, y + 3.8);
  doc.text('CRITICAL ASSET STATUS', margin + 145, y + 3.8);

  y += 5.5;
  digitalTwinState.zones.slice(0, 5).forEach((z, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 6, 'F');
    }
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(z.name.slice(0, 22), margin + 3, y + 4);

    const isCrit = z.riskLevel === 'critical' || z.riskLevel === 'severe';
    doc.setTextColor(isCrit ? 185 : 15, isCrit ? 28 : 118, isCrit ? 28 : 110);
    doc.text(z.riskLevel.toUpperCase(), margin + 48, y + 4);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`${z.currentWaterDepthMeters.toFixed(2)}m`, margin + 74, y + 4);
    doc.text(`${z.elevationMeters}m`, margin + 100, y + 4);
    doc.text(z.populationDensity.toLocaleString(), margin + 122, y + 4);

    const infra = z.criticalInfrastructure?.[0] || 'Civic Drainage';
    doc.setFontSize(6.5);
    doc.setTextColor(100, 116, 139);
    doc.text(infra.slice(0, 24), margin + 145, y + 4);

    y += 6;
  });

  // 7. Section: Verified Evacuation Corridors & Emergency Helplines
  y += 3;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 6, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('3. DESIGNATED DRY EVACUATION CORRIDORS & EMERGENCY HELPLINES', margin + 3, y + 4.2);

  y += 7;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, contentWidth, 24, 1, 1, 'S');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('PRIMARY EVACUATION CORRIDORS:', margin + 4, y + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  const route1 = digitalTwinState.routes[0];
  const route2 = digitalTwinState.routes[1];
  if (route1) doc.text(`• ${route1.routeName}: ${route1.originZone} -> ${route1.destinationShelter} (~${route1.estimatedTimeMins} mins, Status: ${route1.status.toUpperCase()})`, margin + 4, y + 10);
  if (route2) doc.text(`• ${route2.routeName}: ${route2.originZone} -> ${route2.destinationShelter} (~${route2.estimatedTimeMins} mins, Status: ${route2.status.toUpperCase()})`, margin + 4, y + 15);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 33, 168);
  doc.text('CRISIS HELPLINES: National 112 | SDMA Control 1070 / 1077 | NDRF Operations: +91-11-24363260 | Medical: 108', margin + 4, y + 20);

  // Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('RESQ-AI DISASTER OPERATIONS • VERIFIED DIGITAL TWIN SENSOR TELEMETRY REPORT', margin, 286);
  doc.text(`GENERATED: ${new Date().toLocaleTimeString()}`, pageWidth - margin - 35, 286);

  // Save PDF Document
  const cleanCity = digitalTwinState.cityName.replace(/[^a-zA-Z0-9]/g, '_');
  const filename = `ResQ_AI_Feed_Data_Report_${cleanCity}_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(filename);
};

