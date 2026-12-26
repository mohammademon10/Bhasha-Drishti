import React, { useState, useEffect } from 'react';
import {
  Copy,
  Check,
  Download,
  Play,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import type { AppView } from './NavigationSidebar';
import {
  PRE_JUDGMENT_GAPS,
  SUBMISSION_SCORE_GAPS,
  APPROACH_COMPARISON,
  JUDGING_CRITERIA,
  VIDEO_SCENES_180S,
  PORTAL_CHECKLIST,
  buildCongressDayMarkdown,
} from '../data/congressDayPack';

interface CongressDayKitPanelProps {
  onNavigate: (view: AppView) => void;
}

interface EndpointCheckResult {
  endpoint: string;
  ok: boolean;
  status: number;
  latencyMs: number;
  summary: string;
}

const CHECKLIST_STORAGE_KEY = 'bhasha_drishti_congress_checklist_v1';

export const CongressDayKitPanel: React.FC<CongressDayKitPanelProps> = ({ onNavigate }) => {
  const { language, t } = useLanguage();
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedCriterion, setExpandedCriterion] = useState<string>('impact');
  const [isCheckingApi, setIsCheckingApi] = useState(false);
  const [apiResults, setApiResults] = useState<EndpointCheckResult[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checkedIds));
    } catch {}
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = PORTAL_CHECKLIST.filter((item) => checkedIds[item.id]).length;

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Fallback textarea copy
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    }
  };

  const handleCopyScript = () => {
    const scriptText = VIDEO_SCENES_180S.map(
      (s) =>
        `${s.timestamp} — ${language === 'bn' ? s.stageBn : s.stageEn}\n${language === 'bn' ? s.scriptBn : s.scriptEn}`
    ).join('\n\n');
    copyText('script', scriptText);
  };

  const handleCopyBrief = () => {
    copyText('brief', buildCongressDayMarkdown());
  };

  const handleDownloadBrief = () => {
    const content = buildCongressDayMarkdown();
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'CONGRESS_DAY_SUBMISSION_PACK.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const runLiveApiChecks = async () => {
    setIsCheckingApi(true);
    const targets = [
      { url: '/api/health', label: 'GET /api/health' },
      { url: '/api/labels', label: 'GET /api/labels' },
      { url: '/api/sign-clips?query=pain', label: 'GET /api/sign-clips?query=pain' },
    ];

    const results: EndpointCheckResult[] = [];
    for (const target of targets) {
      const start = performance.now();
      try {
        const res = await fetch(target.url, { method: 'GET' });
        const latencyMs = Math.round(performance.now() - start);
        const data = await res.json().catch(() => ({}));
        let summary = `HTTP ${res.status}`;
        if (target.url === '/api/health') {
          summary = `provider: ${data.active_provider || 'unknown'} · classes: ${data.supported_classes ?? '?'} · threshold: ${data.confidence_threshold ?? '?'}`;
        } else if (target.url === '/api/labels') {
          summary = `total labels: ${data.total ?? (Array.isArray(data.labels) ? data.labels.length : '?')}`;
        } else {
          summary = `matched: ${String(data.matched)} · gloss: ${data.clip?.glossEn || 'none'}`;
        }
        results.push({ endpoint: target.label, ok: res.ok, status: res.status, latencyMs, summary });
      } catch (err: any) {
        results.push({
          endpoint: target.label,
          ok: false,
          status: 0,
          latencyMs: Math.round(performance.now() - start),
          summary: err?.message || 'Network error',
        });
      }
    }

    setApiResults(results);
    setIsCheckingApi(false);
  };

  return (
    <div className="space-y-8 text-[#F5F2ED]">
      {/* Header Summary */}
      <div className="rounded-xl border border-[#F5F2ED]/12 bg-[#120F10] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="max-w-2xl space-y-2.5">
            <div className="text-xs text-[#B0A89B]">
              <span>Healthsphere AI — CareAnywhere</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>AIBC v4.0</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>Deadline: Dec 26, 2026, 2:00 PM UTC</span>
            </div>
            <h2 className="font-bengali text-2xl font-semibold tracking-tight text-[#F5F2ED] sm:text-3xl">
              {t('কংগ্রেস ডে সাবমিশন ও রুব্রিক প্যাক', 'Congress Day Submission & Rubric Pack')}
            </h2>
            <p className="text-sm leading-relaxed text-[#D5CEC3]">
              {t(
                'আপনার আপলোড করা PDF-এর বাকি স্কোর গ্যাপ, ৩ মিনিটের ভিডিও স্ক্রিপ্ট, লাইভ API প্রমাণ এবং ৫টি বিচারক মানদণ্ডের সৎ প্রমাণ ব্রিফ এক জায়গায়।',
                'Exact remaining score gaps from your portal PDF, the 180-second Patient Intake -> Triage -> Referral script, live endpoint checks, and an honest judge evidence brief.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleCopyBrief}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#F5F2ED]/15 bg-[#1A1517] px-4 text-xs font-medium text-[#F5F2ED] hover:border-[#F5F2ED]/35 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedKey === 'brief' ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copiedKey === 'brief' ? t('কপি হয়েছে', 'Copied') : t('সম্পূর্ণ ব্রিফ কপি', 'Copy Full Brief')}</span>
            </button>
            <button
              onClick={handleDownloadBrief}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#8B0D1A] px-4 text-xs font-medium text-[#F5F2ED] hover:bg-[#A81423] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{t('Markdown ডাউনলোড', 'Download .md')}</span>
            </button>
          </div>
        </div>

        {/* Score Snapshot */}
        <div className="mt-6 grid gap-6 border-t border-[#F5F2ED]/12 pt-6 sm:grid-cols-3">
          <div>
            <div className="text-xs text-[#B0A89B]">Pre-Judgment Score</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#F5F2ED] tabular-nums">
              375 / 425 <span className="text-sm font-normal text-[#EC4A5D]">(-50)</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#B0A89B]">Submission Score</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#F5F2ED] tabular-nums">
              204 / 215 <span className="text-sm font-normal text-[#EC4A5D]">(-11)</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-[#B0A89B]">{t('বাকি চেকলিস্ট সম্পন্ন', 'Remaining Tasks Checked')}</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#F5F2ED] tabular-nums">
              {completedCount} / {PORTAL_CHECKLIST.length}
            </div>
          </div>
        </div>
      </div>

      {/* Action Checklist */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#F5F2ED]/12 pb-3">
          <h3 className="text-lg font-semibold text-[#F5F2ED]">
            {t('এখন বাকি কাজগুলো (অগ্রাধিকার অনুযায়ী)', 'Remaining Action Items (Priority Order)')}
          </h3>
          <span className="text-xs text-[#B0A89B]">
            {t('স্বয়ংক্রিয়ভাবে ব্রাউজারে সংরক্ষিত', 'Saved locally in browser')}
          </span>
        </div>

        <div className="divide-y divide-[#F5F2ED]/10 rounded-xl border border-[#F5F2ED]/10 bg-[#120F10]">
          {PORTAL_CHECKLIST.map((item) => {
            const done = Boolean(checkedIds[item.id]);
            return (
              <label
                key={item.id}
                className="flex cursor-pointer items-start gap-4 p-4 sm:p-5 transition-colors hover:bg-[#191416]"
              >
                <input
                  type="checkbox"
                  checked={done}
                  onChange={() => toggleCheck(item.id)}
                  className="mt-1 h-4 w-4 accent-[#8B0D1A] shrink-0"
                />
                <div className="flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-sm font-medium ${done ? 'line-through text-[#8A8275]' : 'text-[#F5F2ED]'}`}>
                      {t(item.labelBn, item.labelEn)}
                    </span>
                    <span className={`font-mono text-xs tabular-nums ${item.priority === 'critical' ? 'text-[#EC4A5D]' : 'text-[#B0A89B]'}`}>
                      {item.pointsTag}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#D5CEC3]">
                    {t(item.detailBn, item.detailEn)}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Score Breakdown Tables */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] p-6">
          <h3 className="mb-4 text-base font-semibold text-[#F5F2ED]">
            Pre-Judgment Gaps (375 / 425)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F5F2ED]/12 text-[#B0A89B]">
                  <th className="py-2 pr-3 font-medium">Section</th>
                  <th className="py-2 pr-3 font-medium text-right">Score</th>
                  <th className="py-2 font-medium text-right">Gap</th>
                </tr>
              </thead>
              <tbody>
                {PRE_JUDGMENT_GAPS.map((row) => (
                  <tr key={row.category} className="border-b border-[#F5F2ED]/8 align-top">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-[#F5F2ED]">{row.category}</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[#B0A89B]">
                        {t(row.actionBn, row.actionEn)}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[#D5CEC3] whitespace-nowrap">
                      {row.current}/{row.max}
                    </td>
                    <td className={`py-3 text-right font-mono tabular-nums whitespace-nowrap ${row.missing > 0 ? 'text-[#EC4A5D]' : 'text-[#10B981]'}`}>
                      {row.missing > 0 ? `-${row.missing}` : 'Done'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] p-6">
          <h3 className="mb-4 text-base font-semibold text-[#F5F2ED]">
            Submission Score Gaps (204 / 215)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F5F2ED]/12 text-[#B0A89B]">
                  <th className="py-2 pr-3 font-medium">Section</th>
                  <th className="py-2 pr-3 font-medium text-right">Score</th>
                  <th className="py-2 font-medium text-right">Gap</th>
                </tr>
              </thead>
              <tbody>
                {SUBMISSION_SCORE_GAPS.map((row) => (
                  <tr key={row.category} className="border-b border-[#F5F2ED]/8 align-top">
                    <td className="py-3 pr-3">
                      <div className="font-medium text-[#F5F2ED]">{row.category}</div>
                      <div className="mt-0.5 text-[11px] leading-relaxed text-[#B0A89B]">
                        {t(row.actionBn, row.actionEn)}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-right font-mono tabular-nums text-[#D5CEC3] whitespace-nowrap">
                      {row.current}/{row.max}
                    </td>
                    <td className={`py-3 text-right font-mono tabular-nums whitespace-nowrap ${row.missing > 0 ? 'text-[#EC4A5D]' : 'text-[#10B981]'}`}>
                      {row.missing > 0 ? `-${row.missing}` : 'Done'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Live Endpoint Verification Proof */}
      <section className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#F5F2ED]">
              {t('লাইভ API প্রমাণ যাচাই (বিচারকদের জন্য)', 'Live API Verification Proof')}
            </h3>
            <p className="text-xs text-[#D5CEC3]">
              {t(
                'আসল ব্যাকএন্ড এন্ডপয়েন্টগুলোতে সরাসরি রিকোয়েস্ট পাঠিয়ে স্ট্যাটাস ও লেটেন্সি যাচাই করুন।',
                'Calls real server routes directly from this browser and reports HTTP status and measured latency.'
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={runLiveApiChecks}
              disabled={isCheckingApi}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8B0D1A] px-4 text-xs font-medium text-[#F5F2ED] hover:bg-[#A81423] disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{isCheckingApi ? t('যাচাই চলছে...', 'Checking...') : t('লাইভ API চেক চালান', 'Run Live API Check')}</span>
            </button>
            <button
              onClick={() => onNavigate('translator')}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#F5F2ED]/15 px-3 text-xs text-[#F5F2ED] hover:bg-[#1E181A] whitespace-nowrap shrink-0"
            >
              <span>{t('ইনটেক ডেমো', 'Intake Demo')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {apiResults.length > 0 && (
          <div className="overflow-x-auto border-t border-[#F5F2ED]/12 pt-3">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#F5F2ED]/10 text-[#B0A89B]">
                  <th className="py-2 pr-4 font-medium">Endpoint</th>
                  <th className="py-2 pr-4 font-medium">Status</th>
                  <th className="py-2 pr-4 font-medium">Latency</th>
                  <th className="py-2 font-medium">Response</th>
                </tr>
              </thead>
              <tbody>
                {apiResults.map((r) => (
                  <tr key={r.endpoint} className="border-b border-[#F5F2ED]/8">
                    <td className="py-2.5 pr-4 font-mono text-[#F5F2ED]">{r.endpoint}</td>
                    <td className={`py-2.5 pr-4 font-mono tabular-nums ${r.ok ? 'text-[#10B981]' : 'text-[#EC4A5D]'}`}>
                      {r.ok ? `OK (${r.status})` : `ERR (${r.status})`}
                    </td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-[#D5CEC3]">{r.latencyMs} ms</td>
                    <td className="py-2.5 text-[#D5CEC3]">{r.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 180-Second Video Script */}
      <section className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F2ED]/12 pb-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#F5F2ED]">
              {t('১৮০ সেকেন্ডের ভিডিও স্ক্রিপ্ট (Patient Intake → Triage → Referral)', '180-Second Video Script (Patient Intake → Triage → Referral)')}
            </h3>
            <p className="text-xs text-[#D5CEC3]">
              {t(
                'ইউটিউবে আপলোডের পর নিচের টাইমস্ট্যাম্পগুলো ভিডিও বিবরণে (description) যুক্ত করুন।',
                'Copy directly into your teleprompter and paste the timestamps into your YouTube description.'
              )}
            </p>
          </div>
          <button
            onClick={handleCopyScript}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#F5F2ED]/15 bg-[#1A1517] px-4 text-xs font-medium text-[#F5F2ED] hover:border-[#F5F2ED]/35 whitespace-nowrap shrink-0"
          >
            {copiedKey === 'script' ? <Check className="h-3.5 w-3.5 text-[#10B981]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copiedKey === 'script' ? t('স্ক্রিপ্ট কপি হয়েছে', 'Script Copied') : t('স্ক্রিপ্ট কপি করুন', 'Copy Script')}</span>
          </button>
        </div>

        <div className="space-y-4">
          {VIDEO_SCENES_180S.map((scene) => (
            <div key={scene.timestamp} className="grid gap-3 border-b border-[#F5F2ED]/8 pb-4 last:border-b-0 last:pb-0 md:grid-cols-12">
              <div className="md:col-span-3 space-y-1">
                <div className="font-mono text-xs text-[#EC4A5D] tabular-nums">{scene.timestamp}</div>
                <div className="text-sm font-semibold text-[#F5F2ED]">{t(scene.stageBn, scene.stageEn)}</div>
                <div className="text-[11px] leading-relaxed text-[#B0A89B]">{t(scene.actionBn, scene.actionEn)}</div>
              </div>
              <p className="text-sm leading-relaxed text-[#E8E3DB] md:col-span-9">
                "{t(scene.scriptBn, scene.scriptEn)}"
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Existing Approach Comparison Matrix */}
      <section className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10] p-6 space-y-4">
        <h3 className="text-base font-semibold text-[#F5F2ED]">
          {t('বিদ্যমান সমাধানগুলোর সাথে তুলনা', 'Comparison Against Existing Approaches')}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#F5F2ED]/12 text-[#B0A89B]">
                <th className="py-2.5 pr-4 font-medium">Approach</th>
                <th className="py-2.5 pr-4 font-medium">BdSL Native</th>
                <th className="py-2.5 pr-4 font-medium">Availability</th>
                <th className="py-2.5 pr-4 font-medium">Low Bandwidth</th>
                <th className="py-2.5 font-medium">Clinical Safety</th>
              </tr>
            </thead>
            <tbody>
              {APPROACH_COMPARISON.map((row) => {
                const isOurs = row.approach.startsWith('Bhasha Drishti');
                return (
                  <tr
                    key={row.approach}
                    className={`border-b border-[#F5F2ED]/8 ${isOurs ? 'text-[#F5F2ED] font-medium bg-[#8B0D1A]/10' : 'text-[#D5CEC3]'}`}
                  >
                    <td className="py-3 pr-4 pl-2">{row.approach}</td>
                    <td className="py-3 pr-4">{row.bdslNative}</td>
                    <td className="py-3 pr-4">{row.availability}</td>
                    <td className="py-3 pr-4">{row.lowBandwidth}</td>
                    <td className="py-3 pr-2">{row.clinicalSafety}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5 Rubric Criteria Evidence Accordion */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-[#F5F2ED]">
          {t('৫টি বিচারক মানদণ্ড ও ২০টি চেকপয়েন্ট', '5 Judging Criteria & 20 Checkpoints')}
        </h3>
        <div className="space-y-2">
          {JUDGING_CRITERIA.map((criterion) => {
            const isOpen = expandedCriterion === criterion.id;
            return (
              <div key={criterion.id} className="rounded-xl border border-[#F5F2ED]/10 bg-[#120F10]">
                <button
                  onClick={() => setExpandedCriterion(isOpen ? '' : criterion.id)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <div>
                    <div className="text-sm font-semibold text-[#F5F2ED]">{t(criterion.nameBn, criterion.nameEn)}</div>
                    <div className="mt-0.5 text-xs text-[#B0A89B]">{t(criterion.focusBn, criterion.focusEn)}</div>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="h-4 w-4 text-[#B0A89B] shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-[#B0A89B] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="space-y-4 border-t border-[#F5F2ED]/10 px-5 pb-5 pt-4">
                    {criterion.checkpoints.map((cp) => (
                      <div key={cp.title} className="space-y-1 border-b border-[#F5F2ED]/8 pb-3 last:border-b-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#F5F2ED]">{cp.title}</span>
                          <span
                            className={`font-mono ${
                              cp.status === 'verified'
                                ? 'text-[#10B981]'
                                : cp.status === 'partial'
                                ? 'text-[#F59E0B]'
                                : 'text-[#EC4A5D]'
                            }`}
                          >
                            {cp.status === 'verified' ? 'Observed' : cp.status === 'partial' ? 'Partial' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-[#D5CEC3]">
                          <strong className="font-medium text-[#F5F2ED]">{t('প্রমাণ: ', 'Evidence: ')}</strong>
                          {t(cp.evidenceBn, cp.evidenceEn)}
                        </p>
                        <p className="text-xs leading-relaxed text-[#B0A89B]">
                          <strong className="font-medium text-[#D5CEC3]">{t('বাকি গ্যাপ: ', 'Gap: ')}</strong>
                          {t(cp.gapBn, cp.gapEn)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
