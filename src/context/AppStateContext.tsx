import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export interface AppSettings {
  speechRate: number;
  speechPitch: number;
  autoSpeak: boolean;
  mirrorCamera: boolean;
  showSkeleton: boolean;
  highContrast: boolean;
  largeText: boolean;
}

export interface ConsultationDialogueEntry {
  speaker: 'patient' | 'doctor';
  textBn: string;
  textEn: string;
  tokens?: string[];
  timestamp: string;
}

export interface ConsultationRecord {
  id: string;
  patientId: string;
  date: string;
  time: string;
  duration: string;
  phrasesCount: number;
  department: string;
  status: 'Completed' | 'Triage In Progress' | 'Urgent Review';
  dialogue: ConsultationDialogueEntry[];
}

export interface DeskHandoffPayload {
  sender: 'doctor' | 'patient';
  bengaliText: string;
  englishText: string;
  department: string;
  urgency?: 'Normal' | 'Urgent Alert';
  glossTokens?: string[];
  timestamp?: number;
}

export interface TranslatorHandoffPayload {
  labelBn: string;
  glossEn: string;
  timestamp: number;
}

const SETTINGS_STORAGE_KEY = 'bhasha_drishti_settings_v1';
const SESSIONS_STORAGE_KEY = 'bhasha_drishti_sessions_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  speechRate: 0.95,
  speechPitch: 1.0,
  autoSpeak: true,
  mirrorCamera: true,
  showSkeleton: true,
  highContrast: false,
  largeText: false,
};

export const INITIAL_SESSIONS: ConsultationRecord[] = [
  {
    id: 'SES-2026-8921',
    patientId: 'PT-BDSL-8921',
    date: '19 November 2026',
    time: '10:14 AM',
    duration: '4m 32s',
    phrasesCount: 5,
    department: 'General Medicine / Neurology',
    status: 'Completed',
    dialogue: [
      {
        speaker: 'patient',
        textBn: 'আমার প্রচণ্ড মাথা ব্যথা করছে, আমি ডাক্তার দেখাতে চাই।',
        textEn: 'I have a severe headache, I want to see a doctor.',
        tokens: ['আমি', 'মাথা', 'ব্যথা'],
        timestamp: '10:14 AM',
      },
      {
        speaker: 'doctor',
        textBn: 'আপনার অ্যাপয়েন্টমেন্ট নম্বর কত?',
        textEn: 'What is your appointment number?',
        timestamp: '10:15 AM',
      },
      {
        speaker: 'patient',
        textBn: 'আমার নম্বর ৪২, অনুগ্রহ করে প্রেসার পরীক্ষা করুন।',
        textEn: 'My number is 42, please check my blood pressure.',
        tokens: ['নম্বর', 'রক্তচাপ', 'পরীক্ষা'],
        timestamp: '10:16 AM',
      },
      {
        speaker: 'doctor',
        textBn: 'অনুগ্রহ করে চেয়ারে সোজা হয়ে বসুন, আমি আপনার রক্তচাপ মেপে দেব।',
        textEn: 'Please sit upright in the chair; I will check your blood pressure.',
        timestamp: '10:17 AM',
      },
      {
        speaker: 'patient',
        textBn: 'আপনাকে অসংখ্য ধন্যবাদ, আমি এখন আগের চেয়ে ভালো বোধ করছি।',
        textEn: 'Thank you very much, I feel much better than before.',
        tokens: ['ধন্যবাদ', 'ভালো'],
        timestamp: '10:18 AM',
      },
    ],
  },
  {
    id: 'SES-2026-8920',
    patientId: 'PT-BDSL-8920',
    date: '19 November 2026',
    time: '09:42 AM',
    duration: '2m 15s',
    phrasesCount: 2,
    department: 'Emergency Triage & ICU',
    status: 'Urgent Review',
    dialogue: [
      {
        speaker: 'patient',
        textBn: 'জরুরি সাহায্য প্রয়োজন! রোগীর তীব্র শ্বাসকষ্ট হচ্ছে।',
        textEn: 'Emergency assistance required! Patient is experiencing severe respiratory distress.',
        tokens: ['জরুরি', 'সাহায্য', 'শ্বাসকষ্ট'],
        timestamp: '09:42 AM',
      },
      {
        speaker: 'doctor',
        textBn: 'জরুরি অক্সিজেন মাস্ক পরিয়ে দিন এবং ইসিজি মনিটর চালু করুন।',
        textEn: 'Administer emergency oxygen mask immediately and initiate ECG monitor.',
        timestamp: '09:43 AM',
      },
    ],
  },
  {
    id: 'SES-2026-8919',
    patientId: 'PT-BDSL-8919',
    date: '18 November 2026',
    time: '04:15 PM',
    duration: '6m 10s',
    phrasesCount: 2,
    department: 'Hospital Pharmacy',
    status: 'Completed',
    dialogue: [
      {
        speaker: 'patient',
        textBn: 'আমি এই ওষুধটি কখন এবং কীভাবে খাবো?',
        textEn: 'When and how should I take this medication?',
        tokens: ['ওষুধ', 'কখন', 'খাবো'],
        timestamp: '04:15 PM',
      },
      {
        speaker: 'doctor',
        textBn: 'এই ট্যাবলেটটি প্রতিদিন সকালে ও রাতে ভরা পেটে খাবেন।',
        textEn: 'Take this tablet twice daily, morning and night, after meals.',
        timestamp: '04:16 PM',
      },
    ],
  },
  {
    id: 'SES-2026-8918',
    patientId: 'PT-BDSL-8918',
    date: '18 November 2026',
    time: '02:30 PM',
    duration: '3m 45s',
    phrasesCount: 2,
    department: 'Diagnostic & Nursing Station',
    status: 'Completed',
    dialogue: [
      {
        speaker: 'patient',
        textBn: 'দয়া করে আমার রক্তচাপ পরীক্ষা করুন।',
        textEn: 'Please check my blood pressure.',
        tokens: ['রক্তচাপ', 'পরীক্ষা'],
        timestamp: '02:30 PM',
      },
      {
        speaker: 'doctor',
        textBn: 'আপনার রক্তচাপ স্বাভাবিক: ১২০/৮০ mmHg।',
        textEn: 'Your blood pressure is normal: 120/80 mmHg.',
        timestamp: '02:32 PM',
      },
    ],
  },
];

interface AppStateContextType {
  settings: AppSettings;
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetSettings: () => void;
  sessions: ConsultationRecord[];
  logDialogueEntry: (entry: {
    speaker: 'patient' | 'doctor';
    textBn: string;
    textEn: string;
    department: string;
    urgency?: 'Normal' | 'Urgent Alert';
    tokens?: string[];
  }) => void;
  deleteSession: (id: string) => void;
  resetSessions: () => void;
  deskHandoff: DeskHandoffPayload | null;
  sendToDesk: (payload: Omit<DeskHandoffPayload, 'timestamp'>) => void;
  consumeDeskHandoff: () => void;
  translatorHandoff: TranslatorHandoffPayload | null;
  sendToTranslator: (labelBn: string, glossEn: string) => void;
  consumeTranslatorHandoff: () => void;
  apiHealth: {
    checked: boolean;
    modelLoaded: boolean;
    provider: string;
    geminiModel: string;
  };
  refreshApiHealth: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadSessions(): ConsultationRecord[] {
  if (typeof window === 'undefined') return INITIAL_SESSIONS;
  try {
    const raw = localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return INITIAL_SESSIONS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_SESSIONS;
  } catch {
    return INITIAL_SESSIONS;
  }
}

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [sessions, setSessions] = useState<ConsultationRecord[]>(loadSessions);
  const [deskHandoff, setDeskHandoff] = useState<DeskHandoffPayload | null>(null);
  const [translatorHandoff, setTranslatorHandoff] = useState<TranslatorHandoffPayload | null>(null);
  const [apiHealth, setApiHealth] = useState({
    checked: false,
    modelLoaded: false,
    provider: 'checking',
    geminiModel: 'gemini-3.5-flash-lite',
  });

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {}
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(sessions));
    } catch {}
  }, [sessions]);

  const refreshApiHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/health', { method: 'GET' });
      if (!res.ok) {
        setApiHealth({
          checked: true,
          modelLoaded: false,
          provider: 'offline',
          geminiModel: 'gemini-3.5-flash-lite',
        });
        return;
      }
      const data = await res.json();
      setApiHealth({
        checked: true,
        modelLoaded: Boolean(data?.model_loaded),
        provider: String(data?.active_provider || 'unconfigured'),
        geminiModel: String(data?.gemini_model || 'gemini-3.5-flash-lite'),
      });
    } catch {
      setApiHealth({
        checked: true,
        modelLoaded: false,
        provider: 'offline',
        geminiModel: 'gemini-3.5-flash-lite',
      });
    }
  }, []);

  useEffect(() => {
    refreshApiHealth();
  }, [refreshApiHealth]);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.removeItem(SETTINGS_STORAGE_KEY);
    } catch {}
  }, []);

  const logDialogueEntry = useCallback(
    (entry: {
      speaker: 'patient' | 'doctor';
      textBn: string;
      textEn: string;
      department: string;
      urgency?: 'Normal' | 'Urgent Alert';
      tokens?: string[];
    }) => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const dateStr = now.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });

      const dialogueItem: ConsultationDialogueEntry = {
        speaker: entry.speaker,
        textBn: entry.textBn,
        textEn: entry.textEn,
        tokens: entry.tokens,
        timestamp: timeStr,
      };

      setSessions((prev) => {
        const activeLiveId = 'SES-LIVE-CURRENT';
        const existingIdx = prev.findIndex((s) => s.id === activeLiveId);
        if (existingIdx >= 0) {
          const existing = prev[existingIdx];
          const updated: ConsultationRecord = {
            ...existing,
            time: timeStr,
            department: entry.department || existing.department,
            phrasesCount: existing.dialogue.length + 1,
            status: entry.urgency === 'Urgent Alert' ? 'Urgent Review' : existing.status,
            dialogue: [...existing.dialogue, dialogueItem],
          };
          const clone = [...prev];
          clone[existingIdx] = updated;
          return clone;
        }
        const newSession: ConsultationRecord = {
          id: activeLiveId,
          patientId: 'PT-BDSL-LIVE',
          date: dateStr,
          time: timeStr,
          duration: 'Live',
          phrasesCount: 1,
          department: entry.department || 'SmartHospital Desk',
          status: entry.urgency === 'Urgent Alert' ? 'Urgent Review' : 'Triage In Progress',
          dialogue: [dialogueItem],
        };
        return [newSession, ...prev];
      });
    },
    []
  );

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const resetSessions = useCallback(() => {
    setSessions(INITIAL_SESSIONS);
    try {
      localStorage.removeItem(SESSIONS_STORAGE_KEY);
    } catch {}
  }, []);

  const sendToDesk = useCallback((payload: Omit<DeskHandoffPayload, 'timestamp'>) => {
    setDeskHandoff({ ...payload, timestamp: Date.now() });
  }, []);

  const consumeDeskHandoff = useCallback(() => {
    setDeskHandoff(null);
  }, []);

  const sendToTranslator = useCallback((labelBn: string, glossEn: string) => {
    setTranslatorHandoff({ labelBn, glossEn, timestamp: Date.now() });
  }, []);

  const consumeTranslatorHandoff = useCallback(() => {
    setTranslatorHandoff(null);
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        sessions,
        logDialogueEntry,
        deleteSession,
        resetSessions,
        deskHandoff,
        sendToDesk,
        consumeDeskHandoff,
        translatorHandoff,
        sendToTranslator,
        consumeTranslatorHandoff,
        apiHealth,
        refreshApiHealth,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return ctx;
};
