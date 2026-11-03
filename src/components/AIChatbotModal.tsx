import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { ResQEmblem } from './ResQEmblem';
import { ChatDisasterVisualizer, VisualizerTab } from './ChatDisasterVisualizer';
import { copyToClipboard } from '../utils/clipboard';
import {
  Send,
  User,
  Paperclip,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  RotateCcw,
  X,
  Plus,
  Compass,
  Zap,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Bot,
  MapPin,
  ShieldAlert,
  Search,
  Navigation,
  LifeBuoy,
  Waves,
  Phone,
  AlertTriangle,
  Radio,
  Clock,
  ArrowRight,
  Info,
  Square,
  BarChart3,
  TrendingUp,
  Activity,
  Layers,
  Droplets,
  FileText
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { DISASTER_QA_BANK, findMatchingQA, formatStructuredQAResponse } from '../data/disasterQABank';
import { generateResQChatFeedDataPDF } from '../utils/eocPdfGenerator';
import { useLiveLocation } from '../context/LiveLocationContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: { title: string; url: string }[];
  isSpeaking?: boolean;
  isStreaming?: boolean;
  visualTab?: VisualizerTab | null;
  showVisualAttachment?: boolean;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  digitalTwinState: DigitalTwinState;
}

// Function to auto-detect appropriate chart / visual representation from text
export function detectDisasterVisualTab(text: string): VisualizerTab | null {
  const lower = (text || '').toLowerCase();
  if (
    lower.includes('bar') ||
    lower.includes('depth') ||
    lower.includes('zone') ||
    lower.includes('submerg') ||
    lower.includes('inundat') ||
    lower.includes('which zones') ||
    lower.includes('highest risk right now') ||
    lower.includes('water depths') ||
    lower.includes('water entering')
  ) {
    return 'depth_bars';
  }
  if (
    lower.includes('surge') ||
    lower.includes('forecast') ||
    lower.includes('rain') ||
    lower.includes('graph') ||
    lower.includes('hydro') ||
    lower.includes('river rising') ||
    lower.includes('river gauge') ||
    lower.includes('trend') ||
    lower.includes('how much rain')
  ) {
    return 'surge_forecast';
  }
  if (
    lower.includes('boat') ||
    lower.includes('shelter') ||
    lower.includes('ndrf') ||
    lower.includes('ambulance') ||
    lower.includes('resource') ||
    lower.includes('rescue team') ||
    lower.includes('irb') ||
    lower.includes('beds') ||
    lower.includes('capacity')
  ) {
    return 'resources';
  }
  if (
    lower.includes('route') ||
    lower.includes('evacuat') ||
    lower.includes('road') ||
    lower.includes('bridge') ||
    lower.includes('traffic') ||
    lower.includes('safest way') ||
    lower.includes('way out')
  ) {
    return 'routes';
  }
  if (
    lower.includes('danger') ||
    lower.includes('risk meter') ||
    lower.includes('action meter') ||
    lower.includes('severity') ||
    lower.includes('helpline') ||
    lower.includes('go-bag') ||
    lower.includes('what should i do') ||
    lower.includes('safe to stay')
  ) {
    return 'citizen_meter';
  }
  if (
    lower.includes('chart') ||
    lower.includes('visual') ||
    lower.includes('diagram') ||
    lower.includes('digital representation') ||
    lower.includes('stat') ||
    lower.includes('show graph')
  ) {
    return 'depth_bars';
  }
  return null;
}

// Google Gemini 4-Point Star SVG Icon
const GeminiSparkleIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    className={className}
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
      fill="url(#gemini-gradient)"
    />
    <defs>
      <linearGradient
        id="gemini-gradient"
        x1="2"
        y1="2"
        x2="22"
        y2="22"
        gradientUnits="userSpaceOnUse"
      >
        <stop stopColor="#4E80EE" />
        <stop offset="0.45" stopColor="#8E75FF" />
        <stop offset="0.85" stopColor="#E572E4" />
        <stop offset="1" stopColor="#FF9B71" />
      </linearGradient>
    </defs>
  </svg>
);

const SUGGESTED_CATEGORIES: Array<{
  category: string;
  icon: any;
  color: string;
  badgeColor: string;
  prompts: Array<{ label: string; description: string; prompt: string }>;
}> = [
  {
    category: 'Disaster Graphs & Digital Visuals',
    icon: BarChart3,
    color: 'text-cyan-400',
    badgeColor: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
    prompts: [
      {
        label: '📊 Zone Flood Water Depths (Bar Chart)',
        description: 'Visual bar chart comparing water heights across all city sectors with danger levels.',
        prompt: 'Show me an interactive bar chart of flood water depths across all city sectors.'
      },
      {
        label: '📈 24h River Surge & Rainfall Graph',
        description: 'Area and line hydrograph forecasting hourly precipitation surge and danger thresholds.',
        prompt: 'Display a graphical hydrograph and timeline chart for river surge and rainfall nowcasting.'
      },
      {
        label: '🛡️ Shelters & Rescue Boats Allocation',
        description: 'Visual capacity meters for deployed rescue boats, ambulances, and relief camps.',
        prompt: 'Show me a visual breakdown of deployed rescue boats, ambulances, and shelter capacities.'
      }
    ]
  },
  {
    category: 'Evacuation & Routes',
    icon: Navigation,
    color: 'text-blue-400',
    badgeColor: 'bg-blue-500/10 text-blue-300 border-blue-500/20',
    prompts: [
      {
        label: 'Safest way out right now?',
        description: 'Get verified high-ground dry corridor and transit time.',
        prompt: 'What is the safest evacuation route out of my area right now?'
      },
      {
        label: 'Which roads are blocked?',
        description: 'Check submerged bridges, causeways, and valley closures.',
        prompt: 'Which roads and bridges are blocked or submerged right now?'
      },
      {
        label: 'Nearest emergency shelter?',
        description: 'Find open high-ground relief centers with remaining capacity.',
        prompt: 'Where is the nearest open high-ground emergency shelter?'
      }
    ]
  },
  {
    category: 'Live Water & Sensors',
    icon: Waves,
    color: 'text-emerald-400',
    badgeColor: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    prompts: [
      {
        label: 'Is the river rising or falling?',
        description: 'Real-time telemetry gauge reading, surge rate, and danger thresholds.',
        prompt: 'Is the river gauge rising or falling, and what is the current water level?'
      },
      {
        label: 'How much rain expected today?',
        description: 'Doppler radar nowcasting and cumulative 24h precipitation forecast.',
        prompt: 'How much rainfall is expected in our sector today?'
      },
      {
        label: 'Which zones are highest risk?',
        description: 'Live inundation depth and risk classification across all city sectors.',
        prompt: 'Which city zones are at highest risk right now and what are their water depths?'
      }
    ]
  },
  {
    category: 'Rescue & Resources',
    icon: LifeBuoy,
    color: 'text-amber-400',
    badgeColor: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    prompts: [
      {
        label: 'Nearest rescue boat (IRB)?',
        description: 'Stationed motorized watercraft, ETA, and airdrop coordinates.',
        prompt: 'Where is the nearest rescue boat stationed, and how many are currently deployed?'
      },
      {
        label: 'Water entering house steps?',
        description: 'Critical electrical safety, vertical evacuation, and signaling protocols.',
        prompt: 'Water is entering my house, what should I do immediately?'
      },
      {
        label: 'Emergency Go-Bag checklist',
        description: '3-day rations, document ziplocks, medicine, and power supplies.',
        prompt: 'What essential emergency supplies should I pack in my Go-Bag?'
      }
    ]
  },
  {
    category: 'Helplines & Multi-Agent AI',
    icon: ShieldAlert,
    color: 'text-purple-400',
    badgeColor: 'bg-purple-500/10 text-purple-300 border-purple-500/20',
    prompts: [
      {
        label: 'Emergency helpline numbers?',
        description: 'Direct contacts for NDRF, DEOC, SDMA, and Medical Ambulances.',
        prompt: 'What are the verified emergency helpline numbers for immediate rescue?'
      },
      {
        label: 'Autonomous multi-agent status?',
        description: 'Live directives from rescue dispatch, traffic control, and hospital surge agents.',
        prompt: 'What is the real-time status and directives of the autonomous rescue and traffic agents?'
      },
      {
        label: 'Earthquake safety protocol',
        description: 'Drop, Cover & Hold on, structural fissure checks, and aftershock readiness.',
        prompt: 'What are the immediate safety steps during and after an earthquake?'
      }
    ]
  }
];

export const AIChatbotModal: React.FC<Props> = ({
  isOpen,
  onClose,
  digitalTwinState
}) => {
  const liveLocation = useLiveLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMsgId, setStreamingMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});
  const [showTopVisualizer, setShowTopVisualizer] = useState<boolean>(false);
  const [topVisualTab, setTopVisualTab] = useState<VisualizerTab>('depth_bars');

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<any>(null);
  const streamingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fullTextRef = useRef<string>('');
  const [isUserScrolledUp, setIsUserScrolledUp] = useState<boolean>(false);
  const isUserScrolledUpRef = useRef<boolean>(false);
  const prevMessagesLengthRef = useRef<number>(0);

  // Monitor scroll position inside the messages container so users can freely scroll up to inspect text
  const handleContainerScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    // If distance from bottom is greater than 45px, user has scrolled up to inspect text
    const distFromBottom = scrollHeight - scrollTop - clientHeight;
    const scrolledUp = distFromBottom > 45;
    setIsUserScrolledUp(scrolledUp);
    isUserScrolledUpRef.current = scrolledUp;
  };

  // Safe smooth scroll to bottom with intent reset
  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    isUserScrolledUpRef.current = false;
    setIsUserScrolledUp(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior
      });
    } else if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  };

  useEffect(() => {
    if (isOpen) {
      // Auto-scroll when user sends a new message or first opens the chat
      if (messages.length !== prevMessagesLengthRef.current) {
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.role === 'user') {
          scrollToBottom('smooth');
        }
        prevMessagesLengthRef.current = messages.length;
      }
      textareaRef.current?.focus();
    }
  }, [messages.length, isOpen]);

  // Clean up streaming on unmount
  useEffect(() => {
    return () => {
      if (streamingIntervalRef.current) {
        clearInterval(streamingIntervalRef.current);
      }
    };
  }, []);

  // Speech recognition setup
  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      alert('Voice dictation is not supported in this browser. Please type your emergency query.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('Recognition start failed:', err);
      }
    }
  };

  // Text-to-speech audio reader
  const handleSpeakText = (msgId: string, text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean markdown symbols for natural speech
    const cleanText = text
      .replace(/###\s+/g, '')
      .replace(/##\s+/g, '')
      .replace(/\*\*/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[-*•]\s+/g, '')
      .replace(/📞|🎯|📊|🧭|⚡|🤖|🚨/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeakingMsgId(null);
    };

    utterance.onerror = () => {
      setSpeakingMsgId(null);
    };

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Copy output
  const handleCopyText = (id: string, text: string) => {
    copyToClipboard(text).then(success => {
      if (success) {
        setCopiedId(id);
        setTimeout(() => {
          setCopiedId(null);
        }, 2200);
      }
    });
  };

  // Stop active streaming and instantly reveal full text
  const handleStopStreaming = () => {
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
      streamingIntervalRef.current = null;
    }
    if (streamingMsgId && fullTextRef.current) {
      setMessages(prev =>
        prev.map(m => (m.id === streamingMsgId ? { ...m, content: fullTextRef.current, isStreaming: false } : m))
      );
    }
    setIsStreaming(false);
    setStreamingMsgId(null);
  };

  // Toggle visual graph for specific message
  const toggleMessageVisual = (msgId: string) => {
    setMessages(prev =>
      prev.map(m => {
        if (m.id === msgId) {
          const currentVisual = m.visualTab || 'depth_bars';
          const currentlyShowing = m.showVisualAttachment !== false && !!m.visualTab;
          return {
            ...m,
            visualTab: currentVisual,
            showVisualAttachment: !currentlyShowing
          };
        }
        return m;
      })
    );
  };

  // Character-by-character fluid streaming engine like ChatGPT
  const startStreamResponse = (
    assistantMsgId: string,
    fullContent: string,
    sources: { title: string; url: string }[],
    visualTab?: VisualizerTab | null
  ) => {
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
    }

    fullTextRef.current = fullContent;
    setIsLoading(false);
    setIsStreaming(true);
    setStreamingMsgId(assistantMsgId);

    // Initial empty assistant message with streaming state
    const initialAssistantMessage: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      sources: sources,
      isStreaming: true,
      visualTab: visualTab || null,
      showVisualAttachment: !!visualTab
    };

    setMessages(prev => [...prev, initialAssistantMessage]);

    let currentIndex = 0;
    const totalLength = fullContent.length;

    // Smooth fluid streaming loop (~12-16ms per character/word chunk)
    streamingIntervalRef.current = setInterval(() => {
      if (currentIndex >= totalLength) {
        if (streamingIntervalRef.current) {
          clearInterval(streamingIntervalRef.current);
          streamingIntervalRef.current = null;
        }
        setMessages(prev =>
          prev.map(m =>
            m.id === assistantMsgId ? { ...m, content: fullContent, isStreaming: false } : m
          )
        );
        setIsStreaming(false);
        setStreamingMsgId(null);
        return;
      }

      // Dynamic typing step: 2 to 4 characters per tick for realistic human-like pacing
      const step = Math.min(Math.floor(Math.random() * 3) + 2, totalLength - currentIndex);
      currentIndex += step;
      const currentSlice = fullContent.slice(0, currentIndex);

      setMessages(prev =>
        prev.map(m =>
          m.id === assistantMsgId
            ? { ...m, content: currentSlice, isStreaming: currentIndex < totalLength }
            : m
        )
      );

      // Only auto-scroll down if the user hasn't scrolled up to read text
      if (!isUserScrolledUpRef.current && scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
      }
    }, 14);
  };

  // Send message handler
  const handleSendMessage = async (customPrompt?: string) => {
    const textToSend = customPrompt || input.trim();
    if (!textToSend || isLoading || isStreaming) return;

    if (!customPrompt) {
      setInput('');
    }

    // Reset scroll-up flag on new user message so user is brought to latest conversation
    isUserScrolledUpRef.current = false;
    setIsUserScrolledUp(false);

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const detectedVisual = detectDisasterVisualTab(textToSend);

    try {
      // 1. Query Disaster Playbook knowledge base & live telemetry
      const matchedQA = findMatchingQA(textToSend);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
          disasterContext: {
            cityName: digitalTwinState.cityName,
            simulatedTimeHour: digitalTwinState.simulatedTimeHour,
            rainIntensityFactor: digitalTwinState.rainIntensityFactor,
            riverDischargeRate: digitalTwinState.riverDischargeRate,
            soilSaturationPercent: digitalTwinState.soilSaturationPercent || 91,
            drainageCapacityPercent: digitalTwinState.drainageCapacityPercent || 34,
            riverGaugeMeters: digitalTwinState.prediction?.maxPredictedWaterLevelM || 8.45,
            primaryHazard: 'Inundation and Catchment Flood Risk',
            overallRisk: digitalTwinState.prediction?.overallRisk || 'severe',
            confidence: digitalTwinState.prediction?.aiConfidenceScore || 94,
            peakInundationHour: digitalTwinState.prediction?.peakInundationHour || 6,
            resources: digitalTwinState.resources,
            routes: digitalTwinState.routes,
            zones: digitalTwinState.zones,
            agents: digitalTwinState.agents,
            telemetryLog: digitalTwinState.telemetryLog
          },
          userLocation: {
            lat: liveLocation.coords?.lat,
            lng: liveLocation.coords?.lng,
            accuracy: liveLocation.coords?.accuracy,
            address: liveLocation.address?.formattedAddress || liveLocation.address?.landmark,
            nearestShelter: liveLocation.nearestShelter,
            userRisk: liveLocation.userRisk
          }
        })
      });

      if (!response.ok) {
        throw new Error(`Chat API responded with status ${response.status}`);
      }

      const data = await response.json();
      let assistantReplyContent = data.content || data.reply || '';

      // If backend response is brief or raw, format with structured Playbook answer
      if (!assistantReplyContent || assistantReplyContent.length < 20) {
        assistantReplyContent = formatStructuredQAResponse(matchedQA, textToSend, digitalTwinState, {
          coords: liveLocation.coords,
          address: liveLocation.address,
          nearestShelter: liveLocation.nearestShelter,
          userRisk: liveLocation.userRisk
        });
      }

      const sources = data.sources || [
        {
          title: "National Disaster Response Force (NDRF) Operations Base",
          url: "https://ndrf.gov.in"
        },
        {
          title: "Central Water Commission & IMD Hydro-Telemetry Feed",
          url: "https://mausam.imd.gov.in"
        },
        {
          title: "DISASTER-X Knowledge Base",
          url: "https://www.gdacs.org"
        }
      ];

      const assistantMsgId = `gemini-resq-${Date.now()}`;
      startStreamResponse(assistantMsgId, assistantReplyContent, sources, detectedVisual);
    } catch (err) {
      console.warn('Using intelligent Playbook Grounding fallback:', err);
      const matchedQA = findMatchingQA(textToSend);
      const replyContent = formatStructuredQAResponse(matchedQA, textToSend, digitalTwinState);

      const sources = [
        {
          title: "National Disaster Response Force (NDRF) Operations Base",
          url: "https://ndrf.gov.in"
        },
        {
          title: "Central Water Commission Hydro-Telemetry Feed",
          url: "https://mausam.imd.gov.in"
        }
      ];

      const assistantMsgId = `gemini-resq-${Date.now()}`;
      startStreamResponse(assistantMsgId, replyContent, sources, detectedVisual);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetChat = () => {
    if (streamingIntervalRef.current) {
      clearInterval(streamingIntervalRef.current);
      streamingIntervalRef.current = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
    }
    setIsStreaming(false);
    setStreamingMsgId(null);
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 animate-in fade-in duration-200">
      
      {/* ResQ AI Chat Surface Shell */}
      <div
        data-resq-modal="true"
        className="resq-modal bg-black text-white w-full max-w-4xl h-[92vh] sm:h-[88vh] rounded-2xl shadow-2xl border border-zinc-800 flex flex-col overflow-hidden font-mono relative"
        style={{ color: '#FFFFFF' }}
      >
        
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 bg-black/95 px-5 sm:px-6 flex items-center justify-between shrink-0 relative z-10">
          
          {/* Brand & Model Selector with RESQ-AI Rescue Emblem */}
          <div className="flex items-center space-x-3.5">
            
            {/* Custom RESQ-AI Rescue Emblem Logo */}
            <ResQEmblem size="sm" pulseGlow={true} />

            {/* Title & Status */}
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-white tracking-tight text-base font-mono">
                  ResQ-AI
                </span>
                <span className="text-[11px] text-cyan-200 font-bold px-2.5 py-0.5 rounded-full bg-cyan-950/90 border border-cyan-500/40 hidden sm:inline-block shadow-sm">
                  Disaster Intelligence
                </span>
              </div>
              <div className="text-[11px] flex items-center space-x-1.5 sm:space-x-2 mt-0.5 flex-wrap">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
                <span className="text-white font-bold text-xs tracking-tight">{digitalTwinState.cityName}</span>
                <span className="text-slate-400 font-bold">•</span>
                <span className="text-cyan-300 font-mono font-bold text-xs">{(digitalTwinState.prediction?.maxPredictedWaterLevelM || 8.45).toFixed(2)}m Gauge</span>
                <span className="text-slate-400 font-bold">•</span>
                {(() => {
                  const risk = (digitalTwinState.prediction?.overallRisk || 'Moderate').toLowerCase();
                  const isLow = risk.includes('low');
                  const isMod = risk.includes('mod');
                  const badgeStyle = isLow
                    ? 'bg-emerald-950/90 text-emerald-300 border-emerald-500/50'
                    : isMod
                    ? 'bg-amber-950/90 text-amber-300 border-amber-500/50'
                    : 'bg-red-950/90 text-red-300 border-red-500/50';
                  return (
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border shadow-xs ${badgeStyle}`}>
                      {digitalTwinState.prediction?.overallRisk || 'Moderate'}
                    </span>
                  );
                })()}
              </div>
            </div>

          </div>

          {/* Action Icons */}
          <div className="flex items-center space-x-2">
            {/* Visualizer Toggle Button */}
            <button
              onClick={() => setShowTopVisualizer(!showTopVisualizer)}
              title="Toggle Live Visual Graphs & DISASTER-X Analytics"
              className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center space-x-1.5 transition cursor-pointer ${
                showTopVisualizer
                  ? 'bg-red-600 text-white border-red-500 shadow-sm'
                  : 'bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border-zinc-700'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden sm:inline">Visual Analytics</span>
              {showTopVisualizer ? <ChevronUp className="w-3 h-3 text-white" /> : <ChevronDown className="w-3 h-3 text-zinc-400" />}
            </button>

            {/* New Session Button */}
            <button
              onClick={handleResetChat}
              title="Reset conversation"
              className="p-2 hover:bg-zinc-900 hover:text-white text-zinc-400 rounded-lg transition cursor-pointer flex items-center space-x-1 text-xs"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline text-xs">Reset</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              title="Close chat"
              className="p-2 hover:bg-zinc-900 hover:text-white text-zinc-400 rounded-lg transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Collapsible Pinned Top Visual Analytics Panel */}
        {showTopVisualizer && (
          <div className="border-b border-[#25282e] bg-[#101114] p-3 sm:p-4 max-h-[50vh] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700 shadow-inner animate-in slide-in-from-top-2 duration-200">
            <div className="max-w-3xl mx-auto space-y-2">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center space-x-2 text-xs font-semibold text-cyan-300">
                  <BarChart3 className="w-4 h-4 text-cyan-400" />
                  <span>Real-time Disaster Visual Analytics & Graphs</span>
                </div>
                <button
                  onClick={() => setShowTopVisualizer(false)}
                  className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  <span>Close Panel</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <ChatDisasterVisualizer
                digitalTwinState={digitalTwinState}
                initialTab={topVisualTab}
                onSelectPrompt={(p) => {
                  setShowTopVisualizer(false);
                  handleSendMessage(p);
                }}
              />
            </div>
          </div>
        )}

        {/* Gemini Chat Scrollable Message Stream */}
        <div
          ref={scrollContainerRef}
          onScroll={handleContainerScroll}
          className="relative flex-1 overflow-y-auto px-4 sm:px-8 py-6 space-y-6 scrollbar-thin scrollbar-thumb-[#282a2c]"
        >
          
          {/* Gemini Clean Welcome State with Categorized Question Cards */}
          {messages.length === 0 && (
            <div className="max-w-3xl mx-auto flex flex-col items-center justify-center text-center py-6 sm:py-8 space-y-6 animate-in fade-in duration-300">
              
              {/* Logo & Headline */}
              <div className="space-y-3">
                <div className="flex justify-center">
                  <ResQEmblem size="xl" pulseGlow={true} />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-100">
                  How can <span className="text-red-500">ResQ-AI</span> assist you today?
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-lg mx-auto leading-relaxed">
                  Real-time intelligence grounded in live IoT sensors for <span className="text-zinc-200 font-bold">{digitalTwinState.cityName}</span> and the verified Disaster Operations Playbook.
                </p>
              </div>

              {/* Suggested Questions Grid (4 Categories) */}
              <div className="w-full text-left grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-2">
                {SUGGESTED_CATEGORIES.map((cat, cIdx) => {
                  const Icon = cat.icon;
                  return (
                    <div
                      key={cIdx}
                      className="bg-[#12151C] border border-[#2A3346] hover:border-[#3D4C68] rounded-xl p-3.5 space-y-2.5 transition shadow-sm flex flex-col justify-between"
                      style={{ backgroundColor: '#12151C', color: '#F1F5F9' }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="p-1.5 rounded-lg bg-zinc-900 text-red-400">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold text-white" style={{ color: '#FFFFFF' }}>
                            {cat.category}
                          </span>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full border bg-zinc-900 border-zinc-700 text-slate-200 font-bold" style={{ color: '#E2E8F0' }}>
                          Live Synced
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {cat.prompts.map((p, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => handleSendMessage(p.prompt)}
                            disabled={isLoading || isStreaming}
                            className="w-full text-left p-2 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-200 border border-[#2D3748] hover:border-red-500/50 transition group cursor-pointer"
                            style={{ backgroundColor: '#181D27', color: '#F1F5F9' }}
                          >
                            <div className="flex items-center justify-between text-xs font-bold text-white group-hover:text-red-400" style={{ color: '#FFFFFF' }}>
                              <span>{p.label}</span>
                              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 shrink-0 ml-1" />
                            </div>
                            <div className="text-[11px] text-slate-300 line-clamp-1 mt-0.5 font-mono" style={{ color: '#CBD5E1' }}>
                              {p.description}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* Messages Stream */}
          {messages.map((msg) => (
            <div key={msg.id} className="w-full max-w-3xl mx-auto">
              
              {/* USER MESSAGE BUBBLE - Right Aligned with sleek border and copy button */}
              {msg.role === 'user' ? (
                <div className="flex flex-col items-end space-y-1.5 group">
                  {/* Meta Bar */}
                  <div className="flex items-center space-x-2 px-1 text-[11px] text-slate-300" style={{ color: '#CBD5E1' }}>
                    <button
                      onClick={() => handleCopyText(msg.id, msg.content)}
                      title="Copy question"
                      className="opacity-0 group-hover:opacity-100 hover:text-white text-slate-300 transition cursor-pointer p-0.5"
                    >
                      {copiedId === msg.id ? (
                        <span className="text-emerald-400 flex items-center gap-0.5 font-medium">
                          <Check className="w-3 h-3" /> Copied
                        </span>
                      ) : (
                        <Copy className="w-3 h-3 text-slate-300" />
                      )}
                    </button>
                    <span className="text-slate-300 font-mono" style={{ color: '#CBD5E1' }}>{msg.timestamp}</span>
                    <span className="font-semibold text-slate-200 flex items-center gap-1" style={{ color: '#F1F5F9' }}>
                      You
                      <span className="w-4 h-4 rounded-full bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center justify-center text-[9px]">
                        <User className="w-2.5 h-2.5" />
                      </span>
                    </span>
                  </div>

                  {/* Bubble Surface */}
                  <div
                    className="resq-user-bubble bg-[#1E2638] border border-blue-500/40 text-white rounded-2xl rounded-tr-sm px-5 py-3.5 shadow-xl max-w-[88%] sm:max-w-[78%] text-[14.5px] leading-relaxed whitespace-pre-wrap select-text font-sans font-medium"
                    style={{ color: '#FFFFFF', backgroundColor: '#1E2638' }}
                  >
                    <span style={{ color: '#FFFFFF' }}>{msg.content}</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3.5 w-full">
                  {/* Bot Avatar Icon with ResQ Emblem */}
                  <div className="shrink-0 mt-1">
                    <ResQEmblem size="xs" pulseGlow={false} />
                  </div>

                  {/* Bot Content Card */}
                  <div
                    className="resq-bot-card bg-[#141822] border border-[#2b3548] hover:border-[#3d4b66] transition-colors rounded-2xl rounded-tl-sm p-4 sm:p-5.5 shadow-md text-slate-100 w-full space-y-3.5"
                    style={{ color: '#F1F5F9', backgroundColor: '#141822' }}
                  >
                    
                    {/* Header Row */}
                    <div className="flex items-center justify-between border-b border-[#232938] pb-2.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-semibold text-white tracking-wide flex items-center gap-1.5" style={{ color: '#FFFFFF' }}>
                          ResQ-AI
                          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan-950/80 text-cyan-300 border border-cyan-500/40" style={{ color: '#67E8F9' }}>
                            Disaster Intelligence
                          </span>
                        </span>
                        {msg.isStreaming && (
                          <span className="flex items-center space-x-1 text-[11px] text-cyan-400 font-mono animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                            <span>Streaming live...</span>
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-slate-400 font-mono" style={{ color: '#94A3B8' }}>
                        {msg.timestamp}
                      </div>
                    </div>

                    {/* Markdown Streaming Content */}
                    <div className="ai-markdown max-w-none text-[14.5px] leading-relaxed font-sans space-y-3" style={{ color: '#F1F5F9' }}>
                      <ReactMarkdown
                        components={{
                          h1: ({ children }) => <h1 className="text-xl font-bold text-white mt-4 mb-2" style={{ color: '#FFFFFF' }}>{children}</h1>,
                          h2: ({ children }) => <h2 className="text-lg font-bold text-white mt-3 mb-2" style={{ color: '#FFFFFF' }}>{children}</h2>,
                          h3: ({ children }) => <h3 className="text-base font-semibold text-cyan-300 mt-3 mb-1.5" style={{ color: '#67E8F9' }}>{children}</h3>,
                          p: ({ children }) => <p className="mb-2 leading-relaxed text-slate-100" style={{ color: '#F1F5F9' }}>{children}</p>,
                          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 mb-3 text-slate-100" style={{ color: '#F1F5F9' }}>{children}</ul>,
                          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 mb-3 text-slate-100" style={{ color: '#F1F5F9' }}>{children}</ol>,
                          li: ({ children }) => <li className="leading-relaxed pl-1 text-slate-100" style={{ color: '#F1F5F9' }}>{children}</li>,
                          strong: ({ children }) => <strong className="font-bold text-white" style={{ color: '#FFFFFF' }}>{children}</strong>,
                          a: ({ href, children }) => {
                            const isGoogleMaps = href?.includes('google.com/maps') || href?.includes('maps.google') || href?.includes('maps/dir');
                            if (isGoogleMaps) {
                              return (
                                <span className="block my-2.5">
                                  <a
                                    href={href}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border-2 border-emerald-500/70 hover:border-emerald-400 text-white hover:text-emerald-200 font-semibold text-xs sm:text-sm shadow-xl shadow-emerald-950/80 hover:shadow-emerald-500/30 transition-all duration-200 group no-underline cursor-pointer"
                                  >
                                    <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 group-hover:scale-110 transition-transform shrink-0">
                                      <Navigation className="w-4 h-4 text-emerald-400" />
                                    </span>
                                    <span className="flex flex-col text-left">
                                      <span className="text-[10px] text-emerald-400 font-mono font-bold tracking-wider uppercase flex items-center gap-1">
                                        <MapPin className="w-3 h-3 text-emerald-400 inline" /> Live Google Maps Navigation
                                      </span>
                                      <span className="text-white group-hover:text-emerald-100 transition-colors font-medium">
                                        {children || 'Open Safe Evacuation Route in Google Maps'}
                                      </span>
                                    </span>
                                    <ExternalLink className="w-4 h-4 text-emerald-400 ml-2 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                  </a>
                                </span>
                              );
                            }
                            return (
                              <a
                                href={href}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex items-center space-x-1 text-blue-400 hover:text-blue-300 hover:underline font-semibold"
                                style={{ color: '#60A5FA' }}
                              >
                                <span>{children}</span>
                                <ExternalLink className="w-3.5 h-3.5 inline ml-0.5" />
                              </a>
                            );
                          },
                          blockquote: ({ children }) => (
                            <blockquote className="border-l-4 border-blue-500 pl-3 py-1 text-slate-100 italic my-2 bg-blue-950/30 rounded-r-lg" style={{ color: '#F1F5F9' }}>
                              {children}
                            </blockquote>
                          ),
                          code: ({ children }) => (
                            <code className="bg-[#1e2330] text-blue-300 px-1.5 py-0.5 rounded text-xs font-mono border border-[#2d3748]" style={{ color: '#93C5FD' }}>
                              {children}
                            </code>
                          ),
                          hr: () => <hr className="border-slate-800 my-3" />
                        }}
                      >
                        {msg.content}
                      </ReactMarkdown>

                      {/* Blinking Streaming Cursor (ChatGPT style) */}
                      {msg.isStreaming && (
                        <span className="inline-block w-2 h-4.5 ml-1 bg-gradient-to-b from-blue-400 to-indigo-400 animate-pulse align-middle rounded-sm shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                      )}
                    </div>

                    {/* Integrated Interactive Disaster Visualizer (Graphs, Bar Charts & Risk Gauges) */}
                    {msg.showVisualAttachment !== false && msg.visualTab && (
                      <div className="pt-2">
                        <ChatDisasterVisualizer
                          digitalTwinState={digitalTwinState}
                          initialTab={msg.visualTab}
                          onSelectPrompt={(p) => handleSendMessage(p)}
                        />
                      </div>
                    )}

                    {/* Grounding Telemetry Sources */}
                    {msg.sources && msg.sources.length > 0 && !msg.isStreaming && (
                      <div className="mt-3 pt-3 border-t border-[#232528] flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="text-zinc-400 text-[11px] font-medium mr-1 flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3 text-blue-400" />
                          Verified Sources:
                        </span>
                        {msg.sources.map((src, sIdx) => (
                          <a
                            key={sIdx}
                            href={src.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center space-x-1 text-blue-400 hover:text-blue-300 bg-[#1e2023] hover:bg-[#27292e] border border-[#303238] px-2.5 py-0.5 rounded-full text-[11px] transition"
                          >
                            <ExternalLink className="w-2.5 h-2.5" />
                            <span className="truncate max-w-[200px]">{src.title}</span>
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Assistant Message Toolbar */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-[#232528] text-zinc-400 text-xs">
                      <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                        
                        {/* Copy Full Response to Clipboard */}
                        <button
                          onClick={() => handleCopyText(msg.id, msg.content)}
                          title="Copy response to clipboard"
                          className="px-2.5 py-1 hover:text-white hover:bg-[#222428] rounded-lg transition cursor-pointer flex items-center space-x-1.5 text-xs text-zinc-300 border border-transparent hover:border-[#35373d]"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400 text-xs font-medium">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-zinc-400" />
                              <span className="text-xs">Copy</span>
                            </>
                          )}
                        </button>

                        {/* Toggle Interactive Visual Graphs & Bar Charts */}
                        <button
                          onClick={() => toggleMessageVisual(msg.id)}
                          title="Toggle visual charts and graphs for this response"
                          className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center space-x-1.5 text-xs border ${
                            msg.showVisualAttachment !== false && msg.visualTab
                              ? 'text-cyan-300 bg-cyan-950/60 border-cyan-500/40 font-medium shadow-sm'
                              : 'text-zinc-400 hover:text-white hover:bg-[#222428] border-transparent hover:border-[#35373d]'
                          }`}
                        >
                          <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>{msg.showVisualAttachment !== false && msg.visualTab ? 'Hide Graphs' : '📊 Visual Charts'}</span>
                        </button>

                        {/* Listen Voice TTS */}
                        <button
                          onClick={() => handleSpeakText(msg.id, msg.content)}
                          title={speakingMsgId === msg.id ? "Stop voice audio" : "Listen to audio read-out"}
                          disabled={msg.isStreaming}
                          className={`px-2.5 py-1 hover:text-white hover:bg-[#222428] rounded-lg transition cursor-pointer flex items-center space-x-1.5 text-xs text-zinc-300 border border-transparent hover:border-[#35373d] ${
                            speakingMsgId === msg.id ? 'text-blue-400 bg-[#222428] border-[#383a40]' : ''
                          }`}
                        >
                          {speakingMsgId === msg.id ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                              <span className="text-blue-400 text-xs font-medium">Stop Audio</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5 text-zinc-400" />
                              <span className="text-xs">Listen</span>
                            </>
                          )}
                        </button>

                        {/* Export Live Feed Data Report PDF */}
                        <button
                          onClick={() => {
                            const prevUserMsg = messages
                              .slice(0, messages.findIndex(m => m.id === msg.id))
                              .reverse()
                              .find(m => m.role === 'user');
                            generateResQChatFeedDataPDF(
                              digitalTwinState,
                              prevUserMsg ? prevUserMsg.content : 'Live Disaster Intelligence Inquiry',
                              msg.content
                            );
                          }}
                          title="Generate and download verified PDF Live Feed & Disaster Telemetry Report"
                          disabled={msg.isStreaming}
                          className="px-2.5 py-1 hover:text-emerald-300 hover:bg-emerald-950/40 rounded-lg transition cursor-pointer flex items-center space-x-1.5 text-xs text-zinc-300 border border-transparent hover:border-emerald-500/40"
                        >
                          <FileText className="w-3.5 h-3.5 text-emerald-400" />
                          <span>PDF Report</span>
                        </button>

                        {/* Like & Dislike */}
                        <button
                          onClick={() => setLikedMap(prev => ({ ...prev, [msg.id]: true }))}
                          title="Good response"
                          className={`p-1.5 hover:text-white hover:bg-[#222428] rounded-lg transition cursor-pointer ${
                            likedMap[msg.id] === true ? 'text-blue-400 bg-[#222428]' : 'text-zinc-400'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => setLikedMap(prev => ({ ...prev, [msg.id]: false }))}
                          title="Bad response"
                          className={`p-1.5 hover:text-white hover:bg-[#222428] rounded-lg transition cursor-pointer ${
                            likedMap[msg.id] === false ? 'text-red-400 bg-[#222428]' : 'text-zinc-400'
                          }`}
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Stop generating button if actively streaming */}
                      {msg.isStreaming && (
                        <button
                          onClick={handleStopStreaming}
                          className="px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 flex items-center space-x-1.5 text-xs cursor-pointer transition"
                        >
                          <Square className="w-3 h-3 fill-current" />
                          <span>Stop Generating</span>
                        </button>
                      )}
                    </div>

                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Gemini Loading Spinner */}
          {isLoading && (
            <div className="flex items-start gap-3.5 max-w-3xl mx-auto">
              <div className="w-9 h-9 rounded-xl bg-[#1e2023] flex items-center justify-center shrink-0 mt-0.5 border border-[#2d2e30]">
                <GeminiSparkleIcon className="w-4.5 h-4.5 animate-spin" />
              </div>
              <div className="flex items-center space-x-2 text-sm text-zinc-400 pt-2 bg-[#17181b] border border-[#27282c] px-4 py-2.5 rounded-2xl rounded-tl-sm">
                <span className="inline-block w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                <span>ResQ-AI is analyzing disaster telemetry & playbook...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Floating Scroll to Bottom / Jump to Latest Streaming Response Button */}
        {isUserScrolledUp && (
          <div className="absolute bottom-28 sm:bottom-32 right-6 sm:right-10 z-30 animate-in fade-in slide-in-from-bottom-2 duration-200">
            <button
              onClick={() => scrollToBottom('smooth')}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer backdrop-blur-md shadow-2xl group ${
                isStreaming
                  ? 'bg-cyan-950/95 hover:bg-cyan-900 text-cyan-200 border border-cyan-400/80 shadow-cyan-950/60 ring-2 ring-cyan-500/30 animate-pulse'
                  : 'bg-[#1e2025]/95 hover:bg-[#282c33] text-zinc-200 hover:text-white border border-[#3b3e47] hover:border-cyan-500/50 shadow-black/80'
              }`}
              title="Scroll to bottom to view latest live updates"
            >
              <ChevronDown className="w-4 h-4 text-cyan-400 group-hover:translate-y-0.5 transition-transform" />
              {isStreaming ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                  <span className="font-bold text-cyan-300">Live text streaming • Scroll to latest</span>
                </span>
              ) : (
                <span>Scroll to latest</span>
              )}
            </button>
          </div>
        )}

        {/* Input Bar */}
        <footer className="p-3 sm:p-4 bg-black shrink-0 border-t border-zinc-800">
          <div className="max-w-3xl mx-auto space-y-2">
            
            {/* Quick Interactive Visual Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11.5px]">
              <span className="text-slate-300 font-bold text-[10.5px] uppercase tracking-wider shrink-0 mr-0.5 hidden sm:inline flex items-center gap-1" style={{ color: '#CBD5E1' }}>
                <BarChart3 className="w-3 h-3 text-red-400" />
                Visuals:
              </span>

              <button
                type="button"
                onClick={() => handleSendMessage('Show me an interactive bar chart of flood water depths across all city sectors.')}
                disabled={isLoading || isStreaming}
                className="px-2.5 py-1 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-100 hover:text-white border border-[#2D3748] hover:border-red-500/50 transition shrink-0 flex items-center space-x-1 cursor-pointer font-sans"
                style={{ backgroundColor: '#181D27', color: '#FFFFFF' }}
              >
                <span>📊</span>
                <span style={{ color: '#FFFFFF' }}>Flood Bar Chart</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('Display a hydrograph forecast and timeline chart for river surge and rainfall.')}
                disabled={isLoading || isStreaming}
                className="px-2.5 py-1 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-100 hover:text-white border border-[#2D3748] hover:border-red-500/50 transition shrink-0 flex items-center space-x-1 cursor-pointer font-sans"
                style={{ backgroundColor: '#181D27', color: '#FFFFFF' }}
              >
                <span>📈</span>
                <span style={{ color: '#FFFFFF' }}>24h Surge Graph</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('Show visual breakdown of deployed rescue boats, ambulances, and shelter capacities.')}
                disabled={isLoading || isStreaming}
                className="px-2.5 py-1 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-100 hover:text-white border border-[#2D3748] hover:border-red-500/50 transition shrink-0 flex items-center space-x-1 cursor-pointer font-sans"
                style={{ backgroundColor: '#181D27', color: '#FFFFFF' }}
              >
                <span>🛡️</span>
                <span style={{ color: '#FFFFFF' }}>Rescue Resources</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('What is the safest evacuation route out of my area right now?')}
                disabled={isLoading || isStreaming}
                className="px-2.5 py-1 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-100 hover:text-white border border-[#2D3748] hover:border-red-500/50 transition shrink-0 flex items-center space-x-1 cursor-pointer font-sans"
                style={{ backgroundColor: '#181D27', color: '#FFFFFF' }}
              >
                <span>🚗</span>
                <span style={{ color: '#FFFFFF' }}>Safe Routes</span>
              </button>

              <button
                type="button"
                onClick={() => handleSendMessage('What is our current danger risk level and what should citizens do immediately?')}
                disabled={isLoading || isStreaming}
                className="px-2.5 py-1 rounded-lg bg-[#181D27] hover:bg-[#202735] text-slate-100 hover:text-white border border-[#2D3748] hover:border-red-500/50 transition shrink-0 flex items-center space-x-1 cursor-pointer font-sans"
                style={{ backgroundColor: '#181D27', color: '#FFFFFF' }}
              >
                <span>🎯</span>
                <span style={{ color: '#FFFFFF' }}>Citizen Action Meter</span>
              </button>
            </div>

            {/* Input Container */}
            <div className="relative bg-[#0E121A] border border-[#2B3548] focus-within:border-red-500/70 rounded-xl p-2 sm:p-2.5 flex items-center gap-2 shadow-sm transition duration-150" style={{ backgroundColor: '#0E121A' }}>
              
              {/* Text Input */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask ResQ-AI anything about disaster operations, evacuation, or safety..."
                className="w-full bg-transparent text-white text-sm focus:outline-none resize-none max-h-32 px-3 placeholder-slate-400 font-sans leading-relaxed"
                style={{ color: '#FFFFFF' }}
              />

              {/* Voice Mic Button */}
              <button
                type="button"
                onClick={handleToggleListening}
                title={isListening ? "Listening..." : "Dictate emergency query"}
                className={`p-2.5 rounded-lg transition cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-red-600 text-white animate-pulse'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              {/* Stop / Send Button */}
              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStopStreaming}
                  title="Stop generating"
                  className="p-2.5 rounded-lg transition shrink-0 cursor-pointer bg-red-600 hover:bg-red-500 text-white shadow-md flex items-center justify-center"
                >
                  <Square className="w-4 h-4 fill-current" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSendMessage()}
                  disabled={!input.trim() || isLoading}
                  title="Send message"
                  className={`p-2.5 rounded-lg transition shrink-0 cursor-pointer ${
                    input.trim() && !isLoading
                      ? 'bg-red-600 hover:bg-red-500 text-white shadow-md'
                      : 'text-zinc-600 bg-transparent cursor-not-allowed'
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Subtitle / Disclaimer */}
            <p className="text-[11px] text-zinc-500 text-center font-mono">
              ResQ-AI is grounded in the Disaster Operations Playbook & live IoT telemetry. Always follow local emergency authority orders.
            </p>
          </div>
        </footer>

      </div>
    </div>
  );
};

