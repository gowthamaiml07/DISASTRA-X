import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DigitalTwinState } from '../types';
import {
  Volume2,
  VolumeX,
  Play,
  Square,
  RefreshCw,
  Settings,
  Sliders,
  Sparkles,
  Radio,
  Siren,
  Accessibility,
  ChevronDown,
  ChevronUp,
  X,
  Check,
  AlertTriangle,
  Info
} from 'lucide-react';

interface LiveStatusReaderProps {
  state: DigitalTwinState;
  className?: string;
}

export const LiveStatusReader: React.FC<LiveStatusReaderProps> = ({ state, className = '' }) => {
  // Speech API Support Check
  const isSpeechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  // Accessibility Controls & State
  const [isEnabled, setIsEnabled] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Speech Options
  const [intervalSeconds, setIntervalSeconds] = useState<number>(30); // 30s interval
  const [volume, setVolume] = useState<number>(1.0); // 0 to 1
  const [rate, setRate] = useState<number>(1.0); // 0.5 to 2
  const [pitch, setPitch] = useState<number>(1.0); // 0.5 to 1.5
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  // Auto Voice Play on Danger (OFF by default: "off the auto voice play if the danger")
  const [autoVoiceOnDanger, setAutoVoiceOnDanger] = useState<boolean>(false);

  // Announcements History & ARIA Live text
  const [ariaLiveText, setAriaLiveText] = useState<string>('');
  const [ariaAssertiveAlert, setAriaAssertiveAlert] = useState<string>('');
  const [lastAnnouncedTime, setLastAnnouncedTime] = useState<string | null>(null);
  const [announcementHistory, setAnnouncementHistory] = useState<string[]>([]);

  const previousRiskRef = useRef<string>(state.prediction.overallRisk);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load available browser voices
  useEffect(() => {
    if (!isSpeechSupported) return;

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setAvailableVoices(voices);
      if (voices.length > 0 && !selectedVoiceURI) {
        // Default to English voice or first voice
        const englishVoice = voices.find((v) => v.lang.startsWith('en')) || voices[0];
        setSelectedVoiceURI(englishVoice.voiceURI);
      }
    };

    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, [isSpeechSupported, selectedVoiceURI]);

  // Construct structured, vision-impaired optimized crisis update text
  const generateStatusScript = useCallback((): { text: string; isEmergency: boolean } => {
    const cityName = state.cityName || 'Metropolitan Area';
    const risk = state.prediction.overallRisk;
    const probability = state.prediction.overallProbability;
    const riverGauge = state.prediction.maxPredictedWaterLevelM;
    const rainFactor = state.rainIntensityFactor;

    // Filter zones with active inundation
    const criticalZones = state.zones.filter((z) => z.riskLevel === 'critical' || z.currentWaterDepthMeters > 1.2);
    const severeZones = state.zones.filter((z) => z.riskLevel === 'severe' || (z.currentWaterDepthMeters > 0.5 && z.currentWaterDepthMeters <= 1.2));

    const isEmergency = risk === 'critical' || criticalZones.length > 0 || riverGauge > 5.0;

    let script = `Flood Status Update for ${cityName}. `;

    if (isEmergency) {
      script += `CRITICAL CRISIS ALERT! Overall flood risk is ${risk.toUpperCase()} at ${probability} percent probability. `;
      script += `Maximum river stage level is predicted at ${riverGauge.toFixed(2)} meters with ${rainFactor} times monsoon rain intensity. `;

      if (criticalZones.length > 0) {
        const zoneNames = criticalZones.map((z) => z.name).join(', ');
        script += `Critical inundation detected in ${criticalZones.length} sectors: ${zoneNames}. `;
      }

      script += `Emergency evacuation orders are active. High-ridge shelters are open. Please move to elevated ground immediately.`;
    } else {
      script += `Overall flood risk is ${risk} at ${probability} percent. `;
      script += `River gauge water level is ${riverGauge.toFixed(2)} meters with ${rainFactor} times rain factor. `;

      if (severeZones.length > 0) {
        script += `${severeZones.length} sectors are experiencing moderate water accumulation: ${severeZones.map((z) => z.name).join(', ')}. `;
      } else {
        script += `All city sectors are currently within manageable thresholds. `;
      }

      script += `DISASTER-X sensors remain active.`;
    }

    return { text: script, isEmergency };
  }, [state]);

  // Speak a given text announcement
  const speakAnnouncement = useCallback(
    (customText?: string) => {
      if (!isSpeechSupported) return;

      window.speechSynthesis.cancel(); // Stop any active speech

      const { text, isEmergency } = generateStatusScript();
      const messageToSpeak = customText || text;

      // Update ARIA Live Regions for Screen Readers
      if (isEmergency) {
        setAriaAssertiveAlert(`EMERGENCY: ${messageToSpeak}`);
      } else {
        setAriaLiveText(messageToSpeak);
      }

      const utterance = new SpeechSynthesisUtterance(messageToSpeak);
      utterance.volume = volume;
      utterance.rate = rate;
      utterance.pitch = isEmergency ? pitch * 1.1 : pitch; // Slightly higher pitch for emergency

      if (selectedVoiceURI) {
        const voiceObj = availableVoices.find((v) => v.voiceURI === selectedVoiceURI);
        if (voiceObj) utterance.voice = voiceObj;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);

      const timeStr = new Date().toLocaleTimeString();
      setLastAnnouncedTime(timeStr);
      setAnnouncementHistory((prev) => [
        `[${timeStr}] ${messageToSpeak}`,
        ...(prev || []).slice(0, 4)
      ]);
    },
    [isSpeechSupported, generateStatusScript, volume, rate, pitch, selectedVoiceURI, availableVoices]
  );

  // Stop current speech
  const stopSpeech = () => {
    if (isSpeechSupported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  // Monitor status changes & handle critical danger transition (Auto voice play is OFF by default)
  useEffect(() => {
    const currentRisk = state.prediction.overallRisk;
    if (previousRiskRef.current !== 'critical' && currentRisk === 'critical') {
      // Risk spiked to critical! Keep screen readers updated via ARIA assertive live region
      setAriaAssertiveAlert(`EMERGENCY: Flood risk elevated to Critical in ${state.cityName}. Immediate action required.`);
      
      // Auto voice speech playback is OFF by default as requested
      if (autoVoiceOnDanger) {
        speakAnnouncement(`CRITICAL ALERT TRIPPED! Flood risk elevated to Critical in ${state.cityName}. Immediate action required.`);
      }
    }
    previousRiskRef.current = currentRisk;
  }, [state.prediction.overallRisk, state.cityName, speakAnnouncement, autoVoiceOnDanger]);

  // Periodic Timer effect when auto-reader is enabled
  useEffect(() => {
    if (!isEnabled) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    // Speak initial update immediately on enabling
    speakAnnouncement();

    // Set recurring timer
    timerRef.current = setInterval(() => {
      speakAnnouncement();
    }, intervalSeconds * 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isEnabled, intervalSeconds, speakAnnouncement]);

  const isEmergencyActive = state.prediction.overallRisk === 'critical';

  return (
    <aside className={`relative font-mono text-xs ${className}`}>
      
      {/* ARIA Live Region for Screen Readers (Visually Hidden) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        aria-relevant="additions text"
        className="sr-only"
      >
        {ariaLiveText}
      </div>

      {/* ARIA Assertive Live Region for Critical Emergency Alerts */}
      <div
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
      >
        {ariaAssertiveAlert}
      </div>

      {/* Floating Control Launcher Button */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          aria-expanded={isExpanded}
          aria-controls="live-status-reader-panel"
          aria-label={`Live Voice Reader for Visually Impaired. ${isEnabled ? 'Active' : 'Inactive'}`}
          className={`flex items-center space-x-2 px-3 py-2 rounded-xl border font-bold shadow-xl transition cursor-pointer ${
            isSpeaking
              ? 'bg-cyan-500 text-slate-950 border-cyan-300 ring-2 ring-cyan-400 animate-pulse'
              : isEnabled
              ? 'bg-emerald-950 text-emerald-300 border-emerald-700 hover:bg-emerald-900'
              : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-850'
          }`}
        >
          <div className="relative flex items-center justify-center">
            <Accessibility className="w-4 h-4 text-cyan-400" />
            {isSpeaking && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
            )}
          </div>

          <span className="hidden sm:inline">Voice Reader</span>
          <span
            className={`text-[9px] px-1.5 py-0.2 rounded font-black uppercase ${
              isEnabled
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isEnabled ? 'ON' : 'OFF'}
          </span>

          {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
        </button>

        {/* Quick Read Button */}
        <button
          onClick={() => speakAnnouncement()}
          aria-label="Announce Flood Status Now via Speech Synthesis"
          title="Announce current flood state now"
          className="p-2 bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 rounded-xl transition cursor-pointer"
        >
          <Volume2 className="w-4 h-4 text-cyan-400" />
        </button>
      </div>

      {/* Expanded Accessibility Panel Modal / Drawer */}
      {isExpanded && (
        <div
          id="live-status-reader-panel"
          className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 text-slate-200 animate-in fade-in"
        >
          {/* Header */}
          <div className="flex items-start justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-xl">
                <Accessibility className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-white text-sm">Live Voice Status Reader</h3>
                <p className="text-[10px] text-slate-400 font-sans">
                  ARIA-compliant speech updates for vision-impaired responders
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsExpanded(false)}
              aria-label="Close Voice Reader Settings"
              className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {!isSpeechSupported ? (
            <div className="p-3 bg-amber-950/80 border border-amber-800 rounded-xl text-amber-300 text-[11px] space-y-1">
              <div className="flex items-center space-x-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Web Speech API Unavailable</span>
              </div>
              <p className="text-slate-400 font-sans">
                Your browser does not support Speech Synthesis. Screen readers will still receive updates via ARIA Live regions.
              </p>
            </div>
          ) : (
            <>
              {/* Main Enable Toggle & Manual Trigger */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="font-bold text-white text-xs block">Periodic Voice Broadcast</span>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      Automatically reads status every {intervalSeconds} seconds
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      if (isEnabled) {
                        setIsEnabled(false);
                        stopSpeech();
                      } else {
                        setIsEnabled(true);
                      }
                    }}
                    role="switch"
                    aria-checked={isEnabled}
                    aria-label="Enable continuous periodic audio updates"
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      isEnabled ? 'bg-emerald-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        isEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Speech Control Action Buttons */}
                <div className="flex items-center space-x-2 pt-1 border-t border-slate-800">
                  {isSpeaking ? (
                    <button
                      onClick={stopSpeech}
                      aria-label="Stop Speaking Audio"
                      className="flex-1 bg-red-950 hover:bg-red-900 text-red-300 border border-red-800 font-bold py-2 px-3 rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition"
                    >
                      <Square className="w-3.5 h-3.5 text-red-400 fill-red-400" />
                      <span>Stop Speech</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => speakAnnouncement()}
                      aria-label="Announce Current Crisis Status Now"
                      className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2 px-3 rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer transition shadow-md"
                    >
                      <Play className="w-3.5 h-3.5 text-slate-950 fill-slate-950" />
                      <span>Announce Now</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Auto Voice on Danger Trigger Option (OFF by default) */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 pr-2">
                    <div className="flex items-center space-x-1.5">
                      <VolumeX className="w-3.5 h-3.5 text-red-400" />
                      <span className="font-bold text-white text-xs block">Auto Voice on Danger</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
                        autoVoiceOnDanger
                          ? 'bg-red-500 text-slate-950'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}>
                        {autoVoiceOnDanger ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 block font-sans">
                      Automatically speak aloud when flood risk transitions to Critical danger (Currently OFF)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (autoVoiceOnDanger) {
                        setAutoVoiceOnDanger(false);
                        stopSpeech();
                      } else {
                        setAutoVoiceOnDanger(true);
                      }
                    }}
                    role="switch"
                    aria-checked={autoVoiceOnDanger}
                    aria-label="Toggle auto voice playback on danger"
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      autoVoiceOnDanger ? 'bg-red-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        autoVoiceOnDanger ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Settings Sliders & Voice Select */}
              <div className="space-y-3 font-sans text-[11px]">
                {/* Interval Selector */}
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-300 font-mono font-bold">
                    <span>Broadcast Frequency:</span>
                    <span className="text-cyan-400">{intervalSeconds}s Interval</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 font-mono text-[10px]">
                    {[15, 30, 60, 120].map((sec) => (
                      <button
                        key={sec}
                        onClick={() => setIntervalSeconds(sec)}
                        aria-label={`Set interval to ${sec} seconds`}
                        className={`py-1 rounded border font-bold transition cursor-pointer ${
                          intervalSeconds === sec
                            ? 'bg-cyan-950 text-cyan-300 border-cyan-500'
                            : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                        }`}
                      >
                        {sec}s
                      </button>
                    ))}
                  </div>
                </div>

                {/* Voice Selection Dropdown */}
                {availableVoices.length > 0 && (
                  <div className="space-y-1">
                    <label htmlFor="voice-select-dropdown" className="text-slate-300 font-mono font-bold block">
                      Synthesizer Voice:
                    </label>
                    <select
                      id="voice-select-dropdown"
                      value={selectedVoiceURI}
                      onChange={(e) => setSelectedVoiceURI(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-lg p-1.5 text-[11px] font-mono focus:outline-none focus:border-cyan-500 cursor-pointer"
                    >
                      {availableVoices.map((v) => (
                        <option key={v.voiceURI} value={v.voiceURI}>
                          {v.name} ({v.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Speech Rate & Pitch Sliders */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px] text-slate-400">
                      <span>Speed Rate:</span>
                      <span className="text-cyan-400 font-bold">{rate}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.7"
                      max="1.5"
                      step="0.1"
                      value={rate}
                      onChange={(e) => setRate(Number(e.target.value))}
                      aria-label="Speech Speed Rate"
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px] text-slate-400">
                      <span>Volume:</span>
                      <span className="text-cyan-400 font-bold">{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.1"
                      value={volume}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      aria-label="Audio Volume Level"
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Last Announcement Log */}
              {announcementHistory.length > 0 && (
                <div className="bg-slate-900/90 p-2.5 rounded-xl border border-slate-800 space-y-1">
                  <div className="text-[10px] text-slate-400 font-bold uppercase flex items-center justify-between">
                    <span>LATEST AUDIO BROADCAST</span>
                    {lastAnnouncedTime && <span>{lastAnnouncedTime}</span>}
                  </div>
                  <p className="text-[11px] text-slate-300 font-mono leading-snug line-clamp-3">
                    {announcementHistory[0]}
                  </p>
                </div>
              )}
            </>
          )}

          {/* ARIA Note Footer */}
          <div className="text-[10px] text-slate-500 border-t border-slate-800/80 pt-2 flex items-center space-x-1.5 font-sans">
            <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>Screen readers dynamically read status updates via role="status" and role="alert" live regions.</span>
          </div>

        </div>
      )}

    </aside>
  );
};
