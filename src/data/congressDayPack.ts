export interface ScoreGapRow {
  category: string;
  current: number;
  max: number;
  missing: number;
  actionEn: string;
  actionBn: string;
}

export interface RubricCheckpoint {
  title: string;
  evidenceEn: string;
  evidenceBn: string;
  status: 'verified' | 'partial' | 'pending';
  gapEn: string;
  gapBn: string;
}

export interface JudgingCriterion {
  id: string;
  nameEn: string;
  nameBn: string;
  focusEn: string;
  focusBn: string;
  checkpoints: RubricCheckpoint[];
}

export interface VideoScene {
  timestamp: string;
  stageEn: string;
  stageBn: string;
  actionEn: string;
  actionBn: string;
  scriptEn: string;
  scriptBn: string;
}

export interface ChecklistTask {
  id: string;
  pointsTag: string;
  labelEn: string;
  labelBn: string;
  detailEn: string;
  detailBn: string;
  priority: 'critical' | 'high' | 'medium';
}

export const PRE_JUDGMENT_GAPS: ScoreGapRow[] = [
  {
    category: 'AI Detail Usage',
    current: 194,
    max: 232,
    missing: 38,
    actionEn: 'Fill remaining token optimization, guardrail/eval, and prompt-iteration detail fields in the portal using the brief below.',
    actionBn: 'নিচের ব্রিফ থেকে বাকি টোকেন অপটিমাইজেশন, গার্ডরেইল/ইভাল ও প্রম্পট বিবরণ পোর্টালে পূরণ করুন।',
  },
  {
    category: 'Basics',
    current: 141,
    max: 149,
    missing: 8,
    actionEn: 'Double-check concise problem baseline, beneficiary reach, and explicit single-frame/pilot limitations.',
    actionBn: 'সমস্যার বেসলাইন, উপকারভোগী ও সীমাবদ্ধতার সংক্ষিপ্ত বিবরণ পোর্টালে যাচাই করুন।',
  },
  {
    category: 'Links',
    current: 14,
    max: 17,
    missing: 3,
    actionEn: 'Ensure valid 3-minute timestamped YouTube demo URL, live deployed URL, and GitHub repo URL are all saved.',
    actionBn: '৩ মিনিটের ইউটিউব ডেমো ভিডিও লিংক, লাইভ অ্যাপ লিংক ও গিটহাব লিংক নিশ্চিত করুন।',
  },
  {
    category: 'Team',
    current: 6,
    max: 7,
    missing: 1,
    actionEn: 'Complete the missing profile/role line for Lead Builder (MD. Emon Hossain) on the Team tab.',
    actionBn: 'টিম ট্যাবে MD. Emon Hossain-এর বাকি প্রোফাইল/রোল তথ্য সম্পন্ন করুন।',
  },
  {
    category: 'Build Provenance',
    current: 20,
    max: 20,
    missing: 0,
    actionEn: 'Complete (20/20). Keep unchanged.',
    actionBn: 'সম্পন্ন (২০/২০)। পরিবর্তনের প্রয়োজন নেই।',
  },
];

export const SUBMISSION_SCORE_GAPS: ScoreGapRow[] = [
  {
    category: 'AI-Native Build',
    current: 103,
    max: 110,
    missing: 7,
    actionEn: 'Attach concrete structured-output schema summary, abstention threshold (0.80), and prompt library notes.',
    actionBn: 'JSON স্কিমা, ০.৮০ অ্যাবস্টেনশন থ্রেশহোল্ড ও প্রম্পট লাইব্রেরি নোট যুক্ত করুন।',
  },
  {
    category: 'Proof',
    current: 23,
    max: 25,
    missing: 2,
    actionEn: 'Record timestamped YouTube walkthrough showing live Patient Intake → Triage → Referral and run live API check.',
    actionBn: 'Patient Intake → Triage → Referral-এর লাইভ টাইমস্ট্যাম্পড ইউটিউব ডেমো ও API চেক যুক্ত করুন।',
  },
  {
    category: 'Data Lifecycle',
    current: 23,
    max: 25,
    missing: 2,
    actionEn: 'Explicitly document signer-disjoint split plan, dataset licences, and zero-retention RAM disposal.',
    actionBn: 'সাইনার-ভিত্তিক বিভাজন, ডেটাসেট লাইসেন্স ও জিরো-রিটেনশন RAM নীতি স্পষ্টভাবে লিখুন।',
  },
  {
    category: 'Story',
    current: 30,
    max: 30,
    missing: 0,
    actionEn: 'Complete (30/30).',
    actionBn: 'সম্পন্ন (৩০/৩০)।',
  },
  {
    category: 'Ready to Submit',
    current: 25,
    max: 25,
    missing: 0,
    actionEn: 'Complete (25/25).',
    actionBn: 'সম্পন্ন (২৫/২৫)।',
  },
];

export const APPROACH_COMPARISON = [
  {
    approach: 'Human BdSL Interpreter',
    bdslNative: 'Full',
    availability: 'Scarce & scheduled',
    lowBandwidth: 'In-person / video',
    clinicalSafety: 'Gold standard',
  },
  {
    approach: 'ASL-Only Sign AI Tools',
    bdslNative: 'No (ASL grammar)',
    availability: 'Online only',
    lowBandwidth: 'Varies',
    clinicalSafety: 'Mismatch risk for BdSL',
  },
  {
    approach: 'Generic Text / Chat Apps',
    bdslNative: 'No sign support',
    availability: 'Any phone',
    lowBandwidth: 'Low',
    clinicalSafety: 'Hard for low-literacy signing',
  },
  {
    approach: 'Bhasha Drishti (Ours)',
    bdslNative: 'BdSLW60-mapped (60)',
    availability: '24/7 browser desk',
    lowBandwidth: 'Resized frame <=512px',
    clinicalSafety: '80% abstention + human escalation',
  },
];

export const JUDGING_CRITERIA: JudgingCriterion[] = [
  {
    id: 'impact',
    nameEn: '1. Impact (1–20)',
    nameBn: '১. প্রভাব (১–২০)',
    focusEn: 'Access, triage speed, underserved reach',
    focusBn: 'প্রবেশাধিকার, ট্রায়াজ গতি ও সুবিধাবঞ্চিতদের নাগাল',
    checkpoints: [
      {
        title: '1. Identified beneficiary & importance',
        status: 'verified',
        evidenceEn: 'Over 3M deaf and hard-of-hearing citizens in Bangladesh who rely on BdSL across hospital reception, triage, and pharmacy desks.',
        evidenceBn: 'বাংলাদেশের ৩০ লক্ষাধিক শ্রবণ ও বাক্‌প্রতিবন্ধী মানুষ, যারা হাসপাতালের রিসেপশন, ট্রায়াজ ও ফার্মেসিতে BdSL ব্যবহার করেন।',
        gapEn: 'Keep exact national source cited when referencing population estimates.',
        gapBn: 'জনসংখ্যার পরিসংখ্যানের জন্য নির্ভরযোগ্য সরকারি সূত্র সংযুক্ত রাখুন।',
      },
      {
        title: '2. Measurable baseline & improvement',
        status: 'partial',
        evidenceEn: '60-class clinical vocabulary active with live abstention threshold (0.80) and local latency instrumentation via /api/health & /api/predict.',
        evidenceBn: '৬০-শব্দের ক্লিনিক্যাল ভোকাবুলারি, ০.৮০ অ্যাবস্টেনশন গেট ও লাইভ লেটেন্সি পরিমাপ সক্রিয়।',
        gapEn: 'Field baseline (median intake wait time with/without tool) is NOT yet measured — pending 4–6 week clinic pilot.',
        gapBn: 'হাসপাতালের বাস্তব পাইলট বেসলাইন এখনো পরিমাপ করা হয়নি (৪–৬ সপ্তাহের পাইলটে প্রস্তাবিত)।',
      },
      {
        title: '3. Practical adoption & accessibility',
        status: 'verified',
        evidenceEn: 'Zero special hardware required; runs in standard browsers with EN/BN toggle, high-contrast mode, large text toggle, keyboard shortcuts, and Bengali TTS fallback.',
        evidenceBn: 'কোনো বিশেষ হার্ডওয়্যার লাগে না; সাধারণ ব্রাউজারে EN/BN টগল, হাই-কন্ট্রাস্ট, বড় ফন্ট ও বাংলা ভয়েস সাপোর্ট রয়েছে।',
        gapEn: 'Conduct usability sessions with 5–8 Deaf/BdSL signers to validate caption clarity.',
        gapBn: '৫–৮ জন BdSL ব্যবহারকারীর সাথে ব্যবহারযোগ্যতা পরীক্ষা বাকি।',
      },
      {
        title: '4. Economic / societal sustainability',
        status: 'partial',
        evidenceEn: 'Free basic access for Deaf patients; institutional license / NGO / CSR model documented in docs/BUSINESS_MODEL.md.',
        evidenceBn: 'সাধারণ রোগীদের জন্য বিনামূল্যে সেবা; প্রাতিষ্ঠানিক লাইসেন্স/এনজিও মডেল নথিভুক্ত।',
        gapEn: 'Hospital willingness-to-pay and deployment cost per desk remain unvalidated hypotheses.',
        gapBn: 'হাসপাতালের ব্যয় ও লাইসেন্স মূল্য এখনো অনুমান পর্যায়ে আছে।',
      },
    ],
  },
  {
    id: 'creativity',
    nameEn: '2. Creativity (1–20)',
    nameBn: '২. সৃজনশীলতা (১–২০)',
    focusEn: 'Multilingual / offline care workflows',
    focusBn: 'বহুভাষিক ও অফলাইন স্বাস্থ্যসেবা কর্মপ্রবাহ',
    checkpoints: [
      {
        title: '1. Comparison vs existing approaches',
        status: 'verified',
        evidenceEn: 'Explicit matrix comparing Human Interpreter, ASL-only AI tools, generic text apps, and Bhasha Drishti on BdSL fit, bandwidth, and escalation safety.',
        evidenceBn: 'মানব দোভাষী, ASL-কেন্দ্রিক এআই ও সাধারণ টেক্সট অ্যাপের সাথে সরাসরি তুলনা সারণি যুক্ত।',
        gapEn: 'Add direct benchmark numbers once custom BdSL model eval runs on held-out signers.',
        gapBn: 'হোল্ড-আউট সাইনার টেস্ট হলে সরাসরি বেঞ্চমার্ক সংখ্যা যোগ করুন।',
      },
      {
        title: '2. Original AI-enabled workflow',
        status: 'verified',
        evidenceEn: 'Two-way SmartHospital Desk bridges patient camera signing -> Bengali text/TTS AND staff Bengali directives -> decomposed visual sign steps.',
        evidenceBn: 'দ্বি-মুখী স্মার্টহাসপাতাল ডেস্ক রোগীর ইশারা থেকে বাংলা টেক্সট/অডিও এবং চিকিৎসকের নির্দেশনা থেকে সাইন গাইড উভয়ই করে।',
        gapEn: 'Verified video clips signed by consenting native BdSL signers are planned to replace provisional text guides.',
        gapBn: 'সম্মতিপ্রাপ্ত BdSL সাইনারদের ভিডিও ক্লিপ পরবর্তীতে গাইডের স্থলে যুক্ত হবে।',
      },
      {
        title: '3. Working differentiated implementation',
        status: 'verified',
        evidenceEn: 'Working React + Express/Vercel app with 5 live API routes (/health, /labels, /predict, /sign-clips, /translate-desk), offline local-lexicon fallback, and localStorage session log.',
        evidenceBn: '৫টি সক্রিয় API রাউট, অফলাইন লোকাল লেক্সিকন ফলব্যাক ও সেশন লগসহ সম্পূর্ণ কার্যকর ওয়েব অ্যাপ।',
        gapEn: 'Offline LLM/ONNX runtime fallback is architectural roadmap, not yet bundled in browser.',
        gapBn: 'অন-ডিভাইস ONNX/Ollama অফলাইন ফলব্যাক এখনো রোডম্যাপে রয়েছে।',
      },
      {
        title: '4. Defensibility & advantage',
        status: 'partial',
        evidenceEn: 'Language-specific ontology separation allows clean expansion beyond BdSL without leaking ASL assumptions; 60-term clinical mapping built.',
        evidenceBn: 'ভাষা-নির্দিষ্ট শব্দভান্ডার আলাদা থাকায় ভবিষ্যতে অন্যান্য সাইন ভাষায় সম্প্রসারণ সহজ।',
        gapEn: 'Proprietary community-validated clinical video corpus has not yet been collected.',
        gapBn: 'কমিউনিটি-যাচাইকৃত নিজস্ব ক্লিনিক্যাল ভিডিও ডেটাসেট সংগ্রহ বাকি।',
      },
    ],
  },
  {
    id: 'validity',
    nameEn: '3. Validity & Commercial Viability (1–20)',
    nameBn: '৩. বৈধতা ও বাণিজ্যিক সম্ভাব্যতা (১–২০)',
    focusEn: 'Clinically reviewed scenarios, safe escalation, pilot & provider economics',
    focusBn: 'ক্লিনিক্যাল দৃশ্যকল্প, নিরাপদ এস্কেলেশন ও পাইলট অর্থনীতি',
    checkpoints: [
      {
        title: '1. Working functionality & reproducible tests',
        status: 'verified',
        evidenceEn: 'Clean tsc + Vite build, live endpoint checks for /api/health, /api/labels, /api/sign-clips, plus 400 validation on malformed /api/predict and /api/translate-desk payloads.',
        evidenceBn: 'tsc ও Vite বিল্ড সফল, ৫টি API এন্ডপয়েন্ট ও ইনপুট ভ্যালিডেশন সরাসরি পরীক্ষিত।',
        gapEn: 'Automated pytest/Playwright regression suite for held-out video frames is planned.',
        gapBn: 'ভিডিও ফ্রেমের জন্য স্বয়ংক্রিয় রিগ্রেশন টেস্ট সুইট যুক্ত করা বাকি।',
      },
      {
        title: '2. Datasets, metrics & expert validation',
        status: 'partial',
        evidenceEn: '7 documented open sources (BdSLW60, RSBdSL38/Mendeley, BdSL47, Zenodo, MPII Human Pose, Olikbochon, Archive.org). Exact clinical framing avoids invented diagnoses.',
        evidenceBn: '৭টি উন্মুক্ত গবেষণা ডেটাসেট ও রেফারেন্স নথিভুক্ত; অনুমানভিত্তিক রোগ নির্ণয় নিষিদ্ধ।',
        gapEn: 'Pending: formal clinical sign-off from hospital doctors and Deaf/BdSL interpreters.',
        gapBn: 'চিকিৎসক ও BdSL দোভাষীদের আনুষ্ঠানিক ক্লিনিক্যাল রিভিউ এখনো বাকি।',
      },
      {
        title: '3. Customer discovery & adoption evidence',
        status: 'pending',
        evidenceEn: 'Structured interview plan defined (5–8 Deaf/BdSL users, 3–5 teachers/interpreters, 3 institutional admins) in docs/BUSINESS_MODEL.md.',
        evidenceBn: 'সাক্ষাৎকার ও পাইলট পরিকল্পনা docs/BUSINESS_MODEL.md-এ নথিভুক্ত আছে।',
        gapEn: 'No completed LOIs, signed pilots, or interviewed user counts claimed — report honestly as pending.',
        gapBn: 'কোনো স্বাক্ষরিত পাইলট বা LOI এখনো নেই — সৎভাবে পেন্ডিং হিসেবে দেখান।',
      },
      {
        title: '4. Pricing, unit economics & scale assumptions',
        status: 'partial',
        evidenceEn: 'Resized frame payload (<=512px JPEG) keeps vision inference cost low per scan; institutional annual licence + NGO/CSR sponsorship model framed.',
        evidenceBn: 'ছোট JPEG ফ্রেম (<=512px) API খরচ কম রাখে; বার্ষিক প্রাতিষ্ঠানিক লাইসেন্স মডেল প্রস্তাবিত।',
        gapEn: 'Exact cost-per-desk and annual licence price require real pilot usage logs.',
        gapBn: 'প্রতি ডেস্কের প্রকৃত খরচ পাইলট ডেটার মাধ্যমে নির্ধারণ করতে হবে।',
      },
    ],
  },
  {
    id: 'technical',
    nameEn: '4. Relevance & Technical Excellence (1–20)',
    nameBn: '৪. প্রাসঙ্গিকতা ও কারিগরি উৎকর্ষ (১–২০)',
    focusEn: 'Privacy, clinical boundaries, interoperability, low bandwidth',
    focusBn: 'গোপনীয়তা, ক্লিনিক্যাল সীমা, ইন্টারঅপারেবিলিটি ও লো ব্যান্ডউইথ',
    checkpoints: [
      {
        title: '1. Coverage of exact challenge objectives',
        status: 'verified',
        evidenceEn: 'Directly solves SmartHospital / CareAnywhere patient-staff communication barrier via live sign recognition, 2-way desk, emergency shortcuts, and printable pitch/evidence pack.',
        evidenceBn: 'স্মার্টহাসপাতাল/কেয়ারএনিহয়্যারের রোগী-কর্মী যোগাযোগ সমস্যা সরাসরি সমাধান করে।',
        gapEn: 'Full dynamic multi-frame sentence grammar requires temporal sequence model deployment.',
        gapBn: 'ধারাবাহিক বহু-ফ্রেম ব্যাকরণের জন্য টেম্পোরাল মডেল সংযুক্তি বাকি।',
      },
      {
        title: '2. Data, architecture & interoperability',
        status: 'verified',
        evidenceEn: 'Decoupled REST JSON endpoints (/api/health, /api/labels, /api/predict, /api/sign-clips, /api/translate-desk) ready for hospital kiosk/HIS integration; server.ts runs identically on Node or Vercel.',
        evidenceBn: 'REST JSON এন্ডপয়েন্টগুলো হাসপাতালের কিয়স্ক বা HIS সিস্টেমের সাথে যুক্ত করার উপযোগী।',
        gapEn: 'HL7/FHIR export adapter is future scope once a hospital partner is onboarded.',
        gapBn: 'HL7/FHIR এক্সপোর্ট অ্যাডাপ্টার ভবিষ্যতের অংশ।',
      },
      {
        title: '3. Security, privacy & responsible AI',
        status: 'verified',
        evidenceEn: 'Server-side-only API keys (process.env), zero-retention ephemeral RAM frame handling, max 2.5MB image cap, strict MIME & JSON schema validation, 0.80 abstention gate, no face/age/gender identification.',
        evidenceBn: 'সার্ভার-সাইড API কী, RAM-এ ক্ষণস্থায়ী ফ্রেম প্রসেসিং, ২.৫MB সীমা, স্কিমা ভ্যালিডেশন ও ০.৮০ অ্যাবস্টেনশন গেট।',
        gapEn: 'Formal third-party security/HIPAA-equivalent audit pending institutional deployment.',
        gapBn: 'প্রাতিষ্ঠানিক স্থাপনের আগে আনুষ্ঠানিক সিকিউরিটি অডিট বাকি।',
      },
      {
        title: '4. Reliability & low-bandwidth readiness',
        status: 'verified',
        evidenceEn: 'Frames downscaled to max 512px JPEG (0.72 quality) for low-bandwidth clinic networks; deterministic local lexicon fallback works in Communication Desk when offline or API key missing.',
        evidenceBn: 'লো-ব্যান্ডউইথ নেটওয়ার্কের জন্য ফ্রেম ৫১২px JPEG-এ ছোট করা হয়; অফলাইনেও ডেস্কের লোকাল লেক্সিকন কাজ করে।',
        gapEn: 'Live vision recognition still requires internet connectivity until on-device model ships.',
        gapBn: 'অন-ডিভাইস মডেল না আসা পর্যন্ত লাইভ ভিশন রিকগনিশনের জন্য ইন্টারনেট প্রয়োজন।',
      },
    ],
  },
  {
    id: 'presentation',
    nameEn: '5. Presentation & Demonstration (1–20)',
    nameBn: '৫. উপস্থাপনা ও ডেমো (১–২০)',
    focusEn: 'Patient intake → triage → referral within 180 seconds',
    focusBn: '১৮০ সেকেন্ডে Patient Intake → Triage → Referral ডেমো',
    checkpoints: [
      {
        title: '1. Clear problem, beneficiaries & value prop',
        status: 'verified',
        evidenceEn: 'Slides 01–03 clearly frame 3M+ beneficiaries, interpreter gap, and browser-based two-way BdSL support.',
        evidenceBn: 'স্লাইড ০১–০৩-এ সমস্যা, উপকারভোগী ও সমাধান স্পষ্টভাবে উপস্থাপিত।',
        gapEn: 'Keep hook under 20 seconds in the recorded video.',
        gapBn: 'ভিডিওর প্রথম ২০ সেকেন্ডে মূল সমস্যাটি স্পষ্ট রাখুন।',
      },
      {
        title: '2. Authentic working product walkthrough',
        status: 'verified',
        evidenceEn: 'Live Translator, SmartHospital Desk, 60-Sign Dictionary, and Medical Phrasebook are all interactive inside the app.',
        evidenceBn: 'লাইভ ট্রান্সলেটর, স্মার্টহাসপাতাল ডেস্ক, ৬০-সাইন ডিকশনারি ও ফ্রেজবুক সরাসরি কার্যকর।',
        gapEn: 'Record real screen + camera capture showing Intake → Triage → Referral (avoid static slides only).',
        gapBn: 'কেবল স্লাইড নয়, আসল স্ক্রিন ও ক্যামেরা দিয়ে Intake → Triage → Referral ডেমো রেকর্ড করুন।',
      },
      {
        title: '3. Traceable proof, limitations & business case',
        status: 'verified',
        evidenceEn: 'Live API Endpoint Check tool verifies real server routes; honest status flags separate built features from pending pilot metrics.',
        evidenceBn: 'লাইভ API চেক টুল ও সৎ স্ট্যাটাস ফ্ল্যাগ নির্মিত ও পেন্ডিং অংশ স্পষ্টভাবে আলাদা করে।',
        gapEn: 'Add timestamped YouTube description links for judges to jump straight to each checkpoint.',
        gapBn: 'বিচারকদের জন্য ইউটিউব বিবরণে টাইমস্ট্যাম্প লিংক দিন।',
      },
      {
        title: '4. Clear delivery within 180 seconds',
        status: 'pending',
        evidenceEn: '180-second timestamped script and interactive pitch stopwatch are ready inside this kit.',
        evidenceBn: '১৮০ সেকেন্ডের টাইমস্ট্যাম্পড স্ক্রিপ্ট ও স্টপওয়াচ এখানে প্রস্তুত।',
        gapEn: 'CRITICAL: Record and upload the valid 3-minute YouTube video to CloudCamp portal — missing video defaults Presentation score to 1/20.',
        gapBn: 'অত্যন্ত জরুরি: ৩ মিনিটের ইউটিউব ভিডিও রেকর্ড ও পোর্টালে আপলোড না করলে উপস্থাপনা স্কোর ১/২০ হয়ে যাবে।',
      },
    ],
  },
];

export const VIDEO_SCENES_180S: VideoScene[] = [
  {
    timestamp: '0:00 – 0:20',
    stageEn: 'Hook & Beneficiary',
    stageBn: 'সূচনা ও উপকারভোগী',
    actionEn: 'Show Slide 01 (Cover) -> Slide 02 (Problem). Highlight 3M+ beneficiaries.',
    actionBn: 'স্লাইড ০১ (কভার) থেকে স্লাইড ০২ (সমস্যা) দেখান। ৩০ লক্ষাধিক মানুষের তথ্য তুলে ধরুন।',
    scriptEn:
      'In Bangladesh, over 3 million deaf and hard-of-hearing people rely on Bengali Sign Language. At a hospital desk, the lack of interpreters can turn a simple symptom into a safety risk. Bhasha Drishti bridges that gap right inside a standard browser.',
    scriptBn:
      'বাংলাদেশে ৩০ লক্ষাধিক শ্রবণ ও বাক্‌প্রতিবন্ধী মানুষ বাংলা সাইন ল্যাঙ্গুয়েজ ব্যবহার করেন। হাসপাতালের ডেস্কে দোভাষীর অভাবে একটি সাধারণ উপসর্গও ঝুঁকিপূর্ণ হয়ে উঠতে পারে। ভাষা দৃষ্টি সাধারণ ব্রাউজারেই সেই ব্যবধান কমায়।',
  },
  {
    timestamp: '0:20 – 0:55',
    stageEn: 'Patient Intake (Live)',
    stageBn: 'রোগী ইনটেক (লাইভ)',
    actionEn: 'Open /translator. Start camera, resize frame <=512px, scan a clear sign (e.g., pain/headache). Also show low-confidence abstention.',
    actionBn: '/translator খুলুন। ক্যামেরা চালু করে একটি স্পষ্ট ইশারা স্ক্যান করুন এবং অস্পষ্ট ইশারায় ৮০% অ্যাবস্টেনশন দেখান।',
    scriptEn:
      'First, patient intake. The patient signs in front of a regular webcam—frames are resized for low-bandwidth clinic networks and processed in ephemeral RAM only. Here, a clear sign produces natural Bengali text and speech. And if a sign is unclear below 80% confidence, it safely abstains and asks to repeat instead of guessing.',
    scriptBn:
      'প্রথমে রোগীর ইনটেক। রোগী সাধারণ ওয়েবক্যামের সামনে ইশারা করেন—লো-ব্যান্ডউইথের জন্য ফ্রেম ছোট করে কেবল ক্ষণস্থায়ী RAM-এ বিশ্লেষণ করা হয়। স্পষ্ট ইশারায় বাংলা লেখা ও ভয়েস আসে, আর ৮০% এর কম কনফিডেন্সে অনুমান না করে পুনরায় দেখানোর অনুরোধ করে।',
  },
  {
    timestamp: '0:55 – 1:30',
    stageEn: 'Triage & Escalation (Live)',
    stageBn: 'ট্রায়াজ ও জরুরি এস্কেলেশন',
    actionEn: 'Open /phrasebook -> tap an Emergency/Triage phrase (e.g., breathing distress / pain). Show Bengali TTS & urgency indicator.',
    actionBn: '/phrasebook খুলে একটি জরুরি বাক্যে ট্যাপ করুন। বাংলা ভয়েস ও জরুরি অগ্রাধিকার দেখান।',
    scriptEn:
      'Next, triage. For urgent cases like chest discomfort or breathing distress, one-tap clinical phrases speak immediately in Bengali so staff can escalate quickly to a doctor or human interpreter—remember, Bhasha Drishti supports human care and never invents medical diagnoses.',
    scriptBn:
      'এরপর ট্রায়াজ। শ্বাসকষ্ট বা জরুরি অবস্থায় এক-ট্যাপের ক্লিনিক্যাল বাক্য তাৎক্ষণিকভাবে বাংলায় শোনানো হয়, যাতে কর্মীরা দ্রুত চিকিৎসক বা মানব দোভাষীর কাছে এস্কেলেট করতে পারেন—এটি কখনোই রোগ নির্ণয় তৈরি করে না।',
  },
  {
    timestamp: '1:30 – 2:00',
    stageEn: 'Referral & 2-Way Desk (Live)',
    stageBn: 'রেফারেল ও দ্বি-মুখী ডেস্ক',
    actionEn: 'Open /desk. Enter a Bengali doctor referral/pharmacy directive (e.g., take tablet after meals / go to Room 3). Show decomposed sign steps.',
    actionBn: '/desk খুলে একটি বাংলা রেফারেল বা ফার্মেসি নির্দেশনা লিখুন। ধাপে ধাপে সাইন গাইড দেখান।',
    scriptEn:
      'Third, referral and pharmacy handoff. Using our two-way SmartHospital Desk, a doctor or receptionist enters a Bengali directive. Even offline, our local lexicon decomposes it into step-by-step sign guidance alongside English clinical text, completing the intake-to-referral loop.',
    scriptBn:
      'তৃতীয়ত, রেফারেল ও ফার্মেসি নির্দেশনা। দ্বি-মুখী স্মার্টহাসপাতাল ডেস্কে চিকিৎসক বাংলা নির্দেশ দিলে—এমনকি অফলাইনেও—তা ধাপে ধাপে ইশারা গাইড ও ইংরেজি ক্লিনিক্যাল অনুবাদে ভেঙে দেখানো হয়।',
  },
  {
    timestamp: '2:00 – 2:30',
    stageEn: 'Proof, Architecture & Safety',
    stageBn: 'প্রমাণ, আর্কিটেকচার ও নিরাপত্তা',
    actionEn: 'Show Congress Day Kit -> click "Run Live API Check" showing real 200 OK latencies. Briefly note server-side keys & 60-sign BdSLW60 lexicon.',
    actionBn: 'Congress Day Kit-এ "Run Live API Check" ক্লিক করে আসল 200 OK রেসপন্স ও সার্ভার-সাইড নিরাপত্তা দেখান।',
    scriptEn:
      'Under the hood, React talks to five server-side REST routes with keys strictly hidden on the server, strict JSON validation, and zero raw video storage. Live health, labels, and sign-clip checks respond in real time, grounded in BdSLW60 and six additional open references.',
    scriptBn:
      'পেছনে রয়েছে ৫টি সার্ভার-সাইড REST এন্ডপয়েন্ট, সুরক্ষিত API কী, কঠোর JSON ভ্যালিডেশন ও জিরো ভিডিও রিটেনশন। BdSLW60 সহ ৭টি উন্মুক্ত উৎসের ওপর ভিত্তি করে এটি তৈরি।',
  },
  {
    timestamp: '2:30 – 3:00',
    stageEn: 'Honest Limits, Pilot & Close',
    stageBn: 'সীমাবদ্ধতা, পাইলট ও সমাপ্তি',
    actionEn: 'Show Slide 09 (Business Model) -> Slide 11 (Closing). State team name & GitHub URL.',
    actionBn: 'স্লাইড ০৯ (বিজনেস মডেল) থেকে স্লাইড ১১ (সমাপ্তি) দেখান। টিম নাম ও গিটহাব লিংক বলুন।',
    scriptEn:
      'We are transparent about what is next: field triage metrics, signed hospital pilots, and community-validated video clips come in our 4-to-6-week pilot—while essential access stays free for Deaf users through institutional licensing. I am MD. Emon Hossain from Team Tensor_Titan. Thank you.',
    scriptBn:
      'পরবর্তী ধাপ নিয়ে আমরা সৎ: ৪–৬ সপ্তাহের পাইলটে বাস্তব ট্রায়াজ ডেটা, কমিউনিটি-যাচাইকৃত ভিডিও ক্লিপ ও প্রাতিষ্ঠানিক লাইসেন্সিং যাচাই করা হবে, যাতে সাধারণ ব্যবহারকারীদের জন্য মৌলিক সেবা বিনামূল্যে থাকে। আমি টিম Tensor_Titan-এর MD. Emon Hossain। ধন্যবাদ।',
  },
];

export const PORTAL_CHECKLIST: ChecklistTask[] = [
  {
    id: 'youtube_180s',
    pointsTag: 'Presentation: avoids 1/20 floor',
    priority: 'critical',
    labelEn: 'Record & upload valid 3-minute YouTube demo video',
    labelBn: '৩ মিনিটের আসল ইউটিউব ডেমো ভিডিও রেকর্ড ও আপলোড করুন',
    detailEn: 'Show live Patient Intake → Triage → Referral using the 180s script and add chapter timestamps in YouTube description.',
    detailBn: '১৮০ সেকেন্ডের স্ক্রিপ্ট অনুযায়ী আসল Intake → Triage → Referral দেখান এবং ইউটিউব বিবরণে টাইমস্ট্যাম্প যোগ করুন।',
  },
  {
    id: 'congress_phase_submit',
    pointsTag: 'Congress Day Active · Dec 26, 2:00 PM UTC',
    priority: 'critical',
    labelEn: 'Submit Congress Day phase entry before deadline',
    labelBn: 'ডেডলাইনের আগে কংগ্রেস ডে সাবমিশন জমা দিন',
    detailEn: 'Portal currently reads "No submission for this phase — Admin-qualified". Confirm final submission & links are attached.',
    detailBn: 'পোর্টালে এখনো কংগ্রেস ডে সাবমিশন জমা হয়নি। চূড়ান্ত লিংক ও ডেকসহ জমা দিন।',
  },
  {
    id: 'ai_detail_38',
    pointsTag: 'Pre-Judgment: +38 pts (194 -> 232)',
    priority: 'high',
    labelEn: 'Paste remaining AI Detail Usage entries',
    labelBn: 'AI Detail Usage-এর বাকি ৩৮ পয়েন্টের তথ্য পূরণ করুন',
    detailEn: 'Copy the structured brief below covering token sizing (<=512px JPEG), 0.80 abstention guardrail, eval checklist, and prompt notes.',
    detailBn: 'নিচের ব্রিফ থেকে টোকেন সাইজিং, ০.৮০ গার্ডরেইল, ইভাল চেকলিস্ট ও প্রম্পট বিবরণ কপি করে বসান।',
  },
  {
    id: 'basics_8',
    pointsTag: 'Pre-Judgment: +8 pts (141 -> 149)',
    priority: 'high',
    labelEn: 'Complete remaining Basics fields',
    labelBn: 'Basics সেকশনের বাকি ৮ পয়েন্ট পূরণ করুন',
    detailEn: 'Add explicit beneficiary reach, pending baseline transparency note, and CareAnywhere low-bandwidth framing.',
    detailBn: 'উপকারভোগী, পেন্ডিং বেসলাইন নোট ও লো-ব্যান্ডউইথ বিবরণ যুক্ত করুন।',
  },
  {
    id: 'links_3',
    pointsTag: 'Pre-Judgment: +3 pts (14 -> 17)',
    priority: 'medium',
    labelEn: 'Fill remaining Links fields',
    labelBn: 'Links সেকশনের বাকি ৩ পয়েন্ট পূরণ করুন',
    detailEn: 'Verify GitHub URL, live web demo URL, 3-min YouTube video URL, and Pitch Slides PDF export.',
    detailBn: 'গিটহাব, লাইভ ওয়েব ডেমো, ইউটিউব ভিডিও ও PDF স্লাইড লিংক যাচাই করুন।',
  },
  {
    id: 'team_1',
    pointsTag: 'Pre-Judgment: +1 pt (6 -> 7)',
    priority: 'medium',
    labelEn: 'Finish Team profile field',
    labelBn: 'Team সেকশনের বাকি ১ পয়েন্ট পূরণ করুন',
    detailEn: 'Add complete bio/role summary for MD. Emon Hossain (Lead Builder & Architect).',
    detailBn: 'MD. Emon Hossain-এর ভূমিকা ও সংক্ষিপ্ত বায়ো সম্পন্ন করুন।',
  },
  {
    id: 'submission_11',
    pointsTag: 'Submission Score: +11 pts (204 -> 215)',
    priority: 'medium',
    labelEn: 'Close Proof (-2), AI-Native Build (-7), Data Lifecycle (-2)',
    labelBn: 'Proof (-2), AI-Native Build (-7), Data Lifecycle (-2) আপডেট করুন',
    detailEn: 'Reference the live /api/* check results, strict JSON schema, and signer-disjoint dataset audit plan.',
    detailBn: 'লাইভ API চেক, JSON স্কিমা ও সাইনার-ভিত্তিক ডেটাসেট অডিট পরিকল্পনা উল্লেখ করুন।',
  },
];

export function buildCongressDayMarkdown(): string {
  const lines: string[] = [
    '# Bhasha Drishti (ভাষা দৃষ্টি) — Congress Day Submission & Rubric Evidence Pack',
    '',
    '- **Event:** International AI Builders Congress (CloudCamp Bangladesh)',
    '- **Phase:** Congress Day (Active · Deadline: Dec 26, 2026, 2:00 PM UTC)',
    '- **Domain / Rubric:** Healthsphere AI — CareAnywhere (AIBC framework v4.0)',
    '- **Team:** Tensor_Titan',
    '- **Lead Builder:** MD. Emon Hossain (@mohammademon10)',
    '- **Repository:** https://github.com/mohammademon10/Bhasha-Drishti',
    '- **Interactive Pitch Slides:** `/slides` inside the live app (exportable to landscape PDF)',
    '',
    '## 1. Current Score Gaps (From Portal Export)',
    '',
    '- **Pre-Judgment Score:** 375 / 425 (50 pts remaining: AI Detail Usage -38, Basics -8, Links -3, Team -1, Build Provenance 20/20)',
    '- **Submission Score:** 204 / 215 + 16 bonus (11 pts remaining: AI-Native Build -7, Proof -2, Data Lifecycle -2, Story 30/30, Ready to Submit 25/25)',
    '- **Critical Gate:** Upload a valid timestamped 3-minute YouTube video demonstrating Patient Intake -> Triage -> Referral (without it, Presentation defaults to 1/20).',
    '',
    '## 2. Comparison Against Existing Approaches',
    '',
    '| Approach | BdSL Native | Availability | Low Bandwidth | Clinical Safety |',
    '|---|---|---|---|---|',
    ...APPROACH_COMPARISON.map(
      (r) => `| ${r.approach} | ${r.bdslNative} | ${r.availability} | ${r.lowBandwidth} | ${r.clinicalSafety} |`
    ),
    '',
    '## 3. Judge Rubric Evidence Brief (Honest Observed Evidence vs Pending Gaps)',
    '',
  ];

  for (const criterion of JUDGING_CRITERIA) {
    lines.push(`### ${criterion.nameEn}`);
    lines.push(`*Focus:* ${criterion.focusEn}`);
    lines.push('');
    for (const cp of criterion.checkpoints) {
      lines.push(`- **${cp.title}** [${cp.status.toUpperCase()}]`);
      lines.push(`  - *Observed evidence:* ${cp.evidenceEn}`);
      lines.push(`  - *Gap / next step:* ${cp.gapEn}`);
    }
    lines.push('');
  }

  lines.push('## 4. 180-Second Timestamped Video Script (Patient Intake -> Triage -> Referral)');
  lines.push('');
  for (const scene of VIDEO_SCENES_180S) {
    lines.push(`### ${scene.timestamp} — ${scene.stageEn}`);
    lines.push(`- **Screen action:** ${scene.actionEn}`);
    lines.push(`- **Voiceover:** "${scene.scriptEn}"`);
    lines.push('');
  }

  lines.push('## 5. Honest Limitations & Pending Field Validation');
  lines.push('');
  lines.push('- Single still-frame vision analysis cannot capture full dynamic multi-frame BdSL grammar.');
  lines.push('- Provisional lexicon guides require community review and consented native BdSL video clips before claiming verified status.');
  lines.push('- Real-world hospital wait-time baselines, LOIs, and cost-per-desk unit economics are pending a 4–6 week pilot.');
  lines.push('- Bhasha Drishti is a bounded communication-support layer and does not replace qualified human interpreters or provide medical diagnoses.');

  return lines.join('\n');
}
