import React, { useState } from 'react';
import { CityZone, CollaborativeNote } from '../types';
import { Layers, Flame, Eye, EyeOff, Radio, Sliders, ShieldAlert, Sparkles, MapPin, Droplets, Compass, Filter, Check, X, Target, StickyNote, MessageSquare, Users, Pin, Plus, Trash2, ThumbsUp, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SVGHeatmapOverlayProps {
  zones: CityZone[];
  selectedZone: CityZone | null;
  onSelectZone: (zone: CityZone) => void;
  showVulnerabilityHeatmap?: boolean;
  onToggleVulnerabilityHeatmap?: (active: boolean) => void;
}

export const SVGHeatmapOverlay: React.FC<SVGHeatmapOverlayProps> = ({
  zones,
  selectedZone,
  onSelectZone,
  showVulnerabilityHeatmap = false,
  onToggleVulnerabilityHeatmap
}) => {
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [showContours, setShowContours] = useState<boolean>(true);
  const [showSensors, setShowSensors] = useState<boolean>(true);
  const [showCollabLayer, setShowCollabLayer] = useState<boolean>(true);
  const [blurIntensity, setBlurIntensity] = useState<number>(20);
  const [hoveredZone, setHoveredZone] = useState<CityZone | null>(null);
  const [isVulnerabilityActive, setIsVulnerabilityActive] = useState<boolean>(showVulnerabilityHeatmap);

  React.useEffect(() => {
    setIsVulnerabilityActive(showVulnerabilityHeatmap);
  }, [showVulnerabilityHeatmap]);

  // Collaborative Sticky Notes State
  const [collabNotes, setCollabNotes] = useState<CollaborativeNote[]>([
    {
      id: 'note-1',
      x: 310,
      y: 110,
      zoneId: 'zone-1',
      author: 'NDRF Scout Alpha',
      role: 'Search & Rescue',
      color: 'red',
      category: 'hazard',
      text: 'Riverbank Road: Culvert blocked with debris. Water overflowing 0.6m onto main access road.',
      timestamp: '10m ago',
      likesCount: 6,
      resolved: false
    },
    {
      id: 'note-2',
      x: 580,
      y: 160,
      zoneId: 'zone-2',
      author: 'SkyEye Drone-1',
      role: 'Aerial Recon',
      color: 'yellow',
      category: 'observation',
      text: 'Downtown High School: Citizens gathering on upper floor. Access road partially inundated.',
      timestamp: '22m ago',
      likesCount: 9,
      resolved: false
    },
    {
      id: 'note-3',
      x: 360,
      y: 290,
      zoneId: 'zone-4',
      author: 'Hydrologist Recon',
      role: 'Telemetry Specialist',
      color: 'blue',
      category: 'sensor_reading',
      text: 'Estuary IoT Stage Sensor: Water surge rise velocity +0.8m/hr. Peak inundation expected in 2h.',
      timestamp: '35m ago',
      likesCount: 4,
      resolved: false
    },
    {
      id: 'note-4',
      x: 620,
      y: 330,
      zoneId: 'zone-5',
      author: 'Red Cross Logistics',
      role: 'Medical Staging',
      color: 'green',
      category: 'safe_route',
      text: 'Upland Foothills: Evacuation staging camp active with 250 emergency beds & clean drinking water.',
      timestamp: '1h ago',
      likesCount: 14,
      resolved: false
    }
  ]);

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null);
  const [noteFilterColor, setNoteFilterColor] = useState<'all' | 'red' | 'yellow' | 'blue' | 'green' | 'purple'>('all');

  // New Note Creation Modal State
  const [isAddingNoteModal, setIsAddingNoteModal] = useState<boolean>(false);
  const [pendingCoords, setPendingCoords] = useState<{ x: number; y: number } | null>(null);
  const [newNoteAuthor, setNewNoteAuthor] = useState<string>('NDRF Field Recon');
  const [newNoteRole, setNewNoteRole] = useState<string>('Search & Rescue');
  const [newNoteColor, setNewNoteColor] = useState<'yellow' | 'red' | 'blue' | 'green' | 'purple'>('red');
  const [newNoteCategory, setNewNoteCategory] = useState<'observation' | 'hazard' | 'sensor_reading' | 'safe_route' | 'staging'>('hazard');
  const [newNoteText, setNewNoteText] = useState<string>('');

  // Helper for styling notes
  const getNoteTheme = (color: CollaborativeNote['color']) => {
    switch (color) {
      case 'red':
        return {
          bg: 'bg-red-500/20',
          cardBg: 'bg-red-950/95 border-red-800 text-red-100',
          badge: 'bg-red-500 text-white',
          border: 'border-red-500',
          textColor: 'text-red-400',
          pinColor: '#ef4444',
          stickyBg: 'bg-red-200 text-red-950 border-red-400',
          label: 'HAZARD / DANGER'
        };
      case 'yellow':
        return {
          bg: 'bg-amber-500/20',
          cardBg: 'bg-amber-950/95 border-amber-800 text-amber-100',
          badge: 'bg-amber-400 text-slate-950',
          border: 'border-amber-400',
          textColor: 'text-amber-400',
          pinColor: '#f59e0b',
          stickyBg: 'bg-amber-100 text-amber-950 border-amber-400',
          label: 'OBSERVATION'
        };
      case 'blue':
        return {
          bg: 'bg-cyan-500/20',
          cardBg: 'bg-cyan-950/95 border-cyan-800 text-cyan-100',
          badge: 'bg-cyan-400 text-slate-950',
          border: 'border-cyan-400',
          textColor: 'text-cyan-400',
          pinColor: '#06b6d4',
          stickyBg: 'bg-sky-100 text-sky-950 border-sky-400',
          label: 'STAGE SENSOR'
        };
      case 'green':
        return {
          bg: 'bg-emerald-500/20',
          cardBg: 'bg-emerald-950/95 border-emerald-800 text-emerald-100',
          badge: 'bg-emerald-400 text-slate-950',
          border: 'border-emerald-400',
          textColor: 'text-emerald-400',
          pinColor: '#10b981',
          stickyBg: 'bg-emerald-100 text-emerald-950 border-emerald-400',
          label: 'SAFE ROUTE / STAGING'
        };
      case 'purple':
      default:
        return {
          bg: 'bg-purple-500/20',
          cardBg: 'bg-purple-950/95 border-purple-800 text-purple-100',
          badge: 'bg-purple-400 text-white',
          border: 'border-purple-400',
          textColor: 'text-purple-400',
          pinColor: '#a855f7',
          stickyBg: 'bg-purple-100 text-purple-950 border-purple-400',
          label: 'NDRF / DRONE'
        };
    }
  };

  // Map Click Handler for placing sticky notes
  const handleSvgMapClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (!showCollabLayer) return;
    
    // Prevent trigger when clicking existing elements that stop propagation
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 800);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 500);

    setPendingCoords({ x, y });
    setIsAddingNoteModal(true);
  };

  const handleCreateNote = () => {
    if (!pendingCoords || !newNoteText.trim()) return;

    const newNote: CollaborativeNote = {
      id: `note-${Date.now()}`,
      x: pendingCoords.x,
      y: pendingCoords.y,
      author: newNoteAuthor || 'Field Responder',
      role: newNoteRole || 'Operations',
      color: newNoteColor,
      category: newNoteCategory,
      text: newNoteText.trim(),
      timestamp: 'Just now',
      likesCount: 1,
      resolved: false
    };

    setCollabNotes([newNote, ...collabNotes]);
    setSelectedNoteId(newNote.id);
    setIsAddingNoteModal(false);
    setNewNoteText('');
    setPendingCoords(null);
  };

  const handleLikeNote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCollabNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, likesCount: n.likesCount + 1 } : n))
    );
  };

  const handleToggleResolveNote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCollabNotes((prev) =>
      prev.map((n) => (n.id === id ? { ...n, resolved: !n.resolved } : n))
    );
  };

  const handleDeleteNote = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setCollabNotes((prev) => prev.filter((n) => n.id !== id));
    if (selectedNoteId === id) setSelectedNoteId(null);
  };

  // Filtered notes
  const filteredNotes = collabNotes.filter((note) => {
    if (noteFilterColor === 'all') return true;
    return note.color === noteFilterColor;
  });

  // Interactive Legend Filtering & Isolation State
  const [isolatedZoneId, setIsolatedZoneId] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'all' | 'critical' | 'severe' | 'moderate' | 'low'>('all');

  // SVG coordinates and shapes for city zones
  const zoneGeometries: Record<
    string,
    {
      path: string;
      centerX: number;
      centerY: number;
      heatRadius: number;
    }
  > = {
    'zone-1': {
      // Chooralmala Riverbank & Primary Basin Sector
      path: 'M 180 80 L 420 70 L 450 190 L 220 200 Z',
      centerX: 310,
      centerY: 135,
      heatRadius: 110
    },
    'zone-2': {
      // Meppadi Town & Emergency Triage Hub
      path: 'M 420 70 L 680 90 L 720 230 L 450 190 Z',
      centerX: 560,
      centerY: 145,
      heatRadius: 130
    },
    'zone-3': {
      // Vellarimala Relief Base & Staging Camp
      path: 'M 80 180 L 220 200 L 250 340 L 90 320 Z',
      centerX: 160,
      centerY: 260,
      heatRadius: 100
    },
    'zone-4': {
      // Mundakkai Lowland Basin & Substation
      path: 'M 220 200 L 450 190 L 480 370 L 250 340 Z',
      centerX: 350,
      centerY: 275,
      heatRadius: 140
    },
    'zone-5': {
      // Punchirimattom Foothills & High Ridge
      path: 'M 450 190 L 720 230 L 760 410 L 480 370 Z',
      centerX: 600,
      centerY: 300,
      heatRadius: 120
    },
    'zone-6': {
      // Highway Transit Link & Secondary Corridor
      path: 'M 90 320 L 250 340 L 270 460 L 100 450 Z',
      centerX: 180,
      centerY: 390,
      heatRadius: 95
    }
  };

  // Severity Helper
  const getZoneSeverityCategory = (depth: number): 'critical' | 'severe' | 'moderate' | 'low' => {
    if (depth >= 2.0) return 'critical';
    if (depth >= 1.0) return 'severe';
    if (depth >= 0.3) return 'moderate';
    return 'low';
  };

  // Helper to resolve water depth severity color & stop colors for radial gradient
  const getSeverityColors = (depth: number) => {
    const category = getZoneSeverityCategory(depth);
    if (category === 'critical') {
      return {
        fill: '#ef4444', // Red 500
        stroke: '#dc2626',
        glow: 'rgba(239, 68, 68, 0.85)',
        stopCenter: '#ff0044',
        stopMid: '#ef4444',
        stopOuter: 'rgba(220, 38, 38, 0)',
        label: 'CRITICAL INUNDATION'
      };
    } else if (category === 'severe') {
      return {
        fill: '#f97316', // Orange 500
        stroke: '#ea580c',
        glow: 'rgba(249, 115, 22, 0.75)',
        stopCenter: '#ff6600',
        stopMid: '#f97316',
        stopOuter: 'rgba(234, 88, 12, 0)',
        label: 'SEVERE SURGE'
      };
    } else if (category === 'moderate') {
      return {
        fill: '#eab308', // Yellow 500
        stroke: '#ca8a04',
        glow: 'rgba(234, 179, 8, 0.65)',
        stopCenter: '#ffcc00',
        stopMid: '#eab308',
        stopOuter: 'rgba(202, 138, 4, 0)',
        label: 'MODERATE RISK'
      };
    } else {
      return {
        fill: '#06b6d4', // Cyan 500
        stroke: '#0891b2',
        glow: 'rgba(6, 182, 212, 0.45)',
        stopCenter: '#00f0ff',
        stopMid: '#06b6d4',
        stopOuter: 'rgba(8, 145, 178, 0)',
        label: 'SAFE BASELINE'
      };
    }
  };

  // Helper to check if a zone matches the active isolation or severity filter
  const isZoneFocused = (zone: CityZone): boolean => {
    const matchesZone = isolatedZoneId === null || zone.id === isolatedZoneId;
    const matchesSeverity =
      severityFilter === 'all' || getZoneSeverityCategory(zone.currentWaterDepthMeters) === severityFilter;
    return matchesZone && matchesSeverity;
  };

  const isFilteringActive = isolatedZoneId !== null || severityFilter !== 'all';

  // Count zones per severity tier
  const severityCounts = {
    critical: zones.filter((z) => getZoneSeverityCategory(z.currentWaterDepthMeters) === 'critical').length,
    severe: zones.filter((z) => getZoneSeverityCategory(z.currentWaterDepthMeters) === 'severe').length,
    moderate: zones.filter((z) => getZoneSeverityCategory(z.currentWaterDepthMeters) === 'moderate').length,
    low: zones.filter((z) => getZoneSeverityCategory(z.currentWaterDepthMeters) === 'low').length
  };

  const handleResetFilters = () => {
    setIsolatedZoneId(null);
    setSeverityFilter('all');
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono relative overflow-hidden">
      
      {/* Top Controls Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-red-950 text-red-400 border border-red-800 rounded-xl">
            <Flame className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center space-x-2">
              <span>Dynamic GIS Flood Severity Heatmap Overlay</span>
            </h3>
            <p className="text-[11px] text-slate-400 font-sans">
              Dynamic SVG gradient thermal blur rendering water depth gradients across city sector bounds.
            </p>
          </div>
        </div>

        {/* Toggle Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {isFilteringActive && (
            <button
              onClick={handleResetFilters}
              className="bg-amber-950 hover:bg-amber-900 text-amber-300 border border-amber-800 px-2.5 py-1.5 rounded-lg font-bold flex items-center space-x-1 transition cursor-pointer"
              title="Clear zone isolation and show all sectors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear Filter</span>
            </button>
          )}

          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              showHeatmap
                ? 'bg-red-950 text-red-300 border-red-700'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {showHeatmap ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>Heatmap</span>
          </button>

          <button
            onClick={() => setShowContours(!showContours)}
            className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              showContours
                ? 'bg-cyan-950 text-cyan-300 border-cyan-800'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Elevation Grid</span>
          </button>

          <button
            onClick={() => setShowSensors(!showSensors)}
            className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              showSensors
                ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>IoT Sensors</span>
          </button>

          {/* Collaborative Layer Toggle */}
          <button
            onClick={() => setShowCollabLayer(!showCollabLayer)}
            className={`px-2.5 py-1.5 rounded-lg border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              showCollabLayer
                ? 'bg-purple-950 text-purple-300 border-purple-700 ring-1 ring-purple-500/40 shadow-lg shadow-purple-950/50'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
            title="Toggle interactive sticky note field observations layer"
          >
            <Users className="w-3.5 h-3.5 text-purple-400" />
            <span>Collaborative Layer</span>
            <span className="text-[10px] bg-purple-900/80 text-purple-200 px-1.5 py-0.2 rounded-full ml-1 font-mono">
              {collabNotes.length}
            </span>
          </button>
        </div>
      </div>

      {/* Mode Indicator Banner when Collaborative Layer is Enabled */}
      {showCollabLayer && (
        <div className="bg-purple-950/60 border border-purple-800/80 px-3.5 py-2 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2 shadow-md">
          <div className="flex items-center space-x-2 text-purple-200 font-sans">
            <StickyNote className="w-4 h-4 text-purple-400 shrink-0 animate-bounce" />
            <span>
              <strong className="font-mono text-purple-300">📌 COLLABORATIVE MODE ACTIVE:</strong> Click anywhere on the map grid to drop a color-coded sticky note observation for team members.
            </span>
          </div>

          <div className="flex items-center space-x-1.5 font-mono text-[11px]">
            <span className="text-slate-400">Filter Notes:</span>
            {(['all', 'red', 'yellow', 'blue', 'green', 'purple'] as const).map((clr) => (
              <button
                key={clr}
                onClick={() => setNoteFilterColor(clr)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition cursor-pointer border ${
                  noteFilterColor === clr
                    ? 'bg-purple-900 text-white border-purple-400 font-black'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {clr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* SVG Canvas Map Wrapper */}
      <div className="relative w-full aspect-[16/9] bg-slate-950 rounded-xl border border-slate-800 overflow-hidden shadow-inner">
        <svg
          viewBox="0 0 800 500"
          className={`w-full h-full select-none ${showCollabLayer ? 'cursor-crosshair' : ''}`}
          style={{ background: '#030712' }}
          onClick={handleSvgMapClick}
        >

          <defs>
            {/* SVG Gaussian Blur Filter for Heatmap Thermal Effect */}
            <filter id="heatmapGaussianFilter" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation={blurIntensity} result="blur" />
            </filter>

            {/* Glowing Node Filter */}
            <filter id="glowFilter" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Dynamic Radial Gradients for each zone based on severity */}
            {zones.map((zone) => {
              const geom = zoneGeometries[zone.id] || { centerX: 400, centerY: 250, heatRadius: 100 };
              const colors = getSeverityColors(zone.currentWaterDepthMeters);

              return (
                <radialGradient
                  key={`grad-${zone.id}`}
                  id={`radial-heat-${zone.id}`}
                  cx="50%"
                  cy="50%"
                  r="50%"
                >
                  <stop offset="0%" stopColor={colors.stopCenter} stopOpacity="0.9" />
                  <stop offset="40%" stopColor={colors.stopMid} stopOpacity="0.6" />
                  <stop offset="85%" stopColor={colors.stopMid} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={colors.stopOuter} stopOpacity="0" />
                </radialGradient>
              );
            })}

            {/* Grid Pattern Background */}
            <pattern id="gisGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.4" />
            </pattern>
          </defs>

          {/* 1. GIS Grid Mesh */}
          <rect width="800" height="500" fill="url(#gisGrid)" />

          {/* 2. Elevation Contours & Topo Lines */}
          {showContours && (
            <g opacity="0.3">
              <path d="M 50 100 C 200 80, 400 120, 750 90" fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M 50 200 C 250 180, 500 220, 750 180" fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M 50 320 C 300 300, 550 350, 750 310" fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" />
              <path d="M 50 420 C 350 400, 600 440, 750 400" fill="none" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="4 4" />
            </g>
          )}

          {/* 3. Main River Path Channel */}
          <path
            d="M 20 60 Q 250 120 380 200 T 780 340"
            fill="none"
            stroke="#0284c7"
            strokeWidth="32"
            opacity="0.3"
          />
          <path
            d="M 20 60 Q 250 120 380 200 T 780 340"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="12"
            opacity="0.8"
          />

          {/* 4. Base Zone Polygons */}
          {zones.map((zone) => {
            const geom = zoneGeometries[zone.id];
            if (!geom) return null;

            const isSelected = selectedZone?.id === zone.id;
            const isHovered = hoveredZone?.id === zone.id;
            const focused = isZoneFocused(zone);
            const colors = getSeverityColors(zone.currentWaterDepthMeters);

            return (
              <g key={`poly-${zone.id}`}>
                <path
                  d={geom.path}
                  fill={colors.fill}
                  fillOpacity={
                    !focused
                      ? 0.04
                      : isSelected
                      ? 0.45
                      : isHovered
                      ? 0.35
                      : 0.2
                  }
                  stroke={colors.stroke}
                  strokeWidth={
                    !focused ? 0.5 : isSelected ? 3.5 : isHovered ? 2.5 : 1.5
                  }
                  strokeDasharray={!focused ? '2 2' : 'none'}
                  className="transition-all duration-300 cursor-pointer"
                  onClick={() => {
                    onSelectZone(zone);
                    setIsolatedZoneId(isolatedZoneId === zone.id ? null : zone.id);
                  }}
                  onMouseEnter={() => setHoveredZone(zone)}
                  onMouseLeave={() => setHoveredZone(null)}
                />
              </g>
            );
          })}

          {/* 5. SVG Heatmap Blur Overlay Layer (Dynamic Thermal Severity) */}
          {showHeatmap && (
            <g filter="url(#heatmapGaussianFilter)" style={{ mixBlendMode: 'screen' }}>
              {zones.map((zone) => {
                const geom = zoneGeometries[zone.id];
                if (!geom) return null;

                const focused = isZoneFocused(zone);
                if (!focused) return null;

                // Scale heat circle radius dynamically with water depth
                const depthFactor = Math.max(0.2, zone.currentWaterDepthMeters / 2.5);
                const currentRadius = geom.heatRadius * depthFactor;

                return (
                  <circle
                    key={`heat-circle-${zone.id}`}
                    cx={geom.centerX}
                    cy={geom.centerY}
                    r={currentRadius}
                    fill={`url(#radial-heat-${zone.id})`}
                  />
                );
              })}
            </g>
          )}

          {/* 6. Zone Labels & Water Depth Markers */}
          {zones.map((zone) => {
            const geom = zoneGeometries[zone.id];
            if (!geom) return null;

            const isSelected = selectedZone?.id === zone.id;
            const focused = isZoneFocused(zone);
            const colors = getSeverityColors(zone.currentWaterDepthMeters);

            return (
              <g
                key={`label-${zone.id}`}
                transform={`translate(${geom.centerX}, ${geom.centerY})`}
                opacity={focused ? 1 : 0.25}
                className="cursor-pointer select-none transition-all duration-300"
                onClick={() => {
                  onSelectZone(zone);
                  setIsolatedZoneId(isolatedZoneId === zone.id ? null : zone.id);
                }}
                onMouseEnter={() => setHoveredZone(zone)}
                onMouseLeave={() => setHoveredZone(null)}
              >
                {/* Center Node Pin */}
                <circle
                  r={isSelected ? 10 : 7}
                  fill={colors.fill}
                  stroke="#0f172a"
                  strokeWidth="2"
                  filter="url(#glowFilter)"
                />

                {/* Sensor Pulse Ring */}
                {showSensors && focused && zone.currentWaterDepthMeters > 0.8 && (
                  <circle
                    r="16"
                    fill="none"
                    stroke={colors.fill}
                    strokeWidth="1.5"
                    opacity="0.8"
                    className="animate-ping"
                  />
                )}

                {/* Badge Container Box */}
                <rect
                  x="-75"
                  y="-34"
                  width="150"
                  height="24"
                  rx="6"
                  fill="#030712"
                  fillOpacity="0.85"
                  stroke={isSelected ? '#38bdf8' : colors.stroke}
                  strokeWidth={isSelected ? 2 : 1}
                />

                {/* Zone Name */}
                <text
                  x="0"
                  y="-22"
                  textAnchor="middle"
                  fill="#f8fafc"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {zone.name.split(' ')[0]} {zone.name.split(' ')[1] || ''}
                </text>

                {/* Water Depth Callout Pill */}
                <rect
                  x="-35"
                  y="12"
                  width="70"
                  height="16"
                  rx="4"
                  fill={colors.fill}
                  fillOpacity="0.9"
                />
                <text
                  x="0"
                  y="23"
                  textAnchor="middle"
                  fill="#030712"
                  fontSize="9"
                  fontWeight="900"
                  fontFamily="monospace"
                >
                  {zone.currentWaterDepthMeters.toFixed(2)}m
                </text>
              </g>
            );
          })}

          {/* 7. Collaborative Sticky Notes Layer Pins */}
          {showCollabLayer &&
            filteredNotes.map((note) => {
              const theme = getNoteTheme(note.color);
              const isSelected = selectedNoteId === note.id;

              return (
                <g
                  key={`collab-pin-${note.id}`}
                  transform={`translate(${note.x}, ${note.y})`}
                  className="cursor-pointer select-none"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNoteId(isSelected ? null : note.id);
                  }}
                >
                  {/* Glowing Radar Halo Ring */}
                  <circle
                    r={isSelected ? '18' : '12'}
                    fill={theme.pinColor}
                    fillOpacity="0.25"
                    stroke={theme.pinColor}
                    strokeWidth="1.5"
                    className="animate-ping"
                  />

                  {/* Pin Base Circle */}
                  <circle
                    r={isSelected ? '12' : '9'}
                    fill={theme.pinColor}
                    stroke="#020617"
                    strokeWidth="2"
                    filter="url(#glowFilter)"
                  />

                  {/* Pin Icon Mark */}
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    fill="#020617"
                    fontSize="9"
                    fontWeight="900"
                    fontFamily="sans-serif"
                  >
                    📌
                  </text>

                  {/* Note Author Callout Tag */}
                  <rect
                    x="-45"
                    y="-26"
                    width="90"
                    height="16"
                    rx="4"
                    fill="#020617"
                    fillOpacity="0.9"
                    stroke={theme.pinColor}
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="-15"
                    textAnchor="middle"
                    fill="#f8fafc"
                    fontSize="8"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {note.author.split(' ')[0]} {note.author.split(' ')[1] || ''}
                  </text>
                </g>
              );
            })}
        </svg>

        {/* Selected Sticky Note Popover Card directly over Map */}
        {selectedNoteId && (() => {
          const selNote = collabNotes.find((n) => n.id === selectedNoteId);
          if (!selNote) return null;
          const theme = getNoteTheme(selNote.color);

          // Convert SVG X/Y to rough percentage position
          const leftPct = Math.min(82, Math.max(10, (selNote.x / 800) * 100));
          const topPct = Math.min(75, Math.max(10, (selNote.y / 500) * 100));

          return (
            <div
              className={`absolute z-30 w-72 p-3.5 rounded-2xl shadow-2xl border backdrop-blur-md transition-all font-mono text-xs ${theme.cardBg}`}
              style={{ left: `${leftPct}%`, top: `${topPct}%`, transform: 'translate(-50%, -105%)' }}
            >
              {/* Tape visual accent at top center */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-3.5 bg-amber-200/40 border border-amber-300/60 rounded-sm transform -rotate-1 shadow-sm"></div>

              <div className="flex items-start justify-between border-b border-white/20 pb-2 mb-2">
                <div className="flex items-center space-x-1.5">
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${theme.badge}`}>
                    {theme.label}
                  </span>
                </div>
                <button
                  onClick={() => setSelectedNoteId(null)}
                  className="text-white/70 hover:text-white p-0.5 rounded cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs font-sans font-medium text-white mb-3 leading-relaxed bg-black/30 p-2.5 rounded-xl border border-white/10">
                "{selNote.text}"
              </p>

              <div className="flex items-center justify-between text-[10px] text-white/80 border-t border-white/10 pt-2">
                <div>
                  <span className="font-bold text-white block">{selNote.author}</span>
                  <span className="opacity-75">{selNote.role} • {selNote.timestamp}</span>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    onClick={(e) => handleLikeNote(selNote.id, e)}
                    className="flex items-center space-x-1 bg-white/15 hover:bg-white/25 px-2 py-1 rounded cursor-pointer transition font-bold"
                    title="AcknowledgeObservation"
                  >
                    <ThumbsUp className="w-3 h-3 text-white" />
                    <span>{selNote.likesCount}</span>
                  </button>

                  <button
                    onClick={(e) => handleDeleteNote(selNote.id, e)}
                    className="p-1 bg-red-950/80 hover:bg-red-900 border border-red-700/80 text-red-300 rounded cursor-pointer transition"
                    title="Delete Note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Hover / Inspector Floating Tooltip */}

        {hoveredZone && (
          <div className="absolute top-3 right-3 bg-slate-900/95 border border-slate-700 p-3 rounded-xl shadow-2xl text-xs space-y-1 font-mono pointer-events-none backdrop-blur-md">
            <div className="text-cyan-400 font-extrabold flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{hoveredZone.name}</span>
            </div>
            <div className="text-slate-300">
              Depth: <strong className="text-amber-400">{hoveredZone.currentWaterDepthMeters}m</strong> | Elev: <strong>{hoveredZone.elevationMeters}m</strong>
            </div>
            <div className="text-[10px] text-slate-400">
              Severity: <span className="uppercase text-red-400 font-bold">{hoveredZone.riskLevel}</span>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Legend & Zone Isolation Bar */}
      <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
        {/* Tier Severity Filter Buttons */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
          <div className="flex items-center space-x-2 text-slate-400 text-[11px] font-bold">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <span>INTERACTIVE SEVERITY LEGEND:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {/* Show All */}
            <button
              onClick={() => setSeverityFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer border ${
                severityFilter === 'all'
                  ? 'bg-slate-800 text-white border-slate-600'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              All Zones ({zones.length})
            </button>

            {/* Low Baseline */}
            <button
              onClick={() => setSeverityFilter(severityFilter === 'low' ? 'all' : 'low')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer border flex items-center space-x-1.5 ${
                severityFilter === 'low'
                  ? 'bg-cyan-950 text-cyan-300 border-cyan-500 shadow-md ring-1 ring-cyan-500/40'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-cyan-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-500"></span>
              <span>&lt;0.3m Low ({severityCounts.low})</span>
            </button>

            {/* Moderate Risk */}
            <button
              onClick={() => setSeverityFilter(severityFilter === 'moderate' ? 'all' : 'moderate')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer border flex items-center space-x-1.5 ${
                severityFilter === 'moderate'
                  ? 'bg-amber-950 text-amber-300 border-amber-500 shadow-md ring-1 ring-amber-500/40'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-amber-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>0.3-1.0m Mod ({severityCounts.moderate})</span>
            </button>

            {/* Severe Surge */}
            <button
              onClick={() => setSeverityFilter(severityFilter === 'severe' ? 'all' : 'severe')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer border flex items-center space-x-1.5 ${
                severityFilter === 'severe'
                  ? 'bg-orange-950 text-orange-300 border-orange-500 shadow-md ring-1 ring-orange-500/40'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-orange-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span>1.0-2.0m Severe ({severityCounts.severe})</span>
            </button>

            {/* Critical Inundation */}
            <button
              onClick={() => setSeverityFilter(severityFilter === 'critical' ? 'all' : 'critical')}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer border flex items-center space-x-1.5 ${
                severityFilter === 'critical'
                  ? 'bg-red-950 text-red-300 border-red-500 shadow-md ring-1 ring-red-500/40'
                  : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-red-800'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
              <span>&gt;2.0m Critical ({severityCounts.critical})</span>
            </button>
          </div>
        </div>

        {/* Individual Zone Isolation Quick Pills */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-bold shrink-0">
            <Target className="w-3.5 h-3.5 text-amber-400" />
            <span>ISOLATE SECTOR:</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full">
            {zones.map((zone) => {
              const isIsolated = isolatedZoneId === zone.id;
              const category = getZoneSeverityCategory(zone.currentWaterDepthMeters);
              const colors = getSeverityColors(zone.currentWaterDepthMeters);

              return (
                <button
                  key={zone.id}
                  onClick={() => {
                    onSelectZone(zone);
                    setIsolatedZoneId(isIsolated ? null : zone.id);
                  }}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer border flex items-center space-x-1 ${
                    isIsolated
                      ? 'bg-slate-950 text-cyan-300 border-cyan-400 ring-2 ring-cyan-500/40'
                      : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: colors.fill }}
                  ></span>
                  <span className="truncate max-w-[100px]">{zone.name.split(' ')[0]}</span>
                  <span className="text-[9px] text-slate-400">({zone.currentWaterDepthMeters.toFixed(1)}m)</span>
                </button>
              );
            })}

            {isolatedZoneId && (
              <button
                onClick={() => setIsolatedZoneId(null)}
                className="text-[10px] text-amber-400 hover:underline font-bold px-1.5 py-0.5 cursor-pointer ml-auto"
              >
                Clear Isolation ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Collaborative Field Observations Board Drawer */}
      {showCollabLayer && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3 font-mono text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4 text-purple-400" />
              <span className="font-extrabold text-white text-sm">Real-Time Team Field Observations</span>
              <span className="text-[10px] bg-purple-950 text-purple-300 border border-purple-800 px-2 py-0.5 rounded-full font-bold">
                {filteredNotes.length} Active Notes
              </span>
            </div>

            <button
              onClick={() => {
                setPendingCoords({ x: 400, y: 250 });
                setIsAddingNoteModal(true);
              }}
              className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-lg flex items-center space-x-1.5 cursor-pointer text-xs self-start sm:self-auto transition shadow"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Map Observation</span>
            </button>
          </div>

          {/* Notes Grid */}
          {filteredNotes.length === 0 ? (
            <div className="text-center py-6 text-slate-500 italic">
              No collaborative field notes matching filter. Click anywhere on the map to drop a new note!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {filteredNotes.map((note) => {
                const theme = getNoteTheme(note.color);
                const isSelected = selectedNoteId === note.id;

                return (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNoteId(isSelected ? null : note.id)}
                    className={`p-3 rounded-xl border transition cursor-pointer space-y-2 relative ${
                      isSelected
                        ? 'bg-purple-950/60 border-purple-500 ring-2 ring-purple-500/50'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${theme.badge}`}>
                        {theme.label}
                      </span>
                      <span className="text-[10px] text-slate-400">{note.timestamp}</span>
                    </div>

                    <p className="text-xs font-sans text-slate-200 line-clamp-3 italic">
                      "{note.text}"
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                      <span className="font-bold text-slate-300 truncate max-w-[120px]">{note.author}</span>

                      <div className="flex items-center space-x-1.5">
                        <button
                          onClick={(e) => handleLikeNote(note.id, e)}
                          className="flex items-center space-x-1 text-slate-400 hover:text-white bg-slate-900 px-1.5 py-0.5 rounded border border-slate-800"
                        >
                          <ThumbsUp className="w-3 h-3 text-cyan-400" />
                          <span>{note.likesCount}</span>
                        </button>

                        <button
                          onClick={(e) => handleDeleteNote(note.id, e)}
                          className="text-slate-500 hover:text-red-400 p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Create Sticky Note Modal */}
      {isAddingNoteModal && pendingCoords && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <StickyNote className="w-4 h-4 text-purple-400" />
                <span className="font-extrabold text-white text-sm">Drop Collaborative Sticky Note</span>
              </div>
              <button
                onClick={() => {
                  setIsAddingNoteModal(false);
                  setPendingCoords(null);
                }}
                className="text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 flex justify-between">
              <span>Map Coordinates:</span>
              <span className="text-cyan-400 font-bold">X: {pendingCoords.x}, Y: {pendingCoords.y}</span>
            </div>

            {/* Note Color Picker */}
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 block">Sticky Note Color & Category:</label>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { id: 'red', label: 'Hazard', bg: 'bg-red-500' },
                  { id: 'yellow', label: 'Obs.', bg: 'bg-amber-400' },
                  { id: 'blue', label: 'Sensor', bg: 'bg-cyan-400' },
                  { id: 'green', label: 'Safe Route', bg: 'bg-emerald-400' },
                  { id: 'purple', label: 'NDRF', bg: 'bg-purple-500' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setNewNoteColor(item.id as any)}
                    className={`p-2 rounded-xl text-[10px] font-bold border transition cursor-pointer flex flex-col items-center justify-center space-y-1 ${
                      newNoteColor === item.id
                        ? 'bg-slate-800 border-white text-white ring-2 ring-purple-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${item.bg}`}></span>
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Author & Role Inputs */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Author Name / Unit:</label>
                <input
                  type="text"
                  value={newNoteAuthor}
                  onChange={(e) => setNewNoteAuthor(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs"
                  placeholder="e.g. NDRF Scout"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Role / Unit Tag:</label>
                <input
                  type="text"
                  value={newNoteRole}
                  onChange={(e) => setNewNoteRole(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-white text-xs"
                  placeholder="e.g. Search & Rescue"
                />
              </div>
            </div>

            {/* Observation Text Input */}
            <div>
              <label className="text-[10px] text-slate-400 block mb-1">Field Observation Details:</label>
              <textarea
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Describe road blockage, stranded citizens, water stage observation, or staging setup..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white text-xs font-sans focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Quick Template Prompts */}
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 block">Quick Observations:</span>
              <div className="flex flex-wrap gap-1">
                {[
                  'Road submerged (>0.5m)',
                  'Citizens stranded on roof',
                  'Debris culvert blockage',
                  'Water stage rising fast',
                  'Evacuation staging ready'
                ].map((tmpl) => (
                  <button
                    key={tmpl}
                    onClick={() => setNewNoteText((prev) => (prev ? `${prev} • ${tmpl}` : tmpl))}
                    className="text-[9px] bg-slate-950 hover:bg-slate-800 text-purple-300 border border-purple-900/60 px-2 py-0.5 rounded cursor-pointer transition"
                  >
                    + {tmpl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => {
                  setIsAddingNoteModal(false);
                  setPendingCoords(null);
                }}
                className="px-3.5 py-1.5 rounded-lg border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNote}
                disabled={!newNoteText.trim()}
                className="px-4 py-1.5 rounded-lg font-bold bg-purple-600 hover:bg-purple-500 text-white cursor-pointer transition disabled:opacity-50 flex items-center space-x-1.5"
              >
                <Pin className="w-3.5 h-3.5" />
                <span>Post Sticky Note</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};


