/* DROM Booker · calculadora de cachê (um painel só). Preço = /calc.js + tables/params.json (planilha "TABELA CACHÊS SISTEMA");
   em volta: faixa, típico (histórico do artista), composição, custos, comissão e líquido; vários artistas com equipamento dividido;
   km rodoviário da cidade do artista (cadastro) ou de Florianópolis: tabela do Painel (params.km_fln) e, se faltar, OSRM. */
(function(){
var $=function(i){return document.getElementById(i)},P=null,UP=null,S=null,LAST=null;
var CF={car:.75,ride:1.6,ridePerto:1,carGF:40,uberGF:60,food:60,hotel:200};/* mesmos custos do estudo de cachês */
var TT=[["balada","Balada"],["uni","Universitária grande"],["unip","Universitária pequena"],["particular","Particular"],["formatura","Formatura"],["casamento","Casamento"]];
var SOC={particular:1,formatura:1,casamento:1};
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function brl(v){return"R$ "+Number(Math.round(v)).toLocaleString("pt-BR")}
function r50(v){return Math.ceil(v/50-1e-9)*50}
function nrm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().trim()}
function hrs(s){var m=/^(\d+):(\d+)/.exec(s||"");return m?+m[1]+ +m[2]/60:null}
function med(a){a=a.slice().sort(function(x,y){return x-y});var n=a.length;return n?(n%2?a[(n-1)/2]:(a[n/2-1]+a[n/2])/2):null}
function load(){if(!UP)UP=new Promise(function(ok,er){if(window.DROMCALC)return ok();var s=document.createElement("script");s.src="../calc.js?t="+Date.now();s.onload=ok;s.onerror=er;document.body.appendChild(s)}).then(function(){return DROMCALC.load(window.DROMBKK,"../")}).then(function(x){P=x;return x});return UP}
var GF=["florianopolis","sao jose","palhoca","biguacu","santo amaro da imperatriz","governador celso ramos","antonio carlos","aguas mornas","sao pedro de alcantara"];
/* ---- cidade de origem: endereço do cadastro do artista; sem cadastro, Florianópolis ---- */
function home(a){var e=(BASE[a]&&BASE[a].cad&&BASE[a].cad.end)||"",m=/,\s*([^,]+?)\/([A-Z]{2})\b/.exec(e);return m?m[1].trim()+"/"+m[2]:"Florianópolis/SC"}
function isFln(c){return GF.indexOf(nrm(String(c).split("/")[0]))>=0}
/* ---- km rodoviário: tabela do Painel; senão OSRM (Nominatim + OSRM, como o Painel), guardado neste aparelho ---- */
var KC={};try{KC=JSON.parse(localStorage.getItem("bkkm")||"{}")}catch(e){}
function geo(c){var p=String(c).split("/"),q="https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&city="+encodeURIComponent(p[0].trim())+(p[1]?"&state="+encodeURIComponent(p[1].trim()):"");
 return fetch(q,{headers:{"Accept-Language":"pt-BR"}}).then(function(r){return r.json()}).then(function(g){if(!g||!g[0])throw new Error("cidade não encontrada");return[+g[0].lon,+g[0].lat]})}
function osrm(o,d){var k=nrm(o)+">"+nrm(d);if(KC[k]!=null)return Promise.resolve(KC[k]);
 return Promise.all([geo(o),geo(d)]).then(function(x){return fetch("https://router.project-osrm.org/route/v1/driving/"+x[0].join(",")+";"+x[1].join(",")+"?overview=false").then(function(r){return r.json()})})
 .then(function(j){if(j.code!=="Ok"||!j.routes||!j.routes[0])throw new Error("rota");var v=Math.round(j.routes[0].distance/5000)*5;KC[k]=v;try{localStorage.setItem("bkkm",JSON.stringify(KC))}catch(e){}return v})}
function kmFor(a,cid){var o=home(a);if(!cid)return Promise.resolve({km:0,src:"sem cidade"});
 if(isFln(o)){if(isFln(cid)){var k0=DROMCALC.km(P,cid);return Promise.resolve({km:k0==null?0:k0,src:"de Florianópolis"})}
  var k=DROMCALC.km(P,cid);if(k!=null)return Promise.resolve({km:k,src:"rodoviário de Florianópolis"});
  return osrm("Florianópolis/SC",cid).then(function(v){return{km:v,src:"rodoviário de Florianópolis (OSRM)"}},function(){return{km:null,src:"cidade sem km: informe"}})}
 if(nrm(o.split("/")[0])===nrm(String(cid).split("/")[0]))return Promise.resolve({km:0,src:"cidade do artista"});
 return osrm(o,cid).then(function(v){return{km:v,src:"rodoviário de "+o.split("/")[0]+" (cidade do artista)"}},function(){var k=DROMCALC.km(P,cid);return{km:k,src:k==null?"cidade sem km: informe":"de Florianópolis (rota da cidade do artista indisponível)"}})}
/* ---- típico: mediana do que o artista fechou nos últimos 18 meses, mesmo tipo, região e duração ---- */
function reg(km){return km==null?null:km<=40?"gf":km<=250?"int":"via"}
function grp(t){return t==="unip"?"uni":t}
function tipico(a,t,km,d){var lim=new Date(Date.now()-548*864e5).toISOString().slice(0,10),g=grp(t),rg=reg(km),V=[];
 (BASE[a]&&BASE[a].p||[]).forEach(function(p){if(!/confirmado|realizado/i.test(p.st||"")||!(p.dt>=lim)||/DROM/i.test(p.ev||""))return;var v=+p.cach;if(!v)return;
  if(grp(DROMCALC.tipo(p.cat))!==g)return;var k=DROMCALC.km(P,p.cid);if(k==null&&isFln(p.cid||""))k=0;if(reg(k)!==rg)return;var h=hrs(p.dur);if(h!=null&&Math.abs(h-d)>.6)return;V.push(v)});
 return V.length>=3?{v:r50(med(V)),n:V.length}:{v:null,n:V.length}}
/* ---- custos do artista (estimativa do estudo) ---- */
function trans(a,km){var md=(P.art[a]&&P.art[a].transp)||"motorista";
 if(km<=40)return md==="carro"?{v:CF.carGF,m:"carro próprio (local)"}:{v:CF.uberGF,m:"Uber ida e volta"};
 if(km>=(P.r.aviao_km||600))return{v:150,m:"avião (passagem do contratante) + R$ 150 terrestre"};
 if(md==="carro")return{v:km*2*CF.car,m:"carro próprio, "+km*2+" km"};
 return km<=60?{v:km*2*CF.ridePerto+40,m:"Uber/99"}:{v:Math.max(300,km*2*CF.ride),m:"motorista, "+km*2+" km"}}
/* ---- comissão (PARÂMETROS dos contratos) ---- */
function com(a,b,l,t,d){var A=P.art[a]||{},mn=(d>=2||t==="uni"||t==="unip")?(A.min2||A.min||0):(A.min||0),thr=A.thr30||1500;
 if(a==="Cadu Vieira"){if(b<450)return{v:50,r:"R$ 50 fixos (bruto abaixo de R$ 450)"};var p=l>=1000?.3:.2;return{v:l*p,r:(p*100)+"% do líquido"+(p>.2?" (líquido ≥ R$ 1.000)":"")}}
 if(b<mn)return{v:0,r:"abaixo do mínimo ("+brl(mn)+"): a combinar"};var q=l>=thr?.3:.2;return{v:l*q,r:(q*100)+"% do líquido"+(q>.2?" (líquido ≥ "+brl(thr)+")":"")}}
/* comissão já definida na proposta (% do líquido ou valor fixo em R$) vale para o artista da proposta */
function comPr(c,l){return c.u==="R$"?{v:c.n,r:brl(c.n)+" fixos (da proposta)"}:{v:l*c.n/100,r:String(c.n).replace(".",",")+"% do líquido (da proposta)"}}
/* ---- um artista ---- */
function one(a,o,nEq){var y=o.y==="auto"?DROMCALC.ano({dt:o.dt}):+o.y,x=DROMCALC.calc(P,{a:a,t:o.t,km:o.km||0,d:o.d,esp:o.esp,dt:y+"-06-01",loc:o.loc});
 if(x.v==null)return{a:a,err:x.nt.join(" · ")};
 var ppl=Math.max(1,o.ppl),hot=o.h==="a"?CF.hotel*ppl:0,food=(o.km||0)>=200?CF.food*ppl:0,eqv=o.eq==="levar"&&(P.art[a]&&P.art[a].eqp)?Math.round(P.art[a].eqp/(nEq||1)/5)*5:0,
  tb=y===2027?x.v27:x.v26,ideal=r50(tb+hot+eqv),tr=trans(a,o.km||0),cust=Math.round(tr.v/10)*10+food+hot+eqv,
  A=P.art[a]||{},mn=(o.d>=2||o.t==="uni"||o.t==="unip")?(A.min2||A.min||0):(A.min||0),tp=tipico(a,o.t,o.km,o.d),
  fx=(o.km||0)<=40&&!SOC[o.t],lo=Math.max(mn,r50(ideal*.9),y===2027?r50(x.v26+hot+eqv):0),hi=fx?ideal:r50(ideal*1.1);
 if(lo>ideal)lo=ideal;var liq=ideal-cust,cm=a===o.pa&&o.pc?comPr(o.pc,liq):com(a,ideal,liq,o.t,o.d);
 return{a:a,y:y,x:x,tb:tb,hot:hot,food:food,eqv:eqv,tr:tr,cust:cust,ideal:ideal,lo:lo,hi:hi,tp:tp,cm:cm,liq:liq,art:liq-cm.v,fx:fx}}
/* ---- interface ---- */
var ARTS=function(){return(P&&P.artists||[]).filter(function(a){return BASE[a]})};
function shell(){var c=$("calcp");if(!c||$("kc"))return;var on=true;try{on=localStorage.getItem("bkdev_calc")!=="0"}catch(e){}
 c.innerHTML='<div class="kch"><h2>Calculadora de cachê</h2><button id="kct" type="button">'+(on?"Ocultar":"Mostrar")+'</button></div><div id="kc"'+(on?"":" hidden")+'><p class="kmu">Carregando…</p></div>';
 $("kct").onclick=function(){var h=!$("kc").hidden;$("kc").hidden=h;this.textContent=h?"Mostrar":"Ocultar";try{localStorage.setItem("bkdev_calc",h?"0":"1")}catch(e){}}}
function seg(id,opts,v){return'<div class="kseg" id="'+id+'">'+opts.map(function(o){return'<button type="button" data-v="'+o[0]+'"'+(String(o[0])===String(v)?' class="on"':"")+">"+o[1]+"</button>"}).join("")+"</div>"}
function form(){var o=S,k=$("kc");
 k.innerHTML='<div class="kf">'
  +'<div class="kr"><span class="kl">Artistas</span><div class="kchips" id="ka">'+ARTS().map(function(a){return'<button type="button" data-a="'+esc(a)+'"'+(o.arts.indexOf(a)>=0?' class="on"':"")+">"+esc(a)+"</button>"}).join("")+"</div></div>"
  +'<div class="kr"><span class="kl">Ano</span>'+seg("ky",[["2026","2026"],["2027","2027"]],o.y==="auto"?String(DROMCALC.ano({dt:o.dt})):o.y)/* sem "Pela data": o ano da data do show vem marcado */+"</div>"
  +'<div class="kg"><label>Tipo<select id="kt">'+TT.map(function(t){return'<option value="'+t[0]+'"'+(t[0]===o.t?" selected":"")+">"+t[1]+"</option>"}).join("")+'</select></label>'
  +'<label>Duração (h)<input id="kd" type="number" min="0.5" step="0.5" value="'+o.d+'"></label>'
  +'<label class="kw">Cidade<input id="kci" value="'+esc(o.cid)+'" placeholder="Cidade/UF"></label>'
  +'<label>km (ida)<input id="kk" type="number" min="0" step="5" value="'+(o.km==null?"":o.km)+'"></label>'
  +'<label>Pessoas<input id="kp" type="number" min="1" step="1" value="'+o.ppl+'" title="artista + produção"></label>'
  +(o.arts.indexOf("Cadu Vieira")>=0?'<label>Espera (h)<input id="ke" type="number" min="0" step="0.5" value="'+o.esp+'" title="Cadu: horas no evento sem tocar"></label>':"")
  +'</div><p class="kmu" id="ksrc"></p>'
  +'<div class="kr"><span class="kl">Hotel</span>'+seg("kh",[["n","Sem hotel"],["c","Contratante"],["a","Incluso"]],o.h)+"</div>"
  +'<div class="kr"><span class="kl">Equipamento</span>'+seg("kq",[["casa","Da casa"],["levar","Artista leva"]],o.eq)+"</div>"
  +'</div><div id="kout"></div>';
 k.querySelectorAll(".kseg").forEach(function(g){g.onclick=function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.v;if(g.id==="ky")S.y=v;if(g.id==="kh")S.h=v;if(g.id==="kq")S.eq=v;g.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});run()}});
 $("ka").onclick=function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,i=S.arts.indexOf(a);if(i>=0){if(S.arts.length>1)S.arts.splice(i,1)}else S.arts.push(a);form();dist()};
 $("kt").onchange=function(){S.t=this.value;run()};$("kd").oninput=function(){S.d=Math.max(.5,+this.value||1);run()};$("kp").oninput=function(){S.ppl=Math.max(1,+this.value||1);run()};
 if($("ke"))$("ke").oninput=function(){S.esp=Math.max(0,+this.value||0);run()};
 $("kk").oninput=function(){S.km=this.value===""?null:Math.max(0,+this.value);S.kmm=1;S.src="informado";hint();run()};
 $("kci").onchange=function(){S.cid=this.value.trim();S.kmm=0;dist()};hint()}
function hint(){var e=$("ksrc");if(e)e.textContent=S.km==null?"Cidade sem km na tabela: informe o km.":"km "+S.src+(S.arts.length>1||!isFln(home(S.arts[0]))?" · origem: "+home(S.arts[0]).split("/")[0]:"")}
function dist(){if(S.kmm){run();return}var t=++S.tk;$("ksrc").textContent="Calculando distância…";
 kmFor(S.arts[0],S.cid).then(function(r){if(t!==S.tk)return;S.km=r.km;S.src=r.src;var i=$("kk");if(i)i.value=r.km==null?"":r.km;if(S.h0==null&&r.km!=null)S.h=r.km>=200?"c":"n";hint();run()})}
function row(l,v,c){return'<div class="kl2'+(c?" "+c:"")+'"><span>'+l+"</span><b>"+v+"</b></div>"}
function run(){var o=S,out=$("kout");if(!out)return;if(o.km==null){out.innerHTML="";return}
 var R=o.arts.map(function(a){return one(a,o,o.arts.length>1?Math.max(1,o.arts.length):1)});
 var h=R.map(function(r){if(r.err)return'<div class="kcard"><b>'+esc(r.a)+"</b><p class=\"kmu\">"+esc(r.err)+"</p></div>";
  return'<div class="kcard">'+(o.arts.length>1?'<div class="knm">'+esc(r.a)+"</div>":"")
   +'<div class="kbig"><div><small>Ideal '+r.y+'</small><b>'+brl(r.ideal)+'</b></div><button type="button" class="kins" data-v="'+r.ideal+'">Inserir na proposta</button></div>'
   +'<div class="ktr"><span>Faixa <b>'+(r.lo===r.hi?brl(r.lo):brl(r.lo)+" – "+brl(r.hi))+"</b></span><span>Típico <b>"+(r.tp.v?brl(r.tp.v):"—")+"</b> <i>"+(r.tp.v?r.tp.n+" fechados":"histórico insuficiente ("+r.tp.n+")")+"</i></span>"
   +"<span>"+(r.y===2027?"2026 seria <b>"+brl(r.x.v26)+"</b>":"2027 será <b>"+brl(r.x.v27)+"</b>")+"</span></div>"
   +'<div class="ksec">Composição</div>'+row("Tabela "+r.y+(o.km>40?" (deslocamento incluso)":""),brl(r.tb))+(r.hot?row("Hotel incluso ("+o.ppl+" × "+brl(CF.hotel)+")","+ "+brl(r.hot)):"")+(r.eqv?row("Aluguel de equipamento"+(o.arts.length>1?" (dividido por "+o.arts.length+")":""),"+ "+brl(r.eqv)):"")+row("Proposta (arredondada)",brl(r.ideal),"kt")
   +'<div class="ksec">Custos do artista (estimativa)</div>'+row("Transporte: "+esc(r.tr.m),"− "+brl(Math.round(r.tr.v/10)*10))+(r.food?row("Alimentação ("+o.ppl+")","− "+brl(r.food)):"")+(r.hot?row("Hotel","− "+brl(r.hot)):"")+(r.eqv?row("Equipamento","− "+brl(r.eqv)):"")
   +row("Líquido",brl(r.liq),"kt")+row("Comissão DROM: "+esc(r.cm.r),"− "+brl(r.cm.v))+row("Artista recebe",brl(r.art),"kt ka")
   +'<p class="kmu">'+esc(r.x.nt.filter(function(x){return!/^ano pela/.test(x)}).join(" · "))+(r.fx?" · Grande Floripa, balada/universitária: faixa = valor de tabela":"")+(o.h==="c"?" · hotel pedido ao contratante":"")+"</p></div>"}).join("");
 if(R.length>1){var tot=0,ok=R.every(function(r){return!r.err});if(ok){R.forEach(function(r){tot+=r.ideal});h+='<div class="kcard kpk"><div class="kbig"><div><small>Pacote com '+R.length+' artistas</small><b>'+brl(tot)+'</b></div></div><p class="kmu">'+(o.eq==="levar"?"Equipamento levado uma vez e dividido entre os artistas. ":"")+"Cada valor acima já é o do artista no pacote; o botão Inserir põe só o valor daquele artista.</p></div>"}}
 out.innerHTML=h;out.querySelectorAll(".kins").forEach(function(b){b.onclick=function(){if(window.BKINS)BKINS(+b.dataset.v)}})}
var CSS=document.createElement("style");CSS.textContent=
 "#calcp .kch{display:flex;align-items:center;justify-content:space-between;gap:8px}#calcp .kch h2{margin:0}#calcp .kch button{height:30px;border-radius:15px;border:1.5px solid #FF5B1F;background:#fff;color:#c2410c;font-weight:700;padding:0 12px;cursor:pointer}"
 +"#kc{margin-top:10px;font-size:13.5px}.kmu{color:#6b6b6b;font-size:12px;margin:4px 0;line-height:1.35}.kr{display:flex;flex-direction:column;gap:4px;margin:0 0 8px}.kl{font-size:12px;font-weight:700;color:#444}"
 +".kchips,.kseg{display:flex;flex-wrap:wrap;gap:4px}.kchips button,.kseg button{height:30px;padding:0 10px;border-radius:15px;border:1.5px solid #ffd2bf;background:#fff;color:#333;font:600 12.5px/1 inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center}"
 +".kchips button.on,.kseg button.on{background:#FF5B1F;border-color:#FF5B1F;color:#0a0a0a}.kseg button{flex:1 1 0;min-width:0}"
 +".kg{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px;margin:0 0 2px}.kg label{display:flex;flex-direction:column;gap:3px;font-size:12px;font-weight:700;color:#444;min-width:0}.kg .kw{grid-column:1/-1}"
 +".kg input,.kg select{height:34px;border:1.5px solid #e6e6e6;border-radius:8px;padding:0 8px;font:500 14px/1 inherit;min-width:0;width:100%;box-sizing:border-box;background:#fff}.kg input:focus,.kg select:focus{outline:0;border-color:#FF5B1F}"
 +".kcard{border:1.5px solid #ffd2bf;border-radius:12px;padding:10px 12px;margin:10px 0 0;background:#fff}.knm{font-weight:800;font-size:14px;margin:0 0 4px}"
 +".kbig{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.kbig small{display:block;font-size:11.5px;color:#6b6b6b;font-weight:700}.kbig b{font-size:24px;font-weight:800;color:#0a0a0a;white-space:nowrap}"
 +".kins{height:34px;border-radius:17px;border:0;background:#FF5B1F;color:#0a0a0a;font:700 13px/1 inherit;padding:0 14px;cursor:pointer;display:inline-flex;align-items:center}"
 +".ktr{display:flex;flex-direction:column;gap:2px;margin:6px 0 2px;font-size:12.5px}.ktr i{font-style:normal;color:#6b6b6b;font-size:11.5px}.ktr b{white-space:nowrap}"
 +".ksec{font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#c2410c;margin:10px 0 2px}.kl2{display:flex;justify-content:space-between;gap:10px;padding:2px 0;font-size:12.5px}.kl2 b{white-space:nowrap;font-weight:600}"
 +".kl2.kt{border-top:1px solid #f0e2dc;margin-top:2px;padding-top:4px}.kl2.kt b{font-weight:800}.kl2.ka b{color:#c2410c}.kpk{background:#fff6f2}";
document.head.appendChild(CSS);
function init(r,a){shell();var d=/^\d{4}-\d\d-\d\d/.test(String(r.dt||""))?String(r.dt).slice(0,10):"",pr=parseInt(r.prod,10),hp=nrm(r.hosp),eq=nrm(r.eq);
 S={arts:[a],y:"auto",dt:d,t:DROMCALC.tipo(r.cat||""),d:hrs(r.dur)||1,cid:r.cid||"",km:null,kmm:0,src:"",loc:r.loc||"",ppl:1+(isNaN(pr)?0:pr),esp:0,tk:0,
  pa:a,pc:(function(c){return c&&c.n>0?c:null})(typeof comP==="function"?comP(r.com):null),h:hp==="contratante"?"c":hp==="artista"?"a":"n",h0:hp==="contratante"||hp==="artista"||hp==="nao"?1:null,eq:eq==="levar"?"levar":"casa"};
 if(P.artists.indexOf(a)<0)S.arts=["Cenoura"];form();dist()}
window.BKCALC={open:function(r,a){if(!r)return;shell();LAST=r;load().then(function(){if(LAST===r)init(r,a)}).catch(function(e){var k=$("kc");if(k)k.innerHTML='<p class="kmu">Calculadora indisponível ('+esc(e&&e.message||e)+").</p>"})}};
})();
