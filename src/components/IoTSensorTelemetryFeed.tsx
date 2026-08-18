import React, { useState, useEffect, useRef } from 'react';
import {
  Radio,
  Play,
  Pause,
  Zap,
  RotateCcw,
  Sliders,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Siren,
  Database,
  Cpu,
  Wifi,
  Battery,
  Layers,
  ArrowUp,
  ArrowDown,
  Clock,
  Sparkles,
  Terminal,
  Send
} from 'lucide-react';
import { DigitalTwinState, CityZone } from '../types';

interface IoTSensorTelemetryFeedProps {
  digitalTwinState: DigitalTwinState;
  onDigitalTwinStateChange: (newState: DigitalTwinState) => void;
}

export interface IoTPacketLog {
  id: string;
  sensorId: string;
  zoneId: string;
  zoneName: string;
  protocol: 'MQTT' | 'CoAP' | 'LoRaWAN';
  timestamp: string;
  prevWaterDepthM: number;
  newWaterDepthM: number;
  elevationM: number;
  signalDbm: number;
  batteryPct: number;
  calculatedRisk: 'low' | 'moderate' | 'severe' | 'critical';
  riskShift: string;
}

export const IoTSensorTelemetryFeed: React.FC<IoTSensorTelemetryFeedProps> = ({
  digitalTwinState,
  onDigitalTwinStateChange
}) => {
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [intervalMs, setIntervalMs] = useState<number>(3000); // 3 seconds interval
  const [activeZoneId, setActiveZoneId] = useState<string>(digitalTwinState.zones[0]?.id || '1');
  
  // Manual overrides
  const [manualDepth, setManualDepth] = useState<number>(1.2);
  const [manualElevation, setManualElevation] = useState<number>(715);
  
  const [logs, setLogs] = useState<IoTPacketLog[]>([]);
  const [lastPacketTime, setLastPacketTime] = useState<string>(new Date().toLocaleTimeString());
  const [totalPacketsReceived, setTotalPacketsReceived] = useState<number>(142);
  const [modelRecalculationsCount, setModelRecalculationsCount] = useState<number>(38);

  const logContainerRef = useRef<HTMLDivElement>(null);

  // Automated Risk Recalculation Core Function
  const recalculateRiskAndApplyIoTReading = (
    targetZoneId: string,
    depthDelta: number | null,
    absoluteDepth: number | null,
    absoluteElevation: number | null
  ) => {
    let shiftedZoneName = '';
    let oldDepth = 0;
    let newDepth = 0;
    let elevationVal = 715;
    let oldRisk = 'moderate';
    let newRisk: 'low' | 'moderate' | 'severe' | 'critical' = 'moderate';

    const updatedZones: CityZone[] = digitalTwinState.zones.map((zone) => {
      if (zone.id === targetZoneId) {
        shiftedZoneName = zone.name;
        oldDepth = zone.currentWaterDepthMeters;
        oldRisk = zone.riskLevel;

        if (absoluteDepth !== null) {
          newDepth = Math.max(0, Number(absoluteDepth.toFixed(2)));
        } else {
          const delta = depthDelta !== null ? depthDelta : (Math.random() - 0.48) * 0.15;
          newDepth = Math.max(0, Number((zone.currentWaterDepthMeters + delta).toFixed(2)));
        }

        elevationVal = absoluteElevation !== null ? absoluteElevation : zone.elevationMeters;

        // Dynamic zone risk recalculation rules based on IoT depth & elevation
        if (newDepth >= 1.8 || (elevationVal < 710 && newDepth >= 1.0)) {
          newRisk = 'critical';
        } else if (newDepth >= 1.1) {
          newRisk = 'severe';
        } else if (newDepth >= 0.45) {
          newRisk = 'moderate';
        } else {
          newRisk = 'low';
        }

        const newStatus = newDepth >= 1.0 ? 'inundated' : newDepth >= 0.45 ? 'at_risk' : 'safe';

        return {
          ...zone,
          currentWaterDepthMeters: newDepth,
          elevationMeters: elevationVal,
          riskLevel: newRisk,
          status: newStatus
        };
      }
      return zone;
    });

    // Calculate Overall System Risk from all zones
    const maxZoneDepth = Math.max(...updatedZones.map((z) => z.currentWaterDepthMeters), 0);
    const hasCritical = updatedZones.some((z) => z.riskLevel === 'critical');
    const hasSevere = updatedZones.some((z) => z.riskLevel === 'severe');

    let overallRisk: 'low' | 'moderate' | 'severe' | 'critical' = 'low';
    if (maxZoneDepth >= 1.8 || hasCritical) {
      overallRisk = 'critical';
    } else if (maxZoneDepth >= 1.0 || hasSevere) {
      overallRisk = 'severe';
    } else if (maxZoneDepth >= 0.45) {
      overallRisk = 'moderate';
    }

    // AI Confidence Score dynamic shift (+/- 0.2%)
    const newConfidence = Math.min(
      99.8,
      Math.max(88.0, Number((digitalTwinState.prediction.aiConfidenceScore + (Math.random() - 0.4) * 0.2).toFixed(1)))
    );

    // Create telemetry log entry
    const newTelemetryLog = {
      timestamp: new Date().toLocaleTimeString(),
      rainfallMmPerHour: Math.round(18 + newDepth * 12),
      riverStageMeters: Number((digitalTwinState.prediction.maxPredictedWaterLevelM + (newDepth - oldDepth) * 0.5).toFixed(2))
    };

    const updatedTelemetryLogs = [newTelemetryLog, ...(digitalTwinState.telemetryLog || []).slice(0, 19)];

    // Create IoT packet record for UI stream
    const sensorId = `IoT-SN-${100 + parseInt(targetZoneId)}`;
    const protocols: ('MQTT' | 'CoAP' | 'LoRaWAN')[] = ['MQTT', 'CoAP', 'LoRaWAN'];
    const selectedProtocol = protocols[parseInt(targetZoneId) % 3];

    const riskShift =
      oldRisk !== newRisk
        ? `${oldRisk.toUpperCase()} ➔ ${newRisk.toUpperCase()}`
        : `${newRisk.toUpperCase()} (STABLE)`;

    const newPacketLog: IoTPacketLog = {
      id: `pkt-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sensorId,
      zoneId: targetZoneId,
      zoneName: shiftedZoneName,
      protocol: selectedProtocol,
      timestamp: new Date().toLocaleTimeString(),
      prevWaterDepthM: oldDepth,
      newWaterDepthM: newDepth,
      elevationM: elevationVal,
      signalDbm: -65 - Math.floor(Math.random() * 20),
      batteryPct: Math.max(78, 100 - Math.floor(Math.random() * 15)),
      calculatedRisk: newRisk,
      riskShift
    };

    // Update digital twin state globally
    onDigitalTwinStateChange({
      ...digitalTwinState,
      zones: updatedZones,
      telemetryLog: updatedTelemetryLogs,
      prediction: {
        ...digitalTwinState.prediction,
        overallRisk,
        aiConfidenceScore: newConfidence,
        maxPredictedWaterLevelM: Math.max(digitalTwinState.prediction.maxPredictedWaterLevelM, newDepth + 0.5),
        timestamp: new Date().toISOString()
      }
    });

    setLogs((prev) => [newPacketLog, ...(prev || []).slice(0, 24)]);
    setLastPacketTime(new Date().toLocaleTimeString());
    setTotalPacketsReceived((p) => p + 1);
    setModelRecalculationsCount((m) => m + 1);
  };

  // Periodic Telemetry Stream Effect
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      // Pick a random zone to push an IoT update
      const randomZoneIndex = Math.floor(Math.random() * digitalTwinState.zones.length);
      const targetZone = digitalTwinState.zones[randomZoneIndex];
      if (targetZone) {
        recalculateRiskAndApplyIoTReading(targetZone.id, null, null, null);
      }
    }, intervalMs);

    return () => clearInterval(interval);
  }, [isStreaming, intervalMs, digitalTwinState, onDigitalTwinStateChange]);

  // Quick Action Presets
  const handleFlashFloodSurge = () => {
    // Increase depth by +0.7m across all zones
    digitalTwinState.zones.forEach((z) => {
      recalculateRiskAndApplyIoTReading(z.id, null, z.currentWaterDepthMeters + 0.75, z.elevationMeters - 0.5);
    });
  };

  const handleDewateringPump = () => {
    // Recede depth by -0.5m across all zones
    digitalTwinState.zones.forEach((z) => {
      recalculateRiskAndApplyIoTReading(z.id, null, Math.max(0.1, z.currentWaterDepthMeters - 0.5), z.elevationMeters);
    });
  };

  const handleManualInject = (e: React.FormEvent) => {
    e.preventDefault();
    recalculateRiskAndApplyIoTReading(activeZoneId, null, manualDepth, manualElevation);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-5 font-sans">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-emerald-950 to-cyan-950 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-mono mb-1.5">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>REAL-TIME IOT SENSOR TELEMETRY ENGINE</span>
          </div>
          <h3 className="text-xl font-extrabold text-white flex items-center space-x-2">
            <span>Simulated Field Sensor Telemetry Stream</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Pushes periodic ultrasonic elevation and water depth packets via MQTT/LoRaWAN to the Digital Twin, executing automated risk recalculations.
          </p>
        </div>

        {/* Live Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Stream Toggle */}
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`px-4 py-2 rounded-xl font-black flex items-center space-x-2 border transition cursor-pointer shadow-md ${
              isStreaming
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-emerald-400 shadow-emerald-950/50'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-400'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-4 h-4 fill-slate-950" />
                <span>STREAM ACTIVE ({intervalMs / 1000}s)</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-slate-950" />
                <span>PAUSED - START STREAM</span>
              </>
            )}
          </button>

          {/* Speed Selector */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-1 flex items-center space-x-1">
            <button
              onClick={() => setIntervalMs(2000)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                intervalMs === 2000 ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              2s (Fast)
            </button>
            <button
              onClick={() => setIntervalMs(4000)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                intervalMs === 4000 ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              4s (Normal)
            </button>
            <button
              onClick={() => setIntervalMs(8000)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                intervalMs === 8000 ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              8s (Slow)
            </button>
          </div>
        </div>
      </div>

      {/* Quick Scenario Triggers */}
      <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
        <span className="text-[10px] text-slate-400 font-bold uppercase font-mono block">
          INSTANT SCENARIO SIMULATION INJECTORS
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-mono">
          <button
            onClick={handleFlashFloodSurge}
            className="bg-red-950/80 hover:bg-red-900 border border-red-700 text-red-200 font-bold p-2.5 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Siren className="w-4 h-4 text-red-400 animate-pulse" />
            <span>🚨 Flash Flood Surge (+0.75m)</span>
          </button>

          <button
            onClick={handleDewateringPump}
            className="bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-700 text-emerald-200 font-bold p-2.5 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>💧 Activate Dewatering (-0.5m)</span>
          </button>

          <button
            onClick={() => {
              digitalTwinState.zones.forEach((z) => {
                recalculateRiskAndApplyIoTReading(z.id, null, 0.25, 725);
              });
            }}
            className="bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold p-2.5 rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
            <span>🔄 Reset Baseline (0.25m)</span>
          </button>
        </div>
      </div>

      {/* Grid: Manual Injector + Live Zone Sensors Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Left Column: Manual Sensor Injector */}
        <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
          <div className="flex items-center space-x-2 font-bold text-white border-b border-slate-800 pb-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Manual Sensor Injector</span>
          </div>

          <form onSubmit={handleManualInject} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold block">Target Micro-Zone</label>
              <select
                value={activeZoneId}
                onChange={(e) => {
                  setActiveZoneId(e.target.value);
                  const z = digitalTwinState.zones.find((zone) => zone.id === e.target.value);
                  if (z) {
                    setManualDepth(z.currentWaterDepthMeters);
                    setManualElevation(z.elevationMeters);
                  }
                }}
                className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500 text-white px-3 py-2 rounded-xl text-xs focus:outline-none cursor-pointer"
              >
                {digitalTwinState.zones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} (Current: {z.currentWaterDepthMeters}m)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-bold uppercase">Water Depth (Meters)</span>
                <span className="text-cyan-400 font-bold">{manualDepth.toFixed(2)}m</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="4.0"
                step="0.05"
                value={manualDepth}
                onChange={(e) => setManualDepth(parseFloat(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-400 font-bold uppercase">Elevation Benchmark (m)</span>
                <span className="text-amber-400 font-bold">{manualElevation}m</span>
              </div>
              <input
                type="range"
                min="650"
                max="850"
                step="5"
                value={manualElevation}
                onChange={(e) => setManualElevation(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black py-2.5 rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer shadow-md"
            >
              <Send className="w-3.5 h-3.5 fill-slate-950" />
              <span>Inject Telemetry Packet</span>
            </button>
          </form>
        </div>

        {/* Right Column: Live Micro-Zone Sensor Status Grid */}
        <div className="lg:col-span-2 bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2 font-bold text-white">
              <Cpu className="w-4 h-4 text-emerald-400" />
              <span>5-Zone IoT Telemetry Nodes</span>
            </div>
            <span className="text-[10px] text-slate-500">
              Packets: <strong className="text-cyan-400">{totalPacketsReceived}</strong> | Recalculations: <strong className="text-emerald-400">{modelRecalculationsCount}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {digitalTwinState.zones.map((zone) => {
              const isCritical = zone.riskLevel === 'critical';
              const isSevere = zone.riskLevel === 'severe';

              return (
                <div
                  key={zone.id}
                  className={`p-3 rounded-xl border transition-colors space-y-1.5 ${
                    isCritical
                      ? 'bg-red-950/60 border-red-700/80 text-red-200'
                      : isSevere
                      ? 'bg-amber-950/60 border-amber-700/80 text-amber-200'
                      : 'bg-slate-900 border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-[11px]">
                    <span className="truncate text-white">{zone.name}</span>
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded uppercase font-black ${
                        isCritical
                          ? 'bg-red-500 text-slate-950'
                          : isSevere
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      }`}
                    >
                      {zone.riskLevel}
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400 text-[10px]">Water Depth:</span>
                    <span className="font-extrabold text-sm text-cyan-400">{zone.currentWaterDepthMeters}m</span>
                  </div>

                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Elev: {zone.elevationMeters}m</span>
                    <span className="text-emerald-400 flex items-center space-x-1">
                      <Wifi className="w-3 h-3 inline" /> 100% Signal
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Real-time MQTT Packet Stream Log */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2.5 font-mono">
        <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
          <div className="flex items-center space-x-2 text-slate-300 font-bold">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>LIVE MQTT / COAP SENSOR PACKET LOG STREAM</span>
          </div>
          <span className="text-[10px] text-slate-500">Last Telemetry: {lastPacketTime}</span>
        </div>

        <div
          ref={logContainerRef}
          className="h-44 overflow-y-auto space-y-1.5 pr-2 text-[11px] text-slate-300 scrollbar-thin scrollbar-thumb-slate-800"
        >
          {logs.length === 0 ? (
            <div className="text-slate-500 italic py-8 text-center">
              Waiting for initial IoT sensor telemetry packet...
            </div>
          ) : (
            logs.map((pkt) => (
              <div
                key={pkt.id}
                className="p-2 bg-slate-900/90 rounded-lg border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] hover:border-slate-700 transition"
              >
                <div className="flex items-center space-x-2">
                  <span className="text-cyan-400 font-bold">[{pkt.protocol}]</span>
                  <span className="text-slate-400">[{pkt.timestamp}]</span>
                  <span className="font-bold text-white">{pkt.sensorId}</span>
                  <span className="text-slate-400">({pkt.zoneName}):</span>
                  <span className="text-slate-300 font-bold">
                    Depth: {pkt.prevWaterDepthM}m ➔{' '}
                    <strong
                      className={
                        pkt.newWaterDepthM > pkt.prevWaterDepthM
                          ? 'text-red-400'
                          : pkt.newWaterDepthM < pkt.prevWaterDepthM
                          ? 'text-emerald-400'
                          : 'text-cyan-400'
                      }
                    >
                      {pkt.newWaterDepthM}m
                    </strong>
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-[10px] text-slate-400">
                  <span>Elev: {pkt.elevationM}m</span>
                  <span>RSSI: {pkt.signalDbm}dBm</span>
                  <span
                    className={`font-bold px-1.5 py-0.5 rounded ${
                      pkt.calculatedRisk === 'critical'
                        ? 'bg-red-950 text-red-300 border border-red-800'
                        : pkt.calculatedRisk === 'severe'
                        ? 'bg-amber-950 text-amber-300 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                    }`}
                  >
                    {pkt.riskShift}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
