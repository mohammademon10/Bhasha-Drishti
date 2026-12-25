import { BDSL_API_LEXICON, MODEL_VERSION, setCorsHeaders } from './_shared.js';

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawQuery = typeof req.query?.query === 'string' ? req.query.query : '';
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return res.status(400).json({ matched: false, message_bn: 'অনুগ্রহ করে একটি শব্দ বা বাক্য লিখুন।' });
  }

  const exact = BDSL_API_LEXICON.find(
    (item) => item.labelBn.toLowerCase() === query || item.glossEn.toLowerCase() === query || item.phonetic.toLowerCase() === query
  );

  if (!exact) {
    return res.status(200).json({
      matched: false,
      query: rawQuery.trim(),
      message_bn: 'এই বাক্যাংশের জন্য যাচাইকৃত সাইন গাইড পাওয়া যায়নি।',
      model_version: MODEL_VERSION,
    });
  }

  return res.status(200).json({
    matched: true,
    query: rawQuery.trim(),
    clip: exact,
    review_status: 'provisional_lexicon_guide',
    model_version: MODEL_VERSION,
  });
}
