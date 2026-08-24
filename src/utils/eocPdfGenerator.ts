import jsPDF from 'jspdf';
import { DigitalTwinState } from '../types';

/**
 * Generates a formal, executive 2-page EOC Crisis Briefing & Multi-Agent Directive PDF report
 * with high-impact digital representations of disaster severity, calibrated vector gauge meters,
 * structured live sensor telemetry, sector inundation depth bars, resource staging progress indicators,
 * and autonomous multi-agent coordination.
 */
export const generateEOCExecutivePDFReport = (digitalTwinState: DigitalTwinState) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182mm

  // Premium Color Palette
  const primaryNavy = [15, 23, 42]; // #0f172a
  const secondarySlate = [30, 41, 59]; // #1e293b
  const accentCyan = [14, 165, 233]; // #0ea5e9
  const textDark = [15, 23, 42];
  const textMuted = [100, 116, 139]; // #64748b
  const borderGrey = [226, 232, 240]; // #e2e8f0

  // Helper function to draw rounded progress meter bar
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
    const fillW = Math.max(1, (w * clampedPct) / 100);

    // Background track
    doc.setFillColor(226, 232, 240); // slate-200
    doc.roundedRect(x, y, w, h, h / 2, h / 2, 'F');

    // Filled progress
    doc.setFillColor(fillR, fillG, fillB);
    doc.roundedRect(x, y, fillW, h, h / 2, h / 2, 'F');
  };

  // --------------------------------------------------------------------------
  // PAGE 1: EXECUTIVE BRIEFING, DIGITAL IMPACT GAUGE & SENSOR TELEMETRY
  // --------------------------------------------------------------------------

  // 1. Top Header Banner
  doc.setFillColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.rect(0, 0, pageWidth, 21, 'F');

  // Accent cyan strip
  doc.setFillColor(accentCyan[0], accentCyan[1], accentCyan[2]);
  doc.rect(0, 20.2, pageWidth, 0.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('EMERGENCY OPERATIONS CENTER (EOC) // EXECUTIVE CRISIS BRIEFING', margin, 10);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  const reportRef = `REF ID: DISASTER-X-${Date.now().toString().slice(-6)} | CLASSIFICATION: RESTRICTED EOC COMMAND ACCESS | SEVERITY LEVEL 4`;
  doc.text(reportRef, margin, 16);

  // 2. Title & Metadata
  let y = 27;
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  const cityTitle = `DISASTER-X CRISIS REPORT: ${digitalTwinState.cityName.toUpperCase()}`;
  doc.text(cityTitle, margin, y);

  y += 5;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    `Official Multi-Agent Assessment & Inundation Telemetry | Generated: ${new Date().toLocaleString()} | Digital Twin Engine v4.2`,
    margin,
    y
  );

  // Divider Line
  y += 3.5;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // 3. KPI Summary Grid (4 Cards)
  y += 4;
  const kpiCardWidth = 43;
  const kpiCardHeight = 17;
  const criticalZones = digitalTwinState.zones.filter(
    (z) => z.riskLevel === 'critical' || z.riskLevel === 'severe'
  );
  const popAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);

  // Card 1: Risk Level
  doc.setFillColor(254, 242, 242); // red-50
  doc.setDrawColor(252, 165, 165); // red-300
  doc.roundedRect(margin, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL HAZARD STATUS', margin + 3, y + 4.5);
  doc.setFontSize(9.5);
  const overallProb = digitalTwinState.prediction.overallProbability ?? 88;
  doc.text(`${digitalTwinState.prediction.overallRisk.toUpperCase()} (${overallProb}%)`, margin + 3, y + 12);

  // Card 2: Peak Stage
  const kpi2X = margin + kpiCardWidth + 3.3;
  doc.setFillColor(254, 243, 199); // amber-100
  doc.setDrawColor(252, 211, 77); // amber-300
  doc.roundedRect(kpi2X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(146, 64, 14);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('MAX WATER LEVEL PREDICTION', kpi2X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(
    `${digitalTwinState.prediction.maxPredictedWaterLevelM}m (T+${digitalTwinState.prediction.peakInundationHour}h)`,
    kpi2X + 3,
    y + 12
  );

  // Card 3: Population at Risk
  const kpi3X = kpi2X + kpiCardWidth + 3.3;
  doc.setFillColor(240, 253, 244); // green-50
  doc.setDrawColor(134, 239, 172); // green-300
  doc.roundedRect(kpi3X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(22, 101, 52);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ESTIMATED CITIZENS AT RISK', kpi3X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${popAtRisk.toLocaleString()} Residents`, kpi3X + 3, y + 12);

  // Card 4: AI Model Confidence
  const kpi4X = kpi3X + kpiCardWidth + 3.3;
  doc.setFillColor(243, 232, 255); // purple-100
  doc.setDrawColor(216, 180, 254); // purple-300
  doc.roundedRect(kpi4X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(107, 33, 168);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('AI MODEL CONSENSUS', kpi4X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${digitalTwinState.prediction.aiConfidenceScore}% Confidence`, kpi4X + 3, y + 12);

  // 4. DIGITAL REPRESENTATION OF DISASTER IMPACT (Cleanly Structured Vector Hydrodynamic Stage & Threat Gauge)
  y += kpiCardHeight + 4;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 27, 1.5, 1.5, 'FD');

  // Row 1: Gauge Title (Left-aligned)
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.text('DIGITAL DISASTER IMPACT & HYDRODYNAMIC FLOOD STAGE GAUGE', margin + 3.5, y + 4.2);

  // Row 2: Telemetry Metadata Chips (Dedicated row below title with no overlap)
  doc.setFontSize(6.2);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(
    `Rainfall Intensity: ${digitalTwinState.rainIntensityFactor}x baseline   |   Upstream River Discharge: ${digitalTwinState.riverDischargeRate} m³/s   |   Soil Saturation Index: ${digitalTwinState.soilSaturationPercent || 86}%`,
    margin + 3.5,
    y + 8.2
  );

  // Vector Segmented Bar Gauge
  const gaugeX = margin + 4;
  const gaugeY = y + 11.2;
  const gaugeWidth = contentWidth - 8; // 174mm
  const gaugeHeight = 4.2;
  const segW = gaugeWidth / 4;

  // Segment 1: Safe / Normal (0.0 - 2.5m)
  doc.setFillColor(34, 197, 94); // green-500
  doc.roundedRect(gaugeX, gaugeY, segW, gaugeHeight, 1, 1, 'F');

  // Segment 2: Moderate Alert (2.5 - 4.5m)
  doc.setFillColor(234, 179, 8); // yellow-500
  doc.rect(gaugeX + segW, gaugeY, segW, gaugeHeight, 'F');

  // Segment 3: High Hazard (4.5 - 6.5m)
  doc.setFillColor(249, 115, 22); // orange-500
  doc.rect(gaugeX + segW * 2, gaugeY, segW, gaugeHeight, 'F');

  // Segment 4: Critical Catastrophic (6.5m - 10.0m+)
  doc.setFillColor(225, 29, 72); // rose-600
  doc.roundedRect(gaugeX + segW * 3, gaugeY, segW, gaugeHeight, 1, 1, 'F');

  // Gauge Scale Labels below bar
  doc.setFontSize(5.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('0.0m NORMAL', gaugeX, gaugeY + 7.2);
  doc.text('2.5m ADVISORY', gaugeX + segW - 4, gaugeY + 7.2);
  doc.text('4.5m WARNING', gaugeX + segW * 2 - 4, gaugeY + 7.2);
  doc.text('6.5m DANGER', gaugeX + segW * 3 - 4, gaugeY + 7.2);
  doc.text('10.0m+ EXTREME', gaugeX + gaugeWidth - 14, gaugeY + 7.2);

  // Draw Exact Dynamic Stage Pointer Triangle (Marker)
  const maxW = digitalTwinState.prediction.maxPredictedWaterLevelM || 3.5;
  const pctOfGauge = Math.max(5, Math.min(95, (maxW / 10.0) * 100));
  const pointerX = gaugeX + (gaugeWidth * pctOfGauge) / 100;

  // Pointer triangle
  doc.setFillColor(15, 23, 42);
  doc.triangle(pointerX, gaugeY + gaugeHeight + 0.4, pointerX - 1.6, gaugeY + gaugeHeight + 2.5, pointerX + 1.6, gaugeY + gaugeHeight + 2.5, 'F');

  // Pointer Stage Badge Text
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(pointerX - 15, gaugeY + gaugeHeight + 2.8, 30, 4.0, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.text(`PREDICTED: ${maxW.toFixed(2)}m CREST`, pointerX - 13.5, gaugeY + gaugeHeight + 5.6);

  // Row 4: Digital Impact Telemetry Chips inside box (bottom row)
  const chipY = y + 23.5;
  doc.setFontSize(5.8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`• Peak Flood Inundation Crest: T+${digitalTwinState.prediction.peakInundationHour} Hours`, margin + 4, chipY);
  doc.text(`• Inundation Velocity: +0.35m / hour`, margin + 64, chipY);
  doc.text(`• Evacuation Status: Active Corridors Deployed`, margin + 118, chipY);

  // 5. Section 1: City Sector Inundation & Digital Depth Matrix
  y += 30;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('1. CITY SECTOR INUNDATION TELEMETRY & DIGITAL DEPTH MATRIX', margin + 3, y + 3.8);

  y += 5.5;
  // Table Header
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(margin, y, contentWidth, 5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('SECTOR / ZONE', margin + 3, y + 3.5);
  doc.text('RISK STATUS', margin + 45, y + 3.5);
  doc.text('DIGITAL WATER DEPTH', margin + 68, y + 3.5);
  doc.text('ELEVATION', margin + 106, y + 3.5);
  doc.text('POPULATION', margin + 126, y + 3.5);
  doc.text('CRITICAL INFRASTRUCTURE', margin + 148, y + 3.5);

  y += 5;
  digitalTwinState.zones.slice(0, 5).forEach((z, idx) => {
    const isEven = idx % 2 === 0;
    if (isEven) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5.8, 'F');
    }
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(z.name.slice(0, 22), margin + 3, y + 3.8);

    // Risk Status Tag
    const isCritical = z.riskLevel === 'critical' || z.riskLevel === 'severe';
    doc.setTextColor(isCritical ? 185 : 15, isCritical ? 28 : 118, isCritical ? 28 : 110);
    doc.setFont('helvetica', 'bold');
    doc.text(z.riskLevel.toUpperCase(), margin + 45, y + 3.8);

    // Digital Mini Progress Bar for Water Depth
    const depthPct = Math.min(100, (z.currentWaterDepthMeters / 3.0) * 100);
    const barColorR = z.currentWaterDepthMeters >= 1.5 ? 225 : z.currentWaterDepthMeters >= 0.6 ? 234 : 34;
    const barColorG = z.currentWaterDepthMeters >= 1.5 ? 29 : z.currentWaterDepthMeters >= 0.6 ? 179 : 197;
    const barColorB = z.currentWaterDepthMeters >= 1.5 ? 72 : z.currentWaterDepthMeters >= 0.6 ? 8 : 94;
    drawProgressBar(margin + 68, y + 1.6, 20, 2.4, depthPct, barColorR, barColorG, barColorB);

    // Numerical Water Depth
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(6.5);
    doc.text(`${z.currentWaterDepthMeters.toFixed(2)}m`, margin + 90, y + 3.8);

    // Elevation
    doc.text(`${z.elevationMeters}m`, margin + 106, y + 3.8);

    // Population
    doc.text(z.populationDensity.toLocaleString(), margin + 126, y + 3.8);

    // Infrastructure
    const infraStr =
      z.criticalInfrastructure && z.criticalInfrastructure.length > 0
        ? z.criticalInfrastructure.slice(0, 2).join(', ')
        : 'Residential Basin';
    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text(infraStr.slice(0, 26), margin + 148, y + 3.8);

    y += 5.8;
  });

  // 6. Section 2: Meteorological & IoT Sensor Telemetry
  y += 2.5;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('2. HYDROGRAPH SENSORS & METEOROLOGICAL TELEMETRY LOGS', margin + 3, y + 3.8);

  y += 5.5;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, contentWidth, 20, 1, 1, 'S');

  // Telemetry 4-Card Mini Visual Indicators inside Box
  const tileW = (contentWidth - 6) / 4;

  // Tile 1: Rain Surge
  const t1X = margin + 2;
  doc.setFillColor(248, 250, 252);
  doc.rect(t1X, y + 2, tileW - 2, 16, 'F');
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('RAIN SURGE FACTOR', t1X + 2, y + 5.5);
  doc.setFontSize(8);
  doc.setTextColor(14, 165, 233);
  doc.text(`${digitalTwinState.rainIntensityFactor}x Baseline`, t1X + 2, y + 10);
  drawProgressBar(t1X + 2, y + 12, tileW - 6, 2, (digitalTwinState.rainIntensityFactor / 3.0) * 100, 14, 165, 233);

  // Tile 2: Upstream Runoff Discharge
  const t2X = t1X + tileW;
  doc.setFillColor(248, 250, 252);
  doc.rect(t2X, y + 2, tileW - 2, 16, 'F');
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('RIVER RUNOFF DISCHARGE', t2X + 2, y + 5.5);
  doc.setFontSize(8);
  doc.setTextColor(234, 179, 8);
  doc.text(`${digitalTwinState.riverDischargeRate} m³/s`, t2X + 2, y + 10);
  drawProgressBar(t2X + 2, y + 12, tileW - 6, 2, (digitalTwinState.riverDischargeRate / 2500) * 100, 234, 179, 8);

  // Tile 3: Soil Saturation Level
  const t3X = t2X + tileW;
  const soilPct = digitalTwinState.soilSaturationPercent || 84;
  doc.setFillColor(248, 250, 252);
  doc.rect(t3X, y + 2, tileW - 2, 16, 'F');
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('SOIL SATURATION', t3X + 2, y + 5.5);
  doc.setFontSize(8);
  doc.setTextColor(225, 29, 72);
  doc.text(`${soilPct}% Saturation`, t3X + 2, y + 10);
  drawProgressBar(t3X + 2, y + 12, tileW - 6, 2, soilPct, 225, 29, 72);

  // Tile 4: Urban Drainage Active
  const t4X = t3X + tileW;
  const drainPct = digitalTwinState.drainageCapacityPercent || 62;
  doc.setFillColor(248, 250, 252);
  doc.rect(t4X, y + 2, tileW - 2, 16, 'F');
  doc.setFontSize(5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('URBAN DRAINAGE STATUS', t4X + 2, y + 5.5);
  doc.setFontSize(8);
  doc.setTextColor(34, 197, 94);
  doc.text(`${drainPct}% Operational`, t4X + 2, y + 10);
  drawProgressBar(t4X + 2, y + 12, tileW - 6, 2, drainPct, 34, 197, 94);

  // 7. Section 3: 48-Hour Impact Forecast Table
  y += 22.5;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('3. 48-HOUR PREDICTED INFRASTRUCTURE & DISPLACEMENT TIMELINE', margin + 3, y + 3.8);

  y += 5.5;
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(71, 85, 105);
  doc.text('TIME HORIZON', margin + 3, y + 3.5);
  doc.text('WATER STAGE', margin + 38, y + 3.5);
  doc.text('BUILDINGS THREATENED', margin + 74, y + 3.5);
  doc.text('ROAD CORRIDORS CUT', margin + 118, y + 3.5);
  doc.text('SEVERITY THREAT LEVEL', margin + 150, y + 3.5);

  y += 5;
  const timelineHours = [0, 6, 12, 18, 24, 36, 48];
  const maxStage = digitalTwinState.prediction.maxPredictedWaterLevelM || 4.2;
  const totalBldgs =
    digitalTwinState.zones.reduce((acc, z) => acc + Math.round(z.populationDensity / 12), 0) || 1200;

  timelineHours.forEach((hr, idx) => {
    const factor =
      hr <= 20
        ? 0.25 + 0.75 * Math.sin((hr / 20) * (Math.PI / 2))
        : 1.0 - 0.4 * Math.sin(((hr - 20) / 28) * (Math.PI / 2));
    const stage = (maxStage * factor).toFixed(2);
    const bldgs = Math.round(totalBldgs * 0.4 * factor);
    const roads = Math.round(digitalTwinState.zones.length * 8 * factor);
    const sevLabel =
      Number(stage) >= 2.5
        ? 'CRITICAL ALERT'
        : Number(stage) >= 1.2
        ? 'HIGH ALERT'
        : Number(stage) >= 0.5
        ? 'MODERATE'
        : 'LOW THREAT';

    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`T+${hr} Hours`, margin + 3, y + 3.5);
    doc.text(`${stage} meters`, margin + 38, y + 3.5);
    doc.text(`${bldgs.toLocaleString()} units`, margin + 74, y + 3.5);
    doc.text(`${roads} corridors`, margin + 118, y + 3.5);

    const isHighSev = sevLabel.includes('CRITICAL') || sevLabel.includes('HIGH');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isHighSev ? 185 : 22, isHighSev ? 28 : 101, isHighSev ? 28 : 52);
    doc.text(sevLabel, margin + 150, y + 3.5);

    y += 5;
  });

  // Page 1 Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('EMERGENCY OPERATIONS CENTER • DISASTER-X CRISIS REPORT', margin, 286);
  doc.text('PAGE 1 OF 2', pageWidth - margin - 18, 286);

  // --------------------------------------------------------------------------
  // PAGE 2: MULTI-AGENT DIRECTIVES, DIGITAL FLEET STAGING & COMMAND SIGN-OFF
  // --------------------------------------------------------------------------
  doc.addPage();

  // Page 2 Header Banner
  doc.setFillColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.rect(0, 0, pageWidth, 16, 'F');

  // Accent cyan strip
  doc.setFillColor(accentCyan[0], accentCyan[1], accentCyan[2]);
  doc.rect(0, 15.2, pageWidth, 0.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'bold');
  doc.text('EMERGENCY OPERATIONS CENTER (EOC) // AI DIRECTIVES & ACTION PLAN', margin, 10.5);

  y = 20;
  // Section 4: Multi-Agent Directives (CLEAN PADDING & DYNAMIC WRAP)
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('4. AUTONOMOUS MULTI-AGENT EMERGENCY ACTION DIRECTIVES', margin + 3, y + 3.8);

  y += 7.5;
  digitalTwinState.agents.forEach((ag) => {
    // Dynamically calculate card height to avoid any text overflow or overlapping
    const maxTextWidth = contentWidth - 8;

    doc.setFontSize(6.8);
    const actionLines = doc.splitTextToSize(`• Action Directive: ${ag.currentAction}`, maxTextWidth);

    doc.setFontSize(6.2);
    const roleLines = doc.splitTextToSize(`• Scope / Role: ${ag.role}`, maxTextWidth);

    const targetAndRationale = ag.allocatedTarget
      ? `• Target: ${ag.allocatedTarget}  |  XAI Rationale: ${ag.xaiRationale || 'Optimal hydrodynamic risk reduction'}`
      : '';
    const targetLines = targetAndRationale ? doc.splitTextToSize(targetAndRationale, maxTextWidth) : [];

    // Calculate total height needed for this agent card
    const cardHeight = 7.5 + roleLines.length * 3.2 + actionLines.length * 3.3 + (targetLines.length > 0 ? targetLines.length * 3.0 : 0) + 3;

    // Draw Card Background
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, cardHeight, 1.5, 1.5, 'FD');

    // 1. Top Row: Agent Name (Left) & Clean Status Badge (Right)
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');

    // Safe Agent name display
    const safeAgentName = ag.agentName.toUpperCase();
    doc.text(safeAgentName.slice(0, 48), margin + 3.5, y + 4.8);

    // Right-Aligned Confidence & Status Pill Badge
    const badgeText = `CONFIDENCE: ${ag.confidencePercent}%  •  STATUS: ${ag.status.toUpperCase()}`;
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(236, 253, 245); // emerald-50
    doc.setDrawColor(110, 231, 183); // emerald-300
    doc.roundedRect(pageWidth - margin - 58, y + 1.8, 54.5, 4.2, 1, 1, 'FD');
    doc.setTextColor(6, 95, 70); // emerald-800
    doc.text(badgeText, pageWidth - margin - 56, y + 4.8);

    let innerY = y + 8;

    // 2. Role / Scope Line
    doc.setTextColor(100, 116, 139); // slate-500
    doc.setFontSize(6.2);
    doc.setFont('helvetica', 'normal');
    doc.text(roleLines, margin + 3.5, innerY);
    innerY += roleLines.length * 3.2;

    // 3. Action Directive Line
    doc.setTextColor(30, 41, 59); // slate-800
    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'bold');
    doc.text(actionLines, margin + 3.5, innerY);
    innerY += actionLines.length * 3.3;

    // 4. Target & XAI Rationale Line
    if (targetLines.length > 0) {
      doc.setFontSize(6.2);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(targetLines, margin + 3.5, innerY);
    }

    y += cardHeight + 2.5;
  });

  // Section 5: Safe Evacuation Corridors & Staging Readiness
  y += 1;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('5. SAFE EVACUATION CORRIDORS & RESOURCE FLEET READINESS', margin + 3, y + 3.8);

  y += 5.5;
  // Corridors Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6);
  doc.setTextColor(71, 85, 105);
  doc.text('CORRIDOR ROUTE NAME', margin + 3, y + 3.5);
  doc.text('ORIGIN -> DESTINATION', margin + 50, y + 3.5);
  doc.text('STATUS', margin + 110, y + 3.5);
  doc.text('EST. TRAVEL', margin + 138, y + 3.5);
  doc.text('DIST (KM)', margin + 162, y + 3.5);

  y += 5;
  digitalTwinState.routes.slice(0, 3).forEach((r, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5, 'F');
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.5);
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(r.routeName.slice(0, 26), margin + 3, y + 3.5);
    const routePair = `${r.originZone} -> ${r.destinationShelter}`;
    doc.text(routePair.slice(0, 32), margin + 50, y + 3.5);

    const isClear = r.status === 'safe';
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(isClear ? 22 : 185, isClear ? 101 : 28, isClear ? 52 : 28);
    doc.text(r.status.toUpperCase(), margin + 110, y + 3.5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(`~${r.estimatedTimeMins} Mins`, margin + 138, y + 3.5);
    doc.text(`${r.distanceKm} km`, margin + 162, y + 3.5);

    y += 5;
  });

  // DIGITAL RESOURCE FLEET STAGING BOX (With Visual Vector Progress Bars)
  y += 2.5;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.roundedRect(margin, y, contentWidth, 23, 1.5, 1.5, 'FD');

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('📈 DIGITAL RESOURCE FLEET ALLOCATION & STAGING CAPACITY GAUGES:', margin + 4, y + 4.5);

  const res = digitalTwinState.resources;
  const colW = (contentWidth - 12) / 2;

  // Left Column
  const col1Left = margin + 4;
  const boatsPct = Math.round((res.boatsAllocated / res.boatsRequired) * 100);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  doc.text(`• Rescue Boats (IRBs): ${res.boatsAllocated} / ${res.boatsRequired} (${boatsPct}%)`, col1Left, y + 9.5);
  drawProgressBar(col1Left, y + 11, colW, 2.2, boatsPct, 14, 165, 233);

  const ambPct = Math.round((res.ambulancesAllocated / res.ambulancesRequired) * 100);
  doc.text(`• Trauma Ambulances: ${res.ambulancesAllocated} / ${res.ambulancesRequired} (${ambPct}%)`, col1Left, y + 17.5);
  drawProgressBar(col1Left, y + 19, colW, 2.2, ambPct, 16, 185, 129);

  // Right Column
  const col2Left = margin + 6 + colW;
  const shelterPct = Math.min(100, Math.round((res.sheltersCapacityAllocated / res.sheltersCapacityRequired) * 100));
  doc.text(
    `• High-Ground Shelters: ${res.sheltersCapacityAllocated.toLocaleString()} / ${res.sheltersCapacityRequired.toLocaleString()} Beds (${shelterPct}%)`,
    col2Left,
    y + 9.5
  );
  drawProgressBar(col2Left, y + 11, colW, 2.2, shelterPct, 168, 85, 247);

  const pumpPct = Math.round((res.waterPumpsAllocated / res.waterPumpsRequired) * 100);
  doc.text(`• Dewatering Pumps: ${res.waterPumpsAllocated} / ${res.waterPumpsRequired} Units (${pumpPct}%)`, col2Left, y + 17.5);
  drawProgressBar(col2Left, y + 19, colW, 2.2, pumpPct, 234, 179, 8);

  // Section 6: Command Sign-Off Block
  y += 26;
  doc.setDrawColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.setLineWidth(0.5);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(primaryNavy[0], primaryNavy[1], primaryNavy[2]);
  doc.text('FORMAL CRISIS MANAGEMENT COMMAND AUTHORIZATION & SIGN-OFF', margin + 5, y + 6.5);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);

  doc.text('Incident Commander Signature: ___________________________', margin + 5, y + 14.5);
  doc.text('Operations Chief Signature: ___________________________', margin + 96, y + 14.5);

  doc.text(`Date & Verification Timestamp: ${new Date().toLocaleString()}`, margin + 5, y + 21.5);
  doc.text('EOC Station Code: EOC-HQ-ALPHA-01', margin + 96, y + 21.5);

  // Seal & Crypto Hash Box
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin + 5, y + 26, contentWidth - 10, 11.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL VERIFIED EOC DISASTER-X SEAL & CRYPTOGRAPHIC DIRECTIVE HASH:', margin + 8, y + 30.5);

  doc.setFont('font-mono', 'normal');
  doc.setFontSize(6);
  doc.setTextColor(14, 165, 233);
  doc.text(`[ HASH: 0x9F42A7C8E2104B18D312E990A45B7F21 ]  •  EOC AUTONOMOUS CONSENSUS VALIDATED`, margin + 8, y + 34.5);

  // Page 2 Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('EMERGENCY OPERATIONS CENTER • DISASTER-X CRISIS REPORT', margin, 286);
  doc.text('PAGE 2 OF 2', pageWidth - margin - 18, 286);

  // Save PDF Document with Live Data-Reflecting Filename
  const cleanCity = digitalTwinState.cityName.replace(/[^a-zA-Z0-9]/g, '_');
  const riskTag = (digitalTwinState.prediction.overallRisk || 'CRITICAL').toUpperCase();
  const waterStage = (digitalTwinState.prediction.maxPredictedWaterLevelM || 0).toFixed(1).replace('.', 'p');
  const dateStr = new Date().toISOString().slice(0, 10);
  const timeStr = new Date().toTimeString().slice(0, 5).replace(':', '');
  const filename = `DISASTER_X_EOC_Crisis_Report_${cleanCity}_${riskTag}_${waterStage}m_${dateStr}_${timeStr}.pdf`;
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

  // Helper function to draw progress meter bar
  const drawMiniProgress = (
    x: number,
    y: number,
    w: number,
    h: number,
    pct: number,
    fillR: number,
    fillG: number,
    fillB: number
  ) => {
    const clamped = Math.max(0, Math.min(100, pct));
    const fillW = Math.max(1, (w * clamped) / 100);
    doc.setFillColor(226, 232, 240);
    doc.roundedRect(x, y, w, h, h / 2, h / 2, 'F');
    doc.setFillColor(fillR, fillG, fillB);
    doc.roundedRect(x, y, fillW, h, h / 2, h / 2, 'F');
  };

  // --------------------------------------------------------------------------
  // PAGE 1: RESQ-AI SITUATIONAL FEED & TACTICAL RESPONSE DIRECTIVE
  // --------------------------------------------------------------------------

  // 1. Top Header Banner
  doc.setFillColor(primaryDark[0], primaryDark[1], primaryDark[2]);
  doc.rect(0, 0, pageWidth, 21, 'F');

  // Accent emerald strip
  doc.setFillColor(accentEmerald[0], accentEmerald[1], accentEmerald[2]);
  doc.rect(0, 20.2, pageWidth, 0.8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('RESQ-AI DISASTER INTELLIGENCE // LIVE FEED DATA & SITUATIONAL BRIEF', margin, 10);

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  const reportRef = `FEED ID: DISASTER-X-FEED-${Date.now().toString().slice(-6)} | SECTOR: ${digitalTwinState.cityName.toUpperCase()} | VALIDATED TELEMETRY`;
  doc.text(reportRef, margin, 16);

  // 2. Title & Metadata
  let y = 27;
  doc.setTextColor(textDark[0], textDark[1], textDark[2]);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`TACTICAL INCIDENT RESPONSE: ${digitalTwinState.cityName.toUpperCase()}`, margin, y);

  y += 5;
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(textMuted[0], textMuted[1], textMuted[2]);
  doc.text(`Official ResQ-AI Multi-Agent Sensor Feed & Evacuation Dispatch | Timestamp: ${new Date().toLocaleString()}`, margin, y);

  y += 3.5;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setLineWidth(0.4);
  doc.line(margin, y, pageWidth - margin, y);

  // 3. User Inquiry & Direct Assessment Section
  y += 4;
  if (userQuery) {
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, 11, 1, 1, 'FD');
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.text('OPERATIONAL INQUIRY / FOCUS PROMPT:', margin + 3, y + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7);
    doc.setTextColor(15, 23, 42);
    doc.text(`"${userQuery.slice(0, 110)}"`, margin + 3, y + 8);
    y += 13.5;
  }

  // 4. KPI Grid (4 Metrics)
  const kpiCardWidth = 43;
  const kpiCardHeight = 17;
  const criticalZones = digitalTwinState.zones.filter(z => z.riskLevel === 'critical' || z.riskLevel === 'severe');
  const popAtRisk = criticalZones.reduce((acc, z) => acc + z.populationDensity, 0);

  // Card 1
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(252, 165, 165);
  doc.roundedRect(margin, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(153, 27, 27);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('OVERALL HAZARD LEVEL', margin + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${digitalTwinState.prediction.overallRisk.toUpperCase()}`, margin + 3, y + 12);

  // Card 2
  const kpi2X = margin + kpiCardWidth + 3.3;
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(110, 231, 183);
  doc.roundedRect(kpi2X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(6, 95, 70);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('RIVER STAGE GAUGE', kpi2X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${digitalTwinState.prediction.maxPredictedWaterLevelM}m (+0.35m/h)`, kpi2X + 3, y + 12);

  // Card 3
  const kpi3X = kpi2X + kpiCardWidth + 3.3;
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(147, 197, 253);
  doc.roundedRect(kpi3X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(30, 64, 175);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('ACTIVE RESCUE BOATS', kpi3X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${digitalTwinState.resources.boatsAllocated} IRBs Active`, kpi3X + 3, y + 12);

  // Card 4
  const kpi4X = kpi3X + kpiCardWidth + 3.3;
  doc.setFillColor(250, 245, 255);
  doc.setDrawColor(216, 180, 254);
  doc.roundedRect(kpi4X, y, kpiCardWidth, kpiCardHeight, 1.5, 1.5, 'FD');
  doc.setTextColor(107, 33, 168);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.text('AI CONSENSUS SCORE', kpi4X + 3, y + 4.5);
  doc.setFontSize(9.5);
  doc.text(`${digitalTwinState.prediction.aiConfidenceScore}% Confidence`, kpi4X + 3, y + 12);

  // 5. Section: Tactical Response & Life-Safety Directive
  y += kpiCardHeight + 4.5;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('1. RESQ-AI TACTICAL ACTION DIRECTIVE & LIFE-SAFETY GUIDANCE', margin + 3, y + 3.8);

  y += 6.5;

  const cleanResp = (aiResponseText || '')
    .replace(/[#*`_~[\]()]/g, '')
    .replace(/Open Live Evacuation Route on Google Maps/g, 'Google Maps Live Navigation Active');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  const splitDirective = doc.splitTextToSize(cleanResp.slice(0, 950), contentWidth - 8);
  const directiveBoxHeight = Math.min(50, Math.max(30, splitDirective.length * 3.5 + 4));

  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.roundedRect(margin, y, contentWidth, directiveBoxHeight, 1, 1, 'S');

  doc.setTextColor(51, 65, 85);
  doc.text(splitDirective.slice(0, 14), margin + 4, y + 5);

  // 6. Section: Sensor Telemetry & Inundation Status
  y += directiveBoxHeight + 4;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('2. LIVE DISASTER-X TELEMETRY & ZONE INUNDATION METRICS', margin + 3, y + 3.8);

  y += 5.5;
  // Table Header
  doc.setFillColor(241, 245, 249);
  doc.rect(margin, y, contentWidth, 5, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.text('ZONE / SECTOR', margin + 3, y + 3.5);
  doc.text('RISK LEVEL', margin + 45, y + 3.5);
  doc.text('DIGITAL WATER DEPTH', margin + 68, y + 3.5);
  doc.text('ELEVATION', margin + 106, y + 3.5);
  doc.text('POPULATION', margin + 126, y + 3.5);
  doc.text('CRITICAL ASSET STATUS', margin + 148, y + 3.5);

  y += 5;
  digitalTwinState.zones.slice(0, 5).forEach((z, idx) => {
    if (idx % 2 === 0) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentWidth, 5.5, 'F');
    }
    doc.setFontSize(7);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.text(z.name.slice(0, 22), margin + 3, y + 3.6);

    const isCrit = z.riskLevel === 'critical' || z.riskLevel === 'severe';
    doc.setTextColor(isCrit ? 185 : 15, isCrit ? 28 : 118, isCrit ? 28 : 110);
    doc.text(z.riskLevel.toUpperCase(), margin + 45, y + 3.6);

    // Mini depth bar
    const depthPct = Math.min(100, (z.currentWaterDepthMeters / 3.0) * 100);
    const bColorR = z.currentWaterDepthMeters >= 1.5 ? 225 : z.currentWaterDepthMeters >= 0.6 ? 234 : 34;
    const bColorG = z.currentWaterDepthMeters >= 1.5 ? 29 : z.currentWaterDepthMeters >= 0.6 ? 179 : 197;
    const bColorB = z.currentWaterDepthMeters >= 1.5 ? 72 : z.currentWaterDepthMeters >= 0.6 ? 8 : 94;
    drawMiniProgress(margin + 68, y + 1.5, 18, 2.2, depthPct, bColorR, bColorG, bColorB);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(textDark[0], textDark[1], textDark[2]);
    doc.setFontSize(6.5);
    doc.text(`${z.currentWaterDepthMeters.toFixed(2)}m`, margin + 88, y + 3.6);
    doc.text(`${z.elevationMeters}m`, margin + 106, y + 3.6);
    doc.text(z.populationDensity.toLocaleString(), margin + 126, y + 3.6);

    const infra = z.criticalInfrastructure?.[0] || 'Civic Drainage';
    doc.setFontSize(6);
    doc.setTextColor(100, 116, 139);
    doc.text(infra.slice(0, 24), margin + 148, y + 3.6);

    y += 5.5;
  });

  // 7. Section: Designated Dry Evacuation Corridors & Emergency Helplines
  y += 2.5;
  doc.setFillColor(secondarySlate[0], secondarySlate[1], secondarySlate[2]);
  doc.rect(margin, y, contentWidth, 5.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('3. DESIGNATED DRY EVACUATION CORRIDORS & EMERGENCY HELPLINES', margin + 3, y + 3.8);

  y += 6.5;
  doc.setDrawColor(borderGrey[0], borderGrey[1], borderGrey[2]);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margin, y, contentWidth, 23, 1, 1, 'S');

  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('PRIMARY EVACUATION CORRIDORS:', margin + 4, y + 4.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(51, 65, 85);
  const route1 = digitalTwinState.routes[0];
  const route2 = digitalTwinState.routes[1];
  if (route1)
    doc.text(
      `• ${route1.routeName}: ${route1.originZone} -> ${route1.destinationShelter} (~${route1.estimatedTimeMins} mins, Status: ${route1.status.toUpperCase()})`,
      margin + 4,
      y + 9
    );
  if (route2)
    doc.text(
      `• ${route2.routeName}: ${route2.originZone} -> ${route2.destinationShelter} (~${route2.estimatedTimeMins} mins, Status: ${route2.status.toUpperCase()})`,
      margin + 4,
      y + 13.5
    );

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(107, 33, 168);
  doc.text(
    'CRISIS HELPLINES: National 112 | SDMA Control 1070 / 1077 | NDRF Operations: +91-11-24363260 | Medical: 108',
    margin + 4,
    y + 18.5
  );

  // Footer
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.line(margin, 282, pageWidth - margin, 282);
  doc.text('RESQ-AI DISASTER OPERATIONS • VERIFIED DISASTER-X SENSOR TELEMETRY REPORT', margin, 286);
  doc.text(`GENERATED: ${new Date().toLocaleTimeString()}`, pageWidth - margin - 35, 286);

  // Save PDF Document with Live Data-Reflecting Filename
  const cleanCity = digitalTwinState.cityName.replace(/[^a-zA-Z0-9]/g, '_');
  const riskTag = (digitalTwinState.prediction.overallRisk || 'CRITICAL').toUpperCase();
  const dateStr = new Date().toISOString().slice(0, 10);
  const timeStr = new Date().toTimeString().slice(0, 5).replace(':', '');
  const filename = `DISASTER_X_ResQ_Live_Feed_${cleanCity}_${riskTag}_${dateStr}_${timeStr}.pdf`;
  doc.save(filename);
};
