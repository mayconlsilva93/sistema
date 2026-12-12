/* DROM · Painel · aba Financeiro: sub-abas Relatórios (s10.js) / Comissão / Fluxo / Analítico / Resumo.
   Lê e grava a planilha "DROM - CONTROLE FINANCEIRO" pelo DROM Escrita (operações finler, finlanc, fincom, findados; assinatura do Booker).
   Comissão: lê a planilha do artista na hora (op ler), mostra todos os shows do mês; o acerto grava 1 linha no FLUXO e marca STATUS COMISSÃO = Pago. */
(function(){
var $=id=>document.getElementById(id),MES=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"],
 esc=t=>String(t==null?"":t).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";"),
 brl=v=>"R$"+(Math.round((+v||0)*100)/100).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}),
 num=v=>{if(typeof v==="number")return v;var s=String(v==null?"":v).replace(/[^\d,.-]/g,"");if(!s)return null;s=s.replace(/\.(?=\d{3}(\D|$))/g,"").replace(",",".");var n=parseFloat(s);return isNaN(n)?null:n},
 nh=s=>String(s==null?"":s).replace(/\(.*?\)/g," ").replace(/\s+/g," ").trim().toUpperCase(),
 hoje=()=>new Intl.DateTimeFormat("pt-BR",{timeZone:"America/Sao_Paulo",day:"2-digit",month:"2-digit",year:"numeric"}).format(new Date()),
 isoBr=d=>/^\d{4}-\d\d-\d\d$/.test(d)?d.slice(8,10)+"/"+d.slice(5,7)+"/"+d.slice(0,4):String(d||""),
 brIso=d=>{var m=/^(\d\d)\/(\d\d)\/(\d{4})$/.exec(d||"");return m?m[3]+"-"+m[2]+"-"+m[1]:""},
 EX=typeof EXA!=="undefined"?EXA:["Brinquinho","Liquinho"];
var W=null,FD=null,SUB="r";
function ew(){if(window.DROMW)return Promise.resolve();return new Promise(ok=>{var s=document.createElement("script");s.src="../ew.js";s.onload=s.onerror=ok;document.body.appendChild(s)})}
async function w(){if(W)return W;await ew();W=await DROMW.cfg("../booker/w.json",window.DROMPK);if(!W.on)throw new Error("gravação desligada (w.json)");return W}
async function send(op,a,d){var x=await w(),r=await x.send(op,a,d);if(!r||!r.ok)throw new Error((r&&r.err)||"sem resposta do servidor");return r.r}
async function ler(f){if(FD&&!f)return FD;FD=await send("finler","",{});return FD}
function st(id,t,ok){var m=$(id);if(!m)return;m.textContent=t||"";m.className="xr-st"+(ok?" ok":"")}
function opts(L,v){return L.map(x=>"<option"+(x===v?" selected":"")+">"+esc(x)+"</option>").join("")}
function arts(){return AR.filter((n,i)=>EX.indexOf(n)<0&&ALL.some(s=>s[1]===i)).sort((a,b)=>a.localeCompare(b,"pt"))}
function origDJ(a){var L=(FD&&FD.listas.origens)||[],k=nh("DJ "+a);return L.find(x=>nh(x)===k)||L.find(x=>nh(x).indexOf(nh(a))>=0)||""}

/* ---------- sub-abas ---------- */
function bar(){var T=$("tf");if(T.dataset.fin)return;T.dataset.fin=1;T.innerHTML='<div class="fn-tabs">'+[["r","Relatórios"],["c","Comissão"],["x","Fluxo"],["n","Analítico"],["s","Resumo"]].map(x=>'<button type="button" data-s="'+x[0]+'">'+x[1]+"</button>").join("")+
 '</div><div id="tfr"></div><div id="tfc" hidden></div><div id="tfx" hidden></div><div id="tfn" hidden></div><div id="tfs" hidden></div>';
 T.querySelectorAll(".fn-tabs button").forEach(b=>b.onclick=()=>{SUB=b.dataset.s;go()})}
function go(){var T=$("tf");T.querySelectorAll(".fn-tabs button").forEach(b=>b.classList.toggle("on",b.dataset.s===SUB));["r","c","x","n","s"].forEach(k=>$("tf"+k).hidden=k!==SUB);
 if(SUB==="r")ORIG();else if(SUB==="c")comissao();else if(SUB==="x")fluxo();else if(SUB==="n")analitico();else resumo()}
function carregando(id,f){var B=$(id);if(!FD||f)B.innerHTML='<p class="xr-hint">Lendo a planilha financeira…</p>';return ler(f).catch(e=>{B.innerHTML='<p class="xr-err">Não foi possível ler a planilha financeira: '+esc(e.message||e)+"</p>";throw e})}
var ORIG=window.renderF;window.renderF=function(){bar();go()};

/* ---------- Comissão ---------- */
var CM={a:"",y:0,m:0,rows:null,sel:{}};
function comLinha(r,C){var g=k=>{var i=C.indexOf(k);return i<0?undefined:r[i]},pc=g("COMISSÃO"),cr=C.indexOf("COMISSÃO R$")>=0?num(g("COMISSÃO R$")):null,br=num(g("CACHÊ BRUTO"))||0,de=g("DESPESAS"),dn=de===""||de==null?null:num(de),v,tx;
 if(cr!==null){v=cr;tx=typeof pc==="number"&&pc>0&&pc<=1?(pc*100).toFixed(2).replace(".",",")+"%":"fixa"}
 else if(typeof pc==="string"&&/R\$/.test(pc)){v=num(pc)||0;tx="fixa"}else if(typeof pc==="number"&&pc>1){v=pc;tx="fixa"}
 else if(typeof pc==="number"){v=(br-(dn||0))*pc;tx=pc?(pc*100).toFixed(2).replace(".",",")+"%":""}else{v=0;tx="-"}
 v=Math.round(v*100)/100;var sc=nh(g("STATUS COMISSÃO"));
 return {n:+g("Nº"),dt:String(g("DATA DO SHOW")||""),st:String(g("STATUS")||""),loc:String(g("LOCAL")||""),ev:String(g("EVENTO")||""),cid:String(g("CIDADE/UF")||""),br:br,de:dn,v:v,tx:tx,pago:sc==="PAGO",cp:dn===null}}
async function comLer(){var a=CM.a,y=CM.y,m=CM.m,B=$("fcl");if(!a){B.innerHTML='<p class="xr-hint">Selecione o artista.</p>';return}
 B.innerHTML='<p class="xr-hint">Lendo a planilha de '+esc(a)+"…</p>";
 try{var R=await send("ler",a,{}),C=R.cols,pf=y+"-"+String(m).padStart(2,"0")+"-";await ler();
  if(CM.a!==a||CM.y!==y||CM.m!==m)return;
  CM.rows=R.rows.map(r=>comLinha(r,C)).filter(x=>x.dt.indexOf(pf)===0&&/^SHOW (REALIZADO|CONFIRMADO)$/.test(nh(x.st))).sort((p,q)=>p.dt.localeCompare(q.dt)||p.n-q.n);
  CM.sel={};CM.rows.forEach(x=>{if(!x.pago&&x.v>0&&nh(x.st)==="SHOW REALIZADO")CM.sel[x.n]=1});comTab()}
 catch(e){B.innerHTML='<p class="xr-err">'+esc(e.message||e)+"</p>"}}
function comDesc(){var a=CM.a,o=origDJ(a),base="Comissionamento "+MES[CM.m-1]+"/"+CM.y,k=FD.fluxo.filter(l=>String(l[7]).indexOf(base)===0&&l[8]===o).length,
 r=CM.rows.filter(x=>!x.pago&&x.v>0&&!CM.sel[x.n]).length;return base+(k===0&&r===0?"":" Parcial "+(k+1)+(k>0&&r===0?" Final":""))}
function comTab(){var B=$("fcl"),L=CM.rows;if(!L.length){B.innerHTML='<p class="xr-hint">Nenhum show realizado ou confirmado em '+MES[CM.m-1]+"/"+CM.y+".</p>";return}
 var tot=L.filter(x=>CM.sel[x.n]).reduce((t,x)=>t+x.v,0),pg=L.filter(x=>x.pago).reduce((t,x)=>t+x.v,0),pe=L.filter(x=>!x.pago).reduce((t,x)=>t+x.v,0),o=origDJ(CM.a);
 B.innerHTML='<div class="fn-sum"><span>Comissão paga: <b>'+brl(pg)+'</b></span><span>Pendente: <b>'+brl(pe)+'</b></span><span>Marcado: <b>'+brl(tot)+"</b></span></div>"+
 '<div class="fn-tw"><table class="fn-t"><thead><tr><th></th><th>Data</th><th>Nº</th><th>Show</th><th>Status</th><th class="fn-r">Cachê</th><th class="fn-r">Custos</th><th class="fn-r">Comissão</th><th>Situação</th></tr></thead><tbody>'+
 L.map(x=>{var ok=!x.pago&&x.v>0;return'<tr class="'+(x.pago?"fn-pg":"")+'"><td>'+(ok?'<input type="checkbox" data-n="'+x.n+'"'+(CM.sel[x.n]?" checked":"")+">":"")+"</td><td>"+isoBr(x.dt).slice(0,5)+"</td><td>"+x.n+"</td><td>"+esc([x.ev,x.loc].filter(Boolean).join(" · ")||"-")+(x.cid?' <small>'+esc(x.cid)+"</small>":"")+"</td><td>"+esc(x.st.replace(/^Show /,""))+'</td><td class="fn-r">'+brl(x.br)+'</td><td class="fn-r">'+(x.de===null?'<span class="fn-w">pendentes</span>':brl(x.de))+'</td><td class="fn-r">'+brl(x.v)+" <small>"+x.tx+"</small></td><td>"+(x.v===0?"Sem comissão":x.pago?"Paga":"Pendente")+"</td></tr>"}).join("")+"</tbody></table></div>"+
 (L.some(x=>CM.sel[x.n]&&x.cp)?'<p class="fn-w">Atenção: há show marcado com custos ainda não lançados (comissão calculada sem custos).</p>':"")+
 '<div class="fn-form"><label>Data do pagamento<input id="fcd" type="date" value="'+brIso(hoje())+'"></label><label class="fn-wide">Descrição<input id="fcx" value="'+esc(comDesc())+'"></label><label>Origem<select id="fco">'+opts(FD.listas.origens,o)+'</select></label><label>Valor<input id="fcv" value="'+brl(tot)+'" readonly></label></div>'+
 '<div class="fn-prev" id="fcp"></div><div class="xr-acts"><button id="fcok" class="xr-b1"'+(tot>0?"":" disabled")+'>Confirmar acerto</button></div><div id="fcst" class="xr-st" role="status"></div>';
 B.querySelectorAll("input[data-n]").forEach(c=>c.onchange=()=>{if(c.checked)CM.sel[c.dataset.n]=1;else delete CM.sel[c.dataset.n];comTab()});
 var pv=()=>{var l=comL();$("fcp").innerHTML="Linha no FLUXO: <b>"+[l.st,l.dt,l.tp,l.env,l.cat,l.desc,l.ori,brl(l.val)].map(esc).join(" · ")+"</b>"};["fcd","fcx","fco"].forEach(i=>$(i).oninput=$(i).onchange=pv);pv();
 $("fcok").onclick=comGrava}
function comL(){var ns=CM.rows.filter(x=>CM.sel[x.n]);return {st:"EFETIVADO",dt:isoBr($("fcd").value),tp:"ENTRADA",env:"DROM",cat:"Cachê (Comissionamento)",desc:$("fcx").value.trim(),ori:$("fco").value,val:Math.round(ns.reduce((t,x)=>t+x.v,0)*100)/100,ns:ns.map(x=>x.n)}}
async function comGrava(){var l=comL();if(!l.ns.length)return;if(!/^\d\d\/\d\d\/\d{4}$/.test(l.dt))return st("fcst","Informe a data do pagamento.");if(!l.ori)return st("fcst","Selecione a origem.");
 if(!confirm("Confirmar acerto de "+CM.a+"?\n\n"+l.ns.length+(l.ns.length===1?" show":" shows")+" (Nº "+l.ns.join(", ")+") ficam com comissão Paga.\n\nFLUXO: "+[l.st,l.dt,l.tp,l.env,l.cat,l.desc,l.ori,brl(l.val)].join(" · ")))return;
 var b=$("fcok");b.disabled=true;st("fcst","Gravando…");
 try{var r=await send("fincom",CM.a,{ns:l.ns,l:l});st("fcst","Acerto gravado: linha "+r.linha+" do FLUXO (#"+r.n+"), "+l.ns.length+(l.ns.length===1?" show marcado":" shows marcados")+" como Pago. Saldo atual: "+r.saldo+".",1);
  FD.fluxo.push([r.linha,r.n,l.st,brIso(l.dt),l.tp,l.env,l.cat,l.desc,l.ori,l.val]);CM.rows.forEach(x=>{if(l.ns.indexOf(x.n)>=0)x.pago=true});CM.sel={};var m=$("fcst").textContent;comTab();st("fcst",m,1)}
 catch(e){st("fcst","Não gravou: "+(e.message||e));b.disabled=false}}
function comissao(){var B=$("tfc");if(!B.dataset.ok){B.dataset.ok=1;var d=new Date(),pm=new Date(d.getFullYear(),d.getMonth()-1,1);CM.y=pm.getFullYear();CM.m=pm.getMonth()+1;var ys=[];for(var y=d.getFullYear()+1;y>=2023;y--)ys.push(y);
  B.innerHTML='<div class="xr-bar"><label>Artista<select id="fca"><option value="">Selecione o artista</option>'+arts().map(a=>"<option>"+esc(a)+"</option>").join("")+'</select></label><label>Mês<select id="fcm">'+MES.map((m,i)=>'<option value="'+(i+1)+'"'+(i+1===CM.m?" selected":"")+">"+m+'</option>').join("")+'</select></label><label>Ano<select id="fcy">'+ys.map(y=>"<option"+(y===CM.y?" selected":"")+">"+y+"</option>").join("")+'</select></label><button type="button" id="fcr" class="fn-b2">Atualizar</button></div><div id="fcl"></div>';
  var ch=()=>{CM.a=$("fca").value;CM.m=+$("fcm").value;CM.y=+$("fcy").value;comLer()};["fca","fcm","fcy"].forEach(i=>$(i).onchange=ch);$("fcr").onclick=()=>{FD=null;ch()};comLer()}}

/* ---------- Fluxo: novo lançamento, listas (DADOS) e lançamentos do mês ---------- */
var FX={y:0,m:0};
function fluxo(f){var B=$("tfx");carregando("tfx",f).then(()=>{var Ls=FD.listas,d=new Date();if(!FX.y){FX.y=d.getFullYear();FX.m=d.getMonth()+1}var ys=[];for(var y=d.getFullYear()+1;y>=2023;y--)ys.push(y);
 B.innerHTML='<h3 class="fn-h">Novo lançamento</h3><div class="fn-form"><label>Status<select id="fxs">'+opts(Ls.status,"EFETIVADO")+'</select></label><label>Data<input id="fxd" type="date" value="'+brIso(hoje())+'"></label><label>Tipo<select id="fxt">'+opts(Ls.tipo,"SAÍDA")+'</select></label><label>Envolvido<select id="fxe">'+opts(Ls.envolvidos,"DROM")+'</select></label><label>Categoria<select id="fxc"></select></label><label class="fn-wide">Descrição<input id="fxx"></label><label>Origem<select id="fxo">'+opts(Ls.origens,"DROM")+'</select></label><label>Valor (R$)<input id="fxv" inputmode="decimal" placeholder="0,00"></label></div>'+
 '<div class="fn-prev" id="fxp"></div><div class="xr-acts"><button id="fxok" class="xr-b1">Gravar no FLUXO</button><button type="button" id="fxr" class="fn-b2">Atualizar</button></div><div id="fxst" class="xr-st" role="status"></div>'+
 '<details class="fn-ls"><summary>Listas (aba DADOS): incluir ou renomear</summary><div id="fxl"></div></details>'+
 '<h3 class="fn-h">Lançamentos</h3><div class="xr-bar"><label>Mês<select id="fxm"><option value="0">Ano todo</option>'+MES.map((m,i)=>'<option value="'+(i+1)+'"'+(i+1===FX.m?" selected":"")+">"+m+"</option>").join("")+'</select></label><label>Ano<select id="fxy">'+ys.map(y=>"<option"+(y===FX.y?" selected":"")+">"+y+"</option>").join("")+'</select></label></div><div id="fxlist"></div>';
 var cat=()=>{var L=nh($("fxt").value)==="ENTRADA"?Ls.entradas:Ls.saidas,v=$("fxc").value;$("fxc").innerHTML=opts(L,L.indexOf(v)>=0?v:L[0])};cat();
 var pv=()=>{var l=fxL();$("fxp").innerHTML="Linha no FLUXO: <b>"+[l.st,l.dt,l.tp,l.env,l.cat,l.desc||"(descrição)",l.ori,l.val>0?brl(l.val):"(valor)"].map(esc).join(" · ")+"</b>"};
 ["fxs","fxd","fxt","fxe","fxc","fxx","fxo","fxv"].forEach(i=>{$(i).oninput=$(i).onchange=()=>{if(i==="fxt")cat();pv()}});pv();
 $("fxok").onclick=fxGrava;$("fxr").onclick=()=>fluxo(1);["fxm","fxy"].forEach(i=>$(i).onchange=()=>{FX.m=+$("fxm").value;FX.y=+$("fxy").value;fxLista()});fxLista();listas()}).catch(()=>{})}
function fxL(){return {st:$("fxs").value,dt:isoBr($("fxd").value),tp:$("fxt").value,env:$("fxe").value,cat:$("fxc").value,desc:$("fxx").value.trim(),ori:$("fxo").value,val:Math.round((num($("fxv").value)||0)*100)/100}}
async function fxGrava(){var l=fxL();if(!/^\d\d\/\d\d\/\d{4}$/.test(l.dt))return st("fxst","Informe a data.");if(!l.desc)return st("fxst","Informe a descrição.");if(!(l.val>0))return st("fxst","Informe o valor.");
 if(!confirm("Gravar no FLUXO?\n\n"+[l.st,l.dt,l.tp,l.env,l.cat,l.desc,l.ori,brl(l.val)].join(" · ")))return;var b=$("fxok");b.disabled=true;st("fxst","Gravando…");
 try{var r=await send("finlanc","",{l:l});FD.fluxo.push([r.linha,r.n,l.st,brIso(l.dt),l.tp,l.env,l.cat,l.desc,l.ori,l.val]);$("fxx").value="";$("fxv").value="";fxLista();st("fxst","Gravado: linha "+r.linha+" (#"+r.n+"). Saldo atual: "+r.saldo+".",1)}
 catch(e){st("fxst","Não gravou: "+(e.message||e))}finally{b.disabled=false}}
function fxLista(){var B=$("fxlist"),y=FX.y,m=FX.m,L=FD.fluxo.filter(l=>{var d=String(l[3]);if(!/^\d{4}-\d\d-\d\d$/.test(d)){var q=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(d);return q&&+q[3]===y&&(!m||+q[1]===m||+q[2]===m)}return +d.slice(0,4)===y&&(!m||+d.slice(5,7)===m)}).slice().reverse(),
 en=L.filter(l=>nh(l[4])==="ENTRADA"&&nh(l[2])==="EFETIVADO").reduce((t,l)=>t+(+l[9]||0),0),sa=L.filter(l=>nh(l[4])==="SAÍDA"&&nh(l[2])==="EFETIVADO").reduce((t,l)=>t+(+l[9]||0),0),bad=L.filter(l=>!/^\d{4}-\d\d-\d\d$/.test(String(l[3])));
 B.innerHTML='<div class="fn-sum"><span>Entradas: <b>'+brl(en)+'</b></span><span>Saídas: <b>'+brl(sa)+'</b></span><span>Resultado: <b>'+brl(en-sa)+"</b></span></div>"+(bad.length?'<p class="fn-w">'+bad.length+(bad.length===1?" lançamento":" lançamentos")+" com data em texto (não entra nos totais do ANALÍTICO): linha "+bad.map(l=>l[0]+" ("+esc(l[3])+")").join(", ")+". Corrija na planilha.</p>":"")+
 (L.length?'<div class="fn-tw"><table class="fn-t"><thead><tr><th>#</th><th>Data</th><th>Status</th><th>Tipo</th><th>Envolvido</th><th>Categoria</th><th>Descrição</th><th>Origem</th><th class="fn-r">Valor</th></tr></thead><tbody>'+
 L.map(l=>'<tr class="'+(nh(l[4])==="ENTRADA"?"fn-en":"fn-sa")+'"><td>'+esc(l[1])+"</td><td>"+esc(isoBr(l[3]))+"</td><td>"+esc(l[2])+"</td><td>"+esc(l[4])+"</td><td>"+esc(l[5])+"</td><td>"+esc(l[6])+"</td><td>"+esc(l[7])+"</td><td>"+esc(l[8])+'</td><td class="fn-r">'+(typeof l[9]==="number"?brl(l[9]):esc(l[9]))+"</td></tr>").join("")+"</tbody></table></div>":'<p class="xr-hint">Nenhum lançamento no período.</p>')}
function listas(){var B=$("fxl"),Ls=FD.listas,N={entradas:"Categorias de entrada",saidas:"Categorias de saída",envolvidos:"Envolvidos",origens:"Origens (contas)"};
 B.innerHTML='<p class="xr-hint">Renomear troca o nome também em todos os lançamentos do FLUXO. Para artista novo, inclua em Envolvidos (marcando "artista") e em Origens.</p>'+Object.keys(N).map(k=>'<div class="fn-lst"><b>'+N[k]+'</b><ul>'+Ls[k].map(x=>'<li><span>'+esc(x)+'</span><button type="button" class="fn-ed" data-k="'+k+'" data-v="'+esc(x)+'" title="Renomear" aria-label="Renomear"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button></li>').join("")+
 '</ul><div class="fn-add"><input placeholder="novo item" data-k="'+k+'">'+(k==="envolvidos"?'<label class="xr-ck"><input type="checkbox" data-art="1"> artista</label>':"")+'<button type="button" class="fn-plus" data-k="'+k+'" title="Incluir" aria-label="Incluir">+</button></div></div>').join("")+'<div id="flst" class="xr-st" role="status"></div>';
 B.querySelectorAll(".fn-plus").forEach(b=>b.onclick=async()=>{var k=b.dataset.k,box=b.parentNode,nm=box.querySelector("input[data-k]").value.trim(),art=box.querySelector("input[data-art]");if(!nm)return;
  if(!confirm("Incluir \""+nm+"\" em "+N[k]+"?"))return;st("flst","Gravando…");try{await send("findados","",{acao:"add",lista:k,nome:nm,art:art&&art.checked?1:0});await ler(1);fluxo();st("flst","Incluído: "+nm,1)}catch(e){st("flst","Não gravou: "+(e.message||e))}});
 B.querySelectorAll(".fn-ed").forEach(b=>b.onclick=async()=>{var k=b.dataset.k,ant=b.dataset.v,nm=prompt("Novo nome para \""+ant+"\" ("+N[k]+"):",ant);if(!nm||(nm=nm.trim())===ant)return;
  if(!confirm("Renomear \""+ant+"\" para \""+nm+"\"?\nTambém troca nos lançamentos do FLUXO."))return;st("flst","Gravando…");try{var r=await send("findados","",{acao:"ren",lista:k,antigo:ant,nome:nm});await ler(1);fluxo();st("flst","Renomeado ("+r.trocas+" células).",1)}catch(e){st("flst","Não gravou: "+(e.message||e))}})}

/* ---------- Analítico e Resumo (valores exibidos na planilha) ---------- */
var AN={y:0};
function tabela(V,cls){return'<div class="fn-tw"><table class="fn-t '+(cls||"")+'">'+V.map((r,i)=>"<tr>"+r.map((c,j)=>(i===0?"<th":"<td"+(j>1?' class="fn-r"':""))+">"+esc(c)+(i===0?"</th>":"</td>")).join("")+"</tr>").join("")+"</table></div>"}
function analitico(f){var B=$("tfn");carregando("tfn",f).then(()=>{var ys=Object.keys(FD.analitico).map(Number).sort((a,b)=>b-a);if(!AN.y)AN.y=ys.indexOf(new Date().getFullYear())>=0?new Date().getFullYear():ys[0];
 var V=FD.analitico[AN.y]||[],sal=V[0]||[],cab=V.find(r=>r[0]==="#"),rows=V.filter(r=>/^\d+(\.\d+)?$/.test(String(r[0]).trim())&&String(r[1]).trim()),sald=V.find(r=>r[0]==="SALDO EMPRESA");
 B.innerHTML='<div class="xr-bar"><label>Ano<select id="fny">'+ys.map(y=>"<option"+(y===AN.y?" selected":"")+">"+y+"</option>").join("")+'</select></label><button type="button" id="fnr" class="fn-b2">Atualizar</button></div>'+
 '<div class="fn-sum"><span>Saldo '+AN.y+": <b>"+esc(sal[14]||"-")+"</b></span></div>"+tabela([cab||[]].concat(rows.map(r=>r.slice(0,15))).concat(sald?[["","Saldo empresa"].concat(sald.slice(2,15))]:[]),"fn-an");
 B.querySelectorAll(".fn-an tr").forEach(tr=>{var c=tr.children[0];if(c&&/^\d+$/.test(c.textContent.trim()))tr.classList.add("fn-tot")});
 $("fny").onchange=()=>{AN.y=+$("fny").value;analitico()};$("fnr").onclick=()=>analitico(1)}).catch(()=>{})}
function resumo(f){var B=$("tfs");carregando("tfs",f).then(()=>{var O=FD.origem.filter(r=>String(r[0]).trim()),A=FD.artistas.filter((r,i)=>i===0||String(r[1]).trim());
 B.innerHTML='<div class="xr-bar"><button type="button" id="fsr" class="fn-b2">Atualizar</button><small class="fn-em">lido em '+esc(FD.em)+'</small></div><div class="fn-sum"><span>Saldo atual (FLUXO): <b>'+esc(FD.saldo)+"</b></span></div>"+
 '<h3 class="fn-h">Contas (ORIGEM)</h3>'+tabela(O.map(r=>[r[0],r[2],r[3],r[4]]).map((r,i)=>i===0?["Conta","Atual","Real","Diferença"]:r))+'<h3 class="fn-h">Artistas</h3>'+tabela(A.map(r=>r.slice(1,7)));$("fsr").onclick=()=>resumo(1)}).catch(()=>{})}

var css=document.createElement("style");css.textContent=
'.fn-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:2px 0 14px}.fn-tabs button{font:700 13px system-ui;padding:8px 14px;border-radius:20px;border:2px solid #0000FF;background:#fff;color:#0000FF;cursor:pointer}.fn-tabs button.on{background:#0000FF;color:#fff}'+
'.fn-tw{overflow-x:auto;margin:6px 0 10px}.fn-t{border-collapse:collapse;font-size:13px;width:100%;min-width:560px}.fn-t th,.fn-t td{padding:6px 8px;border-bottom:1px solid #e5e5e5;text-align:left;vertical-align:top}.fn-t th{font-size:11px;text-transform:uppercase;color:#555;background:#f6f6f6;white-space:nowrap}.fn-t .fn-r{text-align:right;white-space:nowrap}.fn-t small{color:#777}.fn-pg td{color:#888}.fn-tot td{font-weight:700;background:#f3f3ff}'+
'.fn-sum{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px;margin:6px 0}.fn-w{color:#b45309;font-size:13px}.fn-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;margin:10px 0}.fn-form label{display:flex;flex-direction:column;gap:3px;font-size:11px;font-weight:700;color:#555;text-transform:uppercase}.fn-form .fn-wide{grid-column:span 2}'+
'.fn-form input,.fn-form select,.fn-add input{font:14px system-ui;height:36px;box-sizing:border-box;padding:0 8px;border:1px solid #c9c9c9;border-radius:8px;background:#fff;color:#111;text-transform:none;min-width:0}.fn-prev{font-size:13px;color:#333;background:#f6f6ff;border-radius:8px;padding:8px 10px;margin:4px 0 8px}'+
'.fn-b2{font:700 13px system-ui;padding:8px 14px;border-radius:10px;border:2px solid #0000FF;background:#fff;color:#0000FF;cursor:pointer;height:36px}.fn-h{font-size:15px;margin:18px 0 6px}.fn-em{color:#777;align-self:center}'+
'.fn-ls{margin:10px 0;border:1px solid #e5e5e5;border-radius:10px;padding:8px 12px}.fn-ls summary{cursor:pointer;font-weight:700;font-size:14px}.fn-lst{margin:10px 0}.fn-lst ul{list-style:none;padding:0;margin:4px 0;display:flex;flex-wrap:wrap;gap:6px}.fn-lst li{display:flex;align-items:center;gap:4px;background:#f3f3f3;border-radius:14px;padding:3px 6px 3px 10px;font-size:13px}'+
'.fn-ed{border:0;background:none;color:#0000FF;cursor:pointer;padding:2px;display:flex}.fn-add{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.fn-plus{font:700 18px system-ui;width:36px;height:36px;border-radius:50%;border:0;background:#0000FF;color:#fff;cursor:pointer}'+
'@media(max-width:640px){.fn-form{grid-template-columns:1fr 1fr}.fn-form .fn-wide{grid-column:1/-1}}';
document.head.appendChild(css);
if(typeof $("tf")!=="undefined"&&$("tf")&&$("tf").style.display!=="none")window.renderF();
})();
