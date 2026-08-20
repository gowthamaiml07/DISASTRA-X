import React, { useState } from 'react';
import {
  MessageSquare,
  Copy,
  Check,
  Send,
  Radio,
  ExternalLink,
  ShieldAlert,
  Smartphone,
  Flame,
  Waves,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';
import {
  openNativeSmsApp,
  openGoogleMessagesWeb,
  getDefaultDisasterPhone,
  USER_GMAIL_ID
} from '../../utils/disasterSmsSender';

interface InstantDisasterSMSCardProps {
  fullMessage: string;
  compactMessage: string;
  allClearMessage: string;
  zoneName?: string;
  severity?: string;
  onBroadcastClick?: () => void;
}

export const InstantDisasterSMSCard: React.FC<InstantDisasterSMSCardProps> = ({
  fullMessage,
  compactMessage,
  allClearMessage,
  zoneName = 'Chooralmala–Meppadi, Wayanad',
  severity = 'CRITICAL',
  onBroadcastClick
}) => {
  const [activeFormat, setActiveFormat] = useState<'format_a' | 'format_b' | 'format_c'>('format_a');
  const [copied, setCopied] = useState(false);
  const [targetPhone, setTargetPhone] = useState(() => getDefaultDisasterPhone());

  const currentText =
    activeFormat === 'format_a'
      ? fullMessage
      : activeFormat === 'format_b'
      ? compactMessage
      : allClearMessage;

  const charCount = currentText.length;
  const isWithinSmsLimit = charCount <= 160;

  const handleCopy = () => {
    copyToClipboard(currentText).then(success => {
      if (success) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    });
  };

  const handleSendNativeSms = () => {
    openNativeSmsApp(targetPhone, currentText);
  };

  const handleSendGoogleMessages = () => {
    openGoogleMessagesWeb(targetPhone, currentText);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 backdrop-blur-md">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center text-white font-black shadow-lg shadow-red-600/30">
            <Smartphone className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                DISASTER SMS BROADCAST ENGINE
              </h3>
              <span className="text-[10px] font-mono font-bold bg-red-950 text-red-300 border border-red-800 px-2 py-0.5 rounded-full">
                TELECOM COMPLIANT (NDMA)
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Certified Multi-Format Cellular SMS & RCS Emergency Dispatch
            </p>
          </div>
        </div>

        {/* Quick Phone Number Input */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="text-slate-500 hidden md:inline">Test Node:</span>
          <input
            type="text"
            value={targetPhone}
            onChange={(e) => setTargetPhone(e.target.value)}
            placeholder="+91 Phone"
            className="bg-slate-950 border border-slate-700 text-cyan-300 font-bold px-2.5 py-1 rounded-lg w-32 focus:outline-none focus:border-cyan-500 text-xs"
          />
        </div>
      </div>

      {/* Format Switcher Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveFormat('format_a')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition cursor-pointer border flex items-center space-x-1.5 ${
            activeFormat === 'format_a'
              ? 'bg-gradient-to-r from-red-950 via-red-900 to-rose-950 text-red-100 border-red-500 shadow-md shadow-red-900/30'
              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
          <span>FORMAT A: Full Emergency Broadcast</span>
        </button>

        <button
          onClick={() => setActiveFormat('format_b')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition cursor-pointer border flex items-center space-x-1.5 ${
            activeFormat === 'format_b'
              ? 'bg-gradient-to-r from-cyan-950 via-cyan-900 to-blue-950 text-cyan-100 border-cyan-500 shadow-md shadow-cyan-900/30'
              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
          <span>FORMAT B: Compact Telecom SMS (160 Chars)</span>
          <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
            isWithinSmsLimit ? 'bg-emerald-950 text-emerald-300 border border-emerald-700' : 'bg-red-950 text-red-300'
          }`}>
            {charCount}c
          </span>
        </button>

        <button
          onClick={() => setActiveFormat('format_c')}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold font-mono transition cursor-pointer border flex items-center space-x-1.5 ${
            activeFormat === 'format_c'
              ? 'bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-emerald-100 border-emerald-500 shadow-md shadow-emerald-900/30'
              : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-900'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>FORMAT C: Recovery / All Clear Notice</span>
        </button>
      </div>

      {/* Message Display Area */}
      <div className={`p-4 rounded-xl border font-mono text-xs relative transition-all duration-300 ${
        activeFormat === 'format_a'
          ? 'bg-slate-950 border-red-900/70 text-slate-200 shadow-inner'
          : activeFormat === 'format_b'
          ? 'bg-slate-950 border-cyan-900/70 text-cyan-100 shadow-inner'
          : 'bg-slate-950 border-emerald-900/70 text-emerald-100 shadow-inner'
      }`}>
        {/* Top Badges */}
        <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800 text-[11px]">
          <div className="flex items-center space-x-2">
            <span className={`w-2 h-2 rounded-full ${
              activeFormat === 'format_c' ? 'bg-emerald-400' : 'bg-red-400 animate-ping'
            }`} />
            <span className="font-bold uppercase text-slate-300">
              {activeFormat === 'format_a' ? 'Full Multi-Part Directive' : activeFormat === 'format_b' ? 'Standard GSM-7 160c Payload' : 'All-Clear Normalization'}
            </span>
          </div>

          <div className="flex items-center space-x-2 text-[10px] text-slate-400">
            <span>Bytes: {charCount}</span>
            <span>•</span>
            <span className={isWithinSmsLimit ? 'text-emerald-400 font-bold' : 'text-amber-400 font-bold'}>
              {activeFormat === 'format_b' ? (isWithinSmsLimit ? '1 GSM-7 Packet' : '2 SMS Packets') : 'Multi-Segment'}
            </span>
          </div>
        </div>

        {/* Message Preformatted Content */}
        <pre className="whitespace-pre-wrap leading-relaxed font-mono text-xs overflow-x-auto select-all">
          {currentText}
        </pre>

        {/* Floating Copy Button */}
        <div className="absolute top-3 right-3">
          <button
            onClick={handleCopy}
            className="bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center space-x-1 transition shadow cursor-pointer"
            title="Copy SMS text to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-cyan-400" />
                <span>Copy SMS</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Action Dispatch Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          {/* Send to Google Messages */}
          <button
            onClick={handleSendGoogleMessages}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold font-mono px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-lg shadow-blue-900/40 cursor-pointer transition"
            title="Open in Google Messages Web with pre-populated phone & alert text"
          >
            <Send className="w-3.5 h-3.5 text-white" />
            <span>Open in Google Messages Web</span>
            <ExternalLink className="w-3 h-3 text-blue-200" />
          </button>

          {/* Native Mobile SMS Deep Link */}
          <button
            onClick={handleSendNativeSms}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold font-mono px-3.5 py-2 rounded-xl flex items-center space-x-1.5 cursor-pointer transition"
            title="Launch device default SMS app (sms: protocol)"
          >
            <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
            <span>Mobile SMS App (Deep Link)</span>
          </button>
        </div>

        {onBroadcastClick && (
          <button
            onClick={onBroadcastClick}
            className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-extrabold font-mono text-xs px-4 py-2 rounded-xl shadow-lg shadow-red-950 flex items-center space-x-2 cursor-pointer transition"
          >
            <Radio className="w-4 h-4 text-white animate-pulse" />
            <span>AUTHORIZE & BROADCAST ALERT</span>
          </button>
        )}
      </div>
    </div>
  );
};
