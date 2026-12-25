import {
  BDSL_API_LEXICON,
  CONFIDENCE_THRESHOLD,
  DEFAULT_GEMINI_MODEL,
  MODEL_VERSION,
  setCorsHeaders,
} from './_shared.js';

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hfConfigured = Boolean(process.env.HF_MODEL_ENDPOINT?.trim());
  const provider = hfConfigured ? 'huggingface_custom' : geminiConfigured ? 'gemini_vision' : 'unconfigured';

  return res.status(200).json({
    status: 'ok',
    model_loaded: geminiConfigured || hfConfigured,
    model_version: MODEL_VERSION,
    active_provider: provider,
    gemini_model: process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL,
    supported_classes: BDSL_API_LEXICON.length,
    confidence_threshold: CONFIDENCE_THRESHOLD,
    privacy_mode: 'zero-retention-ram',
  });
}
