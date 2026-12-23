import http from 'http'; import fs from 'fs'; import path from 'path';
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.ttf':'font/ttf','.json':'application/json','.mp3':'audio/mpeg','.wasm':'application/wasm'};
export const serve=(roots)=>new Promise(r=>{const s=http.createServer((q,a)=>{const u=decodeURIComponent(q.url.split('?')[0]);
 let f; for(const [p,d] of roots) if(u.startsWith(p)){f=path.join(d,path.normalize('/'+u.slice(p.length)));break;}
 if(u.endsWith('/vision_bundle.js')) f=roots.stub;
 if(!f||!fs.existsSync(f)||fs.statSync(f).isDirectory()){a.writeHead(404);return a.end();}
 a.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});if(u.endsWith('/tree/app.js'))return a.end(fs.readFileSync(f,'utf8').replaceAll('window.self !== window.top','false')); // we film the page inside a frame; it must behave as if it were not
 fs.createReadStream(f).pipe(a);}).listen(0,'127.0.0.1',()=>r(s));});
