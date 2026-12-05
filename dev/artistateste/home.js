/* DROM · aba "Início": pendências v3 (tarefas, reunião, custos, cachê; cor por estado) + próximos shows. Autocontido: envolve draw() como p.js. */
(function(){
if(typeof window.draw!=="function"||typeof S==="undefined")return;
var B=2023,W=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"],TN={eq:"Envio de equipe",vc:"Vídeo de chamada",ot:"Outra tarefa",cm:"Custos do mês"};
var esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]),p2=n=>String(n).padStart(2,"0");
var dt=s=>new Date(B,s[19]-1,s[0]),emp=v=>v===null||v===undefined||v==="";
function end(s){var m=/^(\d\d):(\d\d)/.exec(s[4]||"");if(!m)return new Date(B,s[19]-1,s[0]+1,6).getTime();var h=+m[1];return new Date(B,s[19]-1,s[0]+(h<6?1:0),h,+m[2]+(+s[5]||0)).getTime()}
function pz(t){var d=new Date(t);return W[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" "+p2(d.getHours())+":"+p2(d.getMinutes())}
var st=document.createElement("style");st.textContent=
"html.th .ctl,html.th #sum{display:none!important}nav{grid-template-columns:repeat(6,1fr)!important}"+
".hm0{padding:2px 2px 16px;font-family:inherit}.hm0 h2{display:flex;align-items:center;gap:7px;font-size:12.5px;letter-spacing:.8px;text-transform:uppercase;color:#0000FF;margin:14px 4px 8px;font-weight:900;line-height:1.2}.hm0 h2 i{font-style:normal;background:#0000FF;color:#fff;border-radius:9px;padding:1px 7px;font-size:11.5px;letter-spacing:0}"+
".hc{--c:#0000FF;--k:#E8ECFF;display:flex;gap:10px;align-items:flex-start;background:#fff;color:#111;border-radius:14px;padding:10px 11px;margin:0 0 8px;box-shadow:0 2px 10px rgba(0,0,0,.09);border-left:5px solid var(--c)}"+
".hc.og{--c:#FF5B1F;--k:#FFEDE5}.hc.rd{--c:#d50000;--k:#FDE7E7}.hc .ic{flex:none;width:34px;height:34px;border-radius:50%;background:var(--k);color:var(--c);display:grid;place-items:center}.hc .ic svg{width:19px;height:19px}"+
".hc .hi{flex:1;min-width:0;padding-top:1px}.hc b{display:block;font-size:14px;font-weight:800;line-height:1.25}.hc span{display:block;font-size:12.5px;line-height:1.3;opacity:.75;margin-top:1px}"+
".hc em{display:inline-block;font-style:normal;font-weight:800;font-size:11px;line-height:1.2;border-radius:6px;padding:2px 7px;margin-top:4px;background:var(--k);color:var(--c)}.hc.rd em,.hc.og em{background:var(--c);color:#fff}"+
".hc ul{margin:5px 0 0;padding:0;list-style:none;font-size:12px;line-height:1.3}.hc li{padding:2px 0;border-top:1px dashed #ddd}.hc li u{text-decoration:none;font-weight:800;color:var(--c)}"+
".hc button{flex:none;align-self:flex-start;border:0;border-radius:10px;padding:0 11px;height:34px;font:800 13px/34px inherit;font-family:inherit;background:var(--c);color:#fff;cursor:pointer}"+
".hok{background:#fff;color:#111;border-radius:14px;padding:16px;text-align:center;box-shadow:0 2px 10px rgba(0,0,0,.09)}.hok b{display:block;font-size:15px;font-weight:800;line-height:1.3}.hok span{display:block;font-size:13px;margin-top:2px;opacity:.7}"+
".hs{background:#fff;border-radius:14px;box-shadow:0 2px 10px rgba(0,0,0,.09);overflow:hidden}.hs div{display:flex;gap:8px;align-items:baseline;padding:8px 12px;font-size:13px;line-height:1.3;color:#111;cursor:pointer;white-space:nowrap}.hs div+div{border-top:1px solid #eee}"+
".hs u{text-decoration:none;font-weight:900;color:#0000FF;flex:none;width:72px}.hs b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:700}.hs small{flex:none;font-weight:800;color:#FF5B1F;font-size:12px}"+
".h0{opacity:.7;text-align:center;padding:14px;font-size:13px}";
document.head.appendChild(st);
/* ícones: os mesmos do sino (p.js expõe a tabela em window.DROMNI); cor pelo estado do card */
var sv=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+"</svg>";
function ico(t){var I=window.DROMNI||[],k=I.find(x=>x[0].test(t));return sv(k?k[2]:'<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>')}
TN.rn="Reunião";
/* botão Início, primeiro do menu */
var nav=document.querySelector("nav");
if(nav&&!nav.querySelector('button[data-t="h"]')){var b=document.createElement("button");b.dataset.t="h";b.title="Início";b.setAttribute("aria-label","Início");
 b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.8 9.6V20h4.4v-5.6h3.6V20h4.4V9.6"/></svg>';nav.insertBefore(b,nav.firstChild)}
function tasks(){try{return window.DROMTAR?DROMTAR.list()||[]:[]}catch(e){return[]}}
function hm(t){var d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes())}
function dd(t){var d=new Date(t);return W[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)}
function sod(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime()}
/* estado: rd = atrasada, og = vence hoje, "" = normal (azul); concluída não aparece */
function cls(due,now){return due==null?"":due<now?"rd":sod(due)===sod(now)?"og":""}
function sl(s){return(s[1]||s[2]||"")+" · "+p2(s[0])+"/"+p2((s[19]-1)%12+1)}
function pend(){var now=Date.now(),o=[];
 tasks().forEach((x,i)=>{if(x.k==="rn"){var fim=x.due+(x.dur||90)*6e4;if(now>=fim)return;
   o.push({k:"rn",n:"Reunião",i:i,t:x.ti||"Reunião",e:dd(x.due)+" · "+hm(x.due)+"–"+hm(fim)+(x.ln?" · Online":x.loc?" · "+x.loc:""),c:now>=x.due?"og":sod(x.due)===sod(now)?"og":"",tag:now>=x.due?"Acontecendo agora":sod(x.due)===sod(now)?"Hoje às "+hm(x.due):"Agendada",bt:x.ln?"Entrar":"Ver",due:x.due});return}
  var c=cls(x.due,now);o.push({k:x.k,n:x.k==="ot"&&x.ti?x.ti:TN[x.k],i:i,t:x.k==="ot"&&x.ti?x.ti:TN[x.k]||"Tarefa",e:x.ev||"",c:c,L:x.k==="cm"?x.L:null,tag:x.due?(c==="rd"?"Atrasada · ":c==="og"?"Vence hoje · ":"Prazo: ")+pz(x.due):"",due:x.due})});
 var cm=tasks().some(x=>x.k==="cm");
 if(!cm)S.filter(s=>end(s)<now&&+s[17]>0&&emp(s[16])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"c",s:s,t:"Show sem custos",e:sl(s),c:"rd",tag:"Informe os custos"}));
 S.filter(s=>s[24]&&emp(s[18])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"v",s:s,t:"Cachê não informado",e:sl(s),c:"",tag:"Informe o cachê"}));
 var R={rd:0,og:1,"":2};return o.sort((a,b)=>R[a.c]-R[b.c]||(a.due||0)-(b.due||0))}
var P=[];
function card(p,j){var L=p.L&&p.L.length?"<ul>"+p.L.slice(0,8).map(s=>"<li><u>"+esc(dd(dt(s).getTime()))+"</u> "+esc(s[1]||s[2]||"Show")+"</li>").join("")+(p.L.length>8?"<li>+ "+(p.L.length-8)+" shows</li>":"")+"</ul>":"";
 return'<div class="hc'+(p.c?" "+p.c:"")+'"><div class="ic">'+ico(p.n||p.t)+'</div><div class="hi"><b>'+esc(p.t)+"</b>"+(p.e?"<span>"+esc(p.e)+"</span>":"")+(p.tag?"<em>"+esc(p.tag)+"</em>":"")+L+'</div><button type="button" data-hp="'+j+'">'+(p.bt||"Resolver")+"</button></div>"}
function html(){P=pend();var now=Date.now(),h='<div class="hm0"><h2>Pendências'+(P.length?"<i>"+P.length+"</i>":"")+"</h2>";
 h+=P.length?P.map(card).join(""):'<div class="hok"><b>Nenhuma pendência</b><span>Bons shows!</span></div>';
 var N=S.filter(s=>end(s)>=now).sort((a,b)=>dt(a)-dt(b)||String(a[4]).localeCompare(String(b[4]))).slice(0,5);
 h+="<h2>Próximos shows</h2>"+(N.length?'<div class="hs">'+N.map(s=>'<div data-hs="'+S.indexOf(s)+'"><u>'+dd(dt(s).getTime())+"</u><b>"+esc(s[1]||s[2]||"Show")+(s[1]&&s[2]&&s[1]!==s[2]?" ("+esc(s[2])+")":"")+"</b><small>"+esc(s[4]||"a definir")+"</small></div>").join("")+"</div>":'<div class="h0">Nenhum show agendado.</div>');
 return h+"</div>"}
function goShow(s){try{tab="a";view="m";MO=s[19];YR=YF(s[19]);flt="T";selD=null}catch(e){}window.draw();window.scrollTo(0,0)}
document.addEventListener("click",function(e){var b=e.target.closest("[data-hp]");if(b){var p=P[+b.dataset.hp];if(!p)return;
  if(p.i!=null){var x=tasks()[p.i];if(p.k==="rn"&&x&&x.ln){window.open(/^https?:/.test(x.ln)?x.ln:"https://"+x.ln,"_blank","noopener");return}if(x&&DROMTAR.open)DROMTAR.open(x);else{var r=document.querySelector(".tbr span");if(r)r.click()}}else goShow(p.s);return}
 var s=e.target.closest("[data-hs]");if(s)goShow(S[+s.dataset.hs])});
var d0=window.draw;window.draw=function(){d0.apply(this,arguments);var h=tab==="h";document.documentElement.classList.toggle("th",h);if(h)document.getElementById("app").innerHTML=html()};
/* tarefas chegam depois (t.js): redesenha quando a lista muda */
var sig="";setInterval(function(){var s=tasks().map(x=>x.id).join();if(s!==sig){sig=s;if(tab==="h")window.draw()}},800);
tab="h";window.draw();
})();
