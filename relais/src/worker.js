// Relais « Notes par photo → Massar » (Cloudflare Worker).
// Garde la clé API Anthropic côté serveur : les enseignants n'utilisent qu'un code d'accès.
//
// Variables à définir dans Cloudflare (Settings → Variables and Secrets) :
//   ANTHROPIC_API_KEY  (secret)  clé API Anthropic
//   ACCESS_CODES       (secret)  codes d'accès autorisés, séparés par des virgules
//   ALLOWED_ORIGINS    (texte)   sites autorisés, ex. https://proabderrazak.github.io
//   DAILY_LIMIT        (texte)   photos par code et par jour (défaut 100)
//   MODEL              (texte)   facultatif, défaut claude-opus-5-5
// Liaison KV facultative mais recommandée : QUOTA (pour compter les photos par jour).

import Anthropic from '@anthropic-ai/sdk';

const MAX_IMAGE_B64 = 6_800_000; // ~5 Mo une fois décodée : limite de l'API par image
const MAX_PROMPT = 30_000;
const MAX_SCHEMA = 30_000;

function corsHeaders(req, env) {
  const origin = req.headers.get('origin') || '';
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  const ok = allowed.includes('*') || allowed.includes(origin);
  return {
    'access-control-allow-origin': ok ? origin : (allowed[0] || 'null'),
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, x-access-code',
    'access-control-max-age': '86400',
    vary: 'origin',
  };
}
const json = (obj, status, h) => new Response(JSON.stringify(obj), { status, headers: { ...h, 'content-type': 'application/json; charset=utf-8' } });

function originAllowed(req, env) {
  const allowed = String(env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!allowed.length || allowed.includes('*')) return true;
  return allowed.includes(req.headers.get('origin') || '');
}

function checkCode(req, env) {
  const given = (req.headers.get('x-access-code') || '').trim();
  const codes = String(env.ACCESS_CODES || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!given || !codes.length) return null;
  // comparaison sur toute la longueur, sans sortie anticipée
  for (const c of codes) {
    if (c.length !== given.length) continue;
    let d = 0; for (let i = 0; i < c.length; i++) d |= c.charCodeAt(i) ^ given.charCodeAt(i);
    if (d === 0) return c;
  }
  return null;
}

async function codeKey(code) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  return [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, '0')).join('');
}
const today = () => new Date().toISOString().slice(0, 10);
const limitOf = env => Math.max(1, parseInt(env.DAILY_LIMIT || '100', 10) || 100);

async function usage(env, code) {
  if (!env.QUOTA) return { used: 0, limit: limitOf(env), counted: false };
  const k = `${today()}:${await codeKey(code)}`;
  const used = parseInt((await env.QUOTA.get(k)) || '0', 10) || 0;
  return { used, limit: limitOf(env), key: k, counted: true };
}
async function addUse(env, u) {
  if (u.counted) await env.QUOTA.put(u.key, String(u.used + 1), { expirationTtl: 60 * 60 * 48 });
}

export default {
  async fetch(req, env, ctx) {
    const h = corsHeaders(req, env);
    const url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
    if (!originAllowed(req, env)) return json({ error: 'origine non autorisée' }, 403, h);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "relais non configuré : clé API manquante" }, 500, h);

    if (url.pathname === '/check' && req.method === 'GET') {
      const code = checkCode(req, env);
      if (!code) return json({ error: "code d'accès invalide" }, 401, h);
      const u = await usage(env, code);
      return json({ ok: true, model: String(env.MODEL || 'claude-opus-5-5').trim(), remaining: u.counted ? Math.max(0, u.limit - u.used) : null, limit: u.limit }, 200, h);
    }

    if (url.pathname !== '/read' || req.method !== 'POST') return json({ error: 'introuvable' }, 404, h);

    const code = checkCode(req, env);
    if (!code) return json({ error: "code d'accès invalide" }, 401, h);
    const u = await usage(env, code);
    if (u.counted && u.used >= u.limit) return json({ error: `limite de ${u.limit} photos par jour atteinte pour ce code` }, 429, h);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'requête illisible' }, 400, h); }
    const { image, prompt, schema } = body || {};
    if (typeof image !== 'string' || !image || image.length > MAX_IMAGE_B64) return json({ error: 'image absente ou trop grande' }, 413, h);
    if (typeof prompt !== 'string' || !prompt || prompt.length > MAX_PROMPT) return json({ error: 'consigne invalide' }, 400, h);
    if (!schema || typeof schema !== 'object' || JSON.stringify(schema).length > MAX_SCHEMA) return json({ error: 'schéma invalide' }, 400, h);

    await addUse(env, u);

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, ...(env.ANTHROPIC_BASE_URL ? { baseURL: env.ANTHROPIC_BASE_URL } : {}) });
    const { readable, writable } = new TransformStream();
    const w = writable.getWriter();
    const enc = new TextEncoder();
    const line = s => w.write(enc.encode(s + '\n')).catch(() => {});

    const run = (async () => {
      try {
        const model = String(env.MODEL || 'claude-opus-5-5').trim();
        // Haiku n'a pas de modèle de secours côté serveur : on n'envoie le paramètre qu'aux autres modèles.
        const fb = model.includes('haiku') ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' };
        const stream = client.beta.messages.stream({
          model,
          max_tokens: 32000,
          ...fb,
          output_config: { effort: 'high', format: { type: 'json_schema', schema } },
          messages: [{ role: 'user', content: [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image } },
            { type: 'text', text: prompt },
          ] }],
        });
        let n = 0, last = 0;
        stream.on('text', d => { n += d.length; if (n - last > 200) { last = n; line('P ' + n); } });
        const ka = setInterval(() => line('K'), 10_000); // garde la connexion ouverte pendant la réflexion
        let msg;
        try { msg = await stream.finalMessage(); } finally { clearInterval(ka); }
        const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
        await line('R ' + JSON.stringify({ text, stop_reason: msg.stop_reason }));
      } catch (e) {
        let status = 500, error = 'erreur du service Claude';
        if (e instanceof Anthropic.AuthenticationError) { status = 502; error = 'clé API du relais invalide : prévenez le responsable'; }
        else if (e instanceof Anthropic.PermissionDeniedError) { status = 502; error = "la clé du relais n'a pas accès à ce modèle"; }
        else if (e instanceof Anthropic.RateLimitError) { status = 429; error = 'service Claude saturé, réessayez dans une minute'; }
        else if (e instanceof Anthropic.BadRequestError) { status = 400; error = 'requête refusée par Claude : ' + e.message; }
        else if (e instanceof Anthropic.APIConnectionError) { status = 504; error = 'Claude injoignable depuis le relais'; }
        else if (e instanceof Anthropic.APIError) { status = e.status || 500; error = `erreur du service Claude (${e.status})`; }
        await line('E ' + JSON.stringify({ status, error }));
      } finally { await w.close().catch(() => {}); }
    })();

    if (ctx && ctx.waitUntil) ctx.waitUntil(run);
    return new Response(readable, { status: 200, headers: { ...h, 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  },
};
