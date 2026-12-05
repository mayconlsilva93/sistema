function FW(t){var d=new Date(t);for(var i=0;i<3;i++){var w=new Date(d.getFullYear(),d.getMonth()+i,1);w.setDate(1+(3-w.getDay()+7)%7);if(w.getTime()>t)return w.getTime()}return t}/* login vale até a 1ª quarta-feira do mês seguinte */
/* DROM Hub · PIN próprio, lista dos apps, abre cada app aqui dentro, junta as notificações de todos */
(function(){
var WEEK=7*864e5,B=2023,$=id=>document.getElementById(id),H=null,CFG=null,AK=null,DATA={};
var VAPID="BGH4ccixrVQN6Qmct71zljsKsyClz5k-Fk0dfzXhfWtIA7b_AAIwZjuWmCO-u8LVX0HswJ80GifqLCno7Wf04-k";
var SURL="https://script.google.com/macros/s/AKfycbzk5iksIZVvdK27taLTcpQbdPebxGjP7ilwNxiQDYwUuTSaMz80Hifmgr-5aazWhI0R/exec";
var b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),b6=u=>btoa(String.fromCharCode.apply(null,u));
var ls={g:k=>{try{return JSON.parse(localStorage.getItem("hb_"+k))}catch(e){return null}},s:(k,v)=>{try{localStorage.setItem("hb_"+k,JSON.stringify(v))}catch(e){}}};
function db(){return new Promise((ok,er)=>{var r=indexedDB.open("drom",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>ok(r.result);r.onerror=()=>er(r.error)})}
async function kget(n){try{var d=await db();return await new Promise(ok=>{var q=d.transaction("k").objectStore("k").get(n);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(e){return null}}
async function kput(n,v){try{var d=await db();await new Promise(ok=>{var t=d.transaction("k","readwrite");t.objectStore("k").put(v,n);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function kdel(ns){try{var d=await db();await new Promise(ok=>{var t=d.transaction("k","readwrite"),o=t.objectStore("k");ns.forEach(n=>o.delete(n));t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function derive(pin,salt){var k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveKey"]);
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:b64(salt),iterations:200000,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"])}
async function dec(key,iv,ct){var t=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(iv)},key,b64(ct));return JSON.parse(new TextDecoder().decode(t))}
/* ---------- PIN ---------- */
async function start(){
 if(window.HUBCFG){/* versão artefato do Claude: sem PIN; dados em data.js */$("lk").remove();$("lo").remove();return goArt()}
 try{var r=await fetch("h.json",{cache:"no-store"});H=await r.json()}catch(e){$("lkm").textContent="Sem conexão. Tente de novo.";$("lk").hidden=false;return}
 var st=await kget("hub");
 if(st&&st.salt===H.salt&&Date.now()<FW(st.ts)){try{await go(await dec(st.key,H.iv,H.ct));return}catch(e){}}
 if(st)await kdel(["hub"]);$("lk").hidden=false;$("usr").focus()}
$("lkf").onsubmit=async e=>{e.preventDefault();var us=$("usr").value.trim().toLowerCase(),pw=$("pin").value;if(!us||!pw)return;var pin=us+"\n"+pw;$("lkm").textContent="Verificando…";
 try{var key=await derive(pin,H.salt),c=await dec(key,H.iv,H.ct);await kput("hub",{key:key,salt:H.salt,ts:Date.now()});$("pin").value="";$("usr").value="";await go(c)}
 catch(er){$("lkm").textContent="Login ou senha incorretos.";$("pin").value="";$("pin").focus()}};
async function goArt(){CFG=window.HUBCFG;document.body.classList.remove("locked");var A=(window.DROMDATA||{}).A||{};
 var RR=(window.DROMDATA||{}).R||{};CFG.apps.forEach(a=>{DATA[a.f]={S:A[a.k]||[],R:RR[a.k],up:""}});icons();notif();draw();if(TAB!=="h")hview()}
/* ---------- depois de entrar ---------- */
async function go(c){if(c&&c.apps&&!c.apps.some(a=>a.f==="dev/artistateste"))c.apps.push({k:"artistateste",f:"dev/artistateste",idb:"artistateste",n:"Artista Teste",img:"dev/artistateste/icon-192.png",url:"dev/artistateste/"});/*TESTE: artista de teste no Hub*/CFG=c;$("lk").remove();document.body.classList.remove("locked");
 AK=await crypto.subtle.importKey("raw",b64(c.ak),"AES-GCM",false,["decrypt","encrypt"]);
 /* libera os apps dos artistas neste aparelho (mesma chave do PIN deles), para abrirem aqui dentro sem pedir PIN */
 for(var a of c.apps)await kput(a.idb,{key:AK,salt:c.as,ts:Date.now(),v:2});await kput("hubak",{key:AK,ts:Date.now()});/* sw.js usa para reinscrever sozinho (pushsubscriptionchange) */
 draw();icons();
 await Promise.all(c.apps.map(async a=>{try{var r=await fetch(a.f+"/d.json",{cache:"no-store"}),d=await r.json();var dd=await dec(AK,d.iv,d.ct);DATA[a.f]={S:dd.S||[],OT:dd.OT||[],BK:dd.BK||[],up:d.up||""}}catch(e){DATA[a.f]={S:[],up:"",err:1}}}));
 notif();draw();if(TAB!=="h")hview();setTimeout(keepSub,1500)}
/*RT*/function DTOAST(fn){var t=document.getElementById("rtt");if(!t){t=document.createElement("button");t.id="rtt";t.type="button";t.textContent="dados novos · toque para atualizar";t.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:110px;z-index:99999;background:#0000FF;color:#fff;border:0;border-radius:20px;padding:10px 18px;font-weight:700;font-size:14px;box-shadow:0 4px 14px rgba(0,0,0,.3);cursor:pointer;white-space:nowrap";document.body.appendChild(t)}t.onclick=function(){t.remove();fn()}}
var PND=null,RTC={},RTB=0,RTS={};async function hrt(){if(RTB||!AK||!CFG||!CFG.apps)return;RTB=1;try{var ch=0;await Promise.all(CFG.apps.map(async a=>{try{var r=await fetch(a.f+"/d.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)return;var d=await r.json(),g=d.iv+"|"+(d.up||"");if(RTS[a.f]===g)return;RTS[a.f]=g;var dd=await dec(AK,d.iv,d.ct),z=JSON.stringify([dd.S||[],dd.OT||[],dd.BK||[]]);if(RTC[a.f]===undefined){RTC[a.f]=z;if(DATA[a.f]&&DATA[a.f].up===(d.up||""))return}else if(RTC[a.f]===z)return;RTC[a.f]=z;(PND=PND||{})[a.f]={S:dd.S||[],OT:dd.OT||[],BK:dd.BK||[],up:d.up||""};ch=1}catch(e){}}));
 if(ch)DTOAST(function(){Object.assign(DATA,PND);PND=null;var y=scrollY;notif();draw();if(TAB!=="h")hview();scrollTo(0,y);if(!pn.hidden)pdraw()})}finally{RTB=0}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){hrt();if(LOG){badge();draw()}}});addEventListener("focus",hrt);setInterval(()=>{if(!document.hidden)hrt()},180000);setTimeout(hrt,3000);
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.drom==="push"){hrt();setTimeout(hrt,40000);setTimeout(hrt,120000)}});
var HIDE=ls.g("hide")||false,fm=v=>Number(v||0).toFixed(2).replace(".",",").replace(/\B(?=(\d{3})+(?!\d))/g,".");
var nm=a=>a.n.replace(/^DJ /,"");
window.DROMHUB=()=>({CFG:CFG,DATA:DATA,AK:AK,nm:nm,ini:ini});
function st(a){var d=DATA[a.f];if(!d)return null;var now=Date.now(),y=a.old?null:2026,A=d.S.filter(s=>a.old||(s[19]>=37&&s[19]<=48)),v=A.reduce((x,s)=>x+(+s[15]||0),0),
 rz=A.filter(s=>{var t=HST(s)||new Date(B,s[19]-1,s[0]+1,6).getTime();return t+HDUR(s)*6e4<now}).length,
 pr=d.S.map(s=>[HST(s)||new Date(B,s[19]-1,s[0],23,59).getTime(),s]).filter(x=>x[0]>now).sort((p,q)=>p[0]-q[0])[0],
 fin=s=>(HST(s)||new Date(B,s[19]-1,s[0]+1,6).getTime())+HDUR(s)*6e4<now,vr=A.filter(fin).reduce((x,s)=>x+(+s[15]||0),0),
 nx=d.S.map(s=>[HST(s)||new Date(B,s[19]-1,s[0],23,59).getTime(),s]).filter(x=>x[0]>now&&x[0]<=now+7*864e5).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
 return{n:A.length,v:v,vr:vr,va:v-vr,rz:rz,ar:A.length-rz,nx:nx,up:d.up}}
function draw(){var L=$("list");L.innerHTML="";var ups=[],so=0,g=null;
 CFG.apps.forEach(a=>{if(!g||(a.old&&!so)){if(a.old){so=1;L.insertAdjacentHTML("beforeend",'<div class="sh">Ex-artistas</div>')}else L.insertAdjacentHTML("beforeend",'<div class="sh">Casting atual</div>');g=document.createElement("div");g.className="hg";L.appendChild(g)}
  var d=DATA[a.f];if(d&&d.up)ups.push(d.up);var nn=(LOG||[]).filter(x=>!x.r&&x.f===a.f).length;
  var el=document.createElement("div");el.className="hi"+(a.old?" gy":"");
  el.innerHTML='<a href="'+(a.url||a.f+"/")+'" target="_blank" rel="noopener" class="hph" title="Abrir app"><img alt="'+nm(a)+'" src="'+a.img+'">'+(nn?'<i class="nb">'+nn+'</i>':"")+'</a><button type="button" class="hnm">'+nm(a)+'</button>';
  if(!a.url)el.querySelector(".hph").onclick=e=>{if(e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();open(a)};el.querySelector(".hnm").onclick=()=>info(a);g.appendChild(el)});
 ups.sort((x,y)=>{var p=s=>s.replace(/(\d\d)\/(\d\d)\/(\d{4}) (.*)/,"$3$2$1 $4");return p(y)<p(x)?-1:1});
 var U=ups.length?ups[0]:window.DROMUPD||"";$("upd").textContent=U?"Dados atualizados em "+CK(U,window.DROMCHK):""}
function CK(u,c){var k=function(s){return(s||"").replace(/(\d\d)\/(\d\d)\/(\d{4}) (.*)/,"$3$2$1 $4")};return c&&k(c)>k(u)?c:u}
try{fetch("chk.json?t="+Date.now()).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.t){window.DROMCHK=j.t;if(typeof draw==="function"&&CFG)draw()}}).catch(function(){})}catch(e){}
function info(a){var s=st(a),m=$("inf"),R=v=>'<span class="nw">'+(HIDE?"R$ ••••••":"R$ "+fm(v))+"</span>";
 m.innerHTML='<div class="hif"><img alt="" src="'+a.img+'"><b>'+nm(a)+'</b>'+(a.old?'<small>ex-artista</small>':"")+(s?'<dl>'+
  '<dt>'+(a.old?"Shows no histórico":"Shows em 2026")+'</dt><dd>'+s.n+(a.old||!s.ar?"":'<br><small class="hsm">realizados '+s.rz+' · a realizar '+s.ar+'</small>')+'</dd>'+
  '<dt>'+(a.old?"Cachês no histórico":"Cachês em 2026")+'</dt><dd>'+R(s.v)+(a.old||!s.va?"":'<br><small class="hsm">realizados '+R(s.vr)+' · a realizar '+R(s.va)+'</small>')+'</dd>'+
  (a.old?"":'<dt>Próximos shows (7 dias)</dt><dd>'+(s.nx.length?s.nx.map(x=>dromLn(x,B,{hora:1})).join("<br>"):"nenhum nos próximos 7 dias")+'</dd>')+
  '</dl>':'<p>carregando…</p>')+'<div class="lob"><button class="loc">Fechar</button>'+(a.url?'<a class="loy hop" href="'+a.url+'" target="_blank" rel="noopener">Abrir app</a>':'<button class="loy hop">Abrir app</button>')+'</div></div>';
 m.hidden=false;m.onclick=e=>{if(e.target===m)m.hidden=true};m.querySelector(".loc").onclick=()=>m.hidden=true;
 var o=m.querySelector(".hop");o.onclick=()=>{m.hidden=true;if(!a.url)open(a)}}
/* ---------- abrir app dentro do hub ---------- */
function open(a){$("frn").textContent=nm(a);$("frx").href=a.f+"/";$("ifr").src=a.f+"/?h="+Date.now();$("fr").hidden=false;history.pushState({fr:1},"")}
function close(){$("fr").hidden=true;$("ifr").src="about:blank"}
$("bk").onclick=()=>{close();if(history.state&&history.state.fr)history.back()};
addEventListener("popstate",()=>{if(!$("fr").hidden)close()});
/* ---------- ícones do topo ---------- */
var SV=p=>'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+"</svg>";
function icons(){
 if($("lo"))$("lo").innerHTML=SV('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>');
 $("bell").innerHTML=SV('<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>')+"<i></i>";
 eye()}
function eye(){$("eye").innerHTML=SV('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'+(HIDE?'<path d="M4 4l16 16"/>':""));$("eye").title=HIDE?"Mostrar valores em R$":"Ocultar valores em R$"}
$("eye").onclick=()=>{HIDE=!HIDE;ls.s("hide",HIDE);eye();draw()};
if($("lo"))$("lo").onclick=()=>{var m=document.createElement("div");m.className="lom";m.innerHTML='<div><b>Sair do Hub?</b><p>Sai do Hub e dos apps dos artistas neste aparelho. Para entrar de novo será preciso digitar o PIN.</p><div class="lob"><button class="loc">Cancelar</button><button class="loy">Sair</button></div></div>';
 document.body.appendChild(m);m.querySelector(".loc").onclick=()=>m.remove();m.onclick=e=>{if(e.target===m)m.remove()};
 m.querySelector(".loy").onclick=async()=>{await kdel(["hub"].concat(CFG.apps.map(a=>a.idb)));location.reload()}};
/* ---------- notificações (todos os artistas) ---------- */
var LOG=null,NV=10,pn=$("npn");
function notif(){var now=Date.now(),snap=ls.g("snap")||{},rm=ls.g("rem")||{};LOG=ls.g("log")||[];
 CFG.apps.forEach(a=>{var d=DATA[a.f];if(!d||d.err)return;var S=d.S;
  if(snap[a.f])dromDiff(snap[a.f],S,B).forEach(x=>LOG.unshift({f:a.f,t:"["+nm(a)+"] "+x.t,b:x.b,ts:now,r:0}));snap[a.f]=S;
  0});
 LOG=LOG.slice(0,50);ls.s("snap",snap);ls.s("rem",rm);ls.s("log",LOG);badge();
 var q=LOG.filter(x=>!x.r&&x.ts===now).length;if(q){var t=document.createElement("div");t.className="ntoast";t.textContent=(q===1?"1 novidade":q+" novidades")+" — toque no sino";document.body.appendChild(t);setTimeout(()=>t.remove(),5000)}}
function DROMPQ(add){if(!("caches" in self)||!("serviceWorker" in navigator))return;navigator.serviceWorker.ready.then(r=>{var k="q"+r.scope;return caches.open("drom-push").then(c=>c.match(k).then(x=>x?x.json():[]).then(L=>{if(!L.length)return;c.delete(k);add(L)}))}).catch(()=>{})}
function DROMKQ(key,url,add){if(!key)return Promise.resolve();var b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));return fetch(url+"?t="+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>j?crypto.subtle.decrypt({name:"AES-GCM",iv:b(j.iv)},key,b(j.ct)):null).then(x=>{if(!x)return;var o=JSON.parse(new TextDecoder().decode(x));if(o.keep&&o.keep.length)add(o.keep)}).catch(()=>{})}
function hpq(){if(!LOG||!AK||!CFG)return;var seen=ls.g("kid")||[];Promise.all(CFG.apps.map(a=>DROMKQ(AK,a.f+"/st.json",K=>{K.forEach(x=>{var id=a.f+x.id;if(seen.indexOf(id)<0){seen.push(id);LOG.unshift({f:a.f,t:"["+nm(a)+"] "+x.t,b:x.b,ts:x.ts,r:0})}})}))).then(()=>{ls.s("kid",seen.slice(-200));LOG.sort((a,b)=>b.ts-a.ts);LOG=LOG.slice(0,50);ls.s("log",LOG);badge();try{draw()}catch(e){}if(!pn.hidden)pdraw()})}
document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(hpq,500)});if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.drom==="push")setTimeout(hpq,800)});setTimeout(hpq,4000);
function RDS(L,kf){try{var R=JSON.parse(localStorage.getItem("drom_rd")||"[]"),S=new Set(R),ch=0,lc=0;(L||[]).forEach(x=>{var k=kf(x);if(!k)return;if(x.r){if(!S.has(k)){S.add(k);R.push(k);ch=1}}else if(S.has(k)){x.r=1;lc=1}});if(ch)localStorage.setItem("drom_rd",JSON.stringify(R.slice(-400)));return lc}catch(e){return 0}}
function badge(){if(RDS(LOG,x=>x.f?x.f+"|"+x.t.replace(/^\[[^\]]*\] /,"")+"|"+x.b:""))ls.s("log",LOG);var n=(LOG||[]).filter(x=>!x.r).length,b=$("bell");b.querySelector("i").textContent=n?n>9?"9+":n:"";b.classList.toggle("on",n>0)}
var esc=t=>String(t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"})[c]);
function fd(ts){var d=new Date(ts),p=n=>String(n).padStart(2,"0");return p(d.getDate())+"/"+p(d.getMonth()+1)+" "+p(d.getHours())+":"+p(d.getMinutes())}
function pushOk(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window}
function pdraw(){pn.innerHTML='<div class="nh"><b>Notificações</b><button class="nx" aria-label="Fechar">✕</button></div>'+
 (LOG.length?LOG.slice(0,NV).map(x=>'<div class="ni'+(x.h?" nu":"")+'"><b>'+esc(x.t)+"</b><span>"+esc(x.b).split("\n").map(l=>l.replace(/^((?:Dom|Seg|Ter|Qua|Qui|Sex|Sáb) \d\d\/\d\d(?:\/\d{2,4})?(?: \d\d:\d\d)?|\d\d:\d\d(?:-\d\d:\d\d)?|horário a definir)/,"<b>$1</b>")).join("<br>")+"</span><em>"+fd(x.ts)+"</em></div>").join("")+(LOG.length>NV?'<button class="np nm">Ver mais antigas</button>':""):'<p class="ne">Nenhuma notificação ainda.</p>')+
 '<div class="nf">'+(window.HUBCFG?'<p class="ne">Notificações no celular: use o DROM Hub do GitHub (dromentretenimento.com/sistema).</p>':pushOk()?(Notification.permission==="granted"?'<p class="ne">✓ Notificações de todos os artistas ativadas neste aparelho.</p><button class="np nr">Reenviar inscrição</button>':Notification.permission==="denied"?'<p class="ne">As notificações estão bloqueadas para o Hub. Libere nas configurações do celular (Ajustes → Notificações) e toque abaixo.</p><button class="np">Ativar notificações</button>':'<button class="np">Ativar notificações</button>'):'<p class="ne">Para receber notificações no celular, adicione o Hub à tela de início (Safari: Compartilhar → Adicionar à Tela de Início) e abra por lá.</p>')+"</div>";
 pn.querySelector(".nx").onclick=pcls;var nm=pn.querySelector(".nm");if(nm)nm.onclick=()=>{NV=LOG.length;pdraw()};var np=pn.querySelector(".np:not(.nm)");if(np)np.onclick=np.classList.contains("nr")?()=>{ls.s("subt",0);keepSub(1);np.outerHTML='<p class="ne">✓ Inscrição reenviada.</p>'}:sub;if(!window.HUBCFG&&pushOk()&&Notification.permission==="granted")keepSub()}
function pcls(){pn.hidden=true;LOG.forEach(x=>delete x.h);ls.s("log",LOG);draw()}
$("bell").onclick=()=>{if(!LOG)return;if(pn.hidden){NV=10;LOG.forEach(x=>{x.h=!x.r;x.r=1});ls.s("log",LOG);pdraw();pn.hidden=false;badge()}else pcls()};
function u8(b){var p="=".repeat((4-b.length%4)%4),r=atob((b+p).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from(r,c=>c.charCodeAt(0))}
async function sub(){var nf=pn.querySelector(".nf");try{
 if(await Notification.requestPermission()!=="granted"){nf.insertAdjacentHTML("beforeend",'<p class="ne">Permissão negada. Libere as notificações nas configurações do navegador.</p>');return}
 var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(VAPID)});
 var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},AK,new TextEncoder().encode(JSON.stringify(s))));
 await fetch(SURL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({app:"hub",iv:b6(iv),ct:b6(ct)})});
 ls.s("subok",s.endpoint);ls.s("subt",Date.now());ls.s("subv",2);setTimeout(()=>reg.showNotification("Notificações ativadas!",{body:"Você vai receber aqui os avisos de todos os artistas.",icon:"icon-192.png",badge:"badge.png"}),1500);
 nf.innerHTML='<p class="ne">✓ Notificações ativadas neste aparelho. Os avisos começam a chegar em até 1 hora.</p>'}
 catch(e){nf.insertAdjacentHTML("beforeend",'<p class="ne">Não foi possível ativar: '+(e.message||e)+"</p>")}}

/*KEEP*/ /* inscrição que nunca precisa ser reativada (mesma lógica dos apps): recria se sumiu ou se a chave VAPID mudou, renova 1x/dia,
   reenvia ao servidor se mudou ou a cada 24 h; roda ao entrar, ao voltar ao app (máx. 1x/h) e quando o sw.js avisa (pushsubscriptionchange). */
var KB=0,KT=0;async function keepSub(force){if(KB)return;KB=1;try{if(window.HUBCFG||!pushOk()||Notification.permission!=="granted"||typeof AK==="undefined"||!AK)return;KT=Date.now();
 var reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription(),ak=u8(VAPID);
 try{var ok=s&&s.options&&s.options.applicationServerKey&&new Uint8Array(s.options.applicationServerKey);if(ok&&ok.length&&ok.join()!==ak.join()){await s.unsubscribe();s=null}}catch(e){}
 if(s&&(ls.g("subv")!==2||Date.now()-(ls.g("subt")||0)>864e5)){try{await s.unsubscribe()}catch(e){}s=null}
 if(!s){try{s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ak})}catch(e){await new Promise(r=>setTimeout(r,3000));s=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:ak})}}
 if(!force&&s.endpoint===ls.g("subok")&&Date.now()-(ls.g("subt")||0)<864e5)return;
 var iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv:iv},AK,new TextEncoder().encode(JSON.stringify(s))));
 await fetch(SURL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({app:"hub",iv:b6(iv),ct:b6(ct)})});
 ls.s("subok",s.endpoint);ls.s("subt",Date.now());ls.s("subv",2)}catch(e){ls.s("subt",0)}finally{KB=0}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&Date.now()-KT>36e5)keepSub()});
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&e.data.drom==="subchg"){ls.s("subt",0);keepSub(1)}});

/* ---------- menu inferior: Início, Agenda, Calendário (Painel e Booker ainda não habilitados) ---------- */
var TAB="h",HV="m",HM=null,HY=null,HF="P",HSD=null,MNS=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"],WD=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];
function ALL(){var r=[];CFG.apps.forEach(a=>{if(a.f==="dev/artistateste")return;/*teste fora das contas*/var d=DATA[a.f];if(d)d.S.forEach(s=>r.push([s,a]))});return r}
/*SETS: shows com vários sets (dromSeg, igual aos apps)*/
function HSG(s){var g=typeof dromSeg==="function"?dromSeg(s):null;if(!g)return null;var o=g.L[0][0]<360?1440:0,Y=B,M=s[19]-1,D=s[0];g.A=g.L.map(x=>[new Date(Y,M,D,0,x[0]+o).getTime(),new Date(Y,M,D,0,x[1]+o).getTime()]);return g}
function HST(s){var g=HSG(s);return g?g.A[0][0]:dromStart(s,B)}
function HDUR(s){var g=HSG(s);return g?g.perm:(+s[5]||0)}
function hdh(m){var h=Math.floor(m/60);m%=60;return(h?h+"h":"")+(m?(h?p2(m):m+"min"):"")}
function ini(s){return HST(s)||new Date(B,s[19]-1,s[0],23,59).getTime()}
function fim(s){var t=HST(s);return t?t+HDUR(s)*6e4:new Date(B,s[19]-1,s[0]+1,6,0).getTime()}
var p2=n=>String(n).padStart(2,"0"),hmF=s=>{var g=HSG(s);if(g)return g.L.map(x=>p2(Math.floor(x[0]/60)%24)+":"+p2(x[0]%60)+"–"+p2(Math.floor(x[1]/60)%24)+":"+p2(x[1]%60)).join(" · ")+" ("+g.L.length+" sets · "+hdh(g.set)+")";var i=s[4];if(!i||i==="a definir")return"horário a definir";if(!s[5])return i;var t=+i.slice(0,2)*60+ +i.slice(3)+s[5];return i+" – "+p2(Math.floor(t/60)%24)+":"+p2(t%60)};
function fal(ms){var m=Math.max(1,Math.ceil(ms/6e4)),h=Math.floor(m/60);m=m%60;return((h||m)===1?"Falta ":"Faltam ")+(h?h+"h"+(m?" "+m+"min":""):m+"min")}
function hcard(x){var s=x[0],a=x[1],c='<div class="cd hcd"><div class="hd"><div class="dt"><small>'+WD[new Date(B,s[19]-1,s[0]).getDay()]+"</small><b>"+s[0]+'</b></div><div class="in"><b>'+esc(s[1]||s[2]||"")+"</b><span>"+esc([s[1]?s[2]:"",s[3]].filter(Boolean).join(" · "))+"</span><span>"+hmF(s)+"</span></div></div></div>",t=HST(s),n=Date.now(),g=HSG(s),e;
 if(g){var k=g.A.find(z=>n<z[1])||g.A[g.A.length-1];t=k[0];e=k[1];var sn=g.A.indexOf(k)+1}
 if(t){e=e||fim(s);if(n>=t&&n<e)c='<div class="ag now hag"><div class="agl" data-en="'+e+'">Agora'+(g?" · set "+sn+"/"+g.A.length:"")+'</div>'+c+"</div>";else if(t>n&&t-n<=864e5)c='<div class="ag soon hag"><div class="agl" data-sx="'+(g?" · set "+sn+"/"+g.A.length:"")+'" data-st="'+t+'">'+fal(t-n)+(g?" · set "+sn+"/"+g.A.length:"")+"</div>"+c+"</div>"}
 return'<div class="hrw"><img class="hav" alt="'+nm(a)+'" title="'+nm(a)+'" src="'+a.img+'">'+c+"</div>"}
setInterval(function(){if(TAB==="h"||TAB==="t")return;var n=Date.now(),rd=0;document.querySelectorAll(".hag.soon .agl[data-st]").forEach(x=>{var a=+x.dataset.st;if(a<=n)rd=1;else x.textContent=fal(a-n)+(x.dataset.sx||"")});document.querySelectorAll(".hag.now .agl[data-en]").forEach(x=>{if(+x.dataset.en<=n)rd=1});if(rd)hview()},30000);
var curM=()=>{var n=new Date(Date.now()-216e5);return(n.getFullYear()-B)*12+n.getMonth()+1},mLab=m=>MNS[(m-1)%12]+" "+(B+Math.floor((m-1)/12)),YF=m=>B+Math.floor((m-1)/12);
var HMQ=window.matchMedia("(max-width:600px)");
function hsel(){var A=ALL(),L=[];CFG.apps.forEach(a=>{var d=DATA[a.f];if(!d)return;if(d.R)L.push(d.R[0],d.R[1]);else{d.S.forEach(s=>L.push(s[19]));(d.OT||[]).forEach(o=>L.push(o[0]));(d.BK||[]).forEach(z=>L.push(z[0]))}});var lo=Math.min(...L),hi=Math.max(...L),o="";
 if(HV==="m"){for(var m=lo;m<=hi;m++){var c=A.filter(x=>x[0][19]===m).length,n=MNS[(m-1)%12]+" "+YF(m);o+='<option value="'+m+'">'+(HMQ.matches?n.replace(/^(\S{3})\S*/,"$1"):n)+(c?" ("+c+")":"")+"</option>"}$("hms").innerHTML=o;$("hms").value=HM}
 else{for(var y=YF(lo);y<=YF(hi);y++)o+='<option value="'+y+'">'+y+"</option>";$("hms").innerHTML=o+'<option value="0">Todos</option>';$("hms").value=HY}
 document.querySelectorAll("#hbar .seg button").forEach(b=>b.classList.toggle("on",b.dataset.v===HV));document.querySelectorAll("#hpl button").forEach(b=>b.classList.toggle("on",b.dataset.f===HF))}
HMQ.addEventListener&&HMQ.addEventListener("change",()=>{if(TAB!=="h")hsel()});
function tab(t){if(t==="b"){if(window.HUBCFG){window.open("https://claude.ai/artifact/7XmTAPhYmz3Ezh434tke4Y","_blank","noopener");return}open({n:"Booker",f:"booker"});return}if(t==="p"){if(window.HUBCFG){window.open("https://claude.ai/artifact/TYWjWAjkE91sdxRcNTpDv6","_blank","noopener");return}open({n:"Painel",f:"painel"});return}TAB=t;document.querySelectorAll("#hnav button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));$("list").hidden=t!=="h";$("hv").hidden=t==="h"||t==="t";$("hbar").hidden=t==="h"||t==="t";$("hpl").hidden=t!=="a";if($("tv"))$("tv").hidden=t!=="t";
 if(HM===null){HM=curM();HY=YF(HM)}if(t!=="h"&&t!=="t"){hsel();hview()}if(t==="t"&&window.DROMHT)window.DROMHT();window.scrollTo(0,0)}
function grid(m,X,td){var y=YF(m),mo=(m-1)%12,F1=new Date(y,mo,1).getDay(),N=new Date(y,mo+1,0).getDate(),h="<h3>"+mLab(m)+'</h3><div class="cal hcal">'+["D","S","T","Q","Q","S","S"].map(x=>"<b>"+x+"</b>").join("")+"<span></span>".repeat(F1);
 for(var d=1;d<=N;d++){var c=X.filter(x=>x[0][19]===m&&x[0][0]===d).length;h+='<button type="button" data-m="'+m+'" data-d="'+d+'" class="'+(c?"hsd ":"")+(HSD&&HSD[0]===m&&HSD[1]===d?"on ":"")+(m===td[0]&&d===td[1]?"td":"")+'">'+d+(c?"<small>"+c+(c===1?" show":" shows")+"</small>":"")+"</button>"}
 h+="</div>";if(HSD&&HSD[0]===m){var sd=X.filter(x=>x[0][19]===m&&x[0][0]===HSD[1]);h+="<h3>"+WD[new Date(y,mo,HSD[1]).getDay()]+" "+p2(HSD[1])+"/"+p2(mo+1)+"</h3>"+(sd.length?sd.map(hcard).join(""):'<p class="mu">Sem shows neste dia.</p>')}return h}
function hview(){var A=ALL(),X=(HV==="m"?A.filter(x=>x[0][19]===HM):A.filter(x=>HY===0||YF(x[0][19])===HY)).sort((p,q)=>ini(p[0])-ini(q[0])),h="",n=Date.now();
 if(TAB==="a"){var l=X.filter(x=>HF==="T"||(HF==="R")===(fim(x[0])<=n)),cm=0;
  l.forEach(x=>{if(x[0][19]!==cm){cm=x[0][19];var q=l.filter(z=>z[0][19]===cm).length;h+="<h3>"+mLab(cm)+" · "+q+(q===1?" show":" shows")+"</h3>"}h+=hcard(x)});if(!l.length)h='<p class="mu">Sem shows confirmados nesse período.</p>'}
 else{var nn=new Date(Date.now()-216e5),td=[(nn.getFullYear()-B)*12+nn.getMonth()+1,nn.getDate()];if(!HSD&&HV==="m"&&HM===td[0])HSD=td.slice();
  h=HV==="m"?grid(HM,X,td):HY===0?'<p class="mu">Escolha um ano específico para ver o calendário.</p>':[...Array(12).keys()].map(i=>grid((HY-B)*12+i+1,X,td)).join("")}
 $("hvb").innerHTML=h;if(TAB==="c")$("hvb").querySelectorAll(".hcal button").forEach(b=>b.onclick=()=>{HSD=[+b.dataset.m,+b.dataset.d];hview()})}
document.querySelectorAll("#hnav button").forEach(b=>b.onclick=()=>tab(b.dataset.t));
[["b","https://claude.ai/artifact/7XmTAPhYmz3Ezh434tke4Y","booker/"],["p","https://claude.ai/artifact/TYWjWAjkE91sdxRcNTpDv6","painel/"]].forEach(function(X){var b=document.querySelector('#hnav button[data-t="'+X[0]+'"]');if(!b)return;var u=()=>window.HUBCFG?X[1]:X[2];
 b.addEventListener("mousedown",e=>{if(e.button===1)e.preventDefault()});b.addEventListener("auxclick",e=>{if(e.button===1){e.preventDefault();window.open(u(),"_blank","noopener")}});
 b.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey){e.preventDefault();e.stopImmediatePropagation();window.open(u(),"_blank","noopener")}},true)});
document.querySelectorAll("#hbar .seg button").forEach(b=>b.onclick=()=>{HV=b.dataset.v;if(HV==="y")HY=YF(HM);HSD=null;hsel();hview()});
document.querySelectorAll("#hpl button").forEach(b=>b.onclick=()=>{HF=b.dataset.f;hsel();hview()});
$("hms").onchange=()=>{if(HV==="m")HM=+$("hms").value;else HY=+$("hms").value;HSD=null;hview()};
function step(d){var o=[...$("hms").options].map(x=>+x.value),v=+$("hms").value,nv=v+d;if(o.indexOf(nv)<0)return;if(HV==="m")HM=nv;else HY=nv;HSD=null;$("hms").value=nv;hview()}
$("hpv").onclick=()=>step(-1);$("hnx").onclick=()=>step(1);$("hcu").onclick=()=>{HM=curM();HY=YF(HM);HSD=null;hsel();hview()};
if(!window.HUBCFG&&"serviceWorker" in navigator)navigator.serviceWorker.register("sw.js",{scope:"./"}).catch(()=>{});
start();
})();

/*KB*/(function(){var v=window.visualViewport;function fit(){var l=document.getElementById("lk");if(!l||!v)return;l.style.position="fixed";l.style.top=v.offsetTop+"px";l.style.height=v.height+"px";l.style.bottom="auto";l.style.inset="auto 0 auto 0";l.style.top=v.offsetTop+"px"}if(v){v.addEventListener("resize",fit);v.addEventListener("scroll",fit);fit()}document.addEventListener("focusin",function(e){if(e.target&&e.target.closest&&e.target.closest("#lk"))setTimeout(function(){fit();window.scrollTo(0,0)},60)})})();

/*SWU*/(function(){if(!("serviceWorker" in navigator))return;var had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",function(){if(had&&!sessionStorage.getItem("swr")){sessionStorage.setItem("swr","1");location.reload()}});navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update()}).catch(function(){});document.addEventListener("visibilitychange",function(){if(!document.hidden)navigator.serviceWorker.getRegistration().then(function(r){if(r)r.update()}).catch(function(){})})})();

/*LOAD*/(function(){function a(){document.body.classList.add("ld")}if(document.body)requestAnimationFrame(a);else document.addEventListener("DOMContentLoaded",a)})();
/*NLA*/(function(){var I=[[/reuni/i,"#0000FF",'<path d="M4 4.5h10.5A1.5 1.5 0 0 1 16 6v6a1.5 1.5 0 0 1-1.5 1.5H8.5L5 16.5v-3H4A1.5 1.5 0 0 1 2.5 12V6A1.5 1.5 0 0 1 4 4.5z"/><path d="M16 8.5h3.5A1.5 1.5 0 0 1 21 10v6a1.5 1.5 0 0 1-1.5 1.5H19v3l-3.5-3H11a1.5 1.5 0 0 1-1.5-1.5v-1"/>'],[/envio de equipe/i,"#0000FF",'<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.4.2 4 1.7 4.5 4.5"/>'],[/v[ií]deo de chamada/i,"#0000FF",'<rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="m15.5 10.5 5-3v9l-5-3"/>'],[/custo/i,"#FF5B1F",'<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9.5 11.5h5.5M9.5 15.5h4"/>'],[/falta 1 hora/i,"#FF5B1F",'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 1.5M9 2.5h6"/>'],[/hoje tem show/i,"#0000FF",'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="12" cy="15" r="1.6" fill="currentColor"/>'],[/semana/i,"#555555",'<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><circle cx="5" cy="6.5" r="1.3" fill="currentColor"/><circle cx="5" cy="12" r="1.3" fill="currentColor"/><circle cx="5" cy="17.5" r="1.3" fill="currentColor"/>'],[/cancel|desmarc|remov|exclu/i,"#c5221f",'<path d="M6 6l12 12M18 6L6 18"/>'],[/pag|cach|sinal|receb/i,"#0a8a07",'<path d="M16.2 7.6c-.6-1.4-2.2-2.4-4.2-2.4-2.4 0-4.1 1.3-4.1 3.2 0 4.4 8.4 2.5 8.4 7.1 0 2-1.8 3.4-4.3 3.4-2.2 0-3.8-1.1-4.4-2.7M12 2.8v18.4"/>'],[/confirm/i,"#0a8a07",'<path d="M5 12.5l4.5 4.5L19 7.5"/>'],[/alter|mud/i,"#b8860b",'<path d="M4 20h4L19 9l-4-4L4 16z"/>'],[/novo|nova/i,"#0a8a07",'<path d="M12 5v14M5 12h14"/>'],[/./,"#0000FF",'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>']];window.DROMNI=I;
var st=document.createElement("style");st.textContent=".npn .nh b{font-size:20px}.npn .nh{gap:10px}.npn .nmk{margin-left:auto;border:0;background:none;color:#0000FF;font:700 13px inherit;font-family:inherit;cursor:pointer;padding:6px}.npn .ni.na{flex-direction:row!important;gap:10px;background:#fff;border:1px solid #e2e2e2;border-radius:14px;padding:11px 12px;cursor:pointer}.npn .ni.na.nu{border:1.5px solid #0000FF;background:#fff}.npn .nic{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center}.npn .nbx{flex:1;min-width:0}.npn .ntt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.npn .ntt>b{font-size:14px}.npn .ntt em{font-style:normal;font-size:11px;color:#888;white-space:nowrap}.npn .ntt em i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#0000FF;margin-left:5px;vertical-align:1px}.npn .nbx>span{display:block;font-size:12.5px;line-height:1.4;color:#333;margin-top:2px}";document.head.appendChild(st);
function fx(ts){var m=/(\d\d)\/(\d\d) (\d\d:\d\d)/.exec(ts||"");if(!m)return ts;var n=new Date(),d=new Date(n.getFullYear(),+m[2]-1,+m[1]),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()),k=Math.round((t-d)/864e5);return k===0?m[3]:k===1?"Ontem "+m[3]:m[1]+"/"+m[2]+" "+m[3]}
function fix(p){var h=p.querySelector(".nh");if(h&&!h.querySelector(".nmk")&&p.querySelector(".ni.nu")){var b=document.createElement("button");b.className="nmk";b.type="button";b.textContent="Marcar como lidas";b.onclick=function(e){e.stopPropagation();p.querySelectorAll(".ni.nu").forEach(function(n){n.classList.remove("nu");var i=n.querySelector(".ntt em i");if(i)i.remove()});b.remove()};h.insertBefore(b,h.querySelector(".nx"))}
 p.querySelectorAll(".ni:not(.na)").forEach(function(n){var t=n.querySelector(":scope>b"),s=n.querySelector(":scope>span"),e=n.querySelector(":scope>em");if(!t||!s)return;var k=I.find(function(x){return x[0].test(t.textContent)});n.classList.add("na");n.dataset.ts=e?e.textContent:"";
  var ic=document.createElement("div");ic.className="nic";ic.style.cssText="background:"+k[1]+"1a;color:"+k[1];ic.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+k[2]+"</svg>";
  var bx=document.createElement("div");bx.className="nbx";var tt=document.createElement("div");tt.className="ntt";tt.appendChild(t);var em=document.createElement("em");em.textContent=fx(e?e.textContent:"");if(n.classList.contains("nu"))em.appendChild(document.createElement("i"));tt.appendChild(em);bx.appendChild(tt);bx.appendChild(s);if(e)e.remove();n.appendChild(ic);n.appendChild(bx)})}
function go(){var p=document.querySelector(".npn");if(!p)return setTimeout(go,300);fix(p);new MutationObserver(function(){fix(p)}).observe(p,{childList:true})}go()})();
/*HUBC*/(function(){var A=null;fetch("apps.json").then(function(r){return r.json()}).then(function(j){A=j}).catch(function(){});
function sl(t){return t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/^dj\s+/,"").trim().replace(/\s+/g,"-")}
function tsOf(t){var m=/(\d\d)\/(\d\d) (\d\d):(\d\d)/.exec(t||""),n=new Date();if(m)return new Date(n.getFullYear(),+m[2]-1,+m[1],+m[3],+m[4]).getTime();m=/(\d\d):(\d\d)/.exec(t||"");if(m)return new Date(n.getFullYear(),n.getMonth(),n.getDate()-(/Ontem/.test(t)?1:0),+m[1],+m[2]).getTime();return Date.now()}
document.addEventListener("click",function(e){var ln=e.target.closest(".npn .ni");if(!ln||e.target.closest("a,button")||!A)return;var t=(ln.querySelector("b")||{}).textContent||"",m=/^\[([^\]]+)\]/.exec(t);if(!m)return;var f=A[sl(m[1])];if(!f)return;var sp=ln.querySelector("span"),L=(sp?sp.innerText:"").split("\n").filter(Boolean),k=0;if(L.length>1&&sp){var r=sp.getBoundingClientRect();k=Math.min(L.length-1,Math.max(0,Math.floor((e.clientY-r.top)/(r.height/L.length))))}
 location.href=f+"/#abrir="+encodeURIComponent((L[k]||L.join("\n"))+"\u0001"+tsOf(ln.dataset.ts||(ln.querySelector("em")||{}).textContent))})})();
/*HUBONLY*/(function(){/* aparelho com notificações do Hub: desliga as dos apps de artista neste aparelho (evita duplicadas) */
async function run(){try{if(!("serviceWorker" in navigator))return;var L=await navigator.serviceWorker.getRegistrations(),h=L.find(r=>/\/sistema\/$/.test(r.scope));if(!h||!(await h.pushManager.getSubscription()))return;for(var r of L){if(r===h)continue;var s=await r.pushManager.getSubscription();if(s)await s.unsubscribe()}}catch(e){}}
setTimeout(run,3000);document.addEventListener("click",function(e){if(e.target.closest(".npn .np"))setTimeout(run,4000)},true)})();
