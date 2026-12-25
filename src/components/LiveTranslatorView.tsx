import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Camera, CameraOff, Volume2, Copy, Check, RotateCcw, AlertTriangle, 
  Sparkles, Layers, Clock, Activity, ChevronDown, ChevronUp,
  Brain, Wind, Pill, HeartPulse, HeartHandshake, ShieldQuestion,
  ScanLine, Send, Radio, Loader2, Info
} from 'lucide-react';
import { SAMPLE_GESTURE_PRESETS, GesturePreset } from '../data/bdslLexicon';
import { UniversalSpeechEngine } from '../utils/audioPlayer';
import { useLanguage } from '../context/LanguageContext';
import { useAppState } from '../context/AppStateContext';
import { AppView } from './NavigationSidebar';

interface LivePredictionAlternative {
  class_id: string;
  label_bn: string;
  gloss: string;
  confidence: number;
}

interface LivePredictionResponse {
  status: 'recognized' | 'unknown' | 'unconfigured' | 'error';
  prediction?: {
    class_id: string;
    gloss: string;
    label_bn: string;
    reconstructed_bn: string;
    reconstructed_en: string;
    confidence: number;
    urgency: 'Normal' | 'Urgent Alert';
    department: string;
    hand_description_bn: string;
  } | null;
  confidence?: number;
  threshold?: number;
  alternatives?: LivePredictionAlternative[];
  hand_description_bn?: string;
  message_bn?: string;
  message_en?: string;
  error?: string;
  provider?: string;
  model_used?: string;
  model_version?: string;
  latency_ms?: number;
  privacy_note?: string;
}

export interface LiveTranslatorViewProps {
  onNavigate?: (view: AppView) => void;
}

export const LiveTranslatorView: React.FC<LiveTranslatorViewProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();
  const {
    settings,
    translatorHandoff,
    consumeTranslatorHandoff,
    sendToDesk,
    logDialogueEntry,
    apiHealth,
  } = useAppState();

  // Camera & Simulator State
  const [useWebcam, setUseWebcam] = useState<boolean>(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<GesturePreset>(SAMPLE_GESTURE_PRESETS[0]);
  const [copied, setCopied] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [fps, setFps] = useState<number>(30);
  const [showTelemetryDetails, setShowTelemetryDetails] = useState<boolean>(false);

  // Dictionary Handoff Banner
  const [practiceSign, setPracticeSign] = useState<{ labelBn: string; glossEn: string } | null>(null);

  // Live AI Vision Scan State
  const [analysisMode, setAnalysisMode] = useState<'simulator' | 'live_ai'>('simulator');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [autoScanEnabled, setAutoScanEnabled] = useState<boolean>(false);
  const [liveResult, setLiveResult] = useState<LivePredictionResponse | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const gestureStepRef = useRef<number>(0);

  // Refs to keep the 60fps canvas animation loop stable without restarting
  const useWebcamRef = useRef<boolean>(useWebcam);
  const activePresetRef = useRef<GesturePreset>(activePreset);
  const mirrorCameraRef = useRef<boolean>(settings.mirrorCamera);
  const showSkeletonRef = useRef<boolean>(settings.showSkeleton);
  const fpsRef = useRef<number>(fps);
  const isAnalyzingRef = useRef<boolean>(isAnalyzing);

  useEffect(() => { useWebcamRef.current = useWebcam; }, [useWebcam]);
  useEffect(() => { activePresetRef.current = activePreset; }, [activePreset]);
  useEffect(() => { mirrorCameraRef.current = settings.mirrorCamera; }, [settings.mirrorCamera]);
  useEffect(() => { showSkeletonRef.current = settings.showSkeleton; }, [settings.showSkeleton]);
  useEffect(() => { fpsRef.current = fps; }, [fps]);
  useEffect(() => { isAnalyzingRef.current = isAnalyzing; }, [isAnalyzing]);

  // 100% Reliable Native Bengali Voice Playback honoring user Settings
  const handlePlaySpeech = useCallback((text: string, force = false) => {
    if (!force && !settings.autoSpeak) return;
    if (!text) return;
    UniversalSpeechEngine.speak(
      text,
      'bn',
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      { rate: settings.speechRate, pitch: settings.speechPitch }
    );
  }, [settings.autoSpeak, settings.speechRate, settings.speechPitch]);

  // Consume Sign Dictionary Handoff
  useEffect(() => {
    if (!translatorHandoff) return;
    const { labelBn, glossEn } = translatorHandoff;
    setPracticeSign({ labelBn, glossEn });
    setAnalysisMode('simulator');

    const normalizedGloss = glossEn.toLowerCase();
    const matchedPreset = SAMPLE_GESTURE_PRESETS.find((preset) => {
      if (preset.id === 'preset_unknown') return false;
      const tokensMatch = preset.tokens.some(
        (tk) => tk.includes(labelBn) || labelBn.includes(tk)
      );
      const titleMatch =
        preset.titleEn.toLowerCase().includes(normalizedGloss) ||
        normalizedGloss.includes(preset.titleEn.toLowerCase().split(' ')[0]) ||
        preset.reconstructedBn.includes(labelBn);
      return tokensMatch || titleMatch;
    });

    if (matchedPreset) {
      setActivePreset(matchedPreset);
      gestureStepRef.current = 0;
    }

    consumeTranslatorHandoff();
  }, [translatorHandoff, consumeTranslatorHandoff]);

  // WebRTC Webcam Stream handling
  useEffect(() => {
    let stream: MediaStream | null = null;

    if (useWebcam) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setWebcamError(t(
          'এই ব্রাউজারে ক্যামেরা API সাপোর্ট করে না। সিমুলেটেড ক্লিনিক্যাল অ্যাভাটার সক্রিয় করা হয়েছে।',
          'Camera API is not supported in this browser. Simulated clinical 3D avatar active.'
        ));
        setUseWebcam(false);
        return;
      }

      navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      })
      .then(s => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play().catch(() => {});
        }
        setWebcamError(null);
        setLiveError(null);
      })
      .catch(err => {
        console.warn('Webcam permission error:', err);
        setWebcamError(t(
          'ক্যামেরা অ্যাক্সেস পাওয়া যায়নি। সিমুলেটেড ক্লিনিক্যাল অ্যাভাটার সক্রিয় করা হয়েছে।',
          'Camera access unavailable. Realistic clinical 3D avatar active.'
        ));
        setUseWebcam(false);
        setAutoScanEnabled(false);
      });
    } else {
      setAutoScanEnabled(false);
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [useWebcam, t]);

  // Capture current webcam frame in ephemeral RAM & send to /api/predict
  const handleScanFrame = useCallback(async () => {
    if (isAnalyzingRef.current) return;
    const video = videoRef.current;
    if (!useWebcamRef.current || !video || video.readyState < 2 || video.videoWidth === 0) {
      setLiveError(t(
        'স্ক্যান করার আগে অনুগ্রহ করে ক্যামেরা চালু করুন এবং ভিডিও লোড হওয়া পর্যন্ত অপেক্ষা করুন।',
        'Please start the camera and wait for the video feed before scanning.'
      ));
      return;
    }

    setIsAnalyzing(true);
    setLiveError(null);
    setAnalysisMode('live_ai');

    try {
      // Resize frame to max 512px width for fast upload & ephemeral RAM-only processing
      const targetWidth = Math.min(512, video.videoWidth);
      const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth);

      if (!captureCanvasRef.current) {
        captureCanvasRef.current = document.createElement('canvas');
      }
      const offscreen = captureCanvasRef.current;
      offscreen.width = targetWidth;
      offscreen.height = targetHeight;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) {
        throw new Error('Could not initialize frame capture context.');
      }

      offCtx.save();
      if (mirrorCameraRef.current) {
        offCtx.translate(targetWidth, 0);
        offCtx.scale(-1, 1);
      }
      offCtx.drawImage(video, 0, 0, targetWidth, targetHeight);
      offCtx.restore();

      const dataUrl = offscreen.toDataURL('image/jpeg', 0.72);

      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: dataUrl }),
      });

      let payload: LivePredictionResponse;
      try {
        payload = await response.json();
      } catch {
        throw new Error(t('সার্ভার থেকে সঠিক JSON উত্তর পাওয়া যায়নি।', 'Invalid response received from AI server.'));
      }

      if (!response.ok) {
        setLiveResult(null);
        setAutoScanEnabled(false);
        if (response.status === 503 || payload.status === 'unconfigured') {
          setLiveError(
            language === 'bn'
              ? (payload.message_bn || 'লাইভ AI বিশ্লেষণের জন্য Vercel Environment Variables-এ GEMINI_API_KEY সেট করুন।')
              : (payload.error || 'GEMINI_API_KEY is not configured on the server. Add it in Vercel Environment Variables.')
          );
        } else {
          setLiveError(
            language === 'bn'
              ? (payload.message_bn || payload.error || 'AI বিশ্লেষণ ব্যর্থ হয়েছে।')
              : (payload.error || payload.message_bn || 'AI vision analysis failed.')
          );
        }
        return;
      }

      setLiveResult(payload);

      if (payload.status === 'recognized' && payload.prediction) {
        const pred = payload.prediction;
        logDialogueEntry({
          speaker: 'patient',
          textBn: pred.reconstructed_bn,
          textEn: pred.reconstructed_en,
          department: pred.department,
          urgency: pred.urgency,
          tokens: [pred.label_bn],
        });
        if (settings.autoSpeak) {
          handlePlaySpeech(pred.reconstructed_bn, false);
        }
      }
    } catch (err: any) {
      setLiveResult(null);
      setLiveError(
        err?.message || t(
          'AI সার্ভারের সাথে সংযোগ করা যায়নি। ডেমো সিমুলেটর দিয়ে পরীক্ষা চালু রাখতে পারেন।',
          'Could not reach AI inference server. You can continue testing with the Demo Simulator.'
        )
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [handlePlaySpeech, language, logDialogueEntry, settings.autoSpeak, t]);

  // Optional Auto-Scan interval (every 4 seconds while webcam & auto-scan enabled)
  useEffect(() => {
    if (!useWebcam || !autoScanEnabled) return;
    const timer = window.setInterval(() => {
      if (!isAnalyzingRef.current) {
        handleScanFrame();
      }
    }, 4000);
    return () => window.clearInterval(timer);
  }, [useWebcam, autoScanEnabled, handleScanFrame]);

  // Handle Preset Selection & Optional Auto Audio Playback
  const handleSelectPreset = (preset: GesturePreset) => {
    setAnalysisMode('simulator');
    setLiveError(null);
    setActivePreset(preset);
    gestureStepRef.current = 0;
    if (settings.autoSpeak) {
      handlePlaySpeech(preset.reconstructedBn, false);
    }
  };

  // Current active display translation derived honestly from live AI vs simulator preset
  const isLiveMode = analysisMode === 'live_ai' && (liveResult !== null || isAnalyzing || liveError !== null);
  const activeTranslation = (() => {
    if (isLiveMode && liveResult?.status === 'recognized' && liveResult.prediction) {
      const p = liveResult.prediction;
      return {
        source: 'live_ai' as const,
        status: 'recognized' as const,
        tokens: [p.label_bn],
        reconstructedBn: p.reconstructed_bn,
        reconstructedEn: p.reconstructed_en,
        urgency: p.urgency,
        department: p.department,
        confidencePct: Math.round(p.confidence * 100),
        latencyMs: liveResult.latency_ms ?? 0,
        handDescriptionBn: p.hand_description_bn,
        modelUsed: liveResult.model_used || apiHealth.geminiModel,
      };
    }
    if (isLiveMode && liveResult?.status === 'unknown') {
      return {
        source: 'live_ai' as const,
        status: 'unknown' as const,
        tokens: [] as string[],
        reconstructedBn: liveResult.message_bn || t(
          'নিশ্চিতভাবে সাইন শনাক্ত করা যায়নি। অনুগ্রহ করে হাত স্পষ্টভাবে ক্যামেরার সামনে রেখে আবার চেষ্টা করুন।',
          'Sign could not be identified with certainty. Please hold your hand clearly in frame and try again.'
        ),
        reconstructedEn: liveResult.message_en || 'Sign abstained due to confidence below 80% threshold.',
        urgency: 'Normal' as const,
        department: 'Triage Review',
        confidencePct: Math.round((liveResult.confidence ?? 0) * 100),
        latencyMs: liveResult.latency_ms ?? 0,
        handDescriptionBn: liveResult.hand_description_bn || '',
        modelUsed: liveResult.model_used || apiHealth.geminiModel,
      };
    }
    const simLatency =
      activePreset.latencyBreakdown.mediapipe +
      activePreset.latencyBreakdown.bilstm +
      activePreset.latencyBreakdown.rag +
      activePreset.latencyBreakdown.tts;
    return {
      source: 'simulator' as const,
      status: activePreset.id === 'preset_unknown' ? ('unknown' as const) : ('recognized' as const),
      tokens: activePreset.tokens,
      reconstructedBn: activePreset.reconstructedBn,
      reconstructedEn: activePreset.reconstructedEn,
      urgency: activePreset.urgency,
      department: activePreset.department,
      confidencePct: activePreset.confidence,
      latencyMs: simLatency,
      handDescriptionBn: '',
      modelUsed: 'BdSLW60 Simulator',
    };
  })();

  const handleCopy = () => {
    const text = activeTranslation.reconstructedBn;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        })
        .catch(() => {
          fallbackCopy(text);
        });
    } else {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text: string) => {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable in this context
    }
  };

  const handleSendToDesk = () => {
    sendToDesk({
      sender: 'patient',
      bengaliText: activeTranslation.reconstructedBn,
      englishText: activeTranslation.reconstructedEn,
      department: activeTranslation.department,
      urgency: activeTranslation.urgency,
      glossTokens: activeTranslation.tokens,
    });
    if (onNavigate) {
      onNavigate('desk');
    }
  };

  const handleReset = () => {
    UniversalSpeechEngine.stop();
    setIsSpeaking(false);
    setAutoScanEnabled(false);
    setLiveResult(null);
    setLiveError(null);
    setPracticeSign(null);
    setAnalysisMode('simulator');
    setActivePreset(SAMPLE_GESTURE_PRESETS[0]);
    gestureStepRef.current = 0;
  };

  // Realistic 3D Clinical Avatar Canvas Animation Loop (stable via refs)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let step = 0;
    let lastTime = performance.now();
    let frameCount = 0;

    const render = (now: number) => {
      frameCount++;
      if (now - lastTime >= 1000) {
        setFps(Math.round((frameCount * 1000) / (now - lastTime)));
        frameCount = 0;
        lastTime = now;
      }

      step += 0.04;
      gestureStepRef.current = step;

      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // 1. Draw Background
      const webcamActive = useWebcamRef.current;
      const currentPreset = activePresetRef.current;
      if (webcamActive && videoRef.current && videoRef.current.readyState >= 2) {
        ctx.save();
        if (mirrorCameraRef.current) {
          ctx.translate(width, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(videoRef.current, 0, 0, width, height);
        ctx.restore();
        // Subtle Royal Aurora vignette overlay
        ctx.save();
        const vig = ctx.createRadialGradient(width / 2, height / 2, width * 0.2, width / 2, height / 2, width * 0.6);
        vig.addColorStop(0, 'rgba(12, 7, 20, 0.08)');
        vig.addColorStop(1, 'rgba(12, 7, 20, 0.55)');
        ctx.fillStyle = vig;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      } else {
        // High-Fidelity Clinical Consultation Room in Black (#0B0B0B) & Crimson Red (#8B0D1A)
        const roomGrad = ctx.createLinearGradient(0, 0, 0, height);
        roomGrad.addColorStop(0, '#160E10'); // Deep charcoal/crimson ambient ceiling
        roomGrad.addColorStop(0.55, '#100C0E'); // Consultation wall
        roomGrad.addColorStop(0.82, '#0B0B0B'); // Clinical desk boundary
        roomGrad.addColorStop(1, '#070707'); // Floor
        ctx.fillStyle = roomGrad;
        ctx.fillRect(0, 0, width, height);

        // Soft Radial Crimson Backlight Behind Avatar
        const backGlow = ctx.createRadialGradient(width / 2, height * 0.36, 30, width / 2, height * 0.36, 260);
        backGlow.addColorStop(0, 'rgba(139, 13, 26, 0.25)'); // Crimson red #8B0D1A glow
        backGlow.addColorStop(0.45, 'rgba(43, 34, 37, 0.35)'); // Deep charcoal glow
        backGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = backGlow;
        ctx.fillRect(0, 0, width, height);

        // Architectural Hospital Wall Horizon
        ctx.strokeStyle = 'rgba(139, 13, 26, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, height * 0.78);
        ctx.lineTo(width, height * 0.78);
        ctx.stroke();

        // Medical Telemetry Monitor Glow in Top-Right Corner (Fixed, Clean, Non-Overlapping Layout)
        const monitorX = width - 156;
        const monitorY = 16;
        const monitorW = 140;
        const monitorH = 54;

        ctx.fillStyle = 'rgba(18, 14, 16, 0.95)';
        ctx.strokeStyle = 'rgba(139, 13, 26, 0.45)';
        ctx.lineWidth = 1;
        ctx.roundRect(monitorX, monitorY, monitorW, monitorH, 8);
        ctx.fill();
        ctx.stroke();

        // Monitor Header: ECG and Heart Rate
        ctx.fillStyle = '#C71B2F';
        ctx.font = '700 9px "JetBrains Mono"';
        ctx.fillText('ECG 78 BPM', monitorX + 10, monitorY + 14);

        // Monitor Confidence Score
        ctx.fillStyle = '#F5F2ED';
        ctx.font = '700 9px "JetBrains Mono"';
        ctx.fillText(`CONF: ${currentPreset.confidence}%`, monitorX + 76, monitorY + 14);

        // Animated ECG wave line
        ctx.strokeStyle = '#8B0D1A';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const ecgY = monitorY + 32;
        const startX = monitorX + 8;
        ctx.moveTo(startX, ecgY);
        for (let i = 0; i < 124; i += 8) {
          const phase = (step * 8 + i) % 64;
          let yOffset = 0;
          if (phase > 18 && phase < 24) yOffset = -10;
          else if (phase >= 24 && phase < 30) yOffset = 7;
          ctx.lineTo(startX + i, ecgY + yOffset);
        }
        ctx.stroke();

        // Monitor Subtitle
        ctx.fillStyle = '#D5CEC3';
        ctx.font = '600 8px "JetBrains Mono"';
        ctx.fillText(`Demo 3D Sim: Active (${fpsRef.current} FPS)`, monitorX + 10, monitorY + 47);
      }

      // 2. Realistic 3D Human Avatar Kinematics (only draw avatar when webcam is off)
      const cx = width / 2;
      const cy = height * 0.36;
      const gType = currentPreset.simulatedLandmarkType;

      // Natural breathing and postural micro-sway
      const breath = Math.sin(step * 2.8) * 3;
      const chestExpansion = Math.sin(step * 2.8) * 1.5;
      const microSwayX = Math.cos(step * 1.4) * 1.5;

      // Head position
      let headX = cx + microSwayX;
      let headY = cy - 42 + breath * 0.5;
      let headTilt = 0;

      // Shoulders with realistic anatomical span
      let leftShoulder = { x: cx - 96 + microSwayX * 0.3, y: cy + 46 + breath };
      let rightShoulder = { x: cx + 96 + microSwayX * 0.3, y: cy + 46 + breath };

      // Default resting arm positions
      let leftElbow = { x: cx - 118, y: cy + 128 };
      let rightElbow = { x: cx + 118, y: cy + 128 };
      let leftWrist = { x: cx - 88, y: cy + 185 };
      let rightWrist = { x: cx + 88, y: cy + 185 };

      // Gesture-Specific Articulation
      let facialEmotion = 'neutral';
      let leftHandPose = 'relaxed';
      let rightHandPose = 'relaxed';

      if (gType === 'head_pain') {
        facialEmotion = 'pain';
        headTilt = 0.08; // Head tilted in pain
        headX += 5;
        headY += 2;
        // Right hand touches temple with gentle pulsing
        const throb = Math.sin(step * 10) * 2;
        rightElbow = { x: cx + 105, y: cy + 62 };
        rightWrist = { x: headX + 44 + throb, y: headY - 10 + throb };
        rightHandPose = 'touching_temple';
        // Left hand rests lightly near lower torso
        leftElbow = { x: cx - 102, y: cy + 130 };
        leftWrist = { x: cx - 74, y: cy + 180 };
      } else if (gType === 'emergency_breath') {
        facialEmotion = 'distressed';
        // Rapid respiratory heave
        const heavyBreath = Math.sin(step * 7) * 6;
        headY += heavyBreath * 0.4;
        leftShoulder.y += heavyBreath * 0.8;
        rightShoulder.y += heavyBreath * 0.8;
        // Both hands clutching upper chest
        leftElbow = { x: cx - 80, y: cy + 110 };
        rightElbow = { x: cx + 80, y: cy + 110 };
        leftWrist = { x: cx - 34, y: cy + 66 + heavyBreath };
        rightWrist = { x: cx + 34, y: cy + 66 - heavyBreath * 0.4 };
        leftHandPose = 'clutching';
        rightHandPose = 'clutching';
      } else if (gType === 'medicine_time') {
        facialEmotion = 'inquiring';
        // Left hand holds open cupped palm forward
        leftElbow = { x: cx - 92, y: cy + 135 };
        leftWrist = { x: cx - 48, y: cy + 130 };
        leftHandPose = 'cup_palm';
        // Right hand brings pill toward mouth with rhythmic trajectory
        const pinchMotion = Math.sin(step * 3.5) * 10;
        rightElbow = { x: cx + 90, y: cy + 114 };
        rightWrist = { x: cx + 20, y: headY + 34 + pinchMotion };
        rightHandPose = 'pinch_pill';
      } else if (gType === 'bp_check') {
        facialEmotion = 'neutral';
        // Left arm held forward
        leftElbow = { x: cx - 110, y: cy + 130 };
        leftWrist = { x: cx - 78, y: cy + 170 };
        leftHandPose = 'open';
        // Right hand wrapped around left bicep
        const cuffFeel = Math.sin(step * 3.5) * 2;
        rightElbow = { x: cx + 22, y: cy + 132 };
        rightWrist = { x: cx - 94 + cuffFeel, y: cy + 70 + cuffFeel };
        rightHandPose = 'wrap_arm';
      } else if (gType === 'thank_you') {
        facialEmotion = 'smile';
        // Right hand moves smoothly forward from chin in standard BdSL "Dhonnobad"
        const sweep = Math.sin(step * 2.8) * 26;
        rightElbow = { x: cx + 92, y: cy + 120 };
        rightWrist = { x: cx + 28 + sweep, y: headY + 36 + sweep * 0.4 };
        rightHandPose = 'flat_salute';
        leftElbow = { x: cx - 115, y: cy + 134 };
        leftWrist = { x: cx - 78, y: cy + 185 };
      } else {
        // Noise / Unrecognized
        facialEmotion = 'confused';
        const jitter = (Math.random() - 0.5) * 14;
        leftWrist = { x: cx - 72 + jitter, y: cy + 142 + jitter };
        rightWrist = { x: cx + 72 + jitter, y: cy + 142 + jitter };
      }

      if (!webcamActive) {
        ctx.save();

        // ==========================================
        // 3. RENDER REALISTIC ANATOMICAL HUMAN CLINICAL SIGNER
        // ==========================================

      // A. Natural Human Torso (Curved Anatomical Form in Charcoal Obsidian & Crimson Accent)
      const torsoGrad = ctx.createLinearGradient(cx - 100, cy + 30, cx + 100, height);
      torsoGrad.addColorStop(0, '#5A0811'); // Deep Crimson Plum
      torsoGrad.addColorStop(0.35, '#2B1A1E');
      torsoGrad.addColorStop(0.7, '#1B1416');
      torsoGrad.addColorStop(1, '#0F0B0C');
      ctx.fillStyle = torsoGrad;

      // Realistic anatomical body contour with shoulders, armpits, and waist taper
      ctx.beginPath();
      // Start at left neck base
      ctx.moveTo(cx - 24, cy + 28 + breath * 0.6);
      // Left shoulder slope
      ctx.lineTo(leftShoulder.x, leftShoulder.y);
      // Left armpit contour
      ctx.quadraticCurveTo(cx - 80, cy + 90 + breath, cx - 72, cy + 160);
      // Left waist down to bottom
      ctx.quadraticCurveTo(cx - 70, height - 60, cx - 82, height);
      // Bottom edge
      ctx.lineTo(cx + 82, height);
      // Right waist up to armpit
      ctx.quadraticCurveTo(cx + 70, height - 60, cx + 72, cy + 160);
      // Right armpit contour
      ctx.quadraticCurveTo(cx + 80, cy + 90 + breath, rightShoulder.x, rightShoulder.y);
      // Right shoulder slope to right neck base
      ctx.lineTo(cx + 24, cy + 28 + breath * 0.6);
      ctx.closePath();
      ctx.fill();

      // Chest 3D Volumetric Lighting (Subtle pectoral/chest highlights in Crimson)
      const chestLight = ctx.createRadialGradient(cx, cy + 85 + breath, 10, cx, cy + 85 + breath, 90);
      chestLight.addColorStop(0, 'rgba(139, 13, 26, 0.2)');
      chestLight.addColorStop(0.6, 'rgba(18, 14, 16, 0.15)');
      chestLight.addColorStop(1, 'transparent');
      ctx.fillStyle = chestLight;
      ctx.fill();

      // Scrub V-Neck Collar with Elegant Crimson Trim (#8B0D1A)
      ctx.strokeStyle = '#8B0D1A';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 26, cy + 28 + breath * 0.6);
      ctx.lineTo(cx, cy + 78 + breath);
      ctx.lineTo(cx + 26, cy + 28 + breath * 0.6);
      ctx.stroke();

      // Dark Inner Shirt under V-neck
      ctx.fillStyle = '#110D0E';
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 30 + breath * 0.6);
      ctx.lineTo(cx, cy + 72 + breath);
      ctx.lineTo(cx + 22, cy + 30 + breath * 0.6);
      ctx.closePath();
      ctx.fill();

      // Scrub Left Chest Pocket with Doctor ID Badge
      const pocketX = leftShoulder.x + 32;
      const pocketY = cy + 90 + breath;
      ctx.fillStyle = '#22191C';
      ctx.strokeStyle = 'rgba(139, 13, 26, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.roundRect(pocketX, pocketY, 28, 34, 4);
      ctx.fill();
      ctx.stroke();

      // ID Card Photo & Hospital Details in Off-White & Crimson
      ctx.fillStyle = '#F5F2ED';
      ctx.fillRect(pocketX + 4, pocketY + 5, 20, 14);
      ctx.fillStyle = '#8B0D1A';
      ctx.fillRect(pocketX + 4, pocketY + 22, 20, 4);
      // Mini photo avatar on ID card
      ctx.fillStyle = '#3E2F58';
      ctx.beginPath();
      ctx.arc(pocketX + 14, pocketY + 11, 4, 0, Math.PI * 2);
      ctx.fill();

      // Realistic Stethoscope Draped Naturally Over Neck and Chest
      // Tubing curves naturally over both shoulders down to chest bell
      ctx.strokeStyle = '#160D20'; // Rubberized tubing
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      // Left tubing loop
      ctx.moveTo(cx - 22, cy + 32 + breath);
      ctx.quadraticCurveTo(cx - 48, cy + 75, cx - 12, cy + 138 + breath);
      // Right tubing loop
      ctx.moveTo(cx + 22, cy + 32 + breath);
      ctx.quadraticCurveTo(cx + 48, cy + 75, cx - 12, cy + 138 + breath);
      ctx.stroke();

      // Metallic Stethoscope Chest Piece / Bell
      ctx.fillStyle = '#94A3B8';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx - 12, cy + 142 + breath, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.arc(cx - 12, cy + 142 + breath, 4, 0, Math.PI * 2);
      ctx.fill();

      // B. Realistic 3D Anatomical Neck
      const neckGrad = ctx.createLinearGradient(cx - 20, headY + 20, cx + 20, cy + 35);
      neckGrad.addColorStop(0, '#F5D0B5'); // Natural warm skin
      neckGrad.addColorStop(0.5, '#E2AB8A');
      neckGrad.addColorStop(1, '#C88563'); // Soft shadow at clavicle
      ctx.fillStyle = neckGrad;

      ctx.beginPath();
      ctx.moveTo(headX - 17, headY + 26);
      ctx.lineTo(headX + 17, headY + 26);
      ctx.quadraticCurveTo(cx + 22, cy + 15, cx + 22, cy + 35 + breath * 0.6);
      ctx.lineTo(cx - 22, cy + 35 + breath * 0.6);
      ctx.quadraticCurveTo(cx - 22, cy + 15, headX - 17, headY + 26);
      ctx.closePath();
      ctx.fill();

      // Soft ambient shadow under chin
      ctx.fillStyle = 'rgba(150, 75, 45, 0.22)';
      ctx.beginPath();
      ctx.ellipse(headX, headY + 28, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // C. Realistic 3D Human Head Geometry
      ctx.save();
      ctx.translate(headX, headY);
      ctx.rotate(headTilt);

      // Anatomical Head Shape (Defined chin, jaw angle, cheekbones)
      const headGrad = ctx.createRadialGradient(-6, -10, 8, 0, 0, 55);
      headGrad.addColorStop(0, '#FDF0E6'); // Specular highlight on forehead
      headGrad.addColorStop(0.65, '#EBB998'); // Warm midtone
      headGrad.addColorStop(0.88, '#D3916E'); // Contour shadow
      headGrad.addColorStop(1, '#B06F4D'); // Ambient occlusion edge
      ctx.fillStyle = headGrad;

      ctx.beginPath();
      // Chin
      ctx.moveTo(0, 48);
      // Right jawline to ear
      ctx.quadraticCurveTo(24, 46, 36, 26);
      ctx.quadraticCurveTo(42, 6, 42, -12);
      // Top of cranium
      ctx.quadraticCurveTo(42, -50, 0, -50);
      // Left cranium to ear
      ctx.quadraticCurveTo(-42, -50, -42, -12);
      ctx.quadraticCurveTo(-42, 6, -36, 26);
      // Left jawline to chin
      ctx.quadraticCurveTo(-24, 46, 0, 48);
      ctx.closePath();
      ctx.fill();

      // Natural Human Ears with Realistic Cartilage
      const drawRealisticEar = (earX: number, isRight: boolean) => {
        ctx.fillStyle = '#E4A584';
        ctx.beginPath();
        ctx.ellipse(earX, 8, 7.5, 13, isRight ? 0.08 : -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#BA7555';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(earX + (isRight ? -2 : 2), 7, 3.5, 0, Math.PI * 2);
        ctx.stroke();
      };
      drawRealisticEar(-43, false);
      drawRealisticEar(43, true);

      // Natural Layered Modern Hairstyle (NOT a flat bowl cut!)
      const hairGrad = ctx.createLinearGradient(0, -55, 0, 10);
      hairGrad.addColorStop(0, '#2F1E3D');
      hairGrad.addColorStop(0.6, '#1E1228');
      hairGrad.addColorStop(1, '#140A1C');
      ctx.fillStyle = hairGrad;

      ctx.beginPath();
      // Top hair volume
      ctx.moveTo(-44, -14);
      ctx.bezierCurveTo(-48, -52, -20, -58, 0, -56);
      ctx.bezierCurveTo(24, -58, 48, -52, 44, -14);
      // Right sideburn
      ctx.lineTo(43, 6);
      ctx.lineTo(39, 4);
      // Natural textured bangs across forehead
      ctx.bezierCurveTo(34, -18, 18, -26, 4, -22);
      ctx.bezierCurveTo(-10, -26, -26, -18, -39, 4);
      // Left sideburn
      ctx.lineTo(-43, 6);
      ctx.closePath();
      ctx.fill();

      // Subtle hair texture strands with soft sheen
      ctx.strokeStyle = 'rgba(233, 69, 96, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, -36, 30, Math.PI * 0.9, Math.PI * 1.8);
      ctx.stroke();

      // Realistic Natural Eyebrows
      ctx.strokeStyle = '#321E15';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (facialEmotion === 'pain' || facialEmotion === 'distressed') {
        // Empathetically furrowed
        ctx.moveTo(-24, -9);
        ctx.quadraticCurveTo(-14, -15, -6, -12);
        ctx.moveTo(24, -9);
        ctx.quadraticCurveTo(14, -15, 6, -12);
      } else if (facialEmotion === 'smile') {
        // Gentle relaxed happy arch
        ctx.moveTo(-25, -13);
        ctx.quadraticCurveTo(-15, -18, -6, -14);
        ctx.moveTo(25, -13);
        ctx.quadraticCurveTo(15, -18, 6, -14);
      } else {
        // Balanced natural arch
        ctx.moveTo(-24, -11);
        ctx.quadraticCurveTo(-14, -16, -6, -13);
        ctx.moveTo(24, -11);
        ctx.quadraticCurveTo(14, -16, 6, -13);
      }
      ctx.stroke();

      // Realistic Almond Eyes with Blinking and Specular Catchlight
      const isBlinking = Math.sin(step * 0.75) > 0.96;
      if (isBlinking) {
        // Natural curved closed eyelid slit
        ctx.strokeStyle = '#5A3322';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-23, 0);
        ctx.quadraticCurveTo(-15, 3, -7, 0);
        ctx.moveTo(7, 0);
        ctx.quadraticCurveTo(15, 3, 23, 0);
        ctx.stroke();
      } else {
        // Sclera (Eye whites with subtle shadow)
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.ellipse(-15, -1, 7.5, 4.2, 0, 0, Math.PI * 2);
        ctx.ellipse(15, -1, 7.5, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Irises with radial depth
        const drawEye = (x: number) => {
          const irisGrad = ctx.createRadialGradient(x, -1, 1, x, -1, 4.2);
          irisGrad.addColorStop(0, '#38BDF8');
          irisGrad.addColorStop(0.7, '#0284C7');
          irisGrad.addColorStop(1, '#082F49');
          ctx.fillStyle = irisGrad;
          ctx.beginPath();
          ctx.arc(x, -1, 3.8, 0, Math.PI * 2);
          ctx.fill();

          // Black Pupil
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.arc(x, -1, 1.8, 0, Math.PI * 2);
          ctx.fill();

          // Specular Catchlight
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(x - 1, -2.2, 1, 0, Math.PI * 2);
          ctx.fill();
        };
        drawEye(-15);
        drawEye(15);

        // Upper Eyelash Contour
        ctx.strokeStyle = '#2B170F';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-23, -1);
        ctx.quadraticCurveTo(-15, -5.5, -7, -1);
        ctx.moveTo(7, -1);
        ctx.quadraticCurveTo(15, -5.5, 23, -1);
        ctx.stroke();
      }

      // Realistic 3D Nose Bridge & Contours
      ctx.strokeStyle = '#B36D4C';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(-1.5, 16);
      ctx.lineTo(3.5, 16);
      ctx.stroke();

      // Subtle Nostrils
      ctx.fillStyle = '#8B4E32';
      ctx.beginPath();
      ctx.arc(-3.5, 16.5, 1.2, 0, Math.PI * 2);
      ctx.arc(3.5, 16.5, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Realistic Mouth & Lips
      ctx.strokeStyle = '#B55248';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (facialEmotion === 'smile') {
        // Warm friendly smile
        ctx.arc(0, 24, 10, 0.15, Math.PI - 0.15);
      } else if (facialEmotion === 'pain') {
        // Tight, empathetic pain expression
        ctx.moveTo(-9, 30);
        ctx.lineTo(9, 30);
      } else if (facialEmotion === 'distressed') {
        // Slightly parted breathless lips
        ctx.ellipse(0, 30, 7, 3.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#6E251F';
        ctx.fill();
      } else {
        // Natural neutral lips with cupid's bow
        ctx.arc(0, 27, 8, 0.1, Math.PI - 0.1);
      }
      ctx.stroke();

      ctx.restore();

      // D. Realistic 3D Arms (Continuous Anatomical Form with Scrub Sleeves)
      const drawRealisticArm = (
        p1: { x: number; y: number }, 
        p2: { x: number; y: number }, 
        p3: { x: number; y: number }
      ) => {
        // Natural Skin Forearm (Elbow to Wrist)
        ctx.strokeStyle = '#DE9E7B';
        ctx.lineWidth = 16;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.stroke();

        // Forearm Subtle Muscle Shadow
        ctx.strokeStyle = 'rgba(156, 88, 57, 0.3)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p3.x, p3.y);
        ctx.stroke();

        // Upper Arm Skin (Under sleeve)
        ctx.strokeStyle = '#DE9E7B';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();

        // Medical Scrub Sleeve (Shoulder down to upper bicep)
        ctx.strokeStyle = '#3E2F58';
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        const sleeveEndX = p1.x + (p2.x - p1.x) * 0.58;
        const sleeveEndY = p1.y + (p2.y - p1.y) * 0.58;
        ctx.lineTo(sleeveEndX, sleeveEndY);
        ctx.stroke();

        // Clean sleeve hem line in Aurora Rose (#E94560)
        ctx.strokeStyle = '#E94560';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sleeveEndX, sleeveEndY, 12, 0, Math.PI * 2);
        ctx.stroke();
      };

      drawRealisticArm(leftShoulder, leftElbow, leftWrist);
      drawRealisticArm(rightShoulder, rightElbow, rightWrist);

      // E. Realistic Hands with Articulated 5 Fingers
      const drawRealisticHand = (wrist: { x: number; y: number }, pose: string, isRight: boolean) => {
        const factor = isRight ? 1 : -1;

        // Palm Flesh Base
        ctx.fillStyle = '#E6A888';
        ctx.beginPath();
        ctx.arc(wrist.x, wrist.y, 11, 0, Math.PI * 2);
        ctx.fill();

        // Five Articulated Fingers with Joint Shading
        for (let i = 0; i < 5; i++) {
          let baseAngle = -1.0 + i * 0.5;
          let fingerLength = i === 0 ? 16 : i === 2 ? 26 : 22;

          if (pose === 'touching_temple') {
            fingerLength = 20;
            baseAngle = -0.4 + i * 0.28;
          } else if (pose === 'pinch_pill') {
            if (i <= 1) {
              // Thumb and index pinched close
              fingerLength = 15;
              baseAngle = -0.15;
            }
          } else if (pose === 'flat_salute') {
            // Straight flat hand in BdSL "Dhonnobad"
            baseAngle = -0.6 + i * 0.22;
            fingerLength = 24;
          }

          const tipX = wrist.x + Math.sin(baseAngle * factor) * fingerLength;
          const tipY = wrist.y - Math.cos(baseAngle * factor) * fingerLength;

          ctx.strokeStyle = '#DE9E7B';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(wrist.x, wrist.y);
          ctx.lineTo(tipX, tipY);
          ctx.stroke();

          // Subtle knuckle highlight
          ctx.fillStyle = '#F2C8B0';
          ctx.beginPath();
          ctx.arc(wrist.x + (tipX - wrist.x) * 0.5, wrist.y + (tipY - wrist.y) * 0.5, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      drawRealisticHand(leftWrist, leftHandPose, false);
      drawRealisticHand(rightWrist, rightHandPose, true);

      ctx.restore();
      }

      // ==========================================
      // 4. HOLOGRAPHIC MEDIAPIPE 3D SKELETAL OVERLAY
      // ==========================================
      if (showSkeletonRef.current && !webcamActive) {
        // Delicate, translucent laser lines and glowing micro-nodes
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = 'rgba(233, 69, 96, 0.45)'; // Sleek translucent Aurora Rose
        ctx.beginPath();
        ctx.moveTo(leftShoulder.x, leftShoulder.y);
        ctx.lineTo(rightShoulder.x, rightShoulder.y);
        ctx.lineTo(rightElbow.x, rightElbow.y);
        ctx.lineTo(rightWrist.x, rightWrist.y);
        ctx.moveTo(leftShoulder.x, leftShoulder.y);
        ctx.lineTo(leftElbow.x, leftElbow.y);
        ctx.lineTo(leftWrist.x, leftWrist.y);
        ctx.stroke();

        // Keypoint Micro-Nodes
        const keypoints = [
          { x: headX, y: headY },
          leftShoulder, rightShoulder, leftElbow, rightElbow, leftWrist, rightWrist
        ];

        keypoints.forEach(pt => {
          // Glowing halo
          ctx.fillStyle = 'rgba(233, 69, 96, 0.35)';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
          ctx.fill();
          // Inner core in Crimson Red (#8B0D1A)
          ctx.fillStyle = '#8B0D1A';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#F5F2ED';
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Hand holographic tracking points in Crimson & Off-White spectrum
        const drawHoloHand = (wrist: { x: number; y: number }, isRight: boolean) => {
          const factor = isRight ? 1 : -1;
          const fingerColors = ['#8B0D1A', '#A81423', '#C71B2F', '#E0263C', '#F5F2ED'];

          for (let f = 0; f < 5; f++) {
            const angle = -0.85 + f * 0.42;
            const fingerLen = f === 0 ? 20 : f === 2 ? 32 : 26;

            ctx.strokeStyle = fingerColors[f];
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(wrist.x, wrist.y);

            let prevX = wrist.x;
            let prevY = wrist.y;

            for (let seg = 1; seg <= 4; seg++) {
              const segDist = (fingerLen / 4) * seg;
              const px = wrist.x + Math.sin(angle * factor) * segDist;
              const py = wrist.y - Math.cos(angle * factor) * segDist;
              ctx.lineTo(px, py);

              ctx.fillStyle = '#F5F2ED';
              ctx.fillRect(px - 1, py - 1, 2, 2);
              prevX = px;
              prevY = py;
            }
            ctx.stroke();

            // Luminous tip node
            ctx.fillStyle = fingerColors[f];
            ctx.beginPath();
            ctx.arc(prevX, prevY, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }
        };

        drawHoloHand(leftWrist, false);
        drawHoloHand(rightWrist, true);
      }

      // Live Camera Frame Guide Overlay when webcam is active
      if (webcamActive) {
        ctx.strokeStyle = isAnalyzingRef.current ? 'rgba(16, 185, 129, 0.85)' : 'rgba(233, 69, 96, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 8]);
        ctx.strokeRect(48, 56, width - 96, height - 96);
        ctx.setLineDash([]);
      }

      // Top-Left Clean HUD Badge (Glass Pill in Obsidian #0B0B0B & Crimson #8B0D1A)
      ctx.fillStyle = 'rgba(18, 14, 16, 0.9)';
      ctx.strokeStyle = webcamActive ? 'rgba(16, 185, 129, 0.5)' : 'rgba(139, 13, 26, 0.45)';
      ctx.lineWidth = 1;
      ctx.roundRect(16, 16, 260, 26, 6);
      ctx.fill();
      ctx.stroke();

      // Indicator Dot
      ctx.fillStyle = webcamActive ? '#10B981' : '#F59E0B';
      ctx.beginPath();
      ctx.arc(28, 29, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#F5F2ED';
      ctx.font = '700 10px "JetBrains Mono"';
      ctx.fillText(
        webcamActive
          ? (isAnalyzingRef.current ? 'LIVE AI: ANALYZING FRAME...' : 'LIVE CAMERA • READY TO SCAN')
          : 'DEMO SIMULATOR • BdSLW60 AVATAR',
        38,
        33
      );

      animationFrameRef.current = requestAnimationFrame(render);
    };

    animationFrameRef.current = requestAnimationFrame(render);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  const totalLatency = activeTranslation.latencyMs;

  return (
    <div className="space-y-6">

      {/* Top Banner: Dynamic, Sleek & Fluid Bar in Royal Aurora Palette */}
      <div className="glass-panel rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 shadow-xl border border-aurora-rose/20">
        <div className="flex items-center space-x-3.5">
          <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-royal-700 to-aurora-rose text-white shadow-md shadow-aurora-rose/25 shrink-0">
            <Activity className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
              <h1 className="text-base sm:text-lg font-bold text-white font-bengali tracking-tight">
                {t('লাইভ বাংলা সাইন ল্যাঙ্গুয়েজ অনুবাদক', 'Real-Time BdSL Sign Language Translator')}
              </h1>
              <span className={`text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full border ${
                activeTranslation.source === 'live_ai'
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
              }`}>
                {activeTranslation.source === 'live_ai'
                  ? t(`লাইভ AI ভিশন • ${apiHealth.geminiModel}`, `Live AI Vision • ${apiHealth.geminiModel}`)
                  : t(`ডেমো সিমুলেটর • ${fps} FPS`, `Demo Simulator • ${fps} FPS`)}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 font-sans leading-relaxed">
              {t(
                'ক্যামেরা চালু করে "AI স্ক্যান" দিয়ে সরাসরি ইশারা বিশ্লেষণ করুন অথবা নিচের BdSLW60 ডেমো সিমুলেটর টেস্ট করুন।',
                'Start the camera and tap "Scan Sign (AI)" for live Gemini vision analysis, or test the BdSLW60 Demo Simulator below.'
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-end md:self-auto shrink-0">
          {useWebcam && (
            <>
              <button
                onClick={handleScanFrame}
                disabled={isAnalyzing}
                className="flex items-center space-x-2 px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide transition-all duration-200 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white shadow-md shadow-emerald-600/25"
              >
                {isAnalyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanLine className="w-3.5 h-3.5" />}
                <span>
                  {isAnalyzing
                    ? t('বিশ্লেষণ চলছে...', 'Analyzing...')
                    : t('সাইন স্ক্যান (AI)', 'Scan Sign (AI)')}
                </span>
              </button>

              <button
                onClick={() => setAutoScanEnabled((prev) => !prev)}
                className={`flex items-center space-x-1.5 px-3 py-2 sm:py-2.5 rounded-xl text-xs font-mono font-bold transition-all border ${
                  autoScanEnabled
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-500/60'
                    : 'bg-royal-900/70 text-slate-300 border-white/10 hover:border-aurora-rose/40'
                }`}
                title={t('প্রতি ৪ সেকেন্ডে অটো-স্ক্যান', 'Auto-scan every 4 seconds')}
              >
                <Radio className={`w-3.5 h-3.5 ${autoScanEnabled ? 'animate-pulse text-emerald-400' : ''}`} />
                <span>{autoScanEnabled ? t('অটো: চালু (4s)', 'Auto: ON (4s)') : t('অটো-স্ক্যান', 'Auto-Scan')}</span>
              </button>
            </>
          )}

          <button
            onClick={() => setUseWebcam(!useWebcam)}
            className={`flex items-center space-x-2 px-4 py-2 sm:py-2.5 rounded-xl text-xs font-bold font-sans tracking-wide transition-all duration-300 shadow-md ${
              useWebcam 
                ? 'bg-rose-500/90 hover:bg-rose-500 text-white shadow-rose-500/25' 
                : 'btn-royal-aurora'
            }`}
          >
            {useWebcam ? <CameraOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            <span>{useWebcam ? t('ক্যামেরা বন্ধ করুন', 'Stop Webcam') : t('রিয়েল ক্যামেরা চালু করুন', 'Start Camera')}</span>
          </button>
        </div>
      </div>

      {practiceSign && (
        <div className="bg-royal-900/80 border border-aurora-rose/40 rounded-2xl p-3.5 text-xs text-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <Info className="w-4 h-4 text-aurora-rose shrink-0" />
            <span>
              {t(
                `ডিকশনারি থেকে নির্বাচিত সাইন: "${practiceSign.labelBn}" (${practiceSign.glossEn}) — ক্যামেরা চালু করে স্ক্যান করুন অথবা ডেমো প্রিসেট টেস্ট করুন।`,
                `Selected from Sign Dictionary: "${practiceSign.labelBn}" (${practiceSign.glossEn}) — start camera to scan live or test a demo preset.`
              )}
            </span>
          </div>
          <button
            onClick={() => setPracticeSign(null)}
            className="text-slate-400 hover:text-white font-mono text-[11px] shrink-0"
          >
            {t('বন্ধ', 'Dismiss')}
          </button>
        </div>
      )}

      {webcamError && (
        <div className="bg-amber-950/50 border border-amber-500/40 rounded-2xl p-4 text-xs text-amber-200 flex items-center space-x-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span>{webcamError}</span>
        </div>
      )}

      {liveError && (
        <div className="bg-rose-950/60 border border-rose-500/50 rounded-2xl p-4 text-xs text-rose-200 flex items-start space-x-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-bold text-rose-100">{t('লাইভ AI বিশ্লেষণ বিজ্ঞপ্তি', 'Live AI Inference Notice')}</p>
            <p>{liveError}</p>
          </div>
        </div>
      )}

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* LEFT PANEL: 3D Realistic Clinical Canvas & Scenario Buttons (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* Main 3D Canvas Screen */}
          <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl relative border border-aurora-rose/20">
            <video ref={videoRef} playsInline muted className="hidden" />

            <div className="relative aspect-[4/3] w-full bg-royal-950 flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={640}
                height={480}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          {/* Clinical Gestures Scenario Bar: Clean, Spacious & Proportioned */}
          <div className="glass-panel rounded-3xl p-5 space-y-3.5 border border-aurora-rose/20 shadow-xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-aurora-rose" />
                <span>{t('BdSLW60 ক্লিনিক্যাল সাইন সিমুলেটর (ওয়ান-ক্লিক টেস্ট)', 'BdSLW60 Clinical Gesture Simulator (1-Click Test)')}</span>
              </span>
              <span className="text-xs text-rose-300 font-mono">{t('টেস্ট করতে বাটনে চাপুন', 'Click to test')}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SAMPLE_GESTURE_PRESETS.map((preset) => {
                const isSelected = activePreset.id === preset.id;
                const isUrgent = preset.urgency === 'Urgent Alert';
                const isNoise = preset.id === 'preset_unknown';

                const getIcon = () => {
                  if (preset.id === 'preset_1') return <Brain className="w-4 h-4 text-rose-400 shrink-0" />;
                  if (preset.id === 'preset_2') return <Wind className="w-4 h-4 text-aurora-rose shrink-0" />;
                  if (preset.id === 'preset_3') return <Pill className="w-4 h-4 text-purple-400 shrink-0" />;
                  if (preset.id === 'preset_4') return <HeartPulse className="w-4 h-4 text-pink-400 shrink-0" />;
                  if (preset.id === 'preset_5') return <HeartHandshake className="w-4 h-4 text-indigo-400 shrink-0" />;
                  return <ShieldQuestion className="w-4 h-4 text-amber-400 shrink-0" />;
                };

                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`text-left p-3.5 rounded-2xl border transition-all duration-200 flex flex-col justify-between ${
                      isSelected
                        ? isUrgent
                          ? 'bg-gradient-to-r from-royal-800 to-rose-950/70 border-aurora-rose text-white shadow-xl shadow-aurora-rose/25 ring-1 ring-aurora-rose'
                          : isNoise
                          ? 'bg-gradient-to-r from-royal-800 to-amber-950/60 border-amber-500 text-white shadow-xl ring-1 ring-amber-500'
                          : 'bg-gradient-to-r from-royal-700 via-royal-600 to-aurora-rose/40 border-aurora-rose text-white shadow-xl shadow-aurora-rose/25 ring-1 ring-aurora-rose'
                        : 'bg-royal-900/70 hover:bg-royal-850 border-white/[0.08] text-slate-300 hover:border-aurora-rose/30'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-2">
                      <div className="flex items-center space-x-2">
                        {getIcon()}
                        <span className="text-sm font-bold font-bengali text-white">
                          {language === 'bn' ? preset.titleBn : preset.titleEn}
                        </span>
                      </div>
                      {isUrgent ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/30 text-rose-200 font-mono font-bold">
                          {t('জরুরি', 'URGENT')}
                        </span>
                      ) : isNoise ? (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-900/60 text-amber-300 font-mono font-bold">
                          {t('অজানা সংকেত', 'ABSTAIN')}
                        </span>
                      ) : (
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-aurora-rose/20 text-rose-300 font-mono font-bold">
                          {preset.confidence}%
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-1.5 flex-wrap gap-1 mt-1">
                      {preset.tokens.map((token, i) => (
                        <span key={i} className="text-[11px] px-2 py-0.5 rounded-md bg-white/10 text-slate-200 font-mono font-semibold">
                          [{token}]
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT PANEL: Focused Translation & Real Bengali Voice Output (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">

          {/* Primary Bengali Reconstructed Translation Card */}
          <div className={`p-6 rounded-3xl border transition-all shadow-2xl relative overflow-hidden ${
            activeTranslation.urgency === 'Urgent Alert'
              ? 'bg-gradient-to-br from-royal-900 via-rose-950/40 to-royal-950 border-aurora-rose/70'
              : activeTranslation.status === 'unknown'
              ? 'bg-gradient-to-br from-royal-900 via-amber-950/40 to-royal-950 border-amber-500/60'
              : activeTranslation.source === 'live_ai'
              ? 'bg-gradient-to-br from-royal-900 via-emerald-950/30 to-royal-950 border-emerald-500/50'
              : 'bg-gradient-to-br from-royal-900 via-royal-850 to-royal-950 border-aurora-rose/40'
          }`}>
            <div className="flex items-center justify-between gap-2 flex-wrap mb-3.5">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5 font-semibold">
                <Layers className="w-4 h-4 text-aurora-rose" />
                <span>
                  {activeTranslation.source === 'live_ai'
                    ? t('লাইভ Gemini Vision অনুবাদ', 'Live Gemini Vision Output')
                    : t('ডেমো সিমুলেটর বাংলা অনুবাদ', 'Demo Simulator Output')}
                </span>
              </span>

              {activeTranslation.urgency === 'Urgent Alert' ? (
                <span className="px-3 py-1 rounded-full bg-rose-500/30 text-rose-200 border border-aurora-rose/50 text-xs font-mono font-bold flex items-center gap-1 animate-pulse">
                  <AlertTriangle className="w-3.5 h-3.5 text-aurora-rose" />
                  <span>{t('তীব্র জরুরি সতর্কতা', 'EMERGENCY')}</span>
                </span>
              ) : activeTranslation.status === 'unknown' ? (
                <span className="px-3 py-1 rounded-full bg-amber-900/60 text-amber-200 border border-amber-500/50 text-xs font-mono font-bold">
                  {t('পুনরায় সাইন করুন (<৮০%)', 'RE-SIGN (ABSTAIN)')}
                </span>
              ) : (
                <span className={`px-3 py-1 rounded-full border text-xs font-mono font-semibold ${
                  activeTranslation.source === 'live_ai'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-aurora-rose/20 text-rose-300 border-aurora-rose/30'
                }`}>
                  {activeTranslation.confidencePct}% • {activeTranslation.source === 'live_ai' ? t('লাইভ', 'LIVE') : t('ডেমো', 'DEMO')}
                </span>
              )}
            </div>

            {/* Recognized BdSL Tokens */}
            {activeTranslation.tokens.length > 0 && (
              <div className="flex items-center space-x-1.5 mb-3.5 flex-wrap gap-1">
                <span className="text-xs text-slate-400 font-mono">{t('চিহ্নিত টোকেন:', 'Tokens:')}</span>
                {activeTranslation.tokens.map((token, index) => (
                  <span key={index} className="text-xs px-2.5 py-1 rounded-lg bg-royal-700/60 text-rose-200 border border-aurora-rose/30 font-mono font-bold">
                    [{token}]
                  </span>
                ))}
              </div>
            )}

            {/* High-Contrast Reconstructed Text */}
            <p className="text-2xl sm:text-3xl font-extrabold text-white font-bengali leading-relaxed min-h-[90px] drop-shadow-md">
              {isAnalyzing
                ? t('ক্যামেরা ফ্রেম বিশ্লেষণ করা হচ্ছে...', 'Analyzing camera frame...')
                : `"${activeTranslation.reconstructedBn}"`}
            </p>

            {/* Hand Description from Live Vision */}
            {activeTranslation.source === 'live_ai' && activeTranslation.handDescriptionBn && (
              <p className="text-xs text-emerald-200/90 mt-2 bg-emerald-950/40 border border-emerald-500/20 rounded-xl p-2.5 font-bengali">
                <strong>{t('হাতের পর্যবেক্ষণ:', 'Hand cue:')}</strong> {activeTranslation.handDescriptionBn}
              </p>
            )}

            {/* English Meaning Subtitle */}
            <p className="text-xs sm:text-sm text-slate-300 italic mt-3 pt-3 border-t border-white/[0.08]">
              <strong>{t('ইংরেজি অনুবাদ:', 'Translation:')}</strong> "{activeTranslation.reconstructedEn}"
            </p>

            {/* Top-3 Alternatives on Live AI Results */}
            {activeTranslation.source === 'live_ai' && liveResult?.alternatives && liveResult.alternatives.length > 0 && (
              <div className="mt-3 pt-3 border-t border-white/[0.06] space-y-1.5">
                <p className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                  {t('নিকটতম বিকল্প সাইন (Top-3):', 'Closest Candidate Signs (Top-3):')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {liveResult.alternatives.map((alt, idx) => (
                    <span
                      key={`${alt.class_id}-${idx}`}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-slate-200 font-mono"
                    >
                      {alt.label_bn || alt.gloss} ({Math.round(alt.confidence * 100)}%)
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Department & Source Provenance */}
            <div className="mt-3.5 flex items-center justify-between text-xs text-slate-400 font-mono flex-wrap gap-2">
              <span>{t('বিভাগ:', 'Dept:')} <strong className="text-rose-300">{activeTranslation.department}</strong></span>
              <span className="text-aurora-rose font-bold">
                {activeTranslation.source === 'live_ai'
                  ? `${totalLatency}ms (${activeTranslation.modelUsed})`
                  : `${totalLatency}ms (${t('ডেমো SLA', 'Demo SLA')})`}
              </span>
            </div>
          </div>

          {/* Action Buttons: Native Bengali Speech, Send to Desk, Copy, Reset */}
          <div className="space-y-2.5">
            <button
              onClick={() => handlePlaySpeech(activeTranslation.reconstructedBn, true)}
              className={`w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-2xl font-extrabold text-sm transition-all duration-300 shadow-xl ${
                isSpeaking 
                  ? 'bg-gradient-to-r from-royal-700 to-aurora-rose text-white animate-pulse shadow-aurora-rose/40 ring-2 ring-white/50' 
                  : 'btn-royal-aurora shadow-lg shadow-aurora-rose/25'
              }`}
            >
              <Volume2 className={`w-5 h-5 ${isSpeaking ? 'animate-bounce text-white' : 'text-white'}`} />
              <span className="text-base font-bengali font-extrabold text-white">
                {isSpeaking 
                  ? t('🔊 স্পষ্ট ভাষায় পড়া হচ্ছে...', '🔊 Speaking Audio Now...') 
                  : t('🔊 বাংলায় শুনুন (Speak Bengali)', '🔊 Speak in Bengali')}
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2.5">
              <button
                onClick={handleSendToDesk}
                className="flex items-center justify-center space-x-1.5 px-3 py-3 rounded-2xl glass-panel glass-panel-hover text-emerald-300 border border-emerald-500/30 text-xs font-mono font-semibold transition"
                title={t('হাসপাতাল ডেস্কে পাঠান', 'Send to SmartHospital Desk')}
              >
                <Send className="w-3.5 h-3.5" />
                <span>{t('ডেস্কে পাঠান', 'To Desk')}</span>
              </button>

              <button
                onClick={handleCopy}
                className="flex items-center justify-center space-x-1.5 px-3 py-3 rounded-2xl glass-panel glass-panel-hover text-slate-200 text-xs font-mono font-semibold transition"
                title="Copy Text"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-aurora-rose" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? t('কপি হয়েছে', 'Copied') : t('কপি', 'Copy')}</span>
              </button>

              <button
                onClick={handleReset}
                className="flex items-center justify-center space-x-1.5 px-3 py-3 rounded-2xl glass-panel glass-panel-hover text-slate-200 text-xs font-mono font-semibold transition"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('রিসেট', 'Reset')}</span>
              </button>
            </div>
          </div>

          {/* Visual Audio Waveform Bar during Active Speech */}
          {isSpeaking && (
            <div className="p-4 glass-panel rounded-2xl flex items-center justify-between border border-aurora-rose/30 animate-fadeIn">
              <span className="text-xs font-mono text-rose-300 font-semibold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-aurora-rose animate-ping"></span>
                <span>{t('অডিও স্পিচ আউটপুট চলছে...', 'Audio speech active...')}</span>
              </span>
              <div className="flex items-center space-x-1.5 h-6">
                {[6, 18, 10, 26, 14, 22, 8, 28, 12, 20, 6].map((h, i) => (
                  <span 
                    key={i} 
                    className="w-1.5 bg-gradient-to-t from-royal-700 to-aurora-rose rounded-full animate-soundwave"
                    style={{ animationDelay: `${i * 0.08}s`, height: `${h}px` }}
                  ></span>
                ))}
              </div>
            </div>
          )}

          {/* Collapsible Low-Level Telemetry Specs */}
          <div className="glass-panel rounded-2xl border border-aurora-rose/15 overflow-hidden">
            <button
              onClick={() => setShowTelemetryDetails(!showTelemetryDetails)}
              className="w-full p-3.5 flex items-center justify-between text-xs font-mono text-slate-400 hover:text-white transition"
            >
              <span className="flex items-center space-x-2">
                <Clock className="w-3.5 h-3.5 text-aurora-rose" />
                <span>
                  {activeTranslation.source === 'live_ai'
                    ? t('লাইভ AI ইনফারেন্স ল্যাটেন্সি', 'Live AI Inference Telemetry')
                    : t('ডেমো টেলিম্যাট্রি স্পেক্স (<৩০০ms টার্গেট)', 'Demo Telemetry Specs (<300ms Target)')}
                </span>
              </span>
              <div className="flex items-center space-x-2">
                <span className="text-rose-300 font-bold">{totalLatency}ms</span>
                {showTelemetryDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </div>
            </button>

            {showTelemetryDetails && (
              <div className="p-3.5 pt-0 space-y-2 border-t border-white/[0.06] text-xs font-mono">
                {activeTranslation.source === 'live_ai' ? (
                  <>
                    <div className="flex justify-between text-slate-300">
                      <span>Provider</span>
                      <span className="text-emerald-300">{liveResult?.provider || 'gemini_vision'}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Model Used</span>
                      <span className="text-rose-300">{activeTranslation.modelUsed}</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Abstention Gate</span>
                      <span className="text-amber-300">≥ 80%</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>Measured Latency</span>
                      <span className="text-aurora-rose">{totalLatency}ms</span>
                    </div>
                    <p className="text-[11px] text-slate-400 pt-1">
                      {liveResult?.privacy_note || 'Frame processed in ephemeral memory only; not stored.'}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between text-slate-300">
                      <span>1. MediaPipe 3D Keypoints (est.)</span>
                      <span className="text-rose-300">{activePreset.latencyBreakdown.mediapipe}ms</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>2. CNN-BiLSTM Gloss (est.)</span>
                      <span className="text-purple-300">{activePreset.latencyBreakdown.bilstm}ms</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>3. Clinical Context Refiner (est.)</span>
                      <span className="text-pink-300">{activePreset.latencyBreakdown.rag}ms</span>
                    </div>
                    <div className="flex justify-between text-slate-300">
                      <span>4. Bengali TTS Audio Engine (est.)</span>
                      <span className="text-aurora-rose">{activePreset.latencyBreakdown.tts}ms</span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
