import React, { useState } from 'react';
import { ShieldAlert, CheckSquare, Square, Volume2, Copy, Check, MapPin, Radio, Compass, RefreshCw } from 'lucide-react';
import { HazardType } from '../types';
import { LocalEmergencyServices } from './LocalEmergencyServices';
import { copyToClipboard as safeCopyToClipboard } from '../utils/clipboard';

interface EvacuationPlanResult {
  location: string;
  hazardType: string;
  shelterRadiusKm: number;
  urgentSteps: string[];
  supplyChecklist: string[];
  broadcastMessages: {
    en: string;
    es: string;
    local: string;
  };
}

export const EvacuationPlanner: React.FC = () => {
  const [location, setLocation] = useState('Wayanad Chooralmala Sector (Kerala, India)');
  const [hazardType, setHazardType] = useState<HazardType>('flood');
  const [severity, setSeverity] = useState('Critical');
  const [specialNeeds, setSpecialNeeds] = useState('High slope residential zones, river catchment villages, and tea estate workers');
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<EvacuationPlanResult | null>({
    location: 'Wayanad Chooralmala Sector (Kerala, India)',
    hazardType: 'flood',
    shelterRadiusKm: 3.2,
    urgentSteps: [
      'Immediately move away from Iruvaipuzha riverbank and steep Western Ghats slopes towards Meppadi high-ground relief camp.',
      'Turn off home main LPG gas valves and main electrical circuit breakers before moving to higher elevation.',
      'Carry 72-hour emergency go-bag and move on foot via dry ridge bypass corridors. Do not cross submerged bridges.'
    ],
    supplyChecklist: [
      '3 Liters drinking water per person per day (3-day minimum supply)',
      'Non-perishable high-calorie food & dry energy rations',
      'Battery-powered/Hand-crank emergency radio & LED headlamps',
      'First Aid Kit with trauma bandages, antiseptic wipes, & prescription medications',
      '20,000mAh portable power bank with USB cables for emergency communication',
      'Waterproof container with Aadhaar cards, ration cards, cash, & land papers',
      'Heavy-duty boots & waterproof rain jackets'
    ],
    broadcastMessages: {
      en: 'EMERGENCY BROADCAST: Extreme cloudburst and river surge detected for Wayanad Chooralmala and Mundakkai. Evacuate immediately to Meppadi High Ground Relief Camp.',
      es: 'TRANSMISIÓN DE EMERGENCIA: Inundación crítica y riesgo de desprendimiento en Wayanad. Evacúe de inmediato a las zonas altas de Meppadi.',
      local: 'അടിയന്തര സന്ദേശം: വയനാട് ചൂരൽമല, മുണ്ടക്കൈ മേഖലകളിൽ കനത്ത മഴയും ഉരുൾപൊട്ടൽ സാധ്യതയും. ഉടൻ തന്നെ മേപ്പാടി ദുരിതാശ്വാസ ക്യാമ്പിലേക്ക് മാറുക.'
    }
  });

  const [checkedSupplies, setCheckedSupplies] = useState<{ [key: number]: boolean }>({});
  const [copiedLang, setCopiedLang] = useState<string | null>(null);

  const toggleCheck = (idx: number) => {
    setCheckedSupplies(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleGeneratePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/evacuation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location, hazardType, severity, specialNeeds })
      });
      const data = await res.json();
      setPlan(data);
      setCheckedSupplies({});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const copyToClipboard = (text: string, langKey: string) => {
    safeCopyToClipboard(text).then(success => {
      if (success) {
        setCopiedLang(langKey);
        setTimeout(() => setCopiedLang(null), 2000);
      }
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 p-6 rounded-2xl border border-slate-800 shadow-xl">
        <div className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-mono mb-3">
            <Compass className="w-3.5 h-3.5" />
            <span>AI EVACUATION & EMERGENCY BROADCAST ENGINE</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Emergency Evacuation Directive & Supply Kit
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Generate custom emergency protocols, high-ground shelter routes, survival go-bag checklists, and multi-language public warning broadcasts.
          </p>
        </div>

        {/* Input Form */}
        <form onSubmit={handleGeneratePlan} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Target Evacuation Zone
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
                Hazard Class
              </label>
              <select
                value={hazardType}
                onChange={(e) => setHazardType(e.target.value as HazardType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              >
                <option value="earthquake">Earthquake / Tsunami</option>
                <option value="hurricane">Hurricane / Typhoon</option>
                <option value="flood">Flash Flood</option>
                <option value="wildfire">Wildfire</option>
                <option value="volcano">Volcano</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Special Demographics / Facilities
              </label>
              <input
                type="text"
                value={specialNeeds}
                onChange={(e) => setSpecialNeeds(e.target.value)}
                placeholder="e.g. Elderly, Hospitals, Schools"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-950 flex items-center space-x-2 cursor-pointer transition disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin text-white" /> : <ShieldAlert className="w-4 h-4" />}
              <span>{loading ? 'Generating Directives...' : 'Generate AI Evacuation Protocol'}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Plan Output */}
      {plan && (
        <div className="space-y-6">
          {/* Urgent Protocol Steps */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4">
              <ShieldAlert className="w-5 h-5 text-emerald-400" />
              <span>Urgent Action Protocol: {plan.location}</span>
            </h3>

            <div className="space-y-3">
              {plan.urgentSteps.map((step, i) => (
                <div key={i} className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-start space-x-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center justify-center font-mono font-bold text-xs shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Survival Kit Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <CheckSquare className="w-5 h-5 text-cyan-400" />
                <span>72-Hour Survival Go-Bag Checklist</span>
              </h3>
              <span className="text-xs font-mono text-cyan-400 font-bold">
                {Object.values(checkedSupplies).filter(Boolean).length} / {plan.supplyChecklist.length} Items Ready
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {plan.supplyChecklist.map((item, idx) => {
                const isChecked = checkedSupplies[idx];
                return (
                  <div
                    key={idx}
                    onClick={() => toggleCheck(idx)}
                    className={`p-3 rounded-xl border transition cursor-pointer flex items-center space-x-3 ${
                      isChecked
                        ? 'bg-slate-950 border-emerald-500/80 text-emerald-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-500 shrink-0" />
                    )}
                    <span className={`text-xs ${isChecked ? 'line-through text-slate-400' : 'font-medium'}`}>
                      {item}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Multilingual Emergency Public Broadcast Cards */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center space-x-2 mb-4">
              <Radio className="w-5 h-5 text-red-400" />
              <span>Multilingual Emergency Broadcast Generator</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'English Broadcast', key: 'en', text: plan.broadcastMessages.en },
                { label: 'Spanish Broadcast', key: 'es', text: plan.broadcastMessages.es },
                { label: 'Local Region Broadcast', key: 'local', text: plan.broadcastMessages.local }
              ].map((b) => (
                <div key={b.key} className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">
                      {b.label}
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed bg-slate-900/80 p-3 rounded-lg border border-slate-800">
                      "{b.text}"
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                    <button
                      onClick={() => speakMessage(b.text)}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs py-1.5 rounded-lg flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Play Audio</span>
                    </button>
                    <button
                      onClick={() => copyToClipboard(b.text, b.key)}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs px-3 py-1.5 rounded-lg flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      {copiedLang === b.key ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Local Emergency Services Quick Reference List */}
      <LocalEmergencyServices />
    </div>
  );
};
