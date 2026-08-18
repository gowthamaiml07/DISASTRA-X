import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Phone,
  PhoneOff,
  Activity,
  Sparkles,
  Bot,
  Radio,
  ShieldAlert,
  Zap,
  RefreshCw,
  X,
  MessageSquare,
  User,
  ExternalLink,
  Navigation,
  Compass,
  AlertTriangle,
  Siren,
  Settings
} from 'lucide-react';
import { DigitalTwinState } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  digitalTwinState: DigitalTwinState;
}

interface TranscriptTurn {
  id: string;
  speaker: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

const VOICE_OPTIONS = [
  { id: 'Zephyr', name: 'Zephyr (Authoritative Tactical)', gender: 'Male' },
  { id: 'Puck', name: 'Puck (Direct Operational)', gender: 'Male' },
  { id: 'Kore', name: 'Kore (Calm Emergency Response)', gender: 'Female' },
  { id: 'Charon', name: 'Charon (Deep Command)', gender: 'Male' },
  { id: 'Fenrir', name: 'Fenrir (Rapid Rescue)', gender: 'Male' }
];

const QUICK_VOICE_PROMPTS = [
  "What is the current flood emergency status for my location?",
  "Formulate an immediate 5-step evacuation plan with high ground routes.",
  "What NDRF rescue boats and medical kits are staged nearby?",
  "Is the Mithi river gauge crossing the critical threshold?"
];

export const LiveVoiceAssistantModal: React.FC<Props> = ({
  isOpen,
  onClose,
  digitalTwinState
}) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr');
  const [statusText, setStatusText] = useState<string>('Ready for Voice Conversation');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isUserTalking, setIsUserTalking] = useState(false);
  const [transcripts, setTranscripts] = useState<TranscriptTurn[]>([]);
  const [volumeLevel, setVolumeLevel] = useState<number>(0);

  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTranscripts([
        {
          id: 'welcome-1',
          speaker: 'assistant',
          text: `Tactical Voice Channel Operational. Connected to Gemini 3.1 Flash Live API. Active location: ${digitalTwinState.cityName}. River Gauge: ${digitalTwinState.prediction.maxPredictedWaterLevelM}m. Click 'Start Live Voice Call' to speak in real-time.`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } else {
      handleDisconnect();
    }
  }, [isOpen]);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcripts]);

  // Visualizer loop
  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let phase = 0;

    const renderWave = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const width = canvas.width;
      const height = canvas.height;
      const centerY = height / 2;

      ctx.beginPath();
      ctx.lineWidth = 2;

      if (isConnected) {
        if (isSpeaking) {
          ctx.strokeStyle = '#06b6d4'; // Cyan
        } else if (isUserTalking) {
          ctx.strokeStyle = '#10b981'; // Emerald
        } else {
          ctx.strokeStyle = '#3b82f6'; // Blue
        }
      } else {
        ctx.strokeStyle = '#475569'; // Slate
      }

      const activeAmp = isConnected
        ? (isSpeaking ? 30 : isUserTalking ? 25 : 8)
        : 3;

      for (let x = 0; x < width; x++) {
        const angle = (x / width) * Math.PI * 4 + phase;
        const y = centerY + Math.sin(angle) * activeAmp * Math.sin((x / width) * Math.PI);
        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }
      ctx.stroke();

      phase += isSpeaking ? 0.15 : isUserTalking ? 0.12 : 0.04;
      animFrameRef.current = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [isConnected, isSpeaking, isUserTalking]);

  // Audio helper: Convert float32 array to 16-bit PCM little endian base64
  const pcmToBase64 = (float32Array: Float32Array): string => {
    const pcm16 = new Int16Array(float32Array.length);
    for (let i = 0; i < float32Array.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Array[i]));
      pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    let binary = '';
    const bytes = new Uint8Array(pcm16.buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  // Audio helper: Play incoming 24kHz raw PCM base64 chunk
  const playAudioChunk = (base64Audio: string) => {
    try {
      if (!outputAudioCtxRef.current) {
        outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }
      const ctx = outputAudioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const binary = atob(base64Audio);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const int16Array = new Int16Array(bytes.buffer);
      const float32Array = new Float32Array(int16Array.length);
      for (let i = 0; i < int16Array.length; i++) {
        float32Array[i] = int16Array[i] / 32768.0;
      }

      const buffer = ctx.createBuffer(1, float32Array.length, 24000);
      buffer.getChannelData(0).set(float32Array);

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);

      const currentTime = ctx.currentTime;
      if (nextStartTimeRef.current < currentTime) {
        nextStartTimeRef.current = currentTime;
      }

      source.start(nextStartTimeRef.current);
      nextStartTimeRef.current += buffer.duration;

      setIsSpeaking(true);
      source.onended = () => {
        if (ctx.currentTime >= nextStartTimeRef.current - 0.05) {
          setIsSpeaking(false);
        }
      };
    } catch (err) {
      console.error('Error playing audio chunk:', err);
    }
  };

  const handleStartCall = async () => {
    setErrorMessage(null);
    setIsConnecting(true);
    setStatusText('Establishing Live Voice WebSocket Connection...');

    try {
      // Setup output audio context at 24000Hz
      outputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;

      // Request microphone stream at 16000Hz
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true
        }
      });
      mediaStreamRef.current = stream;

      inputAudioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      const source = inputAudioCtxRef.current.createMediaStreamSource(stream);
      const processor = inputAudioCtxRef.current.createScriptProcessor(4096, 1, 1);
      scriptProcessorRef.current = processor;

      // Connect WebSocket to backend proxy
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live-ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnecting(false);
        setIsConnected(true);
        setStatusText('Connected to Gemini 3.1 Flash Live API (Voice Session Active)');

        // Send initial context setup message
        const setupMsg = {
          text: `System Context: You are the AI Tactical Emergency Commander for ${digitalTwinState.cityName}. Current River Gauge: ${digitalTwinState.prediction.maxPredictedWaterLevelM}m. Selected Voice: ${selectedVoice}. Respond concisely and calmly.`
        };
        ws.send(JSON.stringify(setupMsg));

        // Start processing microphone audio
        processor.onaudioprocess = (e) => {
          if (isMuted || ws.readyState !== WebSocket.OPEN) return;

          const inputData = e.inputBuffer.getChannelData(0);
          // Calculate RMS volume level for UI
          let sum = 0;
          for (let i = 0; i < inputData.length; i++) {
            sum += inputData[i] * inputData[i];
          }
          const rms = Math.sqrt(sum / inputData.length);
          setVolumeLevel(rms);
          setIsUserTalking(rms > 0.015);

          const base64Pcm = pcmToBase64(inputData);
          ws.send(JSON.stringify({ audio: base64Pcm }));
        };

        source.connect(processor);
        processor.connect(inputAudioCtxRef.current.destination);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.error) {
            setErrorMessage(data.error);
            setStatusText('Live API Error Encountered');
            return;
          }

          if (data.audio) {
            playAudioChunk(data.audio);
          }

          if (data.text) {
            setTranscripts(prev => {
              const last = prev[prev.length - 1];
              if (last && last.speaker === 'assistant') {
                return [
                  ...prev.slice(0, -1),
                  { ...last, text: last.text + ' ' + data.text }
                ];
              } else {
                return [
                  ...prev,
                  {
                    id: `tr-${Date.now()}`,
                    speaker: 'assistant',
                    text: data.text,
                    timestamp: new Date().toLocaleTimeString()
                  }
                ];
              }
            });
          }

          if (data.interrupted) {
            setIsSpeaking(false);
            if (outputAudioCtxRef.current) {
              nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
            }
          }
        } catch (e) {
          console.error("Error handling WS message:", e);
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket error:", err);
        setErrorMessage("WebSocket connection error to Live API server.");
        setIsConnecting(false);
        setIsConnected(false);
      };

      ws.onclose = () => {
        setIsConnected(false);
        setIsConnecting(false);
        setStatusText("Live Voice Call Ended");
      };

    } catch (err: any) {
      console.error("Failed to start live call:", err);
      setIsConnecting(false);
      setIsConnected(false);
      if (err.name === 'NotAllowedError') {
        setErrorMessage("Microphone permission was denied. Please grant microphone access to enable real-time voice conversations.");
      } else {
        setErrorMessage(`Failed to initialize microphone or AudioContext: ${err.message}`);
      }
    }
  };

  const handleDisconnect = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (scriptProcessorRef.current) {
      scriptProcessorRef.current.disconnect();
      scriptProcessorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close();
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close();
      outputAudioCtxRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }

    setIsConnected(false);
    setIsConnecting(false);
    setIsSpeaking(false);
    setIsUserTalking(false);
    setStatusText("Voice Session Terminated");
  };

  const sendTextQuery = (text: string) => {
    setTranscripts(prev => [
      ...prev,
      {
        id: `tr-user-${Date.now()}`,
        speaker: 'user',
        text,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text }));
    } else {
      // If not connected yet, start call and then send
      handleStartCall().then(() => {
        setTimeout(() => {
          if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(JSON.stringify({ text }));
          }
        }, 1200);
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-lg p-2 sm:p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-cyan-800/80 rounded-2xl w-full max-w-3xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="bg-slate-950 border-b border-slate-800 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-gradient-to-br from-cyan-500 via-blue-600 to-emerald-500 rounded-2xl shadow-xl text-slate-950 animate-pulse">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-white text-base">Gemini 3.1 Flash Live Voice Commander</h3>
                <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/80 border border-cyan-800 px-2 py-0.5 rounded-full uppercase">
                  LIVE API
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-Time Two-Way Voice Conversation • Model: gemini-3.1-flash-live-preview
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Audio Visualizer Stage */}
        <div className="bg-slate-950 border-b border-cyan-900/60 p-6 flex flex-col items-center justify-center relative overflow-hidden">
          
          {/* Status Badge */}
          <div className="flex items-center space-x-2 mb-3">
            <span className={`w-2.5 h-2.5 rounded-full ${
              isConnected
                ? isSpeaking
                  ? 'bg-cyan-400 animate-ping'
                  : isUserTalking
                  ? 'bg-emerald-400 animate-pulse'
                  : 'bg-blue-400'
                : isConnecting
                ? 'bg-amber-400 animate-spin'
                : 'bg-slate-500'
            }`} />
            <span className="text-xs font-mono font-bold text-slate-200">
              {statusText}
            </span>
          </div>

          {/* Waveform Canvas */}
          <div className="w-full max-w-lg h-24 bg-slate-900/90 rounded-2xl border border-slate-800 flex items-center justify-center p-2 shadow-inner relative">
            <canvas
              ref={canvasRef}
              width={500}
              height={80}
              className="w-full h-full rounded-xl"
            />
            {isSpeaking && (
              <span className="absolute top-2 right-3 text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 animate-pulse">
                COMMANDER SPEAKING
              </span>
            )}
            {isUserTalking && !isSpeaking && (
              <span className="absolute top-2 left-3 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 animate-pulse">
                USER SPEAKING
              </span>
            )}
          </div>

          {/* Call Controls Bar */}
          <div className="flex items-center space-x-4 mt-5">
            {!isConnected ? (
              <button
                onClick={handleStartCall}
                disabled={isConnecting}
                className="bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-sm px-6 py-3 rounded-2xl flex items-center space-x-2 shadow-xl hover:shadow-cyan-500/20 transition cursor-pointer disabled:opacity-50 uppercase tracking-wider"
              >
                <Phone className="w-5 h-5 fill-slate-950" />
                <span>{isConnecting ? 'Connecting...' : 'Start Live Voice Call'}</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-3.5 rounded-2xl border font-bold text-xs flex items-center space-x-2 transition cursor-pointer ${
                    isMuted
                      ? 'bg-red-600 border-red-500 text-white animate-pulse'
                      : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
                  }`}
                  title={isMuted ? "Unmute Mic" : "Mute Mic"}
                >
                  {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-emerald-400" />}
                  <span>{isMuted ? 'Mic Muted' : 'Mic Active'}</span>
                </button>

                <button
                  onClick={handleDisconnect}
                  className="bg-red-600 hover:bg-red-500 text-white font-black text-xs px-6 py-3 rounded-2xl flex items-center space-x-2 shadow-xl transition cursor-pointer uppercase tracking-wider"
                >
                  <PhoneOff className="w-5 h-5" />
                  <span>End Call</span>
                </button>
              </>
            )}

            {/* Voice Selection Dropdown */}
            <div className="flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-3 py-2.5 rounded-2xl">
              <Settings className="w-4 h-4 text-cyan-400" />
              <select
                value={selectedVoice}
                onChange={(e) => setSelectedVoice(e.target.value)}
                disabled={isConnected}
                className="bg-transparent text-xs text-slate-200 font-medium focus:outline-none cursor-pointer"
              >
                {VOICE_OPTIONS.map(v => (
                  <option key={v.id} value={v.id} className="bg-slate-900 text-white">
                    {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMessage && (
            <div className="mt-4 p-3 bg-red-950/90 border border-red-600 rounded-xl text-red-200 text-xs font-mono max-w-lg text-center shadow-lg">
              ⚠️ {errorMessage}
            </div>
          )}
        </div>

        {/* Quick Voice Prompts Ribbon */}
        <div className="bg-slate-950/70 border-b border-slate-800 p-3 overflow-x-auto flex space-x-2 scrollbar-thin">
          <span className="text-[11px] font-mono font-bold text-slate-400 whitespace-nowrap self-center mr-1">
            Quick Voice Queries:
          </span>
          {QUICK_VOICE_PROMPTS.map((promptText, idx) => (
            <button
              key={idx}
              onClick={() => sendTextQuery(promptText)}
              className="bg-slate-900 hover:bg-cyan-950 border border-slate-800 hover:border-cyan-600 text-slate-200 text-xs px-3 py-1.5 rounded-xl whitespace-nowrap transition cursor-pointer"
            >
              🎤 "{promptText.substring(0, 36)}..."
            </button>
          ))}
        </div>

        {/* Live Conversation Transcripts */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950/40">
          <div className="text-[10px] font-mono text-slate-500 uppercase font-bold tracking-wider mb-2 flex items-center justify-between border-b border-slate-800 pb-1">
            <span>REAL-TIME VOICE CONVERSATION TRANSCRIPT LOG</span>
            <span>MODEL: GEMINI-3.1-FLASH-LIVE-PREVIEW</span>
          </div>

          {transcripts.map((t) => (
            <div
              key={t.id}
              className={`flex items-start space-x-2.5 ${
                t.speaker === 'user' ? 'flex-row-reverse space-x-reverse' : ''
              }`}
            >
              <div
                className={`p-2 rounded-xl text-white ${
                  t.speaker === 'user'
                    ? 'bg-blue-600'
                    : 'bg-cyan-950 border border-cyan-800 text-cyan-400'
                }`}
              >
                {t.speaker === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs ${
                  t.speaker === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none font-medium'
                    : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none leading-relaxed'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1 border-b border-slate-800/60 pb-1">
                  <span className="font-mono font-bold uppercase">
                    {t.speaker === 'user' ? 'Operator' : 'AI Tactical Live Voice'}
                  </span>
                  <span className="font-mono">{t.timestamp}</span>
                </div>
                <p>{t.text}</p>
              </div>
            </div>
          ))}

          <div ref={transcriptEndRef} />
        </div>

        {/* Footer Info */}
        <div className="bg-slate-950 border-t border-slate-800 p-3 px-4 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <div className="flex items-center space-x-2">
            <Radio className={`w-3.5 h-3.5 ${isConnected ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span>
              {isConnected ? 'LIVE FULL-DUPLEX AUDIO STREAM ACTIVE' : 'CALL STANDBY • TAP START TO CONNECT'}
            </span>
          </div>
          <span className="text-cyan-400 font-bold">16kHz Mic Input • 24kHz Audio Output</span>
        </div>

      </div>
    </div>
  );
};
