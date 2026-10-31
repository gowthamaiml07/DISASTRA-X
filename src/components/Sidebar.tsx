import React from 'react';
import {
  LayoutDashboard,
  Waves,
  CloudRain,
  Navigation,
  Truck,
  Activity,
  Bot,
  Sparkles,
  MessageSquare,
  FileText,
  Download,
  Mail,
  Sliders,
  ChevronLeft,
  ChevronRight,
  X,
  Radio,
  MapPin,
  PhoneCall,
  ShieldAlert,
  Compass
} from 'lucide-react';
import { AppLogo } from './AppLogo';
import { ResQEmblem } from './ResQEmblem';

export interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenExport?: () => void;
  onOpenNotifications?: () => void;
  onOpenAnalysis?: () => void;
  onOpenVoiceCall?: () => void;
  cityName?: string;
  currentTheme?: string;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  onOpenExport,
  onOpenNotifications,
  onOpenAnalysis,
  onOpenVoiceCall,
  cityName = 'Wayanad Sector',
  currentTheme = 'dark'
}) => {
  const isLight = currentTheme === 'light';

  const operationalNavItems = [
    {
      id: 'dashboard',
      index: '01',
      label: 'Disaster Analytics',
      shortLabel: 'Analytics',
      description: 'KPI scorecard & flood metrics',
      icon: LayoutDashboard
    },
    {
      id: 'digital-twin',
      index: '02',
      label: '3D Digital Twin',
      shortLabel: 'Digital Twin',
      description: 'Hydrodynamic elevation mesh',
      icon: Waves
    },
    {
      id: 'weather',
      index: '03',
      label: 'Weather & Radar',
      shortLabel: 'Radar',
      description: 'Live precipitation & sensors',
      icon: CloudRain
    },
    {
      id: 'routes',
      index: '04',
      label: 'Evacuation Paths',
      shortLabel: 'Evacuation',
      description: 'A* optimal route navigation',
      icon: Navigation
    },
    {
      id: 'resources',
      index: '05',
      label: 'Resource Logistics',
      shortLabel: 'Logistics',
      description: 'Boats, pumps & sandbags',
      icon: Truck
    }
  ];

  const intelligenceNavItems = [
    {
      id: 'predict',
      index: '06',
      label: 'Flood Prediction',
      shortLabel: 'Prediction',
      description: 'Deep learning risk & cycles',
      icon: Activity
    },
    {
      id: 'multi-agent',
      index: '07',
      label: 'Multi-Agent Ops',
      shortLabel: 'Agents',
      description: 'Autonomous incident response',
      icon: Bot
    },
    {
      id: 'xai',
      index: '08',
      label: 'Explainable AI',
      shortLabel: 'XAI Panel',
      description: 'Attribution & feature weights',
      icon: Sparkles
    },
    {
      id: 'chatbot',
      index: '09',
      label: 'ResQ-AI Copilot',
      shortLabel: 'Copilot',
      description: 'Emergency intelligence assistant',
      icon: MessageSquare
    }
  ];

  const handleSelectNav = (id: string) => {
    setActiveTab(id);
    onCloseMobile();
  };

  const navContent = (
    <div className={`h-full flex flex-col justify-between select-none transition-colors duration-200 ${
      isLight ? 'bg-white text-[#172033]' : 'bg-[#0E1C2E] text-slate-100'
    }`}>
      {/* 1. Header / Logo Branding Area */}
      <div className={`px-3 py-3.5 flex items-center justify-between border-b transition-colors ${
        isLight ? 'border-[#D8E0EA] bg-[#F8FAFC]' : 'border-[#1E3A5F] bg-[#102A43]'
      }`}>
        {!isCollapsed ? (
          <div className="flex items-center space-x-2 min-w-0 pl-1">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shrink-0" />
            <span className={`text-xs font-mono font-extrabold uppercase tracking-wider ${
              isLight ? 'text-slate-800' : 'text-white'
            }`}>
              OPERATIONS NAV
            </span>
          </div>
        ) : (
          <div className="mx-auto">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse block" />
          </div>
        )}

        {/* Desktop Collapse Button */}
        <button
          onClick={onToggleCollapse}
          className={`hidden lg:flex items-center justify-center w-7 h-7 rounded-lg border transition cursor-pointer shrink-0 ${
            isLight
              ? 'border-[#D8E0EA] bg-white text-[#526176] hover:text-[#172033] hover:bg-slate-100'
              : 'border-slate-700 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title={isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Mobile Close Button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg bg-slate-800/80 text-slate-300 hover:text-white"
          aria-label="Close navigation sidebar"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2. Navigation Items (Scrollable) */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 no-scrollbar">
        {/* Group 1: Operations */}
        <div>
          {!isCollapsed && (
            <div className={`px-2 mb-2 text-[11px] font-mono font-bold uppercase tracking-wider ${
              isLight ? 'text-[#66758A]' : 'text-slate-400'
            }`}>
              OPERATIONS
            </div>
          )}
          <nav className="space-y-1">
            {operationalNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectNav(item.id)}
                  title={`${item.label} — ${item.description}`}
                  className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer group relative ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-md font-bold ring-1 ring-blue-400'
                      : isLight
                        ? 'text-[#526176] hover:bg-[#F3F6FA] hover:text-[#172033]'
                        : 'text-slate-300 hover:bg-[#152840] hover:text-white'
                  }`}
                >
                  <Icon className={`shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'} ${
                    isActive ? 'text-white' : isLight ? 'text-[#526176] group-hover:text-[#2563EB]' : 'text-slate-400 group-hover:text-blue-400'
                  }`} />
                  
                  {!isCollapsed && (
                    <div className="flex-1 flex items-center justify-between min-w-0 text-left">
                      <span className="truncate tracking-tight">{item.label}</span>
                      <span className={`text-[10px] font-mono ml-2 font-bold ${
                        isActive ? 'text-blue-100' : isLight ? 'text-[#94A3B8]' : 'text-slate-500'
                      }`}>
                        {item.index}
                      </span>
                    </div>
                  )}

                  {/* Tooltip in collapsed mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 rounded-md text-xs font-sans font-semibold whitespace-nowrap bg-slate-900 text-white shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 border border-slate-700">
                      <div className="font-bold">{item.label}</div>
                      <div className="text-[10px] text-slate-300">{item.description}</div>
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Group 2: AI & Intelligence */}
        <div>
          {!isCollapsed && (
            <div className={`px-2 mb-2 text-[11px] font-mono font-bold uppercase tracking-wider ${
              isLight ? 'text-[#66758A]' : 'text-slate-400'
            }`}>
              AI & INTELLIGENCE
            </div>
          )}
          <nav className="space-y-1">
            {intelligenceNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectNav(item.id)}
                  title={`${item.label} — ${item.description}`}
                  className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer group relative ${
                    isActive
                      ? 'bg-[#2563EB] text-white shadow-md font-bold ring-1 ring-blue-400'
                      : isLight
                        ? 'text-[#526176] hover:bg-[#F3F6FA] hover:text-[#172033]'
                        : 'text-slate-300 hover:bg-[#152840] hover:text-white'
                  }`}
                >
                  <Icon className={`shrink-0 ${isCollapsed ? 'w-5 h-5' : 'w-4 h-4 mr-3'} ${
                    isActive ? 'text-white' : isLight ? 'text-[#526176] group-hover:text-[#2563EB]' : 'text-slate-400 group-hover:text-blue-400'
                  }`} />
                  
                  {!isCollapsed && (
                    <div className="flex-1 flex items-center justify-between min-w-0 text-left">
                      <span className="truncate tracking-tight">{item.label}</span>
                      <span className={`text-[10px] font-mono ml-2 font-bold ${
                        isActive ? 'text-blue-100' : isLight ? 'text-[#94A3B8]' : 'text-slate-500'
                      }`}>
                        {item.index}
                      </span>
                    </div>
                  )}

                  {/* Tooltip in collapsed mode */}
                  {isCollapsed && (
                    <div className="absolute left-full ml-3 px-2.5 py-1.5 rounded-md text-xs font-sans font-semibold whitespace-nowrap bg-slate-900 text-white shadow-xl opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-150 z-50 border border-slate-700">
                      <div className="font-bold">{item.label}</div>
                      <div className="text-[10px] text-slate-300">{item.description}</div>
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Group 3: Quick Tools & Actions */}
        <div>
          {!isCollapsed && (
            <div className={`px-2 mb-2 text-[11px] font-mono font-bold uppercase tracking-wider ${
              isLight ? 'text-[#66758A]' : 'text-slate-400'
            }`}>
              SYSTEM ACTIONS
            </div>
          )}
          <div className="space-y-1">
            {onOpenExport && (
              <button
                onClick={() => {
                  onOpenExport();
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  isLight
                    ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#172033] hover:bg-slate-100'
                    : 'border-slate-800 bg-slate-900/80 text-slate-200 hover:bg-slate-800 hover:text-white'
                }`}
                title="Export Digital Twin State as JSON / CSV report"
              >
                <Download className={`shrink-0 text-blue-500 ${isCollapsed ? 'w-4 h-4' : 'w-3.5 h-3.5 mr-2.5'}`} />
                {!isCollapsed && <span>Export State / Report</span>}
              </button>
            )}

            {onOpenNotifications && (
              <button
                onClick={() => {
                  onOpenNotifications();
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2 rounded-xl text-xs font-semibold transition cursor-pointer border border-red-500/50 bg-red-600 text-white hover:bg-red-700 shadow-sm`}
                title="Dispatch Emergency D-Alert Email"
              >
                <Mail className={`shrink-0 text-white ${isCollapsed ? 'w-4 h-4' : 'w-3.5 h-3.5 mr-2.5'}`} />
                {!isCollapsed && <span className="font-bold">🚨 Emergency D-Alert</span>}
              </button>
            )}

            {onOpenAnalysis && (
              <button
                onClick={() => {
                  onOpenAnalysis();
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  isLight
                    ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#526176] hover:text-[#172033] hover:bg-slate-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title="Project Analysis & System Architecture"
              >
                <Sliders className={`shrink-0 text-emerald-500 ${isCollapsed ? 'w-4 h-4' : 'w-3.5 h-3.5 mr-2.5'}`} />
                {!isCollapsed && <span>What-If Analysis</span>}
              </button>
            )}

            {onOpenVoiceCall && (
              <button
                onClick={() => {
                  onOpenVoiceCall();
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'px-3'} py-2 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                  isLight
                    ? 'border-[#D8E0EA] bg-[#F8FAFC] text-[#526176] hover:text-[#172033] hover:bg-slate-100'
                    : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
                title="Launch Live Voice Operations Assistant"
              >
                <PhoneCall className={`shrink-0 text-purple-400 ${isCollapsed ? 'w-4 h-4' : 'w-3.5 h-3.5 mr-2.5'}`} />
                {!isCollapsed && <span>Voice Ops Agent</span>}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Footer System Telemetry Status */}
      <div className={`p-3 border-t text-xs font-mono transition-colors ${
        isLight ? 'border-[#D8E0EA] bg-[#F8FAFC]' : 'border-[#1E3A5F] bg-[#102A43]'
      }`}>
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
          <div className="flex items-center space-x-2">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            {!isCollapsed && (
              <div className="leading-tight">
                <span className={`block font-bold text-[11px] ${isLight ? 'text-[#172033]' : 'text-white'}`}>
                  SYS.TELEMETRY
                </span>
                <span className="text-[10px] text-emerald-500 font-semibold">ONLINE 99.98%</span>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <div className="text-right">
              <span className="text-[9px] text-slate-400 block uppercase">SECTOR</span>
              <span className={`font-bold text-[11px] truncate max-w-[90px] block ${isLight ? 'text-[#172033]' : 'text-slate-200'}`}>
                {cityName}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Persistent) */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 z-40 transition-all duration-300 border-r ${
          isCollapsed ? 'w-[76px]' : 'w-[275px]'
        } ${isLight ? 'border-[#D8E0EA]' : 'border-[#1E3A5F]'}`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity"
          onClick={onCloseMobile}
        >
          <div
            className="w-[280px] h-full max-w-[85vw] shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
