/* DROM · DEV Artista Teste — aba "Início": pendências v2 (tarefas, reunião, custos, cachê; cor por estado) + próximos shows. Autocontido: envolve draw() como p.js. */
(function(){
if(typeof window.draw!=="function"||typeof S==="undefined")return;
var B=2023,W=["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"],TN={eq:"Envio de equipe",vc:"Vídeo de chamada",ot:"Outra tarefa",cm:"Custos do mês"};
var esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]),p2=n=>String(n).padStart(2,"0");
var dt=s=>new Date(B,s[19]-1,s[0]),emp=v=>v===null||v===undefined||v==="";
function end(s){var m=/^(\d\d):(\d\d)/.exec(s[4]||"");if(!m)return new Date(B,s[19]-1,s[0]+1,6).getTime();var h=+m[1];return new Date(B,s[19]-1,s[0]+(h<6?1:0),h,+m[2]+(+s[5]||0)).getTime()}
function pz(t){var d=new Date(t);return W[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)+" "+p2(d.getHours())+":"+p2(d.getMinutes())}
var st=document.createElement("style");st.textContent=
"html.th .ctl,html.th #sum{display:none!important}nav{grid-template-columns:repeat(6,1fr)!important}"+
".hm0{padding:4px 2px 18px;font-family:inherit}.hm0 h2{display:flex;align-items:center;gap:8px;font-size:15px;letter-spacing:1px;text-transform:uppercase;color:#0000FF;margin:18px 4px 10px;font-weight:900}.hm0 h2 i{font-style:normal;background:#0000FF;color:#fff;border-radius:10px;padding:1px 8px;font-size:13px;letter-spacing:0}"+
".hc{--c:#0000FF;--k:#E8ECFF;display:flex;gap:12px;align-items:flex-start;background:#fff;color:#111;border-radius:16px;padding:14px;margin:0 0 10px;box-shadow:0 3px 14px rgba(0,0,0,.1);border-left:7px solid var(--c)}"+
".hc.og{--c:#FF5B1F;--k:#FFEDE5}.hc.rd{--c:#d50000;--k:#FDE7E7}.hc .ic{flex:none;width:38px;height:38px;border-radius:11px;background:var(--k);color:var(--c);display:grid;place-items:center}.hc .ic svg{width:22px;height:22px}"+
".hc .hi{flex:1;min-width:0}.hc b{display:block;font-size:16px;font-weight:900;line-height:1.2}.hc span{display:block;font-size:14px;opacity:.8;margin-top:2px}"+
".hc em{display:inline-block;font-style:normal;font-weight:800;font-size:12px;border-radius:7px;padding:3px 8px;margin-top:7px;background:var(--k);color:var(--c)}.hc.rd em,.hc.og em{background:var(--c);color:#fff}"+
".hc ul{margin:7px 0 0;padding:0;list-style:none;font-size:13px}.hc li{padding:3px 0;border-top:1px dashed #ddd}.hc li u{text-decoration:none;font-weight:800;color:var(--c)}"+
".hc button{flex:none;align-self:center;border:0;border-radius:11px;padding:11px 12px;font:800 14px/1 inherit;font-family:inherit;background:var(--c);color:#fff;cursor:pointer}"+
".hok{background:#18a957;color:#fff;border-radius:22px;padding:28px 18px;text-align:center;box-shadow:0 4px 18px rgba(24,169,87,.35)}.hok svg{width:64px;height:64px}.hok b{display:block;font-size:24px;font-weight:900;margin-top:8px}.hok span{display:block;font-size:15px;margin-top:6px;opacity:.9}"+
".hs{background:#fff;border-radius:16px;box-shadow:0 3px 14px rgba(0,0,0,.1);overflow:hidden}.hs div{display:flex;gap:8px;align-items:baseline;padding:10px 14px;font-size:14px;color:#111;cursor:pointer;white-space:nowrap}.hs div+div{border-top:1px solid #eee}"+
".hs u{text-decoration:none;font-weight:900;color:#0000FF;flex:none;width:76px}.hs b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:700}.hs small{flex:none;font-weight:800;color:#FF5B1F;font-size:13px}"+
".h0{opacity:.7;text-align:center;padding:16px}";
document.head.appendChild(st);
/* ícones próprios (SVG inline, sem emoji) */
var sv=p=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+"</svg>";
var IC={eq:sv('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14c2.4.2 4 1.7 4.5 4.5"/>'),
 vc:sv('<rect x="3" y="6" width="12.5" height="12" rx="2.5"/><path d="m15.5 10.5 5-3v9l-5-3"/>'),
 ot:sv('<rect x="4.5" y="4" width="15" height="17" rx="2.5"/><path d="M8.5 10.5h7M8.5 14.5h5"/>'),
 cm:sv('<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>'),
 c:sv('<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9.5 11.5h5.5M9.5 15.5h4"/>'),
 v:sv('<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.9-1.6-1.3-2.8-1.3-1.5 0-2.7.8-2.7 2s1.1 1.7 2.7 2.1 2.9.9 2.9 2.2-1.3 2-2.9 2c-1.3 0-2.4-.5-3-1.4M12 6v1.9M12 16.2V18"/>'),
 rn:sv('<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v3.2l2 1.3"/>')},
 OK='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#fff"/><path d="m19 33 9 9 18-19" fill="none" stroke="#18a957" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 6l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM9 44l1.4 3.4L14 49l-3.6 1.4L9 54l-1.4-3.6L4 49l3.6-1.6z" fill="#FFF602"/></svg>';
TN.rn="Reunião";
/* botão Início, primeiro do menu */
var nav=document.querySelector("nav");
if(nav&&!nav.querySelector('button[data-t="h"]')){var b=document.createElement("button");b.dataset.t="h";b.title="Início";b.setAttribute("aria-label","Início");
 b.innerHTML='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path class="fb" d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/></svg>';nav.insertBefore(b,nav.firstChild)}
function tasks(){try{return window.DROMTAR?DROMTAR.list()||[]:[]}catch(e){return[]}}
function hm(t){var d=new Date(t);return p2(d.getHours())+":"+p2(d.getMinutes())}
function dd(t){var d=new Date(t);return W[d.getDay()]+" "+p2(d.getDate())+"/"+p2(d.getMonth()+1)}
function sod(t){var d=new Date(t);d.setHours(0,0,0,0);return d.getTime()}
/* estado: rd = atrasada, og = vence hoje, "" = normal (azul); concluída não aparece */
function cls(due,now){return due==null?"":due<now?"rd":sod(due)===sod(now)?"og":""}
function sl(s){return(s[1]||s[2]||"")+" · "+p2(s[0])+"/"+p2((s[19]-1)%12+1)}
function pend(){var now=Date.now(),o=[];
 tasks().forEach((x,i)=>{if(x.k==="rn"){var fim=x.due+(x.dur||90)*6e4;if(now>=fim)return;
   o.push({k:"rn",i:i,t:x.ti||"Reunião",e:dd(x.due)+" · "+hm(x.due)+"–"+hm(fim)+(x.loc?" · "+x.loc:""),c:now>=x.due?"og":sod(x.due)===sod(now)?"og":"",tag:now>=x.due?"Acontecendo agora":sod(x.due)===sod(now)?"Hoje às "+hm(x.due):"Agendada",bt:x.ln?"Entrar":"Ver",due:x.due});return}
  var c=cls(x.due,now);o.push({k:x.k,i:i,t:x.k==="ot"&&x.ti?x.ti:TN[x.k]||"Tarefa",e:x.ev||"",c:c,L:x.k==="cm"?x.L:null,tag:x.due?(c==="rd"?"Atrasada · ":c==="og"?"Vence hoje · ":"Prazo: ")+pz(x.due):"",due:x.due})});
 var cm=tasks().some(x=>x.k==="cm");
 if(!cm)S.filter(s=>end(s)<now&&+s[17]>0&&emp(s[16])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"c",s:s,t:"Show sem custos",e:sl(s),c:"rd",tag:"Informe os custos"}));
 S.filter(s=>s[24]&&emp(s[18])).sort((a,b)=>dt(a)-dt(b)).forEach(s=>o.push({k:"v",s:s,t:"Cachê não informado",e:sl(s),c:"",tag:"Informe o cachê"}));
 var R={rd:0,og:1,"":2};return o.sort((a,b)=>R[a.c]-R[b.c]||(a.due||0)-(b.due||0))}
var P=[];
function card(p,j){var L=p.L&&p.L.length?"<ul>"+p.L.slice(0,8).map(s=>"<li><u>"+esc(dd(dt(s).getTime()))+"</u> "+esc(s[1]||s[2]||"Show")+"</li>").join("")+(p.L.length>8?"<li>+ "+(p.L.length-8)+" shows</li>":"")+"</ul>":"";
 return'<div class="hc'+(p.c?" "+p.c:"")+'"><div class="ic">'+(IC[p.k]||IC.ot)+'</div><div class="hi"><b>'+esc(p.t)+"</b>"+(p.e?"<span>"+esc(p.e)+"</span>":"")+(p.tag?"<em>"+esc(p.tag)+"</em>":"")+L+'</div><button type="button" data-hp="'+j+'">'+(p.bt||"Resolver")+"</button></div>"}
function html(){P=pend();var now=Date.now(),h='<div class="hm0"><h2>Pendências'+(P.length?"<i>"+P.length+"</i>":"")+"</h2>";
 h+=P.length?P.map(card).join(""):'<div class="hok">'+OK+"<b>Nenhuma pendência</b><span>Está tudo em dia. Bom show!</span></div>";
 var N=S.filter(s=>end(s)>=now).sort((a,b)=>dt(a)-dt(b)||String(a[4]).localeCompare(String(b[4]))).slice(0,5);
 h+="<h2>Próximos shows</h2>"+(N.length?'<div class="hs">'+N.map(s=>'<div data-hs="'+S.indexOf(s)+'"><u>'+dd(dt(s).getTime())+"</u><b>"+esc(s[1]||s[2]||"Show")+(s[1]&&s[2]&&s[1]!==s[2]?" ("+esc(s[2])+")":"")+"</b><small>"+esc(s[4]||"a definir")+"</small></div>").join("")+"</div>":'<div class="h0">Nenhum show agendado.</div>');
 return h+"</div>"}
function goShow(s){try{tab="a";view="m";MO=s[19];YR=YF(s[19]);flt="T";selD=null}catch(e){}window.draw();window.scrollTo(0,0)}
document.addEventListener("click",function(e){var b=e.target.closest("[data-hp]");if(b){var p=P[+b.dataset.hp];if(!p)return;
  if(p.i!=null){var x=tasks()[p.i];if(p.k==="rn"&&x&&x.ln){window.open(x.ln,"_blank");return}if(x&&DROMTAR.open)DROMTAR.open(x);else{var r=document.querySelector(".tbr span");if(r)r.click()}}else goShow(p.s);return}
 var s=e.target.closest("[data-hs]");if(s)goShow(S[+s.dataset.hs])});
var d0=window.draw;window.draw=function(){d0.apply(this,arguments);var h=tab==="h";document.documentElement.classList.toggle("th",h);if(h)document.getElementById("app").innerHTML=html()};
/* tarefas chegam depois (t.js): redesenha quando a lista muda */
var sig="";setInterval(function(){var s=tasks().map(x=>x.id).join();if(s!==sig){sig=s;if(tab==="h")window.draw()}},800);
tab="h";window.draw();
})();
