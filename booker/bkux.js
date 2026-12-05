/* DROM Booker · formulário otimizado (cards Show, Horários, Contratante, Rider e produção, Venda e pagamento, Documento).
   Só reorganiza a tela: os mesmos campos (mesmos ids, mesmos eventos) de s3.js/bx.js são movidos para os cards.
   Nada muda no que é gravado nem nos textos/arquivos gerados. */
(function(){
var X=window.BXUX||{},bar=X.bar,similar=X.similar,FSUG=X.FSUG||[],ck=X.ck,allArts=X.allArts;
var $=function(i){return document.getElementById(i)};
var IC={
 show:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
 hrs:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
 ct:'<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
 rp:'<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5h6v2M4 12h16"/>',
 vp:'<path d="M12 4v16M16 7.5c-.8-1-2.2-1.5-4-1.5-2.2 0-4 1-4 3s2 2.6 4 3 4 1 4 3-1.8 3-4 3c-1.8 0-3.3-.6-4.2-1.7"/>',
 doc:'<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h5M9.5 15.5h5"/>',
 sug:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 pin:'<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[k]+'</svg>'}
var css=document.createElement("style");css.id="uxcss";css.textContent=
'#forms .uxc{border-left:4px solid #FF5B1F;padding-top:14px}'
+'#forms .uxh{display:flex;align-items:center;gap:10px;margin:0 0 10px}#forms .uxh i{width:30px;height:30px;border-radius:50%;background:#FF5B1F;color:#fff;display:inline-flex;align-items:center;justify-content:center;flex:none}'
+'#forms .uxh b{font-size:13px;letter-spacing:.06em;text-transform:uppercase;flex:1}#forms .uxn{font-size:11px;font-weight:700;padding:2px 8px;border-radius:10px;background:#ffe3d6;color:#b23a0b}#forms .uxn.z{background:#eee;color:#666}'
+'#forms .uxg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:12px;row-gap:0;grid-auto-flow:row}#forms .uxg>*{min-width:0;grid-row:span 3;margin:0 0 12px}#forms .uxg>.w2{grid-column:span 2}#forms .uxg>.wf,#forms .uxg>.u3{grid-column:1/-1}'
/* grade única: cada campo = 3 linhas (rótulo, campo, ajuda) alinhadas com os vizinhos (subgrid); mesma altura para input/select */
+'#forms .uxg>label{display:grid;grid-template-rows:subgrid;row-gap:4px;align-content:start;padding:0;gap:4px 0}#forms .uxg>label>span:first-child{align-self:end;font-size:13px;line-height:17px;margin:0;display:block}'
+'#forms .uxg>label>.uxx{grid-row:3;display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0}#forms .uxg>label>.uxx:empty{display:none}#forms .uxg>label>.uxx>small,#forms .uxg>label>.uxx>.fhl,#forms .uxg>label>.uxx>.uxhint{margin:0}#forms .uxg>label>.uxx>*{max-width:100%}'
+'#forms .uxg>label>input:not([type=checkbox]),#forms .uxg>label>select,#forms .uxg>label>.uxcm{grid-row:2;align-self:start}#forms .uxg>label>input:not([type=checkbox]):not([type=radio]),#forms .uxg>label>select,#forms .uxg>label>.uxcm>input{height:40px;min-height:40px;box-sizing:border-box;padding:0 10px;margin:0;width:100%;font-size:15px;line-height:normal;border-radius:9px}'
+'#forms .uxg>label>textarea{grid-row:2;box-sizing:border-box;width:100%;margin:0;min-height:80px}#forms .uxg>label>.er{grid-row:3;margin:0}'
+'#forms .uxcm{display:flex;gap:6px;min-width:0}#forms .uxcm input{flex:1;min-width:0}#forms .uxtg{display:flex;flex:none;height:40px;border:1px solid #d9d9d9;border-radius:9px;overflow:hidden;box-sizing:border-box}#forms .uxtg button{border:0;border-radius:0;margin:0;height:100%;min-width:38px;padding:0 9px;background:#fff;color:#555;font:700 13px/1 inherit;cursor:pointer}#forms .uxtg button+button{border-left:1px solid #d9d9d9}#forms .uxtg button.on{background:#FF5B1F;color:#0a0a0a}'
+'#forms .uxset .hrr input{height:40px;box-sizing:border-box;border:1px solid #d9d9d9;border-radius:9px;padding:0 8px;margin:0;font:inherit;font-size:15px;width:100%;min-width:0;background:#fff;color:inherit}#forms .uxset .hrr input:focus{outline:0;border-color:#FF5B1F}#forms .uxset .hrx{height:40px;align-self:end}'
+'#forms details.uxcd .fg{column-gap:12px;row-gap:12px}#forms details.uxcd .fg>label>span{font-size:13px;line-height:17px;margin-bottom:4px}#forms details.uxcd .fg>label>input,#forms details.uxcd .fg>label>select{height:40px;box-sizing:border-box;padding:0 10px;margin:0;width:100%;font-size:15px;border-radius:9px}'
+'#forms .uxg>.uxs{margin:6px 0 2px}#forms .uxg>.uxset,#forms .uxg>.uxsg,#forms .uxg>details{margin-bottom:12px}'
+'#forms .uxs{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#666;margin:6px 0 2px;grid-column:1/-1}'
+'#forms .uxset{grid-column:1/-1;background:#fff3ec;border-radius:10px;padding:10px 12px;margin-top:6px}#forms .uxset .hrt{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#b23a0b;margin-bottom:6px}'
+'#forms .uxset .hrr{display:grid;grid-template-columns:48px repeat(3,minmax(0,1fr)) 34px;gap:6px;background:#fff;border:1px solid #ffd2bf;border-radius:10px;padding:6px 8px;margin-bottom:6px;align-items:center}#forms .uxset .hrr:before{content:attr(data-set);font-size:12px;font-weight:700;color:#FF5B1F;min-width:44px}'
+'#forms .uxset .hra{border:1.5px dashed #FF5B1F;color:#b23a0b;background:transparent;font-weight:700}#forms .uxtot{font-size:13px;margin-right:10px}#forms .uxtot b{color:#FF5B1F}'
+'#forms .uxd{font-size:10px;font-weight:700;background:#c5221f;color:#fff;border-radius:4px;padding:0 4px;margin-left:5px;vertical-align:1px}#forms label.uxdoc>span:first-child{color:#b23a0b}'
+'#forms .uxdow{color:#FF5B1F;font-weight:700;margin-left:6px;font-size:11px}#forms .uxhint{display:block;font-size:11px;color:#888;margin-top:3px;line-height:1.3}'
+'#forms .uxsg{grid-column:1/-1;border:1px solid #eee;border-radius:10px;padding:10px;margin-top:4px}#forms .uxsg>p{margin:0 0 8px;font-size:12px;font-weight:700;display:flex;gap:6px;align-items:center}#forms .uxsg>p svg{color:#FF5B1F}'
+'#forms .uxsgl{display:grid;grid-template-columns:1fr 1fr;gap:8px}#forms .uxsgi{border:1px solid #eee;border-radius:8px;padding:7px 9px;display:flex;gap:8px;align-items:center;font-size:12px}#forms .uxsgi div{flex:1;min-width:0}#forms .uxsgi small{display:block;color:#888;font-size:11px}'
+'#forms .uxsgi.at{border-color:#FF5B1F;background:#fff3ec}#forms .uxsgi em{color:#FF5B1F;font-style:normal;font-weight:700;font-size:11px}#forms .uxsgi button{border:1.5px solid #FF5B1F;color:#FF5B1F;background:#fff;border-radius:16px;padding:4px 10px;font-size:12px;white-space:nowrap}'
+'#forms .uxnote{font-size:11px;color:#888;margin:6px 0 0}#forms details.uxcd{grid-column:1/-1;border:1px solid #eee;border-radius:10px;margin-top:8px}#forms details.uxcd>summary{cursor:pointer;padding:10px 12px;font-size:13px;font-weight:700;display:flex;gap:8px;align-items:center}#forms details.uxcd>summary small{font-weight:400;color:#888}'
+'#forms details.uxcd>.p{box-shadow:none;border:0;margin:0;padding:6px 12px 12px}#forms details.uxcd>.p h2{font-size:11px}'
+'#forms .uxtip{border:2px solid #FF5B1F;background:#fff8f4;border-left-width:4px}#forms .uxtip .uxh b{text-transform:none;letter-spacing:0;font-size:14px}#forms .uxtip .uxsub{font-size:12px;color:#b23a0b;margin:-6px 0 10px 40px}'
+'#forms .uxck{display:grid;grid-template-columns:1fr 1fr;gap:8px}#forms .uxck label{flex-direction:row!important;align-items:center;gap:8px;border:1px solid #eee;border-radius:8px;padding:8px 10px;background:#fff;font-size:12px;color:#888}#forms .uxck input{accent-color:#FF5B1F;width:16px;height:16px;margin:0 8px 0 0!important;flex:none}#forms .uxck b{color:#222}'
+'#forms .uxta{display:flex;justify-content:flex-end;gap:8px;margin-top:10px}#forms .uxta button{border-radius:20px;padding:8px 16px}#forms .uxta .pri{background:#FF5B1F;border-color:#FF5B1F;color:#fff}'
+'#ux-hrs .uxg>label small,#ux-hrs .hrb .fhl,#ux-show label small{display:none}#forms .uxset .hrb{display:flex;align-items:center;flex-wrap:wrap;gap:6px}'
+'#opt.uxe{display:none}#dsug,.dvsg{display:none}'
+'@media (max-width:700px){#forms .uxg{grid-template-columns:1fr 1fr}#forms .uxg>.w2{grid-column:1/-1}#forms .uxsgl,#forms .uxck{grid-template-columns:1fr}#forms .uxset .hrr:before{min-width:38px}}';
document.head.appendChild(css);

/* cards: [id, título, ícone, itens]; item = id do input | ["s","Subtítulo"] | ["x",função que cria o bloco] ; rótulos novos em RL */
var CARDS=[
 ["show","Show","show",["f_st","f_dt","f_cat","f_ev","f_loc","f_cid","f_end_local"]],
 ["hrs","Horários","hrs",[["s","Evento"],"f_hi","f_hf",["x",sets]]],
 ["ct","Contratante","ct",["f_cont","f_tel",["x",ctList],["x",ctData]]],
 ["rp","Rider e produção","rp",["f_eq","o_rt","f_hosp","o_desp","f_prod","f_rid","o_rh","o_rhtxt","f_obs","o_fx"]],
 ["vp","Venda e pagamento","vp",["f_cach","f_com","f_vend","o_pag","o_dias","f_dsin","f_pg_forma","f_ctr","f_nf","o_payee"]],
 ["doc","Documento","doc",["o_vform",["x",docNote]]]];
var RL={f_hi:"Início",f_hf:"Fim",f_tel:"Telefone / WhatsApp",f_prod:"Equipe (pessoas)",o_pag:"Condição de pagamento",o_p1pct:"% da 1ª parcela",o_dias:"Prazo da 1ª parcela (dias)",
 o_rt:"Rider técnico (documento)",o_desp:"Deslocamento e hospedagem (documento)",o_rh:"Rider no documento",o_fx:"Rider de efeitos (WhatsApp)",o_vform:"Validade da proposta (dias)"};
var HINT={f_pg_forma:"resumo do pagamento para a agenda, ex.: 50% até 10/01, 50% pós show; dia do evento; pago"};
var WIDE={f_ev:"w2",f_loc:"",f_end_local:"w2",f_cont:"w2",f_tel:"",f_rid:"w2",f_obs:"wf",o_rhtxt:"wf",f_pg_forma:"w2"};
/* sem card: continuam na página (ocultos) para nada deixar de funcionar */
/* fora da tela (continuam gravados e preenchidos sozinhos): data da proposta = dia da criação; data de aprovação = ao virar Show confirmado */
var HIDE=["f_dprop","f_dapr","f_n","f__num","f_dow","f_desp","f_liq","f__comr","f_rec","f_recpor","f_drec"];
var HOLD="uxhold";
function hold(){var h=$(HOLD);if(!h){h=document.createElement("div");h.id=HOLD;h.hidden=true;document.querySelector("#t-d .dvmain").appendChild(h)}return h}
function lab(id){var e=$(id);return e?(e.closest("label")||e):null}
function dt4(s){var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(String(s||""));return m?m[3]+"/"+m[2]+"/"+m[1]:""}
/* antes de s3/bx reconstruírem: devolve o que foi movido para onde eles esperam */
function back(opts){var og=$("optg"),h=hold();
 document.querySelectorAll("#forms [data-ux=o]").forEach(function(l){if(opts)l.remove();else og.appendChild(l)});
 document.querySelectorAll("#forms [data-ux=p]").forEach(function(p){h.appendChild(p)});
 if(!opts)[].slice.call(h.children).forEach(function(e){if(e.getAttribute("data-ux")!=="p")e.remove()})}
function sets(){var w=$("hrsw");if(!w)return null;var d=document.createElement("div");d.className="uxset";d.appendChild(w);decoSets();return d}
function decoSets(){var w=$("hrsw");if(!w)return;var R=w.querySelectorAll(".hrr"),t=w.querySelector(".hrt");
 if(t)t.textContent=R.length>1?"Sets do artista ("+R.length+")":"Set do artista";
 R.forEach(function(r,i){r.setAttribute("data-set","Set "+(i+1))});var a=w.querySelector(".hra");if(a)a.textContent="+ Adicionar set";
 var hb=w.querySelector(".hrb");if(hb){var tt=hb.querySelector(".uxtot");if(R.length>1){var m=0;R.forEach(function(r){var x=/^(\d+):(\d\d)$/.exec((r.querySelectorAll("input")[2]||{}).value||"");if(x)m+=+x[1]*60+ +x[2]});
  if(!tt){tt=document.createElement("span");tt.className="uxtot";hb.insertBefore(tt,hb.firstChild)}tt.innerHTML="Total no palco: <b>"+Math.floor(m/60)+"h"+String(m%60).padStart(2,"0")+"</b>"}else if(tt)tt.remove()}}
new MutationObserver(function(){var w=$("hrsw");if(w&&!w._ux){w._ux=1;decoSets();new MutationObserver(function(){if(!w._dc){w._dc=1;decoSets();w._dc=0}}).observe(w,{childList:true})}}).observe(document.body,{childList:true,subtree:true});
/* contratantes que já fecharam neste local (todas as planilhas); nada é trocado sozinho */
function ctList(){var r=cur_(),loc=nrm(r.loc||"").trim();if(!loc)return null;var G={},nn=0;
 allArts().forEach(function(a){(BASE[a].p||[]).forEach(function(p){if(a===cur.a&&p===cur.p)return;var q=R(a,p);if(nrm(q.loc||"").trim()!==loc)return;if(!/show (realizado|confirmado)/i.test(q.st||""))return;var nm=String(q.cont||"").trim();if(!nm||/^drom/i.test(nm))return;
  var t=String(q.tel||"").replace(/\D/g,""),k=t.length>=8?t.slice(-8):"n|"+nrm(nm);var g=G[k]||(G[k]={nm:nm,tel:q.tel||"",n:0,ul:""});g.n++;nn++;if(String(q.dt||"")>g.ul){g.ul=String(q.dt||"");g.nm=nm;if(q.tel)g.tel=q.tel}})});
 var L=Object.keys(G).map(function(k){return G[k]}).sort(function(a,b){return b.n-a.n||(a.ul<b.ul?1:-1)});if(!L.length)return null;
 var ct=String(r.tel||"").replace(/\D/g,"").slice(-8),cn=nrm(r.cont||"").trim();
 var d=document.createElement("div");d.className="uxsg";d.setAttribute("data-ux","x");
 d.innerHTML='<p>'+ic("pin")+'Contratantes que já fecharam em '+esc(r.loc)+' <span class="mu">('+L.length+')</span></p><div class="uxsgl">'+L.slice(0,6).map(function(g,i){var at=(ct&&String(g.tel).replace(/\D/g,"").slice(-8)===ct)||(!ct&&cn&&nrm(g.nm).trim()===cn);
  return'<div class="uxsgi'+(at?" at":"")+'"><div><b>'+esc(g.nm)+'</b><small>'+esc(g.tel||"sem telefone")+" · "+g.n+" show"+(g.n>1?"s":"")+'</small><small>último '+esc(dt4(g.ul))+'</small></div>'+(at?'<em>atual</em>':'<button type="button" data-i="'+i+'">Usar este</button>')+'</div>'}).join("")+'</div><p class="uxnote">Nada é trocado sozinho: escolha um e clique em Usar este.</p>';
 d.querySelectorAll("button[data-i]").forEach(function(b){b.onclick=function(){var g=L[+b.dataset.i];[["cont",g.nm],["tel",g.tel]].forEach(function(x){var i=$("f_"+x[0]);if(i){i.value=x[1];i.dispatchEvent(new Event("input",{bubbles:true}))}});
  try{buildCForm()}catch(e){}bar();toast("Contratante "+g.nm+" — confira e salve");build()}});return d}
function ctData(){var d=document.createElement("details");d.className="uxcd";d.setAttribute("data-ux","x");if(window._uxcd)d.open=true;d.ontoggle=function(){window._uxcd=d.open};
 d.innerHTML='<summary>'+ic("doc")+'Dados para o contrato <small>CPF/CNPJ, endereço, e-mail, representante</small></summary>';
 ["cdd","cpaste"].forEach(function(id){var e=$(id);if(e){var p=e.closest(".p");p.setAttribute("data-ux","p");d.appendChild(p)}});return d}
function docNote(){var p=document.createElement("p");p.className="uxnote u3";p.textContent="Vale para WhatsApp, Word e PDF; a data do documento é sempre a do dia em que é gerado. Campos [PREENCHER] aparecem em amarelo nos arquivos.";return p}
function filled(l){var i=l.querySelector("input,select,textarea");if(!i)return null;var v=String(i.value||"").trim();return v&&v!=="—"&&v!=="a definir"}
/* sugestões (antes "Já tocamos aqui"): mesmas regras de bx.js (FSUG/similar); aplica só o que for marcado */
var IGN={};
function sugCard(){var r=cur_();if(!r||IGN[ck()]||!(r.loc||r.ev))return null;var L=similar(r,1);if(!L.length)return null;var b=L[0],q=b.r,S=[];
 FSUG.forEach(function(f){var v=q[f[0]],cv=r[f[0]];if((cv===undefined||cv===null||cv===""||cv==="a definir")&&v!==undefined&&v!==null&&v!==""&&v!=="a definir")S.push([f[0],f[1],v])});if(!S.length)return null;
 var lo=nrm(r.loc||"").trim(),same=lo?L.filter(function(x){return nrm(x.r.loc||"").trim()===lo}):[],arts=[];same.forEach(function(x){if(arts.indexOf(x.a)<0)arts.push(x.a)});
 var c=document.createElement("div");c.className="p uxc uxtip";c.setAttribute("data-ux","x");
 c.innerHTML='<div class="uxh"><i>'+ic("sug")+'</i><b>Sugestões'+(same.length?": "+same.length+" show"+(same.length>1?"s":"")+" em "+esc(r.loc):"")+'</b></div>'
  +'<div class="uxsub">Base: '+esc(dt4(q.dt))+(b.a!==cur.a?" · "+esc(b.a):"")+" · "+esc((q.ev||q.loc||"").trim())+(arts.length?" · artistas: "+esc(arts.join(", ")):"")+'</div>'
  +'<div class="uxck">'+S.map(function(s,i){return'<label><input type="checkbox" checked data-i="'+i+'">'+esc(s[1])+' <b>'+esc(s[0]==="cach"?money(s[2]):String(s[2]).split("\n")[0].slice(0,40))+'</b></label>'}).join("")+'</div>'
  +'<div class="uxta"><button type="button" class="ig">Ignorar</button><button type="button" class="pri ap"></button></div>';
 var ap=c.querySelector(".ap"),upd=function(){var n=c.querySelectorAll(".uxck input:checked").length;ap.textContent="Aplicar "+n+" selecionado"+(n===1?"":"s");ap.disabled=!n};upd();c.querySelector(".uxck").onchange=upd;
 c.querySelector(".ig").onclick=function(){IGN[ck()]=1;c.remove()};
 ap.onclick=function(){var k=ck(),o=OV[k]||(OV[k]={});c.querySelectorAll(".uxck input:checked").forEach(function(i){var s=S[+i.dataset.i];o[s[0]]=s[2]});buildForms();buildOpts();renderSum();renderAll();bar();toast("Sugestões aplicadas — confira e salve")};
 return c}
function build(){var F=$("forms");if(!F||!cur)return;var h=hold();
 F.querySelectorAll("[data-ux=o]").forEach(function(l){$("optg").appendChild(l)});F.querySelectorAll("[data-ux=p]").forEach(function(p){h.appendChild(p)});
 var olds=[].slice.call(F.children);var frag=document.createDocumentFragment(),sc=sugCard();if(sc)frag.appendChild(sc);
 CARDS.forEach(function(c){var card=document.createElement("div");card.className="p uxc";card.id="ux-"+c[0];card.setAttribute("data-ux","c");
  card.innerHTML='<div class="uxh"><i>'+ic(c[2])+'</i><b>'+c[1]+'</b><span class="uxn"></span></div><div class="uxg"></div>';var g=card.querySelector(".uxg");
  c[3].forEach(function(it){if(Array.isArray(it)){if(it[0]==="s"){var s=document.createElement("div");s.className="uxs";s.textContent=it[1];g.appendChild(s)}else{var x=it[1]();if(x)g.appendChild(x)}return}
   var l=lab(it);if(!l)return;var sp=l.querySelector("span");if(RL[it]&&sp)sp.textContent=RL[it];
   if(it.indexOf("o_")===0){l.setAttribute("data-ux","o");l.classList.add("uxdoc");if(sp&&!sp.querySelector(".uxd"))sp.insertAdjacentHTML("beforeend",'<span class="uxd">DOC</span>')}
   if(WIDE[it]!==undefined){l.classList.remove("w2","wf");if(WIDE[it])l.classList.add(WIDE[it])}
   if(HINT[it]&&!l.querySelector(".uxhint"))l.insertAdjacentHTML("beforeend",'<small class="uxhint">'+HINT[it]+'</small>');
   if(it==="f_dt"&&sp&&!$("uxdow")){var dw=document.createElement("span");dw.className="uxdow";dw.id="uxdow";sp.appendChild(dw)}
   g.appendChild(l);wrap(l,it)});frag.appendChild(card)});
 HIDE.forEach(function(id){var l=lab(id);if(l){l.hidden=true;h.appendChild(l)}});
 olds.forEach(function(o){if(o.hasAttribute("data-ux")){o.remove();return}if(!o.querySelector("input:not([type=hidden]),select,textarea")||!o.matches(".p"))o.remove();else{o.hidden=true;h.appendChild(o)}});
 F.appendChild(frag);var opt=$("opt");if(opt)opt.classList.add("uxe");
 var ag=$("gen");if(ag){var ap=ag.closest(".p");ap.setAttribute("data-ux","p");var rs=$("rst");if(rs)rs.hidden=true;F.appendChild(ap)}
 dow();count()}
/* rótulo | campo | ajuda: o que vem depois do campo (dicas, botões) vai para a 3ª linha da grade */
function wrap(l,id){if(l.tagName!=="LABEL")return;var c=l.querySelector("[id='"+id+"']");if(!c||c.parentNode!==l&&!(c.parentNode&&c.parentNode.classList.contains("uxcm")))return;
 var x=l.querySelector(":scope>.uxx");if(!x){x=document.createElement("div");x.className="uxx";l.appendChild(x)}
 var top=c.parentNode.classList.contains("uxcm")?c.parentNode:c,n=top.nextSibling;while(n&&n!==x){var nx=n.nextSibling;x.appendChild(n);n=nx}
 if(id==="f_com")comTg(l,c,x)}
/* comissão: % do líquido ou valor fixo em R$ */
function comTg(l,c,x){var w=c.parentNode.classList.contains("uxcm")?c.parentNode:null;if(!w){w=document.createElement("div");w.className="uxcm";l.insertBefore(w,c);w.appendChild(c);
  var t=document.createElement("div");t.className="uxtg";t.setAttribute("role","group");t.setAttribute("aria-label","Tipo de comissão");t.innerHTML='<button type="button" data-u="%">%</button><button type="button" data-u="R$">R$</button>';w.appendChild(t);
  t.onclick=function(e){var b=e.target.closest("button");if(!b||typeof comSetUnit!=="function")return;comSetUnit(b.dataset.u,c.value);comUi(c,t,x);bar();count();try{renderSum()}catch(er){}}}
 comUi(c,w.querySelector(".uxtg"),x)}
function comUi(c,t,x){var u=typeof comUnit==="function"?comUnit():"%";t.querySelectorAll("button").forEach(function(b){var on=b.dataset.u===u;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false")});
 c.placeholder=u==="R$"?"ex.: 50":"ex.: 20";c.inputMode="decimal";var h=x&&x.querySelector(".fhl");if(h)h.textContent=u==="R$"?"valor fixo em R$ por show":"% sobre o cachê líquido"}
function dow(){var e=$("uxdow"),i=$("f_dow"),d=$("f_dt");if(!e)return;var v=i&&i.value||"";if(!v&&d){var m=/(\d\d)\/(\d\d)\/(\d{4})|(\d{4})-(\d\d)-(\d\d)/.exec(d.value||"");if(m){var D=m[1]?new Date(+m[3],m[2]-1,+m[1]):new Date(+m[4],m[5]-1,+m[6]);v=["domingo","segunda","terça","quarta","quinta","sexta","sábado"][D.getDay()]}}e.textContent=v}
function count(){document.querySelectorAll("#forms .uxc[id^=ux-]").forEach(function(c){var t=0,f=0;
 c.querySelectorAll(".uxg>label,.uxcd #cform>label").forEach(function(l){if(l.hidden||l.style.display==="none")return;var x=filled(l);if(x===null)return;t++;if(x)f++});
 var n=c.querySelector(".uxn");if(!t){n.hidden=true;return}n.hidden=false;n.textContent=f+"/"+t;n.classList.toggle("z",f<t&&f*2<t)})}
document.addEventListener("input",function(e){if(e.target.closest&&e.target.closest("#forms")){if(e.target.id==="f_dt"||e.target.id==="f_dow")dow();count()}},true);
document.addEventListener("change",function(e){if(e.target.closest&&e.target.closest("#forms")){setTimeout(function(){dow();count()},0)}},true);
/* encaixa depois de s3.js + bx.js (todas as camadas já aplicadas) */
var _f=buildForms;buildForms=function(){back(0);_f.apply(this,arguments);build()};
var _o=buildOpts;buildOpts=function(){back(1);_o.apply(this,arguments);build()};
window.UXSUG=function(){var b=$("dsug");if(b)b.innerHTML=""};
if(cur)build();
})();
