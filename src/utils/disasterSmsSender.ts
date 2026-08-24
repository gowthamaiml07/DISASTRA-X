// Utility for Indian Mobile Parsing, Telecom Circle Heuristics, Priority Dispatch Algorithm (PMUD), Google Messages Application Integration, and Gmail Emergency Dispatch
import { DigitalTwinState, CityZone } from '../types';

export const DEFAULT_DISASTER_PHONE_STORAGE_KEY = 'cfdt_default_disaster_phone';
export const DEFAULT_DISASTER_NAME_STORAGE_KEY = 'cfdt_default_disaster_contact_name';
export const DEFAULT_AUTO_DISASTER_ALERT_STORAGE_KEY = 'cfdt_auto_disaster_alert_enabled';
export const INDIAN_CONTACTS_STORAGE_KEY = 'cfdt_indian_contacts_db_v2';
export const USER_GMAIL_ID = 'gowtham.aiml07@gmail.com';

export const INITIAL_DEFAULT_PHONE = '6374904048';
export const INITIAL_DEFAULT_NAME = 'Primary Emergency Contact (+91 6374904048)';

export interface IndianContact {
  id: string;
  phone_number: string;
  name: string;
  zone_id: string;
  role: 'resident' | 'vulnerable_elderly' | 'first_responder' | 'warden' | 'hospital_staff' | 'family_head';
  language: 'en' | 'ml' | 'ta' | 'hi';
  email?: string;
  operator?: string;
  circle?: string;
  selected?: boolean;
  notes?: string;
  priorityScore?: number;
}

export const OFFICIAL_INDIAN_HOTLINES: Omit<IndianContact, 'id'>[] = [
  {
    phone_number: '6374904048',
    name: 'Gowtham (Incident Commander / Lead Contact)',
    email: 'gowtham.aiml07@gmail.com',
    zone_id: 'meppadi_wayanad',
    role: 'resident',
    language: 'en',
    operator: 'Reliance Jio / Airtel',
    circle: 'Tamil Nadu & Kerala Circle',
    notes: 'Verified Direct Emergency Point of Contact'
  },
  {
    phone_number: '7092882250',
    name: 'Secondary Emergency Dispatch Node',
    email: 'dispatch.wayanad@resq-ai.org',
    zone_id: 'meppadi_wayanad',
    role: 'family_head',
    language: 'en',
    operator: 'Reliance Jio',
    circle: 'Tamil Nadu / Kerala',
    notes: 'Field Node'
  },
  {
    phone_number: '112',
    name: 'National Emergency Response Helpline (ERSS 112)',
    email: 'erss.kerala@gov.in',
    zone_id: 'all_sectors',
    role: 'first_responder',
    language: 'en',
    operator: 'National Emergency Service',
    circle: 'Pan-India',
    notes: '24x7 Unified Police, Fire, and Disaster Dispatch'
  },
  {
    phone_number: '1077',
    name: 'District Disaster Management Authority (DDMA)',
    email: 'ddma.wayanad@kerala.gov.in',
    zone_id: 'meppadi_wayanad',
    role: 'warden',
    language: 'ml',
    operator: 'Govt Telecom',
    circle: 'Kerala / District Control',
    notes: 'District Collectorate Emergency Control Room'
  },
  {
    phone_number: '108',
    name: 'National Ambulance & Medical Relief Service',
    email: 'chc.meppadi.emergency@keralahealth.gov.in',
    zone_id: 'all_sectors',
    role: 'hospital_staff',
    language: 'en',
    operator: 'Emergency EMS',
    circle: 'Pan-India',
    notes: 'Critical Medical & Triage Transport'
  },
  {
    phone_number: '9446012345',
    name: 'Wayanad Disaster Response Force (SDRF / NDRF)',
    email: 'ndrf.battalion4@gov.in',
    zone_id: 'chooralmala_wayanad',
    role: 'first_responder',
    language: 'ml',
    operator: 'BSNL',
    circle: 'Kerala',
    notes: 'Field Search & Rescue Inundation Unit'
  }
];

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

/**
 * Intelligent Indian Mobile Number Validator & Telecom Heuristics
 * Validates 10-digit Indian numbers starting with 6, 7, 8, 9 or 3-4 digit official short codes.
 */
export function validateIndianMobile(raw: string): {
  isValid: boolean;
  clean10: string;
  formattedInternational: string;
  operator: string;
  circle: string;
  errorMessage?: string;
} {
  const digitsOnly = (raw || '').replace(/[^0-9]/g, '');

  // Check for official 3-4 digit emergency helplines (112, 108, 1070, 1077)
  if (['112', '108', '100', '101', '1070', '1077'].includes(digitsOnly)) {
    return {
      isValid: true,
      clean10: digitsOnly,
      formattedInternational: digitsOnly,
      operator: 'National Emergency Toll-Free',
      circle: 'India National'
    };
  }

  let clean10 = digitsOnly;
  if (clean10.startsWith('91') && clean10.length === 12) {
    clean10 = clean10.slice(2);
  } else if (clean10.startsWith('0') && clean10.length === 11) {
    clean10 = clean10.slice(1);
  } else if (clean10.length > 10) {
    clean10 = clean10.slice(-10);
  }

  if (clean10.length !== 10) {
    return {
      isValid: false,
      clean10,
      formattedInternational: `+91${clean10}`,
      operator: 'Unknown',
      circle: 'Unknown',
      errorMessage: `Indian mobile numbers must be 10 digits (currently ${clean10.length} digits)`
    };
  }

  const firstDigit = clean10[0];
  if (!['6', '7', '8', '9'].includes(firstDigit)) {
    return {
      isValid: false,
      clean10,
      formattedInternational: `+91${clean10}`,
      operator: 'Unknown',
      circle: 'Unknown',
      errorMessage: 'Indian mobile numbers must start with 6, 7, 8, or 9'
    };
  }

  // Heuristic Telecom Operator & Circle identification
  const prefix2 = clean10.slice(0, 2);
  const prefix3 = clean10.slice(0, 3);
  let operator = 'Reliance Jio / Airtel';
  let circle = 'India Circle';

  if (['94', '95', '70', '73', '75'].includes(prefix2)) {
    operator = 'Reliance Jio / BSNL';
  } else if (['98', '99', '97', '80', '81', '63'].includes(prefix2)) {
    operator = 'Bharti Airtel / Jio';
  } else if (['96', '93', '88', '89', '77'].includes(prefix2)) {
    operator = 'Vodafone Idea (Vi)';
  } else if (['62', '79'].includes(prefix2)) {
    operator = 'Reliance Jio 5G';
  }

  if (['984', '944', '974', '854', '703', '759'].includes(prefix3)) {
    circle = 'Kerala & Lakshadweep';
  } else if (['988', '948', '978', '814', '709', '737', '637'].includes(prefix3)) {
    circle = 'Tamil Nadu & Chennai';
  } else if (['984', '944', '990', '819', '702'].includes(prefix3)) {
    circle = 'Karnataka & Bengaluru';
  } else if (['982', '989', '976', '888', '773'].includes(prefix3)) {
    circle = 'Maharashtra & Goa';
  } else if (['981', '991', '987', '880', '704'].includes(prefix3)) {
    circle = 'Delhi NCR';
  }

  return {
    isValid: true,
    clean10,
    formattedInternational: `+91${clean10}`,
    operator,
    circle
  };
}

export function formatInternationalPhone(rawPhone: string): string {
  const info = validateIndianMobile(rawPhone);
  return info.formattedInternational;
}

/**
 * Intelligent Bulk Ingestion Parser
 * Accepts comma/newline/space separated text, phone lists, or contact notes
 */
export function parseBulkIndianNumbers(rawInput: string, defaultZone: string = 'meppadi_wayanad'): IndianContact[] {
  if (!rawInput || !rawInput.trim()) return [];

  const results: IndianContact[] = [];
  const seenNumbers = new Set<string>();

  const lines = rawInput.split(/[\n;\r]+/);

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let extractedName = '';
    let extractedEmail = '';
    let numberPart = trimmed;

    // Check for email in line
    const emailMatch = trimmed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailMatch) {
      extractedEmail = emailMatch[0].toLowerCase();
    }

    if (trimmed.includes(':')) {
      const parts = trimmed.split(':');
      extractedName = parts[0].trim();
      numberPart = parts.slice(1).join(':').trim();
    } else if (trimmed.includes('-') && !trimmed.match(/^\+?[0-9\s-]+$/)) {
      const parts = trimmed.split('-');
      extractedName = parts[0].trim();
      numberPart = parts.slice(1).join('-').trim();
    }

    const matches = numberPart.match(/(?:\+?91[\s-]?)?[6-9]\d{9}|112|108|1077|1070/g);

    if (matches && matches.length > 0) {
      for (const m of matches) {
        const val = validateIndianMobile(m);
        if (val.isValid && !seenNumbers.has(val.clean10)) {
          seenNumbers.add(val.clean10);
          results.push({
            id: `CNT-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`,
            phone_number: val.clean10,
            name: extractedName || `Resident (${val.clean10.slice(-4)})`,
            email: extractedEmail || undefined,
            zone_id: defaultZone,
            role: 'resident',
            language: 'en',
            operator: val.operator,
            circle: val.circle,
            selected: true,
            notes: extractedEmail ? `Email: ${extractedEmail}` : 'Imported via Bulk Indian Feed'
          });
        }
      }
    }
  }

  return results;
}

export function loadSavedIndianContacts(): IndianContact[] {
  try {
    const cached = localStorage.getItem(INDIAN_CONTACTS_STORAGE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Failed to load saved contacts from localStorage:', err);
  }

  // Return initial seed contacts
  return OFFICIAL_INDIAN_HOTLINES.map((c, idx) => ({
    ...c,
    id: `INIT-CNT-${idx + 1}`,
    selected: true
  }));
}

export function saveIndianContacts(contacts: IndianContact[]): void {
  try {
    localStorage.setItem(INDIAN_CONTACTS_STORAGE_KEY, JSON.stringify(contacts));
  } catch (err) {
    console.warn('Failed to persist contacts to localStorage:', err);
  }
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
  recipientName?: string;
  recipientRole?: string;
  customDirective?: string;
  digitalTwinState?: DigitalTwinState;
  senderEmail?: string;
  liveDashboardUrl?: string;
  liveMapsUrl?: string;
}

export function generatePrebuiltDisasterSMS(options: StructuredDisasterMessageOptions = {}): string {
  const {
    zoneId = 'meppadi_wayanad',
    stage = 'Active',
    predictedDepthM = 1.81,
    trend = 'rising',
    rainfall24hMm = 184.2,
    floodRiskPct = 88,
    nearestShelter = 'Govt High School High Ground Shelter (2.3km North)',
    format = 'structured',
    recipientName,
    customDirective,
    senderEmail = USER_GMAIL_ID,
    liveDashboardUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-gmekxgc3bh7dyrbpqsnsen-6874042779.asia-east1.run.app',
    liveMapsUrl = 'https://www.google.com/maps/search/?api=1&query=Govt+High+School+Meppadi+Wayanad'
  } = options;

  const isRecovery = stage.toLowerCase() === 'recovery';
  const cleanZone = zoneId.replace(/_/g, ' ').toUpperCase();
  const cleanStage = stage.toUpperCase();
  const currentTime = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  const currentDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  // Trend indicator
  const trendArrow = trend.toLowerCase() === 'rising' ? 'RISING (Surge Detected)' : (trend.toLowerCase() === 'falling' ? 'FALLING (Receding)' : 'STEADY (Holding)');

  if (format === 'compact') {
    if (isRecovery) {
      return `ALL-CLEAR [Recovery]: Flood levels receded in ${cleanZone}. Safe to return. Live Tracker: ${liveDashboardUrl} | Helpline: 112 / 1077. [Sender: ${senderEmail}]`;
    }
    return `[${cleanStage} ALERT] ${cleanZone}: Flood depth ${predictedDepthM}m (${trendArrow}). Evacuate now to ${nearestShelter}. Live Map: ${liveDashboardUrl} | Route: ${liveMapsUrl} | Helpline: 112. [Sender: ${senderEmail}]`;
  }

  if (isRecovery) {
    return [
      `==================================================`,
      `DISASTRA-X ALL-CLEAR & RECOVERY NOTICE [${cleanStage}]`,
      `==================================================`,
      `Sector/Location   : ${cleanZone}`,
      `Dispatch Timestamp: ${currentDate} ${currentTime} IST`,
      `Commander / Sender: ${senderEmail}`,
      recipientName ? `Attn Recipient    : ${recipientName}` : '',
      `Status            : Threat Normalized / Recovery`,
      ``,
      `--- REAL-TIME SENSOR TELEMETRY ---`,
      `* Inundation Depth : ${predictedDepthM}m (Receded Below Danger Line)`,
      `* Hydrodynamic Trend: ${trendArrow}`,
      `* 24h Rainfall Total: ${rainfall24hMm} mm (Precipitation Stabilized)`,
      `* Inundation Risk   : ${floodRiskPct}% (Threat Minimal)`,
      ``,
      `--- RE-ENTRY SAFETY DIRECTIVES ---`,
      `* SAFE TO RETURN under local ward supervision.`,
      `* Check structural integrity before entering buildings.`,
      `* Boil drinking water for at least 5 minutes.`,
      `* Report damaged power lines or gas odors to 112.`,
      ``,
      `--- HELPLINES & DASHBOARD ---`,
      `* Live DISASTER-X Monitor: ${liveDashboardUrl}`,
      `* Emergency Control: 112 / 1077`,
      `==================================================`,
      `DISASTRA-X AI DISASTER INTELLIGENCE PLATFORM`
    ].filter(Boolean).join('\n');
  }

  return [
    `==================================================`,
    `CRITICAL DISASTER ALERT | THREAT LEVEL: [${cleanStage}]`,
    `==================================================`,
    `Impact Sector     : ${cleanZone}`,
    `Dispatch Timestamp: ${currentDate} ${currentTime} IST`,
    `Commander / Sender: ${senderEmail}`,
    recipientName ? `Attn Recipient    : ${recipientName}` : '',
    `Urgency Level     : IMMEDIATE LIFE-SAFETY ACTION`,
    ``,
    `--- REAL-TIME SENSOR TELEMETRY ---`,
    `* Inundation Depth : ${predictedDepthM}m (DANGER THRESHOLD EXCEEDED)`,
    `* Hydrodynamic Trend: ${trendArrow}`,
    `* 24h Rainfall Total: ${rainfall24hMm} mm (Severe Downpour)`,
    `* Flood Probability : ${floodRiskPct}% Critical Threshold`,
    ``,
    `--- LIFE-SAFETY DIRECTIVES & EVACUATION ORDER ---`,
    `* DIRECTIVE: ${customDirective || 'EVACUATE LOW-LYING SECTORS IMMEDIATELY'}`,
    `* Move immediately to higher elevation & safe shelters.`,
    `* DO NOT walk, swim, or drive through floodwaters.`,
    `* Turn off power main switches and secure essentials.`,
    ``,
    `--- DESIGNATED SAFE SHELTER & ROUTE ---`,
    `* Facility: ${nearestShelter}`,
    `* Route   : ${liveMapsUrl}`,
    ``,
    `--- EMERGENCY HELPLINES & DISASTER-X ---`,
    `* National Emergency (ERSS): 112`,
    `* District Control (DDMA)  : 1077`,
    `* Medical EMS Ambulance    : 108`,
    `* Live DISASTER-X Monitor: ${liveDashboardUrl}`,
    `==================================================`,
    `DISASTRA-X AI DISASTER INTELLIGENCE PLATFORM`
  ].filter(Boolean).join('\n');
}

/**
 * Google Messages Application Web Direct Launcher
 * Connects directly to Google Messages with Google Account / Gmail integration.
 * Passes phone, to, text, and body query parameters to ensure maximum compatibility with Google Messages Web versions.
 * Supports single phone number or array of multiple phone numbers.
 */
export function buildGoogleMessagesAppUrl(phones: string | string[], message: string): string {
  const phoneList = Array.isArray(phones) ? phones : [phones];
  // Format each phone as clean standard international number
  const formattedList = phoneList.map(p => formatInternationalPhone(p));
  const primaryPhone = formattedList[0] || '+916374904048';
  const joinedPhones = formattedList.join(',');
  const encodedPhones = encodeURIComponent(joinedPhones);
  const encodedPrimary = encodeURIComponent(primaryPhone);
  const encodedText = encodeURIComponent(message);
  
  // Google Messages Web supports ?phone=, ?to=, and ?text=/&body=
  // If single phone, use direct phone & text; if multi, provide both joined and primary params
  if (formattedList.length === 1) {
    return `https://messages.google.com/web/conversations/new?phone=${encodedPrimary}&to=${encodedPrimary}&text=${encodedText}&body=${encodedText}`;
  }
  return `https://messages.google.com/web/conversations/new?phone=${encodedPhones}&to=${encodedPhones}&text=${encodedText}&body=${encodedText}`;
}

/**
 * Format an array of phone numbers for clipboard pasting directly into the Google Messages "To:" input
 */
export function formatPhonesForGoogleMessagesInput(phones: string | string[]): string {
  const phoneList = Array.isArray(phones) ? phones : [phones];
  return phoneList.map(p => formatInternationalPhone(p)).join(', ');
}

/**
 * Native Google Messages / SMS Mobile Deep Link
 * Opens the Google Messages application natively on mobile / Android devices with all recipients and pre-filled text.
 */
export function buildGoogleMessagesMobileUrl(phones: string | string[], message: string): string {
  const phoneList = Array.isArray(phones) ? phones : [phones];
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const separator = isIOS ? ';' : ',';
  const cleanList = phoneList.map(p => formatInternationalPhone(p)).join(separator);
  return isIOS
    ? `sms:${cleanList}&body=${encodeURIComponent(message)}`
    : `sms:${cleanList}?body=${encodeURIComponent(message)}`;
}

export const EMERGENCY_EMAIL_GROUPS = [
  {
    id: 'grp-rescue',
    name: 'NDRF & SDRF Rescue Task Force',
    description: 'First responder battalions, boat rescue units & flood relief teams',
    emails: [
      'ndrf.battalion4@gov.in',
      'sdrf.kerala.dispatch@gov.in',
      'erss.kerala@gov.in',
      'dispatch.wayanad@resq-ai.org'
    ]
  },
  {
    id: 'grp-health',
    name: 'District Health & Hospital Triage',
    description: 'Medical officers, casualty wards, ambulance control & DMO',
    emails: [
      'chc.meppadi.emergency@keralahealth.gov.in',
      'dmo.wayanad@kerala.gov.in',
      'ambulance.control@keralahealth.gov.in'
    ]
  },
  {
    id: 'grp-collectorate',
    name: 'DDMA District Emergency Control Room',
    description: 'District Collectorate, Taluk Magistrate & Police Control',
    emails: [
      'ddma.wayanad@kerala.gov.in',
      'collector.wayanad@kerala.gov.in',
      'sho.meppadi.pol@kerala.gov.in',
      'fire.kalpetta@keralafire.gov.in'
    ]
  },
  {
    id: 'grp-volunteers',
    name: 'Aapda Mitra & Ward Level Volunteers',
    description: 'Community emergency response teams and relief shelter heads',
    emails: [
      'aapdamitra.wayanad@kerala.gov.in',
      'ward8.vellarmala@panchayat.in',
      'gowtham.aiml07@gmail.com'
    ]
  }
];

export function validateEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  const clean = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean);
}

export function parseBulkEmails(rawInput: string): string[] {
  if (!rawInput || typeof rawInput !== 'string') return [];
  const matches = rawInput.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g);
  if (!matches) return [];
  const unique = Array.from(new Set(matches.map(e => e.trim().toLowerCase())));
  return unique.filter(e => validateEmail(e));
}

/**
 * Direct Gmail Disaster Broadcast URL with Multiple Email Recipients
 * Supports multiple To, CC, and BCC emails with structured live disaster payload & topic.
 * Implements URL length budget protection to prevent Google HTTP 400 Bad Request.
 */
export function buildGmailDisasterAlertUrl(options: {
  recipients?: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  zoneId?: string;
  stage?: string;
  subject?: string;
  message?: string;
  senderEmail?: string;
}): string {
  const {
    recipients = [],
    cc = [],
    bcc = [],
    zoneId = 'meppadi_wayanad',
    stage = 'High Risk',
    subject: customSubject,
    message = '',
    senderEmail = USER_GMAIL_ID
  } = options;

  const rawRecipientsList = Array.isArray(recipients) ? recipients : (recipients ? recipients.split(/[,;\s]+/) : []);
  const validRecipients = rawRecipientsList.map(e => e.trim()).filter(e => validateEmail(e));
  
  const rawCcList = Array.isArray(cc) ? cc : (cc ? cc.split(/[,;\s]+/) : []);
  const validCc = rawCcList.map(e => e.trim()).filter(e => validateEmail(e));

  const rawBccList = Array.isArray(bcc) ? bcc : (bcc ? bcc.split(/[,;\s]+/) : []);
  const validBcc = rawBccList.map(e => e.trim()).filter(e => validateEmail(e));

  const cleanSubject = customSubject || `CRITICAL DISASTER ALERT: ${zoneId.replace(/_/g, ' ').toUpperCase()} Flood Threat Level [${stage.toUpperCase()}]`;
  const recipientString = validRecipients.length > 0 ? validRecipients.join(',') : senderEmail;

  // Safe message body truncation to protect against Google's 2KB URL length constraint (Error 400)
  let safeMessage = message;
  if (safeMessage.length > 1200) {
    safeMessage = safeMessage.slice(0, 1150) + '\n\n[Full Disaster Telemetry Log Copied to Clipboard]';
  }

  let url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientString)}&su=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(safeMessage)}`;

  if (validCc.length > 0) {
    url += `&cc=${encodeURIComponent(validCc.join(','))}`;
  }
  if (validBcc.length > 0) {
    url += `&bcc=${encodeURIComponent(validBcc.join(','))}`;
  }

  return url;
}

/**
 * Standard Native Multi-Recipient mailto: Deep Link
 * Compatible with Microsoft Outlook, Apple Mail, Thunderbird, Android Gmail & iOS Mail
 */
export function buildMultiEmailMailtoUrl(options: {
  recipients?: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject?: string;
  body?: string;
}): string {
  const {
    recipients = [],
    cc = [],
    bcc = [],
    subject = 'CRITICAL DISASTER ALERT - IMMEDIATE ACTION REQUIRED',
    body = ''
  } = options;

  const rawRecipientsList = Array.isArray(recipients) ? recipients : (recipients ? recipients.split(/[,;\s]+/) : []);
  const validRecipients = rawRecipientsList.map(e => e.trim()).filter(e => validateEmail(e));

  const rawCcList = Array.isArray(cc) ? cc : (cc ? cc.split(/[,;\s]+/) : []);
  const validCc = rawCcList.map(e => e.trim()).filter(e => validateEmail(e));

  const rawBccList = Array.isArray(bcc) ? bcc : (bcc ? bcc.split(/[,;\s]+/) : []);
  const validBcc = rawBccList.map(e => e.trim()).filter(e => validateEmail(e));

  const toPart = validRecipients.join(',');
  const queryParams: string[] = [];

  // Safe length budget for mailto clients
  let safeBody = body;
  if (safeBody.length > 1400) {
    safeBody = safeBody.slice(0, 1350) + '\n\n[Telemetry Detail Copied to Clipboard]';
  }

  if (subject) queryParams.push(`subject=${encodeURIComponent(subject)}`);
  if (safeBody) queryParams.push(`body=${encodeURIComponent(safeBody)}`);
  if (validCc.length > 0) queryParams.push(`cc=${encodeURIComponent(validCc.join(','))}`);
  if (validBcc.length > 0) queryParams.push(`bcc=${encodeURIComponent(validBcc.join(','))}`);

  const queryString = queryParams.length > 0 ? `?${queryParams.join('&')}` : '';
  return `mailto:${toPart}${queryString}`;
}

/**
 * Standard Native Device SMS Link
 */
export function buildNativeSmsUrl(phone: string, message: string): string {
  const formattedPhone = formatInternationalPhone(phone);
  const isIOS = typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  return isIOS
    ? `sms:${formattedPhone}&body=${encodeURIComponent(message)}`
    : `sms:${formattedPhone}?body=${encodeURIComponent(message)}`;
}

/**
 * Direct launcher for native mobile SMS client
 */
export function openNativeSmsApp(phone: string, message: string): void {
  const url = buildNativeSmsUrl(phone, message);
  if (typeof window !== 'undefined') {
    window.location.href = url;
  }
}

/**
 * Direct launcher for Google Messages Web
 */
export function openGoogleMessagesWeb(phone: string, message: string): void {
  const formattedPhone = formatInternationalPhone(phone);
  const url = `https://messages.google.com/web/conversations/new?phone=${encodeURIComponent(formattedPhone)}&text=${encodeURIComponent(message)}`;
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

/**
 * PMUD: Proactive Multi-Factor Urgency Dispatch Algorithm
 */
export function computePriorityDispatchQueue(
  contacts: IndianContact[],
  options: {
    predictedDepthM: number;
    floodRiskPct: number;
    targetZoneId: string;
    zones?: CityZone[];
  }
): IndianContact[] {
  const roleWeights: Record<string, number> = {
    vulnerable_elderly: 100,
    resident: 90,
    family_head: 85,
    warden: 80,
    first_responder: 75,
    hospital_staff: 70
  };

  return contacts.map(c => {
    const isTargetZone = c.zone_id === 'all_sectors' || 
      c.zone_id.toLowerCase() === options.targetZoneId.toLowerCase() ||
      options.targetZoneId.toLowerCase().includes(c.zone_id.toLowerCase());

    const zoneWeight = isTargetZone ? 1.0 : 0.6;
    const roleWeight = roleWeights[c.role] || 60;
    const depthContribution = Math.min(100, options.predictedDepthM * 30);
    const riskContribution = options.floodRiskPct * 0.4;

    const score = Math.round((depthContribution * 0.35 + riskContribution * 0.25 + roleWeight * 0.40) * zoneWeight);

    return {
      ...c,
      priorityScore: score
    };
  }).sort((a, b) => (b.priorityScore || 0) - (a.priorityScore || 0));
}
