// Image search proxy for the WeChat layout site.
// Keeps the Unsplash and Pexels keys on the server: set them in Netlify as
// UNSPLASH_ACCESS_KEY and PEXELS_API_KEY. The page calls
//   /.netlify/functions/images?src=unsplash|pexels&q=coffee&page=1
// and, when an Unsplash photo is inserted,
//   /.netlify/functions/images?src=unsplash&track=<photo id>
// which triggers Unsplash's download endpoint as its API guidelines require.
// The copy at https://xylabai.com/wechat-layout/ is a static page, so it calls
// this function from another origin; ALLOW_ORIGIN lets that one site read it.

const ALLOW_ORIGIN = { 'access-control-allow-origin': 'https://xylabai.com' };

const UTM = 'utm_source=wechat_layout_tool&utm_medium=referral';
const withUtm = (u) => (u ? u + (u.includes('?') ? '&' : '?') + UTM : '');

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...ALLOW_ORIGIN,
      'content-type': 'application/json; charset=utf-8',
      'cache-control': status === 200 ? 'public, max-age=300' : 'no-store',
    },
  });

const isHttps = (u) => typeof u === 'string' && u.startsWith('https://');

async function unsplashSearch(key, q, page) {
  const url = 'https://api.unsplash.com/search/photos?per_page=24&content_filter=high&page=' + page + '&query=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { Authorization: 'Client-ID ' + key, 'Accept-Version': 'v1' } });
  if (r.status === 401 || r.status === 403) return json({ error: 'bad_key' }, 502);
  if (r.status === 429) return json({ error: 'rate_limited' }, 429);
  if (!r.ok) return json({ error: 'upstream', status: r.status }, 502);
  const j = await r.json();
  const items = (j.results || [])
    .filter((p) => p && p.urls && isHttps(p.urls.regular))
    .map((p) => ({
      id: String(p.id || ''),
      thumb: isHttps(p.urls.small) ? p.urls.small : p.urls.regular,
      full: p.urls.regular,
      title: String(p.alt_description || p.description || '').slice(0, 120),
      author: String((p.user && p.user.name) || ''),
      authorUrl: withUtm(p.user && p.user.links && p.user.links.html),
      page: withUtm(p.links && p.links.html),
      w: p.width || 0,
      h: p.height || 0,
    }));
  return json({ src: 'unsplash', total: j.total || 0, items });
}

async function unsplashTrack(key, id) {
  const r = await fetch('https://api.unsplash.com/photos/' + encodeURIComponent(id) + '/download', {
    headers: { Authorization: 'Client-ID ' + key, 'Accept-Version': 'v1' },
  });
  return new Response(null, { status: r.ok ? 204 : 502, headers: { ...ALLOW_ORIGIN, 'cache-control': 'no-store' } });
}

async function pexelsSearch(key, q, page) {
  const url = 'https://api.pexels.com/v1/search?per_page=24&page=' + page + '&query=' + encodeURIComponent(q);
  const r = await fetch(url, { headers: { Authorization: key } });
  if (r.status === 401 || r.status === 403) return json({ error: 'bad_key' }, 502);
  if (r.status === 429) return json({ error: 'rate_limited' }, 429);
  if (!r.ok) return json({ error: 'upstream', status: r.status }, 502);
  const j = await r.json();
  const items = (j.photos || [])
    .filter((p) => p && p.src && isHttps(p.src.large2x || p.src.large))
    .map((p) => ({
      id: String(p.id || ''),
      thumb: isHttps(p.src.medium) ? p.src.medium : p.src.large,
      full: p.src.large2x || p.src.large,
      title: String(p.alt || '').slice(0, 120),
      author: String(p.photographer || ''),
      authorUrl: isHttps(p.photographer_url) ? p.photographer_url : '',
      page: isHttps(p.url) ? p.url : '',
      w: p.width || 0,
      h: p.height || 0,
    }));
  return json({ src: 'pexels', total: j.total_results || 0, items });
}

export default async (req) => {
  if (req.method !== 'GET') return json({ error: 'method' }, 405);
  const u = new URL(req.url);
  const src = u.searchParams.get('src');
  // Unsplash errors on some punctuation (e.g. a full-width comma in a Chinese
  // heading), so search words are separated by spaces only.
  const q = (u.searchParams.get('q') || '').replace(/[\p{P}\p{S}]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
  const page = Math.min(Math.max(parseInt(u.searchParams.get('page') || '1', 10) || 1, 1), 20);
  const track = u.searchParams.get('track');
  try {
    if (src === 'unsplash') {
      const key = process.env.UNSPLASH_ACCESS_KEY;
      if (!key) return json({ error: 'missing_key', src }, 503);
      if (track) {
        if (!/^[A-Za-z0-9_-]{1,40}$/.test(track)) return json({ error: 'bad_id' }, 400);
        return await unsplashTrack(key, track);
      }
      if (!q) return json({ error: 'no_query' }, 400);
      return await unsplashSearch(key, q, page);
    }
    if (src === 'pexels') {
      const key = process.env.PEXELS_API_KEY;
      if (!key) return json({ error: 'missing_key', src }, 503);
      if (!q) return json({ error: 'no_query' }, 400);
      return await pexelsSearch(key, q, page);
    }
    return json({ error: 'bad_src' }, 400);
  } catch (e) {
    return json({ error: 'upstream' }, 502);
  }
};
