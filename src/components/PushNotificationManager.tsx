import React, { useState, useEffect, useRef } from 'react';
import {
  Bell,
  BellRing,
  BellOff,
  ShieldAlert,
  AlertTriangle,
  Volume2,
  CheckCircle2,
  X,
  ExternalLink,
  Smartphone,
  Check,
  Zap,
  Radio,
  Sliders,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { DigitalTwinState } from '../types';

interface PushNotificationManagerProps {
  state: DigitalTwinState;
  onNavigateToEvacuation?: () => void;
}

export interface NotificationHistoryItem {
  id: string;
  timestamp: string;
  title: string;
  body: string;
  riskPercent: number;
  location: string;
  type: 'browser_push' | 'in_app_mobile';
  severity: 'critical' | 'warning';
}

export const PushNotificationManager: React.FC<PushNotificationManagerProps> = ({
  state,
  onNavigateToEvacuation
}) => {
  const [permission, setPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'default'
  );

  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(true);
  const [activeToast, setActiveToast] = useState<NotificationHistoryItem | null>(null);
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [testThreshold, setTestThreshold] = useState<number>(90);

  const lastNotifiedRiskRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Calculate current dynamic simulated risk percentage (0 - 100%)
  const maxWater = state.prediction.maxPredictedWaterLevelM || 1.8;
  const criticalZoneCount = state.zones.filter((z) => z.riskLevel === 'critical').length;
  const calculatedRiskPercent = Math.min(
    99,
    Math.max(
      45,
      Math.round((maxWater / 3.4) * 85 + criticalZoneCount * 8 + (state.rainIntensityFactor || 1.5) * 5)
    )
  );

  // Check browser Notification support
  const isBrowserNotificationSupported = typeof window !== 'undefined' && 'Notification' in window;

  // Request Browser Push Notification Permission
  const handleRequestPermission = async () => {
    if (!isBrowserNotificationSupported) {
      alert('Browser Notification API is not supported in this environment.');
      return;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result === 'granted') {
        triggerPushAlert(
          '🔔 GeoGuard Early Warning Active',
          `Mobile push alerts configured for ${state.cityName}. You will receive instant notifications when risk exceeds 90%.`,
          calculatedRiskPercent,
          'warning'
        );
      }
    } catch (err) {
      console.error('Notification permission error:', err);
    }
  };

  // Play Alert Audio Sound
  const playAlertSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      // Audio context fallback
    }
  };

  // Trigger Notification Handler (Both Browser Push + Mobile Toast)
  const triggerPushAlert = (
    title: string,
    body: string,
    riskPercent: number,
    severity: 'critical' | 'warning' = 'critical'
  ) => {
    const newAlert: NotificationHistoryItem = {
      id: `push-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toLocaleTimeString(),
      title,
      body,
      riskPercent,
      location: state.cityName,
      type: permission === 'granted' ? 'browser_push' : 'in_app_mobile',
      severity
    };

    // 1. Browser Native Notification API Call
    if (isBrowserNotificationSupported && permission === 'granted' && notificationsEnabled) {
      try {
        new Notification(title, {
          body,
          icon: 'https://cdn-icons-png.flaticon.com/512/564/564619.png',
          tag: 'geoguard-flood-alert',
          requireInteraction: true
        });
      } catch (err) {
        console.warn('Browser push failed, displaying fallback in-app alert.', err);
      }
    }

    // 2. Play Audio Alert
    playAlertSound();

    // 3. Set In-App Toast & History
    setActiveToast(newAlert);
    setHistory((prev) => [newAlert, ...(prev || []).slice(0, 19)]);

    // Auto dismiss toast after 9 seconds
    setTimeout(() => {
      setActiveToast((curr) => (curr?.id === newAlert.id ? null : curr));
    }, 9000);
  };

  // Automated Risk Threshold Monitoring Effect (>90% Trigger)
  useEffect(() => {
    if (!notificationsEnabled) return;

    // Trigger alert if calculated risk percentage exceeds 90% and hasn't notified for this level yet
    if (calculatedRiskPercent >= 90 && lastNotifiedRiskRef.current < 90) {
      lastNotifiedRiskRef.current = calculatedRiskPercent;

      const title = `🚨 CRITICAL FLOOD ALERT (${calculatedRiskPercent}% RISK)`;
      const body = `Extreme risk threshold exceeded in ${state.cityName}! Max predicted water level: ${state.prediction.maxPredictedWaterLevelM}m. Evacuate immediately!`;

      triggerPushAlert(title, body, calculatedRiskPercent, 'critical');
    } else if (calculatedRiskPercent < 85) {
      // Reset threshold trigger when risk drops back down
      lastNotifiedRiskRef.current = calculatedRiskPercent;
    }
  }, [calculatedRiskPercent, notificationsEnabled, state.cityName, state.prediction.maxPredictedWaterLevelM]);

  // Test Simulation Trigger (>95% Risk Alert)
  const handleSimulateCriticalSurge = () => {
    const surgeRisk = 96;
    lastNotifiedRiskRef.current = 0; // force re-fire
    triggerPushAlert(
      `🚨 TEST ALERT: EXTREME SURGE (${surgeRisk}% RISK)`,
      `Simulated 95%+ flash flood surge in ${state.cityName}. High ground evacuation routes active.`,
      surgeRisk,
      'critical'
    );
  };

  return (
    <>
      {/* Header Notification Toggle Pill */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsModalOpen(true)}
          className={`relative px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center space-x-1.5 border transition cursor-pointer shadow-lg ${
            calculatedRiskPercent >= 90
              ? 'bg-red-950/90 text-red-300 border-red-700 animate-pulse'
              : permission === 'granted'
              ? 'bg-emerald-950/90 text-emerald-300 border-emerald-800'
              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
          }`}
        >
          {permission === 'granted' ? (
            <BellRing className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Bell className="w-3.5 h-3.5 text-cyan-400" />
          )}

          <span className="hidden sm:inline">
            PUSH ALERTS: <strong>{calculatedRiskPercent}% RISK</strong>
          </span>

          {calculatedRiskPercent >= 90 && (
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
        </button>
      </div>

      {/* Floating In-App Mobile Push Alert Toast (Top Right) */}
      {activeToast && (
        <div className="fixed top-16 right-4 z-[9999] max-w-sm w-full bg-slate-950 border-2 border-red-600 rounded-2xl p-4 shadow-2xl animate-in slide-in-from-top duration-300 space-y-3 font-mono">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-red-600 text-slate-950 rounded-xl font-bold animate-bounce">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] text-red-400 font-extrabold uppercase tracking-wider block">
                  REAL-TIME MOBILE PUSH ALERT
                </span>
                <h4 className="text-sm font-black text-white leading-tight">{activeToast.title}</h4>
              </div>
            </div>

            <button
              onClick={() => setActiveToast(null)}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-900 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">{activeToast.body}</p>

          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-800">
            <span className="text-slate-400">Timestamp: {activeToast.timestamp}</span>
            {onNavigateToEvacuation && (
              <button
                onClick={() => {
                  setActiveToast(null);
                  onNavigateToEvacuation();
                }}
                className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center space-x-1 cursor-pointer"
              >
                <span>Navigate to Shelter</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Push Notification Manager Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-5 font-mono text-xs">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center space-x-2">
                <div className="p-2.5 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-xl">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">Browser Push Notification Settings</h3>
                  <p className="text-[11px] text-slate-400">Real-time mobile engagement when risk threshold exceeds 90%</p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Permission Status Box */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-bold uppercase text-[10px]">Browser Permission Status</span>
                <span
                  className={`px-2.5 py-1 rounded-full font-bold uppercase text-[10px] ${
                    permission === 'granted'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : permission === 'denied'
                      ? 'bg-red-950 text-red-300 border border-red-800'
                      : 'bg-amber-950 text-amber-300 border border-amber-800'
                  }`}
                >
                  {permission.toUpperCase()}
                </span>
              </div>

              {permission !== 'granted' && (
                <div className="space-y-2">
                  <p className="text-slate-300 text-[11px]">
                    Enable native OS & browser push notifications to receive instant mobile warnings even when the app tab is minimized.
                  </p>
                  <button
                    onClick={handleRequestPermission}
                    className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer shadow-lg"
                  >
                    <BellRing className="w-4 h-4 fill-slate-950" />
                    <span>Grant Browser Push Notification Permission</span>
                  </button>
                </div>
              )}

              {permission === 'granted' && (
                <div className="flex items-center space-x-2 text-emerald-400 text-[11px] font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Browser Push Notifications Active & Subscribed for {state.cityName}!</span>
                </div>
              )}
            </div>

            {/* Dynamic Risk Gauge & Threshold Controls */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-bold uppercase">CURRENT SIMULATED RISK THRESHOLD</span>
                <span
                  className={`font-black text-sm ${
                    calculatedRiskPercent >= 90 ? 'text-red-400' : 'text-cyan-400'
                  }`}
                >
                  {calculatedRiskPercent}% RISK
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-900 h-3 rounded-full overflow-hidden border border-slate-800 p-0.5">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    calculatedRiskPercent >= 90
                      ? 'bg-gradient-to-r from-red-500 to-amber-500 animate-pulse'
                      : 'bg-gradient-to-r from-cyan-500 to-blue-500'
                  }`}
                  style={{ width: `${calculatedRiskPercent}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0% Safe</span>
                <span className="text-amber-400 font-bold">90% Notification Trigger</span>
                <span>100% Extreme Inundation</span>
              </div>
            </div>

            {/* Test Simulation Controls */}
            <div className="space-y-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">TEST NOTIFICATION ENGINE</span>
              <button
                onClick={handleSimulateCriticalSurge}
                className="w-full bg-red-950 hover:bg-red-900 text-red-200 border border-red-700 font-bold py-2.5 rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-red-400 animate-pulse" />
                <span>Simulate 95%+ Critical Surge Push Alert</span>
              </button>
            </div>

            {/* Notification Log History */}
            <div className="space-y-2">
              <span className="text-slate-400 font-bold uppercase text-[10px] block">NOTIFICATION ALERT LOG HISTORY</span>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 text-[11px]">
                {history.length === 0 ? (
                  <div className="text-slate-500 italic py-3 text-center">No push alerts triggered yet.</div>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className="p-2 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center"
                    >
                      <div>
                        <span className="font-bold text-white">{item.title}</span>
                        <span className="text-slate-400 text-[10px] block">{item.body}</span>
                      </div>
                      <span className="text-[10px] text-cyan-400 font-mono shrink-0 ml-2">{item.timestamp}</span>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </>
  );
};
