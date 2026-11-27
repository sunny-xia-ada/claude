// Build: node build.mjs  (Node 18+)
//   dist/index.html     → the friends build: one public link for everyone, no personal content (safe to deploy)
//   dist/artifact.html  → same page as a fragment, used for the claude.ai preview
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
const r = f => readFileSync(new URL('./src/' + f, import.meta.url), 'utf8');
const css = r('styles.css');
const tpl = r('index.template.html');
const strip = s => s.replace(/^'use strict';\s*/m, '');
const js = "'use strict';\n" + ['content.friends.js', 'i18n.en.js', 'i18n.js', 'data.base.js', 'core.js', 'views1.js', 'views2.js', 'views3.js', 'friends.js']
  .map(f => '/* ---- ' + f + ' ---- */\n' + strip(r(f))).join('\n');
const fragment = tpl.replace('/*CSS*/', () => css).replace('/*JS*/', () => js).replace('<!--BODY-->\n', '');
const [head, body] = fragment.split(/(?=<canvas id="aurora")/);
const full = '<!doctype html>\n<html lang="en">\n<head>\n' + head + '</head>\n<body>\n' + body + '</body>\n</html>\n';
mkdirSync(new URL('./dist/', import.meta.url), {recursive: true});
writeFileSync(new URL('./dist/index.html', import.meta.url), full);
writeFileSync(new URL('./dist/artifact.html', import.meta.url), fragment);
console.log('friends build', (full.length / 1024).toFixed(1) + ' KB');
