import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardTopKPIs } from './components/DashboardTopKPIs';
import { PageHeaderContextBar } from './components/PageHeaderContextBar';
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
import { LiveLocationProvider } from './context/LiveLocationContext';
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
    document.documentElement.className = validTheme === 'dark' ? 'theme-dark dark' : 'theme-light';
    document.documentElement.classList.toggle('dark', validTheme === 'dark');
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
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('cfdt_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileNavOpen, setIsMobileNavOpen] = useState<boolean>(false);

  const toggleSidebarCollapsed = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('cfdt_sidebar_collapsed', String(next));
      } catch (err) {
        console.warn('Failed to save sidebar state to localStorage:', err);
      }
      return next;
    });
  };

  const isInitialMountRef = useRef<boolean>(true);

  // Automatically sync digital twin state changes to localStorage
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      return;
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(twinState));
      setShowSaveNotification(true);
      if (typeof window !== 'undefined') {
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('cfdt-data-sync-cycle', { detail: { timestamp: Date.now() } }));
        }, 0);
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
    <LiveLocationProvider digitalTwinState={twinState}>
      <div className="min-h-screen w-full flex flex-col font-sans relative overflow-x-hidden transition-colors duration-200 bg-[var(--bg-app)]">
        {/* Section A: Top Header */}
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
          onToggleMobileMenu={() => setIsMobileNavOpen(true)}
        />

        {/* Section B + Content Area: Sidebar on left, Content on right */}
        <div className="flex-1 flex w-full relative">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={handleTabChange}
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={toggleSidebarCollapsed}
            isMobileOpen={isMobileNavOpen}
            onCloseMobile={() => setIsMobileNavOpen(false)}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenNotifications={() => setIsNotificationsOpen(true)}
            onOpenAnalysis={() => setIsAnalysisOpen(true)}
            onOpenVoiceCall={() => setIsVoiceModalOpen(true)}
            cityName={twinState.cityName}
            currentTheme={theme}
          />

          <div className="flex-1 min-w-0 flex flex-col transition-colors duration-200">
            <main className="flex-1 p-3.5 sm:p-5 lg:p-6 max-w-[1920px] w-full mx-auto space-y-5">
              {/* Section C: Page Heading / Context Bar */}
              <PageHeaderContextBar
                activeTab={activeTab}
                cityName={twinState.cityName}
                overallRisk={twinState.prediction.overallRisk}
                currentTheme={theme}
                onOpenAnalysis={() => setIsAnalysisOpen(true)}
                onOpenExport={() => setIsExportOpen(true)}
                onOpenNotifications={() => setIsNotificationsOpen(true)}
              />

              {/* Section D: Top Summary Cards (KPIs) */}
              <DashboardTopKPIs
                state={twinState}
                currentTheme={theme}
                onSelectMetric={(metricId) => {
                  if (metricId === 'risk') handleTabChange('predict');
                  else if (metricId === 'routes') handleTabChange('routes');
                  else if (metricId === 'rain') handleTabChange('weather');
                  else if (metricId === 'river' || metricId === 'soil') handleTabChange('digital-twin');
                  else if (metricId === 'population') handleTabChange('dashboard');
                }}
              />

              {/* Section E: Main Operational View Tabs */}
              {activeTab === 'digital-twin' && (
                <DigitalTwinSimulation
                  state={twinState}
                  onStateChange={setTwinState}
                  onOpenAnalysis={() => setIsAnalysisOpen(true)}
                  onOpenNotifications={() => setIsNotificationsOpen(true)}
                  currentTheme={theme}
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
                  currentTheme={theme}
                />
              )}

              {activeTab === 'chatbot' && (
                <EmergencyAssistantView
                  digitalTwinState={twinState}
                  onOpenChatModal={() => setIsChatOpen(true)}
                />
              )}
            </main>

            {/* Footer */}
            <footer className={`border-t py-4 px-6 text-xs flex flex-col sm:flex-row items-center justify-between gap-3 font-sans transition-colors ${
              theme === 'light'
                ? 'bg-white border-[#D8E0EA] text-[#526176]'
                : 'bg-[#0E1C2E] border-[#1E3A5F] text-slate-300'
            }`}>
              <div className="flex items-center space-x-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className={`font-semibold tracking-wide ${theme === 'light' ? 'text-[#172033]' : 'text-white'}`}>
                  DISASTER-X • Real-Time AI Disaster Operations Engine
                </span>
                <span className={`hidden md:inline-block text-xs font-mono ${theme === 'light' ? 'text-[#66758A]' : 'text-slate-400'}`}>
                  // LIVE HYBRID DIGITAL MESH
                </span>
              </div>

              {/* LocalStorage Cache Session Controls */}
              <div className="flex items-center space-x-3 text-xs">
                <div className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg font-semibold font-mono border ${
                  theme === 'light'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-slate-900 border-slate-700 text-emerald-400'
                }`}>
                  <Save className="w-3.5 h-3.5" />
                  <span>SESSION CACHED</span>
                </div>

                <button
                  onClick={handleResetSessionState}
                  className={`flex items-center space-x-1.5 border font-medium px-3 py-1.5 rounded-lg transition cursor-pointer ${
                    theme === 'light'
                      ? 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700 hover:text-slate-900'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-600'
                  }`}
                  title="Reset cached state to default initial settings"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Session</span>
                </button>
              </div>
            </footer>
          </div>
        </div>

        {/* Floating Action Launch Button for ResQ-AI with Vector Logo & Blue Accent */}
        <button
          onClick={() => setIsChatOpen(true)}
          className="fixed bottom-6 right-6 z-40 bg-[#102A43] hover:bg-[#1E3A5F] active:scale-95 text-white font-semibold text-xs py-2.5 px-4 rounded-full shadow-2xl flex items-center space-x-2.5 transition-all duration-200 cursor-pointer border border-blue-500/40 hover:border-blue-400 group"
          title="Open RESQ-AI Disaster Intelligence Assistant"
        >
          <ResQEmblem size="sm" pulseGlow={true} />
          <div className="flex items-center space-x-1.5">
            <span className="text-white font-bold tracking-wider font-sans text-xs sm:text-sm group-hover:text-blue-300 transition">
              RESQ-AI
            </span>
            <span className="hidden md:inline-block w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          </div>
        </button>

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
    </LiveLocationProvider>
  );
}
