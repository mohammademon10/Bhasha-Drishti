import {
  BDSL_API_LEXICON,
  MODEL_VERSION,
  callGeminiJson,
  parseJsonBody,
  setCorsHeaders,
} from './_shared.js';

const DESK_SCHEMA = {
  type: 'OBJECT',
  properties: {
    english_text: { type: 'STRING' },
    department: { type: 'STRING' },
    signs: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          gloss_bn: { type: 'STRING' },
          gloss_en: { type: 'STRING' },
          instruction_bn: { type: 'STRING' },
          instruction_en: { type: 'STRING' },
          handshape: {
            type: 'STRING',
            enum: ['flat_palm', 'fist', 'pointing', 'cupped', 'two_hands_cross', 'chest_touch'],
          },
          direction: { type: 'STRING' },
        },
        required: ['gloss_bn', 'gloss_en', 'instruction_bn', 'instruction_en', 'handshape', 'direction'],
      },
    },
  },
  required: ['english_text', 'department', 'signs'],
};

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: any;
  try {
    body = await parseJsonBody(req);
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text) {
    return res.status(400).json({ error: 'Missing required "text" field.' });
  }
  if (text.length > 400) {
    return res.status(400).json({ error: 'Input text must be 400 characters or fewer.' });
  }

  const lexiconHint = BDSL_API_LEXICON.map((e) => `${e.labelBn} (${e.glossEn}): ${e.descriptionBn}`).join('\n');

  const systemInstruction = `You are a clinical Bengali-to-BdSL communication desk assistant for SmartHospital.
Given a doctor's or nurse's short Bengali directive:
1. Provide a concise, accurate English clinical translation in english_text.
2. Identify the most appropriate hospital department (e.g., OPD Consultation, Pharmacy, Emergency Triage, Nursing Station, Diagnostics).
3. Break the directive into 2 to 6 key visual sign steps (signs array) using clear Bengali glosses and simple hand gesture instructions. Prefer matching signs from the lexicon below when applicable:
${lexiconHint}
4. Always note conservative, respectful instructions. Keep each instruction concise (1 sentence).`;

  try {
    const { data, modelUsed, latencyMs } = await callGeminiJson({
      systemInstruction,
      responseSchema: DESK_SCHEMA,
      temperature: 0.2,
      maxOutputTokens: 1200,
      parts: [{ text: `Doctor directive (Bengali): "${text}"` }],
    });

    const allowedHandshapes = new Set([
      'flat_palm',
      'fist',
      'pointing',
      'cupped',
      'two_hands_cross',
      'chest_touch',
    ]);

    const signs = Array.isArray(data?.signs)
      ? data.signs.slice(0, 8).map((s: any) => ({
          glossBn: String(s?.gloss_bn || ''),
          glossEn: String(s?.gloss_en || 'SIGN'),
          instructionBn: String(s?.instruction_bn || ''),
          instructionEn: String(s?.instruction_en || ''),
          handshape: allowedHandshapes.has(s?.handshape) ? s.handshape : 'flat_palm',
          direction: String(s?.direction || 'Forward'),
        }))
      : [];

    return res.status(200).json({
      bengaliText: text,
      englishText: String(data?.english_text || 'Doctor clinical directive'),
      department: String(data?.department || 'Clinical Consultation'),
      signs,
      provider: 'gemini_api',
      model_used: modelUsed,
      model_version: MODEL_VERSION,
      latency_ms: latencyMs,
    });
  } catch (err: any) {
    if (err?.code === 'MISSING_API_KEY') {
      return res.status(503).json({
        status: 'unconfigured',
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
    }
    return res.status(502).json({
      status: 'error',
      error: err?.message || 'Failed to translate directive.',
    });
  }
}
