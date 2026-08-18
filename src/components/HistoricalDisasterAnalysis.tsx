import React, { useState } from 'react';
import {
  History,
  TrendingUp,
  AlertTriangle,
  Waves,
  Calendar,
  CloudRain,
  Users,
  ShieldAlert,
  ArrowUpRight,
  Sparkles,
  Layers,
  Compass,
  Zap,
  Info
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';
import { DigitalTwinState } from '../types';

export interface HistoricalEvent {
  id: string;
  name: string;
  year: number;
  location: string;
  peakRainfallMm: number;
  peakRiverGaugeMeters: number;
  inundatedAreaKm2: number;
  populationAffected: number;
  severity: 'Catastrophic' | 'Severe' | 'Moderate';
  summary: string;
  keyBreachPoint: string;
  hydrographCurve: Array<{ hour: string; currentLevel: number; historicalLevel: number; rainfallMm: number }>;
  lessonsLearned: string[];
}

export const HISTORICAL_DISASTER_EVENTS: HistoricalEvent[] = [
  {
    id: 'wayanad-2024',
    name: '2024 Wayanad Landslides & Flash Floods',
    year: 2024,
    location: 'Wayanad Sector (Kerala, India)',
    peakRainfallMm: 372,
    peakRiverGaugeMeters: 9.80,
    inundatedAreaKm2: 48.5,
    populationAffected: 14200,
    severity: 'Catastrophic',
    summary: 'Extreme cloudburst triggered massive debris flows and flash floods along Iruvaipuzha river basin, severing Chooralmala bridge access.',
    keyBreachPoint: 'Chooralmala Bridge & Mundakkai Hillside',
    hydrographCurve: [
      { hour: 'T-12h', currentLevel: 3.2, historicalLevel: 3.8, rainfallMm: 12 },
      { hour: 'T-9h', currentLevel: 4.1, historicalLevel: 4.9, rainfallMm: 35 },
      { hour: 'T-6h', currentLevel: 5.8, historicalLevel: 6.8, rainfallMm: 88 },
      { hour: 'T-3h', currentLevel: 7.2, historicalLevel: 8.5, rainfallMm: 145 },
      { hour: 'PEAK', currentLevel: 8.45, historicalLevel: 9.8, rainfallMm: 210 },
      { hour: 'T+3h', currentLevel: 7.9, historicalLevel: 8.9, rainfallMm: 95 },
      { hour: 'T+6h', currentLevel: 6.8, historicalLevel: 7.4, rainfallMm: 42 },
      { hour: 'T+12h', currentLevel: 5.1, historicalLevel: 5.6, rainfallMm: 18 }
    ],
    lessonsLearned: [
      'Early AI debris flow prediction could have provided 4.5 hours additional evacuation window.',
      'Bailey bridge rapid assembly protocol now integrated into Multi-Agent Army deployment state.',
      'Saturated soil threshold (>90%) is now a key telemetry trigger in Digital Twin.'
    ]
  },
  {
    id: 'kerala-2018',
    name: '2018 Great Kerala Monsoonal Deluge',
    year: 2018,
    location: 'Kerala Basin (India)',
    peakRainfallMm: 410,
    peakRiverGaugeMeters: 11.20,
    inundatedAreaKm2: 120.0,
    populationAffected: 42000,
    severity: 'Catastrophic',
    summary: 'Unprecedented 1-in-100-year monsoonal downpour caused simultaneous dam gate openings across 35 major reservoirs.',
    keyBreachPoint: 'Periyar & Pamba Basin Spillways',
    hydrographCurve: [
      { hour: 'T-12h', currentLevel: 3.2, historicalLevel: 4.2, rainfallMm: 20 },
      { hour: 'T-9h', currentLevel: 4.1, historicalLevel: 5.8, rainfallMm: 50 },
      { hour: 'T-6h', currentLevel: 5.8, historicalLevel: 8.1, rainfallMm: 110 },
      { hour: 'T-3h', currentLevel: 7.2, historicalLevel: 10.0, rainfallMm: 180 },
      { hour: 'PEAK', currentLevel: 8.45, historicalLevel: 11.2, rainfallMm: 240 },
      { hour: 'T+3h', currentLevel: 7.9, historicalLevel: 10.5, rainfallMm: 120 },
      { hour: 'T+6h', currentLevel: 6.8, historicalLevel: 9.1, rainfallMm: 60 },
      { hour: 'T+12h', currentLevel: 5.1, historicalLevel: 7.2, rainfallMm: 25 }
    ],
    lessonsLearned: [
      'Multi-reservoir rule curve optimization prevents synchronized dam discharge peaks.',
      'Community crowdsourced boat deployment reduced rescue delay by 35%.',
      'High-ridge elevation mapping essential for zero-gravity hospital shelters.'
    ]
  },
  {
    id: 'chennai-2015',
    name: '2015 Chennai Coastal Deluge',
    year: 2015,
    location: 'Chennai Basin (Tamil Nadu, India)',
    peakRainfallMm: 490,
    peakRiverGaugeMeters: 8.90,
    inundatedAreaKm2: 95.0,
    populationAffected: 85000,
    severity: 'Catastrophic',
    summary: 'Record November-December northeast monsoon downpour led to severe urban waterlogging across Velachery and Adyar river overflow.',
    keyBreachPoint: 'Adyar Estuary & Velachery Low Basin',
    hydrographCurve: [
      { hour: 'T-12h', currentLevel: 3.2, historicalLevel: 3.5, rainfallMm: 30 },
      { hour: 'T-9h', currentLevel: 4.1, historicalLevel: 4.8, rainfallMm: 75 },
      { hour: 'T-6h', currentLevel: 5.8, historicalLevel: 6.9, rainfallMm: 150 },
      { hour: 'T-3h', currentLevel: 7.2, historicalLevel: 8.1, rainfallMm: 220 },
      { hour: 'PEAK', currentLevel: 8.45, historicalLevel: 8.9, rainfallMm: 290 },
      { hour: 'T+3h', currentLevel: 7.9, historicalLevel: 8.3, rainfallMm: 140 },
      { hour: 'T+6h', currentLevel: 6.8, historicalLevel: 7.5, rainfallMm: 70 },
      { hour: 'T+12h', currentLevel: 5.1, historicalLevel: 6.0, rainfallMm: 30 }
    ],
    lessonsLearned: [
      'Urban drainage underpass dewatering pumps must have dual diesel-solar redundancy.',
      'Elevation-based traffic re-routing saves 90% of stranded vehicles.',
      'Real-time Doppler radar integration provides 2-hour early warning.'
    ]
  },
  {
    id: 'assam-2022',
    name: '2022 Assam Brahmaputra & Silchar Floods',
    year: 2022,
    location: 'Brahmaputra Basin & Silchar (Assam, India)',
    peakRainfallMm: 395,
    peakRiverGaugeMeters: 8.10,
    inundatedAreaKm2: 68.0,
    populationAffected: 32000,
    severity: 'Catastrophic',
    summary: 'Extreme pre-monsoon and monsoon downpours triggered major dike breaches along Barak and Brahmaputra river channels, submerging 80% of Silchar urban municipality.',
    keyBreachPoint: 'Bethukandi Embankment Breach & Barak Estuary',
    hydrographCurve: [
      { hour: 'T-12h', currentLevel: 3.2, historicalLevel: 3.0, rainfallMm: 18 },
      { hour: 'T-9h', currentLevel: 4.1, historicalLevel: 4.2, rainfallMm: 45 },
      { hour: 'T-6h', currentLevel: 5.8, historicalLevel: 5.9, rainfallMm: 98 },
      { hour: 'T-3h', currentLevel: 7.2, historicalLevel: 7.1, rainfallMm: 175 },
      { hour: 'PEAK', currentLevel: 8.45, historicalLevel: 8.1, rainfallMm: 220 },
      { hour: 'T+3h', currentLevel: 7.9, historicalLevel: 7.6, rainfallMm: 90 },
      { hour: 'T+6h', currentLevel: 6.8, historicalLevel: 6.2, rainfallMm: 40 },
      { hour: 'T+12h', currentLevel: 5.1, historicalLevel: 4.8, rainfallMm: 15 }
    ],
    lessonsLearned: [
      'Embankment structural integrity sensors now fed directly into Digital Twin alerts.',
      'Drone-based food packet air-dropping mapped using AI flood depth grid.',
      'Early river discharge alarms prevented secondary urban basin traps.'
    ]
  }
];

interface Props {
  currentState: DigitalTwinState;
  onApplyHistoricalBenchmark?: (event: HistoricalEvent) => void;
}

export const HistoricalDisasterAnalysis: React.FC<Props> = ({
  currentState,
  onApplyHistoricalBenchmark
}) => {
  const [selectedEvent, setSelectedEvent] = useState<HistoricalEvent>(HISTORICAL_DISASTER_EVENTS[0]);
  const [activeViewMode, setActiveViewMode] = useState<'hydrograph' | 'metrics' | 'breakdown'>('hydrograph');
  const [benchmarkApplied, setBenchmarkApplied] = useState(false);

  const currentGauge = currentState.prediction.maxPredictedWaterLevelM;
  const gaugeDiff = (currentGauge - selectedEvent.peakRiverGaugeMeters).toFixed(2);
  const isCurrentWorse = Number(gaugeDiff) >= 0;

  const handleApplyBenchmark = () => {
    if (onApplyHistoricalBenchmark) {
      onApplyHistoricalBenchmark(selectedEvent);
      setBenchmarkApplied(true);
      setTimeout(() => setBenchmarkApplied(false), 3500);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6">
      
      {/* Component Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-950 text-cyan-400 border border-indigo-800 text-xs px-3 py-1 rounded-full font-mono mb-1.5">
            <History className="w-3.5 h-3.5" />
            <span>HISTORICAL DISASTER BENCHMARK & COMPARATIVE ANALYSIS</span>
          </div>
          <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Historical Flood Overlay & Risk Benchmarking</span>
            <span className="text-xs font-mono bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded">
              {HISTORICAL_DISASTER_EVENTS.length} ARCHIVED DISASTERS
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Compare live telemetry against historical extreme flood events to evaluate infrastructure resilience and hydrograph deviation.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-mono">
          <button
            onClick={() => setActiveViewMode('hydrograph')}
            className={`px-3 py-1.5 rounded-lg transition font-bold cursor-pointer ${
              activeViewMode === 'hydrograph'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Hydrograph Comparison
          </button>
          <button
            onClick={() => setActiveViewMode('metrics')}
            className={`px-3 py-1.5 rounded-lg transition font-bold cursor-pointer ${
              activeViewMode === 'metrics'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Peak Metrics Bar Chart
          </button>
          <button
            onClick={() => setActiveViewMode('breakdown')}
            className={`px-3 py-1.5 rounded-lg transition font-bold cursor-pointer ${
              activeViewMode === 'breakdown'
                ? 'bg-cyan-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Lessons & Action Plan
          </button>
        </div>
      </div>

      {/* Historical Event Selector Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {HISTORICAL_DISASTER_EVENTS.map((event) => {
          const isSelected = selectedEvent.id === event.id;
          return (
            <button
              key={event.id}
              onClick={() => setSelectedEvent(event)}
              className={`p-3.5 rounded-xl border text-left transition cursor-pointer relative overflow-hidden ${
                isSelected
                  ? 'bg-gradient-to-br from-indigo-950 via-slate-900 to-cyan-950 border-cyan-500 text-white shadow-lg'
                  : 'bg-slate-950 hover:bg-slate-800/80 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span className="text-cyan-400 font-bold">{event.year} DISASTER</span>
                <span className={`px-1.5 py-0.5 rounded font-bold ${
                  event.severity === 'Catastrophic' ? 'bg-red-950 text-red-400 border border-red-800' : 'bg-amber-950 text-amber-400 border border-amber-800'
                }`}>
                  {event.severity}
                </span>
              </div>
              <h4 className="font-extrabold text-xs text-white line-clamp-1">{event.name}</h4>
              <div className="text-[10px] font-mono text-slate-400 mt-1 flex items-center justify-between">
                <span>Peak: {event.peakRiverGaugeMeters}m</span>
                <span>Rain: {event.peakRainfallMm}mm</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Comparative Key Metrics Overlay Banner */}
      <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
        <div className="space-y-1">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">CURRENT VS HISTORICAL RIVER GAUGE</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-black text-white">{currentGauge.toFixed(2)}m</span>
            <span className="text-slate-400 text-[11px]">vs {selectedEvent.peakRiverGaugeMeters.toFixed(2)}m</span>
          </div>
          <div className={`text-[10px] font-bold ${isCurrentWorse ? 'text-red-400' : 'text-emerald-400'}`}>
            {isCurrentWorse ? `+${gaugeDiff}m HIGHER THAN HISTORICAL` : `${gaugeDiff}m LOWER THAN HISTORICAL`}
          </div>
        </div>

        <div className="space-y-1">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">HISTORICAL PEAK RAINFALL</span>
          <div className="text-2xl font-black text-cyan-400">{selectedEvent.peakRainfallMm} mm</div>
          <div className="text-[10px] text-slate-400">24-Hour Accumulation</div>
        </div>

        <div className="space-y-1">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">HISTORICAL AFFECTED POPULATION</span>
          <div className="text-2xl font-black text-amber-400">{selectedEvent.populationAffected.toLocaleString()}</div>
          <div className="text-[10px] text-slate-400">Citizens Inundated</div>
        </div>

        <div className="space-y-1">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">BENCHMARK OVERLAY ACTIONS</span>
          <button
            onClick={handleApplyBenchmark}
            className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-2 px-3 rounded-xl flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-md"
          >
            <Zap className="w-3.5 h-3.5 fill-slate-950" />
            <span>Apply Scenario To Digital Twin</span>
          </button>
          {benchmarkApplied && (
            <span className="text-[10px] text-emerald-400 font-bold block text-center animate-in fade-in">
              ✓ Digital Twin Updated to Historic Extreme!
            </span>
          )}
        </div>
      </div>

      {/* VIEW MODE 1: Hydrograph Time Series Comparison Chart */}
      {activeViewMode === 'hydrograph' && (
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-white font-extrabold flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>HYDROGRAPH CURVE COMPARISON: CURRENT TELEMETRY VS {selectedEvent.name.toUpperCase()}</span>
            </span>
            <span className="text-slate-400">Critical Flood Danger Threshold: 4.0 meters</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={selectedEvent.hydrographCurve}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} unit="m" domain={[0, 12]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                  labelStyle={{ color: '#38bdf8', fontWeight: 'bold' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                
                {/* Danger threshold reference line simulation via Area fill */}
                <Area type="monotone" dataKey="rainfallMm" fill="#0284c7" stroke="none" fillOpacity={0.15} name="Rainfall (mm)" />
                <Line
                  type="monotone"
                  dataKey="currentLevel"
                  stroke="#38bdf8"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#38bdf8' }}
                  name="Current Digital Twin Level (m)"
                />
                <Line
                  type="monotone"
                  dataKey="historicalLevel"
                  stroke="#ef4444"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 4, fill: '#ef4444' }}
                  name={`${selectedEvent.year} Historic Event Level (m)`}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: Peak Metrics Bar Chart */}
      {activeViewMode === 'metrics' && (
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-3">
          <div className="text-xs font-mono font-extrabold text-white flex items-center space-x-2">
            <BarChart className="w-4 h-4 text-amber-400" />
            <span>DISASTER METRICS CROSS-EVENT COMPARISON BAR CHART</span>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={HISTORICAL_DISASTER_EVENTS}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="year" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="peakRiverGaugeMeters" fill="#38bdf8" name="Peak River Gauge (m)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="inundatedAreaKm2" fill="#f59e0b" name="Inundated Area (km²)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* VIEW MODE 3: Incident Breakdown & Lessons Learned */}
      {activeViewMode === 'breakdown' && (
        <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4 text-xs">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase block">PRIMARY BREACH & HAZARD VECTOR</span>
            <h4 className="text-sm font-extrabold text-white mt-0.5">{selectedEvent.keyBreachPoint}</h4>
            <p className="text-slate-300 mt-1 leading-relaxed">{selectedEvent.summary}</p>
          </div>

          <div className="space-y-2 border-t border-slate-800 pt-3">
            <span className="text-[10px] font-mono text-amber-400 font-bold uppercase flex items-center space-x-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI LESSONS LEARNED & DIGITAL TWIN IMPROVEMENTS</span>
            </span>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {selectedEvent.lessonsLearned.map((lesson, idx) => (
                <div key={idx} className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                  <div className="font-mono text-cyan-400 font-bold text-[10px]">LESSON #{idx + 1}</div>
                  <p className="text-slate-300 leading-relaxed font-medium">{lesson}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
