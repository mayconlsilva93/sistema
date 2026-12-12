/* DROM · calculadora de cachê unificada (função pura). Parâmetros: tables/params.json (planilha "TABELA CACHÊS SISTEMA").
   Uso: DROMCALC.calc(P,{a:"Cenoura",t:"particular",km:0,d:2,esp:0,dt:"2027-03-10",loc:"Downtown"}) -> {v,ano,modo,v26,v27,nt}
   Regras: ano pela DATA DO SHOW; 2027 nunca abaixo de 2026; duração e distância nunca baixam o cachê;
   avião: acima de aviao_km_max (1100) sempre; entre aviao_km (600) e aviao_km_max quem escolhe é o vendedor (o.air:true = avião; senão tabela rodoviária).
   De avião a distância não soma: valor do limiar ou tabela aérea; Cadu Vieira por hora em eventos sociais. Sem efeito de faixa de comissão. */
(function(root){
"use strict";
var SOC={particular:1,formatura:1,casamento:1};
function nrm(s){return String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase()}
function interp(xs,ys,x){/* linear; abaixo do 1º ponto = 1º valor; acima do último = extrapola a última inclinação */
 if(x<=xs[0])return ys[0];for(var i=1;i<xs.length;i++)if(x<=xs[i])return ys[i-1]+(ys[i]-ys[i-1])*(x-xs[i-1])/(xs[i]-xs[i-1]);
 var n=xs.length-1,s=n?(ys[n]-ys[n-1])/(xs[n]-xs[n-1]):0;return ys[n]+Math.max(0,s)*(x-xs[n])}
function mult(P,k,d){return interp(P.r.dur,P.r[k],d)}
function tipo(c){c=nrm(c);return/formatura/.test(c)?"formatura":/casamento/.test(c)?"casamento":/particular|anivers|corporat|social/.test(c)?"particular":/universit.*peq|unip/.test(c)?"unip":/universit|unig|^uni$/.test(c)?"uni":"balada"}
function ano(o){var s=String(o.dt||o.dprop||"");return/^\d{4}/.test(s)&&+s.slice(0,4)>=2027?2027:/^\d{4}/.test(s)?2026:(new Date().getFullYear()>=2027?2027:2026)}
function fixa(P,loc){var l=nrm(loc);for(var i=0;i<(P.r.casa_fixa||[]).length;i++){var c=P.r.casa_fixa[i];if(c[0]&&l.indexOf(nrm(c[0]))>=0)return c[1]||0}return 0}
/* formatura/casamento na Grande Floripa: tabela de 2h ajustada pela duração (aba t27_duracao, coluna M(d)/M(2)); sem a aba, o multiplicador social antigo */
function fr(P,d){var F=P.form_dur;return F&&F.d&&F.d.length?interp(F.d,F.r,d):mult(P,"mult_social_gf",d)/mult(P,"mult_social_gf",2)}
function g(P,k,a){var x=P.t26[k];return x&&x[a]!=null?x[a]:null}
function cadu(a){return a==="Cadu Vieira"}
/* Cadu 2027: R$/h tocando por tipo (cadu_2027_hora_<tipo>; sem a chave, o valor antigo particular / formatura-casamento) */
function hc27(R,t){var k=R["cadu_2027_hora_"+t];return k!=null?k:(t==="particular"?R.cadu_2027_hora_particular:R.cadu_2027_hora_form_cas)}
/* ---- 2026, Grande Floripa, sem espera ---- */
function gf26(P,a,t,d,loc){
 if(cadu(a)&&SOC[t]){var R=P.r,h=R.cadu_2026_hora_tocando;
  if(t==="particular"){var mh=R.cadu_2026_min_h_particular;if(d>=mh)return h*d;
   var xs=[],ys=[];[[1,g(P,"p1",a)],[2,g(P,"p2",a)]].forEach(function(x){if(x[1]!=null&&x[0]<mh){xs.push(x[0]);ys.push(Math.min(x[1],h*mh))}});xs.push(mh);ys.push(h*mh);return interp(xs,ys,d)}
  return h*Math.max(d,R.cadu_2026_min_h_form_cas)}
 var b1=g(P,"b1",a),b15=g(P,"b15",a),b2=g(P,"b2",a);
 function bal(d){var xs=[1],ys=[b1];var mb=function(x){return mult(P,"mult_balada",x)},ad=function(x,v){var l=xs.length-1;xs.push(x);ys.push(Math.max(v,ys[l]*mb(x)/mb(xs[l])))};if(b15!=null)ad(1.5,b15);if(b2!=null)ad(2,b2);
  var last=xs[xs.length-1];return Math.max(b1*mult(P,"mult_balada",d),d<=last?interp(xs,ys,d):ys[ys.length-1]*mult(P,"mult_balada",d)/mult(P,"mult_balada",last))}
 var N=fixa(P,loc),de=N?Math.max(1,d-(N-1)):d;
 if(t==="balada")return bal(de);
 if(t==="uni"||t==="unip"){var u=g(P,t,a);return Math.max(u!=null?u*mult(P,"mult_balada",de):bal(de),0)}
 var p1=g(P,"p1",a),p2=g(P,"p2",a),p3=g(P,"p3",a),ms=function(x){return mult(P,"mult_social_gf",x)};
 function part(d){var v=0,xs=[1],ys=[p1];if(p2!=null){xs.push(2);ys.push(p2)}if(p3!=null){xs.push(3);ys.push(p3)}
  var lx=xs[xs.length-1],tv=d<=lx?interp(xs,ys,d):ys[ys.length-1]*ms(d)/ms(lx);return Math.max(v,tv,bal(d))}
 if(t==="particular")return part(d);
 var base=g(P,t==="formatura"?"form":"cas",a);if(base==null)base=g(P,"form",a);
 return Math.max(base!=null?base*fr(P,d):0,bal(d))}
/* ---- deslocamento: envelope crescente da tabela de cidades ---- */
function aviao(P,km,air){var R=P.r;return km>(R.aviao_km_max||1100)||(km>=(R.aviao_km||600)&&air===true)}
function chao(P,a,km,air){var gk=P.r.gf_km,pts=[[gk,g(P,"b1",a)]];
 P.t26_cidades.forEach(function(c){if(c.v[a]!=null)pts.push([c.km,c.v[a]])});pts.sort(function(x,y){return x[0]-y[0]});
 var xs=[],ys=[],m=0,pk=0,ms=P.r.km_min_rs||1;pts.forEach(function(p){m=Math.max(m+(xs.length?ms*(p[0]-pk):0),p[1]);pk=p[0];if(xs.length&&p[0]===xs[xs.length-1])ys[ys.length-1]=m;else{xs.push(p[0]);ys.push(m)}});
 /* de avião (km >= aviao_km; passagem do contratante por padrão) a distância deixa de somar: vale o valor no limiar do avião
    ou a tabela aérea, se maior. Antes extrapolava o km rodoviário (Brasília ~1670 km) e somava o custo de ir de carro a um voo. */
 var ae=(P.t26_aereo||{})[a],A=P.r.aviao_km||600;if(aviao(P,km,air)){var w=interp(xs,ys,A);return ae!=null?Math.max(w,ae):w}
 return interp(xs,ys,km)}/* de carro/ônibus (600 a 1100 km): tabela rodoviária, como antes */
function raw26(P,a,t,km,d,loc,air){var base=gf26(P,a,t,d,loc);if(km<=P.r.gf_km)return base;
 var gr=chao(P,a,km,air)*mult(P,"mult_fora",d),v=gr;
 if(SOC[t]){var pr=Math.max(0,gf26(P,a,t,d,"")-gf26(P,a,"balada",d,""));v=gr+Math.min(pr,P.r.social_premio_fora_max*gr)}
 return Math.max(v,base)}
/* ---- 2027 bruto ---- */
function up27(P,a){var x=P.t27.b1&&P.t27.b1[a],y=g(P,"b1",a);return x&&y?Math.max(1,x/y):1}
function raw27(P,a,t,km,d,loc,air){var R=P.r,T=P.t27,i=function(k){return T[k]&&T[k][a]!=null?T[k][a]:null},v=null;
 if(cadu(a)&&SOC[t])v=hc27(R,t)*Math.max(d,R.cadu_2027_min_h);
 else if(km<=R.gf_km){var N=fixa(P,loc),de=N?Math.max(1,d-(N-1)):d;
  if(t==="balada"&&i("b1")!=null)v=i("b1")*mult(P,"mult_balada",de);
  else if((t==="uni"||t==="unip")&&i(t)!=null)v=i(t)*mult(P,"mult_balada",de);
  else if(t==="particular"&&i("p1")!=null)v=i("p1")*mult(P,"mult_social_gf",d);
  else if(i(t==="formatura"?"form":"cas")!=null)v=i(t==="formatura"?"form":"cas")*fr(P,d)}
 var s=raw26(P,a,t,km,d,loc,air)*(km>R.gf_km?up27(P,a):1);
 if(km>R.gf_km&&i("fora")!=null)s=Math.max(s,i("fora")*mult(P,"mult_fora",d));
 return Math.max(v||0,s)}
/* ---- garantia de monotonia: máximo sobre a grade (km' <= km, d' <= d) ---- */
function grade(P,a,km,d,air){var ks=[0,P.r.gf_km],A=P.r.aviao_km||600,av=aviao(P,km,air);P.t26_cidades.forEach(function(c){if(c.km<=km&&(!av||c.km<A))ks.push(c.km)});if(av)ks.push(A);ks.push(km);/* de avião, cidades rodoviárias além do limiar não servem de piso */
 var ds=[];for(var x=1;x<d;x+=.5)ds.push(x);ds.push(d);return{ks:ks.filter(function(k){return k<=km}),ds:ds}}
function rnd(P,v){var r=P.r.arredondar||50;return Math.ceil(v/r-1e-9)*r}
function calc(P,o){var a=o.a,t=SOC[o.t]||o.t==="uni"||o.t==="unip"||o.t==="balada"?o.t:tipo(o.t),km=Math.max(0,+o.km||0),d=Math.max(.5,+o.d||1),esp=Math.max(0,+o.esp||0),R=P.r,nt=[];
 if(P.artists.indexOf(a)<0)return{v:null,nt:["Artista sem tabela: "+a]};
 var hc=cadu(a)&&SOC[t];
 /* envelope: máximo sobre (km' <= km, d' <= d); depois arredonda sem criar degrau plano */
 var air=aviao(P,km,o.air),G=grade(P,a,km,d,air);function curve(f,e){var best=G.ds.map(function(){return 0});G.ks.forEach(function(k){G.ds.forEach(function(x,j){best[j]=Math.max(best[j],f(P,a,t,k,x,o.loc,air))})});
  for(var j=1;j<best.length;j++)best[j]=Math.max(best[j],best[j-1]);return best.map(function(v,j){return v+(e?e*(hc?1:0):0)})}
 function st(c){var pv=0,v=0,st=R.arredondar||50;c.forEach(function(w,j){var r=rnd(P,w);v=j&&w>c[j-1]+1e-6?Math.max(r,pv+st):Math.max(r,pv);pv=v});return v}
 var c26=curve(raw26,esp*R.cadu_2026_hora_espera),c27r=curve(raw27,esp*R.cadu_2027_hora_espera),c27=c27r.map(function(v,j){return Math.max(v,c26[j])});
 var v26=st(c26),v27=Math.max(st(c27),v26);
 /* 2027 nunca abaixo de 2026 + reajuste (padrão 10%) sobre o maior entre a tabela 2026 e a mediana real de 2026 do mesmo caso
    (artista · tipo · Grande Floripa ou mesma distância · duração; 3+ shows; sem réveillon) */
 var rj=R.reajuste_2027!=null?R.reajuste_2027:0.1,rk=(km<=R.gf_km?"gf":Math.round(km)),dk=Math.max(1,Math.round(d*2)/2),rs=((P.real26||{})[a]||{})[t+"|"+rk+"|"+dk],med=rs&&rs[2]>=3?rs[0]:0;
 if(t==="balada")rj=0;   /* balada: 2027 sem reajuste automático (casas ainda não pagam acima de 600) */
 v27=Math.max(v27,rnd(P,(1+rj)*Math.max(v26,med)));
 /* fora da Grande Floripa, evento social (particular/formatura/casamento) nunca abaixo do mesmo evento em Floripa (custos de viagem à parte) */
 if(SOC[t]&&km>R.gf_km&&!o._gf){var g=calc(P,Object.assign({},o,{km:0,_gf:1,air:0}));if(g&&g.v26!=null){if(g.v26>v26){v26=g.v26;nt.push("Social fora: mínimo = valor de Floripa")}v27=Math.max(v27,g.v27||0,v26)}}
 var y=ano(o),modo=km<=R.gf_km?"gf":air?"aviao":(P.art[a]&&P.art[a].transp)||"carro";
 nt.push(y===2027?"Tabela 2027 (mínimo: 2026 + "+Math.round(rj*100)+"%)":"Tabela 2026");if(rs)nt.push("Real 2026 neste caso: mediana R$ "+rs[0]+" · média R$ "+Math.round(rs[1])+" ("+rs[2]+" show"+(rs[2]>1?"s":"")+(rs[2]<3?", poucos para servir de piso":"")+")");nt.push("ano pela data do show");
 if(cadu(a)&&SOC[t])nt.push("Por hora: R$ "+(y===2027?hc27(R,t):R.cadu_2026_hora_tocando)+"/h tocando + R$ "+R["cadu_"+y+"_hora_espera"]+"/h de espera");
 if(fixa(P,o.loc))nt.push("Casa com valor fixo até "+fixa(P,o.loc)+"h");
 nt.push(modo==="aviao"?"Avião":modo==="gf"?"Grande Floripa":modo==="carro"?"Carro próprio":"Motorista / Uber");
 return{v:y===2027?v27:v26,ano:y,modo:modo,v26:v26,v27:v27,t:t,nt:nt}}
function km(P,cid){var c=String(cid||"").split("/")[0].trim(),n=nrm(c);if(!n)return null;var K=P.km_fln||{};for(var j in K)if(nrm(j.split("/")[0])===n)return K[j];/* rodoviária (mesma do Painel: dk.json + dist.json/OSRM) */
 for(var k in P.cidades)if(nrm(k)===n||nrm(k.split("/")[0])===n)return P.cidades[k][0];return null}
async function load(key,base){var j=await (await fetch((base||"")+"tables/params.json",{cache:"no-store"})).json(),b=function(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})};
 var t=await crypto.subtle.decrypt({name:"AES-GCM",iv:b(j.iv)},key,b(j.ct));var P=JSON.parse(new TextDecoder().decode(t));P.up=j.up||"";return P}
var API={aviao:aviao,calc:calc,km:km,hc27:hc27,tipo:tipo,ano:ano,load:load,_raw26:raw26,_raw27:raw27};
if(typeof module!=="undefined"&&module.exports)module.exports=API;else root.DROMCALC=API;
})(typeof window!=="undefined"?window:this);
