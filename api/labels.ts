import { BDSL_API_LEXICON, MODEL_VERSION, setCorsHeaders } from './_shared.js';

export default async function handler(req: any, res: any) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  return res.status(200).json({
    model_version: MODEL_VERSION,
    total: BDSL_API_LEXICON.length,
    labels: BDSL_API_LEXICON,
  });
}
