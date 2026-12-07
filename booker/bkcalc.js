/* DROM Booker · calculadora de cachê (um painel só). Opções do estudo de cachês restauradas: meio de transporte, quem paga o deslocamento,
   passagem no cachê, hotel e quem paga, equipe e custo de equipe, dividir logística, equipamento de uso comum e compartilhado, desconto.
   Pré-preenchida pela proposta (data, tipo, duração/sets, local, cidade, equipe, hospedagem, deslocamento, equipamento, espera do Cadu). Preço = /calc.js + tables/params.json (planilha "TABELA CACHÊS SISTEMA");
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
/* comissão padrão da proposta (Booker): mesma regra, em {u,n}; null = abaixo do mínimo ou sem cachê */
window.BKCOMDEF=function(a,r){return load().then(function(){var b=num(r.cach),l=r.liq!==undefined&&r.liq!==""?num(r.liq):b-num(r.desp),t=DROMCALC.tipo(r.cat||""),d=hrs(r.dur)||1,A=P.art[a];
 if(/universit/.test(nrm(r.loc))&&t==="balada")t="uni";if(!(b>0)||!A&&a!=="Cadu Vieira")return null;
 if(a==="Cadu Vieira")return b<450?{u:"R$",n:50}:{u:"%",n:l>=1000?.3:.2};
 var mn=(d>=2||t==="uni"||t==="unip")?(A.min2||A.min||0):(A.min||0);if(b<mn)return null;return{u:"%",n:l>=(A.thr30||1500)?.3:.2}})};
/* comissão já definida na proposta (% do líquido ou valor fixo em R$) vale para o artista da proposta */
function comPr(c,l){return c.u==="R$"?{v:c.n,r:brl(c.n)+" fixos (da proposta)"}:{v:l*c.n/100,r:String(c.n).replace(".",",")+"% do líquido (da proposta)"}}
/* ---- transporte por meio escolhido (regras do estudo de cachês: Padrão = perfil do artista; carro sem carro próprio = aluguel R$ 150) ---- */
CF.bus=.30;CF.alug=150;CF.terr=150;
function trM(a,km,m){var own=(P.art[a]&&P.art[a].transp)==="carro"?"car":"ride",p=m==="car"?"car":m==="uber"?"ride":own;
 if(km<=40)return p==="car"?{v:CF.carGF,m:"carro próprio (local)"}:{v:CF.uberGF,m:"Uber ida e volta"};
 if(m==="bus")return{v:km*2*CF.bus+80,m:"ônibus"};
 if(p==="car"){var al=own!=="car"?CF.alug:0;return{v:km*2*CF.car+al,m:(al?"carro alugado, ":"carro próprio, ")+km*2+" km"}}
 return km<=60?{v:km*2*CF.ridePerto+40,m:"Uber/99/Táxi"}:{v:Math.max(300,km*2*CF.ride),m:(m==="uber"?"Uber/99/Táxi, ":"motorista, ")+km*2+" km"}}
function r10(v){return Math.round(v/10)*10}
var TM=[["","Padrão"],["car","Carro"],["uber","Uber/99"],["bus","Ônibus"],["air","Avião"]];
function mini(a,o){var A=P.art[a]||{};return(o.d>=2||o.t==="uni"||o.t==="unip")?(A.min2||A.min||0):(A.min||0)}
/* ---- um artista: tabela (deslocamento padrão incluso) + diferença do meio/quem paga + hotel pago pelo artista + equipamento + custo de equipe − desconto ---- */
/* 600 a 1100 km: o vendedor escolhe (Carro/Ônibus = tabela rodoviária; Avião = regra do avião); acima de 1100 km só avião */
function band(km){return km>=(P.r.aviao_km||600)&&km<=(P.r.aviao_km_max||1100)}
function one(a,o,C){var y=+o.y,x=DROMCALC.calc(P,{a:a,t:o.t,km:o.km||0,d:o.d,esp:o.esp,dt:y+"-06-01",loc:o.loc,air:o.tm==="air"});
 if(x.v==null)return{a:a,err:x.nt.join(" · ")};
 var km=o.km||0,gf=km<=40,air=!gf&&o.tm==="air",ppl=1+Math.max(0,o.eqp),tb=y===2027?x.v27:x.v26,
  def=trM(a,km,""),tr;
 if(x.modo==="aviao")def={v:CF.terr,m:"avião (passagem do contratante) + R$ 150 terrestre"};
 if(air)tr={v:CF.terr+(o.tp==="a"?o.pass:0),m:"avião: "+(o.tp==="a"&&o.pass?"passagem no cachê ("+brl(o.pass)+")":"passagem do contratante")+" + R$ 150 terrestre"};
 else if(C.share!=null)tr={v:C.share,m:"logística dividida ("+C.shm+")"};
 else tr=trM(a,km,o.tm);
 if(o.tp==="c"&&!air)tr={v:0,m:"deslocamento pago pelo contratante"};
 var trv=r10(tr.v),adj=gf?0:trv-r10(def.v),hs=!gf&&o.hs,hot=hs&&o.hp==="a"?CF.hotel*ppl:0,food=km>=200?CF.food*ppl:0,
  eqv=o.eqc==="0"?Math.round(((C.seq?C.seq(a):(P.art[a]&&P.art[a].eqp)||0))/5)*5:0,ex=Math.max(0,o.ex||0),
  ext=adj+hot+eqv+ex,base=r50(tb+ext),disc=o.dsc?Math.max(0,C.dv||0):0,ideal=Math.max(0,base-disc),cust=trv+food+hot+eqv+ex,
  mn=mini(a,o),tp=tipico(a,o.t,o.km,o.d),fx=gf&&!SOC[o.t]&&!disc,
  lo=Math.max(mn,r50(ideal*.9),y===2027?r50(x.v26+ext)-disc:0),hi=fx?ideal:r50(ideal*1.1);
 if(lo>ideal)lo=ideal;var liq=ideal-cust,cm=a===o.pa&&o.pc?comPr(o.pc,liq):com(a,ideal,liq,o.t,o.d);
 return{a:a,y:y,x:x,tb:tb,adj:adj,def:def,hot:hot,food:food,eqv:eqv,ex:ex,tr:tr,trv:trv,cust:cust,base:base,disc:disc,ideal:ideal,lo:lo,hi:hi,tp:tp,cm:cm,liq:liq,art:liq-cm.v,fx:fx,ppl:ppl,hs:hs,gf:gf,air:air}}
/* ---- interface ---- */
var ARTS=function(){return(P&&P.artists||[]).filter(function(a){return BASE[a]})};
function shell(){var c=$("calcp");if(!c||$("kc"))return;var on=true;try{on=localStorage.getItem("bkdev_calc")!=="0"}catch(e){}
 c.innerHTML='<div class="kch"><h2>Calculadora de cachê</h2><button id="kct" type="button">'+(on?"Ocultar":"Mostrar")+'</button></div><div id="kc"'+(on?"":" hidden")+'><p class="kmu">Carregando…</p></div>';
 $("kct").onclick=function(){var h=!$("kc").hidden;$("kc").hidden=h;this.textContent=h?"Mostrar":"Ocultar";try{localStorage.setItem("bkdev_calc",h?"0":"1")}catch(e){}}}
function seg(id,opts,v){return'<div class="kseg" id="'+id+'">'+opts.map(function(o){return'<button type="button" data-v="'+o[0]+'"'+(String(o[0])===String(v)?' class="on"':"")+">"+o[1]+"</button>"}).join("")+"</div>"}
function sw(id,t,on){return'<label class="ksw" id="w'+id+'"><input type="checkbox" id="'+id+'"'+(on?" checked":"")+"><span>"+t+"</span></label>"}
var ICR='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>';
function form(){var o=S,k=$("kc");
 k.innerHTML='<div class="kf">'
  +'<div class="kpf"><span class="kmu" id="kpfm">'+esc(o.pfm||"")+'</span><button type="button" id="kpf" title="Ler de novo os campos da proposta">'+ICR+'Puxar da proposta</button></div>'
  +'<div class="kr"><span class="kl">Artistas</span><div class="kchips" id="ka">'+ARTS().map(function(a){return'<button type="button" data-a="'+esc(a)+'"'+(o.arts.indexOf(a)>=0?' class="on"':"")+">"+esc(a)+"</button>"}).join("")+"</div></div>"
  +'<div class="kr"><span class="kl">Ano</span>'+seg("ky",[["2026","2026"],["2027","2027"]],o.y)+"</div>"
  +'<div class="kg"><label>Tipo<select id="kt">'+TT.map(function(t){return'<option value="'+t[0]+'"'+(t[0]===o.t?" selected":"")+">"+t[1]+"</option>"}).join("")+'</select></label>'
  +'<label>Data do show<input id="kdt" type="date" value="'+esc(o.dt)+'"></label>'
  +'<label>Duração (h)<input id="kd" type="number" min="0.5" step="0.5" value="'+o.d+'"></label>'
  +'<label>Equipe<input id="kp" type="number" min="0" step="1" value="'+o.eqp+'" title="Pessoas além do artista (0 = sem equipe)"></label>'
  +'<label class="kw">Local (casa)<input id="klo" value="'+esc(o.loc)+'" placeholder="Nome da casa"></label>'
  +'<label>Cidade<input id="kci" value="'+esc(o.cid)+'" placeholder="Cidade/UF"></label>'
  +'<label>km (ida)<input id="kk" type="number" min="0" step="5" value="'+(o.km==null?"":o.km)+'"></label>'
  +'<label id="wkx">Custo de equipe (R$)<input id="kx" type="number" min="0" step="50" value="'+(o.ex||0)+'"></label>'
  +'<label id="wke">Espera (h)<input id="ke" type="number" min="0" step="0.5" value="'+o.esp+'" title="Cadu: horas no evento sem tocar"></label>'
  +'</div><p class="kmu" id="ksrc"></p>'
  +'<div class="ksec">Deslocamento</div>'
  +'<div class="kr"><span class="kl">Meio de transporte</span>'+seg("ktm",TM,o.tm)+'</div>'
  +'<div class="kr"><span class="kl">Quem paga o deslocamento</span>'+seg("ktp",[["a","Artista (no cachê)"],["c","Contratante"]],o.tp)+'</div>'
  +'<div class="kg" id="wkpa"><label class="kw">Passagem no cachê (R$)<input id="kpa" type="number" min="0" step="50" value="'+(o.pass||"")+'" placeholder="vazio = contratante paga a passagem"></label></div>'
  +sw("ksh","Dividir logística entre os artistas",o.share)
  +'<div id="whs"><div class="ksec">Hospedagem</div><div class="k2"><div class="kr"><span class="kl">Hotel?</span>'+seg("khs",[["1","Sim"],["0","Não"]],o.hs?"1":"0")+'</div>'
  +'<div class="kr" id="wkhp"><span class="kl">Quem paga o hotel</span>'+seg("khp",[["c","Contratante"],["a","Artista (no cachê)"]],o.hp)+'</div></div></div>'
  +'<div class="ksec">Equipamento</div><div class="kr"><span class="kl">Equipamento de uso comum no evento?</span>'+seg("keq",[["1","Sim (da casa)"],["0","Não (artista leva)"]],o.eqc)+'</div>'
  +'<p class="kmu" id="keqh"></p>'+sw("kse","Compartilhar equipamento entre os artistas",o.seq)
  +'<div class="ksec">Desconto</div><div class="kdc">'+sw("kdc","Dar desconto",o.dsc)+'<label id="wkdv">R$<input id="kdv" type="number" min="0" step="10" value="'+(o.dv||"")+'"><span class="kmu" id="kdpa"> por artista</span></label></div>'
  +'</div><div id="kout"></div>';
 var SG={ky:"y",ktm:"tm",ktp:"tp",khs:"hs",khp:"hp",keq:"eqc"};
 k.querySelectorAll(".kseg").forEach(function(g){g.onclick=function(e){var b=e.target.closest("button");if(!b)return;var v=b.dataset.v,f=SG[g.id];if(!f)return;
  if(f==="hs"){S.hs=v==="1";S.hsm=1}else S[f]=v;if(f==="tm"){S.tmm=v===""&&band(S.km||0)?0:1;if(!S.tpm)S.tp=v==="air"?"c":"a"}if(f==="tp")S.tpm=1;if(f==="hp")S.hsm=1;if(f==="eqc")S.eqm=1;
  g.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)});run()}});
 $("ka").onclick=function(e){var b=e.target.closest("button");if(!b)return;var a=b.dataset.a,i=S.arts.indexOf(a);if(i>=0){if(S.arts.length>1)S.arts.splice(i,1)}else S.arts.push(a);form();dist()};
 $("kpf").onclick=function(){var r=(typeof cur_==="function"&&cur_())||LAST;if(r){LAST=r;init(r,LA,1)}};
 $("kt").onchange=function(){S.t=this.value;run()};$("kd").oninput=function(){S.d=Math.max(.5,+this.value||1);run()};$("kp").oninput=function(){S.eqp=Math.max(0,Math.floor(+this.value||0));S.eqpm=1;run()};
 $("kdt").onchange=function(){S.dt=this.value;if(/^\d{4}/.test(S.dt)){S.y=String(DROMCALC.ano({dt:S.dt}));k.querySelectorAll("#ky button").forEach(function(x){x.classList.toggle("on",x.dataset.v===S.y)})}run()};
 $("ke").oninput=function(){S.esp=Math.max(0,+this.value||0);run()};$("kx").oninput=function(){S.ex=Math.max(0,+this.value||0);run()};
 $("kpa").oninput=function(){S.pass=Math.max(0,+this.value||0);run()};$("klo").oninput=function(){S.loc=this.value;run()};
 $("ksh").onchange=function(){S.share=this.checked;run()};$("kse").onchange=function(){S.seq=this.checked;run()};
 $("kdc").onchange=function(){S.dsc=this.checked;run()};$("kdv").oninput=function(){S.dv=Math.max(0,+this.value||0);S.dvu=1;run()};
 $("kk").oninput=function(){S.km=this.value===""?null:Math.max(0,+this.value);S.kmm=1;S.src="informado";auto();hint();form2()};
 $("kci").onchange=function(){S.cid=this.value.trim();S.kmm=0;dist()};hint()}
function form2(){run()}
function hint(){var e=$("ksrc");if(e)e.textContent=S.km==null?"Cidade sem km na tabela: informe o km.":"km "+S.src+(S.arts.length>1||!isFln(home(S.arts[0]))?" · origem: "+home(S.arts[0]).split("/")[0]:"")}
/* padrões pela distância (como no estudo): hotel a partir de 200 km pago pelo contratante; avião a partir de aviao_km; nada que o usuário ou a proposta tenham definido é trocado */
function auto(){var km=S.km||0;if(!S.hsm){S.hs=km>=200;S.hp="c"}
 if(!S.tmm){if(km>(P.r.aviao_km_max||1100)){S.tm="air";if(!S.tpm)S.tp="c"}else if(S.tm==="air"){S.tm="";if(!S.tpm)S.tp="a"}}
 if(!S.eqpm&&S.eqp0==null)S.eqp=S.hs&&S.tm!=="bus"&&S.tm!=="air"?1:0}
function dist(){if(S.kmm){auto();form();run();return}var t=++S.tk;$("ksrc").textContent="Calculando distância…";
 kmFor(S.arts[0],S.cid).then(function(r){if(t!==S.tk)return;S.km=r.km;S.src=r.src;auto();form();run()})}
function vis(id,on){var e=$(id);if(e)e.hidden=!on}
function row(l,v,c){return'<div class="kl2'+(c?" "+c:"")+'"><span>'+l+"</span><b>"+v+"</b></div>"}
function run(){var o=S,out=$("kout");if(!out)return;var km=o.km||0,gf=km<=40,L=o.arts,air=!gf&&o.tm==="air";
 /* visibilidade das opções (como no estudo) */
 if(gf&&(o.tm==="bus"||o.tm==="air"))o.tm="";
 document.querySelectorAll("#ktm button").forEach(function(b){b.hidden=gf&&(b.dataset.v==="bus"||b.dataset.v==="air");b.classList.toggle("on",b.dataset.v===o.tm)});
 document.querySelectorAll("#khs button").forEach(function(b){b.classList.toggle("on",(b.dataset.v==="1")===!!o.hs)});document.querySelectorAll("#khp button").forEach(function(b){b.classList.toggle("on",b.dataset.v===o.hp)});
 document.querySelectorAll("#ktp button").forEach(function(b){b.classList.toggle("on",b.dataset.v===o.tp)});document.querySelectorAll("#keq button").forEach(function(b){b.classList.toggle("on",b.dataset.v===o.eqc)});
 vis("whs",!gf);vis("wkhp",!gf&&o.hs);vis("wkpa",air&&o.tp==="a");vis("wksh",L.length>1&&!gf&&!air&&o.tp!=="c");vis("wke",L.indexOf("Cadu Vieira")>=0);var wx=$("wkx");if(wx)wx.classList.toggle("kw",L.indexOf("Cadu Vieira")<0);
 var rent=L.filter(function(a){return(P.art[a]&&P.art[a].eqp)>0});vis("wkse",o.eqc==="0"&&L.length>1&&rent.length>0);vis("wkdv",o.dsc);vis("kdpa",L.length>1);
 var eh=$("keqh");if(eh)eh.textContent=o.eqc==="0"?(rent.length?"Alugam ("+brl(P.art[rent[0]].eqp)+"): "+rent.join(", ")+".":"Todos têm equipamento próprio."):"";
 if(o.km==null){out.innerHTML="";return}
 var C={share:null,seq:null,dv:o.dv},sm=[];
 if(L.length>1&&!gf&&!air&&o.share&&o.tp!=="c"){var car=L.filter(function(a){return P.art[a]&&P.art[a].transp==="carro"})[0],tt=trM(car||L[0],km,o.tm);C.share=o.tm==="bus"?tt.v:tt.v/L.length;C.shm=tt.m.split(",")[0];
  sm.push("Logística dividida: "+tt.m+(o.tm==="bus"?"":" para todos")+", "+brl(C.share*L.length)+" no total ("+brl(C.share)+" por artista).")}
 if(o.eqc==="0"&&L.length>1&&rent.length&&o.seq){var own=L.some(function(a){return!(P.art[a]&&P.art[a].eqp)});C.seq=function(a){return own?0:((P.art[a]&&P.art[a].eqp)||0)/rent.length};
  sm.push(own?"Equipamento: usam o de quem tem equipamento próprio, sem aluguel.":"Equipamento: um aluguel dividido entre todos.")}
 if(o.dsc&&!o.dvu){var b=L.map(function(a){return one(a,Object.assign({},o,{dsc:false}),C)}).filter(function(r){return!r.err}),av=b.reduce(function(s,r){return s+r.ideal},0)/(b.length||1);
  o.dv=gf?50:Math.max(50,r50(av*.07));C.dv=o.dv;var dv=$("kdv");if(dv)dv.value=o.dv}
 if(band(km)&&!o.tmm&&o.tm!=="air"){cmp(o,C,L,out);return}
 var R=L.map(function(a){return one(a,o,C)});
 var h=R.map(function(r){if(r.err)return'<div class="kcard"><b>'+esc(r.a)+"</b><p class=\"kmu\">"+esc(r.err)+"</p></div>";
  return'<div class="kcard">'+(L.length>1?'<div class="knm">'+esc(r.a)+"</div>":"")
   +'<div class="kbig"><div><small>Ideal '+r.y+'</small><b>'+brl(r.ideal)+'</b></div><button type="button" class="kins" data-v="'+r.ideal+'">Inserir na proposta</button></div>'
   +'<div class="ktr"><span>Faixa <b>'+(r.lo===r.hi?brl(r.lo):brl(r.lo)+" – "+brl(r.hi))+"</b></span><span>Típico <b>"+(r.tp.v?brl(r.tp.v):"—")+"</b> <i>"+(r.tp.v?r.tp.n+" fechados":"histórico insuficiente ("+r.tp.n+")")+"</i></span>"
   +"<span>"+(r.y===2027?"2026 seria <b>"+brl(r.x.v26)+"</b>":"2027 será <b>"+brl(r.x.v27)+"</b>")+"</span></div>"
   +'<div class="ksec">Composição</div>'+row("Tabela "+r.y+(r.gf?"":" (deslocamento padrão incluso)"),brl(r.tb))
   +(r.adj?row(r.adj>0?"Deslocamento: "+esc(r.tr.m):"Deslocamento: "+esc(r.tr.m)+" (padrão seria "+brl(r10(r.def.v))+")",(r.adj>0?"+ ":"− ")+brl(Math.abs(r.adj))):"")
   +(r.hot?row("Hotel no cachê ("+r.ppl+" × "+brl(CF.hotel)+")","+ "+brl(r.hot)):"")+(r.eqv?row("Aluguel de equipamento"+(C.seq?" (compartilhado)":""),"+ "+brl(r.eqv)):"")+(r.ex?row("Custo de equipe","+ "+brl(r.ex)):"")
   +(r.disc?row("Desconto","− "+brl(r.disc)):"")+row("Proposta (arredondada)",brl(r.ideal),"kt")
   +'<div class="ksec">Custos do artista (estimativa)</div>'+row("Transporte: "+esc(r.tr.m),"− "+brl(r.trv))+(r.food?row("Alimentação ("+r.ppl+")","− "+brl(r.food)):"")+(r.hot?row("Hotel","− "+brl(r.hot)):"")+(r.eqv?row("Equipamento","− "+brl(r.eqv)):"")+(r.ex?row("Equipe","− "+brl(r.ex)):"")
   +row("Líquido",brl(r.liq),"kt")+row("Comissão DROM: "+esc(r.cm.r),"− "+brl(r.cm.v))+row("Artista recebe",brl(r.art),"kt ka")
   +'<p class="kmu">'+esc(r.x.nt.filter(function(x){return!/^ano pela/.test(x)&&!/^(Avião|Grande Floripa|Carro próprio|Motorista)/.test(x)}).concat(r.hs?[o.hp==="c"?"Hotel pelo contratante ("+r.ppl+(r.ppl>1?" pessoas)":" pessoa)"):"Hotel incluído no cachê"]:r.gf?[]:["Bate e volta, sem hotel"]).join(" · "))+(r.fx?" · Grande Floripa, balada/universitária: faixa = valor de tabela":"")+"</p></div>"}).join("");
 if(sm.length)h='<p class="kmu ksm">'+esc(sm.join(" "))+"</p>"+h;
 if(R.length>1){var tot=0,ok=R.every(function(r){return!r.err});if(ok){R.forEach(function(r){tot+=r.ideal});h+='<div class="kcard kpk"><div class="kbig"><div><small>Pacote com '+R.length+' artistas</small><b>'+brl(tot)+'</b></div></div><p class="kmu">Cada valor acima já é o do artista no pacote; o botão Inserir põe só o valor daquele artista.</p></div>'}}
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
 +".kcmp{display:grid;grid-template-columns:minmax(70px,.8fr) 1fr 1fr;gap:8px;align-items:start;margin:6px 0}.kop{display:flex;flex-direction:column;gap:2px}.kop b{font-size:18px}.kap{justify-content:center;font-size:12px;padding:0 8px}"
 +".kins{height:34px;border-radius:17px;border:0;background:#FF5B1F;color:#0a0a0a;font:700 13px/1 inherit;padding:0 14px;cursor:pointer;display:inline-flex;align-items:center}"
 +".ktr{display:flex;flex-direction:column;gap:2px;margin:6px 0 2px;font-size:12.5px}.ktr i{font-style:normal;color:#6b6b6b;font-size:11.5px}.ktr b{white-space:nowrap}"
 +".ksec{font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#c2410c;margin:10px 0 2px}.kl2{display:flex;justify-content:space-between;gap:10px;padding:2px 0;font-size:12.5px}.kl2 b{white-space:nowrap;font-weight:600}"
 +".kl2.kt{border-top:1px solid #f0e2dc;margin-top:2px;padding-top:4px}.kl2.kt b{font-weight:800}.kl2.ka b{color:#c2410c}.kpk{background:#fff6f2}";
document.head.appendChild(CSS);
CSS.textContent+=
 ".kpf{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 8px;padding:6px 8px;border-radius:10px;background:#fff6f2}.kpf .kmu{margin:0;flex:1;min-width:0}"
 +"#kpf{flex:none;height:28px;border-radius:14px;border:1.5px solid #FF5B1F;background:#fff;color:#c2410c;font:700 12px/1 inherit;padding:0 10px;cursor:pointer;display:inline-flex;align-items:center;gap:5px}"
 +"#ktm{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}#ktm button{padding:0 4px;white-space:nowrap}.kseg button{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kseg button[hidden]{display:none}.k2{display:grid;grid-template-columns:1fr;gap:0}.kg[hidden],.kr[hidden],#whs[hidden],.ksw[hidden],label[hidden]{display:none!important}"
 +".ksw{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:#333;margin:0 0 8px;cursor:pointer}.ksw input{width:16px;height:16px;margin:0;accent-color:#FF5B1F;flex:none}"
 +".kdc{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-height:34px}.kdc .ksw{margin:0}#wkdv{display:flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#444}#wkdv input{width:90px;height:34px;border:1.5px solid #e6e6e6;border-radius:8px;padding:0 8px;font:500 14px/1 inherit;box-sizing:border-box}"
 +".ksm{background:#fff6f2;border-radius:8px;padding:6px 8px}#keqh:empty{display:none}";
/* ---- pré-preenchimento pela proposta (tudo continua editável) ---- */
function hm(s){var m=/^(\d{1,2}):(\d{2})/.exec(String(s||"").trim());return m?+m[1]*60+ +m[2]:null}
/* 600 a 1100 km sem escolha: as duas opções lado a lado; o vendedor aplica uma */
function cmp(o,C,L,out){var ot={tm:"",tp:o.tpm?o.tp:"a"},oa={tm:"air",tp:o.tpm?o.tp:"c"},
  R=L.map(function(a){return{a:a,t:one(a,Object.assign({},o,ot),C),v:one(a,Object.assign({},o,oa),C)}}),
  col=function(r,n,k){return'<div class="kop"><small>'+n+"</small>"+(r.err?'<p class="kmu">'+esc(r.err)+"</p>":"<b>"+brl(r.ideal)+'</b><span class="kmu">'+esc(r.tr.m)+"</span>")+"</div>"},
  tot=function(f){return R.reduce(function(s,r){return s+(r[f].ideal||0)},0)};
 out.innerHTML='<p class="kmu ksm">Entre '+(P.r.aviao_km||600)+" e "+(P.r.aviao_km_max||1100)+" km quem escolhe o transporte é o vendedor. Carro/Ônibus usa a tabela rodoviária; Avião, a regra do avião.</p>"
  +'<div class="kcard"><div class="kcmp"><div></div><button type="button" class="kins kap" data-m="">Aplicar Carro/Ônibus</button><button type="button" class="kins kap" data-m="air">Aplicar Avião</button></div>'
  +R.map(function(r){return'<div class="kcmp"><div class="knm">'+esc(r.a)+"</div>"+col(r.t,"Carro/Ônibus")+col(r.v,"Avião")+"</div>"}).join("")
  +(R.length>1?'<div class="kcmp"><div class="knm">Pacote</div><div class="kop"><b>'+brl(tot("t"))+'</b></div><div class="kop"><b>'+brl(tot("v"))+"</b></div></div>":"")+"</div>";
 out.querySelectorAll(".kap").forEach(function(b){b.onclick=function(){var m=b.dataset.m;S.tm=m;S.tmm=1;if(!S.tpm)S.tp=m==="air"?"c":"a";if(!S.eqpm&&S.eqp0==null)S.eqp=S.hs&&m!=="air"?1:0;run()}})}
function durOf(r){var d=hrs(r.dur);if(d)return{v:d,s:"duração"};
 var m=/hor[áa]rios?\s*:\s*([^\n]+)/i.exec(String(r.hn||"")+"\n"+String(r.obs||""));if(m){var t=0;m[1].replace(/(\d{1,2}):(\d{2})\s*(?:às|as|a|-|–)\s*(\d{1,2}):(\d{2})/g,function(_,a,b,c,e){var x=+a*60+ +b,y=+c*60+ +e;if(y<=x)y+=1440;t+=y-x});if(t)return{v:Math.round(t/30)/2,s:"sets"}}
 var i=hm(r.ini),f=hm(r.hf);if(i!=null&&f!=null){var x=f-i;if(x<=0)x+=1440;if(x>0&&x<=720)return{v:Math.max(.5,Math.round(x/30)/2),s:"início do show → fim"}}return null}
function init(r,a,again){shell();var d=/^\d{4}-\d\d-\d\d/.test(String(r.dt||""))?String(r.dt).slice(0,10):"",pr=parseInt(r.prod,10),hp=nrm(r.hosp),eq=nrm(r.eq),od=String(r.o_desp||""),
  du=durOf(r),got=[],y=String(DROMCALC.ano({dt:d||r.dprop||""}));
 if(d)got.push("data");if(r.cat)got.push("tipo");if(du)got.push("duração");if(r.loc)got.push("local");if(r.cid)got.push("cidade");
 S={arts:[a],y:y,dt:d,t:DROMCALC.tipo(r.cat||""),d:du?du.v:1,cid:r.cid||"",km:null,kmm:0,src:"",loc:r.loc||"",eqp:0,eqp0:null,eqpm:0,ex:0,esp:0,tk:0,
  pa:a,pc:(function(c){return c&&c.n>0?c:null})(typeof comP==="function"?comP(r.com):null),
  tm:"",tmm:0,tp:"a",tpm:0,pass:0,share:false,hs:false,hp:"c",hsm:0,eqc:"1",eqm:0,seq:false,dsc:false,dv:0,dvu:0};
 if(/universit/.test(nrm(r.loc))&&S.t==="balada")S.t="uni";
 if(!isNaN(pr)&&String(r.prod).trim()!==""){S.eqp=S.eqp0=Math.max(0,pr);S.eqpm=1;got.push("equipe")}
 if(hp==="contratante"||hp==="artista"){S.hs=true;S.hp=hp==="artista"?"a":"c";S.hsm=1;got.push("hotel")}else if(hp==="nao"){S.hs=false;S.hsm=1;got.push("hotel")}
 if(od==="terr_aereo"){S.tm="air";S.tmm=1;S.tp="c";S.tpm=1;S.hs=true;S.hp="c";S.hsm=1;got.push("deslocamento")}
 else if(od==="sem_hosp"){S.tp="a";S.tpm=1;if(S.hs)S.hp="c";got.push("deslocamento")}else if(od==="inc"){S.tp="a";S.tpm=1;if(S.hs&&hp!=="contratante")S.hp="a";got.push("deslocamento")}
 if(eq==="levar"){S.eqc="0";S.eqm=1;got.push("equipamento")}else if(/cdj|xdj|controladora/.test(eq)){S.eqc="1";S.eqm=1;got.push("equipamento")}
 if(a==="Cadu Vieira"&&du){var hi=hm(r.hi),hf=hm(r.hf);if(hi!=null&&hf!=null){var ev=hf-hi;if(ev<=0)ev+=1440;var e=Math.max(0,Math.round((ev/60-du.v)*2)/2);if(e>0&&e<12){S.esp=e;got.push("espera")}}}
 S.pfm=got.length?"Da proposta: "+got.join(", ")+".":"Proposta sem dados para a calculadora.";
 if(P.artists.indexOf(a)<0)S.arts=["Cenoura"];form();dist();if(again&&window.toast)toast("Calculadora atualizada com os campos da proposta")}
var LA=null;
window.BKCALC={open:function(r,a){if(!r)return;shell();LAST=r;LA=a;load().then(function(){if(LAST===r)init(r,a)}).catch(function(e){var k=$("kc");if(k)k.innerHTML='<p class="kmu">Calculadora indisponível ('+esc(e&&e.message||e)+").</p>"})}};
})();
