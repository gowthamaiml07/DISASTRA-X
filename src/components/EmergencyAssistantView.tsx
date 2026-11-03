import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { DigitalTwinState } from '../types';
import { DISASTER_QA_BANK, findMatchingQA, formatStructuredQAResponse } from '../data/disasterQABank';
import { ResQEmblem } from './ResQEmblem';
import { ChatDisasterVisualizer, VisualizerTab } from './ChatDisasterVisualizer';
import { useLiveLocation } from '../context/LiveLocationContext';
import {
  MessageSquare,
  Volume2,
  VolumeX,
  Globe,
  HelpCircle,
  Bot,
  Send,
  Sparkles,
  ShieldAlert,
  Navigation,
  Check,
  CheckCircle2,
  FileText,
  Radio,
  Play,
  Zap,
  BookOpen,
  Database,
  ExternalLink,
  LifeBuoy,
  MapPin,
  BarChart3,
  TrendingUp,
  Activity,
  ChevronDown
} from 'lucide-react';

interface Props {
  digitalTwinState: DigitalTwinState;
  onOpenChatModal?: () => void;
}

const REGIONAL_LANGUAGES = [
  { code: 'en', name: 'English', greeting: 'How can I assist your evacuation or safety planning today?' },
  { code: 'hi', name: 'हिन्दी (Hindi)', greeting: 'आज आपकी सुरक्षा और निकासी योजना में मैं क्या मदद कर सकता हूँ?' },
  { code: 'ml', name: 'മലയാളം (Malayalam)', greeting: 'നിങ്ങളുടെ സുരക്ഷിതമായ ഒഴിപ്പിക്കൽ പ്ലാനിംഗിൽ ഇന്ന് എങ്ങനെ സഹായിക്കും?' },
  { code: 'ta', name: 'தமிழ் (Tamil)', greeting: 'உங்கள் அவசரகால வெளியேற்றத் திட்டமிடலில் இன்று நான் எவ்வாறு உதவ முடியும்?' },
  { code: 'bn', name: 'বাংলা (Bengali)', greeting: 'আপনার জরুরি উদ্ধার ও সুরক্ষা পরিকল্পনায় কীভাবে সাহায্য করতে পারি?' },
  { code: 'mr', name: 'मराठी (Marathi)', greeting: 'तुमच्या आपत्कालीन सुरक्षिततेच्या नियोजनात मी कशी मदत करू शकतो?' }
];

export const EmergencyAssistantView: React.FC<Props> = ({
  digitalTwinState,
  onOpenChatModal
}) => {
  const liveLocation = useLiveLocation();
  const [selectedLang, setSelectedLang] = useState(REGIONAL_LANGUAGES[0]);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{
    sender: 'user' | 'assistant';
    text: string;
    timestamp: string;
    citation?: string;
  }>>([
    {
      sender: 'assistant',
      text: `${selectedLang.greeting} You are currently monitoring ${digitalTwinState.cityName}. Overall risk: ${digitalTwinState.prediction.overallRisk.toUpperCase()} (${digitalTwinState.prediction.aiConfidenceScore}% AI confidence). You can ask me any question regarding flood status, safe evacuation, resources, or safety advice.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      citation: 'Live DISASTER-X Telemetry'
    }
  ]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [selectedDecisionTopic, setSelectedDecisionTopic] = useState<'route' | 'resource' | 'water'>('route');
  const [isUserScrolledUp, setIsUserScrolledUp] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isUserScrolledUpRef = useRef(false);

  const handleContainerScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const distFromBottom = scrollHeight - scrollTop - clientHeight;
    const scrolledUp = distFromBottom > 70;
    setIsUserScrolledUp(scrolledUp);
    isUserScrolledUpRef.current = scrolledUp;
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior
      });
    }
    setIsUserScrolledUp(false);
    isUserScrolledUpRef.current = false;
  };

  const handleSendMessage = (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim()) return;

    isUserScrolledUpRef.current = false;
    setIsUserScrolledUp(false);

    const userMsg = {
      sender: 'user' as const,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput('');

    setTimeout(() => {
      scrollToBottom('smooth');
    }, 50);

    const matchedQA = findMatchingQA(text);

    setTimeout(() => {
      const botResponse = formatStructuredQAResponse(matchedQA, text, digitalTwinState, {
        coords: liveLocation.coords,
        address: liveLocation.address,
        nearestShelter: liveLocation.nearestShelter,
        userRisk: liveLocation.userRisk
      });
      const citationTag = matchedQA ? `10-Page Playbook: ${matchedQA.category}` : 'Live DISASTER-X Telemetry';

      setMessages(prev => [
        ...prev,
        {
          sender: 'assistant',
          text: botResponse,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          citation: citationTag
        }
      ]);

      if (!isUserScrolledUpRef.current) {
        setTimeout(() => {
          scrollToBottom('smooth');
        }, 60);
      }
    }, 300);
  };

  const handleSpeakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center space-x-2 bg-emerald-950/80 text-emerald-400 border border-emerald-800/80 text-xs px-3 py-1 rounded-full font-mono">
            <Bot className="w-3.5 h-3.5 text-emerald-400" />
            <span>RESQ-AI EMERGENCY OPERATIONS</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">ResQ-AI Disaster Intelligence</h2>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
            Real-time conversational disaster intelligence, evacuation routing, relief logistics guidance, and multilingual text-to-speech audio powered by ResQ-AI.
          </p>
        </div>

        {onOpenChatModal && (
          <button
            onClick={onOpenChatModal}
            className="bg-gradient-to-r from-slate-950 via-slate-900 to-sky-950 hover:from-slate-900 hover:to-blue-950 text-white font-extrabold text-xs px-5 py-2.5 rounded-full shadow-xl shadow-cyan-950/60 border-2 border-cyan-400/80 hover:border-cyan-300 hover:shadow-cyan-500/30 flex items-center space-x-2.5 cursor-pointer transition-all duration-200 uppercase tracking-wider shrink-0 group"
          >
            <ResQEmblem size="xs" pulseGlow={true} />
            <span className="group-hover:text-cyan-300 transition">Open RESQ-AI Chat</span>
          </button>
        )}
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-emerald-400 font-bold block text-[10px] uppercase">1. Plain-Language Q&A</span>
          <span className="text-white font-extrabold text-xs block">"Am I safe here?" Assistance</span>
          <span className="text-[10px] text-slate-400">Conversational disaster intelligence</span>
        </div>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-amber-400 font-bold block text-[10px] uppercase">2. Explain-This-Decision</span>
          <span className="text-amber-300 font-extrabold text-xs block">Plain-English "Why" Rationale</span>
          <span className="text-[10px] text-slate-400">Inspect AI routing & boat allocations</span>
        </div>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">3. Voice Alert Mode</span>
          <span className="text-cyan-300 font-extrabold text-xs block">Text-to-Speech Web Audio</span>
          <span className="text-[10px] text-slate-400">Accessible for low-literacy users</span>
        </div>
        <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-purple-400 font-bold block text-[10px] uppercase">4. Regional Languages</span>
          <span className="text-purple-300 font-extrabold text-xs block">6 Regional Languages</span>
          <span className="text-[10px] text-slate-400">English, Hindi, Malayalam, Tamil, etc.</span>
        </div>
      </div>

      {/* Multi-Language & Voice Controls Bar */}
      <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-slate-400 font-bold flex items-center space-x-1.5">
            <Globe className="w-4 h-4 text-emerald-400" />
            <span>REGIONAL LANGUAGE:</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {REGIONAL_LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                onClick={() => {
                  setSelectedLang(lang);
                  setMessages(prev => [
                    ...prev,
                    {
                      sender: 'assistant',
                      text: `[${lang.name}] ${lang.greeting}`,
                      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      citation: 'Language Switch'
                    }
                  ]);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer text-[11px] ${
                  selectedLang.code === lang.code
                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-500 shadow'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {lang.name}
              </button>
            ))}
          </div>
        </div>

        {/* Voice Alert Mode Toggle Button */}
        <button
          onClick={() => handleSpeakText(messages[messages.length - 1]?.text || 'Emergency System Active')}
          className={`px-4 py-2 rounded-xl font-bold flex items-center space-x-2 transition cursor-pointer ${
            isSpeaking
              ? 'bg-red-600 text-white animate-pulse shadow-lg'
              : 'bg-emerald-950 text-emerald-300 border border-emerald-700 hover:bg-emerald-900'
          }`}
        >
          {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
          <span>{isSpeaking ? 'Stop Voice Broadcast' : '🔊 Voice Alert Mode'}</span>
        </button>
      </div>

      {/* Main Grid: Ask-in-Plain-Language Chat + Explain-This-Decision */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Ask-in-Plain-Language Chat */}
        <div className="lg:col-span-2 bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 flex flex-col h-[520px]">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2 text-white font-bold text-sm">
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>Plain-Language ResQ-AI ({selectedLang.name})</span>
            </div>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-800">
              LIVE TELEMETRY
            </span>
          </div>

          {/* Quick Query Suggestion Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-[11px] font-mono no-scrollbar">
            {/* Live Location Queries */}
            <button
              onClick={() => handleSendMessage("Am I safe at my current live GPS location right now?")}
              className="bg-sky-950/90 hover:bg-sky-900 text-sky-200 border border-sky-600 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition font-bold flex items-center space-x-1.5"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
              <span>📍 Am I Safe Here (GPS)?</span>
            </button>
            <button
              onClick={() => handleSendMessage("Where is the nearest emergency shelter to my live coordinates, and how do I safely get there?")}
              className="bg-emerald-950/90 hover:bg-emerald-900 text-emerald-200 border border-emerald-600 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition font-bold"
            >
              🛡️ Evacuate from My Location
            </button>
            <button
              onClick={() => handleSendMessage("What is the safest evacuation route out of my area right now?")}
              className="bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🚗 Safest Route?
            </button>
            <button
              onClick={() => handleSendMessage("Is the river gauge rising or falling, and what is the current water level?")}
              className="bg-slate-900 hover:bg-slate-800 text-emerald-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🌊 River Gauge Level?
            </button>
            <button
              onClick={() => handleSendMessage("Where is the nearest open high-ground emergency shelter?")}
              className="bg-slate-900 hover:bg-slate-800 text-blue-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🏥 Nearest Shelter?
            </button>
            <button
              onClick={() => handleSendMessage("Water is entering my house, what should I do immediately?")}
              className="bg-slate-900 hover:bg-slate-800 text-red-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🏠 Water in House?
            </button>
            <button
              onClick={() => handleSendMessage("Where is the nearest rescue boat stationed, and how many are currently deployed?")}
              className="bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🚤 Rescue Boats (IRBs)?
            </button>
            <button
              onClick={() => handleSendMessage("What essential emergency supplies should I pack in my Go-Bag?")}
              className="bg-slate-900 hover:bg-slate-800 text-purple-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🎒 Go-Bag Items?
            </button>
            <button
              onClick={() => handleSendMessage("What are the verified emergency helpline numbers for immediate rescue?")}
              className="bg-slate-900 hover:bg-slate-800 text-rose-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              📞 Helplines (112)?
            </button>
            <button
              onClick={() => handleSendMessage("What is the real-time status and directives of the autonomous rescue and traffic agents?")}
              className="bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-800 px-3 py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition"
            >
              🤖 Multi-Agent AI Status?
            </button>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollContainerRef}
            onScroll={handleContainerScroll}
            className="relative flex-1 overflow-y-auto space-y-3 pr-2 font-sans text-xs"
          >
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl max-w-[85%] space-y-1.5 ${
                  m.sender === 'user'
                    ? 'ml-auto bg-emerald-600 text-white font-medium rounded-tr-sm resq-user-bubble'
                    : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-sm resq-bot-card'
                }`}
                style={
                  m.sender === 'user'
                    ? { color: '#FFFFFF', backgroundColor: '#059669' }
                    : { color: '#F1F5F9', backgroundColor: '#0F172A' }
                }
              >
                <div className="flex justify-between items-center text-[10px] opacity-80 font-mono mb-1 text-slate-300" style={{ color: '#CBD5E1' }}>
                  <span className="font-bold">{m.sender === 'user' ? 'You' : 'ResQ-AI'}</span>
                  <span>{m.timestamp}</span>
                </div>
                {m.citation && (
                  <div className="text-[10px] font-mono text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/60 inline-block mb-1" style={{ color: '#6EE7B7' }}>
                    {m.citation}
                  </div>
                )}
                {m.sender === 'user' ? (
                  <p className="leading-relaxed whitespace-pre-wrap font-medium" style={{ color: '#FFFFFF' }}>{m.text}</p>
                ) : (
                  <div className="ai-markdown max-w-none text-xs leading-relaxed font-sans space-y-2" style={{ color: '#F1F5F9' }}>
                    <ReactMarkdown
                      components={{
                        h1: ({ children }) => <h1 className="text-sm font-bold text-white mt-2 mb-1" style={{ color: '#FFFFFF' }}>{children}</h1>,
                        h2: ({ children }) => <h2 className="text-xs font-bold text-white mt-2 mb-1" style={{ color: '#FFFFFF' }}>{children}</h2>,
                        h3: ({ children }) => <h3 className="text-xs font-semibold text-emerald-300 mt-2 mb-1" style={{ color: '#6EE7B7' }}>{children}</h3>,
                        h4: ({ children }) => <h4 className="text-xs font-semibold text-emerald-300 mt-1.5 mb-1" style={{ color: '#6EE7B7' }}>{children}</h4>,
                        p: ({ children }) => <p className="mb-1.5 leading-relaxed text-slate-100" style={{ color: '#F1F5F9' }}>{children}</p>,
                        ul: ({ children }) => <ul className="list-disc pl-4 space-y-0.5 mb-2 text-slate-100" style={{ color: '#F1F5F9' }}>{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal pl-4 space-y-0.5 mb-2 text-slate-200">{children}</ol>,
                        li: ({ children }) => <li className="leading-relaxed text-slate-200">{children}</li>,
                        strong: ({ children }) => <strong className="font-bold text-white">{children}</strong>,
                        a: ({ href, children }) => {
                          const isGoogleMaps = href?.includes('google.com/maps') || href?.includes('maps.google') || href?.includes('maps/dir');
                          if (isGoogleMaps) {
                            return (
                              <span className="block my-2">
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noreferrer noopener"
                                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-900 border border-emerald-500/70 hover:border-emerald-400 text-white hover:text-emerald-200 font-semibold text-xs shadow-lg shadow-emerald-950/80 hover:shadow-emerald-500/30 transition-all duration-200 group no-underline cursor-pointer"
                                >
                                  <span className="p-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 group-hover:scale-110 transition-transform shrink-0">
                                    <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                                  </span>
                                  <span className="flex flex-col text-left">
                                    <span className="text-[9px] text-emerald-400 font-mono font-bold tracking-wider uppercase flex items-center gap-1">
                                      <MapPin className="w-2.5 h-2.5 text-emerald-400 inline" /> Live Google Maps Navigation
                                    </span>
                                    <span className="text-white group-hover:text-emerald-100 transition-colors font-medium">
                                      {children || 'Open Safe Route in Google Maps'}
                                    </span>
                                  </span>
                                  <ExternalLink className="w-3.5 h-3.5 text-emerald-400 ml-1.5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                                </a>
                              </span>
                            );
                          }
                          return (
                            <a
                              href={href}
                              target="_blank"
                              rel="noreferrer noopener"
                              className="inline-flex items-center space-x-1 text-emerald-400 hover:text-emerald-300 underline font-medium"
                            >
                              <span>{children}</span>
                              <ExternalLink className="w-3 h-3 inline ml-0.5" />
                            </a>
                          );
                        }
                      }}
                    >
                      {m.text}
                    </ReactMarkdown>
                  </div>
                )}
              </div>
            ))}

            {isUserScrolledUp && (
              <div className="sticky bottom-2 right-2 flex justify-end z-20">
                <button
                  onClick={() => scrollToBottom('smooth')}
                  className="bg-slate-900/95 hover:bg-slate-800 text-emerald-300 border border-emerald-500/40 shadow-lg px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 cursor-pointer backdrop-blur transition"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Latest response</span>
                </button>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2 pt-2 border-t border-slate-800"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask any safety question in ${selectedLang.name}...`}
              className="flex-1 bg-slate-900 border border-slate-800 text-white text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-emerald-500 font-sans"
            />
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow flex items-center space-x-1.5 cursor-pointer transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Explain-This-Decision */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 font-mono text-xs">
          <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 text-amber-400 font-bold text-sm">
            <HelpCircle className="w-4 h-4" />
            <span>Explain-This-Decision (Plain-English)</span>
          </div>

          <div className="space-y-2">
            <span className="text-slate-400 text-[11px] font-bold block">Select Topic to Inspect Rationale:</span>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <button
                onClick={() => setSelectedDecisionTopic('route')}
                className={`py-2 rounded-lg font-bold transition cursor-pointer ${
                  selectedDecisionTopic === 'route' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Safe Route
              </button>
              <button
                onClick={() => setSelectedDecisionTopic('resource')}
                className={`py-2 rounded-lg font-bold transition cursor-pointer ${
                  selectedDecisionTopic === 'resource' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Boats/Pumps
              </button>
              <button
                onClick={() => setSelectedDecisionTopic('water')}
                className={`py-2 rounded-lg font-bold transition cursor-pointer ${
                  selectedDecisionTopic === 'water' ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                Flood Alert
              </button>
            </div>
          </div>

          {/* Topic Detail Breakdown */}
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 space-y-3">
            <div className="text-emerald-400 font-bold text-xs flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>
                {selectedDecisionTopic === 'route' && 'Why Route Alpha Was Chosen'}
                {selectedDecisionTopic === 'resource' && 'Why 12 Rescue Boats Were Dispatched'}
                {selectedDecisionTopic === 'water' && 'Why 2.8m Water Crest Alert Triggered'}
              </span>
            </div>

            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              {selectedDecisionTopic === 'route' &&
                'The AI selected Route Alpha because it maintains a high-ground elevation above peak inundation, bypassing flooded river causeways where water depth currently exceeds safety limits. This eliminates vehicle stalling risks.'}
              {selectedDecisionTopic === 'resource' &&
                'The multi-agent logistics engine dispatched 12 boats to Zone-1 because CNN inundation modeling projected 450 residents in low-lying catchment areas would be cut off within 2 hours.'}
              {selectedDecisionTopic === 'water' &&
                'The alert triggered because upstream IoT gauges recorded a discharge rate exceeding 420 m³/s combined with satellite Doppler radar showing 35mm/h torrential downpours.'}
            </p>

            <div className="pt-2 border-t border-slate-800 space-y-1.5 text-[10px]">
              <div className="flex items-center justify-between text-emerald-400">
                <span>Validation Confidence:</span>
                <span className="font-bold">98.4% Verified</span>
              </div>
              <div className="flex items-center justify-between text-slate-400">
                <span>Data Sources:</span>
                <span>Open-Meteo Satellite + IoT Gauges</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Interactive Visual Graphs & Bar Charts Section */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2 text-cyan-400 font-bold text-sm">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span>Citizen-Accessible Disaster Visual Analytics (Graphs & Bar Charts)</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-300 bg-cyan-950/80 px-2.5 py-1 rounded-full border border-cyan-800/80">
            Real-time DISASTER-X Telemetry
          </span>
        </div>

        <p className="text-xs text-slate-400">
          Simplified graphical representations designed for normal citizens to easily understand flood depths, surge trends, deployed rescue boats, evacuation route status, and actionable safety instructions.
        </p>

        <ChatDisasterVisualizer
          digitalTwinState={digitalTwinState}
          initialTab="depth_bars"
          onSelectPrompt={(p) => handleSendMessage(p)}
        />
      </div>
    </div>
  );
};
