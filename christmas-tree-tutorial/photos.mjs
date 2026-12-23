import { createRequire } from 'module'; import fs from 'fs'; const { chromium }=createRequire('/opt/node-tools/node_modules/')('playwright');
const b=await chromium.launch({executablePath:'/home/claude/tut/chrome/chrome-linux64/chrome',args:['--no-sandbox','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:980,height:1130}});p.on('pageerror',e=>console.log(e.message));await p.goto('file:///home/claude/tut/src/photos.html');await p.waitForTimeout(300);
for(let i=1;i<5;i++)fs.writeFileSync(`src/photos/p${i}.jpg`,Buffer.from((await p.evaluate(i=>document.getElementById('c'+i).toDataURL('image/jpeg',.92),i)).split(',')[1],'base64'));await p.screenshot({path:'out/photos.png'});await b.close();
