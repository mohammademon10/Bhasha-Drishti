// Shared types, lexicon summary, and Gemini REST helper for Vercel Serverless Functions.
// Server-side only — reads process.env.GEMINI_API_KEY securely.

export interface ApiLexiconEntry {
  id: string;
  glossEn: string;
  labelBn: string;
  category: 'Medical' | 'Emergency' | 'General' | 'Daily' | 'Action';
  phonetic: string;
  descriptionBn: string;
  hospitalDepartment?: string;
  handshapeType: 'One-Handed' | 'Two-Handed';
}

export const MODEL_VERSION = 'bhasha-drishti-gemini-vision-1.0';
export const CONFIDENCE_THRESHOLD = 0.8;
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const FALLBACK_GEMINI_MODEL = 'gemini-3.8-flash';

export const BDSL_API_LEXICON: ApiLexiconEntry[] = [
  { id: 'bdsl_01', glossEn: 'I / ME', labelBn: 'আমি', category: 'General', phonetic: 'Ami', descriptionBn: 'তর্জনী বুকের দিকে নির্দেশ করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_02', glossEn: 'HEAD', labelBn: 'মাথা', category: 'Medical', phonetic: 'Matha', descriptionBn: 'তর্জনী মাথার কপালে স্পর্শ করা', hospitalDepartment: 'Neurology', handshapeType: 'One-Handed' },
  { id: 'bdsl_03', glossEn: 'PAIN', labelBn: 'ব্যথা', category: 'Medical', phonetic: 'Byatha', descriptionBn: 'হাত মুঠ করে কম্পন সৃষ্টি করা', hospitalDepartment: 'General Medicine', handshapeType: 'One-Handed' },
  { id: 'bdsl_04', glossEn: 'EMERGENCY', labelBn: 'জরুরি', category: 'Emergency', phonetic: 'Joruri', descriptionBn: 'উভয় হাত দ্রুত ওঠানামা করে সতর্কীকরণ মুদ্রা', hospitalDepartment: 'Emergency Triage', handshapeType: 'Two-Handed' },
  { id: 'bdsl_05', glossEn: 'HELP', labelBn: 'সাহায্য', category: 'Emergency', phonetic: 'Sahajjo', descriptionBn: 'এক হাতের তালুতে অপর হাতের থাম্বস আপ স্থাপন', hospitalDepartment: 'Emergency Triage', handshapeType: 'Two-Handed' },
  { id: 'bdsl_06', glossEn: 'BREATHING / ASTHMA', labelBn: 'শ্বাসকষ্ট', category: 'Medical', phonetic: 'Shashkoshto', descriptionBn: 'উভয় হাত বুকের উপর রেখে শ্বাস নেয়ার ভঙ্গি', hospitalDepartment: 'Pulmonology', handshapeType: 'Two-Handed' },
  { id: 'bdsl_07', glossEn: 'MEDICINE', labelBn: 'ওষুধ', category: 'Medical', phonetic: 'Oshudh', descriptionBn: 'হাতের তালুতে ওষুধ পেষার ভঙ্গি', hospitalDepartment: 'Pharmacy', handshapeType: 'Two-Handed' },
  { id: 'bdsl_08', glossEn: 'WHEN', labelBn: 'কখন', category: 'General', phonetic: 'Kokon', descriptionBn: 'কব্জির দিকে ইশারা করে সময়ের ইঙ্গিত', handshapeType: 'One-Handed' },
  { id: 'bdsl_09', glossEn: 'EAT / TAKE', labelBn: 'খাবো', category: 'Action', phonetic: 'Khabo', descriptionBn: 'আঙুলগুলো একত্র করে মুখের দিকে নেয়া', handshapeType: 'One-Handed' },
  { id: 'bdsl_10', glossEn: 'BLOOD PRESSURE', labelBn: 'রক্তচাপ', category: 'Medical', phonetic: 'Roktochap', descriptionBn: 'বাহুর উপর হাত চেপে চাপ দেয়ার ভঙ্গি', hospitalDepartment: 'Cardiology', handshapeType: 'Two-Handed' },
  { id: 'bdsl_11', glossEn: 'TEST / CHECK', labelBn: 'পরীক্ষা', category: 'Medical', phonetic: 'Porikkha', descriptionBn: 'দুই আঙুল দিয়ে স্ক্যান করার অনুভূমিক ভঙ্গি', hospitalDepartment: 'Diagnostic Lab', handshapeType: 'One-Handed' },
  { id: 'bdsl_12', glossEn: 'THANK YOU', labelBn: 'ধন্যবাদ', category: 'General', phonetic: 'Dhonnobad', descriptionBn: 'চিবুক থেকে হাত সামনের দিকে প্রসারিত করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_13', glossEn: 'GOOD / WELL', labelBn: 'ভালো', category: 'General', phonetic: 'Bhalo', descriptionBn: 'থাম্বস আপ উঁচু করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_14', glossEn: 'DOCTOR', labelBn: 'ডাক্তার', category: 'Medical', phonetic: 'Daktar', descriptionBn: 'কব্জিতে নাড়ি পরীক্ষা করার ভঙ্গি', hospitalDepartment: 'Reception', handshapeType: 'Two-Handed' },
  { id: 'bdsl_15', glossEn: 'FEVER', labelBn: 'জ্বর', category: 'Medical', phonetic: 'Jwor', descriptionBn: 'হাতের উল্টো পিঠ কপালে ঠেকানো', hospitalDepartment: 'General Medicine', handshapeType: 'One-Handed' },
  { id: 'bdsl_16', glossEn: 'HOSPITAL', labelBn: 'হাসপাতাল', category: 'Medical', phonetic: 'Hospital', descriptionBn: 'কপালে বা বাহুতে লাল ক্রস চিহ্নের অনুকরণ', hospitalDepartment: 'Information', handshapeType: 'Two-Handed' },
  { id: 'bdsl_17', glossEn: 'WATER', labelBn: 'পানি', category: 'Daily', phonetic: 'Pani', descriptionBn: 'তিন আঙুল ঠোঁটে স্পর্শ করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_18', glossEn: 'WAIT', labelBn: 'অপেক্ষা', category: 'Action', phonetic: 'Opekkha', descriptionBn: 'উভয় হাতের তালু নিচের দিকে রেখে স্থির থাকা', handshapeType: 'Two-Handed' },
  { id: 'bdsl_19', glossEn: 'ROOM / CABIN', labelBn: 'রুম', category: 'General', phonetic: 'Room', descriptionBn: 'চার কোণা বক্স তৈরি করা', hospitalDepartment: 'Reception', handshapeType: 'Two-Handed' },
  { id: 'bdsl_20', glossEn: 'MONEY / BILL', labelBn: 'টাকা', category: 'General', phonetic: 'Taka', descriptionBn: 'বুড়ো আঙুল ও তর্জনী ঘষা', hospitalDepartment: 'Billing Counter', handshapeType: 'One-Handed' },
  { id: 'bdsl_21', glossEn: 'NURSE', labelBn: 'নার্স', category: 'Medical', phonetic: 'Nurse', descriptionBn: 'মাথায় ক্যাপের ইঙ্গিত ও সাদা এপ্রোন ছোঁয়া', hospitalDepartment: 'Inpatient Care', handshapeType: 'Two-Handed' },
  { id: 'bdsl_22', glossEn: 'AMBULANCE', labelBn: 'অ্যাম্বুলেন্স', category: 'Emergency', phonetic: 'Ambulance', descriptionBn: 'মাথার উপর সাইরেনের ঘূর্ণায়মান ভঙ্গি', hospitalDepartment: 'Emergency', handshapeType: 'One-Handed' },
  { id: 'bdsl_23', glossEn: 'HEART', labelBn: 'হৃদরোগ', category: 'Medical', phonetic: 'Hridrog', descriptionBn: 'বুকের বাঁপাশে হাত রেখে স্পন্দনের অনুকরণ', hospitalDepartment: 'Cardiology', handshapeType: 'One-Handed' },
  { id: 'bdsl_24', glossEn: 'STOMACH', labelBn: 'পেট', category: 'Medical', phonetic: 'Pet', descriptionBn: 'পেটে হাত রেখে বৃত্তাকার সঞ্চালন', hospitalDepartment: 'Gastroenterology', handshapeType: 'One-Handed' },
  { id: 'bdsl_25', glossEn: 'YES', labelBn: 'হ্যাঁ', category: 'General', phonetic: 'Hya', descriptionBn: 'মুঠো হাত উপর-নিচ দোলানো', handshapeType: 'One-Handed' },
  { id: 'bdsl_26', glossEn: 'NO', labelBn: 'না', category: 'General', phonetic: 'Na', descriptionBn: 'তর্জনী ডানে-বাঁয়ে নাড়ানো', handshapeType: 'One-Handed' },
  { id: 'bdsl_27', glossEn: 'PLEASE', labelBn: 'দয়া করে', category: 'General', phonetic: 'Doya Kore', descriptionBn: 'বুকের ওপর হাতের তালু চক্রাকারে ঘষা', handshapeType: 'One-Handed' },
  { id: 'bdsl_28', glossEn: 'SLIP / APPOINTMENT', labelBn: 'অ্যাপয়েন্টমেন্ট', category: 'General', phonetic: 'Appointment', descriptionBn: 'কাগজে লেখার ভঙ্গি করা', hospitalDepartment: 'Reception', handshapeType: 'Two-Handed' },
  { id: 'bdsl_29', glossEn: 'TEMPERATURE', labelBn: 'তাপমাত্রা', category: 'Medical', phonetic: 'Tapmatra', descriptionBn: 'মুখে থার্মোমিটার দেয়ার ইঙ্গিত', hospitalDepartment: 'Triage Desk', handshapeType: 'One-Handed' },
  { id: 'bdsl_30', glossEn: 'WHEELCHAIR', labelBn: 'হুইলচেয়ার', category: 'Medical', phonetic: 'Wheelchair', descriptionBn: 'উভয় হাত দিয়ে চাকা ঘোরানোর ভঙ্গি', hospitalDepartment: 'Logistics', handshapeType: 'Two-Handed' },
  { id: 'bdsl_31', glossEn: 'ACCIDENT', labelBn: 'দুর্ঘটনা', category: 'Emergency', phonetic: 'Durghotona', descriptionBn: 'দুই মুষ্টিবদ্ধ হাতের মুখোমুখি সংঘর্ষ', hospitalDepartment: 'Emergency Trauma', handshapeType: 'Two-Handed' },
  { id: 'bdsl_32', glossEn: 'BLEEDING', labelBn: 'রক্তপাত', category: 'Emergency', phonetic: 'Roktopat', descriptionBn: 'শরীরের কোনো স্থান থেকে নিচের দিকে তরলের ইশারা', hospitalDepartment: 'Emergency Trauma', handshapeType: 'One-Handed' },
  { id: 'bdsl_33', glossEn: 'DIABETES', labelBn: 'ডায়াবেটিস', category: 'Medical', phonetic: 'Diabetes', descriptionBn: 'আঙুলে সুঁচ ফোটানোর ইশারা', hospitalDepartment: 'Endocrinology', handshapeType: 'Two-Handed' },
  { id: 'bdsl_34', glossEn: 'ALLERGY', labelBn: 'এলার্জি', category: 'Medical', phonetic: 'Allergy', descriptionBn: 'হাতে চুলকানির অনুকরণ', hospitalDepartment: 'Dermatology', handshapeType: 'One-Handed' },
  { id: 'bdsl_35', glossEn: 'X-RAY', labelBn: 'এক্স-রে', category: 'Medical', phonetic: 'X-Ray', descriptionBn: 'বুকের সামনে দুই হাত আড়াআড়ি করে আলোর ঝলকানি দেখানো', hospitalDepartment: 'Radiology', handshapeType: 'Two-Handed' },
  { id: 'bdsl_36', glossEn: 'INJECTION', labelBn: 'ইনজেকশন', category: 'Medical', phonetic: 'Injection', descriptionBn: 'বাহুতে সিরিঞ্জ পুশ করার ভঙ্গি', hospitalDepartment: 'Pharmacy', handshapeType: 'Two-Handed' },
  { id: 'bdsl_37', glossEn: 'PREGNANCY', labelBn: 'গর্ভবতী', category: 'Medical', phonetic: 'Gorbhoboti', descriptionBn: 'পেটের স্ফীতির উপর দুই হাত রাখা', hospitalDepartment: 'Gynecology', handshapeType: 'Two-Handed' },
  { id: 'bdsl_38', glossEn: 'CHILD', labelBn: 'শিশু', category: 'General', phonetic: 'Shishu', descriptionBn: 'ছোট উচ্চতা নির্দেশক হাত', hospitalDepartment: 'Pediatrics', handshapeType: 'One-Handed' },
  { id: 'bdsl_39', glossEn: 'EYE', labelBn: 'চোখ', category: 'Medical', phonetic: 'Chokh', descriptionBn: 'চোখের নিচে দুই আঙুল নির্দেশ করা', hospitalDepartment: 'Ophthalmology', handshapeType: 'One-Handed' },
  { id: 'bdsl_40', glossEn: 'EAR', labelBn: 'কান', category: 'Medical', phonetic: 'Kan', descriptionBn: 'কানে স্পর্শ করে শোনার ইঙ্গিত', hospitalDepartment: 'ENT', handshapeType: 'One-Handed' },
  { id: 'bdsl_41', glossEn: 'SLEEP', labelBn: 'ঘুম', category: 'Daily', phonetic: 'Ghum', descriptionBn: 'মাথা একপাশে কাত করে হাতের ওপর রাখা', handshapeType: 'One-Handed' },
  { id: 'bdsl_42', glossEn: 'TIRED', labelBn: 'ক্লান্ত', category: 'General', phonetic: 'Klanto', descriptionBn: 'বুক থেকে হাত শিথিল হয়ে নেমে আসা', handshapeType: 'Two-Handed' },
  { id: 'bdsl_43', glossEn: 'NAME', labelBn: 'নাম', category: 'General', phonetic: 'Naam', descriptionBn: 'দুই তর্জনী আড়াআড়ি ট্যাপ করা', handshapeType: 'Two-Handed' },
  { id: 'bdsl_44', glossEn: 'ADDRESS', labelBn: 'ঠিকানা', category: 'General', phonetic: 'Thikana', descriptionBn: 'বাড়ির ছাদ তৈরি করে লেখার ভঙ্গি', handshapeType: 'Two-Handed' },
  { id: 'bdsl_45', glossEn: 'PHONE', labelBn: 'ফোন', category: 'General', phonetic: 'Phone', descriptionBn: 'বৃদ্ধা ও কনিষ্ঠা কানে ধরা', handshapeType: 'One-Handed' },
  { id: 'bdsl_46', glossEn: 'FAMILY', labelBn: 'পরিবার', category: 'General', phonetic: 'Poribar', descriptionBn: 'দুই হাত দিয়ে বৃত্তাকার বন্ধনী তৈরি করা', handshapeType: 'Two-Handed' },
  { id: 'bdsl_47', glossEn: 'COME', labelBn: 'আসুন', category: 'Action', phonetic: 'Ashun', descriptionBn: 'হাত নিজের দিকে আহ্বান করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_48', glossEn: 'GO', labelBn: 'যান', category: 'Action', phonetic: 'Jan', descriptionBn: 'হাত বাইরের দিকে নির্দেশ করা', handshapeType: 'One-Handed' },
  { id: 'bdsl_49', glossEn: 'SIT', labelBn: 'বসুন', category: 'Action', phonetic: 'Boshun', descriptionBn: 'দুই আঙুল অপর আঙুলের ওপর বাঁকানো', handshapeType: 'Two-Handed' },
  { id: 'bdsl_50', glossEn: 'STAND', labelBn: 'দাঁড়ান', category: 'Action', phonetic: 'Daran', descriptionBn: 'দুই আঙুল হাতের তালুর ওপর সোজা দাঁড় করানো', handshapeType: 'Two-Handed' },
  { id: 'bdsl_51', glossEn: 'OXYGEN', labelBn: 'অক্সিজেন', category: 'Emergency', phonetic: 'Oxygen', descriptionBn: 'মুখে মাস্ক পরার ভঙ্গি', hospitalDepartment: 'Emergency ICU', handshapeType: 'Two-Handed' },
  { id: 'bdsl_52', glossEn: 'SURGERY', labelBn: 'অপারেশন', category: 'Medical', phonetic: 'Operation', descriptionBn: 'বুড়ো আঙুল দিয়ে ত্বকে কাটার ভঙ্গি', hospitalDepartment: 'Surgery Dept', handshapeType: 'Two-Handed' },
  { id: 'bdsl_53', glossEn: 'REPORT', labelBn: 'রিপোর্ট', category: 'Medical', phonetic: 'Report', descriptionBn: 'কাগজ খুলে পড়ার ভঙ্গি', hospitalDepartment: 'Diagnostic Counter', handshapeType: 'Two-Handed' },
  { id: 'bdsl_54', glossEn: 'MORNING', labelBn: 'সকাল', category: 'Daily', phonetic: 'Sokal', descriptionBn: 'সূর্য ওঠার অনুকরণ হাত উঁচু করে', handshapeType: 'One-Handed' },
  { id: 'bdsl_55', glossEn: 'NIGHT', labelBn: 'রাত', category: 'Daily', phonetic: 'Raat', descriptionBn: 'এক হাত দিয়ে অন্য হাত ঢেকে দেয়া', handshapeType: 'Two-Handed' },
  { id: 'bdsl_56', glossEn: 'HOW MUCH', labelBn: 'কত', category: 'General', phonetic: 'Koto', descriptionBn: 'আঙুলগুলো দ্রুত নাচানো', handshapeType: 'One-Handed' },
  { id: 'bdsl_57', glossEn: 'UNDERSTOOD', labelBn: 'বুঝেছি', category: 'General', phonetic: 'Bujhechi', descriptionBn: 'মাথা নেড়ে তর্জনী কপালে ছোঁয়ানো', handshapeType: 'One-Handed' },
  { id: 'bdsl_58', glossEn: 'NOT UNDERSTOOD', labelBn: 'বুঝিনি', category: 'General', phonetic: 'Bujhini', descriptionBn: 'কপাল থেকে হাত উল্টে না-সূচক ঝাঁকুনি', handshapeType: 'One-Handed' },
  { id: 'bdsl_59', glossEn: 'SAFE', labelBn: 'নিরাপদ', category: 'General', phonetic: 'Nirapod', descriptionBn: 'দুই হাত ক্রস থেকে মুক্ত করা', handshapeType: 'Two-Handed' },
  { id: 'bdsl_60', glossEn: 'DISCHARGE', labelBn: 'রিলিজ', category: 'Medical', phonetic: 'Release', descriptionBn: 'দরজা খোলার মতো হাত বাইরে নিয়ে যাওয়া', hospitalDepartment: 'Discharge Desk', handshapeType: 'Two-Handed' },
];

export function setCorsHeaders(res: any): void {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

export async function parseJsonBody(req: any): Promise<any> {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body);
  }
  return await new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: any) => {
      raw += chunk;
      if (raw.length > 6_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export async function callGeminiJson(options: {
  parts: Array<Record<string, unknown>>;
  systemInstruction: string;
  responseSchema: Record<string, unknown>;
  temperature?: number;
  maxOutputTokens?: number;
}): Promise<{ data: any; modelUsed: string; latencyMs: number }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err: any = new Error('GEMINI_API_KEY is not configured on the server.');
    err.code = 'MISSING_API_KEY';
    throw err;
  }

  const preferred = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;
  const models = preferred === FALLBACK_GEMINI_MODEL ? [preferred] : [preferred, FALLBACK_GEMINI_MODEL];
  const start = Date.now();
  let lastError: Error | null = null;

  for (const model of models) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 22000);
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: options.systemInstruction }] },
          contents: [{ role: 'user', parts: options.parts }],
          generationConfig: {
            temperature: options.temperature ?? 0.2,
            maxOutputTokens: options.maxOutputTokens ?? 1024,
            responseMimeType: 'application/json',
            responseSchema: options.responseSchema,
          },
        }),
      });

      const payload: any = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = payload?.error?.message || `Gemini API returned HTTP ${response.status}`;
        const err: any = new Error(message);
        err.status = response.status;
        if (response.status === 429 || response.status === 503 || response.status === 504 || response.status === 404) {
          lastError = err;
          continue;
        }
        throw err;
      }

      const text = payload?.candidates?.[0]?.content?.parts
        ?.map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
        .join('')
        .trim();

      if (!text) {
        lastError = new Error('Gemini returned an empty response.');
        continue;
      }

      const parsed = JSON.parse(text);
      return { data: parsed, modelUsed: model, latencyMs: Date.now() - start };
    } catch (err: any) {
      lastError = err;
      if (err?.status === 400 || err?.status === 401 || err?.status === 403) {
        throw err;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  throw lastError || new Error('Gemini request failed.');
}
