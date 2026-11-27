// Build: node build.mjs
//   dist/index.html, dist/artifact.html  → PRIVATE build (contains the review document's text; never deploy publicly)
//   dist-public/index.html              → PUBLIC blank build (no personal content; safe to deploy)
import {readFileSync, writeFileSync, mkdirSync, existsSync} from 'node:fs';
const r = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');
const css = r('styles.css');
const tpl = r('index.template.html');
const strip = s => s.replace(/^'use strict';\s*/m, '');
function bundle(contentFile, lang) {
  return "'use strict';\nconst I18N_DEFAULT = '" + lang + "';\n" + [contentFile, 'i18n.en.js', 'i18n.js', 'data.base.js', 'core.js', 'views1.js', 'views2.js', 'views3.js'].map(f => '/* ---- ' + f + ' ---- */\n' + strip(r(f))).join('\n');
}
function pages(js) {
  const fragment = tpl.replace('/*CSS*/', () => css).replace('/*JS*/', () => js).replace('<!--BODY-->\n', '');
  const [head, body] = fragment.split(/(?=<canvas id="aurora")/);
  return {fragment, full: '<!doctype html>\n<html lang="en">\n<head>\n' + head + '</head>\n<body>\n' + body + '</body>\n</html>\n'};
}
const out = (p, s) => { mkdirSync(new URL(p.replace(/[^/]+$/, ''), import.meta.url), {recursive: true}); writeFileSync(new URL(p, import.meta.url), s); };
// src/content.private.js is kept off GitHub (see .gitignore). Without it, only the public blank build is made.
const hasPrivate = existsSync(new URL('./src/content.private.js', import.meta.url));
let priv = null;
if (hasPrivate) {
  priv = pages(bundle('content.private.js', 'zh'));
  out('./dist/index.html', priv.full);
  out('./dist/artifact.html', priv.fragment);
}
const pub = pages(bundle('content.blank.js', 'en'));
out('./dist-public/index.html', pub.full);
console.log((priv ? 'private ' + (priv.full.length / 1024).toFixed(1) + ' KB · ' : 'private skipped (no src/content.private.js) · ') + 'public ' + (pub.full.length / 1024).toFixed(1) + ' KB');
