import json,os,subprocess
g=json.load(open('guide.json'));miss=0
for m in g:
    for s in m['stops']:
        s['sec']={}
        for l in('zh','en'):
            p=f"site/audio/{m['id']}-{s['id']}-{l}.mp3"
            if os.path.exists(p):
                d=round(float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p])))
            else: d=0;miss+=1
            s['sec'][l]=f"{d//60}:{d%60:02d}"
open('site/guide.js','w').write('// Everything the guide says: one record per museum, one per work.\nwindow.GUIDE = '+json.dumps(g,ensure_ascii=False,indent=1)+';\n')
print('missing audio',miss)
