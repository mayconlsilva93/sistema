/* DROM · notificações no app (sino) + ativação das notificações no celular */
(function(){
var VAPID="BGH4ccixrVQN6Qmct71zljsKsyClz5k-Fk0dfzXhfWtIA7b_AAIwZjuWmCO-u8LVX0HswJ80GifqLCno7Wf04-k";
var B=2023,S=window.DROMDATA.S||[],ls={g:k=>{try{return JSON.parse(localStorage.getItem("brinquinho131_"+k))}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem("brinquinho131_"+k,JSON.stringify(v))}catch(e){}}};
var log=ls.g("log")||[],prev=ls.g("snap"),now=Date.now();
/* ordem do sino: mais recente no topo, pela hora de recebimento (ts); estável para empates */
function srt(L){return L.map((x,i)=>[x,i]).sort((a,b)=>((+b[0].ts||0)-(+a[0].ts||0))||a[1]-b[1]).map(y=>y[0])}
/* "Show cancelado" com a mesma espera do push (notify.mjs): show que some só avisa se continuar sumido 10 min (planilha sendo editada/reordenada) */
var gn=ls.g("gone")||{},nk={};S.forEach(s=>nk[s[14]]=1);
if(prev){dromDiff(prev,S,B).forEach(x=>{if(x.k!=="rem")log.unshift({t:x.t,b:x.b,ts:now,r:0})});prev.forEach(o=>{if(!nk[o[14]]&&!gn[o[14]])gn[o[14]]={s:o,ts:now}})}
Object.keys(gn).forEach(k=>{if(nk[k]){delete gn[k];return}if(now-gn[k].ts>=6e5){dromDiff([gn[k].s],[],B).forEach(x=>log.unshift({t:x.t,b:x.b,ts:now,r:0}));delete gn[k]}});
ls.s("gone",gn);var SN=S.concat(Object.keys(gn).map(k=>gn[k].s));ls.s("snap",SN);
/* lembrete: show começando nas próximas 24 h (uma vez por show) */
var rm=ls.g("rem")||{};/* "Em breve" removido (13/11) */
ls.s("rem",rm);log=srt(log.filter(x=>x.t!=="Em breve")).slice(0,50);ls.s("log",log);
var top=document.querySelector(".top"),bell=document.createElement("button");bell.className="bell";bell.title="Notificações";
bell.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><i></i>';
top.insertBefore(bell,document.getElementById("eye"));
var lo=document.createElement("button");lo.className="bell lo";lo.title="Sair";lo.setAttribute("aria-label","Sair");
lo.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/></svg>';
top.insertBefore(lo,bell);
lo.onclick=()=>{var m=document.createElement("div");m.className="lom";m.innerHTML='<div><b>Sair do app?</b><p>Para entrar de novo será preciso digitar o PIN.</p><div class="lob"><button class="loc">Cancelar</button><button class="loy">Sair</button></div></div>';
 document.body.appendChild(m);m.querySelector(".loc").onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};
 m.querySelector(".loy").onclick=()=>{try{var r=indexedDB.open("drom",1);r.onsuccess=()=>{try{var tx=r.result.transaction("k","readwrite");tx.objectStore("k").delete("brinquinho131");tx.oncomplete=()=>location.reload();tx.onerror=()=>location.reload()}catch(e){location.reload()}};r.onerror=()=>location.reload()}catch(e){location.reload()}}};
var pn=document.createElement("div");pn.className="npn";pn.hidden=true;document.body.appendChild(pn);
function RDS(L,kf){try{var R=JSON.parse(localStorage.getItem("drom_rd")||"[]"),S=new Set(R),ch=0,lc=0;(L||[]).forEach(x=>{var k=kf(x);if(!k)return;if(x.r){if(!S.has(k)){S.add(k);R.push(k);ch=1}}else if(S.has(k)){x.r=1;lc=1}});if(ch)localStorage.setItem("drom_rd",JSON.stringify(R.slice(-400)));return lc}catch(e){return 0}}
function badge(){if(RDS(log,x=>"brinquinho131|"+x.t+"|"+x.b))ls.s("log",log);var n=log.filter(x=>!x.r).length;bell.querySelector("i").textContent=n?n>9?"9+":n:"";bell.classList.toggle("on",n>0)}
var esc=t=>String(t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
function fd(ts){var d=new Date(ts);return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0")+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}
function pushOk(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window}
function draw(){log=srt(log);pn.innerHTML='<div class="nh"><b>Notificações</b><button class="nx" aria-label="Fechar">✕</button></div>'+
 (log.length?log.slice(0,NV).map(x=>'<div class="ni'+(x.r&&!x.h?"":" nu")+'"><b>'+esc(x.t)+"</b><span>"+esc(x.b).split("\n").map(l=>l.replace(/^(\d\d:\d\d(?:-\d\d:\d\d)?|horário a definir)/,"<b>$1</b>").replace(/((?:(?:Dom|Seg|Ter|Qua|Qui|Sex|Sáb) )?\d\d\/\d\d(?:\/\d{2,4})?(?: \d\d:\d\d)?)/g,"<b>$1</b>")).join("<br>")+"</span><em>"+fd(x.ts)+"</em></div>").join("")+(log.length>NV?'<button class="np nm">Ver mais antigas</button>':""):'<p class="ne">Nenhuma notificação ainda.</p>')+
 '<div class="nf">'+(pushOk()?(Notification.permission==="granted"?'<p class="ne">✓ Notificações ativadas neste aparelho.</p><button class="np nr">Reenviar inscrição</button>':Notification.permission==="denied"?'<p class="ne">As notificações estão bloqueadas para este app. Libere nas configurações do celular (Ajustes → Notificações) e toque abaixo.</p><button class="np">Ativar notificações</button>':'<button class="np">Ativar notificações</button>'):'<p class="ne">Para receber notificações no celular, adicione este app à tela de início (Safari: Compartilhar → Adicionar à Tela de Início) e abra por lá.</p>')+
 (window.DROMUPD?'<p class="ne">Dados atualizados em '+window.DROMUPD+"</p>":"")+"</div>";
 pn.querySelector(".nx").onclick=cls;var nm=pn.querySelector(".nm");if(nm)nm.onclick=()=>{NV=log.length;draw()};var np=pn.querySelector(".np:not(.nm)");if(np)np.onclick=np.classList.contains("nr")?()=>{ls.s("subt",0);keep(1);np.outerHTML='<p class="ne">✓ Inscrição reenviada.</p>'}:sub;if(pushOk()&&Notification.permission==="granted")keep()}
function u8(b){var p="=".repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(r,c=>c.charCodeAt(0))}
async function sub(){var nf=pn.querySelector(".nf");try{var hr=(await navigator.serviceWorker.getRegistrations()).find(r=>/\/sistema\/$/.test(r.scope));if(hr&&await hr.pushManager.getSubscription()){nf.insertAdjacentHTML("beforeend",'<p class="ne">Este aparelho já recebe as notificações pelo DROM Hub, com o nome do artista entre [ ]. Para não chegar duplicado, elas não são ativadas aqui.</p>');return}
 if(await Notification.requestPermission()!=="granted"){nf.insertAdjacentHTML("beforeend",'<p class="ne">Permissão negada. Libere as notificações nas configurações do navegador.</p>');return}
 var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});
 var K=window.DROMKEY;if(!K)throw new Error("saia do app e entre de novo com o PIN");
 var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},K,new TextEncoder().encode(JSON.stringify(s)))),b6=u=>btoa(String.fromCharCode.apply(null,u));
 await fetch("https://script.google.com/macros/s/AKfycbzk5iksIZVvdK27taLTcpQbdPebxGjP7ilwNxiQDYwUuTSaMz80Hifmgr-5aazWhI0R/exec",{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({app:location.pathname.split("/").filter(Boolean).pop(),iv:b6(iv),ct:b6(ct)})});
 ls.s("subok",s.endpoint);ls.s("subt",Date.now());ls.s("subv",2);try{var w0=new Date(),qa=new Date(w0.getFullYear(),w0.getMonth(),w0.getDate()+((3-w0.getDay()+7)%7||7),23,59).getTime(),nx=S.map(x=>[dromStart(x,B)||new Date(B,x[19]-1,x[0],23,59).getTime(),x]).filter(y=>y[0]>Date.now()&&y[0]<=qa+6*36e5).sort((p,q)=>p[0]-q[0]).map(y=>dromLn(y[1],B,{hora:1}));
 setTimeout(()=>reg.showNotification("Notificações ativadas!",{body:nx.length?"Próximos shows:\n"+nx.join("\n"):"Nenhum show até a próxima quarta.",icon:"icon-192.png",badge:"badge.png"}),1500)}catch(e){}nf.innerHTML='<p class="ne">✓ Notificações ativadas neste aparelho. Os avisos começam a chegar em até 1 hora.</p>';
 }catch(e){nf.insertAdjacentHTML("beforeend",'<p class="ne">Não foi possível ativar: '+(e.message||e)+"</p>")}}
var SURL="https://script.google.com/macros/s/AKfycbzk5iksIZVvdK27taLTcpQbdPebxGjP7ilwNxiQDYwUuTSaMz80Hifmgr-5aazWhI0R/exec";var NV=10;function cls(){pn.hidden=true;log.forEach(x=>delete x.h);ls.s("log",log)}bell.onclick=()=>{if(pn.hidden){NV=10;log.forEach(x=>{x.h=!x.r;x.r=1});ls.s("log",log);draw();pn.hidden=false;badge()}else cls()};
var nv=document.querySelector("nav");if(nv)nv.addEventListener("click",()=>{if(!pn.hidden)cls()});
badge();
if(log.some(x=>!x.r&&x.ts===now)){var t=document.createElement("div");t.className="ntoast";var q=log.filter(x=>!x.r&&x.ts===now).length;t.textContent=(q===1?"1 novidade":q+" novidades")+" — toque no sino";document.body.appendChild(t);setTimeout(()=>t.remove(),5000)}

/*KEEP*/ /* inscrição que nunca precisa ser reativada: com a permissão já dada, recria a inscrição se sumiu (atualização do app, troca de chave, aviso do sw.js),
   renova 1x/dia (o Android às vezes invalida a antiga sem avisar) e reenvia ao servidor se mudou ou a cada 24 h. Roda ao abrir, ao voltar ao app (no máx. 1x/h) e quando o sw.js avisa. */
var KB=0,KT=0;async function keep(force){if(KB)return;KB=1;try{if(!pushOk()||Notification.permission!=="granted"||!window.DROMKEY)return;KT=Date.now();
 var hr=(await navigator.serviceWorker.getRegistrations()).find(r=>/\/sistema\/$/.test(r.scope));if(hr&&await hr.pushManager.getSubscription())return;
 var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription(),ak=u8(VAPID);
 try{var ok=s&&s.options&&s.options.applicationServerKey&&new Uint8Array(s.options.applicationServerKey);if(ok&&ok.length&&ok.join()!==ak.join()){await s.unsubscribe();s=null}}catch(e){}
 if(s&&(ls.g("subv")!==2||Date.now()-(ls.g("subt")||0)>864e5)){try{await s.unsubscribe()}catch(e){}s=null}
 if(!s){try{s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ak})}catch(e){await new Promise(r=>setTimeout(r,3000));s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ak})}}
 if(!force&&s.endpoint===ls.g("subok")&&Date.now()-(ls.g("subt")||0)<864e5)return;
 var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},window.DROMKEY,new TextEncoder().encode(JSON.stringify(s)))),b6=u=>btoa(String.fromCharCode.apply(null,u));
 await fetch(SURL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({app:location.pathname.split("/").filter(Boolean).pop(),iv:b6(iv),ct:b6(ct)})});
 ls.s("subok",s.endpoint);ls.s("subt",Date.now());ls.s("subv",2)}catch(e){ls.s("subt",0)}finally{KB=0}}
keep();document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-KT>36e5)keep()});
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.drom==="subchg"){ls.s("subt",0);keep(1)}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)badge()});
window.DROMNADD=function(L){var t=Date.now();(L||[]).forEach(x=>log.unshift({t:x.t,b:x.b,ts:t,r:0}));log=srt(log).slice(0,50);ls.s("log",log);ls.s("snap",SN);badge();if(!pn.hidden)draw()};
function DROMPQ(add){if(!("caches" in self)||!("serviceWorker" in navigator))return;navigator.serviceWorker.ready.then(r=>{var k="q"+r.scope;return caches.open("drom-push").then(c=>c.match(k).then(x=>x?x.json():[]).then(L=>{if(!L.length)return;c.delete(k);add(L)}))}).catch(()=>{})}
function DROMKQ(key,url,add){if(!key)return Promise.resolve();var b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));return fetch(url+"?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>j?crypto.subtle.decrypt({name:"AES-GCM",iv:b(j.iv)},key,b(j.ct)):null).then(x=>{if(!x)return;var o=JSON.parse(new TextDecoder().decode(x));if(o.keep&&o.keep.length)add(o.keep)}).catch(()=>{})}
var pq=()=>DROMKQ(window.DROMKEY,"st.json",K=>{var seen=ls.g("kid")||[],n=0;K.forEach(x=>{if(seen.indexOf(x.id)<0){seen.push(x.id);log.unshift({t:x.t,b:x.b,ts:x.ts,r:0});n=1}});if(!n)return;ls.s("kid",seen.slice(-60));log=srt(log).slice(0,50);ls.s("log",log);badge();if(!pn.hidden)draw()});setTimeout(pq,2500);document.addEventListener("visibilitychange",()=>{if(!document.hidden)pq()});if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.drom==="push")setTimeout(pq,800)});
})();
