// Utility for Default Disaster SMS Generation, Persistence, and 1-Click Dispatch
import { DigitalTwinState, CityZone } from '../types';

export const DEFAULT_DISASTER_PHONE_STORAGE_KEY = 'cfdt_default_disaster_phone';
export const DEFAULT_DISASTER_NAME_STORAGE_KEY = 'cfdt_default_disaster_contact_name';
export const DEFAULT_AUTO_DISASTER_ALERT_STORAGE_KEY = 'cfdt_auto_disaster_alert_enabled';

export const INITIAL_DEFAULT_PHONE = '7092882250';
export const INITIAL_DEFAULT_NAME = 'Primary Emergency Contact';

export function getDefaultDisasterPhone(): string {
  try {
    return localStorage.getItem(DEFAULT_DISASTER_PHONE_STORAGE_KEY) || INITIAL_DEFAULT_PHONE;
  } catch {
    return INITIAL_DEFAULT_PHONE;
  }
}

export function setDefaultDisasterPhone(phone: string): void {
  try {
    const clean = phone.trim();
    if (clean) {
      localStorage.setItem(DEFAULT_DISASTER_PHONE_STORAGE_KEY, clean);
    }
  } catch (err) {
    console.warn('Failed to save default disaster phone:', err);
  }
}

export function getDefaultDisasterContactName(): string {
  try {
    return localStorage.getItem(DEFAULT_DISASTER_NAME_STORAGE_KEY) || INITIAL_DEFAULT_NAME;
  } catch {
    return INITIAL_DEFAULT_NAME;
  }
}

export function setDefaultDisasterContactName(name: string): void {
  try {
    const clean = name.trim();
    if (clean) {
      localStorage.setItem(DEFAULT_DISASTER_NAME_STORAGE_KEY, clean);
    }
  } catch (err) {
    console.warn('Failed to save default disaster contact name:', err);
  }
}

export function formatInternationalPhone(rawPhone: string): string {
  const cleanPhone = (rawPhone || INITIAL_DEFAULT_PHONE).replace(/[^0-9+]/g, '');
  if (cleanPhone.startsWith('+')) return cleanPhone;
  if (cleanPhone.length === 10) return `+91${cleanPhone}`;
  if (cleanPhone.length > 0) return `+${cleanPhone}`;
  return `+91${INITIAL_DEFAULT_PHONE}`;
}

export interface StructuredDisasterMessageOptions {
  zoneId?: string;
  stage?: string;
  predictedDepthM?: number;
  trend?: string;
  rainfall24hMm?: number;
  floodRiskPct?: number;
  nearestShelter?: string;
  format?: 'structured' | 'compact';
  digitalTwinState?: DigitalTwinState;
}

export function generatePrebuiltDisasterSMS(options: StructuredDisasterMessageOptions = {}): string {
  const {
    zoneId = 'meppadi_wayanad',
    stage = 'High Risk',
    predictedDepthM = 1.81,
    trend = 'rising',
    rainfall24hMm = 184.2,
    floodRiskPct = 88,
    nearestShelter = 'Govt High School, 2.3km (SH-59 North)',
    format = 'structured'
  } = options;

  const isRecovery = stage.toLowerCase() === 'recovery';
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  if (format === 'compact') {
    if (isRecovery) {
      return `ALL-CLEAR [Recovery]: Flood levels receded in ${zoneId}. Safe to return. Helpline: 112 / 1077. Issued: ${currentTime}`;
    }
    return `🚨 [${stage.toUpperCase()} ALERT] ${zoneId}: Flood depth ${predictedDepthM}m (${trend}). Evacuate now to ${nearestShelter}. Helpline: 112.`;
  }

  if (isRecovery) {
    return [
      `═══════════════════════════════`,
      `🟢 DISASTER ALL-CLEAR [RECOVERY]`,
      `═══════════════════════════════`,
      `📍 SECTOR: ${zoneId.replace(/_/g, ' ').toUpperCase()}`,
      `🌊 CURRENT WATER LEVEL: ${predictedDepthM}m (Receded / Safe)`,
      `📉 TELEMETRY TREND: ${trend.toUpperCase()} - Threat Normalized`,
      `🌧️ 24HR RAINFALL: ${rainfall24hMm} mm (Stabilized)`,
      `🛡️ STATUS: CWC/SDMA Inundation Warning Withdrawn`,
      `🏠 RE-ENTRY DIRECTIVE: Safe to return under ward authority`,
      `📞 DISTRICT HELPLINE: 112 / 1077`,
      `🕒 TIMESTAMP: ${currentDate} ${currentTime} IST`,
      `═══════════════════════════════`
    ].join('\n');
  }

  return [
    `═══════════════════════════════`,
    `🚨 DISASTRA-X DISASTER ALERT`,
    `═══════════════════════════════`,
    `⚠️ STAGE: ${stage.toUpperCase()} (IMMEDIATE ACTION REQUIRED)`,
    `📍 ZONE: ${zoneId.replace(/_/g, ' ').toUpperCase()}`,
    `🌊 INUNDATION DEPTH: ${predictedDepthM} Meters`,
    `📈 HYDRO TREND: ${trend.toUpperCase()} (Surge active)`,
    `🌧️ 24HR TELEMETRY RAINFALL: ${rainfall24hMm} mm`,
    `⚡ FLOOD PROBABILITY: ${floodRiskPct}% Critical Threshold`,
    `🏃 EMERGENCY DIRECTIVE: EVACUATE LOW-LYING SECTORS NOW`,
    `🏫 DESIGNATED SAFE SHELTER: ${nearestShelter}`,
    `🚑 MEDICAL RELIEF: Meppadi Community Health Centre & NDRF`,
    `📞 24x7 DISASTER HELPLINE: 112 / 1077 (District Control)`,
    `🕒 ISSUED AT: ${currentDate} ${currentTime} IST (CWC Twin)`,
    `═══════════════════════════════`
  ].join('\n');
}

export function buildNativeSmsUrl(phone: string, message: string): string {
  const formattedPhone = formatInternationalPhone(phone);
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  return isIOS
    ? `sms:${formattedPhone}&body=${encodeURIComponent(message)}`
    : `sms:${formattedPhone}?body=${encodeURIComponent(message)}`;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const formattedPhone = formatInternationalPhone(phone);
  const rawDigits = formattedPhone.replace('+', '');
  return `https://api.whatsapp.com/send?phone=${rawDigits}&text=${encodeURIComponent(message)}`;
}

/**
 * 1-Click Dispatch Default Disaster SMS
 * 1. Generates the prebuilt structured message format.
 * 2. Launches the native device SMS application with the given phone number pre-filled.
 * 3. Logs the dispatch to the server audit history.
 */
export async function triggerDefaultDisasterSms(
  targetPhone?: string,
  options: StructuredDisasterMessageOptions = {}
): Promise<{
  success: boolean;
  phone: string;
  formattedPhone: string;
  message: string;
  smsUrl: string;
  whatsAppUrl: string;
  timestamp: string;
}> {
  const phone = (targetPhone || getDefaultDisasterPhone()).trim();
  const formattedPhone = formatInternationalPhone(phone);
  const message = generatePrebuiltDisasterSMS(options);
  const smsUrl = buildNativeSmsUrl(phone, message);
  const whatsAppUrl = buildWhatsAppUrl(phone, message);
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // 1. Launch native SMS app on device
  if (typeof window !== 'undefined') {
    try {
      window.location.href = smsUrl;
    } catch (err) {
      console.warn('Could not launch window.location.href for SMS:', err);
    }
  }

  // 2. Asynchronously notify backend API to record audit and trigger gateways
  try {
    fetch('/api/send-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: formattedPhone,
        message
      })
    }).catch((err) => console.warn('Background SMS audit log failed:', err));
  } catch (_) {}

  return {
    success: true,
    phone,
    formattedPhone,
    message,
    smsUrl,
    whatsAppUrl,
    timestamp
  };
}
