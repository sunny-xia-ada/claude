# Standard-Mandarin pronunciation for every narration line: Kokoro's own front end (misaki, with tone sandhi and
# neutral tones), then hand corrections where it picked the wrong reading. Checked line by line.
import json
from g2p import G
FIX={ # cue: [(from, to), ...]
 'b1':[('ㄓ万3','ㄓ万4')],                      # 转 zhuàn (spin)
 'c4':[('ㄓ万2ㄑㄧ3','ㄓ万4ㄑㄧ3')],
 'c0':[('ㄎㄞ1ㄑㄧ3/ㄕㄡ3','ㄎㄞ1ㄑㄧ2/ㄕㄡ3'),('ㄕㄡ2ㄐㄩ3/ㄑㄧ3','ㄕㄡ3/ㄐㄩ2ㄑㄧ3')],  # 开启手势, 手举起来
 'c3':[('ㄝ5','ㄝ1')],                          # 耶 yē
 'd2':[('ㄍ穵4/ㄕㄤ4','ㄍ穵4ㄕㄤ5'),('ㄐㄧ1/ㄌㄧ3','ㄐㄧ1ㄌㄧ5')],
 'e2':[('ㄅㄨ4ㄌ要3','ㄅㄨ5ㄌ要3'),('ㄒ阴4/ㄌㄧ3','ㄒ阴4ㄌㄧ5')],
 'f1':[('ㄊ言2/ㄕㄤ4','ㄊ言2ㄕㄤ5')],
 'f2':[('ㄒ阴4/ㄌㄧ3','ㄒ阴4ㄌㄧ5')],
 'f3':[('ㄓㄤ3/ㄢ4','ㄔㄤ2ㄢ4')],               # 长按 cháng àn
 'g1':[('ㄉ我1ㄌㄧ3','ㄉ我1ㄌㄧ5')],
}
CUES=json.load(open('/home/claude/tut/src/script.json'))
def phones(c):
    p=G(c['say'].replace('「','').replace('」',''))[0]
    for a,b in FIX.get(c['id'],[]):
        assert p.count(a)==1,(c['id'],a,p); p=p.replace(a,b)
    return p
P={c['id']:phones(c) for c in CUES}
