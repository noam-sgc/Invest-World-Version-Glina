// Função da Vercel: converte texto em voz com a ElevenLabs sem expor a chave no navegador.
// Variáveis (Vercel → Settings → Environment Variables):
//   ELEVENLABS_API_KEY (obrigatória)
//   ELEVEN_VOICE_PT_F, ELEVEN_VOICE_PT_M, ELEVEN_VOICE_EN_F, ELEVEN_VOICE_EN_M, ELEVEN_VOICE_ES_F, ELEVEN_VOICE_ES_M (opcionais: IDs das vozes)
//   ELEVEN_MODEL (opcional, padrão eleven_multilingual_v2)

// Vozes padrão (vozes prontas da ElevenLabs, que falam os 3 idiomas com o modelo multilingual).
const DEFAULT_VOICES = {
  F: 'EXAVITQu4vr4xnSDxMaL', // Sarah
  M: 'onwK4e9ZLuTAKqWW03F9', // Daniel
};
// Vozes dos moradores e personagens da cidade (cada um usa uma das vozes do grupo, sempre a mesma)
const NPC_VOICES = {
  F: ['cgSgspJ2msm6clMCkdW9', 'Xb7hH8MSUJpSbSDYk0k2', 'XrExE9yKIg1WjnnlVkGX', 'FGY2WhTYpPnrIDTdsKH5', 'pFZP5JQG7iQjIQuC4Bku', 'hpp4J3VqNfWAUOO0d1Us'], // Jessica, Alice, Matilda, Laura, Lily, Bella
  M: ['cjVigY5qzO86Huf0OWal', 'nPczCjzI2devNBz1zQrb', 'iP95p4xoKVk53GoZ742B', 'bIHbv24MWmeRgasZH58o', 'JBFqnCBsd6RMkjVDRZzb', 'IKne3meq5aSn9XLyUdCD'], // Eric, Brian, Chris, Will, George, Charlie
};
const MAX_CHARS = 1000;

function voiceFor(lang, gender, npc) {
  if (Number.isInteger(npc) && npc >= 0) { const pool = NPC_VOICES[gender]; return pool[npc % pool.length]; }
  const key = `ELEVEN_VOICE_${lang.toUpperCase()}_${gender}`;
  return process.env[key] || DEFAULT_VOICES[gender];
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const key = (process.env.ELEVENLABS_API_KEY || '').trim().replace(/^["']|["']$/g, '');
  // Diagnóstico (GET): mostra se a chave existe e o que a ElevenLabs responde. Nunca revela a chave.
  if (req.method === 'GET') {
    if (!key) return res.status(200).json({ hasKey: false, hint: 'ELEVENLABS_API_KEY não existe neste projeto/deploy (crie em Settings → Environment Variables e faça um novo deploy).' });
    try {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${DEFAULT_VOICES.F}?output_format=mp3_22050_32`, {
        method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: 'ok', model_id: process.env.ELEVEN_MODEL || 'eleven_multilingual_v2' }),
      });
      let detail = null;
      if (!r.ok) { try { const j = await r.json(); detail = (j && j.detail && (j.detail.status || j.detail.message)) || null; } catch { /* sem corpo */ } }
      return res.status(200).json({ hasKey: true, keyLength: key.length, elevenStatus: r.status, ok: r.ok, detail });
    } catch (e) { return res.status(200).json({ hasKey: true, ok: false, error: 'fetch' }); }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!key) return res.status(503).json({ error: 'no-key' });
  // só aceita chamadas feitas pelo próprio site
  const origin = req.headers.origin || '';
  const host = req.headers.host || '';
  if (origin && !origin.endsWith(`//${host}`)) return res.status(403).json({ error: 'origin' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const text = String((body && body.text) || '').trim().slice(0, MAX_CHARS);
  const lang = ['pt', 'en', 'es'].includes(body && body.lang) ? body.lang : 'pt';
  const gender = body && body.gender === 'M' ? 'M' : 'F';
  const npc = body && Number.isInteger(body.npc) ? Math.min(Math.max(body.npc, 0), 999) : -1;
  if (!text) return res.status(400).json({ error: 'empty' });

  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceFor(lang, gender, npc)}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text,
        model_id: process.env.ELEVEN_MODEL || 'eleven_multilingual_v2',
        voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.25, use_speaker_boost: true },
      }),
    });
    if (!r.ok) {
      let detail = null;
      try { const j = await r.json(); detail = (j && j.detail && (j.detail.status || j.detail.message)) || null; } catch { /* sem corpo */ }
      console.error('ElevenLabs recusou:', r.status, detail);
      return res.status(r.status === 401 || r.status === 402 || r.status === 429 ? r.status : 502).json({ error: 'upstream', status: r.status, detail });
    }
    const buf = Buffer.from(await r.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    return res.status(200).send(buf);
  } catch (e) {
    console.error('Falha ao chamar a ElevenLabs:', e && e.message);
    return res.status(502).json({ error: 'fetch' });
  }
}
