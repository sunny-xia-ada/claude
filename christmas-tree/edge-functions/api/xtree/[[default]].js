// Guestbook, feedback and admin API for the Christmas tree pages.
// Runs as an EdgeOne Pages Edge Function: /api/xtree/comments, /api/xtree/feedback, /api/xtree/admin
// Stores data in EdgeOne Makers Blob storage (store "xtree", created on first use; no console setup).
// One object per message and per feedback; gb/index.json is a cached list rebuilt from them.
// The admin view needs an environment variable ADMIN_PASSWORD.

import { getStore } from '@edgeone/pages-blob';

const ALLOWED = ['https://xylabai.com', 'https://www.xylabai.com', 'https://sunny-xia-ada.github.io', 'https://claude-dpq6pfi5kbgt.edgeone.run'];
const INDEX_KEY = 'gb/index.json';
const C = 'gb/c/', F = 'gb/f/';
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
let blob = null;
function storeFor() {
  if (!blob) blob = getStore({ name: 'xtree', consistency: 'strong' });
  return blob;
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
  const a = await store.get(INDEX_KEY, { type: 'json' }).catch(() => null);
  return Array.isArray(a) ? a : [];
}
// Rebuilds the cached list from the per-message objects, so two messages posted at
// the same moment can't overwrite each other and deleted ones drop out.
async function reconcile(store) {
  const [list, r] = await Promise.all([readIndex(store), store.list({ prefix: C })]);
  const ids = (r.blobs || []).map((b) => b.key.slice(C.length)).filter(validId).sort().slice(0, INDEX_MAX);
  const have = new Map(list.map((c) => [c.id, c]));
  const out = [];
  for (const id of ids) {
    let c = have.get(id);
    if (!c) c = await store.get(C + id, { type: 'json' }).catch(() => null);
    if (c && c.id === id) out.push(c);
  }
  const keep = new Set(out.map((c) => c.id));
  out.forEach((c) => { if (c.parent && !keep.has(c.parent)) c.parent = ''; });
  await store.setJSON(INDEX_KEY, out);
  return out;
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
  await store.setJSON(C + c.id, c);
  const list = await reconcile(store);
  const saved = list.find((x) => x.id === c.id);
  if (saved) c.parent = saved.parent;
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
  await store.setJSON(F + f.id, f);
  return json(request, { ok: true });
}

async function listPrefix(store, prefix, max) {
  const r = await store.list({ prefix });
  const keys = (r.blobs || []).map((b) => b.key).sort().slice(0, max);
  const out = [];
  for (const k of keys) { const v = await store.get(k, { type: 'json' }).catch(() => null); if (v) out.push(v); }
  return out;
}

async function admin(request, context, store) {
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const pass = context.env && context.env.ADMIN_PASSWORD;
  if (!pass) return json(request, { error: 'no_password_set' }, 503);
  const b = await readBody(request);
  if (!b || !(await sameText(b.password || '', pass))) return json(request, { error: 'wrong_password' }, 401);
  if (b.action === 'feedback') return json(request, { feedback: await listPrefix(store, F, 500) });
  if (b.action === 'comments') return json(request, { comments: await readIndex(store) });
  if (b.action === 'rebuild') return json(request, { comments: await reconcile(store) });
  if (b.action === 'delete' && validId(b.id)) {
    if (b.kind === 'feedback') { await store.delete(F + b.id); return json(request, { ok: true }); }
    const list = await readIndex(store);
    const gone = [b.id, ...list.filter((x) => x.parent === b.id).map((x) => x.id)];
    for (const id of gone) await store.delete(C + id);
    await reconcile(store);
    return json(request, { ok: true });
  }
  return json(request, { error: 'bad_request' }, 400);
}

export async function onRequest(context) {
  const { request } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
  let store;
  try { store = storeFor(); } catch (e) { return json(request, { error: 'storage_not_ready' }, 503); }
  const route = new URL(request.url).pathname.replace(/\/+$/, '').split('/').pop();
  try {
    if (route === 'comments') return await comments(request, store);
    if (route === 'feedback') return await feedback(request, store);
    if (route === 'admin') return await admin(request, context, store);
  } catch (e) {
    return json(request, { error: 'server', detail: String((e && (e.name + ': ' + e.message)) || e).slice(0, 160) }, 500);
  }
  return json(request, { error: 'not_found' }, 404);
}
