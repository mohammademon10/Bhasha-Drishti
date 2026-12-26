import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  LayoutGrid,
  FileText,
  Printer,
  Play,
  Pause,
  RotateCcw,
  ArrowUpRight,
  ExternalLink,
  X,
  Github,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAppState } from '../context/AppStateContext';
import type { AppView } from './NavigationSidebar';
import {
  PROJECT_SLIDES,
  DATASET_REFERENCES,
  DEMO_MODULES,
  type ProjectSlide,
} from '../data/projectSlides';
import { CongressDayKitPanel } from './CongressDayKitPanel';

import coverImg from '../assets/images/slide_cover_bdsl_1798265947574.jpg';
import hospitalImg from '../assets/images/slide_hospital_desk_1798265948018.jpg';
import pipelineImg from '../assets/images/slide_vision_pipeline_1798265948659.jpg';

interface ProjectSlidesViewProps {
  onNavigate: (view: AppView) => void;
}

const PITCH_TARGET_SECONDS = 180;

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ProjectSlidesView: React.FC<ProjectSlidesViewProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();
  const { apiHealth } = useAppState();
  const [activeTab, setActiveTab] = useState<'slides' | 'kit'>('kit');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const deckContainerRef = useRef<HTMLDivElement>(null);

  const totalSlides = PROJECT_SLIDES.length;
  const activeSlide = PROJECT_SLIDES[currentIndex];

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, totalSlides - 1));
  }, [totalSlides]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = deckContainerRef.current;
    if (!el) return;

    if (!document.fullscreenElement) {
      try {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } catch {
        setIsFullscreen((prev) => !prev);
      }
    } else {
      try {
        await document.exitFullscreen();
      } catch {
        // Fallback state sync handled below
      }
      setIsFullscreen(false);
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!isTimerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerRunning]);

  useEffect(() => {
    if (activeTab !== 'slides') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        goToNext();
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goToPrev();
      } else if (event.key === ' ') {
        event.preventDefault();
        goToNext();
      } else if (event.key === 'Home') {
        event.preventDefault();
        setCurrentIndex(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        setCurrentIndex(totalSlides - 1);
      } else if (event.key.toLowerCase() === 'n') {
        setShowNotes((prev) => !prev);
      } else if (event.key.toLowerCase() === 'g') {
        setShowOverview((prev) => !prev);
      } else if (event.key.toLowerCase() === 'f') {
        toggleFullscreen();
      } else if (event.key === 'Escape') {
        setShowOverview(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, goToNext, goToPrev, totalSlides, toggleFullscreen]);

  const handlePrint = () => {
    window.print();
  };

  const renderSlideFrame = (slide: ProjectSlide, interactive: boolean) => {
    const kicker = t(slide.kickerBn, slide.kickerEn);
    const title = t(slide.titleBn, slide.titleEn);

    if (slide.layout === 'cover') {
      return (
        <div className="relative h-full w-full overflow-hidden bg-[#0B0B0B] text-[#F5F2ED]">
          <img
            src={coverImg}
            alt="Hands poised in a Bengali Sign Language gesture"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0B] via-[#0B0B0B]/85 to-[#0B0B0B]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/90 via-transparent to-[#0B0B0B]/40" />

          <div className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-12 lg:p-16">
            <div className="flex items-center justify-between gap-4 text-xs tracking-wide text-[#D5CEC3]">
              <span>{kicker}</span>
              <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
            </div>

            <div className="max-w-2xl space-y-5">
              <h2
                className="font-bengali font-bold leading-[1.08] tracking-tight text-[#F5F2ED]"
                style={{ fontSize: 'clamp(2.5rem, 5.2vw, 4.5rem)', textWrap: 'balance' }}
              >
                {title}
                <span className="mt-2 block text-[0.42em] font-medium tracking-normal text-[#D5CEC3]">
                  {language === 'bn' ? 'Bhasha Drishti' : 'ভাষা দৃষ্টি'}
                </span>
              </h2>
              <p className="max-w-xl text-base leading-relaxed text-[#E8E3DB] sm:text-lg">
                {t(
                  'স্মার্টহাসপাতাল ও জনসেবায় রিয়েল-টাইম বাংলা সাইন ল্যাঙ্গুয়েজ (BdSL) থেকে বাংলা টেক্সট ও কণ্ঠস্বর অনুবাদ প্ল্যাটফর্ম।',
                  'Real-time Bengali Sign Language (BdSL) to Bengali text and speech translation built for hospital reception and triage accessibility.'
                )}
              </p>
              {interactive && (
                <div className="pt-2">
                  <button
                    onClick={goToNext}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#8B0D1A] px-5 py-2.5 text-sm font-medium text-[#F5F2ED] transition-colors hover:bg-[#A81423] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F2ED]"
                  >
                    <span>{t('উপস্থাপনা শুরু করুন', 'Begin Presentation')}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F2ED]/15 pt-5 text-xs text-[#D5CEC3]">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>International AI Builders Congress</span>
                <span aria-hidden="true">·</span>
                <span>CloudCamp Bangladesh</span>
                <span aria-hidden="true">·</span>
                <span>{t('টিম Tensor_Titan', 'Team Tensor_Titan')}</span>
              </div>
              <div className="flex items-center gap-x-3">
                <span>Lead Builder: MD. Emon Hossain</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{slide.timingLabel}</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (slide.layout === 'problem') {
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-6 grid flex-1 items-stretch gap-8 lg:grid-cols-12">
            <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
              <div className="space-y-3">
                <p className="font-mono text-5xl font-semibold tracking-tight text-[#EC4A5D] tabular-nums sm:text-6xl">
                  3M+
                </p>
                <p className="text-xs tracking-wide text-[#B0A89B]">
                  {t(
                    'বাংলাদেশে শ্রবণ ও বাক্‌প্রতিবন্ধী নাগরিকদের আনুমানিক সংখ্যা',
                    'Estimated deaf and hard-of-hearing individuals in Bangladesh'
                  )}
                </p>
              </div>
              <h2
                className="font-bengali text-2xl font-semibold leading-snug tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
            </div>

            <div className="relative min-h-[200px] overflow-hidden rounded-lg border border-[#F5F2ED]/10 bg-[#141112] lg:col-span-6">
              <img
                src={hospitalImg}
                alt="Modern South Asian hospital reception desk in quiet evening light"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/70 via-transparent to-transparent" />
            </div>
          </div>

          <div className="grid gap-6 border-t border-[#F5F2ED]/12 pt-6 sm:grid-cols-3">
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#F5F2ED]">
                {t('০১. দোভাষীর তীব্র সংকট', '01. Interpreter Shortage')}
              </h3>
              <p className="text-xs leading-relaxed text-[#D5CEC3]">
                {t(
                  'প্রশিক্ষিত বাংলা সাইন ল্যাঙ্গুয়েজ দোভাষী দুষ্প্রাপ্য ও ব্যয়বহুল, যা দৈনন্দিন হাসপাতাল সেবায় ব্যবহার করা কঠিন।',
                  'Certified BdSL interpreters are scarce and expensive, making on-demand coverage impractical at reception desks.'
                )}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#F5F2ED]">
                {t('০২. স্থানীয় এআই সমাধানের অভাব', '02. ASL-Centric Tools')}
              </h3>
              <p className="text-xs leading-relaxed text-[#D5CEC3]">
                {t(
                  'বিদ্যমান টুলগুলোর বেশিরভাগ আমেরিকান সাইন ল্যাঙ্গুয়েজের (ASL) জন্য তৈরি; বাংলা ইশারার ব্যাকরণ ও হাতের আকৃতি এতে ধরা পড়ে না।',
                  'Most sign-language AI tools target ASL and miss BdSL handshapes, grammar, and Bengali clinical phrasing.'
                )}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-[#F5F2ED]">
                {t('০৩. জরুরি মুহূর্তে নিরাপত্তার ঝুঁকি', '03. Critical-Care Risk')}
              </h3>
              <p className="text-xs leading-relaxed text-[#D5CEC3]">
                {t(
                  'জরুরি বিভাগে বা ফার্মেসিতে ভুল বোঝাবুঝি সরাসরি রোগীর নিরাপত্তা ও সময়মতো চিকিৎসা প্রাপ্তিকে ব্যাহত করে।',
                  'Miscommunication during emergency triage or medication counseling compromises patient safety and independence.'
                )}
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (slide.layout === 'solution') {
      const pillars = [
        {
          num: '01',
          titleEn: 'Patient-to-Staff Signing',
          titleBn: 'রোগীর ইশারা থেকে বাংলা টেক্সট ও ভয়েস',
          bodyEn: 'Patients sign using a standard webcam or phone camera to produce polite Bengali text captions and natural audio.',
          bodyBn: 'সাধারণ ওয়েবক্যাম বা মোবাইল ক্যামেরায় ইশারা করলে তা মার্জিত বাংলা লেখা ও স্পষ্ট অডিওতে রূপান্তরিত হয়।',
        },
        {
          num: '02',
          titleEn: 'Staff-to-Patient Directives',
          titleBn: 'চিকিৎসকের নির্দেশনা থেকে সাইন গাইড',
          bodyEn: 'Hospital staff type or choose Bengali instructions that decompose into step-by-step visual sign cues.',
          bodyBn: 'হাসপাতালের কর্মীরা বাংলা নির্দেশনা লিখলে বা নির্বাচন করলে তা ধাপে ধাপে ইশারা গাইডে ভেঙে দেখানো হয়।',
        },
        {
          num: '03',
          titleEn: 'Localized Clinical Lexicon',
          titleBn: '৬০টি ক্লিনিক্যাল বাংলা সাইন শব্দভান্ডার',
          bodyEn: 'Grounded in 60 high-priority BdSLW60-mapped terms spanning Emergency Triage, OPD, Pharmacy, and Diagnostics.',
          bodyBn: 'জরুরি বিভাগ, বহির্বিভাগ, ফার্মেসি ও ডায়াগনস্টিকসের জন্য BdSLW60-ভিত্তিক ৬০টি গুরুত্বপূর্ণ শব্দ।',
        },
        {
          num: '04',
          titleEn: 'No Specialized Hardware',
          titleBn: 'বিশেষ হার্ডওয়্যার ছাড়াই ব্যবহারযোগ্য',
          bodyEn: 'Runs in modern browsers on existing clinic laptops or tablets—no wearable gloves, depth sensors, or custom rigs.',
          bodyBn: 'কোনো গ্লাভস বা বিশেষ সেন্সর ছাড়াই হাসপাতালের সাধারণ ল্যাপটপ বা ট্যাবলেটের ব্রাউজারে চলে।',
        },
      ];

      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-10">
            <div className="max-w-3xl space-y-3">
              <h2
                className="font-bengali text-3xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-4xl lg:text-5xl"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#D5CEC3] sm:text-base">
                {t(
                  'ভাষা দৃষ্টি একটি বদ্ধ ও নিরাপদ যোগাযোগ-সহায়ক স্তর, যা মানব দোভাষীকে প্রতিস্থাপন না করে প্রাথমিক হাসপাতাল যোগাযোগকে দ্রুত ও সম্মানজনক করে।',
                  'A Bangla-first, bounded communication-support layer designed to bridge reception, triage, and pharmacy conversations without replacing human interpreters.'
                )}
              </p>
            </div>

            <div className="grid gap-x-8 gap-y-6 border-t border-[#F5F2ED]/12 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => (
                <div key={pillar.num} className="space-y-2.5">
                  <div className="font-mono text-xs text-[#EC4A5D] tabular-nums">{pillar.num}</div>
                  <h3 className="text-base font-semibold leading-snug text-[#F5F2ED]">
                    {t(pillar.titleBn, pillar.titleEn)}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#D5CEC3]">
                    {t(pillar.bodyBn, pillar.bodyEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('রোগী ↔ রিসেপশন ↔ চিকিৎসক ↔ ফার্মেসি', 'Patient ↔ Reception ↔ Doctor ↔ Pharmacy')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'pipeline') {
      const stages = [
        {
          step: '01',
          titleEn: 'Frame Capture',
          titleBn: 'ফ্রেম সংগ্রহ',
          detailEn: 'Webcam frames resized client-side and processed in ephemeral memory only.',
          detailBn: 'ওয়েবক্যাম ফ্রেম ব্রাউজারে ছোট করে কেবল ক্ষণস্থায়ী RAM-এ পাঠানো হয়।',
        },
        {
          step: '02',
          titleEn: 'Pose & Hand Context',
          titleBn: 'হাত ও দেহভঙ্গি বিশ্লেষণ',
          detailEn: 'Handshape, placement, and upper-body cues analyzed against the 60-sign clinical lexicon.',
          detailBn: '৬০টি ক্লিনিক্যাল শব্দের বিপরীতে হাতের আকৃতি ও অবস্থান যাচাই করা হয়।',
        },
        {
          step: '03',
          titleEn: 'Confidence Gate (80%)',
          titleBn: 'কনফিডেন্স গেট (৮০%)',
          detailEn: 'Predictions under 0.80 abstain cleanly and ask the signer to repeat clearly.',
          detailBn: '০.৮০ এর নিচে হলে অনুমান না করে স্পষ্টভাবে পুনরায় ইশারা করার অনুরোধ করে।',
        },
        {
          step: '04',
          titleEn: 'Bengali Text & Speech',
          titleBn: 'বাংলা টেক্সট ও অডিও',
          detailEn: 'Reconstructs polite Bengali hospital phrasing with optional browser TTS playback.',
          detailBn: 'হাসপাতাল-উপযোগী মার্জিত বাংলা বাক্য এবং ঐচ্ছিক ভয়েস প্লেব্যাক তৈরি করে।',
        },
      ];

      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-5 flex flex-1 flex-col justify-center gap-6">
            <h2
              className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>

            <div className="relative h-44 w-full overflow-hidden rounded-lg border border-[#F5F2ED]/10 bg-[#120F10] sm:h-52 lg:h-56">
              <img
                src={pipelineImg}
                alt="Sculptural glass hand geometry representing skeletal landmark extraction"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B]/80 via-transparent to-transparent" />
            </div>

            <div className="grid gap-6 border-t border-[#F5F2ED]/12 pt-5 sm:grid-cols-2 lg:grid-cols-4">
              {stages.map((stage) => (
                <div key={stage.step} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono text-[#EC4A5D] tabular-nums">
                    <span>{stage.step}</span>
                    <span className="text-[#8A8275]" aria-hidden="true">→</span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#F5F2ED]">
                    {t(stage.titleBn, stage.titleEn)}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#D5CEC3]">
                    {t(stage.detailBn, stage.detailEn)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('মূল লক্ষ্য: নির্ভুলতা, স্পষ্টতা এবং কম বিলম্ব', 'Focus: Accuracy, conservative abstention, and low-friction delivery')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'responsible') {
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <h2
                className="max-w-2xl font-bengali text-3xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
              <div className="rounded-lg bg-[#181415] px-6 py-4 text-left lg:text-right border border-[#F5F2ED]/10">
                <div className="font-mono text-3xl font-semibold text-[#EC4A5D] tabular-nums">80%</div>
                <div className="text-xs text-[#D5CEC3]">
                  {t('ন্যূনতম কনফিডেন্স থ্রেশহোল্ড', 'Minimum confidence threshold')}
                </div>
              </div>
            </div>

            <div className="grid gap-8 border-t border-[#F5F2ED]/12 pt-8 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#F5F2ED]">
                  {t('আমরা যা নিশ্চিত করি', 'Safeguards Enforced')}
                </h3>
                <ul className="space-y-3 text-sm leading-relaxed text-[#D5CEC3]">
                  <li className="border-b border-[#F5F2ED]/8 pb-2.5">
                    {t(
                      'ক্ষণস্থায়ী RAM প্রক্রিয়াকরণ — কোনো কাঁচা ভিডিও বা মুখমণ্ডলের ছবি সার্ভারে সংরক্ষিত হয় না।',
                      'Zero-retention ephemeral RAM processing — raw video frames are discarded immediately after inference.'
                    )}
                  </li>
                  <li className="border-b border-[#F5F2ED]/8 pb-2.5">
                    {t(
                      'কঠোর JSON স্কিমা ও ৮০% কনফিডেন্স গেট — অস্পষ্ট ইশারায় ভদ্রভাবে পুনরায় দেখানোর অনুরোধ।',
                      'Strict JSON schema validation and 0.80 abstention gate trigger polite re-sign prompts on uncertain input.'
                    )}
                  </li>
                  <li>
                    {t(
                      'একক স্টিল ফ্রেমের সীমাবদ্ধতা স্পষ্টভাবে উল্লেখ করা এবং মানব দোভাষীকে অগ্রাধিকার দেওয়া।',
                      'Explicitly notes single-frame limitations; positions the tool as support alongside human interpreters.'
                    )}
                  </li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#F5F2ED]">
                  {t('আমরা যা কখনো করি না', 'Explicit Boundaries')}
                </h3>
                <ul className="space-y-3 text-sm leading-relaxed text-[#D5CEC3]">
                  <li className="border-b border-[#F5F2ED]/8 pb-2.5">
                    {t(
                      'কোনো রোগ নির্ণয় (diagnosis) বা ওষুধের ডোজ তৈরি করে না।',
                      'Never invents medical diagnoses, prescriptions, or clinical advice.'
                    )}
                  </li>
                  <li className="border-b border-[#F5F2ED]/8 pb-2.5">
                    {t(
                      'ব্যবহারকারীর মুখ, বয়স, লিঙ্গ বা পরিচয় শনাক্ত করে না।',
                      'Prohibits describing or identifying a signer’s face, age, gender, or personal identity.'
                    )}
                  </li>
                  <li>
                    {t(
                      'যাচাইবিহীন ইশারাকে চূড়ান্ত বা নিখুঁত অনুবাদ হিসেবে দাবি করে না।',
                      'Never claims provisional lexicon guides are community-verified without Deaf/BdSL review.'
                    )}
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('গোপনীয়তা-প্রথম ডিজাইন নীতি', 'Privacy-first clinical communication')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'architecture') {
      const liveRows = [
        {
          layerEn: 'Web Client',
          layerBn: 'ওয়েব ক্লায়েন্ট',
          stack: 'React 18 · TypeScript · Vite · Tailwind CSS',
          detailEn: 'Bilingual EN/BN UI, camera capture, speech playback, localStorage session log',
          detailBn: 'দ্বি-ভাষিক ইউআই, ক্যামেরা ক্যাপচার, ভয়েস প্লেব্যাক ও লোকাল সেশন লগ',
        },
        {
          layerEn: 'API Server',
          layerBn: 'এপিআই সার্ভার',
          stack: 'Express 5 / Vercel Serverless (server.ts)',
          detailEn: 'GET /api/health · /api/labels · /api/sign-clips · POST /api/predict · /api/translate-desk',
          detailBn: '৫টি সুরক্ষিত সার্ভার-সাইড এন্ডপয়েন্ট (GET ও POST)',
        },
        {
          layerEn: 'Live AI Provider',
          layerBn: 'লাইভ এআই প্রোভাইডার',
          stack: apiHealth.modelLoaded ? `Active: ${apiHealth.provider}` : 'Gemini Vision (configurable)',
          detailEn: 'Structured JSON vision & desk translation; optional Hugging Face endpoint pass-through',
          detailBn: 'স্ট্রাকচার্ড JSON ভিশন ও ডেস্ক অনুবাদ; ঐচ্ছিক কাস্টম Hugging Face এন্ডপয়েন্ট',
        },
        {
          layerEn: 'Research Stack (Roadmap)',
          layerBn: 'গবেষণা স্ট্যাক (রোডম্যাপ)',
          stack: 'MediaPipe · PyTorch CNN-BiLSTM · FastMCP · pgvector',
          detailEn: 'Custom 30 FPS keypoint sequence model, RAG lexicon lookup, offline quantized fallback',
          detailBn: 'কাস্টম ৩০ FPS কীপয়েন্ট মডেল, RAG শব্দভান্ডার ও অফলাইন ফলব্যাক',
        },
      ];

      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-8">
            <h2
              className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>

            <div className="overflow-x-auto border-t border-[#F5F2ED]/15">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#F5F2ED]/12 text-xs text-[#B0A89B]">
                    <th className="py-3 pr-4 font-medium">{t('স্তর', 'Layer')}</th>
                    <th className="py-3 pr-4 font-medium">{t('প্রযুক্তি', 'Components')}</th>
                    <th className="py-3 font-medium">{t('দায়িত্ব', 'Responsibility')}</th>
                  </tr>
                </thead>
                <tbody>
                  {liveRows.map((row) => (
                    <tr key={row.layerEn} className="border-b border-[#F5F2ED]/8 text-sm">
                      <td className="py-4 pr-4 font-medium text-[#F5F2ED] whitespace-nowrap">
                        {t(row.layerBn, row.layerEn)}
                      </td>
                      <td className="py-4 pr-4 font-mono text-xs text-[#EC4A5D]">
                        {row.stack}
                      </td>
                      <td className="py-4 text-xs leading-relaxed text-[#D5CEC3]">
                        {t(row.detailBn, row.detailEn)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('ক্লায়েন্ট থেকে সরাসরি কোনো API কী ব্যবহার করা হয় না', 'API credentials remain strictly server-side')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'datasets') {
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-6">
            <h2
              className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>

            <div className="overflow-x-auto border-t border-[#F5F2ED]/15">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#F5F2ED]/12 text-xs text-[#B0A89B]">
                    <th className="py-2.5 pr-4 font-medium">{t('সূত্র', 'Source')}</th>
                    <th className="py-2.5 pr-4 font-medium">{t('ব্যবহার', 'Role')}</th>
                    <th className="py-2.5 pr-4 font-medium">{t('পরিধি', 'Scope')}</th>
                    <th className="py-2.5 font-medium text-right">{t('লিংক', 'Link')}</th>
                  </tr>
                </thead>
                <tbody>
                  {DATASET_REFERENCES.map((ref) => (
                    <tr key={ref.name} className="border-b border-[#F5F2ED]/8 text-xs">
                      <td className="py-2.5 pr-4 font-medium text-[#F5F2ED]">{ref.name}</td>
                      <td className="py-2.5 pr-4 text-[#D5CEC3]">{t(ref.roleBn, ref.roleEn)}</td>
                      <td className="py-2.5 pr-4 font-mono text-[#B0A89B] whitespace-nowrap">{ref.scope}</td>
                      <td className="py-2.5 text-right whitespace-nowrap">
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#EC4A5D] hover:text-[#FBAAB5] transition-colors"
                        >
                          <span>{t('খুলুন', 'View')}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('উন্মুক্ত গবেষণা ও স্থানীয় ভাষাগত যাচাইয়ে ভিত্তি', '7 documented open research & lexicon references')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'modules') {
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-6">
            <div className="space-y-2">
              <h2
                className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {title}
              </h2>
              {interactive && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#D5CEC3]">
                  <button
                    onClick={() => onNavigate('translator')}
                    className="hover:text-[#EC4A5D] transition-colors underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    {t('১. রোগী ইনটেক (/translator)', '1. Patient Intake (/translator)')}
                  </button>
                  <span aria-hidden="true">→</span>
                  <button
                    onClick={() => onNavigate('phrasebook')}
                    className="hover:text-[#EC4A5D] transition-colors underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    {t('২. ট্রায়াজ ও জরুরি (/phrasebook)', '2. Triage & Escalation (/phrasebook)')}
                  </button>
                  <span aria-hidden="true">→</span>
                  <button
                    onClick={() => onNavigate('desk')}
                    className="hover:text-[#EC4A5D] transition-colors underline underline-offset-4 whitespace-nowrap shrink-0"
                  >
                    {t('৩. রেফারেল ডেস্ক (/desk)', '3. Referral Desk (/desk)')}
                  </button>
                </div>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {DEMO_MODULES.map((mod) => (
                <div
                  key={mod.view}
                  className="flex flex-col justify-between rounded-lg border border-[#F5F2ED]/12 bg-[#141112] p-6 transition-colors hover:border-[#8B0D1A]/70"
                >
                  <div className="space-y-2">
                    <div className="font-mono text-xs text-[#EC4A5D] tabular-nums">{mod.index}</div>
                    <h3 className="text-lg font-semibold text-[#F5F2ED]">
                      {t(mod.titleBn, mod.titleEn)}
                    </h3>
                    <p className="text-xs leading-relaxed text-[#D5CEC3]">
                      {t(mod.detailBn, mod.detailEn)}
                    </p>
                  </div>
                  {interactive && (
                    <div className="pt-5">
                      <button
                        onClick={() => onNavigate(mod.view)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F5F2ED] hover:text-[#EC4A5D] transition-colors whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F2ED]"
                      >
                        <span>{t(mod.actionBn, mod.actionEn)}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('যেকোনো কার্ড থেকে সরাসরি লাইভ ডেমো চালু করুন', 'Jump directly into any working module during Q&A')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'business') {
      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-8">
            <h2
              className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>

            <div className="grid gap-10 border-t border-[#F5F2ED]/12 pt-8 md:grid-cols-2">
              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#F5F2ED]">
                  {t('আয় ও টেকসই মডেলের অনুমানসমূহ', 'Revenue Hypotheses (To Validate)')}
                </h3>
                <ul className="space-y-2.5 text-sm leading-relaxed text-[#D5CEC3]">
                  <li>{t('১. ক্যাম্পাস বা হাসপাতাল শাখাভিত্তিক বার্ষিক প্রাতিষ্ঠানিক লাইসেন্স', '1. Institutional annual licence per campus or branch')}</li>
                  <li>{t('২. ব্যবহারভিত্তিক অ্যাক্সেসিবিলিটি এপিআই', '2. Usage-based accessibility API')}</li>
                  <li>{t('৩. কর্মীদের প্রশিক্ষণ ও অনবোর্ডিং সেবা', '3. Staff onboarding and accessibility training')}</li>
                  <li>{t('৪. এনজিও ও সিএসআর-সমর্থিত স্থাপন', '4. NGO / CSR-sponsored public deployments')}</li>
                  <li>{t('৫. সাধারণ ব্যবহারকারীদের জন্য বিনামূল্যে মৌলিক সেবা; প্রতিষ্ঠানের জন্য কাস্টম ফ্রেজ প্যাক', '5. Free basic access; paid admin dashboards & custom phrase packs')}</li>
                </ul>
              </div>

              <div className="space-y-4">
                <h3 className="text-base font-semibold text-[#F5F2ED]">
                  {t('৪–৬ সপ্তাহের পাইলট ও মূল্যায়ন সূচক', '4–6 Week Pilot & KPIs')}
                </h3>
                <p className="text-sm leading-relaxed text-[#D5CEC3]">
                  {t(
                    'একটি স্কুল, এনজিও বা বিশ্ববিদ্যালয়ের অ্যাক্সেসিবিলিটি অফিসের সাথে সহ-ডিজাইনকৃত পাইলট পরিচালনা — যেখানে সবসময় মানব সহায়তা উন্মুক্ত থাকবে।',
                    'Co-design vocabulary with one school, NGO, or clinic reception office while keeping human assistance available throughout.'
                  )}
                </p>
                <div className="grid grid-cols-2 gap-4 border-t border-[#F5F2ED]/10 pt-4 text-xs text-[#D5CEC3]">
                  <div>{t('টাস্ক কম্প্লিশন রেট', 'Task completion rate')}</div>
                  <div>{t('বোঝার গড় সময়', 'Median time-to-understanding')}</div>
                  <div>{t('সংশোধন ও অ্যাবস্টেনশন হার', 'Correction & abstention rate')}</div>
                  <div>{t('ব্যবহারকারীর আস্থা ও সন্তুষ্টি', 'User trust & satisfaction')}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('লক্ষ্য খাত: হাসপাতাল · স্কুল · বিশ্ববিদ্যালয় · ব্যাংক · সরকারি ডেস্ক', 'Segments: Hospitals · Schools · Universities · Banks · Public Counters')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    if (slide.layout === 'roadmap') {
      const phases = [
        {
          phase: 'Phase 01',
          range: 'Days 1–3',
          titleEn: 'Audit & Vocabulary Freeze',
          titleBn: 'ডেটা অডিট ও শব্দভান্ডার চূড়ান্তকরণ',
          detailEn: 'Dataset licence audit, signer-independent split, reproducible keypoint normalization pipeline.',
          detailBn: 'ডেটাসেট লাইসেন্স যাচাই, সাইনার-ভিত্তিক বিভাজন ও ফিচার নরম্যালাইজেশন।',
        },
        {
          phase: 'Phase 02',
          range: 'Days 4–6',
          titleEn: 'Model & Held-Out Eval',
          titleBn: 'মডেল প্রশিক্ষণ ও মূল্যায়ন',
          detailEn: 'RF/SVM baselines, GRU / 1D-CNN sequence modeling, macro-F1 and confusion matrix per class.',
          detailBn: 'বেসলাইন মডেল, GRU/1D-CNN প্রশিক্ষণ ও ম্যাক্রো-F1 মূল্যায়ন।',
        },
        {
          phase: 'Phase 03',
          range: 'Days 7–12',
          titleEn: 'Live Integration & Access',
          titleBn: 'লাইভ ইন্টিগ্রেশন ও অ্যাক্সেসিবিলিটি',
          detailEn: 'API endpoints, Bangla React UI, webcam overlay, abstention gates, phrase library and TTS.',
          detailBn: 'API, বাংলা ইউআই, ক্যামেরা ওভারলে, অ্যাবস্টেনশন গেট ও অডিও সাপোর্ট।',
        },
        {
          phase: 'Phase 04',
          range: 'Days 13–15',
          titleEn: 'Review & Community Pilot',
          titleBn: 'পর্যালোচনা ও পাইলট প্রস্তুতি',
          detailEn: 'User review with Deaf/BdSL signers, limitations model card, stable demo and pitch release.',
          detailBn: 'BdSL ব্যবহারকারীদের পর্যালোচনা, মডেল কার্ড ও স্থিতিশীল ডেমো প্রকাশ।',
        },
      ];

      return (
        <div className="flex h-full w-full flex-col justify-between bg-[#0B0B0B] p-8 text-[#F5F2ED] sm:p-12 lg:p-14">
          <div className="flex items-center justify-between text-xs text-[#B0A89B]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="my-auto space-y-8">
            <h2
              className="max-w-3xl font-bengali text-2xl font-semibold leading-tight tracking-tight text-[#F5F2ED] sm:text-3xl lg:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>

            <div className="grid gap-6 border-t border-[#F5F2ED]/15 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {phases.map((p) => (
                <div key={p.phase} className="space-y-2">
                  <div className="flex items-center gap-2 font-mono text-xs text-[#EC4A5D] tabular-nums">
                    <span>{p.phase}</span>
                    <span className="text-[#8A8275]" aria-hidden="true">·</span>
                    <span className="text-[#B0A89B]">{p.range}</span>
                  </div>
                  <h3 className="text-base font-semibold leading-snug text-[#F5F2ED]">
                    {t(p.titleBn, p.titleEn)}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#D5CEC3]">
                    {t(p.detailBn, p.detailEn)}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-[#141112] border border-[#F5F2ED]/10 p-5">
              <p className="text-sm leading-relaxed text-[#D5CEC3]">
                <strong className="font-semibold text-[#F5F2ED]">
                  {t('বৈশ্বিক সম্প্রসারণ নীতি: ', 'Global Readiness Principle: ')}
                </strong>
                {t(
                  'ভাষা-নির্দিষ্ট শব্দভান্ডার, লেবেল, ক্লিপ ও মডেলগুলো শেয়ার্ড অবকাঠামো থেকে আলাদা রাখা হয়েছে—প্রতিটি সাইন ল্যাঙ্গুয়েজের জন্য স্থানীয় ভাষাগত ও কমিউনিটি যাচাই অপরিহার্য।',
                  'Language-specific ontologies, labels, clips, and models stay decoupled from shared infrastructure. BdSL does not transfer automatically to ASL, BSL, or ISL; each sign language requires local community validation.'
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#F5F2ED]/12 pt-4 text-xs text-[#B0A89B]">
            <span>{t('১৫-দিনের ফোকাসড রোডম্যাপ থেকে প্রাতিষ্ঠানিক পাইলট', '15-day solo roadmap to validated institutional pilot')}</span>
            <span className="font-mono tabular-nums">{slide.timingLabel}</span>
          </div>
        </div>
      );
    }

    // Closing slide
    return (
      <div className="relative h-full w-full overflow-hidden bg-[#0B0B0B] text-[#F5F2ED]">
        <img
          src={coverImg}
          alt="Hands signing against dark obsidian background"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0B] via-[#0B0B0B]/80 to-[#0B0B0B]/60" />

        <div className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-12 lg:p-16">
          <div className="flex items-center justify-between text-xs text-[#D5CEC3]">
            <span>{kicker}</span>
            <span className="font-mono tabular-nums">{slide.number} / {String(totalSlides).padStart(2, '0')}</span>
          </div>

          <div className="max-w-2xl space-y-6">
            <h2
              className="font-bengali text-3xl font-bold leading-tight tracking-tight text-[#F5F2ED] sm:text-4xl lg:text-5xl"
              style={{ textWrap: 'balance' }}
            >
              {title}
            </h2>
            <p className="text-base leading-relaxed text-[#D5CEC3]">
              {t(
                'প্রশ্নোত্তর ও সরাসরি ডেমোর জন্য নিচের বোতাম ব্যবহার করুন।',
                'Explore the live prototype directly or revisit any section of the deck.'
              )}
            </p>
            {interactive && (
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate('translator')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#8B0D1A] px-5 py-2.5 text-sm font-medium text-[#F5F2ED] transition-colors hover:bg-[#A81423] whitespace-nowrap shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5F2ED]"
                >
                  <span>{t('লাইভ ট্রান্সলেটর খুলুন', 'Launch Live Translator')}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setCurrentIndex(0)}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#F5F2ED]/20 bg-[#141112]/80 px-5 py-2.5 text-sm font-medium text-[#F5F2ED] transition-colors hover:border-[#F5F2ED]/40 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t('প্রথম স্লাইডে ফিরুন', 'Restart Deck')}</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F2ED]/15 pt-5 text-xs text-[#D5CEC3]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>{t('টিম Tensor_Titan', 'Team Tensor_Titan')}</span>
              <span aria-hidden="true">·</span>
              <span>MD. Emon Hossain</span>
            </div>
            <a
              href="https://github.com/mohammademon10/Bhasha-Drishti"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[#F5F2ED] hover:text-[#EC4A5D] transition-colors"
            >
              <Github className="h-3.5 w-3.5" />
              <span>mohammademon10/Bhasha-Drishti</span>
            </a>
          </div>
        </div>
      </div>
    );
  };

  const progressFraction = (currentIndex + 1) / totalSlides;

  return (
    <div className="space-y-5">
      {/* Mode Switcher: Congress Day Kit | Pitch Slides */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="inline-flex items-center gap-1 rounded-lg border border-[#F5F2ED]/12 bg-[#120F10] p-1">
          <button
            onClick={() => setActiveTab('kit')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'kit'
                ? 'bg-[#8B0D1A] text-[#F5F2ED]'
                : 'text-[#B0A89B] hover:text-[#F5F2ED]'
            }`}
          >
            {t('কংগ্রেস ডে কিট', 'Congress Day Kit')}
          </button>
          <button
            onClick={() => setActiveTab('slides')}
            className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'slides'
                ? 'bg-[#8B0D1A] text-[#F5F2ED]'
                : 'text-[#B0A89B] hover:text-[#F5F2ED]'
            }`}
          >
            {t('পিচ স্লাইড (১১)', 'Pitch Slides (11)')}
          </button>
        </div>

        <span className="text-xs text-[#B0A89B]">
          {t('কংগ্রেস ডে ডেডলাইন: ২৬ ডিসেম্বর ২০২৬, ২:০০ PM UTC', 'Congress Day Deadline: Dec 26, 2026, 2:00 PM UTC')}
        </span>
      </div>

      {activeTab === 'kit' && <CongressDayKitPanel onNavigate={onNavigate} />}

      {activeTab === 'slides' && (
      <>
      {/* Main Interactive Slide Stage */}
      <div
        ref={deckContainerRef}
        className={`flex flex-col ${
          isFullscreen
            ? 'fixed inset-0 z-50 bg-[#060606] p-4 sm:p-6 justify-center'
            : ''
        }`}
      >
        <div
          className={`relative w-full overflow-hidden rounded-xl border border-[#F5F2ED]/12 bg-[#0B0B0B] shadow-2xl ${
            isFullscreen ? 'mx-auto max-h-[82vh] max-w-[1440px] aspect-[16/9]' : 'min-h-[500px] lg:aspect-[16/9] lg:min-h-0'
          }`}
        >
          {/* Thin compositor-only progress bar */}
          <div className="absolute inset-x-0 top-0 z-20 h-[2px] bg-[#F5F2ED]/10">
            <div
              className="h-full w-full origin-left bg-[#C71B2F] transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${progressFraction})` }}
            />
          </div>

          {renderSlideFrame(activeSlide, true)}
        </div>

        {/* Clean Presenter Control Bar (below stage) */}
        <div
          className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] px-4 py-3 ${
            isFullscreen ? 'mx-auto w-full max-w-[1440px]' : ''
          }`}
        >
          {/* Left: Prev / Counter / Next */}
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrev}
              disabled={currentIndex === 0}
              aria-label="Previous slide"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5F2ED]/12 text-[#F5F2ED] transition-colors hover:bg-[#1E181A] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5F2ED]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="px-2 font-mono text-xs text-[#D5CEC3] tabular-nums whitespace-nowrap shrink-0">
              {String(currentIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
            </div>
            <button
              onClick={goToNext}
              disabled={currentIndex === totalSlides - 1}
              aria-label="Next slide"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5F2ED]/12 text-[#F5F2ED] transition-colors hover:bg-[#1E181A] disabled:opacity-35 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F5F2ED]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Center: Compact 180s Pitch Timer */}
          <div className="flex items-center gap-2 rounded-lg border border-[#F5F2ED]/10 bg-[#0B0B0B] px-3 py-1.5">
            <span
              className={`font-mono text-xs tabular-nums whitespace-nowrap shrink-0 ${
                timerSeconds > PITCH_TARGET_SECONDS ? 'text-[#EC4A5D]' : 'text-[#F5F2ED]'
              }`}
            >
              {formatTimer(timerSeconds)} / 03:00
            </span>
            <button
              onClick={() => setIsTimerRunning((prev) => !prev)}
              aria-label={isTimerRunning ? 'Pause timer' : 'Start timer'}
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[#D5CEC3] hover:bg-[#1E181A] hover:text-[#F5F2ED] transition-colors"
            >
              {isTimerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={() => {
                setIsTimerRunning(false);
                setTimerSeconds(0);
              }}
              aria-label="Reset timer"
              className="inline-flex h-7 w-7 items-center justify-center rounded text-[#D5CEC3] hover:bg-[#1E181A] hover:text-[#F5F2ED] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Right: Notes, Overview, Print, Fullscreen */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowNotes((prev) => !prev)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                showNotes
                  ? 'border-[#8B0D1A] bg-[#8B0D1A]/25 text-[#F5F2ED]'
                  : 'border-[#F5F2ED]/12 text-[#D5CEC3] hover:bg-[#1E181A] hover:text-[#F5F2ED]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>{t('নোট', 'Notes')}</span>
            </button>
            <button
              onClick={() => setShowOverview(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#F5F2ED]/12 px-3 text-xs font-medium text-[#D5CEC3] transition-colors hover:bg-[#1E181A] hover:text-[#F5F2ED] whitespace-nowrap shrink-0"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{t('সব স্লাইড', 'All Slides')}</span>
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#F5F2ED]/12 px-3 text-xs font-medium text-[#D5CEC3] transition-colors hover:bg-[#1E181A] hover:text-[#F5F2ED] whitespace-nowrap shrink-0 print:hidden"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t('প্রিন্ট / PDF', 'Print / PDF')}</span>
            </button>
            <button
              onClick={toggleFullscreen}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#8B0D1A] px-3.5 text-xs font-medium text-[#F5F2ED] transition-colors hover:bg-[#A81423] whitespace-nowrap shrink-0"
            >
              {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? t('বের হন', 'Exit') : t('প্রেজেন্ট', 'Present')}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Speaker Notes */}
        {showNotes && (
          <div
            className={`mt-3 rounded-xl border border-[#F5F2ED]/10 bg-[#141112] p-5 ${
              isFullscreen ? 'mx-auto w-full max-w-[1440px]' : ''
            }`}
          >
            <div className="mb-2 flex items-center justify-between text-xs text-[#B0A89B]">
              <span>{t('স্পিকার নোট', 'Speaker Notes')}</span>
              <span className="font-mono tabular-nums">{activeSlide.timingLabel}</span>
            </div>
            <p className="max-w-4xl text-sm leading-relaxed text-[#E8E3DB]">
              {t(activeSlide.speakerNotesBn, activeSlide.speakerNotesEn)}
            </p>
          </div>
        )}
      </div>

      {/* Horizontal Slide Jump Strip */}
      <div className="flex gap-2 overflow-x-auto pb-1 print:hidden">
        {PROJECT_SLIDES.map((slide, idx) => {
          const isCurrent = idx === currentIndex;
          return (
            <button
              key={slide.id}
              onClick={() => setCurrentIndex(idx)}
              className={`flex min-w-[150px] shrink-0 flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                isCurrent
                  ? 'border-[#8B0D1A] bg-[#8B0D1A]/15 text-[#F5F2ED]'
                  : 'border-[#F5F2ED]/10 bg-[#120F10] text-[#B0A89B] hover:border-[#F5F2ED]/25 hover:text-[#F5F2ED]'
              }`}
            >
              <span className="font-mono text-[11px] tabular-nums text-[#EC4A5D]">{slide.number}</span>
              <span className="mt-1 line-clamp-1 text-xs font-medium">
                {t(slide.kickerBn, slide.kickerEn)}
              </span>
            </button>
          );
        })}
      </div>

      {/* Keyboard shortcut hint (quiet text, no pills) */}
      <p className="text-xs text-[#8A8275] print:hidden">
        {t(
          'কীবোর্ড শর্টকাট: তীর চিহ্ন বা Space (পরবর্তী/পূর্ববর্তী) · F (ফুলস্ক্রিন) · G (সব স্লাইড) · N (স্পিকার নোট)',
          'Shortcuts: Arrow keys or Space to advance · F fullscreen · G all slides · N speaker notes'
        )}
      </p>

      {/* Slide Overview Grid Modal */}
      {showOverview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Slide overview"
          className="fixed inset-0 z-50 flex flex-col bg-[#060606]/95 p-6 backdrop-blur-sm overflow-y-auto"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-[#F5F2ED]/12 pb-4">
            <h3 className="text-lg font-semibold text-[#F5F2ED]">
              {t('সকল স্লাইড (১১)', 'All Slides (11)')}
            </h3>
            <button
              onClick={() => setShowOverview(false)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#F5F2ED]/15 text-[#F5F2ED] hover:bg-[#1E181A]"
              aria-label="Close slide overview"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mx-auto mt-6 grid w-full max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PROJECT_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                onClick={() => {
                  setCurrentIndex(idx);
                  setShowOverview(false);
                }}
                className={`flex flex-col items-start justify-between rounded-lg border p-5 text-left transition-colors ${
                  idx === currentIndex
                    ? 'border-[#8B0D1A] bg-[#8B0D1A]/15'
                    : 'border-[#F5F2ED]/12 bg-[#120F10] hover:border-[#F5F2ED]/30'
                }`}
              >
                <div className="flex w-full items-center justify-between text-xs text-[#B0A89B]">
                  <span className="font-mono tabular-nums text-[#EC4A5D]">{slide.number}</span>
                  <span className="font-mono tabular-nums">{slide.timingLabel}</span>
                </div>
                <div className="mt-4 space-y-1">
                  <div className="text-xs text-[#B0A89B]">{t(slide.kickerBn, slide.kickerEn)}</div>
                  <div className="line-clamp-2 text-sm font-semibold text-[#F5F2ED]">
                    {t(slide.titleBn, slide.titleEn)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Print-only full deck output (one slide per landscape page) */}
      <div className="hidden print:block print-slides-root">
        {PROJECT_SLIDES.map((slide) => (
          <div key={slide.id} className="print-slide-page">
            {renderSlideFrame(slide, false)}
          </div>
        ))}
      </div>
      </>
      )}
    </div>
  );
};
