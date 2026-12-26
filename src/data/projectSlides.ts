import type { AppView } from '../components/NavigationSidebar';

export interface ProjectSlide {
  id: string;
  number: string;
  kickerEn: string;
  kickerBn: string;
  titleEn: string;
  titleBn: string;
  timingLabel: string;
  speakerNotesEn: string;
  speakerNotesBn: string;
  layout:
    | 'cover'
    | 'problem'
    | 'solution'
    | 'pipeline'
    | 'responsible'
    | 'architecture'
    | 'datasets'
    | 'modules'
    | 'business'
    | 'roadmap'
    | 'closing';
}

export const PROJECT_SLIDES: ProjectSlide[] = [
  {
    id: 'cover',
    number: '01',
    kickerEn: 'HealthSphere AI · SmartHospital · Team Tensor_Titan',
    kickerBn: 'হেলথস্ফিয়ার এআই · স্মার্টহাসপাতাল · টিম Tensor_Titan',
    titleEn: 'Bhasha Drishti',
    titleBn: 'ভাষা দৃষ্টি',
    timingLabel: '0:00 – 0:15',
    layout: 'cover',
    speakerNotesEn:
      'Open with the mission: Bhasha Drishti translates Bengali Sign Language into natural Bengali text and speech in real time, built for hospital reception and triage desks where clear communication protects patient dignity and safety.',
    speakerNotesBn:
      'মূল লক্ষ্য দিয়ে শুরু করুন: ভাষা দৃষ্টি রিয়েল-টাইমে বাংলা সাইন ল্যাঙ্গুয়েজকে স্বাভাবিক বাংলা টেক্সট ও কণ্ঠস্বরে রূপান্তর করে, যাতে হাসপাতালের রিসেপশন ও ট্রায়াজ ডেস্কে রোগী ও চিকিৎসকের যোগাযোগ নিরাপদ ও সম্মানজনক হয়।',
  },
  {
    id: 'problem',
    number: '02',
    kickerEn: 'The Communication Gap',
    kickerBn: 'যোগাযোগের সংকট',
    titleEn: 'Over 3 million people in Bangladesh lack accessible BdSL healthcare support.',
    titleBn: 'বাংলাদেশের ৩০ লক্ষাধিক মানুষ হাসপাতালে সহজলভ্য ইশারা ভাষা সহায়তা পান না।',
    timingLabel: '0:15 – 0:35',
    layout: 'problem',
    speakerNotesEn:
      'Highlight three concrete realities: certified BdSL interpreters are scarce and expensive, global AI tools focus overwhelmingly on ASL instead of BdSL grammar, and misunderstandings during emergencies carry real safety risks.',
    speakerNotesBn:
      'তিনটি বাস্তব সমস্যা তুলে ধরুন: প্রশিক্ষিত BdSL দোভাষীর তীব্র সংকট, অধিকাংশ এআই টুলের কেবল ASL-কেন্দ্রিক হওয়া, এবং জরুরি চিকিৎসা মুহূর্তে ভুল বোঝাবুঝির সরাসরি ঝুঁকি।',
  },
  {
    id: 'solution',
    number: '03',
    kickerEn: 'Bidirectional Assistive Bridge',
    kickerBn: 'দ্বি-মুখী সহায়ক সেতু',
    titleEn: 'Two-way BdSL communication directly in a standard browser.',
    titleBn: 'সাধারণ ব্রাউজারেই বাংলা সাইন ল্যাঙ্গুয়েজে দ্বি-মুখী যোগাযোগ।',
    timingLabel: '0:35 – 0:55',
    layout: 'solution',
    speakerNotesEn:
      'Explain that Bhasha Drishti requires no wearable gloves or specialized hardware. Deaf patients sign into a standard camera to get Bengali captions and speech; hospital staff type or pick clinical directives to display structured sign guides.',
    speakerNotesBn:
      'কোনো বিশেষ গ্লাভস বা হার্ডওয়্যার ছাড়াই সাধারণ ক্যামেরা দিয়ে রোগীরা ইশারা করে বাংলা টেক্সট ও ভয়েস আউটপুট পান, আর হাসপাতালের কর্মীরা লিখিত নির্দেশ দিলে তা সাইন গাইডে ভেঙে দেখানো হয়।',
  },
  {
    id: 'pipeline',
    number: '04',
    kickerEn: 'Core Workflow',
    kickerBn: 'মূল কার্যপ্রণালী',
    titleEn: 'From camera frame to clinically polite Bengali output in four stages.',
    titleBn: 'চারটি ধাপে ক্যামেরা ফ্রেম থেকে মার্জিত বাংলা অনুবাদ ও কণ্ঠস্বর।',
    timingLabel: '0:55 – 1:15',
    layout: 'pipeline',
    speakerNotesEn:
      'Walk left to right through the pipeline: capture frames in ephemeral memory, extract and normalize hand/body landmarks, run classification with an 80% confidence abstention gate, then reconstruct natural Bengali text and optional TTS speech.',
    speakerNotesBn:
      'বাম থেকে ডানে চারটি ধাপ দেখান: ক্ষণস্থায়ী মেমোরিতে ফ্রেম সংগ্রহ, হাত ও শরীরের ল্যান্ডমার্ক নরম্যালাইজেশন, ৮০% কনফিডেন্স থ্রেশহোল্ডসহ শনাক্তকরণ, এবং স্বাভাবিক বাংলা বাক্য ও ভয়েস তৈরি।',
  },
  {
    id: 'responsible',
    number: '05',
    kickerEn: 'Responsible AI & Privacy',
    kickerBn: 'দায়িত্বশীল এআই ও গোপনীয়তা',
    titleEn: 'Built to abstain rather than guess on unclear signs.',
    titleBn: 'অস্পষ্ট ইশারায় অনুমান না করে নিরাপদে বিরত থাকার নীতি।',
    timingLabel: '1:15 – 1:30',
    layout: 'responsible',
    speakerNotesEn:
      'Emphasize safety and trust: frames are processed in RAM with zero video storage, confidence below 80% triggers a polite re-sign prompt instead of hallucinating a symptom, and the tool supports—never replaces—qualified human interpreters.',
    speakerNotesBn:
      'নিরাপত্তা ও আস্থার ওপর জোর দিন: কোনো ভিডিও সংরক্ষণ করা হয় না, ৮০% এর কম কনফিডেন্সে ভুল অনুমানের বদলে পুনরায় ইশারা করার অনুরোধ দেখানো হয়, এবং এটি মানব দোভাষীর বিকল্প নয়—সহায়ক।',
  },
  {
    id: 'architecture',
    number: '06',
    kickerEn: 'System Architecture',
    kickerBn: 'সিস্টেম আর্কিটেকচার',
    titleEn: 'Modular web runtime backed by server-side AI inference.',
    titleBn: 'সার্ভার-সাইড এআই ইনফারেন্সসহ মডুলার ওয়েব আর্কিটেকচার।',
    timingLabel: '1:30 – 1:50',
    layout: 'architecture',
    speakerNotesEn:
      'Distinguish clearly between what runs live in this app today—React/Vite frontend, Express & Vercel serverless routes (/api/health, /labels, /predict, /sign-clips, /translate-desk), Gemini Vision plus optional custom Hugging Face endpoint—and the planned research stack (PyTorch CNN-BiLSTM, pgvector RAG, FastMCP).',
    speakerNotesBn:
      'বর্তমানে চালু থাকা লাইভ স্ট্যাক (React/Vite, ৫টি API রাউট, Gemini Vision ও ঐচ্ছিক Hugging Face এন্ডপয়েন্ট) এবং পরিকল্পিত গবেষণা স্ট্যাকের (PyTorch, pgvector, FastMCP) পার্থক্য স্পষ্টভাবে তুলে ধরুন।',
  },
  {
    id: 'datasets',
    number: '07',
    kickerEn: 'Research & Datasets',
    kickerBn: 'গবেষণা ও ডেটাসেট',
    titleEn: 'Grounded in open BdSL benchmarks and standard references.',
    titleBn: 'উন্মুক্ত বাংলা সাইন ল্যাঙ্গুয়েজ ডেটাসেট ও মানসম্মত রেফারেন্স ভিত্তিক।',
    timingLabel: '1:50 – 2:05',
    layout: 'datasets',
    speakerNotesEn:
      'Point out the 60-class clinical vocabulary modeled on BdSLW60 alongside complementary open benchmarks: Mendeley BdSL, ScienceDirect/Zenodo, MPII Human Pose, Olikbochon, Archive.org standard lexicon, and Ishaara.ai.',
    speakerNotesBn:
      'BdSLW60-ভিত্তিক ৬০টি ক্লিনিক্যাল শব্দের পাশাপাশি Mendeley, Zenodo, MPII Human Pose, Olikbochon ও Archive.org রেফারেন্সের ভূমিকা সংক্ষেপে উল্লেখ করুন।',
  },
  {
    id: 'modules',
    number: '08',
    kickerEn: 'Working Prototype',
    kickerBn: 'সক্রিয় প্রোটোটাইপ',
    titleEn: 'Four live modules ready to demonstrate right now.',
    titleBn: 'এই মুহূর্তে ডেমো দেখানোর জন্য প্রস্তুত চারটি সক্রিয় মডিউল।',
    timingLabel: '2:05 – 2:25',
    layout: 'modules',
    speakerNotesEn:
      'Use any of the four interactive tiles on this slide to jump directly into the live app: run a camera scan in Live Translator, type a doctor directive in SmartHospital Desk, inspect signs in the 60-Sign Dictionary, or trigger emergency phrases in the Phrasebook.',
    speakerNotesBn:
      'এই স্লাইডের যেকোনো কার্ডে ক্লিক করে সরাসরি লাইভ অ্যাপে যান: লাইভ ট্রান্সলেটর, স্মার্টহাসপাতাল ডেস্ক, ৬০-সাইন ডিকশনারি অথবা মেডিকেল ফ্রেজবুক ডেমো দেখান।',
  },
  {
    id: 'business',
    number: '09',
    kickerEn: 'Business Model & Pilot',
    kickerBn: 'ব্যবসায়িক মডেল ও পাইলট',
    titleEn: 'Institutional licensing keeps essential access free for Deaf users.',
    titleBn: 'প্রাতিষ্ঠানিক লাইসেন্সিংয়ের মাধ্যমে সাধারণ ব্যবহারকারীদের জন্য বিনামূল্যে সেবা।',
    timingLabel: '2:25 – 2:40',
    layout: 'business',
    speakerNotesEn:
      'Be candid: these are hypotheses to validate in a 4–6 week institutional pilot with a school, NGO, or hospital accessibility office—measuring task completion, time-to-understanding, correction rate, and satisfaction.',
    speakerNotesBn:
      'সৎভাবে জানান যে এগুলো প্রাথমিক অনুমান, যা ৪–৬ সপ্তাহের একটি প্রাতিষ্ঠানিক পাইলটের মাধ্যমে টাস্ক কম্প্লিশন, বোঝার সময় ও ব্যবহারকারীর সন্তুষ্টির ভিত্তিতে যাচাই করা হবে।',
  },
  {
    id: 'roadmap',
    number: '10',
    kickerEn: 'Roadmap & Global Readiness',
    kickerBn: 'রোডম্যাপ ও বৈশ্বিক প্রস্তুতি',
    titleEn: 'Disciplined path from benchmark audit to community-validated pilot.',
    titleBn: 'ডেটা অডিট থেকে কমিউনিটি-যাচাইকৃত পাইলট পর্যন্ত সুশৃঙ্খল পরিকল্পনা।',
    timingLabel: '2:40 – 2:52',
    layout: 'roadmap',
    speakerNotesEn:
      'Note the scope discipline and global architecture: language-specific ontologies, labels, and models stay separate from shared infrastructure so every sign language receives proper local community validation.',
    speakerNotesBn:
      'শেয়ার্ড অবকাঠামো থেকে প্রতিটি সাইন ল্যাঙ্গুয়েজের শব্দভান্ডার ও মডেল আলাদা রাখা হয়েছে, যাতে ভবিষ্যতে স্থানীয় কমিউনিটি যাচাইয়ের মাধ্যমে অন্যান্য ভাষাতেও সম্প্রসারণ সম্ভব হয়।',
  },
  {
    id: 'closing',
    number: '11',
    kickerEn: 'Thank You · Q&A',
    kickerBn: 'ধন্যবাদ · প্রশ্নোত্তর',
    titleEn: 'Dignified healthcare communication starts with understanding.',
    titleBn: 'সম্মানজনক স্বাস্থ্যসেবার শুরু হয় পারস্পরিক বোঝাপড়া থেকে।',
    timingLabel: '2:52 – 3:00',
    layout: 'closing',
    speakerNotesEn:
      'Thank the judges and audience. Invite questions on dataset provenance, abstention safety, or hospital pilot design, or click Launch Live Translator to run an unscripted demo.',
    speakerNotesBn:
      'বিচারক ও দর্শকদের ধন্যবাদ জানান। ডেটাসেট, নিরাপত্তা নীতি বা হাসপাতাল পাইলট সম্পর্কে প্রশ্ন আহ্বান করুন অথবা সরাসরি লাইভ ডেমো শুরু করুন।',
  },
];

export interface DatasetReference {
  name: string;
  roleEn: string;
  roleBn: string;
  scope: string;
  url: string;
}

export const DATASET_REFERENCES: DatasetReference[] = [
  {
    name: 'BdSLW60 (ScienceDirect / Kaggle)',
    roleEn: 'Primary dynamic word-level modeling benchmark',
    roleBn: 'মূল ডায়নামিক শব্দ-পর্যায়ের বেঞ্চমার্ক',
    scope: '60 dynamic word classes',
    url: 'https://www.kaggle.com/datasets/hasaniut/bdslw60',
  },
  {
    name: 'Mendeley BdSL Dataset',
    roleEn: 'Static alphabet and numeral baseline',
    roleBn: 'বর্ণমালা ও সংখ্যার বেসলাইন ডেটাসেট',
    scope: 'Static characters & digits',
    url: 'https://data.mendeley.com/datasets/ms5phkw8sr/2',
  },
  {
    name: 'ScienceDirect / Zenodo BdSL',
    roleEn: 'Handshape normalization & multi-angle recognition',
    roleBn: 'হাতের আকৃতি ও বহু-কোণ শনাক্তকরণ',
    scope: 'Multi-angle handshapes',
    url: 'https://zenodo.org/records/7067906',
  },
  {
    name: 'MPII Human Pose Dataset',
    roleEn: 'Upper-body skeletal alignment & normalization',
    roleBn: 'শরীরের উপরের অংশের ল্যান্ডমার্ক অ্যালাইনমেন্ট',
    scope: 'Upper-body pose',
    url: 'https://www.mpi-inf.mpg.de/departments/computer-vision-and-machine-learning/software-and-datasets/mpii-human-pose-dataset',
  },
  {
    name: 'Olikbochon',
    roleEn: 'Open-source BdSL translation reference',
    roleBn: 'ওপেন-সোর্স BdSL অনুবাদ রেফারেন্স',
    scope: 'Reference architecture',
    url: 'https://github.com/miskatul-anwar/Olikbochon',
  },
  {
    name: 'Archive.org BdSL Standard Lexicon',
    roleEn: 'Standardized sign lexicon & grammar verification',
    roleBn: 'মানসম্মত ইশারা অভিধান ও ব্যাকরণ যাচাই',
    scope: 'Linguistic reference',
    url: 'https://archive.org/details/20231116_20231116_1744/mode/2up',
  },
  {
    name: 'Ishaara.ai',
    roleEn: 'Assistive product UX & positioning benchmark',
    roleBn: 'সহায়ক পণ্যের ইউএক্স বেঞ্চমার্ক',
    scope: 'Product positioning',
    url: 'https://ishaara.ai/',
  },
];

export interface DemoModuleLink {
  view: AppView;
  index: string;
  titleEn: string;
  titleBn: string;
  detailEn: string;
  detailBn: string;
  actionEn: string;
  actionBn: string;
}

export const DEMO_MODULES: DemoModuleLink[] = [
  {
    view: 'translator',
    index: '01',
    titleEn: 'Live Translator',
    titleBn: 'লাইভ অনুবাদক',
    detailEn: 'Webcam frame capture, ephemeral RAM analysis, 80% confidence abstention, Bengali text and speech output.',
    detailBn: 'ওয়েবক্যাম ফ্রেম বিশ্লেষণ, ক্ষণস্থায়ী মেমোরি প্রক্রিয়াকরণ, ৮০% থ্রেশহোল্ড ও বাংলা ভয়েস আউটপুট।',
    actionEn: 'Open Live Translator',
    actionBn: 'লাইভ অনুবাদক খুলুন',
  },
  {
    view: 'desk',
    index: '02',
    titleEn: 'SmartHospital 2-Way Desk',
    titleBn: 'স্মার্টহাসপাতাল দ্বি-মুখী ডেস্ক',
    detailEn: 'Doctors enter Bengali directives and get step-by-step visual sign guides plus English clinical translation.',
    detailBn: 'চিকিৎসকদের বাংলা নির্দেশনাকে ধাপে ধাপে ইশারা গাইড ও ইংরেজি ক্লিনিক্যাল অনুবাদে রূপান্তর।',
    actionEn: 'Open Clinical Desk',
    actionBn: 'ক্লিনিক্যাল ডেস্ক খুলুন',
  },
  {
    view: 'dictionary',
    index: '03',
    titleEn: '60-Sign Clinical Dictionary',
    titleBn: '৬০টি ক্লিনিক্যাল সাইন ডিকশনারি',
    detailEn: 'Searchable BdSLW60-mapped vocabulary covering Emergency, Medical, Daily, Action, and General categories.',
    detailBn: 'জরুরি, চিকিৎসা, দৈনন্দিন ও সাধারণ বিভাগে অনুসন্ধানযোগ্য ৬০টি বাংলা সাইন ল্যাঙ্গুয়েজ শব্দ।',
    actionEn: 'Browse Dictionary',
    actionBn: 'ডিকশনারি দেখুন',
  },
  {
    view: 'phrasebook',
    index: '04',
    titleEn: 'Medical Phrasebook',
    titleBn: 'মেডিকেল ফ্রেজবুক',
    detailEn: 'One-tap reception, triage, and pharmacy phrases with instant Bengali speech playback for noisy wards.',
    detailBn: 'রিসেপশন, ট্রায়াজ ও ফার্মেসির জন্য এক-ট্যাপে ব্যবহারযোগ্য জরুরি বাক্য ও অডিও প্লেব্যাক।',
    actionEn: 'Open Phrasebook',
    actionBn: 'ফ্রেজবুক খুলুন',
  },
];
