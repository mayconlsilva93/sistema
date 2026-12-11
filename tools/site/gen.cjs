// Gera ../src/agenda.json e ../src/stats.json a partir do data.js do Painel Geral.
// Regras = mesmas da agenda semanal (weeks.js + exceções do agenda.py). Janela: hoje -> último dia do mês seguinte.
// Uso: node agenda.js [AAAA-MM-DD]
const AG=require('../../painel/ag.js');const _a=process.argv.slice(2);global.window={};require(require('path').resolve(_a[0]||'./data.js'));const ALL=window.DROMDATA.ALL;
const AR=["Ramonstro","Carloto","Sena","Cenoura","Maneira","Amaro","Josu","Cadu Vieira","Brinquinho","Liquinho"];
const SLUG=["ramonstro","carloto","sena","cenoura","maneira","amaro","josu","cadu-vieira",null,null]; // só casting atual
const PRIV={P:"Evento particular",W:"Casamento",A:"Aniversário"};
const today=_a[2]?new Date(_a[2]+"T12:00:00"):new Date(new Date().toLocaleString('en-US',{timeZone:'America/Sao_Paulo'}));const OUT=_a[1]||require('path').join(__dirname,'../src');
const Y=today.getFullYear(),M=today.getMonth()+1,D0=today.getDate();
const idx=(y,m)=>(y-2023)*12+m;const I0=idx(Y,M),I1=I0+1;
const nz=x=>String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"");
const key=x=>nz(x).replace(/[^a-z0-9]+/g," ").trim();
// casas noturnas: mostra só o nome da casa. Exceções (nome completo): labels DROM, Uniboom, réveillon, formaturas e eventos fora de casa noturna
const CASAS=/^(atoa na joa|classico da mole|no class|life club floripa|bunker 22|ceu de floripa|tree house bar|conca club|sky park|graffi house campeche|coffeeshop floripa|desgosto bar|boom bar|undr floripa|seu fulano|janela bar|downtown urban club|village concept bar|concept|angra bar)$/;
const EXC=/uniboom|boiler|desordem|reveillon|formatura|akura|baile do japa|cafezin|revoada|ramonstro|carloto|sena|cenoura|maneira|amaro|josu|cadu vieira|conca club|venus/;
function casa(x){if(x.pv||x.soc||x.uni||x.own)return x.ev;const p=x.ev.split(/\s+-\s+/),c=p[p.length-1];if(p.length<2||EXC.test(nz(x.ev)))return x.ev;return c}
const clean=e=>e.replace(/\s*\(label própria\)/i,"").replace(/\s*\(OMITIR NA AGENDA\)/i,"").trim();
const tk=s=>{const m=/^(\d\d):(\d\d)/.exec(s[4]);return m?(+m[1]<6?+m[1]+24:+m[1])*60+ +m[2]:9999};
function priv(x){const n=nz(x);if(/baile de formatura/.test(n))return"";if(/jantar.*formatura/.test(n))return"Jantar de Formatura";if(/casamento|bodas/.test(n))return"Casamento";
 if(/aniversario|\b15 anos\b/.test(n))return/\b15 anos\b/.test(n)?"Aniversário 15 Anos":"Aniversário";if(/\bformatura\b/.test(n))return"Formatura";return""}
function parts(s){let ev=s[21]||"",c=s[2]||"",loc=ev?(c!==ev?c.slice(0,c.length-ev.length-3):""):c;const pv=priv(c+" "+ev);if(pv){ev=pv;loc=""}
 if(!ev&&!loc)loc="Local não informado";let ci=s[3]||"";if(ci&&ci.indexOf("/")<0&&ci!=="Cidade não informada")ci+="/SC";return{ev,loc,ci}}
const yr=r=>2023+Math.floor((r[14]-1)/12);
const COM={},REV={};ALL.forEach(r=>{const k=yr(r)+'|'+r[1];COM[k]=(COM[k]||0)+(+r[8]||0);REV[k]=(REV[k]||0)+(+r[6]||0)});
const cm=L=>Math.max(...L.map(s=>COM[yr(s)+'|'+s[1]]||0)),RV=L=>Math.max(...L.map(s=>REV[yr(s)+'|'+s[1]]||0));
const KM={"Florianópolis":0,"São José":12,"Palhoça":20,"Biguaçu":25,"Santo Amaro da Imperatriz":35,"Antônio Carlos":35,"Águas Mornas":45,"Governador Celso Ramos":45,"São João Batista":55,"Rancho Queimado":70,"Itapema":70,"Camboriú":75,"Balneário Camboriú":80,"Imbituba":90,"Itajaí":90,"Brusque":95,"Balneário Piçarras":100,"Laguna":115,"Gaspar":115,"Luiz Alves":130,"Capivari de Baixo":130,"Indaial":135,"Blumenau":140,"Tubarão":125,"Braço do Norte":150,"São Ludgero":160,"Urubici":170,"Joinville":180,"Presidente Getúlio":185,"Rio do Sul":190,"Criciúma":190,"Meleiro":205,"Içara":200,"Forquilhinha":205,"Siderópolis":210,"Nova Veneza":215,"Lages":220,"São Joaquim":220,"Araranguá":230,"Curitibanos":270,"Mafra":280,"Papanduva":280,"Monte Castelo":290,"Curitiba/PR":300,"Porto União":380,"União da Vitória/PR":385,"Joaçaba":390,"Concórdia":480,"Chapecó":560,"Guarapuava/PR":560,"Caxias do Sul/RS":570,"Pato Branco/PR":640,"Pelotas/RS":640,"Erechim/RS":650,"São Miguel do Oeste":690,"Itapiranga":690,"São José do Cedro":740,"Dionísio Cerqueira":770,"Barracão/PR":770,"Maringá/PR":840,"Santa Maria/RS":850,"Itaara/RS":860,"Astorga/PR":890,"Cianorte/PR":900,"Paranavaí/PR":970,"São Luiz Gonzaga/RS":1000,"Campo Grande/MS":1400};
const KMF=60;// distâncias: as cidades fora de SC pesam como longe (mesma regra do motion)
function orderT(rows){const days={};rows.forEach(s=>(days[s[14]*100+s[0]]??=[]).push(s));
 return Object.keys(days).map(Number).sort((a,b)=>a-b).flatMap(k=>{const G={};
  days[k].forEach(s=>{const q=parts(s);(G[key(q.loc!=="Local não informado"?q.loc:q.ev)+"|"+key(s[3])]??=[]).push(s)});
  return Object.values(G).map(L=>{let km=KM[L[0][3]];if(km===undefined)km=(L[0][3]||"").indexOf("/")>0?500:KMF;
   const ag=L.some(s=>/drom/i.test(s[21]||"")||s[18]==="DROM"),pv=L.some(s=>"PWA".indexOf(s[16])>-1||/\bprivate\b|particular/i.test(s[21]||"")),
   big=L.some(s=>s[16]==="L"||/music park|life club|atoa na joa|label propria/.test(key(s[17]+" "+s[21])));
   return{L,tier:Math.min(...L.map(s=>AG.tier(s,km))),km,c:cm(L),t:Math.min(...L.map(tk))}})
  .sort((a,b)=>a.tier-b.tier||b.km-a.km||b.c-a.c||a.t-b.t).flatMap(x=>x.L)})}
// exceções combinadas na agenda semanal
const REP={"ANGRA BAR & RESTAURANTE":"ANGRA BAR","IBIZA UFSC":"IBIZA FLORIPA","FESTA DE FIM DO CICLO BÁSICO MEDICINA UPB - LUSCH GARDEN":"FIM DO CICLO BÁSICO MED UPB",
 "CERVEJADA BULLS MEDICINA JOAÇABA - VELVET MUSIC BAR":"CERVEJADA BULLS MEDICINA - VELVET MUSIC BAR","PRÉ EVENTO DIREITO UFPR - EUPHORIA (POOL PARTY) - ECO HOTEL OCEANOMARE":"PRÉ EVENTO DIREITO UFPR"};
const up=x=>x.toUpperCase().replace(/'/g,"’");
function fix(e){e=(REP[e]||e).replace("VEGAS BAR UNIVERSITÁRIO","VEGAS BAR");e=e.replace(/\s+-\s+RUA .*$/,"").replace(/\s*\(2º ANDAR\)/,"");if(e.startsWith("CORPORATIVO"))e="EVENTO CORPORATIVO";return e}
// mês seguinte só aparece se a agenda DROM dele já tiver ao menos 15 shows
const NPROX=ALL.filter(s=>SLUG[s[1]]&&s[14]===I1&&!/OMITIR NA AGENDA/i.test(s[2])).length;
const rows=ALL.filter(s=>SLUG[s[1]]&&((s[14]===I0&&s[0]>=D0)||(s[14]===I1&&NPROX>=15))).filter(s=>!/OMITIR NA AGENDA/i.test(s[2])).sort((a,b)=>a[14]-b[14]||a[0]-b[0]||tk(a)-tk(b));
const days=[];
orderT(rows).forEach(s=>{const k=s[14]*100+s[0];let Dd=days.find(x=>x.k===k);if(!Dd)days.push(Dd={k,s,g:[]});
 const A=AG.tit(s),gr=/grêmio do hu/i.test(s[17]||s[2]),pv=A.pv;let ev=up(A.t),ci=A.ci;
 let G=Dd.g.find(x=>x.key===ev+"|"+ci);if(!G)Dd.g.push(G={key:ev+"|"+ci,ev,ci,a:[],gr,pv:!!pv,soc:"PFCAW".includes(s[16]||""),uni:s[16]==="U",own:/drom/i.test(s[21]||"")||s[18]==="DROM"});
 if(!G.a.includes(s[1]))G.a.push(s[1])});
const iso=s=>{const y=yr(s),m=(s[14]-1)%12+1;return`${y}-${String(m).padStart(2,"0")}-${String(s[0]).padStart(2,"0")}`};
const out=days.map(Dd=>{const y=yr(Dd.s);Dd.g.forEach(x=>x.a.sort((p,q)=>(COM[y+'|'+q]||0)-(COM[y+'|'+p]||0)));
 const g=Dd.g.filter(x=>!x.gr&&!x.pv).concat(Dd.g.filter(x=>x.gr&&!x.pv),Dd.g.filter(x=>x.pv));
 return{d:iso(Dd.s),shows:g.map(x=>({a:x.a.map(i=>SLUG[i]),ev:x.ev,ci:x.ci.toUpperCase(),priv:x.pv,soc:x.soc||undefined,uni:x.uni||undefined}))}});
const fs=require('fs'),path=require('path');
const CO=JSON.parse(fs.readFileSync(path.join(__dirname,'coords.json')));
const geo=c=>{if(!c)return null;let [n,u]=c.split('/');u=u||'SC';return CO[nz(n).trim()+'/'+u]||null};
// agenda pública
const pas=[...new Set(ALL.filter(s=>SLUG[s[1]]&&s[14]===I0&&s[0]<D0&&!/OMITIR NA AGENDA/i.test(s[2])).map(iso))].sort();
// novos shows só entram na agenda pública 12h depois de aparecerem na planilha (seen2.json guarda a 1ª vez que cada artista apareceu naquele dia; editar título/local não reinicia a contagem)
const SF=path.join(OUT,'seen2.json'),NOW=Date.now();let SEEN=null;try{SEEN=JSON.parse(fs.readFileSync(SF,'utf8'))}catch(e){}
const boot=!SEEN;SEEN=SEEN||{};const hk=(d,s,a)=>require('crypto').createHash('sha1').update(d+'|'+s.ev+'|'+s.ci+'|'+a).digest('hex').slice(0,12);const NS={};let NXT=Infinity;
out.forEach(d=>{const C={};d.shows.forEach(s=>{s.a=s.a.filter(a=>{C[a]=(C[a]||0)+1;const k=hk(d.d,{ev:'',ci:''},a+'#'+C[a]);NS[k]=SEEN[k]??(boot?0:NOW);const lib=NS[k]+12*3600e3;if(lib>NOW){NXT=Math.min(NXT,lib);return false}return true})})});
out.forEach(d=>d.shows=d.shows.filter(s=>s.a.length));if(NXT<Infinity)fs.writeFileSync('/tmp/drom_next',String(NXT));
fs.writeFileSync(SF,JSON.stringify(NS));
const agenda={gerado:today.toISOString().slice(0,10),pas,dias:out.map(d=>({d:d.d,shows:d.shows.map(s=>({...s,g:geo(cap(s.ci))}))}))};
function cap(ci){const [n,u]=ci.split('/');return n.toLowerCase().replace(/(^|\s)(\S)/g,(m,a,b)=>a+b.toUpperCase())+'/'+(u||'SC')}
// próximas edições das labels
const lab=ALL.filter(r=>(r[14]>I0||(r[14]===I0&&r[0]>=D0))&&/desordem|boiler/i.test((r[2]||'')+' '+(r[21]||''))).sort((a,b)=>a[14]-b[14]||a[0]-b[0]);
const kLab=r=>/boiler/i.test((r[2]||'')+(r[21]||''))?'boiler':'desordem';
const prox={};lab.forEach(r=>{const k=kLab(r);if(prox[k])return;const q=parts(r);
 const mesmo=lab.filter(x=>kLab(x)===k&&x[14]===r[14]&&x[0]===r[0]);const y=yr(r);
 const ini=mesmo.map(x=>x[4]).filter(Boolean).sort((a,b)=>tk([0,0,0,0,a])-tk([0,0,0,0,b]))[0]||'';
 const lineup=[...new Set(mesmo.map(x=>x[1]))].sort((a,b)=>(REV[y+'|'+b]||0)-(REV[y+'|'+a]||0)).map(i=>AR[i]);
 prox[k]={d:iso(r),ev:clean(r[21]||q.ev||''),local:q.loc||(r[17]||''),ci:q.ci,hora:(/^\d\d:\d\d/.exec(ini)||[''])[0],lineup}});
// números das labels: edições já realizadas (datas distintas) e cidades
const labels={};for(const k of ['desordem','boiler']){const L=ALL.filter(r=>(r[14]<I0||(r[14]===I0&&r[0]<D0))&&/desordem|boiler/i.test((r[2]||'')+' '+(r[21]||''))&&kLab(r)===k);
 labels[k]={edicoes:new Set(L.map(r=>r[14]*100+r[0])).size,cidades:[...new Set(L.map(r=>(r[3]||'').split('/')[0]).filter(c=>c&&c!=='Cidade não informada'))]}}
// números: só shows realizados (até ontem)
const done=ALL.filter(r=>r[14]<I0||(r[14]===I0&&r[0]<D0));
const cit=[...new Set(done.map(r=>r[3]).filter(c=>c&&c!=="Cidade não informada"))].sort();
const uf=new Set(cit.map(c=>c.includes("/")?c.split("/")[1]:"SC"));
const pts=cit.map(c=>{const g=geo(c.includes('/')?c:c+'/SC');return g?{n:c.includes('/')?c.replace('/',' · '):c+' · SC',g}:null}).filter(Boolean);
const per={};done.forEach(r=>{const s=SLUG[r[1]];if(s){(per[s]??=new Set()).add(r[3])}});const topc={};done.forEach(r=>{const s=SLUG[r[1]];const c=(r[3]||'').trim();if(s&&c&&c!=='Cidade não informada'){const m=(topc[s]??={});m[c]=(m[c]||0)+1}});const topv={};done.forEach(r=>{const s=SLUG[r[1]];const v=(r[17]||'').trim();if(s&&v&&iso(r).startsWith('2026')){const m=(topv[s]??={});m[v]=(m[v]||0)+1}});for(const k in topv)topv[k]=Object.entries(topv[k]).sort((a,b)=>b[1]-a[1]).slice(0,25);for(const k in topc)topc[k]=Object.entries(topc[k]).sort((a,b)=>b[1]-a[1]).slice(0,40);for(const k in per)per[k]=per[k].size;
// pizza: últimos 12 meses
const ini=I0-12;const y12=done.filter(r=>r[14]>ini||(r[14]===ini&&r[0]>=D0));
const cat={pub:0,uni:0,soc:0};y12.forEach(r=>{const t=r[16];if(t==='U')cat.uni++;else if('PFCAW'.includes(t))cat.soc++;else cat.pub++});
const tot=y12.length;
const stats={labels,gerado:agenda.gerado,shows:done.length,cidades:cit.length,estados:uf.size,pontos:pts,semCoord:cit.filter(c=>!geo(c.includes('/')?c:c+'/SC')),artistas:per,topc,topv,pizza:{pub:+(cat.pub/tot*100).toFixed(1),uni:+(cat.uni/tot*100).toFixed(1),soc:+(cat.soc/tot*100).toFixed(1),n:tot},prox};
fs.mkdirSync(OUT,{recursive:true});
fs.writeFileSync(path.join(OUT,'agenda.json'),JSON.stringify(agenda));
stats.nprox=NPROX;stats.ord=SLUG.map((s,i)=>[s,COM[Y+'|'+i]||0]).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
fs.writeFileSync(path.join(OUT,'stats.json'),JSON.stringify(stats));
console.log('agenda',out.length,'dias',out.reduce((a,d)=>a+d.shows.length,0),'| realizados',done.length,'cidades',cit.length,'UF',[...uf],'sem coord',stats.semCoord,'pizza',stats.pizza,'prox',prox);
