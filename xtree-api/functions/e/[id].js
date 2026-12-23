// Short address printed as a QR code on an English greeting card: /e/<id>
// Same saved card as /c/<id>, opened in English (l=en leads to english.html).
import { onRequestGet as cardPage } from '../c/[id].js';

export async function onRequestGet(context) {
  const u = new URL(context.request.url);
  u.searchParams.set('l', 'en');
  return cardPage({ ...context, request: new Request(u.href, context.request) });
}
