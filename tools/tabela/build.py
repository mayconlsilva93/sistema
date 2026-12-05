#!/usr/bin/env python3
"""DROM · Tabela de cachês unificada: planilha "TABELA CACHÊS SISTEMA" -> tables/params.json (AES-GCM com DROM_BKK).
Uso: DROM_BKK=... python3 tools/tabela/build.py RAW.json [--plain OUT.json]
RAW.json = {"tabs":{aba:[[células]]}} (o que o app da Web do Apps Script devolve com ?tab=1). Lido por /calc.js."""
import os,sys,json,base64,datetime,re
def num(v):
    if v in(None,''):return None
    if isinstance(v,(int,float)):return v
    s=str(v).strip().replace('R$','').replace(' ','')
    if re.match(r'^-?\d{1,3}(\.\d{3})+(,\d+)?$',s):s=s.replace('.','')
    try:return float(s.replace(',','.'))
    except ValueError:return None
def artn(h):return re.sub(r'\s*\(.*\)$','',str(h)).strip()
def grid(t):
    H=[artn(h) for h in t[1]];out={}
    for r in t[2:]:
        if not r or not str(r[0]).strip():continue
        out[str(r[0]).strip()]={H[j]:num(r[j]) for j in range(1,len(H)) if j<len(r) and num(r[j]) is not None}
    return H,out
KEYS26={'Balada 1h':'b1','Balada 1h30':'b15','Balada 2h':'b2','Universitária grande':'uni','Universitária pequena':'unip','Particular 1h':'p1','Particular 2h':'p2','Particular 3h+':'p3','Formatura (2h)':'form','Casamento (2h)':'cas'}
KEYS27={'Piso balada (mínimo)':'piso','Balada 1h':'b1','Universitária grande':'uni','Universitária pequena':'unip','Particular 1h':'p1','Formatura 2h':'form','Casamento 2h':'cas'}
def build(raw):
    T=raw['tabs'];P={'v':1}
    H,g=grid(T['t26_grande_floripa']);A=[h for h in H[1:] if h];P['artists']=A
    P['t26']={KEYS26[k]:v for k,v in g.items() if k in KEYS26}
    c=T['t26_cidades'];Hc=[artn(h) for h in c[1]];P['t26_cidades']=[];P['t26_aereo']={}
    for r in c[2:]:
        if not r or not str(r[0]).strip():continue
        vals={Hc[j]:num(r[j]) for j in range(2,len(Hc)) if j<len(r) and num(r[j]) is not None}
        if num(r[1]) is None:P['t26_aereo']=vals
        else:P['t26_cidades'].append({'c':str(r[0]).strip(),'km':num(r[1]),'v':vals})
    _,g=grid(T['t27_tabela']);P['t27']={}
    for k,v in g.items():
        if k in KEYS27:P['t27'][KEYS27[k]]=v
        elif k.lower().startswith('fora'):P['t27']['fora']=v
    a=T.get('artistas_parametros',[]);P['art']={}
    for r in a[2:]:
        if r and str(r[0]).strip():
            P['art'][str(r[0]).strip()]={'nivel':str(r[1]) if len(r)>1 else '','transp':'carro' if len(r)>2 and 'carro' in str(r[2]).lower() else 'motorista',
             'eqp':num(r[3]) if len(r)>3 else 0,'min':num(r[4]) if len(r)>4 else None,'min2':num(r[5]) if len(r)>5 else None,'thr30':num(r[6]) if len(r)>6 else 1500}
    R={};cf=[];dur=None
    for r in T['regras_calc'][2:]:
        if not r or not str(r[0]).strip():continue
        k=str(r[0]).strip()
        if k.startswith('durações'):dur=[num(x) for x in r[2:] if num(x) is not None];continue
        if k.startswith('mult_'):R[k]=[num(x) for x in r[2:2+len(dur)]];continue
        if k=='casa_fixa':cf.append([str(r[1]).strip(),num(r[2])]);continue
        R[k]=num(r[1]) if num(r[1]) is not None else r[1]
    R['dur']=dur;R['casa_fixa']=cf;P['r']=R
    P['cidades']={}
    for r in T.get('cidades_km',[])[2:]:
        if r and str(r[0]).strip() and num(r[1]) is not None:P['cidades'][str(r[0]).strip()]=[num(r[1]),str(r[2]).strip() if len(r)>2 else '']
    P['ex']={}
    for r in T.get('ex_artistas',[])[2:]:
        if r and len(r)>2 and num(r[2]) is not None:P['ex'].setdefault(str(r[0]).strip(),{})[str(r[1]).strip()]=num(r[2])
    return P
if __name__=='__main__':
    raw=json.load(open(sys.argv[1],encoding='utf8'));P=build(raw)
    if '--plain' in sys.argv:json.dump(P,open(sys.argv[sys.argv.index('--plain')+1],'w'),ensure_ascii=False,indent=0)
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    k=base64.b64decode(os.environ['DROM_BKK']);R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    body=json.dumps(P,ensure_ascii=False,sort_keys=True);out=R+'/tables/params.json'
    try:
        o=json.load(open(out));old=AESGCM(k).decrypt(base64.b64decode(o['iv']),base64.b64decode(o['ct']),None).decode()
        if old==body:print('params sem mudança');sys.exit(0)
    except (FileNotFoundError,KeyError,ValueError):pass
    iv=os.urandom(12);up=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(hours=3)).strftime('%d/%m/%Y %H:%M')
    json.dump({'iv':base64.b64encode(iv).decode(),'ct':base64.b64encode(AESGCM(k).encrypt(iv,body.encode(),None)).decode(),'up':up},open(out,'w'))
    print('tables/params.json',os.path.getsize(out))
