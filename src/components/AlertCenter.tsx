import React, { useState, useEffect } from 'react';
import {
  Bell,
  Radio,
  FileText,
  Users,
  BarChart3,
  History,
  Sparkles,
  Smartphone,
  ShieldAlert,
  Zap,
  Activity,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { DigitalTwinState, HazardEvent } from '../types';
import {
  DisasterCategory,
  AlertStage,
  AlertSeverityLevel,
  RecipientContact,
  AISeverityAssessment,
  SafeShelterRecommendation,
  BroadcastIncidentRecord,
  AIStrategicRecommendation,
  AlertTemplate
} from '../types/alertEngine';
import { INITIAL_RECIPIENT_CONTACTS } from '../data/alertRecipientsData';
import { DISASTER_TEMPLATES } from '../data/alertTemplatesData';
import {
  classifyDisasterSeverity,
  calculateGISHazardZones,
  prioritizeRecipients,
  recommendSafeShelter,
  generateDynamicEmergencyMessages,
  generateAIStrategicRecommendation,
  generateAlertFingerprint
} from '../utils/alertPipelineEngine';
import { PipelineVisualizer } from './alertCenter/PipelineVisualizer';
import { ActiveAlertsView } from './alertCenter/ActiveAlertsView';
import { TemplateLibraryView } from './alertCenter/TemplateLibraryView';
import { BroadcastCenterView } from './alertCenter/BroadcastCenterView';
import { RecipientManagerView } from './alertCenter/RecipientManagerView';
import { DeliveryMonitorView } from './alertCenter/DeliveryMonitorView';
import { AlertHistoryAuditView } from './alertCenter/AlertHistoryAuditView';
import { AIRecommendationPanel } from './alertCenter/AIRecommendationPanel';
import { InstantDisasterSMSCard } from './alertCenter/InstantDisasterSMSCard';
import { USER_GMAIL_ID } from '../utils/disasterSmsSender';

interface AlertCenterProps {
  digitalTwinState?: DigitalTwinState;
  onOpenNotificationsModal?: () => void;
}

export const AlertCenter: React.FC<AlertCenterProps> = ({
  digitalTwinState,
  onOpenNotificationsModal
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'active' | 'templates' | 'broadcast' | 'recipients' | 'delivery' | 'history' | 'ai_rec' | 'sms_studio'
  >('active');

  // Core Alert State
  const [category, setCategory] = useState<DisasterCategory>('flood');
  const [stage, setStage] = useState<AlertStage>('evacuation');
  const [zoneName, setZoneName] = useState<string>('Chooralmala–Meppadi, Wayanad');
  const [centerLat, setCenterLat] = useState<number>(11.5512);
  const [centerLng, setCenterLng] = useState<number>(76.1284);
  const [targetRadiusKm, setTargetRadiusKm] = useState<number>(5.0);

  // Sensor Telemetry
  const [rainfallMm, setRainfallMm] = useState<number>(184.0);
  const [waterDepthMeters, setWaterDepthMeters] = useState<number>(2.45);
  const [riverDischarge, setRiverDischarge] = useState<number>(2850);
  const [soilSaturation, setSoilSaturation] = useState<number>(96);
  const [windSpeed, setWindSpeed] = useState<number>(45);

  // Computed AI Assessment & Safe Shelter
  const [assessment, setAssessment] = useState<AISeverityAssessment>(() =>
    classifyDisasterSeverity({
      rainfallMm: 184,
      riverStageMeters: 4.85,
      windSpeedKmh: 45,
      soilSaturationPercent: 96,
      historicalMultiplier: 1.8
    })
  );

  const [shelter, setShelter] = useState<SafeShelterRecommendation>(() =>
    recommendSafeShelter(11.5512, 76.1284, 2.45)
  );

  // Recipient Contacts List
  const [contacts, setContacts] = useState<RecipientContact[]>(() =>
    prioritizeRecipients(INITIAL_RECIPIENT_CONTACTS, 11.5512, 76.1284, 5.0, 'CRITICAL')
  );

  // Generated Dynamic Messages
  const [generatedMessages, setGeneratedMessages] = useState(() =>
    generateDynamicEmergencyMessages({
      category: 'flood',
      stage: 'evacuation',
      zoneName: 'Chooralmala–Meppadi, Wayanad',
      waterDepthMeters: 2.45,
      rainfallMm: 184,
      riverDischarge: 2850,
      shelter: recommendSafeShelter(11.5512, 76.1284, 2.45)
    })
  );

  // AI Strategic Recommendation
  const [aiRecommendation, setAiRecommendation] = useState<AIStrategicRecommendation>(() =>
    generateAIStrategicRecommendation({
      category: 'flood',
      severity: 'CRITICAL',
      zoneName: 'Chooralmala–Meppadi, Wayanad',
      rainfallMm: 184,
      waterDepthMeters: 2.45,
      shelter: recommendSafeShelter(11.5512, 76.1284, 2.45),
      affectedPop: 8520
    })
  );

  // Incident History
  const [historyRecords, setHistoryRecords] = useState<BroadcastIncidentRecord[]>([
    {
      alertId: 'ALT-884210',
      incidentId: 'INC-WYND-2026-08',
      fingerprintHash: 'SHA256:7f4a2b91c83e10fa',
      operator: `Incident Commander (${USER_GMAIL_ID})`,
      disasterCategory: 'flood',
      zoneName: 'Chooralmala–Meppadi, Wayanad',
      severity: 'CRITICAL',
      stage: 'evacuation',
      targetRadiusKm: 5.0,
      totalRecipients: 1264,
      channels: ['sms', 'push', 'dashboard', 'google_messages', 'mobile_sms'],
      deliveryStatus: 'delivered',
      timestamp: '20 Aug 2026 09:45 AM IST',
      approvedAt: '20 Aug 2026 09:44 AM IST',
      completedAt: '20 Aug 2026 09:46 AM IST',
      deliveredCount: 1244,
      failedCount: 10,
      retryingCount: 10,
      retryAttempts: 1,
      fullMessageText: `🚨 NDMA CRITICAL FLOOD EVACUATION DIRECTIVE: Chooralmala–Meppadi, Wayanad\nWater Depth: 2.45m | Evacuate now to Govt High School.`,
      compactMessageText: `🚨 [CRITICAL FLOOD] Chooralmala–Meppadi: Water 2.45m rising. Evacuate to Govt High School. Helpline: 112`,
      shelterAssigned: 'Government Higher Secondary School',
      isRecoveryAllClear: false
    },
    {
      alertId: 'ALT-773190',
      incidentId: 'INC-CHN-2026-07',
      fingerprintHash: 'SHA256:3e8b11dc90f42a18',
      operator: 'State Control Room Desk',
      disasterCategory: 'urban_flood',
      zoneName: 'Velachery Basin, Chennai',
      severity: 'HIGH',
      stage: 'warning',
      targetRadiusKm: 3.0,
      totalRecipients: 840,
      channels: ['sms', 'push', 'dashboard'],
      deliveryStatus: 'delivered',
      timestamp: '18 Aug 2026 04:30 PM IST',
      approvedAt: '18 Aug 2026 04:29 PM IST',
      completedAt: '18 Aug 2026 04:32 PM IST',
      deliveredCount: 832,
      failedCount: 4,
      retryingCount: 4,
      retryAttempts: 1,
      fullMessageText: `⚠️ NDMA URBAN BASIN FLOOD ALERT: Velachery, Chennai\nStormwater capacity overwhelmed. Move vehicles to high ground.`,
      compactMessageText: `⚠️ [URBAN FLOOD] Velachery: Street water 1.2m rising. Disconnect basements. Helpline: 112`,
      shelterAssigned: 'Velachery Community Hall',
      isRecoveryAllClear: false
    }
  ]);

  // Recalculate messages and contacts whenever core params change
  useEffect(() => {
    const updatedMessages = generateDynamicEmergencyMessages({
      category,
      stage,
      zoneName,
      waterDepthMeters,
      rainfallMm,
      riverDischarge,
      shelter
    });
    setGeneratedMessages(updatedMessages);

    const updatedContacts = prioritizeRecipients(
      INITIAL_RECIPIENT_CONTACTS,
      centerLat,
      centerLng,
      targetRadiusKm,
      assessment.overallSeverity
    );
    setContacts(updatedContacts);

    const updatedRec = generateAIStrategicRecommendation({
      category,
      severity: assessment.overallSeverity,
      zoneName,
      rainfallMm,
      waterDepthMeters,
      shelter,
      affectedPop: Math.round(targetRadiusKm * 1704)
    });
    setAiRecommendation(updatedRec);
  }, [category, stage, zoneName, waterDepthMeters, rainfallMm, riverDischarge, targetRadiusKm, centerLat, centerLng]);

  // 1-Click Load Demo Scenario: Chooralmala–Meppadi, Wayanad
  const handleLoadWayanadDemoScenario = () => {
    setCategory('flood');
    setStage('evacuation');
    setZoneName('Chooralmala–Meppadi, Wayanad');
    setCenterLat(11.5512);
    setCenterLng(76.1284);
    setTargetRadiusKm(5.0);
    setRainfallMm(184);
    setWaterDepthMeters(2.45);
    setRiverDischarge(2850);
    setSoilSaturation(96);
    setWindSpeed(45);

    const newAssessment = classifyDisasterSeverity({
      rainfallMm: 184,
      riverStageMeters: 4.85,
      windSpeedKmh: 45,
      soilSaturationPercent: 96,
      historicalMultiplier: 1.8
    });
    setAssessment(newAssessment);

    const newShelter = recommendSafeShelter(11.5512, 76.1284, 2.45);
    setShelter(newShelter);

    setActiveSubTab('active');
  };

  const handleSelectTemplate = (tmpl: AlertTemplate) => {
    setCategory(tmpl.category);
    setStage(tmpl.stage);
    setActiveSubTab('broadcast');
  };

  const handleAcceptAIRecommendation = (rec: AIStrategicRecommendation) => {
    setCategory(rec.recommendedCategory);
    setStage(rec.recommendedStage);
    setTargetRadiusKm(rec.recommendedRadiusKm);
    setShelter(rec.recommendedShelter);
    setActiveSubTab('broadcast');
  };

  const handleToggleContact = (id: string) => {
    setContacts(prev =>
      prev.map(c => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  };

  const handleSelectAllContacts = (select: boolean) => {
    setContacts(prev => prev.map(c => ({ ...c, selected: select })));
  };

  const handleRadiusChange = (r: number) => {
    setTargetRadiusKm(r);
  };

  const handleBroadcastComplete = (newIncident: BroadcastIncidentRecord) => {
    setHistoryRecords(prev => [newIncident, ...prev]);
  };

  const subNavItems = [
    { id: 'active', label: '1. Active Alerts', icon: ShieldAlert, badge: 'LIVE' },
    { id: 'templates', label: '2. Template Library', icon: FileText, badge: '10 Categories' },
    { id: 'broadcast', label: '3. Broadcast Center', icon: Radio, badge: 'Dispatch' },
    { id: 'recipients', label: '4. Recipient Manager', icon: Users, badge: `${contacts.filter(c => c.selected).length}` },
    { id: 'delivery', label: '5. Delivery Monitor', icon: BarChart3, badge: '98.4%' },
    { id: 'history', label: '6. Alert History & Audit', icon: History, badge: `${historyRecords.length}` },
    { id: 'ai_rec', label: '7. AI Recommendation', icon: Sparkles, badge: 'Auto' },
    { id: 'sms_studio', label: '8. Disaster SMS Studio', icon: Smartphone, badge: 'NDMA' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. TOP 16-STAGE ANIMATED PIPELINE VISUALIZER */}
      <PipelineVisualizer
        currentStageId={activeSubTab === 'broadcast' ? 13 : activeSubTab === 'delivery' ? 14 : 2}
        onSelectStage={(stageId) => {
          if (stageId === 8 || stageId === 9) setActiveSubTab('templates');
          else if (stageId === 4 || stageId === 5 || stageId === 6) setActiveSubTab('recipients');
          else if (stageId === 11 || stageId === 12 || stageId === 13) setActiveSubTab('broadcast');
          else if (stageId === 14 || stageId === 15) setActiveSubTab('delivery');
          else if (stageId === 16) setActiveSubTab('history');
          else setActiveSubTab('active');
        }}
      />

      {/* 2. SUB-NAVIGATION TOOLBAR (8 Module Views) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-2 shadow-xl backdrop-blur-md">
        <div className="flex items-center space-x-1.5 overflow-x-auto no-scrollbar py-1">
          {subNavItems.map(item => {
            const Icon = item.icon;
            const isActive = activeSubTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveSubTab(item.id as any)}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold transition cursor-pointer shrink-0 border ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-600/30'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white hover:bg-slate-900 hover:border-slate-700'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-cyan-400'}`} />
                <span>{item.label}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${
                  isActive ? 'bg-blue-900 text-blue-100' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}>
                  {item.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE SUB-VIEW CONTENT */}
      {activeSubTab === 'active' && (
        <ActiveAlertsView
          assessment={assessment}
          shelter={shelter}
          recommendation={aiRecommendation}
          fullMessage={generatedMessages.fullMessage}
          compactMessage={generatedMessages.compactMessage}
          allClearMessage={generatedMessages.allClearMessage}
          zoneName={zoneName}
          onLoadWayanadDemoScenario={handleLoadWayanadDemoScenario}
          onAcceptAIRecommendation={handleAcceptAIRecommendation}
          onNavigateToBroadcast={() => setActiveSubTab('broadcast')}
          onNavigateToTemplates={() => setActiveSubTab('templates')}
          onNavigateToRecipients={() => setActiveSubTab('recipients')}
        />
      )}

      {activeSubTab === 'templates' && (
        <TemplateLibraryView onSelectTemplate={handleSelectTemplate} />
      )}

      {activeSubTab === 'broadcast' && (
        <BroadcastCenterView
          selectedRecipients={contacts.filter(c => c.selected)}
          fullMessage={generatedMessages.fullMessage}
          compactMessage={generatedMessages.compactMessage}
          category={category}
          severity={assessment.overallSeverity}
          stage={stage}
          zoneName={zoneName}
          targetRadiusKm={targetRadiusKm}
          onBroadcastComplete={handleBroadcastComplete}
        />
      )}

      {activeSubTab === 'recipients' && (
        <RecipientManagerView
          contacts={contacts}
          selectedRadiusKm={targetRadiusKm}
          onRadiusChange={handleRadiusChange}
          onToggleContact={handleToggleContact}
          onSelectAll={handleSelectAllContacts}
        />
      )}

      {activeSubTab === 'delivery' && (
        <DeliveryMonitorView
          totalRecipients={contacts.filter(c => c.selected).length}
          deliverySuccessRate={98.4}
        />
      )}

      {activeSubTab === 'history' && (
        <AlertHistoryAuditView history={historyRecords} />
      )}

      {activeSubTab === 'ai_rec' && (
        <div className="space-y-6">
          <AIRecommendationPanel
            recommendation={aiRecommendation}
            onAcceptRecommendation={handleAcceptAIRecommendation}
          />
          <InstantDisasterSMSCard
            fullMessage={generatedMessages.fullMessage}
            compactMessage={generatedMessages.compactMessage}
            allClearMessage={generatedMessages.allClearMessage}
            zoneName={zoneName}
            severity={assessment.overallSeverity}
            onBroadcastClick={() => setActiveSubTab('broadcast')}
          />
        </div>
      )}

      {activeSubTab === 'sms_studio' && (
        <InstantDisasterSMSCard
          fullMessage={generatedMessages.fullMessage}
          compactMessage={generatedMessages.compactMessage}
          allClearMessage={generatedMessages.allClearMessage}
          zoneName={zoneName}
          severity={assessment.overallSeverity}
          onBroadcastClick={() => setActiveSubTab('broadcast')}
        />
      )}
    </div>
  );
};
