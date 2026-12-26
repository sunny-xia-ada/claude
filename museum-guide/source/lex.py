import json,re
D='/home/user/w/models/kokoro-multi-lang-v1_1/'
us={}
for l in open(D+'lexicon-us-en.txt'):
    a=l.rstrip('\n').split(' ',1)
    if len(a)==2: us.setdefault(a[0],a[1])
g=json.load(open('/home/user/w/guide.json'))
w=set()
for m in g:
    for s in m['stops']:
        for p in s['text']:
            w|=set(re.findall(r"[a-z']+",p['en'].lower()))
oov=sorted(x for x in w if x not in us)
print(oov)
from phonemizer.backend.espeak.wrapper import EspeakWrapper
import espeakng_loader
EspeakWrapper.set_library(espeakng_loader.get_library_path());EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
from phonemizer import phonemize
M=[('eɪ','A'),('oʊ','O'),('aɪ','I'),('aʊ','W'),('ɔɪ','Y'),('tʃ','ʧ'),('dʒ','ʤ'),('ɚ','əɹ'),('ɝ','ɜɹ'),('r','ɹ'),('ː',''),('ɐ','ə'),('ᵻ','ɪ'),('ɾ','T'),('n̩','ən'),('l̩','əl'),('̩','')]
out={}
for x in oov:
    p=phonemize(x,language='en-us',backend='espeak',with_stress=True,strip=True)
    for a,b in M:p=p.replace(a,b)
    out[x]=p.replace(" ","").replace("ɹɹ","ɹ").replace("ɹɹ","ɹ")
C={"dynasties":"dˈInəstiz","morrisseau":"mˈɔɹɪsO","anishinaabe":"ənˌɪʃɪnˈɑbA","letendre":"lətˈɑndɹə","chatou":"ʃætˈu","gehry":"ɡˈɛɹi","danh":"dˈæn","vo":"vˈO","dashou":"dˌɑʃˈO","zu":"zˈu","zhu":"ʤˈu","haogu":"hWɡˈu","zhang":"ʤˈɑŋ","boyuan":"bˌOjuˈɑn","shanxi":"ʃˌɑnʃˈi","tianjin":"tjˌɛnʤˈɪn","maitreya":"mItɹˈAə","barosaurus":"bˌæɹəsˈɔɹəs","gordo":"ɡˈɔɹdO","parasaurolophus":"pˌæɹəsɔɹˈɑləfəs","cerussite":"sˈɛɹəsˌIt","djedmaatesankh":"ʤˈɛdmɑtɛsˌɑŋk","thebes":"θˈibz","yuan":"juˈɑn","qing":"ʧˈɪŋ","namibia":"nəmˈɪbiə","seine":"sˈɛn"}
out.update(C)
tok={l.split()[0] for l in open(D+'tokens.txt') if l.strip()}
with open(D+'lexicon-custom.txt','w') as f:
    for k,v in out.items():
        bad=[c for c in v if c not in tok]
        if bad: print('BAD',k,v,bad)
        f.write(k+' '+' '.join(v)+'\n'); print(k,v)
