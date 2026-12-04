/* DROM · DEV Artista Teste — aba "Início": pendências (tarefas, custos, cachê) + próximos shows. Autocontido: envolve draw() como p.js. */
(function(){
if(typeof window.draw!=="function"||typeof S==="undefined")return;
var B=2023,W=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"],TN={eq:"Envio de equipe",vc:"Vídeo de chamada",ot:"Outra tarefa",cm:"Custos do mês"};
var esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]),p2=n=>String(n).padStart(2,"0");
var dt=s=>new Date(B,s[19]-1,s[0]),emp=v=>v===null||v===undefined||v==="";
function end(s){var m=/^(\d\d):(\d\d)/.exec(s[4]||"");if(!m)return new Date(B,s[19]-1,s[0]+1,6).getTime();var h=+m[1];return new Date(B,s[19]-1,s[0]+(h<6?1:0),h,+m[2]+(+s[5]||0)).getTime()}
function pz(t){var d=new Date(t);return W[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" "+p2(d.getHours())+":"+p2(d.getMinutes())}
var st=document.createElement("style");st.textContent=
"html.th .ctl,html.th #sum{display:none!important}nav{grid-template-columns:repeat(6,1fr)!important}"+
".hm0{padding:4px 2px 18px;font-family:inherit}.hm0 h2{font-size:15px;letter-spacing:1px;text-transform:uppercase;color:#0000FF;margin:18px 4px 10px;font-weight:900}"+
".hc{display:flex;gap:12px;align-items:center;background:#fff;color:#111;border-radius:18px;padding:16px;margin:0 0 12px;box-shadow:0 3px 14px rgba(0,0,0,.12);border-left:8px solid #FF5B1F}"+
".hc.rd{border-left-color:#d50000}.hc.bl{border-left-color:#0000FF}.hc .hi{flex:1;min-width:0}.hc b{display:block;font-size:18px;font-weight:900;line-height:1.2}"+
".hc span{display:block;font-size:15px;opacity:.8;margin-top:3px}.hc em{display:inline-block;font-style:normal;font-weight:800;font-size:13px;border-radius:8px;padding:4px 9px;margin-top:8px;background:#FFF602;color:#111}"+
".hc.rd em{background:#d50000;color:#fff}.hc button{flex:none;border:0;border-radius:12px;padding:13px 14px;font:800 15px/1 inherit;font-family:inherit;background:#0000FF;color:#fff;cursor:pointer}.hc.rd button{background:#d50000}"+
".hok{background:#18a957;color:#fff;border-radius:22px;padding:30px 18px;text-align:center;box-shadow:0 4px 18px rgba(24,169,87,.35)}.hok i{display:block;font-style:normal;font-size:54px;line-height:1}.hok b{display:block;font-size:24px;font-weight:900;margin-top:10px}.hok span{display:block;font-size:15px;margin-top:6px;opacity:.9}"+
".hs{display:flex;gap:14px;align-items:center;background:#0000FF;color:#fff;border-radius:18px;padding:14px 16px;margin:0 0 10px;cursor:pointer}"+
".hs .hd2{flex:none;width:58px;text-align:center;background:#FFF602;color:#0000FF;border-radius:12px;padding:6px 0}.hs .hd2 small{display:block;font-size:12px;font-weight:800;text-transform:uppercase}.hs .hd2 b{display:block;font-size:24px;font-weight:900;line-height:1.05}.hs .hd2 u{display:block;text-decoration:none;font-size:11px;font-weight:700}"+
".hs .hi{flex:1;min-width:0}.hs b.e{display:block;font-size:17px;font-weight:900;line-height:1.2}.hs span{display:block;font-size:14px;opacity:.9;margin-top:2px}.hs .tm{display:inline-block;margin-top:6px;background:#FF5B1F;border-radius:8px;padding:3px 8px;font-weight:800;font-size:13px}"+
".h0{opacity:.7;text-align:center;padding:16px}";
document.head.appendChild(st);
/* botão Início, primeiro do menu */
var nav=document.querySelector("nav");
if(nav&&!nav.querySelector('button[data-t="h"]')){var b=document.createElement("button");b.dataset.t="h";b.title="Início";b.setAttribute("aria-label","Início");
 b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path class="fb" d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/></svg>';nav.insertBefore(b,nav.firstChild)}
function tasks(){try{return window.DROMTAR?DROMTAR.list()||[]:[]}catch(e){return[]}}
function pend(){var now=Date.now(),o=[];
 tasks().forEach((x,i)=>o.push({k:"t",i:i,t:x.k==="ot"&&x.ti?x.ti:TN[x.k]||"Tarefa",e:x.ev||"",d:x.due,r:x.due<now}));
 var cm=tasks().some(x=>x.k==="cm");
 if(!cm)S.filter(s=>end(s)<now&&+s[17]>0&&emp(s[16])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"c",s:s,t:"Custos do show",e:(s[1]||s[2]||"")+" · "+p2(s[0])+"/"+p2((s[19]-1)%12+1),r:1}));
 S.filter(s=>s[24]&&emp(s[18])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"v",s:s,t:"Cachê não informado",e:(s[1]||s[2]||"")+" · "+p2(s[0])+"/"+p2((s[19]-1)%12+1)}));
 return o}
var P=[];
function html(){P=pend();var now=Date.now(),h='<div class="hm0"><h2>Pendências</h2>';
 if(!P.length)h+='<div class="hok"><i>🎉</i><b>Nenhuma pendência</b><span>Está tudo em dia. Bom show!</span></div>';
 else h+=P.map((p,j)=>'<div class="hc'+(p.r?" rd":p.k==="v"?" bl":"")+'"><div class="hi"><b>'+esc(p.t)+"</b>"+(p.e?"<span>"+esc(p.e)+"</span>":"")+(p.d?"<em>"+(p.r?"Atrasada · ":"Prazo: ")+esc(pz(p.d))+"</em>":p.k==="c"?"<em>Informe os custos</em>":"")+'</div><button type="button" data-hp="'+j+'">Resolver</button></div>').join("");
 var N=S.filter(s=>end(s)>=now).sort((a,b)=>dt(a)-dt(b)||String(a[4]).localeCompare(String(b[4]))).slice(0,5);
 h+="<h2>Próximos shows</h2>"+(N.length?N.map(s=>{var d=dt(s);return'<div class="hs" data-hs="'+S.indexOf(s)+'"><div class="hd2"><small>'+W[d.getDay()]+"</small><b>"+p2(d.getDate())+"</b><u>"+p2(d.getMonth()+1)+"/"+String(d.getFullYear()).slice(2)+'</u></div><div class="hi"><b class="e">'+esc(s[1]||s[2]||"Show")+(s[1]&&s[2]&&s[1]!==s[2]?" ("+esc(s[2])+")":"")+"</b><span>"+esc(s[3]||"")+'</span><i class="tm" style="font-style:normal">'+esc(s[4]||"a definir")+"</i></div></div>"}).join(""):'<div class="h0">Nenhum show agendado.</div>');
 return h+"</div>"}
function goShow(s){try{tab="a";view="m";MO=s[19];YR=YF(s[19]);flt="T";selD=null}catch(e){}window.draw();window.scrollTo(0,0)}
document.addEventListener("click",function(e){var b=e.target.closest("[data-hp]");if(b){var p=P[+b.dataset.hp];if(!p)return;
  if(p.k==="t"){var x=tasks()[p.i];if(x&&DROMTAR.open)DROMTAR.open(x);else{var r=document.querySelector(".tbr span");if(r)r.click()}}else goShow(p.s);return}
 var s=e.target.closest("[data-hs]");if(s)goShow(S[+s.dataset.hs])});
var d0=window.draw;window.draw=function(){d0.apply(this,arguments);var h=tab==="h";document.documentElement.classList.toggle("th",h);if(h)document.getElementById("app").innerHTML=html()};
/* tarefas chegam depois (t.js): redesenha quando a lista muda */
var sig="";setInterval(function(){var s=tasks().map(x=>x.id).join();if(s!==sig){sig=s;if(tab==="h")window.draw()}},800);
tab="h";window.draw();
})();
