import React, { useState } from 'react';
import { SimulationResult, HazardType } from '../types';
import { Zap, Play, AlertTriangle, Building, DollarSign, Users, ShieldAlert, CheckCircle2, Flame, Wind, Waves, Mountain } from 'lucide-react';

interface ScenarioSimulatorProps {
  onRunSimulation: (params: {
    disasterType: HazardType;
    location: string;
    magnitudeOrIntensity: string;
    environmentalConditions: string;
    populationDensity: 'Sparse' | 'Moderate' | 'Dense Urban' | 'Mega City';
  }) => Promise<SimulationResult | null>;
  currentSimulation: SimulationResult | null;
  loading: boolean;
}

export const ScenarioSimulator: React.FC<ScenarioSimulatorProps> = ({
  onRunSimulation,
  currentSimulation,
  loading
}) => {
  const [disasterType, setDisasterType] = useState<HazardType>('flood');
  const [location, setLocation] = useState('Wayanad Chooralmala & Mundakkai (Kerala, India)');
  const [magnitude, setMagnitude] = useState('Extreme Cloudburst (380mm/24h, River Stage 8.45m)');
  const [conditions, setConditions] = useState('High Slope Saturation 96%, Western Ghats Catchment Overflow');
  const [density, setDensity] = useState<'Sparse' | 'Moderate' | 'Dense Urban' | 'Mega City'>('Dense Urban');
  const [activeHourIndex, setActiveHourIndex] = useState<number>(0);

  const presets = [
    {
      title: 'Wayanad Cloudburst Landslide & Flash Flood',
      type: 'flood' as HazardType,
      loc: 'Wayanad Chooralmala & Mundakkai (Kerala)',
      mag: '380mm/24h Cloudburst & River Stage Breach (8.45m)',
      cond: 'Slope Saturation 96%, Rapid Hydrograph Surge',
      pop: 'Dense Urban' as const
    },
    {
      title: 'Chennai Monsoon Urban Basin Inundation',
      type: 'flood' as HazardType,
      loc: 'Velachery & Adyar Basin, Chennai (Tamil Nadu)',
      mag: '320mm Monsoon Cloudburst & High Tide Canal Lock',
      cond: 'Sea Backwater Coincidence, Drainage Overload',
      pop: 'Mega City' as const
    },
    {
      title: 'Guwahati Brahmaputra Valley River Overflow',
      type: 'flood' as HazardType,
      loc: 'Guwahati & Kaziranga Basin (Assam)',
      mag: '420mm Basin Rainfall, River 1.8m Above Danger',
      cond: 'Soil Absorption Limit Reached (98%)',
      pop: 'Dense Urban' as const
    }
  ];

  const handleApplyPreset = (p: typeof presets[0]) => {
    setDisasterType(p.type);
    setLocation(p.loc);
    setMagnitude(p.mag);
    setConditions(p.cond);
    setDensity(p.pop);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRunSimulation({
      disasterType,
      location,
      magnitudeOrIntensity: magnitude,
      environmentalConditions: conditions,
      populationDensity: density
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Scenario Control Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-indigo-950/80 text-indigo-400 border border-indigo-800 text-xs px-3 py-1 rounded-full font-mono mb-3">
            <Zap className="w-3.5 h-3.5" />
            <span>CRISIS MODELING LAB & "WHAT-IF" SIMULATOR</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Catastrophic Event Impact & Response Simulation
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Simulate hour-by-hour disaster propagation, cascading infrastructure collapses, population exposure, and response mitigation.
          </p>
        </div>

        {/* Preset Cards Quick Selection */}
        <div className="mt-4 pt-4 border-t border-slate-800">
          <span className="text-xs text-slate-400 font-medium block mb-2">Simulate Pre-built Disaster Scenarios:</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {presets.map((p, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="text-left p-2.5 bg-slate-950 hover:bg-slate-800 border border-slate-800/80 hover:border-indigo-500 rounded-xl transition cursor-pointer"
              >
                <div className="text-xs font-bold text-slate-200">{p.title}</div>
                <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1">{p.loc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Hazard Type
              </label>
              <select
                value={disasterType}
                onChange={(e) => setDisasterType(e.target.value as HazardType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="earthquake">Earthquake</option>
                <option value="hurricane">Hurricane / Typhoon</option>
                <option value="flood">Flood / Inundation</option>
                <option value="wildfire">Wildfire</option>
                <option value="volcano">Volcano</option>
                <option value="tsunami">Tsunami</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Target Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Disaster Magnitude / Scale
              </label>
              <input
                type="text"
                value={magnitude}
                onChange={(e) => setMagnitude(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Population Density
              </label>
              <select
                value={density}
                onChange={(e) => setDensity(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="Sparse">Sparse Rural</option>
                <option value="Moderate">Suburban / Moderate</option>
                <option value="Dense Urban">Dense Urban City</option>
                <option value="Mega City">Mega City Corridor</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-800">
            <div className="flex-1 mr-4">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Environmental & Initial Conditions
              </label>
              <input
                type="text"
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-950 flex items-center space-x-2 cursor-pointer transition disabled:opacity-50 shrink-0 self-end"
            >
              <Play className="w-4 h-4 fill-current text-white" />
              <span>{loading ? 'Simulating Physics...' : 'Run Crisis Simulation'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Simulation Results Display */}
      {currentSimulation ? (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center space-x-4 shadow-lg">
              <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-red-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-mono uppercase">Severity Index</div>
                <div className="text-xl font-bold font-mono text-red-400">
                  {currentSimulation.severityIndex} / 100
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center space-x-4 shadow-lg">
              <div className="p-3 bg-amber-950/60 border border-amber-800 rounded-xl text-amber-400">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-mono uppercase">Est. Economic Loss</div>
                <div className="text-lg font-bold font-mono text-amber-300">
                  {currentSimulation.estimatedEconomicImpactUSD}
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center space-x-4 shadow-lg">
              <div className="p-3 bg-blue-950/60 border border-blue-800 rounded-xl text-blue-400">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs text-slate-400 font-mono uppercase">Casualty Risk Exposure</div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">
                  {currentSimulation.estimatedCasualtyRisk}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Timeline Stepper */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white mb-4">
              Chronological Disaster Progression Timeline
            </h3>

            {/* Timeline hour selector tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">
              {currentSimulation.timeline.map((step, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveHourIndex(idx)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    activeHourIndex === idx
                      ? 'bg-indigo-950 border-indigo-500 ring-1 ring-indigo-500/50'
                      : 'bg-slate-950 border-slate-800 hover:bg-slate-800'
                  }`}
                >
                  <div className="text-[10px] font-mono text-indigo-400 font-semibold uppercase">{step.phase}</div>
                  <div className="text-xs font-bold text-slate-200 mt-1 line-clamp-1">{step.title}</div>
                </button>
              ))}
            </div>

            {/* Active Step Details */}
            {currentSimulation.timeline[activeHourIndex] && (
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs font-mono font-bold text-indigo-400 uppercase">
                      {currentSimulation.timeline[activeHourIndex].phase}
                    </span>
                    <h4 className="text-lg font-bold text-white mt-0.5">
                      {currentSimulation.timeline[activeHourIndex].title}
                    </h4>
                  </div>
                  <span className="bg-red-950 text-red-300 border border-red-800 text-xs font-mono px-3 py-1 rounded-full font-semibold">
                    {currentSimulation.timeline[activeHourIndex].emergencyResponseLevel}
                  </span>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  {currentSimulation.timeline[activeHourIndex].description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2">
                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Affected Population Estimate</span>
                    <span className="font-mono font-bold text-amber-400 text-sm">
                      {currentSimulation.timeline[activeHourIndex].affectedPopulationEstimate.toLocaleString()} People
                    </span>
                  </div>

                  <div className="bg-slate-900 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Infrastructure Status</span>
                    <span className="font-mono font-bold text-cyan-400 text-sm">
                      {currentSimulation.timeline[activeHourIndex].criticalInfrastructureStatus}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-slate-400 block mb-1">Active Hazards in this Phase:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {currentSimulation.timeline[activeHourIndex].keyHazardsPresent.map((kh, i) => (
                      <span key={i} className="text-xs bg-slate-900 text-slate-300 border border-slate-700 px-2.5 py-1 rounded-lg">
                        {kh}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Digital Twin Spatial Water Depth Map & XAI Explanation */}
          {currentSimulation.digitalTwinWaterDepthMap && (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
                <Waves className="w-5 h-5 text-cyan-400" />
                <span>Digital Twin Zone-by-Zone Water Inundation Profile</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {currentSimulation.digitalTwinWaterDepthMap.map((cell, idx) => (
                  <div key={idx} className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-slate-200">
                      <span>{cell.zone}</span>
                      <span className="text-cyan-400 font-mono">{cell.status}</span>
                    </div>
                    <div className="text-slate-400 font-mono">
                      Water Depth: <span className="text-amber-400 font-bold">{cell.depthMeters} m</span>
                    </div>
                  </div>
                ))}
              </div>

              {currentSimulation.xaiExplanation && (
                <div className="p-4 bg-indigo-950/40 border border-indigo-800/80 rounded-xl text-xs space-y-1">
                  <span className="font-bold text-indigo-300 font-mono uppercase tracking-wider block text-[10px]">XAI Simulation Rationale</span>
                  <p className="text-indigo-200 leading-relaxed">{currentSimulation.xaiExplanation}</p>
                </div>
              )}
            </div>
          )}

          {/* Infrastructure Failure & Mitigation Strategy Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-sm font-bold text-red-400 flex items-center space-x-2 mb-3 pb-2 border-b border-slate-800">
                <AlertTriangle className="w-4 h-4" />
                <span>Critical Infrastructure Failure Points</span>
              </h3>
              <ul className="space-y-2">
                {currentSimulation.criticalFailurePoints.map((fp, i) => (
                  <li key={i} className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-start space-x-2">
                    <span className="text-red-400 font-bold">•</span>
                    <span>{fp}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
              <h3 className="text-sm font-bold text-emerald-400 flex items-center space-x-2 mb-3 pb-2 border-b border-slate-800">
                <CheckCircle2 className="w-4 h-4" />
                <span>AI Mitigation & Resilience Plan</span>
              </h3>
              <ul className="space-y-2">
                {currentSimulation.mitigationStrategy.map((ms, i) => (
                  <li key={i} className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex items-start space-x-2">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{ms}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-3">
          <Zap className="w-10 h-10 text-indigo-500 mx-auto opacity-80" />
          <p className="text-sm font-medium text-slate-200">No Simulation Executed</p>
          <p className="text-xs max-w-md mx-auto">
            Configure a custom or pre-built disaster scenario above and click "Run Crisis Simulation" to generate an impact timeline.
          </p>
        </div>
      )}
    </div>
  );
};
