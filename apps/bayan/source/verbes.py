import json,re,sys,warnings,collections
warnings.filterwarnings('ignore')
import libqutrub.classverb as cv, libqutrub.verb_const as c
P=[c.PronounHuwa,c.PronounHya,c.PronounAnta,c.PronounAnti,c.PronounAna,c.PronounHuma,c.PronounHuma_f,c.PronounAntuma,c.PronounHum,c.PronounHunna,c.PronounAntum,c.PronounAntunna,c.PronounNahnu]
V={'a':'\u064e','i':'\u0650','u':'\u064f'}
ACT=[c.TensePast,c.TenseFuture,c.TenseSubjunctiveFuture,c.TenseJussiveFuture]
def clean(s):
    # ordre conventionnel : shadda avant voyelle ; pas de sukun sur lettres de prolongation ; alif final
    s=re.sub('([\u064b-\u0650\u0652])\u0651','\u0651\\1',s)
    return s
out=[]
for l in open('verbes.txt',encoding='utf8'):
    v,f,fr,r,form=l.strip().split('|')
    vb=cv.VerbClass(v if not v.startswith('اِ') else 'ا'+v[2:] ,True,V[f])
    T=[[clean(vb.conjugate_tense_pronoun(t,p)) for p in P] for t in ACT]
    I=[clean(vb.conjugate_tense_pronoun(c.TenseImperative,p)) for p in (c.PronounAnta,c.PronounAnti,c.PronounAntuma,c.PronounAntum,c.PronounAntunna)]
    out.append(dict(v=v,u=f,fr=fr,r=r,f=int(form),t=T,i=I))
json.dump(out,open('verbes.json','w'),ensure_ascii=False)
for o in out: 
  if 0: print(o['v'],'|',' '.join(o['t'][0]),'|',' '.join(o['t'][1]),'|',' '.join(o['t'][3]),'|',' '.join(o['i']))
# ---- corrections + validation corpus
F='\u064e';K='\u0650';D='\u064f';S='\u0652'
for o in out:
    p=o['t'][0]
    p[6]=re.sub(S+'$','',p[1])+F+'ا'
    p[7]=re.sub('تُما$','تُمَا',p[7]); p[10]=re.sub('تُم$','تُمْ',p[10])
    if o['v']=='خَافَ': o['i']=['خَفْ','خَافِي','خَافَا','خَافُوا','خَفْنَ']
json.dump(out,open('verbes.json','w'),ensure_ascii=False)
def norm(s):
    s=s.replace('ٱ','ا').replace('\u0670','ا').replace('ىٰ','ى')
    s=re.sub('[\u06d6-\u06ed\u0653\u0640\u06e5\u06e6]','',s).replace('آ','أا')
    s=re.sub('[أإؤئٔء]','ء',s)
    s=s.replace('\u0652','')
    s=re.sub('^ا[\u064e\u064f\u0650]?','ا',s)
    s=s.replace('ىا','ى').replace('ى','ي')
    s=re.sub('َا','ا',s);s=re.sub('ُو','و',s);s=re.sub('ِي','ي',s)
    s=re.sub('وا$','و',s)
    s=s.replace('\u0651','ّ')
    return s
PG=['3MS','3FS','2MS','2FS','1S','3MD','3FD','2MD','3MP','3FP','2MP','2FP','1P']
idx=collections.defaultdict(set)
lemroot=collections.defaultdict(list)
tok=collections.OrderedDict()
for l in open('/home/claude/src/morph/quran-morphology.txt',encoding='utf8'):
    a=l.rstrip('\n').split('\t')
    k=a[0].rsplit(':',1)[0]; tok.setdefault(k,[]).append(a[1:])
n=collections.Counter();bad=[]
VF={1:'VF:1',2:'VF:2',3:'VF:3',4:'VF:4',5:'VF:5',6:'VF:6',7:'VF:7',8:'VF:8',10:'VF:10'}
for o in out: idx[(o['r'],VF[o['f']])].append(o) if False else lemroot[(o['r'],VF[o['f']])].append(o)
seen=set()
for k,segs in tok.items():
    for i,(w,pos,f) in enumerate(segs):
        if pos!='V' or 'PASS' in f: continue
        fs=f.split('|'); r=[x[5:] for x in fs if x.startswith('ROOT:')]; vf=[x for x in fs if x.startswith('VF:')]
        if not r or not vf: continue
        c0=lemroot.get((r[0],vf[0]))
        if not c0: continue
        pg=[x for x in fs if x in PG or x in('3D','2D')]
        if not pg or pg[0] not in PG: n['skip']+=1; continue
        suf=''.join(s[0] for s in segs[i+1:])
        if any('SUFF' in s[2] and 'PRON' in s[2] and True for s in segs[i+1:]) : pass
        if 'EMPH' in ''.join(s[2] for s in segs): n['skip']+=1; continue
        form=w
        o=c0[0]; j=PG.index(pg[0])
        if 'PERF' in fs: e=o['t'][0][j]
        elif 'IMPV' in fs:
            m={'2MS':0,'2FS':1,'2MD':2,'2MP':3,'2FP':4}; e=o['i'][m[pg[0]]]
        else:
            t=1
            if 'MOOD:SUBJ' in fs:t=2
            if 'MOOD:JUS' in fs:t=3
            e=o['t'][t][j]
        cands=[w]+([w+segs[i+1][0]] if i+1<len(segs) else [])
        b=norm(e); best=[x for x in cands if norm(x)==b]
        fin=lambda x: re.sub('[\u064e\u064f\u0650]$','',x)
        best=best or [x for x in cands if fin(norm(x))==fin(b)] or [cands[-1]]
        w=best[0]; a=norm(w)
        # assimilation / liaison : ignore la voyelle finale
        a2,b2=[re.sub('[\u064e\u064f\u0650]$','',x) for x in (a,b)]
        a2=a2.replace('ّ','',1) if a2[1:2]=='ّ' else a2
        n['tot']+=1
        if a==b: n['exact']+=1
        elif a2==b2: n['fin']+=1
        else:
            n['bad']+=1
            if (o['v'],w,e) not in seen: seen.add((o['v'],w,e)); bad.append((k,o['v'],w,e,f))
print(n); 
for b in bad[:60]: print(b[0],b[1],b[2],'≠',b[3],'|'.join(b[4].split('|')[-3:]))
