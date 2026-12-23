// /e/<id>: greeting cards made on the English page before it moved to links only. They still open its tree.
import { englishPage } from '../../lib/english.js';

export async function onRequestGet({ request, env, params }) {
  const id = String(params.id || ''), here = new URL(request.url).origin + '/e';
  if (/^[A-Za-z0-9]{8}$/.test(id) && env.DB && typeof env.DB.prepare === 'function') {
    try {
      const r = await env.DB.prepare('SELECT to_name, from_name, msg, colour FROM cards WHERE id = ?').bind(id).first();
      if (r) return englishPage(here + '/' + id, { to: r.to_name, from: r.from_name, msg: r.msg, c: r.colour }, false);
    } catch (_) { /* lookup failed: open the tree without names */ }
  }
  return englishPage(here);
}
