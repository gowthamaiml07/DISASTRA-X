import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DigitalTwinState, CityZone } from '../types';
import { Play, Pause, RotateCcw, FastForward, Rewind, Clock, Sliders, Waves, AlertTriangle, ShieldCheck, Sparkles } from 'lucide-react';

interface Props {
  state: DigitalTwinState;
  onStateChange: (newState: DigitalTwinState) => void;
}

export const TimeScrubberSlider: React.FC<Props> = ({ state, onStateChange }) => {
  // Scrubber range: 0 to 48 (Hour 24 represents T=0 / NOW)
  const [currentHourIndex, setCurrentHourIndex] = useState<number>(24);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1); // 1x, 2x, 5x
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const hourOffset = currentHourIndex - 24; // -24 to +24

  // Formatted timestamp calculation based on current hourOffset
  const timeDisplay = useMemo(() => {
    const now = new Date();
    const scrubbedTime = new Date(now.getTime() + hourOffset * 3600 * 1000);
    const timeStr = scrubbedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dayStr = hourOffset < 0 ? 'Yesterday' : hourOffset > 12 ? 'Tomorrow' : 'Today';

    if (hourOffset === 0) {
      return { label: `NOW (${timeStr})`, badge: 'PRESENT TELEMETRY', offsetStr: 'T=0h' };
    } else if (hourOffset < 0) {
      return { label: `${dayStr}, ${timeStr}`, badge: 'HISTORICAL OBSERVED', offsetStr: `T${hourOffset}h` };
    } else {
      return { label: `${dayStr}, ${timeStr}`, badge: 'AI FORECASTED PROGRESSION', offsetStr: `T+${hourOffset}h` };
    }
  }, [hourOffset]);

  // Compute hydrograph depth for a zone at any given hourOffset (-24 to +24)
  const calculateZoneDepthAtHour = (zone: CityZone, offset: number): number => {
    const rainMultiplier = state.rainIntensityFactor || 1.5;
    const baseCurrent = zone.currentWaterDepthMeters;
    const basePredicted = zone.predictedWaterDepth24h * Math.min(1.6, Math.max(0.8, rainMultiplier * 0.75));

    if (offset <= 0) {
      // Historical curve building up to current observed depth
      const pastRatio = Math.max(0.05, Math.pow((offset + 24) / 24, 1.4));
      return Number((Math.max(0.05, baseCurrent * (0.15 + 0.85 * pastRatio))).toFixed(2));
    } else {
      // Future hydrograph: cresting around T+8h, then receding
      const peakOffset = 8;
      if (offset <= peakOffset) {
        const progress = offset / peakOffset;
        const depth = baseCurrent + (basePredicted - baseCurrent) * Math.sin((progress * Math.PI) / 2);
        return Number(Math.max(0.1, depth).toFixed(2));
      } else {
        const decayProgress = (offset - peakOffset) / (24 - peakOffset);
        const depth = basePredicted - (basePredicted - baseCurrent * 0.6) * Math.sin((decayProgress * Math.PI) / 2);
        return Number(Math.max(0.1, depth).toFixed(2));
      }
    }
  };

  // Update digital twin zones when currentHourIndex changes
  const applyHourScrub = (hourIdx: number) => {
    const offset = hourIdx - 24;
    const updatedZones = state.zones.map((zone) => {
      const depth = calculateZoneDepthAtHour(zone, offset);

      let riskLevel: 'critical' | 'severe' | 'moderate' | 'low' = 'low';
      if (depth >= 2.0) riskLevel = 'critical';
      else if (depth >= 1.0) riskLevel = 'severe';
      else if (depth >= 0.3) riskLevel = 'moderate';

      let status: 'safe' | 'at_risk' | 'inundated' | 'evacuating' = 'safe';
      if (depth >= 1.5) status = 'inundated';
      else if (depth >= 0.8) status = 'evacuating';
      else if (depth >= 0.3) status = 'at_risk';

      return {
        ...zone,
        currentWaterDepthMeters: depth,
        riskLevel,
        status
      };
    });

    onStateChange({
      ...state,
      simulatedTimeHour: hourIdx,
      zones: updatedZones
    });
  };

  const handleSliderChange = (newHourIdx: number) => {
    setCurrentHourIndex(newHourIdx);
    applyHourScrub(newHourIdx);
  };

  // Auto Playback logic
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = Math.round(1000 / playbackSpeed);
      intervalRef.current = setInterval(() => {
        setCurrentHourIndex((prev) => {
          if (prev >= 48) {
            setIsPlaying(false);
            return 48;
          }
          const next = prev + 1;
          applyHourScrub(next);
          return next;
        });
      }, intervalMs);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isPlaying, playbackSpeed, state.zones]);

  // Quick Jump Presets
  const jumpToTime = (hourIdx: number) => {
    setIsPlaying(false);
    setCurrentHourIndex(hourIdx);
    applyHourScrub(hourIdx);
  };

  // Summary Metrics across current scrubbed hour
  const avgDepth = useMemo(() => {
    if (!state.zones.length) return 0;
    const sum = state.zones.reduce((s, z) => s + z.currentWaterDepthMeters, 0);
    return Number((sum / state.zones.length).toFixed(2));
  }, [state.zones]);

  const inundatedCount = useMemo(() => {
    return state.zones.filter(z => z.currentWaterDepthMeters >= 1.0).length;
  }, [state.zones]);

  return (
    <div className="bg-white dark:bg-[#111C2E] border border-[#D8E0EA] dark:border-[#1E3A5F] p-4 sm:p-5 rounded-2xl shadow-sm space-y-4 font-sans transition-colors">
      {/* Control Header & Live Readout */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800 rounded-xl shadow-sm">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border font-mono ${
                hourOffset === 0
                  ? 'bg-blue-50 dark:bg-blue-950/80 text-[#2563EB] dark:text-blue-300 border-blue-200 dark:border-blue-800'
                  : hourOffset > 0
                  ? 'bg-rose-50 dark:bg-rose-950/80 text-[#DC2626] dark:text-rose-300 border-rose-200 dark:border-rose-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-[#475569] dark:text-slate-300 border-slate-300 dark:border-slate-700'
              }`}>
                {timeDisplay.badge}
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-extrabold text-xs font-mono">{timeDisplay.offsetStr}</span>
            </div>
            <h3 className="text-base font-bold text-[#172033] dark:text-white mt-0.5 flex items-center space-x-2">
              <span>48-Hour Flood Progression Time Scrubber</span>
            </h3>
          </div>
        </div>

        {/* Live Scrubber Telemetry Summary Pills */}
        <div className="flex items-center space-x-3 text-xs bg-[#F8FAFC] dark:bg-[#1B2A40] px-3.5 py-2 rounded-xl border border-[#D8E0EA] dark:border-[#334155] self-start md:self-auto font-mono">
          <div>
            <span className="text-[#64748B] dark:text-slate-200 text-[10px] block font-bold">SCRUBBED TIMESTAMP</span>
            <span className="text-[#172033] dark:text-white font-bold">{timeDisplay.label}</span>
          </div>
          <div className="h-6 w-px bg-slate-300 dark:bg-slate-700" />
          <div>
            <span className="text-[#64748B] dark:text-slate-200 text-[10px] block font-bold">AVG DEPTH</span>
            <span className="text-blue-600 dark:text-cyan-300 font-bold">{avgDepth}m</span>
          </div>
          <div className="h-6 w-px bg-slate-300 dark:bg-slate-700" />
          <div>
            <span className="text-[#64748B] dark:text-slate-200 text-[10px] block font-bold">INUNDATED ZONES</span>
            <span className={inundatedCount > 0 ? 'text-red-600 dark:text-red-400 font-bold' : 'text-emerald-600 dark:text-emerald-300 font-bold'}>
              {inundatedCount} / {state.zones.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Interactive Slider Track */}
      <div className="space-y-2 relative bg-[#F8FAFC] dark:bg-[#1B2A40] p-4 rounded-xl border border-[#D8E0EA] dark:border-[#334155]">
        {/* Scrubber Range Input */}
        <div className="relative flex items-center">
          <input
            type="range"
            min="0"
            max="48"
            step="1"
            value={currentHourIndex}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          />
        </div>

        {/* Timeline Ticks & Labels */}
        <div className="flex justify-between items-center text-[11px] text-[#475569] dark:text-white pt-1 font-mono font-medium">
          <button
            onClick={() => jumpToTime(0)}
            className={`hover:text-blue-600 cursor-pointer transition ${currentHourIndex === 0 ? 'text-blue-600 dark:text-blue-300 font-bold underline' : 'dark:text-slate-200'}`}
          >
            T-24h (Start)
          </button>
          <button
            onClick={() => jumpToTime(12)}
            className={`hover:text-blue-600 cursor-pointer transition ${currentHourIndex === 12 ? 'text-blue-600 dark:text-blue-300 font-bold underline' : 'dark:text-slate-200'}`}
          >
            T-12h
          </button>
          <button
            onClick={() => jumpToTime(24)}
            className={`px-2.5 py-1 rounded font-bold cursor-pointer border transition ${
              currentHourIndex === 24
                ? 'bg-[#2563EB] text-white border-blue-600 shadow-sm ring-2 ring-blue-400/50'
                : 'bg-white dark:bg-[#111C2E] text-blue-600 dark:text-blue-300 border-blue-300 dark:border-blue-800 hover:bg-slate-50'
            }`}
          >
            NOW (T=0)
          </button>
          <button
            onClick={() => jumpToTime(32)}
            className={`hover:text-rose-600 cursor-pointer transition ${
              currentHourIndex === 32 ? 'text-rose-600 dark:text-rose-400 font-bold underline' : 'text-amber-700 dark:text-amber-300 font-bold'
            }`}
          >
            T+8h (Peak Crest)
          </button>
          <button
            onClick={() => jumpToTime(36)}
            className={`hover:text-blue-600 cursor-pointer transition ${currentHourIndex === 36 ? 'text-blue-600 dark:text-blue-300 font-bold underline' : 'dark:text-slate-200'}`}
          >
            T+12h
          </button>
          <button
            onClick={() => jumpToTime(48)}
            className={`hover:text-blue-600 cursor-pointer transition ${currentHourIndex === 48 ? 'text-blue-600 dark:text-blue-300 font-bold underline' : 'dark:text-slate-200'}`}
          >
            T+24h (End)
          </button>
        </div>
      </div>

      {/* Playback Controls & Speed Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs pt-1">
        {/* Playback Action Buttons */}
        <div className="flex items-center space-x-2">
          {/* Step Back (-2h) */}
          <button
            onClick={() => handleSliderChange(Math.max(0, currentHourIndex - 2))}
            className="p-2 rounded-xl bg-white dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shadow-sm"
            title="Step Back 2 Hours"
          >
            <Rewind className="w-4 h-4" />
          </button>

          {/* Main Play / Pause Button */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`h-10 px-4 rounded-xl font-bold flex items-center space-x-2 shadow-sm cursor-pointer transition ${
              isPlaying
                ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 font-black'
                : 'bg-[#2563EB] hover:bg-blue-700 text-white shadow-blue-500/20'
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            <span>{isPlaying ? 'Pause Playback' : 'Play 48H Simulation'}</span>
          </button>

          {/* Step Forward (+2h) */}
          <button
            onClick={() => handleSliderChange(Math.min(48, currentHourIndex + 2))}
            className="p-2 rounded-xl bg-white dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] text-[#172033] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shadow-sm"
            title="Step Forward 2 Hours"
          >
            <FastForward className="w-4 h-4" />
          </button>

          {/* Reset to NOW (Hour 24) */}
          <button
            onClick={() => jumpToTime(24)}
            className="h-10 px-3 rounded-xl bg-white dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] text-[#475569] dark:text-slate-300 hover:text-blue-600 hover:border-blue-400 flex items-center space-x-1.5 transition cursor-pointer shadow-sm"
            title="Reset to Present (NOW)"
          >
            <RotateCcw className="w-3.5 h-3.5 text-blue-500" />
            <span>Reset (NOW)</span>
          </button>
        </div>

        {/* Speed Selection Dropdown (1x, 2x, 5x) */}
        <div className="flex items-center space-x-2 bg-[#F8FAFC] dark:bg-[#1B2A40] px-3.5 py-1.5 rounded-xl border border-[#D8E0EA] dark:border-[#334155] text-[11px] font-mono">
          <Sliders className="w-3.5 h-3.5 text-blue-500" />
          <span className="text-[#475569] dark:text-slate-300 font-bold">Speed:</span>
          <select
            value={playbackSpeed}
            onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
            className="bg-white dark:bg-[#111C2E] text-[#172033] dark:text-white font-bold px-2 py-1 rounded-lg border border-[#D8E0EA] dark:border-[#334155] focus:outline-none focus:border-blue-500 cursor-pointer text-xs"
          >
            <option value={1} className="bg-white dark:bg-[#111C2E] text-[#172033] dark:text-white font-mono">1x (Normal)</option>
            <option value={2} className="bg-white dark:bg-[#111C2E] text-[#172033] dark:text-white font-mono">2x (Fast)</option>
            <option value={5} className="bg-white dark:bg-[#111C2E] text-[#172033] dark:text-white font-mono">5x (Ultra)</option>
          </select>

          {/* Speed Quick-Toggle Pills */}
          <div className="hidden sm:flex items-center space-x-1 ml-1 border-l border-slate-300 dark:border-slate-700 pl-2">
            {[1, 2, 5].map((spd) => (
              <button
                key={spd}
                onClick={() => setPlaybackSpeed(spd)}
                className={`px-2 py-0.5 rounded-md font-bold transition cursor-pointer text-[10px] ${
                  playbackSpeed === spd
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-[#475569] dark:text-slate-400 hover:text-[#172033] dark:hover:text-white'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
