// Share link of the English edition: /e?to=<friend>&from=<sender>&msg=<message>&c=<colour>. Nothing is stored.
import { englishPage } from '../../lib/english.js';

export function onRequestGet({ request }) {
  const u = new URL(request.url);
  return englishPage(u.origin + '/e', Object.fromEntries(['to', 'from', 'msg', 'c'].map((k) => [k, u.searchParams.get(k)])));
}
