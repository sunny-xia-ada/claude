// Guestbook, feedback and admin API for the Christmas tree pages.
// Runs as an EdgeOne Pages Edge Function: /api/xtree/comments, /api/xtree/feedback, /api/xtree/admin
// Needs a KV namespace bound to this project with the variable name `xtree_kv`,
// and an environment variable ADMIN_PASSWORD for the admin view.

const ALLOWED = ['https://xylabai.com', 'https://www.xylabai.com', 'https://sunny-xia-ada.github.io', 'https://claude-dpq6pfi5kbgt.edgeone.run'];
const INDEX_KEY = 'gb_index';
const INDEX_MAX = 300;
const LIMITS = { name: 16, text: 300, contact: 60 };
const recent = new Map(); // best-effort per-node cooldown: ip -> last post time

function cors(request) {
  const o = request.headers.get('origin') || '';
  const h = { 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  if (ALLOWED.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}
function json(request, body, status = 200, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request), ...extra } });
}
function kv(context) {
  if (typeof xtree_kv !== 'undefined') return xtree_kv; // eslint-disable-line no-undef
  return context.env && context.env.xtree_kv && typeof context.env.xtree_kv.get === 'function' ? context.env.xtree_kv : null;
}
function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}
function newId() {
  const rev = String(9999999999999 - Date.now()).padStart(13, '0'); // newest sorts first
  const a = 'abcdefghijklmnopqrstuvwxyz0123456789'; let r = '';
  const b = new Uint8Array(6); crypto.getRandomValues(b); b.forEach((x) => { r += a[x % 36]; });
  return rev + '_' + r;
}
const validId = (id) => typeof id === 'string' && /^[0-9]{13}_[a-z0-9]{6}$/.test(id);
function clientIp(request) {
  const h = request.headers;
  return (h.get('eo-connecting-ip') || h.get('x-real-ip') || (h.get('x-forwarded-for') || '').split(',')[0] || '').trim();
}
async function readBody(request) {
  const t = await request.text();
  if (t.length > 8000) return null;
  try { return JSON.parse(t); } catch { return null; }
}
async function readIndex(store) {
  const v = await store.get(INDEX_KEY);
  if (!v) return [];
  try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch { return []; }
}
function tooSoon(request) {
  const ip = clientIp(request); if (!ip) return false;
  const now = Date.now(), last = recent.get(ip) || 0;
  if (now - last < 15000) return true;
  recent.set(ip, now);
  if (recent.size > 5000) recent.clear();
  return false;
}
async function sameText(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(String(s)))));
  const p = new Uint8Array(x), q = new Uint8Array(y); let d = 0;
  for (let i = 0; i < p.length; i++) d |= p[i] ^ q[i];
  return d === 0;
}

async function comments(request, store) {
  if (request.method === 'GET') return json(request, { comments: await readIndex(store) });
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const b = await readBody(request);
  if (!b) return json(request, { error: 'bad_request' }, 400);
  if (b.website) return json(request, { ok: true }); // honeypot: bots fill hidden fields
  const text = clean(b.text, LIMITS.text);
  const name = clean(b.name, LIMITS.name) || '';
  if (!text) return json(request, { error: 'empty' }, 400);
  if ((text.match(/https?:\/\/|www\./gi) || []).length > 1) return json(request, { error: 'links' }, 400);
  if (tooSoon(request)) return json(request, { error: 'too_soon' }, 429);
  const parent = validId(b.parent) ? b.parent : '';
  const c = { id: newId(), name, text, parent, t: Date.now() };
  await store.put('c_' + c.id, JSON.stringify(c));
  const list = await readIndex(store);
  if (parent && !list.some((x) => x.id === parent)) c.parent = '';
  list.unshift(c);
  await store.put(INDEX_KEY, JSON.stringify(list.slice(0, INDEX_MAX)));
  return json(request, { ok: true, comment: c });
}

async function feedback(request, store) {
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const b = await readBody(request);
  if (!b) return json(request, { error: 'bad_request' }, 400);
  if (b.website) return json(request, { ok: true });
  const text = clean(b.text, 1000);
  if (!text) return json(request, { error: 'empty' }, 400);
  if (tooSoon(request)) return json(request, { error: 'too_soon' }, 429);
  const f = { id: newId(), text, contact: clean(b.contact, LIMITS.contact), page: clean(b.page, 120), t: Date.now() };
  await store.put('f_' + f.id, JSON.stringify(f));
  return json(request, { ok: true });
}

async function listPrefix(store, prefix, max) {
  const out = []; let cursor;
  for (let i = 0; i < 8 && out.length < max; i++) {
    const r = await store.list({ prefix, limit: 256, cursor });
    for (const k of r.keys || []) {
      const v = await store.get(k.key || k.name);
      if (v) { try { out.push(JSON.parse(v)); } catch { /* skip */ } }
      if (out.length >= max) break;
    }
    if (r.complete || !r.cursor) break;
    cursor = r.cursor;
  }
  return out;
}

async function admin(request, context, store) {
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const pass = context.env && context.env.ADMIN_PASSWORD;
  if (!pass) return json(request, { error: 'no_password_set' }, 503);
  const b = await readBody(request);
  if (!b || !(await sameText(b.password || '', pass))) return json(request, { error: 'wrong_password' }, 401);
  if (b.action === 'feedback') return json(request, { feedback: await listPrefix(store, 'f_', 500) });
  if (b.action === 'comments') return json(request, { comments: await readIndex(store) });
  if (b.action === 'rebuild') { // rebuilds the public list from every stored comment
    const all = (await listPrefix(store, 'c_', INDEX_MAX)).sort((x, y) => y.t - x.t);
    await store.put(INDEX_KEY, JSON.stringify(all));
    return json(request, { comments: all });
  }
  if (b.action === 'delete' && validId(b.id)) {
    const prefix = b.kind === 'feedback' ? 'f_' : 'c_';
    await store.delete(prefix + b.id);
    if (prefix === 'c_') {
      const list = await readIndex(store);
      const gone = new Set([b.id]); list.forEach((x) => { if (x.parent === b.id) gone.add(x.id); });
      for (const id of gone) if (id !== b.id) await store.delete('c_' + id);
      await store.put(INDEX_KEY, JSON.stringify(list.filter((x) => !gone.has(x.id))));
    }
    return json(request, { ok: true });
  }
  return json(request, { error: 'bad_request' }, 400);
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
  const store = kv(context);
  if (!store) return json(request, { error: 'storage_not_ready' }, 503);
  const route = new URL(request.url).pathname.replace(/\/+$/, '').split('/').pop();
  try {
    if (route === 'comments') return await comments(request, store);
    if (route === 'feedback') return await feedback(request, store);
    if (route === 'admin') return await admin(request, context, store);
  } catch (e) {
    return json(request, { error: 'server' }, 500);
  }
  return json(request, { error: 'not_found' }, 404);
}
