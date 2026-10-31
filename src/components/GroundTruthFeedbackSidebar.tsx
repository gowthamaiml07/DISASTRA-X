import React, { useState } from 'react';
import {
  MessageSquarePlus,
  Send,
  CheckCircle2,
  ChevronLeft,
  X,
  MapPin,
  AlertTriangle,
  Waves,
  ShieldCheck,
  Ban
} from 'lucide-react';
import { DigitalTwinState } from '../types';

export interface SimpleFeedbackReport {
  id: string;
  zoneId: string;
  zoneName: string;
  condition: string;
  conditionLevel: 'safe' | 'moderate' | 'severe' | 'critical';
  notes: string;
  timestamp: string;
}

interface Props {
  digitalTwinState: DigitalTwinState;
  onUpdateDigitalTwinState: (newState: DigitalTwinState) => void;
  isOpen?: boolean;
  onToggleOpen?: () => void;
}

const CONDITION_OPTIONS: Array<{
  label: string;
  value: string;
  level: 'safe' | 'moderate' | 'severe' | 'critical';
  icon: any;
  color: string;
  borderActive: string;
  bgActive: string;
}> = [
  {
    label: 'Normal / Safe',
    value: 'Normal / Safe',
    level: 'safe',
    icon: ShieldCheck,
    color: 'text-emerald-600 dark:text-emerald-400',
    borderActive: 'border-emerald-500 dark:border-emerald-500',
    bgActive: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
  },
  {
    label: 'Water Rising',
    value: 'Water Rising',
    level: 'moderate',
    icon: Waves,
    color: 'text-amber-600 dark:text-amber-400',
    borderActive: 'border-amber-500 dark:border-amber-500',
    bgActive: 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
  },
  {
    label: 'Severe Inundation',
    value: 'Severe Inundation',
    level: 'severe',
    icon: AlertTriangle,
    color: 'text-orange-600 dark:text-orange-400',
    borderActive: 'border-orange-500 dark:border-orange-500',
    bgActive: 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300'
  },
  {
    label: 'Road / Access Blocked',
    value: 'Road / Access Blocked',
    level: 'critical',
    icon: Ban,
    color: 'text-red-600 dark:text-red-400',
    borderActive: 'border-red-500 dark:border-red-500',
    bgActive: 'bg-red-50 dark:bg-red-950/60 text-red-800 dark:text-red-300'
  }
];

export const GroundTruthFeedbackSidebar: React.FC<Props> = ({
  digitalTwinState,
  onUpdateDigitalTwinState,
  isOpen: externalIsOpen,
  onToggleOpen
}) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;
  const toggleSidebar = onToggleOpen || (() => setInternalIsOpen(!internalIsOpen));

  // Simple Form State
  const [selectedZoneId, setSelectedZoneId] = useState<string>(digitalTwinState.zones[0]?.id || '1');
  const [selectedCondition, setSelectedCondition] = useState<string>('Water Rising');
  const [notes, setNotes] = useState<string>('Water level rising quickly on low-lying street. Need local sandbags.');
  const [submitSuccessNotice, setSubmitSuccessNotice] = useState<string | null>(null);

  // Simplified Feedback Audit History
  const [reports, setReports] = useState<SimpleFeedbackReport[]>([
    {
      id: 'fb-101',
      zoneId: '2',
      zoneName: 'Chooralmala Bridge',
      condition: 'Severe Inundation',
      conditionLevel: 'severe',
      notes: 'Water overflowing over pavement edge. Pedestrians advised to avoid.',
      timestamp: '15 mins ago'
    },
    {
      id: 'fb-102',
      zoneId: '3',
      zoneName: 'Meppadi Sector',
      condition: 'Water Rising',
      conditionLevel: 'moderate',
      notes: 'Culvert drainage slow, minor pooling on side access road.',
      timestamp: '30 mins ago'
    }
  ]);

  const targetZone = digitalTwinState.zones.find((z) => z.id === selectedZoneId) || digitalTwinState.zones[0];

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedOption = CONDITION_OPTIONS.find(c => c.value === selectedCondition) || CONDITION_OPTIONS[1];

    const newReport: SimpleFeedbackReport = {
      id: `fb-${Date.now().toString().slice(-4)}`,
      zoneId: targetZone.id,
      zoneName: targetZone.name,
      condition: selectedCondition,
      conditionLevel: selectedOption.level,
      notes: notes.trim() || 'Field condition update logged.',
      timestamp: 'Just now'
    };

    setReports([newReport, ...reports]);

    // Update Digital Twin State smoothly based on selected condition
    const updatedZones = digitalTwinState.zones.map((z) => {
      if (z.id === targetZone.id) {
        let newDepth = z.currentWaterDepthMeters;
        let newRisk = z.riskLevel;
        let newStatus = z.status;

        if (selectedOption.level === 'safe') {
          newDepth = Math.max(0.2, Number((z.currentWaterDepthMeters * 0.7).toFixed(2)));
          newRisk = 'moderate';
          newStatus = 'safe';
        } else if (selectedOption.level === 'moderate') {
          newDepth = Math.max(0.8, z.currentWaterDepthMeters);
          newRisk = 'moderate';
          newStatus = 'at_risk';
        } else if (selectedOption.level === 'severe') {
          newDepth = Math.max(1.6, z.currentWaterDepthMeters + 0.3);
          newRisk = 'severe';
          newStatus = 'inundated';
        } else if (selectedOption.level === 'critical') {
          newDepth = Math.max(2.2, z.currentWaterDepthMeters + 0.5);
          newRisk = 'critical';
          newStatus = 'inundated';
        }

        return {
          ...z,
          currentWaterDepthMeters: Number(newDepth.toFixed(2)),
          riskLevel: newRisk,
          status: newStatus
        };
      }
      return z;
    });

    onUpdateDigitalTwinState({
      ...digitalTwinState,
      zones: updatedZones
    });

    setSubmitSuccessNotice(`✓ Feedback logged for ${targetZone.name}! Map updated.`);
    setNotes('');
    setTimeout(() => setSubmitSuccessNotice(null), 4000);
  };

  return (
    <>
      {/* Sidebar Drawer Container */}
      <div
        className={`fixed top-0 right-0 h-full w-80 sm:w-96 bg-white/95 dark:bg-[#111C2E]/95 backdrop-blur-xl border-l border-[#D8E0EA] dark:border-[#334155] shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col font-sans ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="p-4 bg-[#F8FAFC] dark:bg-[#1B2A40] border-b border-[#D8E0EA] dark:border-[#334155] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-blue-50 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800 rounded-xl">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172033] dark:text-[#F1F5F9]">Zone Feedback</h3>
              <p className="text-xs text-[#475569] dark:text-[#CBD5E1]">Share live ground observations</p>
            </div>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1.5 text-[#475569] dark:text-[#CBD5E1] hover:text-[#172033] dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition cursor-pointer"
            title="Close Drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
          {submitSuccessNotice && (
            <div className="bg-emerald-50 dark:bg-emerald-950/90 border border-emerald-300 dark:border-emerald-600 text-emerald-800 dark:text-emerald-200 p-3 rounded-xl space-y-1 animate-in fade-in">
              <div className="flex items-center space-x-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>FEEDBACK RECORDED</span>
              </div>
              <p className="text-xs leading-relaxed">{submitSuccessNotice}</p>
            </div>
          )}

          {/* Simple Form */}
          <form onSubmit={handleSubmitFeedback} className="space-y-4">
            
            {/* Zone Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172033] dark:text-[#F1F5F9] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Select Sector / Zone</span>
              </label>
              <select
                value={selectedZoneId}
                onChange={(e) => setSelectedZoneId(e.target.value)}
                className="w-full bg-[#F8FAFC] dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] focus:border-blue-500 text-[#172033] dark:text-[#F1F5F9] px-3 py-2.5 rounded-xl text-xs focus:outline-none cursor-pointer"
              >
                {digitalTwinState.zones.map((zone) => (
                  <option key={zone.id} value={zone.id}>
                    {zone.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition Selection Buttons */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172033] dark:text-[#F1F5F9] block">
                Current Ground Situation
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CONDITION_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = selectedCondition === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedCondition(opt.value)}
                      className={`p-2.5 rounded-xl border text-left flex items-center space-x-2 transition cursor-pointer ${
                        isSelected
                          ? `${opt.borderActive} ${opt.bgActive} font-semibold ring-1 ring-blue-500`
                          : 'border-[#D8E0EA] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1B2A40]/70 text-[#172033] dark:text-[#CBD5E1] hover:border-blue-300'
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${opt.color}`} />
                      <span className="text-xs leading-tight">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Field Observation Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#172033] dark:text-[#F1F5F9] block">
                Observations & Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="w-full bg-[#F8FAFC] dark:bg-[#1B2A40] border border-[#D8E0EA] dark:border-[#334155] focus:border-blue-500 text-[#172033] dark:text-[#F1F5F9] p-3 rounded-xl text-xs focus:outline-none resize-none placeholder:text-[#64748B] dark:placeholder:text-[#94A3B8]"
                placeholder="Describe current ground situation, water rise, or access obstacles..."
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer active:scale-98"
            >
              <Send className="w-4 h-4 text-white" />
              <span>Submit Feedback</span>
            </button>
          </form>

          {/* Recent Submissions */}
          <div className="space-y-2.5 border-t border-[#D8E0EA] dark:border-[#334155] pt-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#172033] dark:text-[#F1F5F9]">Recent Field Updates</span>
              <span className="text-[11px] text-[#64748B] dark:text-[#94A3B8]">{reports.length} updates</span>
            </div>

            <div className="space-y-2">
              {reports.map((report) => (
                <div key={report.id} className="bg-[#F8FAFC] dark:bg-[#1B2A40]/70 p-3 rounded-xl border border-[#D8E0EA] dark:border-[#334155] space-y-1 text-xs">
                  <div className="flex items-center justify-between font-semibold">
                    <span className="text-[#172033] dark:text-[#F1F5F9]">{report.zoneName}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      report.conditionLevel === 'safe'
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                        : report.conditionLevel === 'moderate'
                        ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                        : report.conditionLevel === 'severe'
                        ? 'bg-orange-100 dark:bg-orange-950 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-800'
                        : 'bg-red-100 dark:bg-red-950 text-red-800 dark:text-red-300 border border-red-300 dark:border-red-800'
                    }`}>
                      {report.condition}
                    </span>
                  </div>
                  {report.notes && (
                    <p className="text-[#475569] dark:text-[#CBD5E1] text-[11px] leading-relaxed">
                      "{report.notes}"
                    </p>
                  )}
                  <div className="text-[10px] text-[#64748B] dark:text-[#94A3B8] pt-0.5 text-right">
                    {report.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Toggle Tab - Non-obtrusive positioning */}
      {!isOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed top-28 right-0 z-30 bg-[#123B5D] hover:bg-[#1E3A5F] text-white font-semibold px-3 py-2 rounded-l-xl shadow-xl flex items-center space-x-1.5 transition cursor-pointer border-l border-t border-b border-blue-400/50 group"
          title="Open Zone Feedback Drawer"
        >
          <ChevronLeft className="w-4 h-4 text-blue-300 group-hover:-translate-x-0.5 transition-transform" />
          <div className="flex flex-col text-left text-xs leading-none pr-0.5">
            <span className="font-bold text-white text-[11px]">Field Feedback</span>
            <span className="text-[9px] text-blue-200 mt-0.5">Report Ground Status</span>
          </div>
        </button>
      )}
    </>
  );
};
