import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DigitalTwinSimulation } from './components/DigitalTwinSimulation';
import { LiveWeatherTelemetryView } from './components/LiveWeatherTelemetry';
import { AIFloodPrediction } from './components/AIFloodPrediction';
import { EvacuationOptimizer } from './components/EvacuationOptimizer';
import { MultiAgentCoordination } from './components/MultiAgentCoordination';
import { ResourcePlanner } from './components/ResourcePlanner';
import { ExplainableAIPanel } from './components/ExplainableAIPanel';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { EmergencyAssistantView } from './components/EmergencyAssistantView';
import { GroundTruthFeedbackSidebar } from './components/GroundTruthFeedbackSidebar';
import { ProjectAnalysisModal } from './components/ProjectAnalysisModal';
import { AIChatbotModal } from './components/AIChatbotModal';
import { LiveVoiceAssistantModal } from './components/LiveVoiceAssistantModal';
import { DataExportModal } from './components/DataExportModal';
import { NotificationOrchestrator } from './components/NotificationOrchestrator';
import { ResQEmblem } from './components/ResQEmblem';
import { INITIAL_DIGITAL_TWIN_STATE } from './data/digitalTwinData';
import { DigitalTwinState } from './types';
import {
  calculateFlashFloodRiskFromModelData,
  executeAutoRiskCycle,
  generateInitialRiskHistory
} from './services/flashFloodModelService';
import { MessageSquare, Bot, Radio, ClipboardCheck, RotateCcw, Save, Check } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'cfdt_digital_twin_session_state';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('digital-twin');

  // Display Theme State management (Dark Mode vs Light Mode only)
  const [theme, setTheme] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('cfdt_theme');
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
      return 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const validTheme = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', validTheme);
    document.documentElement.className = `theme-${validTheme}`;
    try {
      localStorage.setItem('cfdt_theme', validTheme);
    } catch (err) {
      console.warn('Failed to save theme to localStorage:', err);
    }
  }, [theme]);

  // Load cached state from localStorage if available with model risk calculations
  const [twinState, setTwinState] = useState<DigitalTwinState>(() => {
    let baseState: DigitalTwinState = {
      ...INITIAL_DIGITAL_TWIN_STATE,
      telemetryLog: Array.isArray(INITIAL_DIGITAL_TWIN_STATE.telemetryLog) ? INITIAL_DIGITAL_TWIN_STATE.telemetryLog : []
    };

    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.cityName && Array.isArray(parsed.zones)) {
          baseState = {
            ...parsed,
            telemetryLog: Array.isArray(parsed.telemetryLog) ? parsed.telemetryLog : (INITIAL_DIGITAL_TWIN_STATE.telemetryLog || [])
          };
        }
      }
    } catch (err) {
      console.warn('Failed to load cached digital twin state from localStorage:', err);
    }

    const calc = calculateFlashFloodRiskFromModelData({
      rainIntensityFactor: baseState.rainIntensityFactor,
      riverDischargeRate: baseState.riverDischargeRate,
      zones: baseState.zones,
      soilSaturationPercent: baseState.soilSaturationPercent ?? 78
    });

    const history = baseState.riskCycleHistory && baseState.riskCycleHistory.length > 0
      ? baseState.riskCycleHistory
      : generateInitialRiskHistory(
          calc.probability,
          calc.severity,
          baseState.rainIntensityFactor,
          baseState.riverDischargeRate,
          calc.criticalZoneCount
        );

    return {
      ...baseState,
      riskDelta: baseState.riskDelta ?? calc.delta,
      riskCycleHistory: history,
      isAutoCycleActive: baseState.isAutoCycleActive ?? true,
      prediction: {
        ...baseState.prediction,
        overallRisk: calc.severity,
        overallProbability: calc.probability,
        criticalRiskPercent: calc.criticalRiskPercent,
        factorsBreakdown: calc.factorsBreakdown
      }
    };
  });

  // 20-Second Automated Flash Flood Risk & Critical % Telemetry Engine
  useEffect(() => {
    const interval = setInterval(() => {
      setTwinState((prevState) => {
        if (prevState.isAutoCycleActive === false) {
          return prevState;
        }
        return executeAutoRiskCycle(prevState, true);
      });
    }, 20000); // 20,000ms = exactly every 20 seconds

    return () => clearInterval(interval);
  }, []);

  const [loading, setLoading] = useState<boolean>(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState<boolean>(false);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isFeedbackSidebarOpen, setIsFeedbackSidebarOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [showSaveNotification, setShowSaveNotification] = useState<boolean>(false);

  // Automatically sync digital twin state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(twinState));
      setShowSaveNotification(true);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('cfdt-data-sync-cycle', { detail: { timestamp: Date.now() } }));
      }
      const timer = setTimeout(() => setShowSaveNotification(false), 2000);
      return () => clearTimeout(timer);
    } catch (err) {
      console.warn('Failed to persist digital twin state to localStorage:', err);
    }
  }, [twinState]);

  // Reset state to initial default and clear localStorage cache
  const handleResetSessionState = () => {
    if (window.confirm('Reset DISASTER-X session data to original default state?')) {
      try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch (err) {
        console.warn('Failed to clear localStorage:', err);
      }
      setTwinState(INITIAL_DIGITAL_TWIN_STATE);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'chatbot') {
      setIsChatOpen(true);
    }
  };

  const handleRunPrediction = async () => {
    setLoading(true);
    setTimeout(() => {
      // Simulate Deep Learning inference refresh
      setTwinState(prev => ({
        ...prev,
        prediction: {
          ...prev.prediction,
          timestamp: new Date().toISOString(),
          aiConfidenceScore: 96.8,
          maxPredictedWaterLevelM: Number((prev.prediction.maxPredictedWaterLevelM + (Math.random() - 0.5) * 0.2).toFixed(2))
        }
      }));
      setLoading(false);
    }, 1200);
  };

  const handleOptimizeRoutes = () => {
    setTwinState(prev => ({
      ...prev,
      routes: prev.routes.map(r => ({
        ...r,
        estimatedTimeMins: r.status === 'safe' ? Math.max(12, r.estimatedTimeMins - 2) : r.estimatedTimeMins
      }))
    }));
  };

  const handleTriggerAgentCycle = () => {
    setTwinState(prev => ({
      ...prev,
      agents: prev.agents.map(ag => ({
        ...ag,
        confidencePercent: Math.min(99, ag.confidencePercent + 1),
        lastDecisionTimestamp: new Date().toLocaleTimeString()
      }))
    }));
  };

  const handleRecalculateResources = () => {
    setTwinState(prev => ({
      ...prev,
      resources: {
        ...prev.resources,
        boatsAllocated: prev.resources.boatsRequired,
        waterPumpsAllocated: prev.resources.waterPumpsRequired
      }
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative">
      <Header
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        cityName={twinState.cityName}
        overallRisk={twinState.prediction.overallRisk}
        digitalTwinState={twinState}
        currentTheme={theme}
        onThemeChange={setTheme}
        onOpenAnalysis={() => setIsAnalysisOpen(true)}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenVoiceCall={() => setIsVoiceModalOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'digital-twin' && (
          <DigitalTwinSimulation
            state={twinState}
            onStateChange={setTwinState}
            onOpenAnalysis={() => setIsAnalysisOpen(true)}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
          />
        )}

        {activeTab === 'weather' && (
          <LiveWeatherTelemetryView
            digitalTwinState={twinState}
            onDigitalTwinStateChange={setTwinState}
          />
        )}

        {activeTab === 'predict' && (
          <AIFloodPrediction
            prediction={twinState.prediction}
            onRunPrediction={handleRunPrediction}
            loading={loading}
            digitalTwinState={twinState}
            onStateChange={setTwinState}
          />
        )}

        {activeTab === 'routes' && (
          <EvacuationOptimizer
            routes={twinState.routes}
            onOptimizeRoutes={handleOptimizeRoutes}
            digitalTwinState={twinState}
          />
        )}

        {activeTab === 'multi-agent' && (
          <MultiAgentCoordination
            agents={twinState.agents}
            onTriggerAgentCycle={handleTriggerAgentCycle}
          />
        )}

        {activeTab === 'resources' && (
          <ResourcePlanner
            resources={twinState.resources}
            onRecalculateResources={handleRecalculateResources}
            digitalTwinState={twinState}
            onUpdateResources={(updatedResources) => setTwinState(prev => ({ ...prev, resources: updatedResources }))}
          />
        )}

        {activeTab === 'xai' && (
          <ExplainableAIPanel
            prediction={twinState.prediction}
          />
        )}

        {activeTab === 'dashboard' && (
          <AnalyticsDashboard
            state={twinState}
            onDigitalTwinStateChange={setTwinState}
            onOpenExport={() => setIsExportOpen(true)}
          />
        )}

        {activeTab === 'chatbot' && (
          <EmergencyAssistantView
            digitalTwinState={twinState}
            onOpenChatModal={() => setIsChatOpen(true)}
          />
        )}
      </main>

      {/* Floating Action Launch Button for ResQ-AI with Custom Rescue Logo & Neon Cyber Styling */}
      <button
        onClick={() => setIsChatOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950/90 hover:from-slate-900 hover:to-blue-950 active:scale-95 text-white font-black text-xs py-2.5 px-4 rounded-full shadow-2xl shadow-cyan-900/60 flex items-center space-x-3 transition-all duration-200 cursor-pointer border-2 border-cyan-400/80 hover:border-cyan-300 hover:shadow-cyan-500/40 group backdrop-blur-md"
        title="Open RESQ-AI Disaster Intelligence Assistant"
      >
        <ResQEmblem size="sm" pulseGlow={true} />
        <div className="flex items-center space-x-1.5">
          <span className="text-white font-extrabold tracking-wider font-sans text-xs sm:text-sm group-hover:text-cyan-300 transition">
            RESQ-AI
          </span>
          <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>
      </button>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-4 px-6 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
          <span>DISASTRA-X • Real-Time AI Disaster Operations Engine</span>
        </div>

        {/* LocalStorage Cache Session Controls */}
        <div className="flex items-center space-x-3 text-[11px]">
          <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-lg text-emerald-400 font-bold">
            <Save className="w-3 h-3 text-emerald-400" />
            <span>SESSION CACHED (localStorage)</span>
          </div>

          <button
            onClick={handleResetSessionState}
            className="flex items-center space-x-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold px-2.5 py-1 rounded-lg transition cursor-pointer"
            title="Reset cached state to default initial settings"
          >
            <RotateCcw className="w-3 h-3 text-cyan-400" />
            <span>Reset Session</span>
          </button>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <GroundTruthFeedbackSidebar
        digitalTwinState={twinState}
        onUpdateDigitalTwinState={setTwinState}
        isOpen={isFeedbackSidebarOpen}
        onToggleOpen={() => setIsFeedbackSidebarOpen(!isFeedbackSidebarOpen)}
      />

      <ProjectAnalysisModal
        isOpen={isAnalysisOpen}
        onClose={() => setIsAnalysisOpen(false)}
      />

      <AIChatbotModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        digitalTwinState={twinState}
      />

      <LiveVoiceAssistantModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        digitalTwinState={twinState}
      />

      <DataExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        digitalTwinState={twinState}
      />

      <NotificationOrchestrator
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        currentZoneId="meppadi_wayanad"
        digitalTwinState={twinState}
      />
    </div>
  );
}
