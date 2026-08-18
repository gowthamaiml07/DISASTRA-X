import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Bell,
  Search,
  Filter,
  Clock,
  ShieldAlert,
  MapPin,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  Info,
  Radio,
  Building2,
  Waves,
  CloudLightning,
  RefreshCw
} from 'lucide-react';

export interface WeatherAlertItem {
  id: string;
  timestamp: string; // ISO or formatted date
  relativeTime: string;
  severity: 'critical' | 'severe' | 'warning' | 'advisory';
  type: 'Flash Flood' | 'Torrential Downpour' | 'Landslide Risk' | 'Reservoir Spillway Release' | 'Wind Gale' | 'Urban Waterlogging';
  title: string;
  location: string;
  description: string;
  issuingAgency: string;
  affectedZones: string[];
  metrics: {
    rainfallMmHr?: number;
    waterLevelMeter?: number;
    windSpeedKmh?: number;
  };
  recommendedAction: string;
  status: 'active' | 'resolved' | 'monitoring';
}

const HISTORICAL_WEATHER_ALERTS: WeatherAlertItem[] = [
  {
    id: 'WX-ALT-2026-089',
    timestamp: '2026-08-06T05:30:00-07:00',
    relativeTime: '26 mins ago',
    severity: 'critical',
    type: 'Flash Flood',
    title: 'RED ALERT: Sudden Hydrograph Surge along Kabini River Catchment',
    location: 'Chooralmala Sector 4 & Meppadi Valley',
    description: 'Doppler Radar & IoT level sensors recorded a rapid +1.85m surge in 45 minutes due to cloudburst activity upstream. Water level surpassed critical 3.2m safety mark.',
    issuingAgency: 'CWC & State Disaster Management Authority',
    affectedZones: ['Zone A - Downtown Basin', 'Zone E - Riverside Ward'],
    metrics: { rainfallMmHr: 48.2, waterLevelMeter: 3.42, windSpeedKmh: 42.0 },
    recommendedAction: 'Immediate Tier-1 evacuation of low-lying riverside residential clusters. Deploy automated flood gates.',
    status: 'active'
  },
  {
    id: 'WX-ALT-2026-088',
    timestamp: '2026-08-06T04:15:00-07:00',
    relativeTime: '1 hr 41 mins ago',
    severity: 'severe',
    type: 'Landslide Risk',
    title: 'ORANGE WARNING: High Soil Saturation & Mudslide Threshold Exceeded',
    location: 'Vellarimala Hill Slope & Puthumala Ridge',
    description: 'Cumulative 24h precipitation reached 210mm. Geotechnical pore-water pressure sensors indicate acute slope instability along steep terrain.',
    issuingAgency: 'Geological Survey of India & IMD',
    affectedZones: ['Zone B - North Hillside', 'Zone C - West Catchment'],
    metrics: { rainfallMmHr: 34.5, waterLevelMeter: 1.85, windSpeedKmh: 35.0 },
    recommendedAction: 'Restrict vehicular traffic on NH-766 hill bypass. Position NDRF landslide heavy rescue units at Base Camp Alpha.',
    status: 'active'
  },
  {
    id: 'WX-ALT-2026-087',
    timestamp: '2026-08-06T02:00:00-07:00',
    relativeTime: '3 hrs 56 mins ago',
    severity: 'critical',
    type: 'Reservoir Spillway Release',
    title: 'EMERGENCY ADVISORY: Banasurasagar Dam Gate Openings Increased',
    location: 'Banasurasagar Reservoir Discharge Channel',
    description: 'Reservoir storage reached 94.2% total capacity. Controlled emergency discharge increased from 150 cumecs to 450 cumecs into the Tributary Network.',
    issuingAgency: 'State Hydroelectric Board & Irrigation Division',
    affectedZones: ['Zone D - Industrial Park', 'Zone A - Downtown Basin'],
    metrics: { rainfallMmHr: 22.0, waterLevelMeter: 2.95, windSpeedKmh: 28.0 },
    recommendedAction: 'Sound public warning sirens downstream along 12km river channel. Clear agricultural floodplains.',
    status: 'monitoring'
  },
  {
    id: 'WX-ALT-2026-086',
    timestamp: '2026-08-05T22:30:00-07:00',
    relativeTime: '7 hrs 26 mins ago',
    severity: 'warning',
    type: 'Torrential Downpour',
    title: 'YELLOW WARNING: Sustained Heavy Rainfall Band Traversing Coastal Belt',
    location: 'Wayanad District & Surrounding Plateaus',
    description: 'Satellite infrared imagery confirms monsoon low-pressure cell causing continuous heavy downpours exceeding 25mm/hr.',
    issuingAgency: 'India Meteorological Department (IMD)',
    affectedZones: ['Zone C - West Catchment', 'Zone F - South Suburbs'],
    metrics: { rainfallMmHr: 28.4, waterLevelMeter: 1.40, windSpeedKmh: 48.0 },
    recommendedAction: 'Inspect storm drain sluices for debris blockage. Keep mobile pumping units on 15-minute alert standby.',
    status: 'monitoring'
  },
  {
    id: 'WX-ALT-2026-085',
    timestamp: '2026-08-05T18:00:00-07:00',
    relativeTime: '11 hrs 56 mins ago',
    severity: 'severe',
    type: 'Urban Waterlogging',
    title: 'URBAN INUNDATION ALERT: Stormwater Drainage Capacity Saturating',
    location: 'Central Market & Main Transit Terminal',
    description: 'Urban run-off coefficient reached 0.88. Water accumulation of 40cm reported across low-elevation underpasses.',
    issuingAgency: 'Municipal Corporation Emergency Control Room',
    affectedZones: ['Zone A - Downtown Basin'],
    metrics: { rainfallMmHr: 31.0, waterLevelMeter: 0.95, windSpeedKmh: 20.0 },
    recommendedAction: 'Divert public transit buses away from Central Underpass. Activate sub-surface automated bilge pumps.',
    status: 'resolved'
  },
  {
    id: 'WX-ALT-2026-084',
    timestamp: '2026-08-05T12:00:00-07:00',
    relativeTime: '17 hrs 56 mins ago',
    severity: 'advisory',
    type: 'Wind Gale',
    title: 'METEOROLOGICAL ADVISORY: High Wind Squalls & Power Grid Risk',
    location: 'High-Altitude Ridge Sectors',
    description: 'Gust speeds recorded up to 62 km/h. Risk of fallen trees on overhead 33kV high-tension transmission lines.',
    issuingAgency: 'Regional Weather Forecast Centre',
    affectedZones: ['Zone B - North Hillside', 'Zone D - Industrial Park'],
    metrics: { rainfallMmHr: 12.0, waterLevelMeter: 0.50, windSpeedKmh: 62.0 },
    recommendedAction: 'Trim overhanging tree branches near sub-stations. Alert power utility quick response teams.',
    status: 'resolved'
  }
];

export const WeatherAlertLog: React.FC = () => {
  const [alerts, setAlerts] = useState<WeatherAlertItem[]>(HISTORICAL_WEATHER_ALERTS);
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [expandedAlertId, setExpandedAlertId] = useState<string | null>(HISTORICAL_WEATHER_ALERTS[0].id);

  // Filtered alerts
  const filteredAlerts = useMemo(() => {
    return alerts.filter(alert => {
      const matchesSearch =
        alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.issuingAgency.toLowerCase().includes(searchTerm.toLowerCase()) ||
        alert.affectedZones.some(z => z.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
      const matchesType = typeFilter === 'all' || alert.type === typeFilter;

      return matchesSearch && matchesSeverity && matchesType;
    });
  }, [alerts, searchTerm, severityFilter, typeFilter]);

  // Generate simulated new incoming weather alert
  const handleSimulateNewAlert = () => {
    const now = new Date();
    const newAlert: WeatherAlertItem = {
      id: `WX-ALT-2026-${Math.floor(Math.random() * 900 + 100)}`,
      timestamp: now.toISOString(),
      relativeTime: 'Just Now',
      severity: 'critical',
      type: 'Flash Flood',
      title: 'LIVE TELEMETRY WARNING: Upstream Cloudburst Gauge Spike',
      location: 'Chaliyar River Basin Sector 3',
      description: 'Real-time Doppler sensor detected intense localized precipitation of 52mm/h. Hydrograph model projects rapid downstream crest within 30 minutes.',
      issuingAgency: 'AI Early Warning Telemetry Feed',
      affectedZones: ['Zone A - Downtown Basin', 'Zone E - Riverside Ward'],
      metrics: { rainfallMmHr: 52.0, waterLevelMeter: 3.10, windSpeedKmh: 45.0 },
      recommendedAction: 'Broadcast public cell-broadcast alerts. Prerecorded Siren Activated.',
      status: 'active'
    };

    setAlerts(prev => [newAlert, ...prev]);
    setExpandedAlertId(newAlert.id);
  };

  const getSeverityBadge = (severity: WeatherAlertItem['severity']) => {
    switch (severity) {
      case 'critical':
        return {
          bg: 'bg-red-950/80 text-red-300 border-red-700',
          dot: 'bg-red-500 animate-pulse',
          label: 'RED ALERT (CRITICAL)'
        };
      case 'severe':
        return {
          bg: 'bg-orange-950/80 text-orange-300 border-orange-700',
          dot: 'bg-orange-500',
          label: 'ORANGE WARNING (SEVERE)'
        };
      case 'warning':
        return {
          bg: 'bg-amber-950/80 text-amber-300 border-amber-700',
          dot: 'bg-amber-400',
          label: 'YELLOW ADVISORY'
        };
      case 'advisory':
      default:
        return {
          bg: 'bg-cyan-950/80 text-cyan-300 border-cyan-800',
          dot: 'bg-cyan-400',
          label: 'INFO / ADVISORY'
        };
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono">
      {/* Component Title & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-red-950 to-amber-950 border border-red-800/80 rounded-xl">
            <Bell className="w-5 h-5 text-red-400 animate-bounce" />
          </div>
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[10px] text-cyan-400 font-bold bg-cyan-950 border border-cyan-800 px-2 py-0.5 rounded-full mb-1">
              <Radio className="w-3 h-3 animate-pulse" />
              <span>SATELLITE & METEOROLOGICAL WARNING SYSTEM</span>
            </div>
            <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
              <span>Historical Weather Alert & Meteorological Log</span>
              <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full border border-slate-700">
                {filteredAlerts.length} Events Logged
              </span>
            </h3>
          </div>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center space-x-2 text-xs">
          <button
            onClick={handleSimulateNewAlert}
            className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl border border-red-400 shadow-lg flex items-center space-x-1.5 cursor-pointer transition"
          >
            <CloudLightning className="w-3.5 h-3.5" />
            <span>Simulate Live Alert</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        {/* Search Query Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search warnings, locations, agencies..."
            className="w-full bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 pl-9 pr-3 py-2 rounded-xl focus:outline-none focus:border-cyan-500 font-mono text-xs"
          />
        </div>

        {/* Severity Filter Dropdown */}
        <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400 text-[11px] font-bold">Severity:</span>
          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="bg-transparent text-slate-200 font-bold focus:outline-none cursor-pointer text-xs w-full"
          >
            <option value="all" className="bg-slate-900 text-white">All Severities</option>
            <option value="critical" className="bg-slate-900 text-red-300">Red Alert (Critical)</option>
            <option value="severe" className="bg-slate-900 text-orange-300">Orange Warning (Severe)</option>
            <option value="warning" className="bg-slate-900 text-amber-300">Yellow Advisory</option>
            <option value="advisory" className="bg-slate-900 text-cyan-300">Info / Advisory</option>
          </select>
        </div>

        {/* Hazard Type Filter Dropdown */}
        <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
          <Waves className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-400 text-[11px] font-bold">Hazard:</span>
          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
            className="bg-transparent text-slate-200 font-bold focus:outline-none cursor-pointer text-xs w-full"
          >
            <option value="all" className="bg-slate-900 text-white">All Hazard Types</option>
            <option value="Flash Flood" className="bg-slate-900 text-white">Flash Flood</option>
            <option value="Landslide Risk" className="bg-slate-900 text-white">Landslide Risk</option>
            <option value="Reservoir Spillway Release" className="bg-slate-900 text-white">Reservoir Release</option>
            <option value="Torrential Downpour" className="bg-slate-900 text-white">Torrential Downpour</option>
            <option value="Urban Waterlogging" className="bg-slate-900 text-white">Urban Waterlogging</option>
            <option value="Wind Gale" className="bg-slate-900 text-white">Wind Gale</option>
          </select>
        </div>
      </div>

      {/* Scrollable Alert List Container */}
      <div className="max-h-96 overflow-y-auto pr-1 space-y-2.5 custom-scrollbar">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map(alert => {
            const badge = getSeverityBadge(alert.severity);
            const isExpanded = expandedAlertId === alert.id;

            return (
              <div
                key={alert.id}
                className={`bg-slate-950 rounded-xl border transition-all ${
                  isExpanded
                    ? 'border-cyan-500/80 shadow-lg ring-1 ring-cyan-500/30'
                    : 'border-slate-800/90 hover:border-slate-700'
                }`}
              >
                {/* Collapsed Header Line */}
                <div
                  onClick={() => setExpandedAlertId(isExpanded ? null : alert.id)}
                  className="p-3.5 cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-start space-x-3">
                    <span className={`mt-0.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${badge.dot}`}></span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${badge.bg}`}>
                          {badge.label}
                        </span>
                        <span className="text-[10px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded">
                          {alert.type}
                        </span>
                        <span className="text-[10px] text-cyan-400 font-bold">{alert.id}</span>
                      </div>
                      <h4 className="text-xs font-bold text-white leading-tight hover:text-cyan-300 transition">
                        {alert.title}
                      </h4>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 self-end sm:self-auto flex-shrink-0 text-xs">
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 font-bold flex items-center justify-end space-x-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{alert.relativeTime}</span>
                      </div>
                      <div className="text-[9px] text-slate-500">{new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Expanded Details Body */}
                {isExpanded && (
                  <div className="px-3.5 pb-3.5 pt-1 border-t border-slate-900 text-xs space-y-3">
                    <p className="text-slate-300 text-[11px] leading-relaxed font-sans bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                      {alert.description}
                    </p>

                    {/* Location & Agency */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                      <div className="flex items-center space-x-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                        <MapPin className="w-3.5 h-3.5 text-red-400 flex-shrink-0" />
                        <span className="text-slate-400">Location: <strong className="text-slate-200">{alert.location}</strong></span>
                      </div>
                      <div className="flex items-center space-x-2 bg-slate-900 p-2 rounded-lg border border-slate-800">
                        <Building2 className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                        <span className="text-slate-400">Issuer: <strong className="text-slate-200">{alert.issuingAgency}</strong></span>
                      </div>
                    </div>

                    {/* Sensor Telemetry Metrics Bar */}
                    <div className="grid grid-cols-3 gap-2 bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-center text-[10px]">
                      <div>
                        <span className="text-slate-500 uppercase font-bold block">Rainfall Rate</span>
                        <span className="text-cyan-400 font-bold text-xs">
                          {alert.metrics.rainfallMmHr ? `${alert.metrics.rainfallMmHr} mm/h` : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 uppercase font-bold block">Water Stage</span>
                        <span className="text-amber-400 font-bold text-xs">
                          {alert.metrics.waterLevelMeter ? `${alert.metrics.waterLevelMeter} m` : 'N/A'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 uppercase font-bold block">Wind Velocity</span>
                        <span className="text-emerald-400 font-bold text-xs">
                          {alert.metrics.windSpeedKmh ? `${alert.metrics.windSpeedKmh} km/h` : 'N/A'}
                        </span>
                      </div>
                    </div>

                    {/* Affected Zones Pills */}
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block mb-1">Impacted Digital Twin Zones:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {alert.affectedZones.map((zone, zIdx) => (
                          <span key={zIdx} className="bg-slate-900 text-slate-300 border border-slate-800 px-2 py-0.5 rounded text-[10px]">
                            📍 {zone}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Civil Defense Protocol */}
                    <div className="bg-red-950/40 border border-red-900/60 p-2.5 rounded-lg flex items-start space-x-2 text-[11px] text-red-200">
                      <ShieldAlert className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-red-300 block">Recommended Disaster Protocol:</strong>
                        <span>{alert.recommendedAction}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-6 bg-slate-950 rounded-xl border border-slate-800 text-center text-slate-500 text-xs font-mono">
            No weather alerts matched the selected filters or search terms.
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-800 font-mono">
        <div>Continuous satellite warning log synchronized with Open-Meteo & IMD RSS Feeds.</div>
        <div className="text-slate-400">Total Warnings Retained: {alerts.length}</div>
      </div>
    </div>
  );
};
