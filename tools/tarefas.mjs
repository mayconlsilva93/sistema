// DROM · Tarefas (push). Roda na Action notify.yml a cada 10 min, separado do notify.mjs (falha aqui não afeta as outras notificações).
// Tarefas criadas no Hub ficam no Apps Script (app "tarefas"); "Já enviei" em "tarok". Estado dos envios: tools/tarst.json.
// Lembretes (padrão, editável por tarefa no Hub): push quando a tarefa é criada; push às rem.h (9h) no dia do prazo e nos dias de atraso (até 3);
// de hora em hora nas rem.f (2) horas finais; depois de vencer, de hora em hora (8h–22h) até ser feita ou encerrada (1 push por tarefa/artista/hora: ST.s[..].hk).
// Reunião (k "rn"): sem push ao criar; push só 1 h antes, 30 min antes e no início (cada um uma vez: ST.s[..].m); some quando termina (due + dur min).
// Custos do mês: só se cfg.custos (chave no Hub, desligada por padrão).
// Uso: DROM_PIN=x node tools/tarefas.mjs   (DRY=1 só mostra)
import fs from "fs";import path from "path";import crypto from "crypto";import webpush from "web-push";import {createRequire} from "module";import {pull,hubSend,hubSubs,markDead,gone} from "./subpull.mjs";
if(!process.env.DROM_PIN){console.error("Falta DROM_PIN");process.exit(1)}
const URL=process.env.TARURL||fs.readFileSync("tools/suburl.txt","utf8").trim(),H=36e5,now=+process.env.NOW||Date.now()/* NOW: só para teste */,B=2023,DRY=!!process.env.DRY;
const APPS=fs.readdirSync(".").concat(fs.existsSync("dev")?fs.readdirSync("dev").map(f=>"dev/"+f):[]).filter(f=>fs.existsSync(path.join(f,"d.json"))&&fs.existsSync(path.join(f,"vp.json"))); /* inclui o app de teste dev/artistateste */
if(!APPS.length)process.exit(0);
const KEYS={};const keyOf=a=>{const s=JSON.parse(fs.readFileSync(path.join(a,"d.json"))).salt;return KEYS[s]||(KEYS[s]=crypto.pbkdf2Sync(process.env.DROM_PIN,Buffer.from(s,"base64"),200000,32,"sha256"))};
const dec=(key,iv,ct)=>{ct=Buffer.from(ct,"base64");const d=crypto.createDecipheriv("aes-256-gcm",key,Buffer.from(iv,"base64"));d.setAuthTag(ct.subarray(-16));return JSON.parse(Buffer.concat([d.update(ct.subarray(0,-16)),d.final()]).toString())};
const key=keyOf(APPS[0]);
async function list(app){try{const r=await fetch(URL+"?app="+app);const l=await r.json(),o=[];for(const x of l){try{o.push(dec(key,x.iv,x.ct))}catch(e){}}return o}catch(e){console.log("tarefas: falha",app,e.message);return null}}
const A=await list("tarefas"),OK=await list("tarok");
if(!A||!OK){console.log("tarefas: Apps Script indisponível");process.exit(0)}
/* união dos snapshots (igual ao Hub e ao t.js): um save do Hub com estado velho não some com tarefas */
/* encerrada vence aberta: xf (encerrada por artista) é a união de TODOS os snapshots, mesmo de versões mais antigas (ed); x (encerrada inteira) vale se veio de versão igual/mais nova ou se todos os artistas estão encerrados */function mg(A){A=A.filter(x=>x&&x.ts).sort((a,b)=>a.ts-b.ts);var c=A[A.length-1]||{ts:0,cfg:{},T:[]},M={},O=[],XF={},XX={};A.forEach(s=>(s.T||[]).forEach(t=>{(t.xf||[]).forEach(f=>{(XF[t.id]=XF[t.id]||{})[f]=1});if(t.x&&(!XX[t.id]||(t.ed||0)>=XX[t.id].ed))XX[t.id]={x:t.x,ed:t.ed||0};var p=M[t.id];if(!p)O.push(t.id);else if((t.ed||0)<(p.ed||0))return;M[t.id]=Object.assign({},t)}));O.forEach(id=>{var t=M[id],to=t.to||[],xf=Object.keys(XF[id]||{}).filter(f=>to.indexOf(f)>=0),q=XX[id];if(xf.length||t.xf)t.xf=xf;if(!t.x&&q&&(q.ed>=(t.ed||0)||(to.length&&to.every(f=>xf.indexOf(f)>=0))))t.x=q.x});return{ts:c.ts,cfg:c.cfg||{},T:O.map(id=>M[id])}}
const cur=mg(A);
const SF=process.env.TARST||"tools/tarst.json";/* TARST: arquivo de estado alternativo (teste) */let ST={};try{ST=JSON.parse(fs.readFileSync(SF))}catch(e){}ST.s=ST.s||{};ST.ok=ST.ok||[];ST.cmx=ST.cmx||[];
const TN={eq:"Envio de equipe",vc:"Vídeo de chamada",ot:"Tarefa",cm:"Custos do mês"},MS=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const p2=n=>String(n).padStart(2,"0"),fdt=t=>{const d=new Date(t);return p2(d.getDate())+"/"+p2(d.getMonth()+1)+(d.getHours()===23&&d.getMinutes()===59?"":" "+p2(d.getHours())+":"+p2(d.getMinutes()))};
const dk=t=>{const d=new Date(t);return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())};
function eas(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h-22*l)/451),x=h+l-7*m+114;return new Date(y,Math.floor(x/31)-1,x%31+1)}
function bd5(y,mo){var D=new Date(y,mo,1);y=D.getFullYear();mo=D.getMonth();var gf=eas(y);gf.setDate(gf.getDate()-2);
 var F=["0-1","3-21","4-1","8-7","9-12","10-2","10-15","10-20","11-25",gf.getMonth()+"-"+gf.getDate()],n=0;
 for(var d=1;d<32;d++){var w=new Date(y,mo,d).getDay();if(w&&w<6&&F.indexOf(mo+"-"+d)<0&&++n===5)return new Date(y,mo,d,23,59).getTime()}}
function cmT(S,mi){var L=S.filter(s=>s[19]===mi);if(!L.length)return null;var M0=new Date(B,mi-1,1),y=M0.getFullYear(),mo=M0.getMonth(),last=Math.max.apply(null,L.map(s=>s[0]));
 var P=L.filter(s=>(+s[17]||0)!==0&&(s[16]===null||s[16]===undefined||s[16]==="")).sort((a,b)=>a[0]-b[0]);if(!P.length)return null;/*todos os custos digitados: tarefa sai do ar*/var X=L.filter(s=>(+s[17]||0)!==0&&!(s[16]===null||s[16]===undefined||s[16]==="")&&!(s[26]&&s[26].length)&&s[20]!==1).sort((a,b)=>a[0]-b[0]);P=P.concat(X).sort((a,b)=>a[0]-b[0]);X=[];/*custo lançado fora do app e comissão não acertada: entra na mesma lista*/var cr=Math.min(new Date(y,mo,last+2,9).getTime(),new Date(y,mo+1,1,9).getTime());return{mi:mi,L:P,X:X,cr:cr,due:bd5(y,mo+1),mn:["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][mo]}}
const lb=t=>t.k==="cm"?TN.cm:(t.k==="ot"&&t.ti?t.ti:TN[t.k]||"Pendência")+(t.ev?" ("+t.ev+")":"");
const SD={};const SOf=f=>{if(!(f in SD)){try{const D=JSON.parse(fs.readFileSync(path.join(f,"d.json")));SD[f]=dec(keyOf(f),D.iv,D.ct).S||[]}catch(e){SD[f]=null}}return SD[f]};
/* Envio de equipe / Vídeo de chamada: encerrada para o artista quando o show já começou (et = início gravado pelo Hub; tarefas antigas: 1º show com esse nome depois da criação) */
function shIni(s){var m=/^(\d\d?):(\d\d)/.exec(s[4]||""),h=m?+m[1]:23,mi=m?+m[2]:59;return new Date(B,s[19]-1,s[0]+(m&&h<6?1:0),h,mi).getTime()}
function shCom(t,S,now){if((t.k!=="eq"&&t.k!=="vc")||!t.ev)return false;var v=t.et||null;if(!v){var c=(S||[]).filter(s=>(s[1]||s[2]||"")===t.ev).map(shIni).filter(x=>x>=(t.cr||0)).sort((a,b)=>a-b);v=c.length?c[0]:null}return v!==null&&v<=now}
const done=(id,f)=>OK.some(x=>x.id===id&&x.f===f);
/* tarefas por artista */
const J=[];
for(const t of cur.T||[]){if(t.x)continue;if(t.k==="rn"&&now>=t.due+(t.dur||90)*6e4)continue;/* reunião encerrada */for(const f of t.to||[])if(APPS.includes(f)&&!(t.xf||[]).includes(f)&&!shCom(t,SOf(f),now))J.push({t,f})}/* xf: encerrada só para esses artistas */
if(cur.cfg&&cur.cfg.custos){const n=new Date(),m=(n.getFullYear()-B)*12+n.getMonth()+1;
  for(const f of APPS){try{const D=JSON.parse(fs.readFileSync(path.join(f,"d.json"))),S=dec(keyOf(f),D.iv,D.ct).S||[];
    for(const mi of [m-2,m-1,m]){const c=cmT(S,mi);if(!c||now<c.cr)continue;/* vencida: segue até os custos serem lançados */
      if(ST.cmx.includes("cm-"+mi+"|"+f))continue;/* já encerrada: não volta mesmo que a lista mude depois */
      J.push({f,t:{id:"cm-"+mi,k:"cm",ev:"",tx:"Shows de "+c.mn+" finalizados! Você deve informar os custos até "+fdt(c.due)+" dentro do aplicativo ou em seu grupo financeiro.\nShows: "+c.L.map(s=>String(s[0]).padStart(2,"0")+"/"+String((s[19]-1)%12+1).padStart(2,"0")+" "+(s[1]&&s[2]&&s[1]!==s[2]?s[1]+" ("+s[2]+")":(s[1]||s[2]||""))).join("; "),due:c.due,rem:{h:9,f:2},cr:c.cr}})}}catch(e){}}}
const out={}; // f -> [msg]
const RS=[[60,"Reunião em 1 hora"],[30,"Reunião em 30 minutos"],[0,"Reunião começando agora"]],W3=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
const rnW=t=>{const d=new Date(t.due),e=new Date(t.due+(t.dur||90)*6e4),hm=x=>p2(x.getHours())+":"+p2(x.getMinutes());return W3[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" · "+hm(d)+"–"+hm(e)};
for(const {t,f} of J){if(t.k==="rn"){const sk=t.id+"|"+f,s=ST.s[sk]=ST.s[sk]||{};if(s.t!==t.due){s.t=t.due;s.m=-1}/* horário mudou (edição): lembretes recomeçam */
   let i=-1;RS.forEach((r,j)=>{if(now>=t.due-r[0]*6e4)i=j});if(i<0||i<=(s.m??-1))continue;s.m=i;/* só o estágio mais recente; os anteriores perdidos não saem atrasados */
   if(i===2&&now>t.due+20*6e4)continue;/* início já passou há muito: não avisa */
   const b=(t.ti||"Reunião")+"\n"+rnW(t)+"\n"+(t.ln?t.ln.replace(/^https?:\/\//,""):"Presencial: "+(t.loc||""));
   (out[f]=out[f]||[]).push({t:RS[i][1],b:b.length>230?b.slice(0,227)+"…":b,tag:"rn-"+t.id,keep:1,f});continue}
  if(done(t.id,f))continue;const sk=t.id+"|"+f,s=ST.s[sk]=ST.s[sk]||{},r=t.rem||{},ph=!("h" in r)||r.h===undefined?9:r.h,fh=!("f" in r)||r.f===undefined?2:r.f/* null = campo em branco no Hub = esse lembrete não é enviado */,hr=new Date(now).getHours(),hk=dk(now)+"T"+hr;let why=null;
  if((t.ed||0)!==(s.e||0)){s.e=t.ed||0;if(s.n){s.n=0;s.u=1;delete s.h;delete s.d}}/* editada no Hub: push com a versão nova e lembretes recalculados */
  if(!s.n){if(now>=(t.cr||0))why="nova"}
  else if(now>t.due){if(hr>=8&&hr<=23&&s.hk!==hk&&hk!==s.nk)why="hora"}/* vencida: 1 push por hora cheia (8h–23h59, até meia-noite), sem fim, até feita/encerrada */
  else if(fh!==null&&now>=t.due-fh*H&&hr>=8&&hr<=23&&s.hk!==hk&&hk!==s.nk&&now-(s.n||0)>=55*60e3)why="hora";
  else if(ph!==null&&hr>=ph&&hr<=22&&dk(now)!==s.d&&now>=new Date(new Date(t.due).setHours(0,0,0,0)).getTime()&&s.hk!==hk&&hk!==s.nk)why="dia";
  if(!why)continue;
  const late=now>t.due,b=(late?"Prazo vencido: ":"Prazo: ")+fdt(t.due)+"\n"+t.tx;
  (out[f]=out[f]||[]).push({t:(why==="nova"&&s.u?"Atualizada: ":"")+lb(t),b:b.length>230?b.slice(0,227)+"…":b,tag:"tar-"+t.id,keep:1,f});
  if(why==="nova"){s.n=now;s.nk=hk;delete s.u}else s.h=now;s.hk=hk;s.d=dk(now)}
/* "Já enviei" → aviso no Hub */
const hubOk=[];for(const x of OK){const k=x.id+"|"+x.f;if(ST.ok.includes(k))continue;ST.ok.push(k);const t=(cur.T||[]).find(y=>y.id===x.id)||(String(x.id).startsWith("cm-")?{k:"cm",ev:""}:null);if(t&&APPS.includes(x.f))hubOk.push({f:x.f,m:{t:lb(t)+" ✓",b:"Enviado",tag:"tar-"+x.id}})}
{const ks=new Set(OK.map(x=>x.id+"|"+x.f));ST.ok=ST.ok.filter(k=>ks.has(k))}/* sem corte por tamanho: um "Já enviei" antigo que saísse da lista voltaria a ser avisado no Hub */
/* limpa estado de tarefas que não existem mais */
for(const k of Object.keys(ST.s)){const id=k.split("|")[0];if(!J.some(j=>j.t.id===id+"" && j.f===k.slice(id.length+1))){if(id.startsWith("cm-")&&cur.cfg&&cur.cfg.custos&&ST.s[k].n&&!ST.cmx.includes(k))ST.cmx.push(k);/* Custos do mês avisada e que saiu (custos lançados/prazo): encerrada para sempre */delete ST.s[k]}}
ST.cmx=ST.cmx.slice(-300);
const n=Object.values(out).reduce((a,l)=>a+l.length,0);
console.log("tarefas: "+J.length+" pendência(s) ativas, "+n+" push, "+hubOk.length+" concluída(s) nova(s)");
if(DRY){console.log(JSON.stringify(out,null,1),JSON.stringify(hubOk));if(process.env.TARST)fs.writeFileSync(SF,JSON.stringify(ST));process.exit(0)}
if(n||hubOk.length){
  for(const f of new Set(Object.keys(out).concat(hubOk.map(x=>x.f)))){const k=keyOf(f),P=x=>path.join(f,x);
    const get=x=>fs.existsSync(P(x))?(y=>dec(k,y.iv,y.ct))(JSON.parse(fs.readFileSync(P(x)))):null;
    const vp=get("vp.json");if(!vp)continue;webpush.setVapidDetails("https://instagram.com/dromentretenimento",vp.publicKey,vp.privateKey);
    const subs=get("subs.json")||[];await pull(f,k,subs);
    for(const m of out[f]||[]){for(const sb of subs){try{await webpush.sendNotification(sb,JSON.stringify(m),{TTL:12*3600,urgency:"high"})}catch(e){if(gone(e))markDead(sb.endpoint);else console.log("erro",e.statusCode||e.message)}}
      await hubSend(webpush,f,k,{t:m.t,b:m.b,tag:m.tag},{TTL:12*3600})}
    for(const x of hubOk.filter(x=>x.f===f))await hubSend(webpush,f,k,x.m,{TTL:12*3600})}}
fs.writeFileSync(SF,JSON.stringify(ST));
