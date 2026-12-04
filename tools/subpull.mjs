// DROM · busca inscrições novas no Google Apps Script (criptografadas com a chave do PIN) e junta às existentes
import fs from "fs";import path from "path";import crypto from "crypto";
/* inscrições expiradas (404/410): guardadas como sha256 do endpoint em tools/dead.json (público, sem expor o endpoint) e ignoradas no pull,
   senão o Apps Script as devolveria em toda rodada */
const DF=path.resolve("tools/dead.json"),hx=e=>crypto.createHash("sha256").update(String(e)).digest("hex").slice(0,32);
let DEAD=new Set();try{DEAD=new Set(JSON.parse(fs.readFileSync(DF,"utf8")))}catch(e){}
const NEW=new Set();
export function isDead(e){return DEAD.has(hx(e))}
export function markDead(e){const h=hx(e);if(!DEAD.has(h)){DEAD.add(h);NEW.add(h)}}
process.on("exit",()=>{if(!NEW.size)return;try{let c=[];try{c=JSON.parse(fs.readFileSync(DF,"utf8"))}catch(e){}const u=[...new Set(c.concat([...NEW]))].slice(-3000);fs.writeFileSync(DF,JSON.stringify(u))}catch(e){}});
export const gone=e=>e&&(e.statusCode===404||e.statusCode===410);
export async function pull(app,key,subs){for(let i=subs.length-1;i>=0;i--)if(subs[i]&&isDead(subs[i].endpoint))subs.splice(i,1);app=path.basename(String(app)); /* dev/artistateste → artistateste (chave usada pelo app no Apps Script) */
  const url=fs.readFileSync(path.resolve("tools/suburl.txt"),"utf8").trim();
  let l=[];try{const r=await fetch(url+"?app="+encodeURIComponent(app));l=await r.json()}catch(e){console.log("subpull: falha",e.message);return subs}
  const seen=new Set(subs.map(s=>s.endpoint));let n=0;
  for(const x of l){try{const ct=Buffer.from(x.ct,"base64"),d=crypto.createDecipheriv("aes-256-gcm",key,Buffer.from(x.iv,"base64"));d.setAuthTag(ct.subarray(-16));
    const s=JSON.parse(Buffer.concat([d.update(ct.subarray(0,-16)),d.final()]).toString());if(s&&s.endpoint&&!seen.has(s.endpoint)&&!isDead(s.endpoint)){subs.push(s);seen.add(s.endpoint);n++}}catch(e){}}
  console.log("subpull: "+l.length+" recebida(s), "+n+" nova(s)");return subs}

/* Hub: inscrições do app "hub" (criptografadas com a mesma chave dos artistas); manda a mensagem com o nome do artista no título */
let HUBS=null;
export async function hubSubs(key){if(HUBS)return HUBS;HUBS=[];await pull("hub",key,HUBS);return HUBS}
export async function hubSend(webpush,app,key,m,opt){const subs=await hubSubs(key);if(!subs.length)return;
  let nm=path.basename(String(app));try{nm=JSON.parse(fs.readFileSync(path.resolve("tools/names.json"),"utf8"))[nm]||nm}catch(e){}
  const x=Object.assign({},m,{t:"["+String(nm).replace(/^DJ /,"")+"] "+m.t});if(m.tag)x.tag="h-"+m.tag;if(m.close)x.close="h-"+m.close;
  for(const s of subs.slice()){try{await webpush.sendNotification(s,JSON.stringify(x),opt||{TTL:86400})}catch(e){if(gone(e)){markDead(s.endpoint);subs.splice(subs.indexOf(s),1)}else console.log("hub erro",e.statusCode||e.message)}}}
