// Guestbook, feedback and admin API for the Chinese Christmas tree (xylabai.com).
// Cloudflare Pages Function: /api/xtree/comments, /api/xtree/feedback, /api/xtree/admin
// Needs a D1 database bound as DB (tables are created on first use) and a secret ADMIN_PASSWORD.

const ALLOWED = ['https://xylabai.com', 'https://www.xylabai.com', 'https://sunny-xia-ada.github.io'];
const LIST_MAX = 300;
const LIMITS = { name: 16, text: 300, feedback: 1000, contact: 60, page: 120 };
const COOLDOWN_MS = 15000;
let ready = false;

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS comments (id TEXT PRIMARY KEY, name TEXT NOT NULL, text TEXT NOT NULL, parent TEXT NOT NULL DEFAULT \'\', t INTEGER NOT NULL, ip TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS comments_t ON comments (t)',
  'CREATE INDEX IF NOT EXISTS comments_parent ON comments (parent)',
  'CREATE TABLE IF NOT EXISTS feedback (id TEXT PRIMARY KEY, text TEXT NOT NULL, contact TEXT NOT NULL DEFAULT \'\', page TEXT NOT NULL DEFAULT \'\', t INTEGER NOT NULL, ip TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS feedback_t ON feedback (t)',
  'CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY, to_name TEXT NOT NULL DEFAULT \'\', from_name TEXT NOT NULL DEFAULT \'\', msg TEXT NOT NULL DEFAULT \'\', colour TEXT NOT NULL DEFAULT \'\', t INTEGER NOT NULL, ip TEXT NOT NULL DEFAULT \'\')',
  'CREATE INDEX IF NOT EXISTS cards_ip_t ON cards (ip, t)',
];
const MSG_MAX = 120, MSG_MAX_EN = 240;
const cleanMsg = (v, max = MSG_MAX) => {
  const t = String(v == null ? '' : v).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '')
    .split('\n').slice(0, 6).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return Array.from(t).slice(0, max).join('').trim();
};
const cleanName = (v) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, 20);
function shortId() {
  const a = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let r = '';
  const b = new Uint8Array(8); crypto.getRandomValues(b); b.forEach((x) => { r += a[x % a.length]; });
  return r;
}
// A greeting picture's QR code points at /c/<id>: the names, blessing and colour are kept here so the code stays small.
async function card(request, env) {
  const db = env.DB;
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const b = await readBody(request);
  if (!b) return json(request, { error: 'bad_request' }, 400);
  const ip = await ipHash(request, env);
  if (ip) {
    const r = await db.prepare('SELECT COUNT(*) AS n FROM cards WHERE ip = ? AND t > ?').bind(ip, Date.now() - 60000).first();
    if (r && r.n >= 12) return json(request, { error: 'too_soon' }, 429);
  }
  const row = [cleanName(b.to), cleanName(b.from), cleanMsg(b.msg, b.l === 'en' ? MSG_MAX_EN : MSG_MAX), /^[A-Za-z]{1,24}$/.test(b.c || '') ? b.c : ''];
  for (let i = 0; i < 4; i++) {
    const id = shortId();
    try {
      await db.prepare('INSERT INTO cards (id, to_name, from_name, msg, colour, t, ip) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, ...row, Date.now(), ip).run();
      return json(request, { ok: true, id });
    } catch (e) { if (i === 3) throw e; }
  }
}

function cors(request) {
  const o = request.headers.get('origin') || '';
  const h = { 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
  if (ALLOWED.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) h['Access-Control-Allow-Origin'] = o;
  return h;
}
function json(request, body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...cors(request) } });
}
function clean(s, max) {
  return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
}
function newId() {
  const rev = String(9999999999999 - Date.now()).padStart(13, '0');
  const a = 'abcdefghijklmnopqrstuvwxyz0123456789'; let r = '';
  const b = new Uint8Array(6); crypto.getRandomValues(b); b.forEach((x) => { r += a[x % 36]; });
  return rev + '_' + r;
}
const validId = (id) => typeof id === 'string' && /^[0-9]{13}_[a-z0-9]{6}$/.test(id);
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
// Only a salted hash of the visitor's IP is kept, for the posting cooldown.
async function ipHash(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || '';
  return ip ? (await sha('xtree:' + (env.ADMIN_PASSWORD || '') + ':' + ip)).slice(0, 24) : '';
}
async function readBody(request) {
  const t = await request.text();
  if (t.length > 8000) return null;
  try { return JSON.parse(t); } catch { return null; }
}
async function sameText(a, b) {
  const [x, y] = await Promise.all([sha(String(a)), sha(String(b))]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
async function ensure(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((q) => db.prepare(q)));
  ready = true;
}
async function tooSoon(db, table, ip) {
  if (!ip) return false;
  const r = await db.prepare(`SELECT COUNT(*) AS n FROM ${table} WHERE ip = ? AND t > ?`).bind(ip, Date.now() - COOLDOWN_MS).first();
  return !!(r && r.n);
}
async function listComments(db) {
  const r = await db.prepare('SELECT id, name, text, parent, t FROM comments ORDER BY t DESC LIMIT ?').bind(LIST_MAX).all();
  return r.results || [];
}

async function comments(request, env) {
  const db = env.DB;
  if (request.method === 'GET') return json(request, { comments: await listComments(db) });
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const b = await readBody(request);
  if (!b) return json(request, { error: 'bad_request' }, 400);
  if (b.website) return json(request, { ok: true }); // honeypot: bots fill hidden fields
  const text = clean(b.text, LIMITS.text);
  const name = clean(b.name, LIMITS.name);
  if (!text) return json(request, { error: 'empty' }, 400);
  if ((text.match(/https?:\/\/|www\./gi) || []).length > 1) return json(request, { error: 'links' }, 400);
  const ip = await ipHash(request, env);
  if (await tooSoon(db, 'comments', ip)) return json(request, { error: 'too_soon' }, 429);
  let parent = validId(b.parent) ? b.parent : '';
  if (parent) {
    const p = await db.prepare("SELECT parent FROM comments WHERE id = ?").bind(parent).first();
    if (!p) parent = ''; else if (p.parent) parent = p.parent; // replies stay one level deep
  }
  const c = { id: newId(), name, text, parent, t: Date.now() };
  await db.prepare('INSERT INTO comments (id, name, text, parent, t, ip) VALUES (?, ?, ?, ?, ?, ?)').bind(c.id, c.name, c.text, c.parent, c.t, ip).run();
  return json(request, { ok: true, comment: c });
}

async function feedback(request, env) {
  const db = env.DB;
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  const b = await readBody(request);
  if (!b) return json(request, { error: 'bad_request' }, 400);
  if (b.website) return json(request, { ok: true });
  const text = clean(b.text, LIMITS.feedback);
  if (!text) return json(request, { error: 'empty' }, 400);
  const ip = await ipHash(request, env);
  if (await tooSoon(db, 'feedback', ip)) return json(request, { error: 'too_soon' }, 429);
  await db.prepare('INSERT INTO feedback (id, text, contact, page, t, ip) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(newId(), text, clean(b.contact, LIMITS.contact), clean(b.page, LIMITS.page), Date.now(), ip).run();
  return json(request, { ok: true });
}

async function admin(request, env) {
  const db = env.DB;
  if (request.method !== 'POST') return json(request, { error: 'method' }, 405);
  if (!env.ADMIN_PASSWORD) return json(request, { error: 'no_password_set' }, 503);
  const b = await readBody(request);
  if (!b || !(await sameText(b.password || '', env.ADMIN_PASSWORD))) return json(request, { error: 'wrong_password' }, 401);
  if (b.action === 'feedback') {
    const r = await db.prepare('SELECT id, text, contact, page, t FROM feedback ORDER BY t DESC LIMIT 500').all();
    return json(request, { feedback: r.results || [] });
  }
  if (b.action === 'comments' || b.action === 'rebuild') return json(request, { comments: await listComments(db) });
  if (b.action === 'delete' && validId(b.id)) {
    if (b.kind === 'feedback') await db.prepare('DELETE FROM feedback WHERE id = ?').bind(b.id).run();
    else await db.prepare('DELETE FROM comments WHERE id = ? OR parent = ?').bind(b.id, b.id).run();
    return json(request, { ok: true });
  }
  return json(request, { error: 'bad_request' }, 400);
}

export async function onRequest(context) {
  const { request, env } = context;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(request) });
  if (!env.DB || typeof env.DB.prepare !== 'function') return json(request, { error: 'storage_not_ready' }, 503);
  const route = new URL(request.url).pathname.replace(/\/+$/, '').split('/').pop();
  try {
    await ensure(env.DB);
    if (route === 'comments') return await comments(request, env);
    if (route === 'feedback') return await feedback(request, env);
    if (route === 'admin') return await admin(request, env);
    if (route === 'card') return await card(request, env);
  } catch (e) {
    return json(request, { error: 'server', detail: String((e && (e.name + ': ' + e.message)) || e).slice(0, 160) }, 500);
  }
  return json(request, { error: 'not_found' }, 404);
}
