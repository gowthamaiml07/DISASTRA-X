import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  ShieldAlert,
  Volume2,
  VolumeX,
  Radio,
  Zap,
  MapPin,
  Users,
  Activity,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Waves,
  Flame,
  Wind,
  Droplet
} from 'lucide-react';
import { AISeverityAssessment, SafeShelterRecommendation } from '../../types/alertEngine';
import { InstantDisasterSMSCard } from './InstantDisasterSMSCard';
import { AIRecommendationPanel } from './AIRecommendationPanel';
import { AIStrategicRecommendation } from '../../types/alertEngine';

interface ActiveAlertsViewProps {
  assessment: AISeverityAssessment;
  shelter: SafeShelterRecommendation;
  recommendation: AIStrategicRecommendation;
  fullMessage: string;
  compactMessage: string;
  allClearMessage: string;
  zoneName: string;
  onLoadWayanadDemoScenario: () => void;
  onAcceptAIRecommendation: (rec: AIStrategicRecommendation) => void;
  onNavigateToBroadcast: () => void;
  onNavigateToTemplates: () => void;
  onNavigateToRecipients: () => void;
}

export const ActiveAlertsView: React.FC<ActiveAlertsViewProps> = ({
  assessment,
  shelter,
  recommendation,
  fullMessage,
  compactMessage,
  allClearMessage,
  zoneName,
  onLoadWayanadDemoScenario,
  onAcceptAIRecommendation,
  onNavigateToBroadcast,
  onNavigateToTemplates,
  onNavigateToRecipients
}) => {
  const [isPlayingSiren, setIsPlayingSiren] = useState(false);

  const triggerAudioSiren = () => {
    if (typeof window === 'undefined') return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.3);
      osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.6);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.6);
      setIsPlayingSiren(true);
      setTimeout(() => setIsPlayingSiren(false), 700);
    } catch (e) {
      console.error(e);
    }
  };

  const isCritical = assessment.overallSeverity === 'CRITICAL';

  return (
    <div className="space-y-6">
      {/* 1. DEMO SCENARIO LAUNCHER & EMERGENCY BANNER */}
      <div className="bg-gradient-to-r from-red-950 via-slate-900 to-indigo-950 border border-red-800/80 p-6 rounded-2xl shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 font-mono text-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1.5 z-10">
          <div className="flex items-center space-x-2">
            <span className="flex h-2.5 w-2.5 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
            </span>
            <span className="text-[11px] font-bold text-red-300 uppercase tracking-wider">
              NATIONAL DISASTER MANAGEMENT COMMAND • ACTIVE EVENT
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            {zoneName} Emergency Inundation Surge
          </h2>
          <p className="text-slate-300 text-xs">
            XGBoost AI detected critical flood probability. 1,264 citizens in immediate danger zone radius.
          </p>
        </div>

        {/* Action Buttons: Demo Preload & Siren */}
        <div className="flex flex-wrap items-center gap-2.5 z-10">
          <button
            onClick={onLoadWayanadDemoScenario}
            className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-extrabold px-4 py-2.5 rounded-xl shadow-lg shadow-red-950 flex items-center space-x-2 cursor-pointer transition active:scale-95 border border-red-400/50"
            title="Load the Chooralmala–Meppadi Wayanad catastrophic flood demo scenario"
          >
            <Zap className="w-4 h-4 text-white animate-pulse" />
            <span>⚡ LOAD WAYANAD DEMO SCENARIO</span>
          </button>

          <button
            onClick={triggerAudioSiren}
            className={`px-3.5 py-2.5 rounded-xl border font-bold flex items-center space-x-1.5 transition cursor-pointer ${
              isPlayingSiren
                ? 'bg-red-900 text-white border-red-500 animate-pulse'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
            }`}
            title="Test Emergency Audio Siren"
          >
            <Volume2 className="w-4 h-4 text-red-400" />
            <span>TEST SIREN TONE</span>
          </button>
        </div>
      </div>

      {/* 2. AI SEVERITY CLASSIFIER & TACTICAL SUMMARY GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono text-xs">
        {/* XGBoost AI Classifier Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white text-xs uppercase">
                AI SEVERITY CLASSIFIER (XGBOOST V4.2 ENGINE)
              </span>
            </div>
            <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full font-bold">
              Confidence: {assessment.confidenceScorePercent}%
            </span>
          </div>

          {/* Big Severity Readout */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-950 p-4 rounded-xl border border-red-950/80">
            <div>
              <span className="text-slate-400 text-[10px] block">CLASSIFIED SEVERITY LEVEL:</span>
              <div className="text-2xl font-black text-red-400 flex items-center space-x-2 mt-0.5">
                <span>{assessment.overallSeverity}</span>
                <span className="text-xs font-mono font-bold bg-red-950 text-red-300 border border-red-700 px-2.5 py-0.5 rounded-full">
                  Risk: {assessment.riskScorePercent}%
                </span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Impact: <strong className="text-white">{assessment.predictedImpactLevel}</strong>
              </span>
            </div>

            <div className="text-right sm:border-l border-slate-800 sm:pl-4">
              <span className="text-slate-400 text-[10px] block">PREDICTED RUNOFF:</span>
              <span className="text-cyan-300 font-bold text-sm">2,850 m³/s</span>
              <span className="text-slate-500 text-[10px] block">Water Depth: 2.45m Peak</span>
            </div>
          </div>

          {/* Feature Importance Multi-Factor Weights */}
          <div className="space-y-1.5 pt-1">
            <span className="text-slate-400 text-[10px] font-bold block">
              XGBOOST FEATURE WEIGHT CONTRIBUTIONS:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {assessment.featureContributions.map((fc, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800/80 p-2 rounded-lg flex items-center justify-between text-[11px]">
                  <div>
                    <span className="text-slate-300 font-semibold">{fc.feature}</span>
                    <span className="text-slate-500 text-[10px] block">{fc.value}</span>
                  </div>
                  <span className="text-cyan-400 font-bold">{fc.weightPercent}% weight</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tactical Safe Shelter & GIS Radius Quick Summary Card */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="font-bold text-white flex items-center space-x-1.5">
              <MapPin className="w-4 h-4 text-red-400" />
              <span>GIS INCIDENT STAGING</span>
            </span>
            <span className="text-[10px] text-emerald-400 font-bold">5.0 KM ZONE</span>
          </div>

          <div className="space-y-2.5">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 text-[10px] block">ASSIGNED HIGH-GROUND SHELTER:</span>
              <div className="text-white font-bold text-xs">{shelter.shelterName}</div>
              <div className="text-[10px] text-cyan-300 flex justify-between pt-1">
                <span>Dist: {shelter.distanceKm} KM ({shelter.etaMins}m ETA)</span>
                <span>Alt: {shelter.elevationMeters}m</span>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="text-slate-400 text-[10px] block">AFFECTED CITIZENS ESTIMATE:</span>
              <div className="text-emerald-400 font-black text-base">~8,520 Residents</div>
              <span className="text-[10px] text-slate-400 block">1,264 direct telecom mobile nodes identified</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={onNavigateToBroadcast}
              className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-black text-xs py-2 rounded-xl flex items-center justify-center space-x-1.5 transition cursor-pointer shadow-lg shadow-cyan-600/20"
            >
              <span>OPEN BROADCAST CONSOLE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 3. AI STRATEGIC RECOMMENDATION PANEL */}
      <AIRecommendationPanel
        recommendation={recommendation}
        onAcceptRecommendation={onAcceptAIRecommendation}
      />

      {/* 4. DEDICATED INSTANT DISASTER SMS CARD */}
      <InstantDisasterSMSCard
        fullMessage={fullMessage}
        compactMessage={compactMessage}
        allClearMessage={allClearMessage}
        zoneName={zoneName}
        severity={assessment.overallSeverity}
        onBroadcastClick={onNavigateToBroadcast}
      />
    </div>
  );
};
