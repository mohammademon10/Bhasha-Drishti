import {
  BDSL_API_LEXICON,
  CONFIDENCE_THRESHOLD,
  MODEL_VERSION,
  callGeminiJson,
  parseJsonBody,
  setCorsHeaders,
} from './_shared.js';

const MAX_IMAGE_BASE64_LEN = 3_500_000; // ~2.5 MB image cap

const PREDICT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    recognized: { type: 'BOOLEAN' },
    class_id: { type: 'STRING' },
    gloss: { type: 'STRING' },
    label_bn: { type: 'STRING' },
    reconstructed_bn: { type: 'STRING' },
    reconstructed_en: { type: 'STRING' },
    confidence: { type: 'NUMBER' },
    urgency: { type: 'STRING', enum: ['Normal', 'Urgent Alert'] },
    department: { type: 'STRING' },
    hand_description_bn: { type: 'STRING' },
    alternatives: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          class_id: { type: 'STRING' },
          label_bn: { type: 'STRING' },
          gloss: { type: 'STRING' },
          confidence: { type: 'NUMBER' },
        },
        required: ['class_id', 'label_bn', 'gloss', 'confidence'],
      },
    },
  },
  required: [
    'recognized',
    'class_id',
    'gloss',
    'label_bn',
    'reconstructed_bn',
    'reconstructed_en',
    'confidence',
    'urgency',
    'department',
    'hand_description_bn',
    'alternatives',
  ],
};

function sanitizeBase64(dataUrlOrBase64: string): { mimeType: string; data: string } | null {
  const trimmed = dataUrlOrBase64.trim();
  const dataUrlMatch = trimmed.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i);
  if (dataUrlMatch) {
    return {
      mimeType: dataUrlMatch[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : dataUrlMatch[1].toLowerCase(),
      data: dataUrlMatch[2],
    };
  }
  if (/^[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return { mimeType: 'image/jpeg', data: trimmed };
  }
  return null;
}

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

  const imageInput = typeof body?.image === 'string' ? body.image : '';
  if (!imageInput) {
    return res.status(400).json({ error: 'Missing required "image" field (base64 data URL).' });
  }
  if (imageInput.length > MAX_IMAGE_BASE64_LEN) {
    return res.status(413).json({ error: 'Image payload too large. Keep frame under 2.5 MB.' });
  }

  const parsedImage = sanitizeBase64(imageInput);
  if (!parsedImage) {
    return res.status(400).json({ error: 'Invalid image format. Expected JPEG, PNG, or WebP base64.' });
  }

  const startMs = Date.now();

  // Optional pass-through if the team deploys a custom Hugging Face / FastAPI model endpoint later
  const hfEndpoint = process.env.HF_MODEL_ENDPOINT?.trim();
  if (hfEndpoint) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (process.env.HF_API_TOKEN?.trim()) {
        headers.Authorization = `Bearer ${process.env.HF_API_TOKEN.trim()}`;
      }
      const hfRes = await fetch(hfEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({ image: parsedImage.data, mime_type: parsedImage.mimeType }),
      });
      if (hfRes.ok) {
        const hfJson = await hfRes.json();
        return res.status(200).json({ ...hfJson, provider: 'huggingface_custom', latency_ms: Date.now() - startMs });
      }
    } catch {
      // Fall through to Gemini Vision if custom HF endpoint is unreachable
    }
  }

  const lexiconSummary = BDSL_API_LEXICON.map(
    (entry) => `${entry.id}|${entry.labelBn}|${entry.glossEn}|${entry.category}|${entry.hospitalDepartment || 'General'}|${entry.descriptionBn}`
  ).join('\n');

  const systemInstruction = `You are Bhasha Drishti's clinical Bengali Sign Language (BdSL) visual assistant for SmartHospital.
Analyze the SINGLE camera frame strictly and honestly:
- Remember a single still image CANNOT confirm full dynamic multi-frame BdSL grammar. Be conservative with confidence.
- If no clear human hand sign gesture is visible, the frame is blank/blurry/dark/noisy, or the gesture does NOT reasonably match one of the supported signs below, set recognized=false and confidence below 0.65.
- Only set confidence >= 0.80 when the handshape, placement near body/head/chest, and visibility clearly match one of the supported clinical BdSL signs.
- Supported BdSLW60 clinical lexicon (id|label_bn|gloss|category|department|guide_bn):
${lexiconSummary}
- Output MUST match the JSON schema. Never invent medical diagnoses. Provide polite, natural Bengali text suitable for hospital reception/triage. Provide up to 3 closest alternatives with descending confidences between 0 and 1.
- Privacy rule: Do NOT describe or identify the person's face, age, gender, or identity.`;

  try {
    const { data, modelUsed, latencyMs } = await callGeminiJson({
      systemInstruction,
      responseSchema: PREDICT_SCHEMA,
      temperature: 0.15,
      maxOutputTokens: 1024,
      parts: [
        {
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.data,
          },
        },
        {
          text: 'Identify the closest Bengali Sign Language (BdSL) gesture from the supported clinical lexicon shown in this frame. Return strict JSON.',
        },
      ],
    });

    const rawConfidence = typeof data?.confidence === 'number' && Number.isFinite(data.confidence)
      ? Math.max(0, Math.min(1, data.confidence))
      : 0;

    const alternatives = Array.isArray(data?.alternatives)
      ? data.alternatives.slice(0, 3).map((alt: any) => ({
          class_id: String(alt?.class_id || 'unknown'),
          label_bn: String(alt?.label_bn || ''),
          gloss: String(alt?.gloss || ''),
          confidence: typeof alt?.confidence === 'number' && Number.isFinite(alt.confidence)
            ? Math.max(0, Math.min(1, alt.confidence))
            : 0,
        }))
      : [];

    if (!data?.recognized || rawConfidence < CONFIDENCE_THRESHOLD) {
      return res.status(200).json({
        status: 'unknown',
        prediction: null,
        confidence: rawConfidence,
        threshold: CONFIDENCE_THRESHOLD,
        alternatives,
        hand_description_bn: String(data?.hand_description_bn || ''),
        message_bn: `নিশ্চিতভাবে সাইন শনাক্ত করা যায়নি (কনফিডেন্স: ${Math.round(rawConfidence * 100)}% < ৮০% থ্রেশহোল্ড)। অনুগ্রহ করে হাত ক্যামেরার সামনে স্পষ্টভাবে রেখে আবার চেষ্টা করুন।`,
        message_en: `Sign could not be identified with certainty (Confidence: ${Math.round(rawConfidence * 100)}% < 80% threshold). Please hold your hand gesture clearly in frame and try again.`,
        provider: 'gemini_vision',
        model_used: modelUsed,
        model_version: MODEL_VERSION,
        latency_ms: latencyMs,
        privacy_note: 'Frame processed in ephemeral memory only; not stored.',
      });
    }

    const matchedLexicon = BDSL_API_LEXICON.find((e) => e.id === data.class_id);

    return res.status(200).json({
      status: 'recognized',
      prediction: {
        class_id: matchedLexicon?.id || String(data.class_id),
        gloss: matchedLexicon?.glossEn || String(data.gloss),
        label_bn: matchedLexicon?.labelBn || String(data.label_bn),
        reconstructed_bn: String(data.reconstructed_bn || matchedLexicon?.labelBn || ''),
        reconstructed_en: String(data.reconstructed_en || matchedLexicon?.glossEn || ''),
        confidence: rawConfidence,
        urgency: data.urgency === 'Urgent Alert' ? 'Urgent Alert' : 'Normal',
        department: String(data.department || matchedLexicon?.hospitalDepartment || 'General Medicine'),
        hand_description_bn: String(data.hand_description_bn || ''),
      },
      threshold: CONFIDENCE_THRESHOLD,
      alternatives,
      provider: 'gemini_vision',
      model_used: modelUsed,
      model_version: MODEL_VERSION,
      latency_ms: latencyMs,
      privacy_note: 'Frame processed in ephemeral memory only; not stored.',
    });
  } catch (err: any) {
    if (err?.code === 'MISSING_API_KEY') {
      return res.status(503).json({
        status: 'unconfigured',
        error: 'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Vercel Environment Variables.',
        message_bn: 'লাইভ AI বিশ্লেষণের জন্য সার্ভারে GEMINI_API_KEY সেট করা নেই। Vercel Environment Variables-এ GEMINI_API_KEY যোগ করুন।',
      });
    }
    return res.status(502).json({
      status: 'error',
      error: err?.message || 'AI inference request failed.',
      message_bn: 'AI সার্ভারের সাথে সংযোগ করতে সমস্যা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
    });
  }
}
