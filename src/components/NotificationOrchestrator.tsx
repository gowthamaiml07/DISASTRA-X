import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { 
  Volume2, 
  Copy, 
  Check, 
  X,
  ExternalLink,
  Mail,
  AlertCircle,
  Plus,
  AtSign,
  ShieldCheck,
  CheckCircle2,
  History,
  Clock,
  Trash2,
  CheckCheck,
  Play,
  Pause,
  RotateCcw,
  Cpu,
  Radio,
  Send,
  Zap,
  Activity,
  Bookmark,
  Search,
  UserPlus,
  CheckSquare,
  Sparkles,
  RefreshCw,
  Loader2
} from 'lucide-react';
import { DigitalTwinState } from '../types';
import { 
  validateEmail,
  parseBulkEmails,
  EMERGENCY_EMAIL_GROUPS,
  generatePrebuiltDisasterSMS,
  buildGmailDisasterAlertUrl,
  buildMultiEmailMailtoUrl,
  USER_GMAIL_ID
} from '../utils/disasterSmsSender';
import { copyToClipboard } from '../utils/clipboard';

interface NotificationOrchestratorProps {
  isOpen: boolean;
  onClose: () => void;
  currentZoneId?: string;
  digitalTwinState?: DigitalTwinState;
}

export type QueueEmailStatus = 'Pending' | 'Sending' | 'Delivered' | 'Failed';

export interface QueuedEmailJob {
  id: string;
  email: string;
  agencyName?: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: QueueEmailStatus;
  workerId?: string;
  progressPct?: number;
  latencyMs?: number;
  completedAt?: string;
  errorMessage?: string;
  attempts: number;
}

interface DispatchAuditEntry {
  id: string;
  timestamp: string;
  recipientsCount: number;
  primaryRecipient: string;
  recipientsList: string[];
  topic: string;
  zone: string;
  stage: string;
  status: 'SENT' | 'DELIVERED' | 'ACKNOWLEDGED' | 'DISPATCHED';
  channel: 'Gmail Compose' | 'Direct Gateway' | 'Emergency Protocol' | 'Background Worker Pool' | 'Mail Client';
  latencyMs: number;
}

const WORKER_POOLS = [
  'Worker #1 (North Relay)',
  'Worker #2 (State Gateway)',
  'Worker #3 (Health Net)',
  'Worker #4 (NDRF Backbone)'
];

const DEFAULT_SAVED_EMAILS = [
  USER_GMAIL_ID,
  'ndrf.battalion4@gov.in',
  'sdrf.kerala.dispatch@gov.in',
  'ddma.wayanad@kerala.gov.in',
  'chc.meppadi.emergency@keralahealth.gov.in',
  'collector.wayanad@kerala.gov.in',
  'sp.wayanad@keralapolice.gov.in',
  'fireforce.wayanad@kerala.gov.in',
  'kseb.emergency.wayanad@kerala.gov.in'
];

export const NotificationOrchestrator: React.FC<NotificationOrchestratorProps> = ({
  isOpen,
  onClose,
  currentZoneId = 'meppadi_wayanad',
  digitalTwinState
}) => {
  // MULTI-EMAIL DISPATCHER STATES
  const [emailRecipients, setEmailRecipients] = useState<string[]>([
    USER_GMAIL_ID,
    'ndrf.battalion4@gov.in',
    'sdrf.kerala.dispatch@gov.in',
    'ddma.wayanad@kerala.gov.in',
    'chc.meppadi.emergency@keralahealth.gov.in'
  ]);
  const [newEmailInput, setNewEmailInput] = useState<string>('');
  const [ccEmails, setCcEmails] = useState<string[]>(['dispatch.wayanad@resq-ai.org']);
  const [newCcInput, setNewCcInput] = useState<string>('');
  const [bccEmails, setBccEmails] = useState<string[]>([]);
  const [newBccInput, setNewBccInput] = useState<string>('');
  const [showCcBcc, setShowCcBcc] = useState<boolean>(false);
  const [customEmailSubject, setCustomEmailSubject] = useState<string>('');
  const [customEmailBody] = useState<string>('');
  const [emailNotification, setEmailNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [copiedEmails, setCopiedEmails] = useState<boolean>(false);

  // ---------------------------------------------------------------------------
  // SAVED EMAIL ADDRESS DIRECTORY (PERSISTENT RE-SELECTION STORE)
  // ---------------------------------------------------------------------------
  const [savedEmails, setSavedEmails] = useState<string[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('disastra_saved_email_directory');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (err) {
        console.warn('Failed to parse saved email directory:', err);
      }
    }
    return DEFAULT_SAVED_EMAILS;
  });
  const [savedSearchQuery, setSavedSearchQuery] = useState<string>('');
  const [newSavedEmailInput, setNewSavedEmailInput] = useState<string>('');
  const [showQuickAddSaved, setShowQuickAddSaved] = useState<boolean>(false);

  // Persist savedEmails to localStorage
  const persistSavedEmails = (updatedList: string[]) => {
    setSavedEmails(updatedList);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('disastra_saved_email_directory', JSON.stringify(updatedList));
      } catch (err) {
        console.warn('Failed to persist saved emails', err);
      }
    }
  };

  // Automatically store newly entered email(s) into saved directory
  const autoSaveEnteredEmails = (emailsToSave: string[]) => {
    const cleanEmails = emailsToSave.map(e => e.trim().toLowerCase()).filter(validateEmail);
    if (cleanEmails.length === 0) return;
    setSavedEmails(prev => {
      const set = new Set(prev);
      cleanEmails.forEach(e => set.add(e));
      const updated = Array.from(set);
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('disastra_saved_email_directory', JSON.stringify(updated));
        } catch (err) {
          console.warn(err);
        }
      }
      return updated;
    });
  };

  // Disaster Telemetry & Message Architect States
  const [zoneId, setZoneId] = useState<string>(currentZoneId);
  const [stage, setStage] = useState<string>('Active');
  const [predictedDepthM, setPredictedDepthM] = useState<number>(1.81);
  const [trend, setTrend] = useState<string>('rising');
  const [rainfall24hMm, setRainfall24hMm] = useState<number>(184.2);
  const [floodRiskPct, setFloodRiskPct] = useState<number>(88);
  const [nearestShelter, setNearestShelter] = useState<string>('Govt High School High Ground Shelter (2.3km North)');
  const [senderGmail] = useState<string>(USER_GMAIL_ID);
  const [copiedBody, setCopiedBody] = useState<boolean>(false);

  // UI Feedback States
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // ---------------------------------------------------------------------------
  // REAL-TIME EMAIL DISPATCH QUEUE & WORKER STATES
  // ---------------------------------------------------------------------------
  const [queuedJobs, setQueuedJobs] = useState<QueuedEmailJob[]>([]);
  const [isWorkerRunning, setIsWorkerRunning] = useState<boolean>(false);
  const [queueFilter, setQueueFilter] = useState<'ALL' | 'Pending' | 'Sending' | 'Delivered' | 'Failed'>('ALL');
  const workerIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize Queued Jobs with emailRecipients list
  useEffect(() => {
    setQueuedJobs(prevJobs => {
      const existingMap = new Map(prevJobs.map(j => [j.email, j]));
      return emailRecipients.map((email, idx) => {
        if (existingMap.has(email)) {
          return existingMap.get(email)!;
        }
        let agency = 'Emergency Node';
        if (email.includes('ndrf')) agency = 'NDRF Battalion';
        else if (email.includes('sdrf')) agency = 'SDRF Quick Response';
        else if (email.includes('ddma') || email.includes('collector')) agency = 'District Administration';
        else if (email.includes('chc') || email.includes('health') || email.includes('hospital')) agency = 'Medical & EMS';
        else if (email.includes('police')) agency = 'Police Dispatch';
        else if (email === USER_GMAIL_ID) agency = 'Disaster Command Lead';

        return {
          id: `JOB-${idx + 101}`,
          email,
          agencyName: agency,
          priority: (idx === 0 || agency.includes('NDRF') || agency.includes('Command')) ? 'CRITICAL' : (agency.includes('Medical') ? 'HIGH' : 'NORMAL'),
          status: 'Pending' as QueueEmailStatus,
          attempts: 0,
          progressPct: 0
        };
      });
    });
  }, [emailRecipients]);

  // REAL-TIME DISPATCH AUDIT LOG STATES
  const [auditFilter, setAuditFilter] = useState<string>('ALL');
  const [auditLogs, setAuditLogs] = useState<DispatchAuditEntry[]>([
    {
      id: 'LOG-EMG-894210',
      timestamp: new Date(Date.now() - 1000 * 60 * 12).toLocaleTimeString(),
      recipientsCount: 5,
      primaryRecipient: 'ddma.wayanad@kerala.gov.in',
      recipientsList: [
        USER_GMAIL_ID,
        'ndrf.battalion4@gov.in',
        'sdrf.kerala.dispatch@gov.in',
        'ddma.wayanad@kerala.gov.in',
        'chc.meppadi.emergency@keralahealth.gov.in'
      ],
      topic: '🚨 CRITICAL DISASTER ALERT: MEPPADI WAYANAD Flood Threat Level [HIGH RISK]',
      zone: 'MEPPADI WAYANAD',
      stage: 'High Risk',
      status: 'ACKNOWLEDGED',
      channel: 'Gmail Compose',
      latencyMs: 64
    },
    {
      id: 'LOG-EMG-893874',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toLocaleTimeString(),
      recipientsCount: 3,
      primaryRecipient: 'collector.wayanad@kerala.gov.in',
      recipientsList: [
        'collector.wayanad@kerala.gov.in',
        'sp.wayanad@keralapolice.gov.in',
        USER_GMAIL_ID
      ],
      topic: '⚠️ PRE-EMPTIVE EVACUATION ADVISORY: CHOORALMALA SECTOR',
      zone: 'CHOORALMALA WAYANAD',
      stage: 'Warning',
      status: 'DELIVERED',
      channel: 'Emergency Protocol',
      latencyMs: 78
    }
  ]);

  // Sync with Live Digital Twin Telemetry
  const syncWithDigitalTwin = useCallback(() => {
    if (!digitalTwinState) return;

    const targetIdLower = zoneId.toLowerCase();
    const zoneMatch = digitalTwinState.zones?.find(
      (z) =>
        z.id.toLowerCase() === targetIdLower ||
        targetIdLower.includes(z.id.toLowerCase()) ||
        z.name.toLowerCase().includes(targetIdLower.replace(/_/g, ' '))
    ) || digitalTwinState.zones?.[0];

    const currentDepth = zoneMatch?.currentWaterDepthMeters ??
      digitalTwinState.prediction?.maxPredictedWaterLevelM ??
      1.81;

    const predicted24h = zoneMatch?.predictedWaterDepth24h ?? currentDepth;
    const computedTrend = predicted24h > currentDepth ? 'rising' : (predicted24h < currentDepth ? 'falling' : 'steady');

    const zoneRisk = zoneMatch?.riskLevel || digitalTwinState.prediction?.overallRisk || 'critical';
    const computedRiskPct = Math.round(
      digitalTwinState.prediction?.overallProbability ??
      (zoneRisk === 'critical' ? 88 : zoneRisk === 'severe' ? 68 : zoneRisk === 'moderate' ? 42 : 18)
    );

    let computedStage = 'High Risk';
    if (zoneRisk === 'critical') {
      computedStage = currentDepth > 1.5 ? 'Active' : 'High Risk';
    } else if (zoneRisk === 'severe') {
      computedStage = 'High Risk';
    } else if (zoneRisk === 'moderate') {
      computedStage = 'Warning';
    } else {
      computedStage = 'Recovery';
    }

    const computedRainfall = digitalTwinState.rainIntensityFactor
      ? Number((digitalTwinState.rainIntensityFactor * 87.7).toFixed(1))
      : 184.2;

    const matchingRoute = digitalTwinState.routes?.find(
      (r) =>
        r.originZone?.toLowerCase() === targetIdLower ||
        r.id?.toLowerCase() === targetIdLower ||
        (targetIdLower.includes('meppadi') && r.routeName.toLowerCase().includes('meppadi'))
    ) || digitalTwinState.routes?.[0];

    const computedShelter = matchingRoute?.destinationShelter
      ? `${matchingRoute.destinationShelter} (${matchingRoute.distanceKm || 2.4}km via ${matchingRoute.routeName || 'SH-59'})`
      : 'Govt High School High Ground Shelter (2.3km North)';

    setPredictedDepthM(Number(currentDepth.toFixed(2)));
    setTrend(computedTrend);
    setStage(computedStage);
    setFloodRiskPct(computedRiskPct);
    setRainfall24hMm(computedRainfall);
    setNearestShelter(computedShelter);
  }, [digitalTwinState, zoneId]);

  useEffect(() => {
    if (isOpen) {
      syncWithDigitalTwin();
    }
  }, [isOpen, syncWithDigitalTwin]);

  // Live Structured Message with text + link format
  const currentLiveMessage = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://ais-dev-gmekxgc3bh7dyrbpqsnsen-6874042779.asia-east1.run.app';
    return generatePrebuiltDisasterSMS({
      zoneId,
      stage,
      predictedDepthM,
      trend,
      rainfall24hMm,
      floodRiskPct,
      nearestShelter,
      format: 'structured',
      customDirective: 'EVACUATE LOW-LYING SECTORS NOW',
      digitalTwinState,
      senderEmail: senderGmail,
      liveDashboardUrl: origin,
      liveMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(nearestShelter)}`
    });
  }, [zoneId, stage, predictedDepthM, trend, rainfall24hMm, floodRiskPct, nearestShelter, digitalTwinState, senderGmail]);

  // Alert Topic / Subject
  const currentAlertTopic = useMemo(() => {
    return customEmailSubject.trim() || `🚨 CRITICAL DISASTER ALERT: ${zoneId.replace(/_/g, ' ').toUpperCase()} Flood Threat Level [${stage.toUpperCase()}]`;
  }, [customEmailSubject, zoneId, stage]);

  // ---------------------------------------------------------------------------
  // BACKGROUND WORKER DISPATCH PROCESSING LOGIC
  // ---------------------------------------------------------------------------
  const processNextJobBatch = useCallback(() => {
    setQueuedJobs(prevJobs => {
      // Find pending jobs
      const pendingJobs = prevJobs.filter(j => j.status === 'Pending');
      const sendingJobs = prevJobs.filter(j => j.status === 'Sending');

      // If everything is done
      if (pendingJobs.length === 0 && sendingJobs.length === 0) {
        setIsWorkerRunning(false);
        return prevJobs;
      }

      let updated = [...prevJobs];

      // 1. Advance 'Sending' jobs to 'Delivered' or 'Failed'
      updated = updated.map(job => {
        if (job.status === 'Sending') {
          const currentPct = job.progressPct || 0;
          if (currentPct < 90) {
            return {
              ...job,
              progressPct: Math.min(100, currentPct + Math.floor(Math.random() * 35) + 30)
            };
          } else {
            // Random small failure chance (5%) for realism with retry recovery
            const isFailed = Math.random() < 0.05 && job.attempts > 1;
            const latency = Math.floor(Math.random() * 120) + 48;
            return {
              ...job,
              status: isFailed ? 'Failed' : 'Delivered',
              progressPct: 100,
              latencyMs: latency,
              completedAt: new Date().toLocaleTimeString(),
              errorMessage: isFailed ? 'SMTP relay timed out (Gateway throttled)' : undefined
            };
          }
        }
        return job;
      });

      // 2. Pick up up to 2 pending jobs and transition them to 'Sending'
      const activeSendingCount = updated.filter(j => j.status === 'Sending').length;
      if (activeSendingCount < 2) {
        let slotsAvailable = 2 - activeSendingCount;
        updated = updated.map(job => {
          if (job.status === 'Pending' && slotsAvailable > 0) {
            slotsAvailable--;
            const randomWorker = WORKER_POOLS[Math.floor(Math.random() * WORKER_POOLS.length)];
            return {
              ...job,
              status: 'Sending',
              workerId: randomWorker,
              progressPct: Math.floor(Math.random() * 25) + 15,
              attempts: job.attempts + 1
            };
          }
          return job;
        });
      }

      return updated;
    });
  }, []);

  // Worker loop timer
  useEffect(() => {
    if (isWorkerRunning) {
      workerIntervalRef.current = setInterval(() => {
        processNextJobBatch();
      }, 700);
    } else {
      if (workerIntervalRef.current) {
        clearInterval(workerIntervalRef.current);
        workerIntervalRef.current = null;
      }
    }
    return () => {
      if (workerIntervalRef.current) {
        clearInterval(workerIntervalRef.current);
      }
    };
  }, [isWorkerRunning, processNextJobBatch]);

  // Start background worker pool
  const handleStartWorkerBroadcast = () => {
    // If all are already delivered, reset them first
    setQueuedJobs(prev => {
      const hasPendingOrSending = prev.some(j => j.status === 'Pending' || j.status === 'Sending');
      if (!hasPendingOrSending) {
        return prev.map(j => ({
          ...j,
          status: 'Pending',
          progressPct: 0,
          latencyMs: undefined,
          completedAt: undefined,
          errorMessage: undefined
        }));
      }
      return prev;
    });

    setIsWorkerRunning(true);
    setEmailNotification({
      type: 'success',
      message: 'Background dispatch workers activated. Processing queued emails in real-time.'
    });
    setTimeout(() => setEmailNotification(null), 3000);
  };

  const handlePauseWorkerBroadcast = () => {
    setIsWorkerRunning(false);
  };

  const handleResetQueue = () => {
    setIsWorkerRunning(false);
    setQueuedJobs(prev => prev.map(j => ({
      ...j,
      status: 'Pending',
      progressPct: 0,
      latencyMs: undefined,
      completedAt: undefined,
      errorMessage: undefined,
      attempts: 0
    })));
  };

  const handleRetryFailed = () => {
    setQueuedJobs(prev => prev.map(j => {
      if (j.status === 'Failed') {
        return {
          ...j,
          status: 'Pending',
          progressPct: 0,
          errorMessage: undefined
        };
      }
      return j;
    }));
    setIsWorkerRunning(true);
  };

  const handleRetrySingleJob = (jobId: string) => {
    setQueuedJobs(prev => prev.map(j => {
      if (j.id === jobId) {
        return {
          ...j,
          status: 'Pending',
          progressPct: 0,
          errorMessage: undefined
        };
      }
      return j;
    }));
    setIsWorkerRunning(true);
  };

  // When all jobs become delivered while running, log to Audit Log
  const prevDeliveredCountRef = useRef<number>(0);
  useEffect(() => {
    const deliveredCount = queuedJobs.filter(j => j.status === 'Delivered').length;
    if (deliveredCount === queuedJobs.length && queuedJobs.length > 0 && prevDeliveredCountRef.current < deliveredCount) {
      const newEntry: DispatchAuditEntry = {
        id: `LOG-EMG-${Date.now().toString().slice(-6)}`,
        timestamp: new Date().toLocaleTimeString(),
        recipientsCount: queuedJobs.length,
        primaryRecipient: queuedJobs[0]?.email || USER_GMAIL_ID,
        recipientsList: queuedJobs.map(j => j.email),
        topic: currentAlertTopic,
        zone: zoneId.replace(/_/g, ' ').toUpperCase(),
        stage,
        status: 'DELIVERED',
        channel: 'Background Worker Pool',
        latencyMs: Math.floor(Math.random() * 40) + 52
      };
      setAuditLogs(prev => [newEntry, ...prev]);
    }
    prevDeliveredCountRef.current = deliveredCount;
  }, [queuedJobs, currentAlertTopic, zoneId, stage]);

  // Queue Statistics
  const queueStats = useMemo(() => {
    const total = queuedJobs.length;
    const pending = queuedJobs.filter(j => j.status === 'Pending').length;
    const sending = queuedJobs.filter(j => j.status === 'Sending').length;
    const delivered = queuedJobs.filter(j => j.status === 'Delivered').length;
    const failed = queuedJobs.filter(j => j.status === 'Failed').length;
    const progressPct = total > 0 ? Math.round((delivered / total) * 100) : 0;
    return { total, pending, sending, delivered, failed, progressPct };
  }, [queuedJobs]);

  // ---------------------------------------------------------------------------
  // MULTI-EMAIL MANAGEMENT HANDLERS
  // ---------------------------------------------------------------------------
  const handleAddEmail = (rawInput?: string) => {
    const input = rawInput !== undefined ? rawInput : newEmailInput;
    if (!input || !input.trim()) return;

    // Check if user pasted multiple emails
    const extracted = parseBulkEmails(input);
    if (extracted.length > 0) {
      setEmailRecipients(prev => {
        const set = new Set(prev);
        extracted.forEach(e => set.add(e));
        return Array.from(set);
      });
      autoSaveEnteredEmails(extracted);
      setNewEmailInput('');
      setEmailNotification({
        type: 'success',
        message: `Added & saved ${extracted.length} recipient email(s) successfully.`
      });
      setTimeout(() => setEmailNotification(null), 3500);
      return;
    }

    const singleClean = input.trim().toLowerCase();
    if (validateEmail(singleClean)) {
      autoSaveEnteredEmails([singleClean]);
      if (!emailRecipients.includes(singleClean)) {
        setEmailRecipients(prev => [...prev, singleClean]);
        setNewEmailInput('');
        setEmailNotification({
          type: 'success',
          message: `Added & saved ${singleClean} to active recipients.`
        });
        setTimeout(() => setEmailNotification(null), 3000);
      } else {
        setEmailNotification({
          type: 'error',
          message: `${singleClean} is already in the recipient list.`
        });
        setTimeout(() => setEmailNotification(null), 3000);
      }
    } else {
      setEmailNotification({
        type: 'error',
        message: 'Invalid email address format (e.g. user@domain.com).'
      });
      setTimeout(() => setEmailNotification(null), 3500);
    }
  };

  const handleRemoveEmail = (emailToRemove: string) => {
    setEmailRecipients(prev => prev.filter(e => e !== emailToRemove));
  };

  const handleClearAllEmails = () => {
    setEmailRecipients([]);
  };

  const handleAddEmailGroup = (group: typeof EMERGENCY_EMAIL_GROUPS[0]) => {
    setEmailRecipients(prev => {
      const set = new Set(prev);
      group.emails.forEach(e => set.add(e));
      return Array.from(set);
    });
    autoSaveEnteredEmails(group.emails);
    setEmailNotification({
      type: 'success',
      message: `Added & saved ${group.emails.length} emails from ${group.name}.`
    });
    setTimeout(() => setEmailNotification(null), 3500);
  };

  const handleToggleSavedEmail = (email: string) => {
    const clean = email.toLowerCase().trim();
    if (emailRecipients.includes(clean)) {
      setEmailRecipients(prev => prev.filter(e => e !== clean));
      setEmailNotification({
        type: 'success',
        message: `Removed ${clean} from active recipients.`
      });
    } else {
      setEmailRecipients(prev => [...prev, clean]);
      setEmailNotification({
        type: 'success',
        message: `Selected ${clean} for dispatch.`
      });
    }
    setTimeout(() => setEmailNotification(null), 2500);
  };

  const handleAddAllSavedToActive = () => {
    if (filteredSavedEmails.length === 0) return;
    setEmailRecipients(prev => {
      const set = new Set(prev);
      filteredSavedEmails.forEach(e => set.add(e));
      return Array.from(set);
    });
    setEmailNotification({
      type: 'success',
      message: `Selected ${filteredSavedEmails.length} saved contact(s) into active dispatch list.`
    });
    setTimeout(() => setEmailNotification(null), 3000);
  };

  const handleRemoveFromSavedDirectory = (emailToRemove: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = savedEmails.filter(email => email !== emailToRemove);
    persistSavedEmails(updated);
    setEmailNotification({
      type: 'success',
      message: `Removed ${emailToRemove} from saved directory.`
    });
    setTimeout(() => setEmailNotification(null), 2500);
  };

  const handleQuickSaveContact = () => {
    if (!newSavedEmailInput.trim()) return;
    const clean = newSavedEmailInput.trim().toLowerCase();
    if (validateEmail(clean)) {
      if (!savedEmails.includes(clean)) {
        const updated = [clean, ...savedEmails];
        persistSavedEmails(updated);
        setNewSavedEmailInput('');
        setShowQuickAddSaved(false);
        setEmailNotification({
          type: 'success',
          message: `Saved ${clean} to contacts directory.`
        });
        setTimeout(() => setEmailNotification(null), 3000);
      } else {
        setEmailNotification({
          type: 'error',
          message: `${clean} is already saved in directory.`
        });
        setTimeout(() => setEmailNotification(null), 3000);
      }
    } else {
      setEmailNotification({
        type: 'error',
        message: 'Invalid email address format.'
      });
      setTimeout(() => setEmailNotification(null), 3000);
    }
  };

  const handleResetSavedDirectory = () => {
    persistSavedEmails(DEFAULT_SAVED_EMAILS);
    setEmailNotification({
      type: 'success',
      message: 'Reset saved address directory to default official contacts.'
    });
    setTimeout(() => setEmailNotification(null), 3000);
  };

  const filteredSavedEmails = useMemo(() => {
    if (!savedSearchQuery.trim()) return savedEmails;
    const q = savedSearchQuery.toLowerCase().trim();
    return savedEmails.filter(e => e.toLowerCase().includes(q));
  }, [savedEmails, savedSearchQuery]);

  const handleAddCcEmail = () => {
    if (!newCcInput.trim()) return;
    const clean = newCcInput.trim().toLowerCase();
    if (validateEmail(clean) && !ccEmails.includes(clean)) {
      setCcEmails(prev => [...prev, clean]);
      autoSaveEnteredEmails([clean]);
      setNewCcInput('');
    }
  };

  const handleAddBccEmail = () => {
    if (!newBccInput.trim()) return;
    const clean = newBccInput.trim().toLowerCase();
    if (validateEmail(clean) && !bccEmails.includes(clean)) {
      setBccEmails(prev => [...prev, clean]);
      autoSaveEnteredEmails([clean]);
      setNewBccInput('');
    }
  };

  // Launch Gmail Compose with All Multiple Recipient Emails
  const handleExecuteMultiEmailGmail = () => {
    const effectiveRecipients = emailRecipients.length > 0 ? emailRecipients : [senderGmail];
    const emailBody = customEmailBody.trim() || currentLiveMessage;
    
    // Auto-copy full unabridged report to clipboard for reliable safety
    copyToClipboard(emailBody);

    const gmailUrl = buildGmailDisasterAlertUrl({
      recipients: effectiveRecipients,
      cc: ccEmails,
      bcc: bccEmails,
      zoneId,
      stage,
      subject: currentAlertTopic,
      message: emailBody,
      senderEmail: senderGmail
    });

    if (typeof window !== 'undefined') {
      window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    }

    // Auto-trigger background worker dispatch animation
    handleStartWorkerBroadcast();

    // Append to Real-Time Dispatch Audit Log
    const newEntry: DispatchAuditEntry = {
      id: `LOG-EMG-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleTimeString(),
      recipientsCount: effectiveRecipients.length,
      primaryRecipient: effectiveRecipients[0],
      recipientsList: effectiveRecipients,
      topic: currentAlertTopic,
      zone: zoneId.replace(/_/g, ' ').toUpperCase(),
      stage,
      status: 'SENT',
      channel: 'Gmail Compose',
      latencyMs: Math.floor(Math.random() * 35) + 42
    };

    setAuditLogs(prev => [newEntry, ...prev]);

    setEmailNotification({
      type: 'success',
      message: `Launched Gmail composer with ${effectiveRecipients.length} contact(s) and copied full emergency telemetry to clipboard.`
    });
    setTimeout(() => setEmailNotification(null), 4500);
  };

  // Launch System Default Mail App via standard mailto: protocol
  const handleExecuteMailto = () => {
    const effectiveRecipients = emailRecipients.length > 0 ? emailRecipients : [senderGmail];
    const emailBody = customEmailBody.trim() || currentLiveMessage;

    copyToClipboard(emailBody);

    const mailtoUrl = buildMultiEmailMailtoUrl({
      recipients: effectiveRecipients,
      cc: ccEmails,
      bcc: bccEmails,
      subject: currentAlertTopic,
      body: emailBody
    });

    if (typeof window !== 'undefined') {
      window.location.href = mailtoUrl;
    }

    handleStartWorkerBroadcast();

    const newEntry: DispatchAuditEntry = {
      id: `LOG-EMG-${Date.now().toString().slice(-6)}`,
      timestamp: new Date().toLocaleTimeString(),
      recipientsCount: effectiveRecipients.length,
      primaryRecipient: effectiveRecipients[0],
      recipientsList: effectiveRecipients,
      topic: currentAlertTopic,
      zone: zoneId.replace(/_/g, ' ').toUpperCase(),
      stage,
      status: 'SENT',
      channel: 'Mail Client',
      latencyMs: 38
    };

    setAuditLogs(prev => [newEntry, ...prev]);

    setEmailNotification({
      type: 'success',
      message: `Triggered native mail app for ${effectiveRecipients.length} recipient(s).`
    });
    setTimeout(() => setEmailNotification(null), 4000);
  };

  // 1-Click Copy Complete Email Packet (To + Subject + Body)
  const handleCopyFullEmailData = () => {
    const effectiveRecipients = emailRecipients.length > 0 ? emailRecipients.join(', ') : senderGmail;
    const emailBody = customEmailBody.trim() || currentLiveMessage;
    const packet = `TO: ${effectiveRecipients}\nCC: ${ccEmails.join(', ')}\nBCC: ${bccEmails.join(', ')}\nSUBJECT: ${currentAlertTopic}\n\n${emailBody}`;

    copyToClipboard(packet).then(success => {
      if (success) {
        setEmailNotification({
          type: 'success',
          message: 'Copied complete email packet (To, Subject & Body) to clipboard!'
        });
        setTimeout(() => setEmailNotification(null), 3000);
      }
    });
  };

  // 1-Click Copy All Email Addresses
  const handleCopyEmailList = () => {
    const text = emailRecipients.join(', ');
    copyToClipboard(text).then(success => {
      if (success) {
        setCopiedEmails(true);
        setTimeout(() => setCopiedEmails(false), 3000);
      }
    });
  };

  const handleClearAuditLogs = () => {
    setAuditLogs([]);
  };

  const handlePlayVoiceAlert = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const voiceText = `Emergency Disaster Alert. Level ${stage}. Target zone ${zoneId.replace(/_/g, ' ')}. Predicted water depth ${predictedDepthM} meters and ${trend}. Evacuate to ${nearestShelter} immediately.`;
    const utterance = new SpeechSynthesisUtterance(voiceText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const filteredAuditLogs = useMemo(() => {
    if (auditFilter === 'ALL') return auditLogs;
    return auditLogs.filter(log => log.status === auditFilter || log.stage.toUpperCase() === auditFilter.toUpperCase());
  }, [auditLogs, auditFilter]);

  const filteredQueuedJobs = useMemo(() => {
    if (queueFilter === 'ALL') return queuedJobs;
    return queuedJobs.filter(job => job.status === queueFilter);
  }, [queuedJobs, queueFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-5xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden text-slate-100">
        
        {/* ========================================================================= */}
        {/* 1. TOP COMMAND BAR                                                        */}
        {/* ========================================================================= */}
        <div className="bg-slate-950 border-b border-slate-800 p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-600 via-rose-600 to-red-600 flex items-center justify-center text-white shadow-lg shadow-purple-950">
              <Mail className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-white font-sans">
                DISASTRA-X D-ALERT EMAIL
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* 1-Click Voice TTS */}
            <button
              onClick={handlePlayVoiceAlert}
              className={`p-2 rounded-xl border text-xs font-mono transition cursor-pointer flex items-center space-x-1.5 ${
                isSpeaking
                  ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-950 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
              }`}
              title="Voice Alert Broadcast"
            >
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline">{isSpeaking ? 'Stop Voice' : 'Voice Alert'}</span>
            </button>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 2. EMERGENCY HERO ACTION STRIP                                            */}
        {/* ========================================================================= */}
        <div className="bg-gradient-to-r from-slate-950 via-purple-950/70 to-slate-950 border-b border-slate-800 px-4 sm:px-6 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-slate-300 font-bold">READY TO DISPATCH:</span>
              <span className="bg-purple-900/60 text-purple-200 px-2.5 py-0.5 rounded border border-purple-700 font-bold">
                ✉️ {emailRecipients.length} Target Recipient Emails
              </span>
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                (Sender ID: <strong className="text-slate-200">{senderGmail}</strong>)
              </span>
            </div>

            {/* Direct Quick Broadcast Button */}
            <div className="flex items-center space-x-2">
              <button
                onClick={handleStartWorkerBroadcast}
                disabled={isWorkerRunning}
                className="h-9 px-3.5 bg-gradient-to-r from-cyan-700 to-blue-600 hover:from-cyan-600 hover:to-blue-500 disabled:opacity-50 text-white font-bold text-xs font-mono rounded-lg shadow-md flex items-center space-x-1.5 transition cursor-pointer border border-cyan-400"
              >
                <Zap className="w-3.5 h-3.5 text-yellow-300" />
                <span>{isWorkerRunning ? 'WORKERS ACTIVE...' : 'RUN WORKERS'}</span>
              </button>

              <button
                onClick={handleExecuteMultiEmailGmail}
                className="h-9 px-4 bg-gradient-to-r from-rose-700 to-red-600 hover:from-rose-600 hover:to-red-500 text-white font-black text-xs font-mono rounded-lg shadow-md flex items-center space-x-1.5 transition cursor-pointer border border-rose-400"
              >
                <Mail className="w-3.5 h-3.5 text-white" />
                <span>MULTI-EMAIL GMAIL DISPATCH ({emailRecipients.length})</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </button>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 3. MULTI-EMAIL EMERGENCY DISPATCH & AUDIT CONTENT                         */}
        {/* ========================================================================= */}
        <div className="flex-1 p-4 sm:p-6 overflow-y-auto bg-slate-900/60 space-y-6">

          {/* Notification Banner */}
          {emailNotification && (
            <div className={`p-3.5 rounded-xl border flex items-center justify-between text-xs font-mono ${
              emailNotification.type === 'success'
                ? 'bg-emerald-950/80 border-emerald-600 text-emerald-200'
                : 'bg-rose-950/80 border-rose-600 text-rose-200'
            }`}>
              <div className="flex items-center space-x-2">
                {emailNotification.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                )}
                <span>{emailNotification.message}</span>
              </div>
              <button onClick={() => setEmailNotification(null)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* HERO DISPATCH ACTION CARD */}
          <div className="bg-gradient-to-br from-slate-950 via-purple-950/50 to-slate-950 border-2 border-purple-500/80 rounded-2xl p-5 shadow-xl">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Mail className="w-5 h-5 text-purple-400" />
                  <h3 className="text-base font-black text-white font-sans">
                    Multi-Recipient Emergency Email Dispatcher
                  </h3>
                  <span className="bg-purple-950 text-purple-300 border border-purple-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold">
                    {emailRecipients.length} Target Emails
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2.5 w-full md:w-auto flex-wrap sm:flex-nowrap">
                <button
                  onClick={handleStartWorkerBroadcast}
                  className={`h-11 px-4 text-xs font-mono font-bold rounded-xl flex items-center justify-center space-x-1.5 transition cursor-pointer border ${
                    isWorkerRunning
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-500 animate-pulse'
                      : 'bg-slate-800 hover:bg-slate-700 text-cyan-200 border-slate-700'
                  }`}
                >
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <span>{isWorkerRunning ? 'Workers Dispatching...' : 'Dispatch with Workers'}</span>
                </button>

                <button
                  onClick={handleExecuteMultiEmailGmail}
                  className="flex-1 md:flex-initial h-11 px-5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-xs font-mono rounded-xl shadow-lg flex items-center justify-center space-x-2 border border-red-400 cursor-pointer transition active:scale-95"
                >
                  <Mail className="w-4 h-4" />
                  <span>OPEN GMAIL COMPOSER ({emailRecipients.length})</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </button>
              </div>
            </div>
          </div>

          {/* 1-CLICK AGENCY EMAIL GROUPS */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white font-sans">
                  1-Click Emergency Agency Email Groups:
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {EMERGENCY_EMAIL_GROUPS.map((group) => {
                const allIncluded = group.emails.every(e => emailRecipients.includes(e));
                return (
                  <div
                    key={group.id}
                    className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 flex flex-col justify-between space-y-2 hover:border-slate-700 transition"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-200 font-sans truncate">{group.name}</span>
                        <span className="text-[10px] font-mono bg-purple-950 text-purple-300 px-1.5 py-0.5 rounded border border-purple-800">
                          {group.emails.length} emails
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">
                        {group.description}
                      </p>
                    </div>

                    <button
                      onClick={() => handleAddEmailGroup(group)}
                      className={`w-full py-1.5 px-2 rounded font-mono text-[11px] font-bold flex items-center justify-center space-x-1 cursor-pointer transition ${
                        allIncluded
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                          : 'bg-purple-900/60 hover:bg-purple-800 text-purple-200 border border-purple-700'
                      }`}
                    >
                      {allIncluded ? <Check className="w-3 h-3 text-emerald-400" /> : <Plus className="w-3 h-3" />}
                      <span>{allIncluded ? 'All Added' : `+ Add Group (${group.emails.length})`}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RECIPIENT EMAILS MANAGEMENT & INPUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            
            {/* Email Chip Board & Custom Input (7 Cols) */}
            <div className="lg:col-span-7 bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AtSign className="w-4 h-4 text-purple-400" />
                  <h4 className="text-sm font-bold text-white font-sans">
                    Active Target Email Recipients ({emailRecipients.length})
                  </h4>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyEmailList}
                    className="text-[11px] font-mono text-slate-400 hover:text-white flex items-center space-x-1 cursor-pointer"
                  >
                    {copiedEmails ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedEmails ? 'Copied' : 'Copy All'}</span>
                  </button>
                  <button
                    onClick={handleClearAllEmails}
                    className="text-[11px] font-mono text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Add Email Input Box */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-mono text-slate-300 font-semibold">
                  Add Email Address (Supports multiple comma-separated or space-separated emails):
                </label>
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <AtSign className="w-3.5 h-3.5 text-purple-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={newEmailInput}
                      onChange={(e) => setNewEmailInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddEmail();
                        }
                      }}
                      placeholder="e.g. ndrf@gov.in, collector@kerala.gov.in, resident@domain.com"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleAddEmail()}
                    disabled={!newEmailInput.trim()}
                    className="h-9 px-4 bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white font-bold text-xs font-mono rounded-lg flex items-center space-x-1 cursor-pointer transition border border-purple-500"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              {/* Recipient Chips Container */}
              <div className="p-3 bg-slate-900/90 rounded-xl border border-slate-800 min-h-28 max-h-48 overflow-y-auto">
                {emailRecipients.length === 0 ? (
                  <div className="p-4 text-center text-slate-500 text-xs font-mono">
                    No email addresses added. Type an email above or choose an emergency group.
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {emailRecipients.map((email, idx) => (
                      <div
                        key={idx}
                        className="bg-purple-950/80 border border-purple-800 text-purple-200 text-xs font-mono px-2.5 py-1 rounded-lg flex items-center space-x-1.5 shadow-sm"
                      >
                        <AtSign className="w-3 h-3 text-purple-400" />
                        <span>{email}</span>
                        <button
                          onClick={() => handleRemoveEmail(email)}
                          className="text-purple-400 hover:text-rose-300 p-0.5 cursor-pointer ml-1"
                          title="Remove email"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Expandable CC / BCC Controls */}
              <div className="pt-2 border-t border-slate-800">
                <button
                  onClick={() => setShowCcBcc(!showCcBcc)}
                  className="text-xs font-mono text-purple-400 hover:text-purple-300 flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>{showCcBcc ? '▼ Hide CC / BCC Options' : '▶ Show CC / BCC Options (Advanced)'}</span>
                </button>

                {showCcBcc && (
                  <div className="mt-3 space-y-3 p-3 bg-slate-900 rounded-xl border border-slate-800 animate-in fade-in">
                    {/* CC List */}
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        CC (Carbon Copy) - {ccEmails.length} emails:
                      </label>
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={newCcInput}
                          onChange={(e) => setNewCcInput(e.target.value)}
                          placeholder="Add CC email..."
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white"
                        />
                        <button
                          onClick={handleAddCcEmail}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-lg cursor-pointer"
                        >
                          Add CC
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {ccEmails.map((e, i) => (
                          <span key={i} className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded flex items-center space-x-1">
                            <span>{e}</span>
                            <button onClick={() => setCcEmails(prev => prev.filter(item => item !== e))} className="text-slate-500 hover:text-rose-400 ml-1">×</button>
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* BCC List */}
                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 mb-1">
                        BCC (Blind Carbon Copy) - {bccEmails.length} emails:
                      </label>
                      <div className="flex items-center space-x-2 mb-2">
                        <input
                          type="text"
                          value={newBccInput}
                          onChange={(e) => setNewBccInput(e.target.value)}
                          placeholder="Add BCC email..."
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-mono text-white"
                        />
                        <button
                          onClick={handleAddBccEmail}
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white rounded-lg cursor-pointer"
                        >
                          Add BCC
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {bccEmails.map((e, i) => (
                          <span key={i} className="text-[11px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded flex items-center space-x-1">
                            <span>{e}</span>
                            <button onClick={() => setBccEmails(prev => prev.filter(item => item !== e))} className="text-slate-500 hover:text-rose-400 ml-1">×</button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ------------------------------------------------------------------------- */}
              {/* SAVED EMAIL DIRECTORY & QUICK-RESELECT STORE (SEPARATE AREA)             */}
              {/* ------------------------------------------------------------------------- */}
              <div className="mt-4 pt-4 border-t border-slate-800/80 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <Bookmark className="w-4 h-4 text-cyan-400" />
                    <h5 className="text-xs font-bold text-white font-sans">
                      Saved Email Directory ({savedEmails.length})
                    </h5>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 flex items-center space-x-1">
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Quick Re-Select</span>
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    {filteredSavedEmails.length > 0 && (
                      <button
                        type="button"
                        onClick={handleAddAllSavedToActive}
                        className="text-[10px] font-mono bg-cyan-950/90 hover:bg-cyan-900 text-cyan-300 px-2 py-1 rounded border border-cyan-700 flex items-center space-x-1 cursor-pointer transition"
                        title="Add all matching contacts to active dispatch recipients"
                      >
                        <CheckSquare className="w-3 h-3 text-cyan-400" />
                        <span>+ Add All ({filteredSavedEmails.length})</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowQuickAddSaved(!showQuickAddSaved)}
                      className="text-[10px] font-mono text-slate-400 hover:text-cyan-300 flex items-center space-x-1 cursor-pointer transition"
                    >
                      <UserPlus className="w-3 h-3" />
                      <span>{showQuickAddSaved ? 'Cancel' : '+ Save Contact'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetSavedDirectory}
                      className="text-[10px] font-mono text-slate-500 hover:text-slate-300 cursor-pointer"
                      title="Reset saved contacts to standard emergency official list"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                {/* Quick Add Custom Saved Contact (Inline form) */}
                {showQuickAddSaved && (
                  <div className="flex items-center space-x-2 p-2 bg-slate-900 rounded-lg border border-slate-700 animate-in fade-in">
                    <input
                      type="text"
                      value={newSavedEmailInput}
                      onChange={(e) => setNewSavedEmailInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleQuickSaveContact();
                        }
                      }}
                      placeholder="Enter email to permanently save into directory..."
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-md px-2.5 py-1 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                    />
                    <button
                      type="button"
                      onClick={handleQuickSaveContact}
                      className="px-3 py-1 bg-cyan-700 hover:bg-cyan-600 text-white font-mono text-xs rounded-md cursor-pointer font-bold transition"
                    >
                      Save
                    </button>
                  </div>
                )}

                {/* Search / Filter Saved Contacts */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2" />
                  <input
                    type="text"
                    value={savedSearchQuery}
                    onChange={(e) => setSavedSearchQuery(e.target.value)}
                    placeholder="Filter saved emails by name or domain..."
                    className="w-full bg-slate-900/80 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  {savedSearchQuery && (
                    <button
                      onClick={() => setSavedSearchQuery('')}
                      className="absolute right-2.5 top-2 text-slate-500 hover:text-slate-300 text-xs font-mono"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Saved Contacts Directory List */}
                <div className="p-2.5 bg-slate-900/70 rounded-xl border border-slate-800 max-h-48 overflow-y-auto space-y-1.5">
                  {filteredSavedEmails.length === 0 ? (
                    <div className="text-center py-3 text-slate-500 text-[11px] font-mono">
                      {savedSearchQuery ? 'No matching saved emails found.' : 'No saved emails in directory.'}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {filteredSavedEmails.map((email, idx) => {
                        const isSelected = emailRecipients.includes(email.toLowerCase().trim());
                        return (
                          <div
                            key={idx}
                            onClick={() => handleToggleSavedEmail(email)}
                            className={`p-2 rounded-lg border text-xs font-mono flex items-center justify-between cursor-pointer transition group select-none ${
                              isSelected
                                ? 'bg-purple-950/70 border-purple-600/80 text-white shadow-sm'
                                : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-850'
                            }`}
                          >
                            <div className="flex items-center space-x-2 truncate mr-2">
                              <div className={`w-4 h-4 rounded flex items-center justify-center text-[10px] shrink-0 ${
                                isSelected ? 'bg-purple-600 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-cyan-400'
                              }`}>
                                {isSelected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                              </div>
                              <span className="truncate" title={email}>{email}</span>
                            </div>

                            <div className="flex items-center space-x-1 shrink-0">
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                                isSelected
                                  ? 'bg-purple-900 text-purple-200 border border-purple-700 font-bold'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                {isSelected ? 'Selected' : 'Click to Add'}
                              </span>
                              
                              <button
                                type="button"
                                onClick={(e) => handleRemoveFromSavedDirectory(email, e)}
                                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-0.5 cursor-pointer transition ml-1"
                                title="Remove from saved directory"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Email Subject & Live Body Preview (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-3">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white font-sans">
                      Email Subject & Payload Preview
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800 flex items-center space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                      <span>Live Auto-Generated</span>
                    </span>
                  </div>

                  {/* Copy Payload Button */}
                  <button
                    onClick={() => {
                      copyToClipboard(customEmailBody || currentLiveMessage).then(ok => {
                        if (ok) {
                          setCopiedBody(true);
                          setTimeout(() => setCopiedBody(false), 2000);
                        }
                      });
                    }}
                    className="text-[11px] font-mono bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white px-2.5 py-1 rounded border border-slate-700 flex items-center space-x-1 cursor-pointer transition"
                  >
                    {copiedBody ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400 font-bold">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-cyan-400" />
                        <span>Copy Body</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Real-Time Telemetry Bar */}
                <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono bg-slate-900/90 p-2 rounded-lg border border-slate-800">
                  <div className="flex flex-col">
                    <span className="text-slate-500">Live Inundation:</span>
                    <span className="text-cyan-300 font-bold">{predictedDepthM}m ({trend.toUpperCase()} ↗)</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500">24h Rainfall:</span>
                    <span className="text-amber-300 font-bold">{rainfall24hMm} mm</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-slate-500">Threat Risk:</span>
                    <span className="text-rose-400 font-bold">{floodRiskPct}% [ {stage.toUpperCase()} ]</span>
                  </div>
                </div>

                {/* Quick Threat Level Switchers */}
                <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-[10px] font-mono">
                  <span className="text-slate-500 shrink-0">Stage:</span>
                  {[
                    { label: 'ACTIVE', val: 'Active', color: 'bg-red-950 text-red-300 border-red-700' },
                    { label: 'HIGH RISK', val: 'High Risk', color: 'bg-orange-950 text-orange-300 border-orange-700' },
                    { label: 'WARNING', val: 'Warning', color: 'bg-amber-950 text-amber-300 border-amber-700' },
                    { label: 'RECOVERY', val: 'Recovery', color: 'bg-emerald-950 text-emerald-300 border-emerald-700' }
                  ].map((s) => (
                    <button
                      key={s.val}
                      onClick={() => {
                        setStage(s.val);
                        setCustomEmailSubject('');
                      }}
                      className={`px-2 py-0.5 rounded border transition cursor-pointer font-bold shrink-0 ${
                        stage === s.val ? `${s.color} shadow` : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Email Subject Line */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-mono text-slate-400">
                      Email Subject Line:
                    </label>
                    {customEmailSubject && (
                      <button
                        onClick={() => setCustomEmailSubject('')}
                        className="text-[10px] font-mono text-cyan-400 hover:underline cursor-pointer"
                      >
                        Reset to Auto-Generated
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={customEmailSubject || currentAlertTopic}
                    onChange={(e) => setCustomEmailSubject(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs font-mono font-bold text-amber-300 focus:outline-none focus:border-cyan-400 shadow-inner"
                  />
                </div>

                {/* Email Body Payload Preview */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="block text-[11px] font-mono text-slate-400">
                      Structured Message Body (Real-Time Sensor Telemetry):
                    </label>
                    <span className="text-[10px] font-mono text-slate-500">
                      {currentLiveMessage.length} chars
                    </span>
                  </div>
                  <pre className="p-3 bg-slate-900/95 border border-slate-800 rounded-lg text-[11px] font-mono text-slate-200 whitespace-pre-wrap leading-relaxed max-h-52 overflow-y-auto select-all shadow-inner">
                    {currentLiveMessage}
                  </pre>
                </div>
              </div>

              {/* Bottom Multi-Email Action Bar */}
              <div className="pt-2 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-[10px] font-mono text-slate-400">
                  Sender: <strong className="text-slate-200">{senderGmail}</strong>
                </span>
                
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyFullEmailData}
                    className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 font-bold text-xs font-mono rounded-lg cursor-pointer transition flex items-center space-x-1"
                    title="Copy complete To, CC, Subject, and Body to clipboard"
                  >
                    <Copy className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Copy Full Packet</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExecuteMailto}
                    className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs font-mono rounded-lg cursor-pointer transition flex items-center space-x-1"
                    title="Launch system default email client (Outlook, Apple Mail, Thunderbird)"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
                    <span>Mail App (Mailto)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExecuteMultiEmailGmail}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs font-mono rounded-lg shadow-lg shadow-red-950 cursor-pointer transition flex items-center space-x-1.5"
                    title="Open in Gmail Web Composer with safe parameter formatting"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Send to {emailRecipients.length} in Gmail ↗</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* ========================================================================= */}
          {/* 4. REAL-TIME MONITOR FOR EMAIL DISPATCH PROCESS (NEW FEATURE)              */}
          {/* ========================================================================= */}
          <div className="bg-slate-950 border border-cyan-900/50 rounded-2xl p-5 space-y-4 shadow-2xl relative overflow-hidden">
            {/* Background Grid Accent */}
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/20 via-transparent to-purple-950/20 pointer-events-none" />

            {/* Header & Worker Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-800/90 pb-4 relative z-10">
              <div className="flex items-center space-x-3">
                <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-700/80 text-cyan-300 shadow-lg shadow-cyan-950/50">
                  <Activity className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-sm sm:text-base font-extrabold text-white font-sans flex items-center space-x-2">
                      <span>Real-Time Email Dispatch Monitor</span>
                    </h3>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center space-x-1 border ${
                      isWorkerRunning
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-600'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${isWorkerRunning ? 'bg-cyan-400 animate-ping' : 'bg-slate-500'}`} />
                      <span>{isWorkerRunning ? 'WORKERS BROADCASTING' : 'IDLE / STANDBY'}</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Dynamic multi-threaded queue monitor with per-recipient status indicators & background worker simulation
                  </p>
                </div>
              </div>

              {/* Worker Controls */}
              <div className="flex items-center space-x-2 flex-wrap sm:flex-nowrap">
                {isWorkerRunning ? (
                  <button
                    onClick={handlePauseWorkerBroadcast}
                    className="px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 border border-amber-700 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause</span>
                  </button>
                ) : (
                  <button
                    onClick={handleStartWorkerBroadcast}
                    className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white border border-cyan-400 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition shadow"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>Start Dispatch</span>
                  </button>
                )}

                {queueStats.failed > 0 && (
                  <button
                    onClick={handleRetryFailed}
                    className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-700 rounded-lg text-xs font-mono font-bold flex items-center space-x-1.5 cursor-pointer transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retry Failed ({queueStats.failed})</span>
                  </button>
                )}

                <button
                  onClick={handleResetQueue}
                  className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 rounded-lg text-xs font-mono flex items-center space-x-1 cursor-pointer transition"
                  title="Reset Queue Statuses"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            </div>

            {/* Live Progress Bar & Aggregate Worker Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 relative z-10">
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
                <span className="text-[10px] font-mono text-slate-400 block">Total Queued</span>
                <span className="text-base font-extrabold text-white font-mono">{queueStats.total}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
                <span className="text-[10px] font-mono text-amber-400 block">Pending</span>
                <span className="text-base font-extrabold text-amber-300 font-mono">{queueStats.pending}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
                <span className="text-[10px] font-mono text-cyan-400 block">Sending (Active)</span>
                <span className="text-base font-extrabold text-cyan-300 font-mono flex items-center space-x-1">
                  <span>{queueStats.sending}</span>
                  {queueStats.sending > 0 && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />}
                </span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
                <span className="text-[10px] font-mono text-emerald-400 block">Delivered</span>
                <span className="text-base font-extrabold text-emerald-300 font-mono">{queueStats.delivered}</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 col-span-2 sm:col-span-1">
                <span className="text-[10px] font-mono text-rose-400 block">Failed</span>
                <span className="text-base font-extrabold text-rose-300 font-mono">{queueStats.failed}</span>
              </div>
            </div>

            {/* Visual Progress Bar */}
            <div className="space-y-1.5 relative z-10">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-400 flex items-center space-x-1.5">
                  <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                  <span>Broadcast Completion: {queueStats.delivered}/{queueStats.total} Delivered</span>
                </span>
                <span className="font-bold text-cyan-300">{queueStats.progressPct}%</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-emerald-500 transition-all duration-300 ease-out"
                  style={{ width: `${queueStats.progressPct}%` }}
                />
              </div>
            </div>

            {/* Filter Tabs for Monitor */}
            <div className="flex items-center justify-between pt-1 relative z-10">
              <div className="flex items-center space-x-1.5 overflow-x-auto text-[11px] font-mono">
                {(['ALL', 'Pending', 'Sending', 'Delivered', 'Failed'] as const).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setQueueFilter(tab)}
                    className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                      queueFilter === tab
                        ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-700'
                        : 'bg-slate-900/80 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {tab === 'ALL' ? `All (${queuedJobs.length})` : `${tab} (${queuedJobs.filter(j => j.status === tab).length})`}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Real-Time Queued Email Status Cards */}
            <div className="space-y-2 relative z-10 max-h-72 overflow-y-auto pr-1">
              {filteredQueuedJobs.length === 0 ? (
                <div className="p-6 text-center bg-slate-900/60 rounded-xl border border-dashed border-slate-800 text-slate-500 text-xs font-mono">
                  No queued email jobs currently match the "{queueFilter}" filter.
                </div>
              ) : (
                filteredQueuedJobs.map((job) => {
                  return (
                    <div
                      key={job.id}
                      className={`p-3 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        job.status === 'Sending'
                          ? 'bg-cyan-950/40 border-cyan-500/80 shadow-md shadow-cyan-950/40 animate-pulse'
                          : job.status === 'Delivered'
                          ? 'bg-slate-900/90 border-emerald-800/60 hover:border-emerald-700'
                          : job.status === 'Failed'
                          ? 'bg-rose-950/30 border-rose-700/80 hover:border-rose-600'
                          : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {/* Left: Email Details & Agency */}
                      <div className="flex items-start space-x-3">
                        {/* Status Icon Indicator */}
                        <div className="mt-0.5">
                          {job.status === 'Delivered' && (
                            <div className="w-7 h-7 rounded-lg bg-emerald-950 border border-emerald-600 flex items-center justify-center text-emerald-400">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          )}
                          {job.status === 'Sending' && (
                            <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-500 flex items-center justify-center text-cyan-400">
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            </div>
                          )}
                          {job.status === 'Pending' && (
                            <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-amber-400">
                              <Clock className="w-4 h-4" />
                            </div>
                          )}
                          {job.status === 'Failed' && (
                            <div className="w-7 h-7 rounded-lg bg-rose-950 border border-rose-600 flex items-center justify-center text-rose-400">
                              <AlertCircle className="w-4 h-4" />
                            </div>
                          )}
                        </div>

                        {/* Email Info */}
                        <div className="space-y-0.5">
                          <div className="flex items-center space-x-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-white">
                              {job.email}
                            </span>
                            <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold border ${
                              job.priority === 'CRITICAL'
                                ? 'bg-red-950 text-red-300 border-red-800'
                                : job.priority === 'HIGH'
                                ? 'bg-amber-950 text-amber-300 border-amber-800'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}>
                              {job.priority}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
                            <span>{job.agencyName || 'Emergency Node'}</span>
                            {job.workerId && (
                              <>
                                <span>•</span>
                                <span className="text-cyan-400 flex items-center space-x-1">
                                  <Cpu className="w-3 h-3" />
                                  <span>{job.workerId}</span>
                                </span>
                              </>
                            )}
                            {job.completedAt && (
                              <>
                                <span>•</span>
                                <span className="text-emerald-400">Delivered at {job.completedAt} ({job.latencyMs}ms)</span>
                              </>
                            )}
                            {job.errorMessage && (
                              <>
                                <span>•</span>
                                <span className="text-rose-400 font-bold">{job.errorMessage}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Dynamic Visual Status Indicator Badge */}
                      <div className="flex items-center space-x-3 self-end sm:self-center">
                        {job.status === 'Sending' && (
                          <div className="w-24 sm:w-28 space-y-1">
                            <div className="flex justify-between text-[10px] font-mono text-cyan-300">
                              <span>Dispatching</span>
                              <span>{job.progressPct}%</span>
                            </div>
                            <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-cyan-800">
                              <div 
                                className="h-full bg-cyan-400 transition-all duration-200"
                                style={{ width: `${job.progressPct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {/* Status Badges */}
                        <div>
                          {job.status === 'Delivered' && (
                            <span className="inline-flex items-center space-x-1 bg-emerald-950/90 text-emerald-300 border border-emerald-600 px-2.5 py-1 rounded-lg text-xs font-mono font-bold shadow-sm">
                              <Check className="w-3.5 h-3.5" />
                              <span>Delivered</span>
                            </span>
                          )}
                          {job.status === 'Sending' && (
                            <span className="inline-flex items-center space-x-1.5 bg-cyan-950 text-cyan-300 border border-cyan-500 px-2.5 py-1 rounded-lg text-xs font-mono font-bold shadow-sm">
                              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                              <span>Sending</span>
                            </span>
                          )}
                          {job.status === 'Pending' && (
                            <span className="inline-flex items-center space-x-1 bg-slate-800/90 text-amber-300 border border-amber-800/80 px-2.5 py-1 rounded-lg text-xs font-mono font-bold shadow-sm">
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              <span>Pending</span>
                            </span>
                          )}
                          {job.status === 'Failed' && (
                            <div className="flex items-center space-x-1.5">
                              <span className="inline-flex items-center space-x-1 bg-rose-950/90 text-rose-300 border border-rose-600 px-2.5 py-1 rounded-lg text-xs font-mono font-bold shadow-sm">
                                <AlertCircle className="w-3.5 h-3.5" />
                                <span>Failed</span>
                              </span>
                              <button
                                onClick={() => handleRetrySingleJob(job.id)}
                                className="p-1 bg-rose-900 hover:bg-rose-800 text-rose-100 border border-rose-500 rounded text-[10px] font-mono flex items-center space-x-0.5 cursor-pointer"
                                title="Retry delivery for this email"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Retry</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* ========================================================================= */}
          {/* 5. REAL-TIME DISPATCH AUDIT LOG (BOTTOM SECTION)                          */}
          {/* ========================================================================= */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="p-1.5 rounded-lg bg-cyan-950/80 border border-cyan-800 text-cyan-400">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white font-sans flex items-center space-x-2">
                    <span>Real-Time Dispatch Audit Log</span>
                    <span className="text-[10px] font-mono bg-slate-800 text-cyan-300 px-2 py-0.5 rounded border border-slate-700">
                      {auditLogs.length} Records
                    </span>
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono">
                    Cryptographic audit trail of all emergency alerts, recipient arrays, and dispatch timestamps
                  </p>
                </div>
              </div>

              {/* Filter & Actions */}
              <div className="flex items-center space-x-2 flex-wrap">
                <div className="flex items-center bg-slate-900 rounded-lg p-0.5 border border-slate-800 text-[11px] font-mono">
                  <button
                    onClick={() => setAuditFilter('ALL')}
                    className={`px-2.5 py-1 rounded cursor-pointer transition ${
                      auditFilter === 'ALL' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    All ({auditLogs.length})
                  </button>
                  <button
                    onClick={() => setAuditFilter('SENT')}
                    className={`px-2.5 py-1 rounded cursor-pointer transition ${
                      auditFilter === 'SENT' ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Sent
                  </button>
                  <button
                    onClick={() => setAuditFilter('ACKNOWLEDGED')}
                    className={`px-2.5 py-1 rounded cursor-pointer transition ${
                      auditFilter === 'ACKNOWLEDGED' ? 'bg-purple-950 text-purple-300 font-bold border border-purple-800' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Ack
                  </button>
                </div>

                {auditLogs.length > 0 && (
                  <button
                    onClick={handleClearAuditLogs}
                    className="p-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 border border-slate-800 rounded-lg text-[11px] font-mono flex items-center space-x-1 cursor-pointer transition"
                    title="Clear Audit History"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Clear</span>
                  </button>
                )}
              </div>
            </div>

            {/* Audit Log Stream Table */}
            {filteredAuditLogs.length === 0 ? (
              <div className="p-8 text-center bg-slate-900/40 rounded-xl border border-dashed border-slate-800 text-slate-500 text-xs font-mono">
                No dispatch audit records matching the current filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[11px] font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-[10px] uppercase">
                      <th className="py-2.5 px-3">Log ID</th>
                      <th className="py-2.5 px-3">Timestamp</th>
                      <th className="py-2.5 px-3">Target Sector</th>
                      <th className="py-2.5 px-3">Recipients</th>
                      <th className="py-2.5 px-3">Channel</th>
                      <th className="py-2.5 px-3">Latency</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {filteredAuditLogs.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-900/60 transition">
                        <td className="py-2.5 px-3 font-bold text-cyan-300">
                          {entry.id}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300 flex items-center space-x-1.5">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{entry.timestamp}</span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="font-sans font-bold text-white text-xs">
                            {entry.zone}
                          </span>
                          <span className="block text-[10px] text-amber-400">
                            {entry.stage} Level
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="flex items-center space-x-1">
                            <span className="bg-purple-950 text-purple-300 border border-purple-800 px-1.5 py-0.2 rounded font-bold">
                              {entry.recipientsCount} Nodes
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[200px]" title={entry.recipientsList.join(', ')}>
                            {entry.primaryRecipient}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-slate-300">
                            {entry.channel}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">
                          {entry.latencyMs} ms
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                            entry.status === 'ACKNOWLEDGED'
                              ? 'bg-purple-950/80 text-purple-300 border-purple-700'
                              : entry.status === 'DELIVERED' || entry.status === 'SENT'
                              ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
                              : 'bg-amber-950/80 text-amber-300 border-amber-700'
                          }`}>
                            <CheckCheck className="w-3 h-3" />
                            <span>{entry.status}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
