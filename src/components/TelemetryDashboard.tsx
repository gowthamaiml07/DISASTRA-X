import React, { useEffect, useRef, useState } from 'react';
import { TelemetryDataPoint } from '../types';
import { Activity, Radio, BarChart3, Gauge, Cpu, RefreshCw, Sliders, Waves } from 'lucide-react';

export const TelemetryDashboard: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dataPoints, setDataPoints] = useState<TelemetryDataPoint[]>([]);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [selectedStation, setSelectedStation] = useState<string>('Wayanad Western Ghats Sensor Array #01');

  // Generate initial rolling telemetry points
  useEffect(() => {
    const points: TelemetryDataPoint[] = [];
    const now = Date.now();
    for (let i = 20; i >= 0; i--) {
      const t = new Date(now - i * 3000).toLocaleTimeString();
      points.push({
        time: t,
        seismicMagnitude: 2.1 + Math.sin(i * 0.4) * 1.5 + (Math.random() * 0.5),
        pressureHpa: 1011 + Math.cos(i * 0.3) * 4,
        windSpeed: 35 + Math.random() * 10,
        rainfall: Math.max(0, 12 + Math.sin(i * 0.5) * 8),
        temperature: 24.2 + Math.random() * 0.4,
        soilMoisture: 72 + Math.sin(i * 0.2) * 5
      });
    }
    setDataPoints(points);
  }, []);

  // Live telemetry streaming generator loop
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      setDataPoints((prev) => {
        const nextTime = new Date().toLocaleTimeString();
        const last = prev[prev.length - 1] || { seismicMagnitude: 2.5, pressureHpa: 1008, windSpeed: 40, rainfall: 15, temperature: 24.5, soilMoisture: 75 };
        
        const newPoint: TelemetryDataPoint = {
          time: nextTime,
          seismicMagnitude: Number((Math.max(0.5, last.seismicMagnitude + (Math.random() - 0.48) * 1.2)).toFixed(2)),
          pressureHpa: Number((last.pressureHpa + (Math.random() - 0.5) * 0.8).toFixed(1)),
          windSpeed: Number((Math.max(10, last.windSpeed + (Math.random() - 0.49) * 2)).toFixed(1)),
          rainfall: Number((Math.max(0, last.rainfall + (Math.random() - 0.45) * 1.5)).toFixed(1)),
          temperature: 24.5,
          soilMoisture: Number((Math.min(100, Math.max(10, last.soilMoisture + (Math.random() - 0.4) * 0.5))).toFixed(1))
        };

        return [...(prev || []).slice(1), newPoint];
      });
    }, 1500);

    return () => clearInterval(interval);
  }, [isStreaming]);

  // Canvas Oscilloscope Renderer for Seismic Waveform
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const renderWaveform = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid Lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;

      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }

      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw Seismic Oscilloscope Signal
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#38bdf8'; // Cyan line

      const midY = canvas.height / 2;
      const latestPoint = dataPoints[dataPoints.length - 1];
      const magMultiplier = latestPoint ? latestPoint.seismicMagnitude * 8 : 10;

      for (let x = 0; x < canvas.width; x++) {
        const freq1 = 0.05;
        const freq2 = 0.15;
        const noise = (Math.random() - 0.5) * (magMultiplier * 0.3);
        const y = midY + Math.sin(x * freq1 + phase) * magMultiplier + Math.cos(x * freq2 - phase) * (magMultiplier * 0.5) + noise;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.1;
      animationFrameId = requestAnimationFrame(renderWaveform);
    };

    renderWaveform();

    return () => cancelAnimationFrame(animationFrameId);
  }, [dataPoints]);

  const latest = dataPoints[dataPoints.length - 1] || {
    seismicMagnitude: 2.4,
    pressureHpa: 1010.5,
    windSpeed: 42.0,
    rainfall: 18.5,
    soilMoisture: 76.0
  };

  const stations = [
    { name: 'Wayanad Western Ghats Sensor Array #01', region: 'Wayanad, Kerala, India', status: 'Optimal' },
    { name: 'Brahmaputra Basin Radar Gauge #02', region: 'Guwahati, Assam, India', status: 'Warning' },
    { name: 'Chennai Coastal Surge Transponder #03', region: 'Chennai, Tamil Nadu, India', status: 'Optimal' },
    { name: 'Mumbai Mithi River Hydro Station #04', region: 'Mumbai, Maharashtra, India', status: 'Optimal' },
    { name: 'Uttarakhand Glacial Lake Gauge Array #05', region: 'Chamoli, Uttarakhand, India', status: 'High Activity' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-950/80 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Activity className="w-3.5 h-3.5" />
            <span>REAL-TIME SEISMIC & ATMOSPHERIC TELEMETRY</span>
          </div>
          <h2 className="text-2xl font-extrabold text-white">Live Earth Sensor Stream</h2>
          <p className="text-xs text-slate-400 mt-0.5">Direct 1,000Hz sampling from deep ocean pressure transponders, borehole seismometers, and weather radars.</p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedStation}
            onChange={(e) => setSelectedStation(e.target.value)}
            className="bg-slate-950 border border-slate-700 text-xs text-white rounded-xl px-3 py-2 focus:outline-none"
          >
            {stations.map(s => (
              <option key={s.name} value={s.name}>{s.name}</option>
            ))}
          </select>

          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 cursor-pointer transition ${
              isStreaming ? 'bg-amber-900/60 text-amber-200 border border-amber-700' : 'bg-emerald-600 text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>{isStreaming ? 'Pause Feed' : 'Resume Feed'}</span>
          </button>
        </div>
      </div>

      {/* Main Oscilloscope Waveform Display */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <span className="w-3 h-3 bg-cyan-400 rounded-full animate-ping"></span>
            <span className="text-xs font-mono font-bold text-slate-200 uppercase">
              Seismic Waveform Oscilloscope: {selectedStation}
            </span>
          </div>
          <div className="font-mono text-xs text-cyan-400">
            P-Wave Amplitude: {latest.seismicMagnitude} Mw
          </div>
        </div>

        <canvas
          ref={canvasRef}
          width={900}
          height={200}
          className="w-full h-48 bg-slate-900/90 rounded-xl border border-slate-800"
        />

        <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>Sampling Rate: 1000 samples/sec</span>
          <span className="text-slate-300">Filtering: Bandpass 0.01Hz - 20Hz</span>
          <span>Status: LOCKED</span>
        </div>
      </div>

      {/* Telemetry Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-slate-400 text-[10px] font-mono uppercase block">Seismic Tremor</span>
          <div className="text-2xl font-black font-mono text-cyan-400 mt-1">
            {latest.seismicMagnitude} <span className="text-xs text-slate-500 font-normal">Mw</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-2">P-wave arrival delta: +0.4s</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-slate-400 text-[10px] font-mono uppercase block">Barometric Pressure</span>
          <div className="text-2xl font-black font-mono text-amber-400 mt-1">
            {latest.pressureHpa} <span className="text-xs text-slate-500 font-normal">hPa</span>
          </div>
          <div className="text-[10px] text-amber-500/80 mt-2">Trend: Rapid Pressure Decay</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-slate-400 text-[10px] font-mono uppercase block">Surface Wind Vector</span>
          <div className="text-2xl font-black font-mono text-sky-400 mt-1">
            {latest.windSpeed} <span className="text-xs text-slate-500 font-normal">km/h</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-2">Gales Gusts: {Math.round(latest.windSpeed * 1.3)} km/h</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <span className="text-slate-400 text-[10px] font-mono uppercase block">Soil Hydrological Saturation</span>
          <div className="text-2xl font-black font-mono text-blue-400 mt-1">
            {latest.soilMoisture}%
          </div>
          <div className="text-[10px] text-blue-400/80 mt-2">Landslide Risk: High</div>
        </div>
      </div>

      {/* Sensor Station Monitoring Cluster Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <h3 className="text-base font-bold text-white mb-4">
          Global Sensor Station Network Health
        </h3>

        <div className="space-y-2">
          {stations.map((st, i) => (
            <div key={i} className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
              <div className="flex items-center space-x-3">
                <span className={`w-2 h-2 rounded-full ${st.status === 'Optimal' ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`}></span>
                <div>
                  <div className="font-bold text-slate-200">{st.name}</div>
                  <div className="text-[10px] text-slate-400">{st.region}</div>
                </div>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                st.status === 'Optimal' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' : 'bg-amber-950 text-amber-300 border-amber-800'
              }`}>
                {st.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
