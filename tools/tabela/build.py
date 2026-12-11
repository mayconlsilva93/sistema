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
    fd=T.get('t27_duracao',[]);D=[];F=[]   # formatura/casamento GF: M(d)/M(2) (4ª coluna da aba t27_duracao)
    for r in fd[2:]:
        if r and len(r)>3 and num(r[0]) is not None and num(r[3]) is not None:D.append(num(r[0]));F.append(num(r[3]))
    if D:P['form_dur']={'d':D,'r':F}
    P['cidades']={}
    for r in T.get('cidades_km',[])[2:]:
        if r and str(r[0]).strip() and num(r[1]) is not None:P['cidades'][str(r[0]).strip()]=[num(r[1]),str(r[2]).strip() if len(r)>2 else '']
    P['ex']={}
    for r in T.get('ex_artistas',[])[2:]:
        if r and len(r)>2 and num(r[2]) is not None:P['ex'].setdefault(str(r[0]).strip(),{})[str(r[1]).strip()]=num(r[2])
    return extra(P)
# padrões que a planilha ainda não tem (a planilha manda: se a linha existir em regras_calc, vale a dela)
DEF_R={'cadu_2027_hora_particular':350,'cadu_2027_hora_casamento':400,'cadu_2027_hora_formatura':450,'cadu_2027_hora_espera':50}
def extra(P):
    R=P.setdefault('r',{})
    if 'cadu_2027_hora_particular' in R and 'cadu_2027_hora_casamento' not in R and R.get('cadu_2027_hora_particular')==400:R['cadu_2027_hora_particular']=350  # 05/12: tabela por tipo (particular 350, casamento 400, formatura 450)
    for k,v in DEF_R.items():R.setdefault(k,v)
    P['km_fln']=kmfln()
    P['real26']=real26(P)
    return P
def _tipo(c):
    import unicodedata
    c=unicodedata.normalize('NFD',str(c or '')).encode('ascii','ignore').decode().lower()
    return 'formatura' if 'formatura' in c else 'casamento' if 'casamento' in c else 'particular' if re.search(r'particular|anivers|corporat|social',c) else 'unip' if re.search(r'universit.*peq|unip',c) else 'uni' if re.search(r'universit|unig|^uni$',c) else 'balada'
def real26(P):
    """cachês reais de 2026 por caso (artista · tipo · Grande Floripa ou km da cidade · duração): [mediana, média, n].
    Só Show confirmado/realizado com cachê; fora réveillon (31/12, 01/01, "réveillon"/"virada"). Usado como piso da 2027 (calc.js)."""
    try:
        import hashlib,gzip,statistics,unicodedata
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));b=open(R+'/tools/sync/state.enc','rb').read()
        K=hashlib.sha256(('drom-state:'+os.environ['DROM_BKK'].strip()).encode()).digest();X=json.loads(gzip.decompress(AESGCM(K).decrypt(b[:12],b[12:],None)))
        nm=lambda s:unicodedata.normalize('NFD',str(s or '').split('/')[0]).encode('ascii','ignore').decode().lower().strip()
        KM={nm(k):v for k,v in (P.get('km_fln') or {}).items()}
        for k,v in (P.get('cidades') or {}).items():KM.setdefault(nm(k),v[0])
        NOMES=['','Ramonstro','Brinquinho','Carloto','Sena','Cenoura','Liquinho','Maneira','Amaro','Josu','Cadu Vieira'];gk=(P.get('r') or {}).get('gf_km',40);acc={}
        for i in range(1,11):
            s=X.get('m%02d.txt'%i)
            if not s:continue
            m=json.loads(gzip.decompress(base64.b64decode(s.strip())));H=m['H']
            def g(r,*hs):
                for h in hs:
                    if h in H and H.index(h)<len(r):return r[H.index(h)]
                return None
            for r in m['R']:
                st=str(g(r,'STATUS') or '');dt=str(g(r,'DATA DO SHOW (classificar)','DATA DO SHOW') or '').replace('D:','')
                if not re.match(r'Show (realizado|confirmado)',st) or not dt.startswith('2026-'):continue
                ev=str(g(r,'EVENTO') or '')+' '+str(g(r,'LOCAL') or '')
                if dt[5:] in('12-31','01-01') or re.search(r'r[eé]veillon|virada',ev,re.I):continue
                br=num(g(r,'CACHÊ BRUTO'));km=KM.get(nm(g(r,'CIDADE/UF')))
                if not br or km is None:continue
                dv=str(g(r,'DURAÇÃO','DURAÇÃO TOTAL') or 'T:01:00').replace('T:','').split(':')
                try:du=int(dv[0])+int(dv[1])/60
                except (ValueError,IndexError):du=1
                du=max(1,round(du*2)/2);t=_tipo(g(r,'CATEGORIA'))
                if t=='balada' and re.search(r'universit',str(g(r,'LOCAL') or ''),re.I):t='uni'
                k='%s|%s|%g'%(t,'gf' if km<=gk else int(round(km)),du)
                acc.setdefault(NOMES[i],{}).setdefault(k,[]).append(br)
        return {a:{k:[statistics.median(v),round(sum(v)/len(v),2),len(v)] for k,v in d.items()} for a,d in acc.items()}
    except Exception as e:print('real26: sem estado (%s)'%e);return {}
def kmfln():
    """distâncias rodoviárias de Florianópolis = as do Painel (estado: dk.json + dist.json/OSRM)."""
    try:
        import hashlib,gzip
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));b=open(R+'/tools/sync/state.enc','rb').read()
        K=hashlib.sha256(('drom-state:'+os.environ['DROM_BKK'].strip()).encode()).digest();X=json.loads(gzip.decompress(AESGCM(K).decrypt(b[:12],b[12:],None)))
        o={k:v for k,v in json.loads(X.get('dk.json','{}')).items() if isinstance(v,(int,float))}
        for k,v in json.loads(X.get('dist.json','{}')).items():
            if v and v.get('km') is not None:o.setdefault(k,v['km'])
        return o
    except Exception as e:print('km_fln: sem estado (%s)'%e);return {}
if __name__=='__main__':
    if sys.argv[1]=='--refresh':   # reaplica extra() no params.json atual (sem a planilha)
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM
        o=json.load(open(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/tables/params.json'))
        P=extra(json.loads(AESGCM(base64.b64decode(os.environ['DROM_BKK'])).decrypt(base64.b64decode(o['iv']),base64.b64decode(o['ct']),None)))
    else:raw=json.load(open(sys.argv[1],encoding='utf8'));P=build(raw)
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
