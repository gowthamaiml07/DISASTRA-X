import React, { useState } from 'react';
import { HazardEvent, AlertSeverity } from '../types';
import { Bell, AlertTriangle, ShieldAlert, Volume2, VolumeX, Filter, CheckCircle2, Sliders, Radio, ArrowRight } from 'lucide-react';

interface AlertCenterProps {
  hazards: HazardEvent[];
  onSelectHazard: (hazard: HazardEvent) => void;
  onRunPrediction: (location: string, lat: number, lng: number) => void;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({
  hazards,
  onSelectHazard,
  onRunPrediction
}) => {
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverity | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [minSeismic, setMinSeismic] = useState(5.0);
  const [minWind, setMinWind] = useState(120);

  const filteredHazards = hazards.filter(h => {
    const matchesSeverity = filterSeverity === 'all' || h.severity === filterSeverity;
    const matchesQuery = h.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         h.locationName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         h.type.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesQuery;
  });

  const triggerTestAudioSiren = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
      setSoundEnabled(true);
      setTimeout(() => setSoundEnabled(false), 800);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-slate-900 border border-red-900/80 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-red-950 text-red-300 border border-red-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Bell className="w-3.5 h-3.5" />
            <span>EARLY WARNING NOTIFICATION ENGINE</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Global Disaster Alert Center</h2>
          <p className="text-xs text-red-200/80 mt-0.5">Real-time emergency broadcasts and threat notifications triggered by geophysical sensors.</p>
        </div>

        <button
          onClick={triggerTestAudioSiren}
          className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl flex items-center space-x-2 shadow-lg shadow-red-950 cursor-pointer transition"
        >
          <Volume2 className="w-4 h-4" />
          <span>Test Emergency Siren Tone</span>
        </button>
      </div>

      {/* Filter and Search Toolbar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search alerts by location or hazard..."
            className="bg-slate-950 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 w-full sm:w-72 focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto">
          <span className="text-xs text-slate-400 font-medium mr-2">Severity:</span>
          {['all', 'critical', 'severe', 'moderate', 'low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev as any)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                filterSeverity === sev
                  ? 'bg-red-900/80 text-red-200 border border-red-700'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Active Alerts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredHazards.map((h) => {
          const isCritical = h.severity === 'critical';
          const isSevere = h.severity === 'severe';

          const cardBorder = isCritical
            ? 'border-red-800/80 bg-slate-900'
            : isSevere
            ? 'border-amber-800/80 bg-slate-900'
            : 'border-slate-800 bg-slate-900';

          return (
            <div key={h.id} className={`border rounded-2xl p-5 shadow-lg space-y-3 relative ${cardBorder}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${isCritical ? 'bg-red-500 animate-ping' : 'bg-amber-400'}`}></span>
                  <span className="font-bold text-sm text-white capitalize">{h.title}</span>
                </div>
                <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded border ${
                  isCritical ? 'bg-red-950 text-red-300 border-red-700' : 'bg-amber-950 text-amber-300 border-amber-700'
                }`}>
                  {h.severity}
                </span>
              </div>

              <div className="text-xs font-medium text-slate-300">{h.locationName}</div>
              <p className="text-xs text-slate-400 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-800/80">
                {h.description}
              </p>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-800/80">
                <div className="font-mono text-cyan-400 font-bold">
                  {h.magnitudeOrCategory || `${h.probability}% Risk`}
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onSelectHazard(h)}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] px-3 py-1.5 rounded-lg border border-slate-700 cursor-pointer"
                  >
                    View Map
                  </button>
                  <button
                    onClick={() => onRunPrediction(h.locationName, h.lat, h.lng)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer"
                  >
                    <span>Analyze AI Risk</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Threshold Configuration Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-base font-bold text-white flex items-center space-x-2">
          <Sliders className="w-5 h-5 text-cyan-400" />
          <span>Automated Emergency Threshold Subscriptions</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="space-y-2">
            <div className="flex justify-between text-slate-300 font-medium">
              <span>Seismic Magnitude Alert Trigger</span>
              <span className="font-mono font-bold text-cyan-400">M {minSeismic}</span>
            </div>
            <input
              type="range"
              min="3.0"
              max="8.0"
              step="0.1"
              value={minSeismic}
              onChange={(e) => setMinSeismic(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-slate-300 font-medium">
              <span>Wind Speed Gale Trigger</span>
              <span className="font-mono font-bold text-amber-400">{minWind} km/h</span>
            </div>
            <input
              type="range"
              min="60"
              max="250"
              step="5"
              value={minWind}
              onChange={(e) => setMinWind(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
