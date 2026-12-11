// DROM · avisos de agenda em horário fixo (GitHub Action)
// Uso: DROM_PIN=x node tools/agenda.mjs maneira038 hoje|semana
//  hoje   → "Hoje tem show!" às 9h (todos os shows do dia)
//  semana → "Shows da semana" terça 19h (shows de quarta até a terça seguinte)
import fs from "fs";import path from "path";import crypto from "crypto";import webpush from "web-push";import {pull,hubSend,hubSubs,markDead,gone} from "./subpull.mjs";import {createRequire} from "module";
if(!process.env.DROM_PIN){console.error("Falta o segredo DROM_PIN");process.exit(1)}
const app=process.argv[2],modo=process.argv[3],P=f=>path.join(app,f);
const D=JSON.parse(fs.readFileSync(P("d.json"))),key=crypto.pbkdf2Sync(process.env.DROM_PIN,Buffer.from(D.salt,"base64"),200000,32,"sha256");
const dec=(iv,ct)=>{ct=Buffer.from(ct,"base64");const d=crypto.createDecipheriv("aes-256-gcm",key,Buffer.from(iv,"base64"));d.setAuthTag(ct.subarray(-16));return JSON.parse(Buffer.concat([d.update(ct.subarray(0,-16)),d.final()]).toString())};
const get=f=>fs.existsSync(P(f))?(x=>dec(x.iv,x.ct))(JSON.parse(fs.readFileSync(P(f)))):null;
const {dromLn}=createRequire(import.meta.url)(path.resolve(app,"diff.js"));const S=dec(D.iv,D.ct).S,subs=get("subs.json")||[],vp=get("vp.json");await pull(app,key,subs);
const BR=-3*36e5,W=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"],p2=n=>String(n).padStart(2,"0");
const br=t=>new Date(t+BR),dia=s=>Date.UTC(2023,s[19]-1,s[0]); // data da agenda (madrugada fica no dia da agenda)
const hj=br(Date.now()),hoje=Date.UTC(hj.getUTCFullYear(),hj.getUTCMonth(),hj.getUTCDate());
const nome=s=>(s[1]||s[2])+(s[1]&&s[2]&&s[1]!==s[2]?" ("+s[2]+")":"")+" — "+s[3];
const hr=s=>s[4]&&s[4]!=="a definir"?s[4]:"horário a definir";
/* ordem de horário dentro do dia da agenda: 00:00–05:59 (madrugada) vem depois das 23:59; "a definir" no fim */
const hm=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(s[4]||""));if(!m)return 1e4;const h=+m[1];return (h<6?h+24:h)*60+ +m[2]};
const ord=(a,b)=>dia(a)-dia(b)||hm(a)-hm(b);
let alvo,m;
if(modo==="hoje"){alvo=hoje+9*36e5-BR;const L=S.filter(s=>dia(s)===hoje).sort(ord);
  if(L.length)m={t:"Hoje tem show!",b:L.map(s=>dromLn(s,2023,{faixa:1})).join("\n"),tag:"hoje-"+new Date(hoje).toISOString().slice(0,10)}}
else if(modo==="semana"){alvo=hoje+19*36e5-BR;const wd=new Date(hoje).getUTCDay(),qui=hoje+((3-wd+7)%7||7)*864e5,dom=qui+6*864e5; /* terça 19h: shows de quarta até a terça seguinte */
  const L=S.filter(s=>dia(s)>=qui&&dia(s)<=dom).sort(ord);
  if(L.length)m={t:"Shows da semana",b:L.map(s=>dromLn(s,2023,{hora:1})).join("\n")}}
console.log(modo,m?m.b.split("\n").length+" show(s)":"sem shows",subs.length+" inscrição(ões)");
const hs=await hubSubs(key);
if(!m||(!subs.length&&!hs.length)||!vp)process.exit(0);
if(!process.env.FORCE&&!process.env.FROMLEM){let L={};try{L=JSON.parse(fs.readFileSync(P("lem.json")))}catch(e){}if(L.s<=alvo&&alvo<L.e){console.log("coberto pelo lembrete.yml (janela do lem.json), nada enviado aqui");process.exit(0)}}
const w=alvo-Date.now();if(!process.env.FORCE){if(w>36e5||w<-3*36e5){console.log("fora do horário, nada enviado");process.exit(0)}if(w>0)await new Promise(r=>setTimeout(r,w))}
webpush.setVapidDetails("https://instagram.com/dromentretenimento",vp.publicKey,vp.privateKey);
for(const sb of (process.env.HUBONLY?[]:subs)){try{await webpush.sendNotification(sb,JSON.stringify(m),{TTL:6*3600})}catch(e){if(gone(e))markDead(sb.endpoint);else console.log("erro",e.statusCode||e.message)}}
await hubSend(webpush,app,key,m,{TTL:6*3600});
console.log("enviado",new Date().toISOString());
