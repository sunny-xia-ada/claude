// Short address printed as a QR code on the greeting picture: /c/<id>
// Looks up the names, blessing and colour saved by POST /api/xtree/card and answers exactly
// like the share address /s with those fields (named card title, then on to the tree).
import { onRequestGet as sharePage } from '../s.js';

export async function onRequestGet(context) {
  const { request, env, params } = context;
  const id = String(params.id || '');
  const s = new URL('/s', request.url);
  if (new URL(request.url).searchParams.get('l') === 'en') s.searchParams.set('l', 'en'); // set by /e/<id>
  if (/^[A-Za-z0-9]{8}$/.test(id) && env.DB && typeof env.DB.prepare === 'function') {
    try {
      const r = await env.DB.prepare('SELECT to_name, from_name, msg, colour FROM cards WHERE id = ?').bind(id).first();
      if (r) {
        if (r.to_name) s.searchParams.set('to', r.to_name);
        if (r.from_name) s.searchParams.set('from', r.from_name);
        if (r.msg) s.searchParams.set('msg', r.msg);
        if (r.colour) s.searchParams.set('c', r.colour);
      }
    } catch (_) { /* table not there yet or the lookup failed: open the tree without names */ }
  }
  return sharePage({ ...context, request: new Request(s.href, request) });
}
