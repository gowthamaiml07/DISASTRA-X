import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Sliders,
  Download,
  Mail,
  Waves,
  LayoutDashboard,
  CloudRain,
  Navigation,
  Truck,
  Activity,
  Bot,
  Sparkles,
  MessageSquare,
  Clock,
  Compass,
  MapPin
} from 'lucide-react';
import { useLiveLocation } from '../context/LiveLocationContext';

interface PageHeaderContextBarProps {
  activeTab: string;
  cityName?: string;
  overallRisk?: string;
  currentTheme?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onOpenAnalysis?: () => void;
  onOpenExport?: () => void;
  onOpenNotifications?: () => void;
  customActions?: React.ReactNode;
}

const TAB_METADATA: Record<
  string,
  { title: string; subtitle: string; icon: React.ComponentType<{ className?: string }>; tag: string }
> = {
  dashboard: {
    title: 'Disaster Analytics & Impact Dashboard',
    subtitle: 'Executive flood impact intelligence, multi-watershed comparisons, and telemetry scorecard.',
    icon: LayoutDashboard,
    tag: 'ANALYTICS ENGINE'
  },
  'digital-twin': {
    title: '3D Urban Topographic Mesh & Inundation Twin',
    subtitle: 'Real-time hydrodynamic simulation, terrain elevation modeling & multi-hazard GIS projection.',
    icon: Waves,
    tag: '3D HYDRO-GIS'
  },
  weather: {
    title: 'Live Weather Telemetry & Doppler Radar',
    subtitle: 'High-resolution precipitation maps, wind telemetry, sensor nodes, and atmospheric trends.',
    icon: CloudRain,
    tag: 'OPEN-METEO SYNC'
  },
  routes: {
    title: 'AI Evacuation Routing & Corridor Optimization',
    subtitle: 'Dynamic A* evacuation navigation avoiding submerged corridors, landslides, and road choke points.',
    icon: Navigation,
    tag: 'TRANSIT MATRIX'
  },
  resources: {
    title: 'Emergency Resource Allocation & Logistics',
    subtitle: 'Disaster response equipment balancing: rescue boats, dewatering pumps, sandbags & personnel.',
    icon: Truck,
    tag: 'EOC LOGISTICS'
  },
  predict: {
    title: 'Deep Learning Flash Flood Prediction',
    subtitle: '20-second automated inference engine, hydrological attribution & critical threat indicators.',
    icon: Activity,
    tag: 'NEURAL PREDICTION'
  },
  'multi-agent': {
    title: 'Multi-Agent Autonomous Responder Coordination',
    subtitle: 'Distributed AI agent consensus matrix for disaster mitigation and automated deployment.',
    icon: Bot,
    tag: 'AGENT SWARM'
  },
  xai: {
    title: 'Explainable AI & Hydrological Attribution',
    subtitle: 'SHAP value feature importance, counterfactual scenarios, and algorithmic decision auditing.',
    icon: Sparkles,
    tag: 'TRANSPARENCY'
  },
  chatbot: {
    title: 'ResQ-AI Disaster Intelligence Assistant',
    subtitle: 'Interactive emergency copilot grounded with real-time web telemetry and local protocols.',
    icon: MessageSquare,
    tag: 'RESQ-AI'
  }
};

export const PageHeaderContextBar: React.FC<PageHeaderContextBarProps> = ({
  activeTab,
  cityName = 'Wayanad Sector',
  overallRisk = 'critical',
  currentTheme = 'dark',
  onRefresh,
  isRefreshing = false,
  onOpenAnalysis,
  onOpenExport,
  onOpenNotifications,
  customActions
}) => {
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => {
    if (typeof document !== 'undefined') {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') return dataTheme;
      if (document.documentElement.classList.contains('dark')) return 'dark';
    }
    return currentTheme === 'light' ? 'light' : 'dark';
  });

  useEffect(() => {
    const updateTheme = () => {
      const dataTheme = document.documentElement.getAttribute('data-theme');
      if (dataTheme === 'light' || dataTheme === 'dark') {
        setThemeMode(dataTheme);
      } else if (document.documentElement.classList.contains('dark')) {
        setThemeMode('dark');
      } else {
        setThemeMode(currentTheme === 'light' ? 'light' : 'dark');
      }
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => observer.disconnect();
  }, [currentTheme]);

  const isLight = themeMode === 'light';
  const liveLoc = useLiveLocation();
  const meta = TAB_METADATA[activeTab] || TAB_METADATA['digital-twin'];
  const Icon = meta.icon;

  return (
    <div
      className={`p-4 sm:p-5 rounded-2xl border transition-colors shadow-sm mb-5 ${
        isLight
          ? 'bg-white border-[#D8E0EA] text-[#172033]'
          : 'bg-[#111C2E] border-[#1E3A5F] text-slate-100'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Title + Subtitle cluster */}
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <div
              className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
                isLight
                  ? 'bg-blue-50 text-blue-900 border-blue-200'
                  : 'bg-blue-950/70 text-blue-200 border-blue-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              <span>SYS.SIM // {meta.tag}</span>
            </div>

            <div
              className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border font-bold ${
                isLight
                  ? 'bg-slate-100 text-slate-950 border-slate-300'
                  : 'bg-slate-900 text-white border-slate-700'
              }`}
              style={{
                color: isLight ? '#0B1220' : '#FFFFFF',
                backgroundColor: isLight ? '#F1F5F9' : '#0F172A'
              }}
            >
              <MapPin className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
              <span className="font-bold" style={{ color: isLight ? '#0B1220' : '#FFFFFF' }}>{cityName}</span>
            </div>

            <div className={`inline-flex items-center space-x-1.5 text-[11px] font-mono font-bold ${
              isLight ? 'text-emerald-700' : 'text-emerald-400'
            }`}>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              <span>LIVE TELEMETRY ACTIVE</span>
            </div>
          </div>

          <h1
            className={`text-xl sm:text-2xl font-bold tracking-tight ${
              isLight ? 'text-[#172033]' : 'text-white'
            }`}
          >
            {meta.title}
          </h1>

          <p
            className={`text-xs sm:text-sm font-normal leading-relaxed max-w-3xl ${
              isLight ? 'text-[#526176]' : 'text-slate-300'
            }`}
          >
            {meta.subtitle}
          </p>
        </div>

        {/* Action Controls cluster */}
        <div className="flex items-center space-x-2 flex-wrap gap-y-2 shrink-0">
          {customActions}

          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer border ${
                isLight
                  ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
                  : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
              } disabled:opacity-60`}
              title="Refresh live telemetry from sensors and Open-Meteo"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-blue-500' : 'text-slate-400'}`}
              />
              <span className="hidden sm:inline">{isRefreshing ? 'Syncing...' : 'Sync Telemetry'}</span>
            </button>
          )}

          {onOpenAnalysis && (
            <button
              onClick={onOpenAnalysis}
              className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer border ${
                isLight
                  ? 'border-[#D8E0EA] bg-[#F8FAFC] hover:bg-slate-100 text-[#172033]'
                  : 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200'
              }`}
              title="Open What-If Scenario and Impact Simulator"
            >
              <Sliders className="w-3.5 h-3.5 text-blue-400" />
              <span>What-If Simulator</span>
            </button>
          )}

          {onOpenNotifications && (
            <button
              onClick={onOpenNotifications}
              className="h-9 px-3.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer bg-red-600 hover:bg-red-700 text-white shadow-sm border border-red-500"
              title="Trigger Emergency D-Alert Email Dispatcher"
            >
              <Mail className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>🚨 1-Click D-Alert</span>
            </button>
          )}

          {onOpenExport && (
            <button
              onClick={onOpenExport}
              className="h-9 px-3.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer bg-[#2563EB] hover:bg-blue-700 text-white shadow-sm border border-blue-600"
              title="Export state and download operational report"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span>Export Report</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
