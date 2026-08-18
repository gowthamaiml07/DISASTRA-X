import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Wind,
  Thermometer,
  Compass,
  Gauge,
  Radio,
  RefreshCw,
  Zap,
  Globe,
  MapPin,
  Check,
  AlertTriangle,
  ArrowUpRight,
  Droplets,
  Layers,
  Sparkles
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import {
  fetchLiveWeatherTelemetry,
  updateDigitalTwinWithWeatherTelemetry,
  LiveWeatherTelemetry as TelemetryData,
  PRESET_WEATHER_LOCATIONS
} from '../services/weatherService';
import { IoTSensorTelemetryFeed } from './IoTSensorTelemetryFeed';
import { WeatherAlertLog } from './WeatherAlertLog';
import { PrecipitationMiniTrendChart } from './PrecipitationMiniTrendChart';

interface Props {
  digitalTwinState: DigitalTwinState;
  onDigitalTwinStateChange: (newState: DigitalTwinState) => void;
}

export const LiveWeatherTelemetryView: React.FC<Props> = ({
  digitalTwinState,
  onDigitalTwinStateChange
}) => {
  const [selectedLocation, setSelectedLocation] = useState(PRESET_WEATHER_LOCATIONS[0]);
  const [customLat, setCustomLat] = useState('11.5284');
  const [customLng, setCustomLng] = useState('76.1437');
  const [isCustomMode, setIsCustomMode] = useState(false);

  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [lastSyncedTime, setLastSyncedTime] = useState<string>('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const loadWeather = async (lat: number, lng: number, name: string) => {
    setIsLoading(true);
    try {
      const data = await fetchLiveWeatherTelemetry(lat, lng, name);
      setTelemetry(data);
      setLastSyncedTime(new Date().toLocaleTimeString());

      // Auto-update Digital Twin if enabled
      if (autoSync) {
        const updatedTwin = updateDigitalTwinWithWeatherTelemetry(digitalTwinState, data);
        onDigitalTwinStateChange(updatedTwin);
        showNotice('Digital Twin environment automatically updated with live weather telemetry!');
      }
    } catch (err: any) {
      console.error('Failed to load weather:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadWeather(selectedLocation.lat, selectedLocation.lng, selectedLocation.name);
  }, []);

  // Auto-refresh interval (every 20 seconds)
  useEffect(() => {
    if (!autoSync) return;
    const interval = setInterval(() => {
      const lat = isCustomMode ? parseFloat(customLat) || 11.5284 : selectedLocation.lat;
      const lng = isCustomMode ? parseFloat(customLng) || 76.1437 : selectedLocation.lng;
      const name = isCustomMode ? `Custom Sector (${lat}, ${lng})` : selectedLocation.name;
      loadWeather(lat, lng, name);
    }, 20000);
    return () => clearInterval(interval);
  }, [autoSync, selectedLocation, isCustomMode, customLat, customLng]);

  const handleManualSync = () => {
    if (!telemetry) return;
    const updatedTwin = updateDigitalTwinWithWeatherTelemetry(digitalTwinState, telemetry);
    onDigitalTwinStateChange(updatedTwin);
    showNotice('Digital Twin environment manually synchronized with live weather data!');
  };

  const showNotice = (msg: string) => {
    setSyncNotice(msg);
    setTimeout(() => setSyncNotice(null), 3500);
  };

  const handleLocationSelect = (loc: typeof PRESET_WEATHER_LOCATIONS[0]) => {
    setSelectedLocation(loc);
    setIsCustomMode(false);
    loadWeather(loc.lat, loc.lng, loc.name);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lng = parseFloat(customLng);
    if (isNaN(lat) || isNaN(lng)) return;
    setIsCustomMode(true);
    loadWeather(lat, lng, `Custom Sector (${lat.toFixed(2)}, ${lng.toFixed(2)})`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950 border border-slate-800 p-6 rounded-2xl shadow-2xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-indigo-950 text-cyan-400 border border-indigo-800 text-xs px-3 py-1 rounded-full font-mono mb-2">
            <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
            <span>REAL-TIME EXTERNAL WEATHER TELEMETRY SERVICE</span>
          </div>
          <h2 className="text-2xl font-black text-white flex items-center space-x-3">
            <span>Live Meteorological Digital Twin Telemetry</span>
            <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-800 px-2.5 py-1 rounded-lg font-mono">
              OPEN-METEO API CONNECTED
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Streams real-time precipitation rates, wind vector velocity, barometric pressure, and humidity from satellite Doppler telemetry to automatically recalculate flood inundation risks in the Digital Twin environment.
          </p>
        </div>

        {/* Sync Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setAutoSync(!autoSync)}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center space-x-2 border cursor-pointer transition ${
              autoSync
                ? 'bg-emerald-950 text-emerald-300 border-emerald-700 shadow-lg'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            <Radio className={`w-3.5 h-3.5 ${autoSync ? 'animate-pulse text-emerald-400' : ''}`} />
            <span>AUTO-SYNC DIGITAL TWIN: {autoSync ? 'ON (20s)' : 'OFF'}</span>
          </button>

          <button
            onClick={handleManualSync}
            disabled={!telemetry || isLoading}
            className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-950 font-black text-xs px-4 py-2 rounded-xl shadow-lg flex items-center space-x-2 cursor-pointer transition"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Sync Environment Now</span>
          </button>

          <button
            onClick={() => {
              const lat = isCustomMode ? parseFloat(customLat) : selectedLocation.lat;
              const lng = isCustomMode ? parseFloat(customLng) : selectedLocation.lng;
              const name = isCustomMode ? 'Custom' : selectedLocation.name;
              loadWeather(lat, lng, name);
            }}
            disabled={isLoading}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl transition cursor-pointer"
            title="Refresh Weather Telemetry"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4 Core Sub-Features Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs font-mono">
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">1. Rainfall Intensity Map</span>
          <span className="text-white font-extrabold text-xs block">Live Radar Tile Overlay</span>
          <span className="text-[10px] text-slate-400">Satellite precipitation Doppler stream</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">2. River Level Gauge Strip</span>
          <span className="text-emerald-400 font-extrabold text-xs block">Horizontal Live River Gauges</span>
          <span className="text-[10px] text-slate-400">Per-river hydrograph sensors & flow meters</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">3. 72hr Forecast Card</span>
          <span className="text-purple-300 font-extrabold text-xs block">1 Compact Sparkline Trend Line</span>
          <span className="text-[10px] text-slate-400">Streamlined 3-day monsoonal trend forecast</span>
        </div>
        <div className="bg-slate-900 p-3.5 rounded-xl border border-slate-800 space-y-1">
          <span className="text-cyan-400 font-bold block text-[10px] uppercase">4. Threshold Breach Alerts</span>
          <span className="text-red-400 font-extrabold text-xs block">Auto Push Danger Banner</span>
          <span className="text-[10px] text-slate-400">Triggers when river stage crosses 2.5m</span>
        </div>
      </div>

      {/* Sync Notice Alert */}
      {syncNotice && (
        <div className="bg-emerald-950/80 border border-emerald-600/80 text-emerald-200 text-xs px-4 py-3 rounded-xl flex items-center space-x-2 shadow-lg animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span className="font-bold">{syncNotice}</span>
          <span className="text-[10px] text-emerald-400 font-mono ml-auto">Last Synced: {lastSyncedTime}</span>
        </div>
      )}

      {/* Simulated Real-time IoT Sensor Telemetry Stream Component */}
      <IoTSensorTelemetryFeed
        digitalTwinState={digitalTwinState}
        onDigitalTwinStateChange={onDigitalTwinStateChange}
      />

      {/* Location Selector Toolbar */}
      <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl shadow-xl space-y-3">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400 font-bold flex items-center space-x-1.5">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>SELECT MONITORING HAZARD SECTOR FOR LIVE TELEMETRY:</span>
          </span>
          <span className="text-cyan-400 text-[11px]">
            API Source: {telemetry?.apiSource || 'Open-Meteo Satellite Feed'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {PRESET_WEATHER_LOCATIONS.map((loc, idx) => {
            const isSelected = !isCustomMode && selectedLocation.name === loc.name;
            return (
              <button
                key={idx}
                onClick={() => handleLocationSelect(loc)}
                className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950 border-cyan-500 text-white shadow-md'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                }`}
              >
                <div className="text-[11px] font-bold truncate">{loc.name.split(' (')[0]}</div>
                <div className="text-[9px] font-mono text-slate-400 mt-0.5">
                  {loc.lat.toFixed(2)}°, {loc.lng.toFixed(2)}°
                </div>
              </button>
            );
          })}
        </div>

        {/* Custom Lat/Lng Form */}
        <form onSubmit={handleCustomSubmit} className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-2">
          <span className="text-xs font-mono text-slate-400 font-bold">Custom GPS Coordinates:</span>
          <input
            type="text"
            value={customLat}
            onChange={(e) => setCustomLat(e.target.value)}
            placeholder="Latitude (e.g. 11.5284)"
            className="bg-slate-950 border border-slate-800 text-white font-mono text-xs px-3 py-1.5 rounded-lg w-32 focus:outline-none focus:border-cyan-500"
          />
          <input
            type="text"
            value={customLng}
            onChange={(e) => setCustomLng(e.target.value)}
            placeholder="Longitude (e.g. 76.1437)"
            className="bg-slate-950 border border-slate-800 text-white font-mono text-xs px-3 py-1.5 rounded-lg w-32 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            className="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg cursor-pointer transition"
          >
            Fetch Live GPS Telemetry
          </button>
        </form>
      </div>

      {/* Main Meteorological Cards Grid */}
      {telemetry ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. Precipitation Rate Card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 uppercase font-bold flex items-center space-x-1.5">
                <CloudRain className="w-4 h-4 text-cyan-400" />
                <span>PRECIPITATION RATE</span>
              </span>
              <span className={`text-[10px] font-mono font-black px-2 py-0.5 rounded border ${
                telemetry.currentTelemetry.precipitationMmHr > 30
                  ? 'bg-red-950 text-red-400 border-red-800'
                  : telemetry.currentTelemetry.precipitationMmHr > 10
                  ? 'bg-amber-950 text-amber-400 border-amber-800'
                  : 'bg-emerald-950 text-emerald-400 border-emerald-800'
              }`}>
                {telemetry.currentTelemetry.precipitationMmHr > 30 ? 'CRITICAL DOWNPOUR' : 'ACTIVE RAIN'}
              </span>
            </div>

            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-black text-white font-mono">
                {telemetry.currentTelemetry.precipitationMmHr.toFixed(1)}
              </span>
              <span className="text-xs text-cyan-400 font-mono font-bold">mm/h</span>
            </div>

            {/* Precipitation Gauge Bar */}
            <div className="space-y-1">
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-blue-500 via-cyan-400 to-red-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (telemetry.currentTelemetry.precipitationMmHr / 50.0) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-500">
                <span>0 mm/h</span>
                <span>25 mm/h</span>
                <span>50+ mm/h</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-300 border-t border-slate-800/80 pt-2 font-medium">
              WMO Weather Code: <strong className="text-cyan-300">{telemetry.currentTelemetry.weatherDescription}</strong>
            </p>
          </div>

          {/* 2. Wind Velocity & Direction Card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 uppercase font-bold flex items-center space-x-1.5">
                <Wind className="w-4 h-4 text-emerald-400" />
                <span>WIND SPEED & VECTOR</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded">
                GUSTS: {telemetry.currentTelemetry.windGustsKmh.toFixed(1)} km/h
              </span>
            </div>

            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-black text-white font-mono">
                {telemetry.currentTelemetry.windSpeedKmh.toFixed(1)}
              </span>
              <span className="text-xs text-emerald-400 font-mono font-bold">km/h</span>
            </div>

            <div className="flex items-center justify-between text-xs bg-slate-950 p-2 rounded-xl border border-slate-800 font-mono">
              <div className="flex items-center space-x-2">
                <Compass className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '8s' }} />
                <span className="text-slate-300">Bearing: {telemetry.currentTelemetry.windDirectionDeg}°</span>
              </div>
              <span className="text-amber-400 font-bold">{telemetry.currentTelemetry.windCompass} VECTOR</span>
            </div>

            <p className="text-[11px] text-slate-300 border-t border-slate-800/80 pt-2 font-medium">
              Digital Twin Wind Shear Index: <strong className="text-emerald-300">High Coastal Shear</strong>
            </p>
          </div>

          {/* 3. Barometric Pressure Card */}
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl space-y-3 relative overflow-hidden">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-slate-400 uppercase font-bold flex items-center space-x-1.5">
                <Gauge className="w-4 h-4 text-amber-400" />
                <span>BAROMETRIC PRESSURE</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-950 border border-amber-800 px-2 py-0.5 rounded">
                SURFACE
              </span>
            </div>

            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-black text-white font-mono">
                {telemetry.currentTelemetry.surfacePressureHpa.toFixed(1)}
              </span>
              <span className="text-xs text-amber-400 font-mono font-bold">hPa</span>
            </div>

            <div className="flex items-center space-x-2 text-xs text-slate-400 font-mono">
              <Droplets className="w-3.5 h-3.5 text-blue-400" />
              <span>Relative Humidity: <strong className="text-white">{telemetry.currentTelemetry.humidityPercent}%</strong></span>
            </div>

            <p className="text-[11px] text-slate-300 border-t border-slate-800/80 pt-2 font-medium">
              Pressure Anomaly: <strong className="text-amber-300">Monsoon Low Pressure Cell</strong>
            </p>
          </div>

          {/* 4. Digital Twin Impact Summary Card */}
          <div className="bg-slate-900 border border-cyan-800 p-5 rounded-2xl shadow-xl space-y-3 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950">
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono text-cyan-400 uppercase font-bold flex items-center space-x-1.5">
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>DIGITAL TWIN IMPACT</span>
              </span>
              <span className="text-[10px] font-mono font-bold text-cyan-300 bg-cyan-950 border border-cyan-800 px-2 py-0.5 rounded">
                AUTO CALCULATED
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Rain Intensity Factor:</span>
                <span className="text-cyan-300 font-bold">{telemetry.digitalTwinImpact.rainIntensityFactor}x</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Flood Impact Multiplier:</span>
                <span className="text-amber-400 font-bold">{telemetry.digitalTwinImpact.floodImpactMultiplier}x</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Calculated River Gauge:</span>
                <span className="text-red-400 font-bold">{telemetry.digitalTwinImpact.calculatedRiverGaugeMeters} m</span>
              </div>
            </div>

            <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[10px] font-mono text-cyan-200 font-bold flex items-center space-x-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
              <span>{telemetry.digitalTwinImpact.recommendedAction}</span>
            </div>
          </div>

        </div>
      ) : (
        <div className="p-8 bg-slate-900 border border-slate-800 rounded-2xl text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-mono">Connecting to Open-Meteo Satellite & Meteorological API...</p>
        </div>
      )}

      {/* 48-Hour Historical Precipitation Mini-Trend Chart Component */}
      {telemetry && (
        <PrecipitationMiniTrendChart
          currentPrecipitationMmHr={telemetry.currentTelemetry.precipitationMmHr}
          locationName={telemetry.locationName}
        />
      )}

      {/* 12-Hour Hourly Forecast Chart */}
      {telemetry && telemetry.hourlyForecast && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center space-x-2">
              <CloudRain className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-extrabold text-white">12-Hour Real-World Meteorological Precipitation Forecast</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">Hourly Telemetry Feed</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-2">
            {telemetry.hourlyForecast.map((fc, idx) => (
              <div key={idx} className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center space-y-2">
                <span className="text-[10px] font-mono text-slate-400 font-bold block">{fc.time}</span>
                <div className="text-base font-extrabold text-cyan-400 font-mono">
                  {fc.precipitationMm.toFixed(1)}
                  <span className="text-[9px] text-slate-500 block font-normal">mm</span>
                </div>
                <div className="text-[10px] font-mono text-slate-400 border-t border-slate-800/80 pt-1">
                  💨 {fc.windSpeedKmh.toFixed(0)} <span className="text-[8px]">km/h</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weather Alert Log Component */}
      <WeatherAlertLog />
    </div>
  );
};
