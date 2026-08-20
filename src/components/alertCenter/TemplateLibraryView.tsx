import React, { useState } from 'react';
import {
  FileText,
  Search,
  Check,
  Copy,
  Sparkles,
  ArrowRight,
  Filter,
  Flame,
  Waves,
  Mountain,
  Wind,
  Radio,
  Building2,
  ShieldAlert,
  Droplet,
  Activity,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { AlertTemplate, DisasterCategory, AlertStage } from '../../types/alertEngine';
import { DISASTER_TEMPLATES } from '../../data/alertTemplatesData';
import { copyToClipboard } from '../../utils/clipboard';

interface TemplateLibraryViewProps {
  onSelectTemplate: (template: AlertTemplate) => void;
}

const CATEGORY_ITEMS: Array<{ id: DisasterCategory; label: string; icon: any; color: string }> = [
  { id: 'flood', label: '1. Flood', icon: Waves, color: 'text-cyan-400 bg-cyan-950/60 border-cyan-700' },
  { id: 'cyclone', label: '2. Cyclone', icon: Wind, color: 'text-blue-400 bg-blue-950/60 border-blue-700' },
  { id: 'earthquake', label: '3. Earthquake', icon: Activity, color: 'text-amber-400 bg-amber-950/60 border-amber-700' },
  { id: 'landslide', label: '4. Landslide', icon: Mountain, color: 'text-orange-400 bg-orange-950/60 border-orange-700' },
  { id: 'forest_fire', label: '5. Forest Fire', icon: Flame, color: 'text-red-400 bg-red-950/60 border-red-700' },
  { id: 'heavy_rain', label: '6. Heavy Rain', icon: Droplet, color: 'text-sky-400 bg-sky-950/60 border-sky-700' },
  { id: 'industrial_accident', label: '7. Hazmat / Industrial', icon: Zap, color: 'text-purple-400 bg-purple-950/60 border-purple-700' },
  { id: 'urban_flood', label: '8. Urban Flood', icon: Building2, color: 'text-teal-400 bg-teal-950/60 border-teal-700' },
  { id: 'dam_release', label: '9. Dam Release', icon: Waves, color: 'text-rose-400 bg-rose-950/60 border-rose-700' },
  { id: 'tsunami', label: '10. Tsunami', icon: Waves, color: 'text-indigo-400 bg-indigo-950/60 border-indigo-700' }
];

const STAGE_ITEMS: Array<{ id: AlertStage | 'all'; label: string }> = [
  { id: 'all', label: 'All Stages' },
  { id: 'warning', label: 'Warning' },
  { id: 'evacuation', label: 'Evacuation' },
  { id: 'shelter', label: 'Shelter' },
  { id: 'medical', label: 'Medical' },
  { id: 'rescue', label: 'Rescue' },
  { id: 'recovery', label: 'Recovery' }
];

export const TemplateLibraryView: React.FC<TemplateLibraryViewProps> = ({ onSelectTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState<DisasterCategory>('flood');
  const [selectedStage, setSelectedStage] = useState<AlertStage | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredTemplates = DISASTER_TEMPLATES.filter(tmpl => {
    const matchesCategory = tmpl.category === selectedCategory;
    const matchesStage = selectedStage === 'all' || tmpl.stage === selectedStage;
    const matchesSearch =
      tmpl.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.fullTemplate.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tmpl.keywords.some(k => k.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesStage && matchesSearch;
  });

  const handleCopy = (id: string, text: string) => {
    copyToClipboard(text).then(success => {
      if (success) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Category Grid Pills (10 Categories) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
            10 Standardized Disaster Categories (NDMA / SDMA Compliant):
          </span>
          <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full">
            Zero Hallucination Templates
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 font-mono text-xs">
          {CATEGORY_ITEMS.map(cat => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`p-2.5 rounded-xl border flex items-center space-x-2 transition cursor-pointer text-left ${
                  isSelected
                    ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-600/30 font-bold'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-cyan-400'}`} />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Filters & Search Bar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs shadow-xl">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search templates or keywords..."
            className="bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-3 py-2 w-full focus:outline-none focus:border-cyan-500 text-xs"
          />
        </div>

        {/* Stage Filter Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto no-scrollbar">
          <span className="text-slate-400 text-xs mr-1 hidden sm:inline">Stage:</span>
          {STAGE_ITEMS.map(stage => (
            <button
              key={stage.id}
              onClick={() => setSelectedStage(stage.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer uppercase ${
                selectedStage === stage.id
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-600 shadow-sm'
                  : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
              }`}
            >
              {stage.label}
            </button>
          ))}
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredTemplates.length === 0 ? (
          <div className="col-span-full bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-2">
            <p className="text-slate-400 font-mono text-sm">No templates match the selected filter criteria.</p>
            <button
              onClick={() => { setSelectedStage('all'); setSearchQuery(''); }}
              className="text-xs text-cyan-400 underline font-mono cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filteredTemplates.map(tmpl => {
            const isCopied = copiedId === tmpl.id;

            return (
              <div
                key={tmpl.id}
                className="bg-slate-900/90 border border-slate-800 hover:border-cyan-800 rounded-2xl p-5 shadow-xl space-y-3 flex flex-col justify-between transition-all group"
              >
                <div className="space-y-2.5">
                  {/* Top Metadata */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${
                          tmpl.severity === 'CRITICAL'
                            ? 'bg-red-950 text-red-300 border-red-700'
                            : tmpl.severity === 'HIGH'
                            ? 'bg-orange-950 text-orange-300 border-orange-700'
                            : 'bg-amber-950 text-amber-300 border-amber-700'
                        }`}>
                          {tmpl.severity}
                        </span>
                        <span className="text-[10px] font-mono bg-slate-950 text-cyan-300 border border-slate-800 px-2 py-0.5 rounded uppercase font-bold">
                          STAGE: {tmpl.stage}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">
                          {tmpl.urgency} Urgency
                        </span>
                      </div>
                      <h4 className="font-extrabold text-white text-sm group-hover:text-cyan-300 transition">
                        {tmpl.title}
                      </h4>
                    </div>

                    <button
                      onClick={() => handleCopy(tmpl.id, tmpl.fullTemplate)}
                      className="bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 p-1.5 rounded-lg transition cursor-pointer shrink-0"
                      title="Copy template payload"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Template Text Preview Box */}
                  <div className="bg-slate-950 border border-slate-800/90 rounded-xl p-3 font-mono text-[11px] text-slate-300 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                    {tmpl.fullTemplate}
                  </div>

                  {/* Target Audience & Keywords */}
                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-400">
                    <span className="text-slate-500">Audience:</span>
                    <span className="text-slate-300 font-semibold">{tmpl.targetAudience}</span>
                  </div>
                </div>

                {/* Bottom Action */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-[10px] font-mono text-slate-500">
                    ID: {tmpl.id}
                  </div>

                  <button
                    onClick={() => onSelectTemplate(tmpl)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black text-xs font-mono px-3.5 py-1.5 rounded-lg flex items-center space-x-1.5 shadow-lg shadow-cyan-600/20 cursor-pointer transition"
                  >
                    <span>LOAD INTO BROADCAST</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
