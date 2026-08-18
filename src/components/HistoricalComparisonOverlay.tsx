import React, { useState } from 'react';
import {
  HISTORICAL_DISASTER_EVENTS,
  HistoricalEvent
} from './HistoricalDisasterAnalysis';
import { DigitalTwinState, CityZone } from '../types';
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
  CheckCircle2,
  RefreshCw,
  GitCompare,
  Sliders,
  Maximize2
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

interface HistoricalComparisonOverlayProps {
  state: DigitalTwinState;
  onApplyHistoricalToTwin: (historicalZones: CityZone[]) => void;
}

export const HistoricalComparisonOverlay: React.FC<HistoricalComparisonOverlayProps> = ({
  state,
  onApplyHistoricalToTwin
}) => {
  const [activeEventId, setActiveEventId] = useState<string>('kerala-2018');
  const [isComparing, setIsComparing] = useState<boolean>(true);
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  const selectedEvent: HistoricalEvent =
    HISTORICAL_DISASTER_EVENTS.find((e) => e.id === activeEventId) ||
    HISTORICAL_DISASTER_EVENTS[0];

  // Calculate zone depths for historical benchmark
  // Benchmark scales zone water depths relative to historical peak gauge
  const getHistoricalZoneDepths = (event: HistoricalEvent): Record<string, number> => {
    const scaleFactor = event.peakRiverGaugeMeters / 8.5; // Baseline normalized against 8.5m
    return {
      'zone-1': Number((0.65 * scaleFactor).toFixed(2)),
      'zone-2': Number((0.15 * scaleFactor).toFixed(2)),
      'zone-3': Number((0.0 * scaleFactor).toFixed(2)),
      'zone-4': Number((1.45 * scaleFactor).toFixed(2)),
      'zone-5': Number((0.0 * scaleFactor).toFixed(2)),
      'zone-6': Number((0.40 * scaleFactor).toFixed(2))
    };
  };

  const historicalDepths = getHistoricalZoneDepths(selectedEvent);

  // Apply historical event water level profile to the digital twin
  const handleApplyHistoricalProfile = () => {
    const updatedZones: CityZone[] = state.zones.map((z) => {
      const histDepth = historicalDepths[z.id] ?? z.currentWaterDepthMeters;
      let risk: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
      if (histDepth > 1.5) risk = 'critical';
      else if (histDepth > 0.5) risk = 'severe';
      else if (histDepth > 0.0) risk = 'moderate';

      let status: 'safe' | 'at_risk' | 'inundated' | 'evacuating' = 'safe';
      if (histDepth > 1.0) status = 'inundated';
      else if (histDepth > 0.1) status = 'at_risk';

      return {
        ...z,
        currentWaterDepthMeters: histDepth,
        riskLevel: risk,
        status
      };
    });

    onApplyHistoricalToTwin(updatedZones);
    setAppliedNotice(`Loaded inundation profile from ${selectedEvent.name} into Digital Twin Simulation!`);
    setTimeout(() => setAppliedNotice(null), 4000);
  };

  // Prepare chart comparison data combining current LSTM hydrograph & selected historical event
  const currentGauge = state.prediction.maxPredictedWaterLevelM || 3.4;
  const currentRain = state.rainIntensityFactor * 45;

  const hydrographChartData = selectedEvent.hydrographCurve.map((pt, idx) => {
    // Current model curve approximation for comparison
    const currentModelLevel = Number(
      (state.prediction.lstmHydrograph[idx]?.predictedWaterLevel ?? currentGauge * 0.7).toFixed(2)
    );

    return {
      hour: pt.hour,
      currentPrediction: currentModelLevel,
      historicalBenchmark: pt.historicalLevel,
      historicalRainfall: pt.rainfallMm
    };
  });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 font-mono text-xs">
      
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-start space-x-3">
          <div className="p-3 bg-indigo-950 border border-indigo-800 text-cyan-400 rounded-2xl shrink-0">
            <GitCompare className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white">Historical Disaster Benchmark & Comparison Overlay</h3>
              <span className="bg-amber-950 text-amber-300 border border-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                BENCHMARK ENGINE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Compare current predicted inundation dynamics against verified historical monsoon deluges & storm surges.
            </p>
          </div>
        </div>

        {/* Toggle Button */}
        <div className="flex items-center space-x-2 self-start md:self-center">
          {appliedNotice && (
            <span className="text-emerald-400 font-bold text-[11px] animate-in fade-in">{appliedNotice}</span>
          )}
          <button
            onClick={handleApplyHistoricalProfile}
            className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-4 py-2.5 rounded-xl border border-cyan-300 flex items-center space-x-2 cursor-pointer transition shadow-lg shrink-0"
          >
            <RefreshCw className="w-4 h-4 text-slate-950" />
            <span>Apply {selectedEvent.year} Levels to Twin</span>
          </button>
        </div>
      </div>

      {/* Historical Event Selector Tabs */}
      <div className="space-y-2">
        <span className="text-slate-400 font-bold text-[10px] uppercase block">SELECT HISTORICAL EVENT TO COMPARE:</span>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {HISTORICAL_DISASTER_EVENTS.map((event) => {
            const isSelected = event.id === activeEventId;

            return (
              <button
                key={event.id}
                onClick={() => setActiveEventId(event.id)}
                className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-950 border-cyan-400 ring-2 ring-cyan-500/30 shadow-xl'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-950'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400">
                    <span className="font-bold text-cyan-400">{event.year} EVENT</span>
                    <span className="text-amber-400 font-bold uppercase">{event.severity}</span>
                  </div>
                  <h4 className="font-bold text-white text-xs mt-1 leading-snug">{event.name}</h4>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Rain: <strong className="text-white">{event.peakRainfallMm}mm</strong></span>
                  <span>Gauge: <strong className="text-cyan-300">{event.peakRiverGaugeMeters}m</strong></span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Delta Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80">
        <div className="space-y-1">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">PEAK RAINFALL INTENSITY</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-extrabold text-cyan-400">{selectedEvent.peakRainfallMm} mm</span>
            <span className="text-[10px] text-slate-400">vs {currentRain.toFixed(0)} mm current</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Historical cloudburst volume</p>
        </div>

        <div className="space-y-1">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">RIVER STAGE GAUGE</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-extrabold text-amber-400">{selectedEvent.peakRiverGaugeMeters} m</span>
            <span className="text-[10px] text-slate-400">vs {currentGauge} m current</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Peak crest above flood stage</p>
        </div>

        <div className="space-y-1">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">INUNDATED CITY SURFACED</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-extrabold text-red-400">{selectedEvent.inundatedAreaKm2} km²</span>
            <span className="text-[10px] text-slate-400">Total area covered</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">{selectedEvent.keyBreachPoint}</p>
        </div>

        <div className="space-y-1">
          <span className="text-slate-400 text-[10px] uppercase font-bold block">POPULATION IMPACTED</span>
          <div className="flex items-baseline space-x-2">
            <span className="text-xl font-extrabold text-purple-400">{selectedEvent.populationAffected.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400">residents</span>
          </div>
          <p className="text-[10px] text-slate-500 font-sans">Emergency evacuations required</p>
        </div>
      </div>

      {/* Sector Water Depth Delta Table */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-slate-300 font-bold text-xs uppercase flex items-center space-x-1.5">
            <Layers className="w-4 h-4 text-cyan-400" />
            <span>Zone-by-Zone Water Depth Comparison (Current vs {selectedEvent.year})</span>
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 text-[10px] uppercase border-b border-slate-800">
                <th className="py-2.5 px-3">Sector Name</th>
                <th className="py-2.5 px-3">Elevation</th>
                <th className="py-2.5 px-3">Current Depth</th>
                <th className="py-2.5 px-3">{selectedEvent.year} Depth</th>
                <th className="py-2.5 px-3">Inundation Delta</th>
                <th className="py-2.5 px-3">Status Assessment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 bg-slate-950/40 text-slate-200">
              {state.zones.map((zone) => {
                const histDepth = historicalDepths[zone.id] ?? zone.currentWaterDepthMeters;
                const delta = Number((histDepth - zone.currentWaterDepthMeters).toFixed(2));
                const isHigher = delta > 0;

                return (
                  <tr key={zone.id} className="hover:bg-slate-900/80 transition">
                    <td className="py-2.5 px-3 font-bold text-white">{zone.name}</td>
                    <td className="py-2.5 px-3 text-slate-400">{zone.elevationMeters}m</td>
                    <td className="py-2.5 px-3 font-bold text-cyan-400">{zone.currentWaterDepthMeters}m</td>
                    <td className="py-2.5 px-3 font-bold text-amber-400">{histDepth}m</td>
                    <td className="py-2.5 px-3 font-bold">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] ${
                          isHigher
                            ? 'bg-red-950 text-red-300 border border-red-800'
                            : delta < 0
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {isHigher ? `+${delta}m Higher` : delta < 0 ? `${delta}m Lower` : 'Equal'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[11px] text-slate-400">
                      {histDepth > 1.5 ? (
                        <span className="text-red-400 font-bold uppercase">CRITICAL FLOOD</span>
                      ) : histDepth > 0.5 ? (
                        <span className="text-amber-400 font-bold uppercase">SEVERE SURGE</span>
                      ) : (
                        <span className="text-emerald-400 font-bold uppercase">ACCESSIBLE</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comparative Hydrograph Chart */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-slate-300 font-bold text-xs uppercase flex items-center space-x-1.5">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span>Hydrograph Water Level Trajectory: Current AI Model vs {selectedEvent.name}</span>
          </span>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={hydrographChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.6} />
              <XAxis dataKey="hour" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis
                yAxisId="level"
                stroke="#38bdf8"
                fontSize={10}
                tickLine={false}
                unit="m"
                domain={[0, 'auto']}
              />
              <YAxis
                yAxisId="rain"
                orientation="right"
                stroke="#f59e0b"
                fontSize={10}
                tickLine={false}
                unit="mm"
                domain={[0, 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                  fontSize: '11px',
                  fontFamily: 'monospace'
                }}
              />
              <Legend wrapperStyle={{ fontSize: '10px', paddingTop: '8px' }} />
              <Area
                yAxisId="rain"
                type="monotone"
                dataKey="historicalRainfall"
                name="Historical Rain (mm)"
                fill="#f59e0b"
                stroke="#f59e0b"
                fillOpacity={0.15}
              />
              <Line
                yAxisId="level"
                type="monotone"
                dataKey="currentPrediction"
                name="Current AI Model Level (m)"
                stroke="#38bdf8"
                strokeWidth={3}
                dot={{ r: 4, fill: '#38bdf8' }}
              />
              <Line
                yAxisId="level"
                type="monotone"
                dataKey="historicalBenchmark"
                name={`${selectedEvent.year} Benchmark Level (m)`}
                stroke="#ef4444"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: '#ef4444' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
