import json,re,collections,os,sys
R='/home/claude/picascience.github.io'; OUT=R+'/apps/bayan/data'; os.makedirs(OUT,exist_ok=True)
tok=collections.OrderedDict()
for l in open('/home/claude/src/morph/quran-morphology.txt',encoding='utf8'):
    a=l.rstrip('\n').split('\t'); s,v,w,g=map(int,a[0].split(':')); tok.setdefault((s,v,w),[]).append(a[1:])
nv=collections.Counter()
for (s,v,w) in tok: nv[(s,v)]=max(nv[(s,v)],w)
# texte Tanzil quand dispo dans le dépôt
tz={}
D=R+'/apps/tajweed/data/quran/'
for f in os.listdir(D):
    d=json.load(open(D+f))
    if not isinstance(d,dict) or not isinstance(d.get('surahs'),dict): continue
    for s,vs in d['surahs'].items():
        for i,x in enumerate(vs): tz[(int(s),i+1)]=x[0]
strip=lambda s: re.sub('[^\u0621-\u063a\u0641-\u064a\u0671]','',s)
usedTz=0;diff=[]
def words(s,v):
    global usedTz
    m=[''.join(x[0] for x in tok[(s,v,w)]) for w in range(1,nv[(s,v)]+1)]
    if (s,v) in tz:
        t=[x for x in tz[(s,v)].split() if strip(x)]
        if v==1 and s not in(1,9) and len(t)==len(m)+4: t=t[4:]
        if len(t)==len(m) and all(strip(a)==strip(b) for a,b in zip(t,m)): 
            usedTz+=1; return t
        diff.append((s,v,len(t),len(m)))
    return m
ERR=[]
def dump(o,f):
    t=json.dumps(o,ensure_ascii=False,separators=(',',':'))
    for a,b in (('« ','«\u00a0'),(' »','\u00a0»'),(' ?','\u00a0?'),(' !','\u00a0!'),(' ;','\u00a0;'),(' :','\u00a0:')): t=t.replace(a,b)
    open(OUT+'/'+f,'w',encoding='utf8').write(t)
AR=re.compile('[\u0600-\u06ff]')
KIND={'PN':'nom propre','PRON':'pronom','DEM':'démonstratif','REL':'pronom relatif','T':'adverbe de temps','LOC':'adverbe de lieu','INTG':'interrogatif','COND':'conditionnel','ADJ':'adjectif','ACT_PCPL':'participe actif','PASS_PCPL':'participe passif','VN':'maṣdar','IMPN':'nom verbal'}
PART={'P':'préposition','CONJ':'conjonction','DET':'article ال','NEG':'négation','PRO':'لَا d’interdiction, il met au jazm','ATT':'هَا qui attire l’attention','EMPH':'lâm d’insistance','ACC':'particule qui met au naṣb','SUB':'conjonction « que »','REM':'particule de reprise','RSLT':'فَ de réponse','VOC':'particule d’appel','FUT':'marque du futur','CERT':'particule de certitude','RES':'restriction','EXP':'exception','PRP':'لِ de but','IMPV':'لِ de l’ordre','INTG':'interrogatif','COND':'conditionnel','CIRC':'وَ de circonstance','AVR':'particule de refus','EXL':'détail (quant à)','INC':'particule d’ouverture','AMD':'correction','SUP':'particule supplémentaire','PREV':'مَا qui neutralise','CAUS':'فَ de cause','COM':'وَ d’accompagnement','INT':'interprétation','SUR':'surprise','ANS':'réponse','EXH':'incitation','RET':'rectification','EQ':'égalité','T':'adverbe de temps','LOC':'adverbe de lieu','REL':'relatif','DEM':'démonstratif'}
PER={'1S':'je','1P':'nous','2MS':'tu (m.)','2FS':'tu (f.)','2MP':'vous (m.)','2FP':'vous (f.)','3MS':'il','3FS':'elle','3MP':'ils','3FP':'elles','3MD':'eux deux','3FD':'elles deux','2MD':'vous deux','3D':'eux deux','2D':'vous deux'}
SUF={'1S':'moi / mon','1P':'nous / notre','2MS':'toi / ton','2FS':'toi / ton (f.)','2MP':'vous / votre','2FP':'vous / votre (f.)','3MS':'lui / son','3FS':'elle / son','3MP':'eux / leur','3FP':'elles / leur','3MD':'eux deux','3D':'eux deux','3FD':'elles deux','2D':'vous deux'}
GEN={'M':'masculin','F':'féminin','MS':'masculin singulier','FS':'féminin singulier','MP':'masculin pluriel','FP':'féminin pluriel','MD':'masculin duel','FD':'féminin duel','P':'pluriel'}
CAS={'NOM':'r','ACC':'n','GEN':'j'}
unk=collections.Counter()
def seg(t,pos,f):
    fs=f.split('|'); o={'t':t}
    kv=dict(x.split(':',1) for x in fs if ':' in x)
    if pos=='V':
        o['k']='v'
        te='passé' if 'PERF' in fs else 'impératif' if 'IMPV' in fs else 'présent'
        o['te']=te
        if 'PASS' in fs:o['pa']=1
        o['vf']=int(kv.get('VF','1'))
        o['pe']=next((PER[x] for x in fs if x in PER),'')
        mo={'IND':'rafʿ','SUBJ':'naṣb','JUS':'jazm'}.get(kv.get('MOOD',''),'')
        if te=='présent': o['mo']=mo or 'rafʿ'
        o['r']=kv.get('ROOT')or{'كانَ':'كون','لَيْسَ':'ليس'}.get(kv.get('LEM',''),'')
        o['l']=kv.get('LEM','')
        d=['verbe au '+te if te!='impératif' else 'verbe à l’impératif']
        if o.get('pa'): d.append('passif')
        d.append(o['pe'])
        if o['vf']>1: d.append('forme '+['','I','II','III','IV','V','VI','VII','VIII','IX','X'][o['vf']])
        if te=='présent': d.append('au '+o['mo'])
        o['d']=', '.join(x for x in d if x)
    elif 'PRON' in fs:
        o['k']='s' if 'SUFF' in fs else 'n'
        p=next((x for x in fs if x in SUF),'')
        o['d']=('pronom collé : '+SUF.get(p,'')) if 'SUFF' in fs else 'pronom : '+PER.get(p,'')
        if 'SUFF' not in fs: o['pr']=1
    elif pos=='N' and 'PREF' not in fs:
        o['k']='n'
        ks=[KIND[x] for x in ('PN','DEM','REL','T','LOC','INTG','COND','ACT_PCPL','PASS_PCPL','VN','ADJ') if x in fs]
        g=next((GEN[x] for x in fs if x in GEN),'')
        c=next((CAS[x] for x in fs if x in CAS),'')
        o['c']=c; o['r']=kv.get('ROOT',''); o['l']=kv.get('LEM','')
        d=[ks[0] if ks else 'nom']+([ks[1]] if len(ks)>1 else [])+([g] if g else [])
        if 'INDEF' in fs: d.append('indéfini')
        if c: d.append('au '+{'r':'rafʿ','n':'naṣb','j':'jarr'}[c])
        o['d']=', '.join(d)
        if ks: o['nk']=ks[0]
        if kv.get('VF'): o['vf']=int(kv['VF'])
    else:
        o['k']='p'
        x=[y for y in fs if y in PART and not(y=='P' and pos!='P')]
        for y in fs:
            if y not in PART and ':' not in y and y not in('PREF','SUFF'): unk[y]+=1
        y=next((y for y in x if y!='P'),x[0] if x else '')
        if y in('T','LOC'): y=y
        o['d']=PART.get(y,'particule'); o['pt']=y
    return {k:v for k,v in o.items() if v not in('',None)}
SJ={'1S':'je','1P':'nous','2MS':'tu (m.)','2FS':'tu (f.)','2MP':'vous (m.)','2FP':'vous (f.)','3MS':'il','3FS':'elle','3MP':'ils','3FP':'elles','3MD':'eux deux','3D':'eux deux','3FD':'elles deux','2D':'vous deux','2MD':'vous deux'}
TON={'1S':'moi','1P':'nous','2MS':'toi','2FS':'toi (f.)','2MP':'vous','2FP':'vous (f.)','3MS':'lui','3FS':'elle','3MP':'eux','3FP':'elles','3MD':'eux deux','3D':'eux deux'}
def pgn(f): return next((x for x in f.split('|') if x in SJ),'')
def analyse(s,v,w):
    raw=tok[(s,v,w)]; out=[seg(*x) for x in raw]
    for i,(t,p,f) in enumerate(raw):
        fs=f.split('|'); o=out[i]; b=strip(t)[:1]
        if 'PRON' in fs:
            g=pgn(f); prev=raw[i-1] if i else None
            if strip(t).startswith('إيا'): o['d']='pronom complément isolé : '+TON[g]
            elif prev and prev[1]=='V' and pgn(prev[2])[:2]==g[:2] and b not in 'هك': o['d']='sujet collé au verbe : '+SJ[g]; o['k']='s'
            elif any(r[1]=='V' for r in raw[:i]): o['d']='complément du verbe : '+TON.get(g,'')
            elif prev and prev[1]=='P' and ('P' in prev[2].split('|') or 'ACC' in prev[2].split('|')): o['d']='pronom collé : '+TON.get(g,''); o['k']='s'; o.pop('pr',None)
            elif prev and prev[1]=='N' and 'SUFF' in fs: o['d']='pronom collé : '+{'1S':'mon','1P':'notre','2MS':'ton','2FS':'ton (f.)','2MP':'votre','2FP':'votre (f.)','3MS':'son (à lui)','3FS':'son (à elle)','3MP':'leur','3FP':'leur (f.)','3MD':'leur (à deux)','3D':'leur (à deux)'}.get(g,'')
        elif o['k']=='p':
            if strip(t)=='و' and 'P' in fs: o['d']='وَ du serment : « par », il met au jarr'
            elif 'EXL' in fs or strip(t)=='أما': o['d']='أَمَّا : « quant à »'
            elif t.startswith('هَ') and i+1<len(raw) and 'DEM' in raw[i+1][2]: o['d']='هَا qui attire l’attention'
            elif strip(t)=='ف' and o['d']=='particule de reprise': o['d']='فَ de liaison : « alors, donc »'
            elif strip(t)=='و' and o['d'] in('conjonction','particule de reprise'): o['d']='وَ de liaison : « et »'
            elif strip(t)=='ف' and o['d']=='conjonction': o['d']='فَ de liaison : « puis, alors »'
    return out
# --- lecture
NOMS={78:('النَّبَأ','an-Nabaʾ'),79:('النَّازِعَات','an-Nâziʿât'),80:('عَبَسَ','ʿAbasa'),81:('التَّكْوِير','at-Takwîr'),82:('الاِنْفِطَار','al-Infiṭâr'),83:('المُطَفِّفِين','al-Muṭaffifîn'),84:('الاِنْشِقَاق','al-Inshiqâq'),85:('البُرُوج','al-Burûj'),86:('الطَّارِق','aṭ-Ṭâriq'),88:('الغَاشِيَة','al-Ghâshiya'),89:('الفَجْر','al-Fajr'),90:('البَلَد','al-Balad'),98:('البَيِّنَة','al-Bayyina'),87:('الأَعْلَى','al-Aʿlâ'),91:('الشَّمْس','ash-Shams'),92:('اللَّيْل','al-Layl'),96:('العَلَق','al-ʿAlaq'),1:('الفَاتِحَة','al-Fâtiḥa'),2:('آيَة الكُرْسِيّ','Âyat al-Kursî'),93:('الضُّحَى','aḍ-Ḍuḥâ'),94:('الشَّرْح','ash-Sharḥ'),95:('التِّين','at-Tîn'),97:('القَدْر','al-Qadr'),99:('الزَّلْزَلَة','az-Zalzala'),100:('العَادِيَات','al-ʿÂdiyât'),101:('القَارِعَة','al-Qâriʿa'),102:('التَّكَاثُر','at-Takâthur'),103:('العَصْر','al-ʿAṣr'),104:('الهُمَزَة','al-Humaza'),105:('الفِيل','al-Fîl'),106:('قُرَيْش','Quraysh'),107:('المَاعُون','al-Mâʿûn'),108:('الكَوْثَر','al-Kawthar'),109:('الكَافِرُون','al-Kâfirûn'),110:('النَّصْر','an-Naṣr'),111:('المَسَد','al-Masad'),112:('الإِخْلَاص','al-Ikhlâṣ'),113:('الفَلَق','al-Falaq'),114:('النَّاس','an-Nâs')}
S=collections.OrderedDict()
for l in open('gloses.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip(): continue
    k,g,fr,*n=l.rstrip('\n').split(' = '); s,v=map(int,k.split(':')); g=g.split('|')
    fr=fr.strip().rstrip('=').strip(); n=' = '.join(n).strip()
    if fr.endswith(' ='): fr=fr[:-2]
    ws=words(s,v); assert len(ws)==len(g),(s,v)
    S.setdefault(s,[]).append({'v':v,'fr':fr,'n':n,'w':[{'t':ws[i],'g':g[i],'s':analyse(s,v,i+1)} for i in range(len(ws))]})
order=[1,112,113,114,103,108,110,97,94,93,95,109,105,106,107,111,102,99,101,104,96,91,87,92,100,86,90,82,88,98,81,84,85,80,89,83,78,79,2] ; order=[x for x in order if x in S]
lect=[{'s':s,'ar':NOMS[s][0],'fr':NOMS[s][1],'n':sum(len(v['w']) for v in S[s]),'v':S[s]} for s in order]
dump(lect,'versets.json')
# --- cours
def q(ref):
    m=re.match(r'(\d+):(\d+)(?::(\d+)(?:-(\d+))?)?$',ref)
    m2=re.match(r'(\d+):(\d+)-(\d+)$',ref)
    if m2:
        s=int(m2[1]); return ' ۝ '.join(' '.join(words(s,v)) for v in range(int(m2[2]),int(m2[3])+1)),f'{s}:{m2[2]}-{m2[3]}'
    s,v=int(m[1]),int(m[2]); ws=words(s,v); a=int(m[3] or 1); b=int(m[4] or (m[3] or len(ws)))
    assert b<=len(ws),ref
    return ' '.join(ws[a-1:b]),f'{s}:{v}'
units=[];L=None
norm=lambda x:re.sub('[\u064b-\u0652\u0670\u0653\u0640\u06d6-\u06ed]','',x).replace('ٱ','ا')
nz=lambda x:re.sub('[أإآٱ]','ا',norm(re.sub('(?<=.)\u0670','ا',x))).replace('ى','ي').replace('ا','')
def n2(x):
    x=x.replace('\u0670','ا').replace('ٱ','ا').replace('آ','ءا').replace('\u0640','')
    x=re.sub('[\u06d6-\u06ed\u0653\u0652]','',x); x=re.sub('[أإؤئء\u0654]','ء',x).replace('ى','ي')
    x=re.sub('[\u064b-\u0650]\u0651',lambda m:'\u0651'+m[0][0],x)
    x=re.sub('[\u064b-\u0650]+$','',x); x=re.sub('^ا[\u064e-\u0650]','ا',x)
    return x.replace('َا','ا').replace('ِي','ي').replace('ُو','و').replace('َي','ي')
F1=collections.Counter();F2=collections.Counter();F3=collections.Counter();TOT=0
for k,segs in tok.items():
    for t,p,f in segs:
        TOT+=1
        kv=dict(x.split(':',1) for x in f.split('|') if ':' in x)
        if 'LEM' in kv: F1[n2(kv['LEM'])]+=1; F2[(nz(kv['LEM']),kv.get('ROOT',''))]+=1
        F3[n2(t)]+=1
ALIAS={'يَعْلَمُ':'عَلِمَ','يَعْمَلُ':'عَمِلَ','يَدْخُلُ':'دَخَلَ','يَقُولُ':'قَالَ','يُؤْمِنُ':'آمَنَ','يُرِيدُ':'أَرَادَ','قُلْ':'قَالَ','الَّتِي':'الَّذِي','الَّذِينَ':'الَّذِي','قُلُوبٌ':'قَلْبٌ','كُتُبٌ':'كِتَابٌ','نَاسٌ':'إِنْسَانٌ','قُتِلَ':'قَتَلَ','آخِرَةٌ':'آخِرٌ','هَذَا':'ذا','هَذِهِ':'ذا','ذَلِكَ':'ذا','تِلْكَ':'ذا','أُولَئِكَ':'ذا','تَعَلَّمَ':'يَتَعَلَّمُ','اِسْتَعَانَ':'نَسْتَعِينُ'}
SAME=set(ALIAS)
def count(ar,root,verb):
    w=ALIAS.get(ar,ar)
    return F1[n2(w)] or F2[(nz(w),root)] or F3[n2(w)]
nov=[]
for fn in ('cours1.txt','cours2.txt','cours3.txt'):
  for ln,l in enumerate(open(fn,encoding='utf8'),1):
    l=l.rstrip('\n')
    if not l.strip(): continue
    try:
        if l.startswith('@@ '):
            a=l[3:].split(' = '); units.append({'id':a[0],'t':a[1],'ar':a[2],'d':a[3],'l':[]})
        elif l.startswith('@ '):
            a=l[2:].split(' = '); L={'id':a[0],'t':a[1],'ar':a[2],'g':a[3],'c':[],'voc':[],'ex':[]}; units[-1]['l'].append(L)
        elif l.startswith('# '): L['c'].append({'h':l[2:],'b':[]})
        elif l.startswith('>q '):
            r,f=l[3:].split(' = ',1); t,ref=q(r); L['c'][-1]['b'].append(['q',t,f,ref])
        elif l.startswith('> '):
            t,f=l[2:].split(' = ',1); L['c'][-1]['b'].append(['e',t,f])
        elif l.startswith('|'):
            row=[x.strip() for x in l[1:].split('|')]
            b=L['c'][-1]['b']
            if b and b[-1][0]=='t': b[-1][1].append(row)
            else: b.append(['t',[row]])
        elif l.startswith('v '):
            a=[x.strip() for x in l[2:].split(' = ')]; r=a[2] if len(a)>2 else ''
            c=count(a[0],r,0)
            if not c: nov.append(a[0])
            L['voc'].append([a[0],a[1],r,c,n2(ALIAS.get(a[0],a[0]))])
        elif l.startswith('? '):
            m=l[2:].split(' = '); 
            # « = » peut être dans la question : options = avant-dernier champ
            j=max(range(1,len(m)),key=lambda i:m[i].count(' / ')); why=' = '.join(m[j+1:]); opts=m[j].split(' / '); qn=' = '.join(m[:j])
            assert len(opts)>=3 and len(set(opts))==len(opts),'options'
            L['ex'].append({'k':'q','q':qn,'o':opts,'y':why})
        elif l.startswith('o '):
            a=l[2:].split(' = '); L['ex'].append({'k':'o','q':a[0],'a':a[1],'x':a[2].split(),'y':' = '.join(a[3:])})
            assert not set(a[1].split())&set(a[2].split()),'distracteur = réponse'
        elif l.startswith('f '):
            a=l[2:].split(' = '); assert '___' in a[0]; o=a[2].split(' / '); assert len(set(o))==len(o)>=3
            L['ex'].append({'k':'f','ar':a[0],'q':a[1],'o':o,'y':' = '.join(a[3:])})
        elif l.startswith('t '):
            a=l[2:].split(' = '); why=' = '.join(a[3:]); alt=[]
            if re.search(r'\|(\d+)$',why): why,x=why.rsplit('|',1); alt=[int(x)]
            t,ref=q(a[1][2:]); n=len(t.split()); ix=[int(a[2])]+alt; assert all(1<=i<=n for i in ix)
            L['ex'].append({'k':'t','q':a[0],'ar':t,'ref':ref,'a':[i-1 for i in ix],'y':why})
            if '-v' in sys.argv: print(a[0],'→',[t.split()[i-1] for i in ix],'|',why)
        else: L['c'][-1]['b'].append(['p',l])
    except Exception as e: ERR.append((fn,ln,l,repr(e)))
E2=[]
forge=[];cur=None
for l in open('forge.txt',encoding='utf8'):
    if l[0]=='#': continue
    if '=' not in l: r,i=l.strip().split(' | '); cur={'r':r,'i':i,'m':[]}; forge.append(cur)
    else:
        for x in l.strip().split(';'):
            m,f=x.split('=',1); cur['m'].append([m,f])
par=[]
for l in open('paroles.txt',encoding='utf8'):
    if l[0]=='#' or not l.strip(): continue
    a=[x.strip() for x in l.strip().split(' | ')]; w=a[2].split(';'); g=a[3].split(';'); assert len(w)==len(g),l
    par.append({'k':a[0],'src':a[1],'w':[[x,y] for x,y in zip(w,g)],'fr':a[4],'y':a[5]})
rec=[]
for l in open('recits.txt',encoding='utf8'):
    l=l.strip()
    if not l or l[0]=='#': continue
    if l[0]=='§':
        a=[x.strip() for x in l[1:].split(' | ')]; rec.append({'t':a[0],'ar':a[1],'u':a[2],'d':a[3],'p':[],'ex':[]})
        assert any(a[2]==u['t'] for u in units),a[2]
    elif l[0]=='?':
        m=l[2:].split(' = '); j=max(range(1,len(m)),key=lambda i:m[i].count(' / ')); o=m[j].split(' / '); assert len(set(o))==4,l
        rec[-1]['ex'].append({'k':'q','q':' = '.join(m[:j]),'o':o,'y':' = '.join(m[j+1:])})
    else:
        a=[x.strip() for x in l.split(' | ')]; w,g=a[0].split(';'),a[1].split(';'); assert len(w)==len(g),(l,len(w),len(g))
        rec[-1]['p'].append({'w':[[x,y] for x,y in zip(w,g)],'fr':a[2]})
vb=json.load(open('verbes.json'))
dump({'u':units,'forge':forge,'par':par,'rec':rec,'vb':vb,'tot':TOT},'cours.json')
print('ERR',ERR); print('inconnus',unk); print('tanzil',usedTz,'diff',diff[:8]); print('leçons',sum(len(u['l'])for u in units),'ex',sum(len(l['ex'])for u in units for l in u['l']),'voc',sum(len(l['voc'])for u in units for l in u['l']),'verbes',len(vb)); print('sans fréquence',nov)
top=sorted(((v[3],v[0]) for u in units for l in u['l'] for v in l['voc']),reverse=True)[:14];print(top)
