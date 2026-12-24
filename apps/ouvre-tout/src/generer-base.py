import re,yaml,json,collections
import xml.etree.ElementTree as E
S='/home/claude/src/'
names=collections.OrderedDict()
def add(e,n,kind):
    e=e.lower().lstrip('.').strip()
    if not re.fullmatch(r'[a-z0-9_+\-#~!$@]{1,14}',e) or not n: return
    d=names.setdefault(e,[])
    if all(n.lower()!=x[0].lower() for x in d) and len(d)<8: d.append((n,kind))
r=E.parse(S+'pronom.xml').getroot(); q=lambda e:e.tag.split('}')[-1]
sigs={}
for s in r.iter():
    if q(s)!='InternalSignature': continue
    bs=[b for b in s if q(b)=='ByteSequence']
    if not bs: continue
    b=bs[0]
    if b.get('Reference')!='BOFoffset': continue
    sub=[x for x in b if q(x)=='SubSequence'][0]
    if sub.get('SubSeqMinOffset','0')!='0' or sub.get('SubSeqMaxOffset','0')!='0': continue
    seq=[x for x in sub if q(x)=='Sequence'][0].text
    if re.fullmatch(r'([0-9A-F]{2})+',seq) and len(seq)>=8 and not any(q(x)=='LeftFragment' for x in sub): sigs[s.get('ID')]=(seq,len(bs)+len([x for x in sub if q(x)=='SubSequence']))
out=[];seen=set();pro=collections.defaultdict(list)
for f in r.iter():
    if q(f)!='FileFormat': continue
    ex=[x.text for x in f if q(x)=='Extension' and x.text]
    n=f.get('Name')
    for e in ex: pro[e].append(n)
    for x in f:
        if q(x)=='InternalSignatureID' and x.text in sigs:
            h=sigs[x.text][0][:48]
            if h not in seen: seen.add(h); out.append([h.lower(),n,(ex or [''])[0].lower()])
T=E.parse(S+'tika.xml').getroot()
for m in T.iter('mime-type'):
    c=(m.findtext('_comment') or m.findtext('acronym') or '').strip()
    for g in m.findall('glob'):
        p=g.get('pattern')
        if p.startswith('*.'): add(p[2:],' '.join(c.split()) or m.get('type'),'')
L=yaml.safe_load(open(S+'lang.yml'))
for n,d in L.items():
    for e in d.get('extensions',[]): add(e,n+{'programming':' (code)','data':' (données)','markup':' (balisage)','prose':' (texte)'}[d['type']],'code')
for e,ns in pro.items():
    for n in dict.fromkeys(ns): add(e,n,'')
for mt,d in json.load(open('/home/claude/npm/node_modules/mime-db/db.json')).items():
    for e in d.get('extensions',[]):
        if e not in names: add(e,mt,'')
code=sorted({e.lstrip('.').lower() for d in L.values() for e in d.get('extensions',[])})
res={'e':{k:'|'.join(n for n,_ in v)[:260] for k,v in sorted(names.items())},'s':sorted(out,key=lambda x:-len(x[0])),'c':code}
json.dump(res,open(S+'base.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(res['e']),len(out),len(open(S+'base.json').read()))
for k in ['blend','py','psd','dwg','sav','gb','aep','skp','pptx','key','heic','ggb']: print(k,res['e'].get(k))
print(out[:5])
