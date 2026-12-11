/* DROM · regras únicas de texto da agenda (site, motion da agenda semanal e aba Agenda do Painel).
   AG.casting(s) -> artista do casting atual?   AG.tit(s) -> {t: título (caixa original), ci: cidade, pv: evento privado}
   Linha do Painel (data.js ALL): s[0] dia, s[1] artista, s[2] "Local · Evento", s[3] cidade, s[14] mês índice, s[16] tipo, s[17] local, s[21] evento.
   Tipos: N noite, B bar, L label, U universitária, F formatura, P particular, A aniversário, W casamento, C corporativo. */
(function(root){
var nz=function(x){return String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"")};
// títulos fixos combinados (busca por início do evento, sem acento/caixa)
var FIX=[[/santos anjos/,"Formatura Colégio dos Santos Anjos - JSG"],[/unisul - f\d+/,"Formatura Unisul - Arena Opus"],[/medicina unifebe/,"Formatura Med Unifebe - The Forest"],[/iee - instituto estadual/,"Formatura IEE - MC Centro de Eventos"],[/terceirao colegio militar/,"Formatura Colégio Militar - Celebrate Park"],
 [/colegio coc e az/,"Formatura COC e AZ - Arena Opus"],[/colegio elite palhoca/,"Formatura Colégio Elite - Firenze Centro de Eventos"],
 [/lidia leal gomes/,"Formatura EEB Lídia Leal Gomes - Nova Itália Park Hotel"],[/laercio caldeira/,"Formatura EEB Laércio Caldeira de Andrada - Arena Opus"],
 [/^reveillon joaquina/,"Réveillon Joaquina 2027 - Atôa na Jôa"],[/^reveillon prefeitura de palhoca/,"Réveillon Prefeitura de Palhoça"],[/^recaida/,"Recaída UFSC"],[/^festa de fim do ciclo basico medicina upb/,"Fim do Ciclo Básico Med UPB"],
 [/^cervejada bulls medicina joacaba/,"Cervejada Bulls Medicina - Velvet Music Bar"],[/^pre evento direito ufpr/,"Pré Evento Direito UFPR"],
 [/^noite de gala medicina ufsc/,"Noite de Gala Med UFSC - Alameda Casa Rosa"],[/^corporativo/,"Evento Corporativo"],
 [/^venus - baile das deusas/,"Vênus Baile - Graffi House"],[/levorsse/,"Formatura Colégio Levorsse - Millennium Convention"],
 [/medicina uniplac/,"Formatura Medicina Uniplac - Centroserra"],[/^ibiza$/,"Ibiza Floripa"]];
// ajustes por data/artista (AAAA-MM-DD|índice do artista)
var DIA={"2026-11-23|7":"Risco Zero Estudantil","2026-11-24|7":"Risco Zero Estudantil"};
var LOC={"angra bar & restaurante":"Angra Bar","vegas bar universitario":"Vegas Bar","millennium convention center (ascade)":"Millennium Convention","secret floripa":"Secret"};
// casas noturnas mostram só a casa; estas mantêm "evento - casa"
var EXC=/batukada|baile da brum|cenorita|revoada|sunflower|fomo|honey|cafezin|distorcao|uniboom|conca club|venus|akura|desordem|boiler|drom|label propria|reveillon|^baile d|^wide/;
var ART=/ramonstro|carloto|sena|cenoura|maneira|amaro|josu|cadu vieira/;
function loc(l){l=String(l||"").replace(/\s+-\s+Rua .*$/i,"").replace(/\s*\(2º andar\)/i,"").trim();if(/^arena opus/i.test(l))return"Arena Opus";return LOC[nz(l)]||l}
function iso(s){var y=2023+Math.floor((s[14]-1)/12),m=(s[14]-1)%12+1;return y+"-"+(m<10?"0":"")+m+"-"+(s[0]<10?"0":"")+s[0]}
function form(ev,l){var e=ev.replace(/^baile de formatura\s*(de|do|da)?\s*(-\s*)?/i,"Formatura ").replace(/^formatura\s*-\s*/i,"Formatura ").trim();
 if(/^formatura$/i.test(e)||/particular/i.test(e))return"Formatura Particular";
 var t=l&&nz(e).indexOf(nz(l))<0?e+" - "+l:e;
 if(t.length>44)t=t.replace(/Medicina/g,"Med").replace(/Odontologia/g,"Odonto");
 if(t.length>48)t=t.replace(/\s*\([^)]*\)/g,"");
 return t}
function tit(s){
 var ev=String(s[21]||"").replace(/\s*\(label própria\)/i,"").replace(/\s*\(OMITIR NA AGENDA\)/i,"").trim(),c=String(s[2]||""),
  l=loc(s[17]||(ev&&c.indexOf(" · ")>0?c.slice(0,c.indexOf(" · ")):c)),ty=s[16]||"",ci=s[3]||"",n=nz(ev),raw=nz(s[21]),t,pv=false;
 if(ci&&ci.indexOf("/")<0&&ci!=="Cidade não informada")ci+="/SC";
 var dk=DIA[iso(s)+"|"+s[1]];
 if(/d.trip/.test(n)){t=ev;pv=true;if(!s[3]||s[3]==="Cidade não informada")ci="Florianópolis/SC"}
 else if(ty==="W"||/^casamento|bodas/.test(n)){t="Casamento";pv=true}
 else if(ty==="A"||(ty!=="N"&&ty!=="B"&&/^aniversario/.test(n))){t=/15 anos/.test(n)?"Aniversário 15 Anos":"Evento Particular";pv=true}
 else if(ty==="F"||/formatura/.test(n)){t=form(ev||"Formatura",ev?l:"");pv=/particular/.test(nz(t))}
 else if(ty==="P"||/\bprivate\b|particular/.test(n)){t="Evento Particular";pv=true}
 else if(/grêmio do hu/i.test(s[17]||c)){t=(ev||"Grêmio do HU")+" UFSC"}
 else if(!ev){t=l}
 else if((ty==="N"||ty==="B")&&!EXC.test(raw+" "+nz(l))&&!ART.test(raw)){t=l}
 else t=nz(ev)===nz(l)?ev:ev+" - "+l;
 if(/reveillon/.test(n)&&!(s[0]===31&&(s[14]-1)%12===11))t=t.replace(/\s*R[ée]veillon\s*\d{4}/i,"");
 for(var i=0;i<FIX.length;i++)if(FIX[i][0].test(n)){t=FIX[i][1];break}
 if(dk)t=dk;
 return{t:t,ci:ci,pv:pv}}
// ORDEM DOS SHOWS NO DIA (site e motion da agenda semanal) — combinada com o Maycon em 08/12/2026:
// 0 eventos DROM > 1 fora de Floripa (públicos e universitários) > 2 bailes de formatura > 3 universitários grandes em Floripa
// > 4 casas noturnas > 5 universitários pequenos > 6 particular, aniversário, casamento, corporativo.
// Dentro de cada nível: mais distante de Floripa primeiro (só conta a partir de 40 km; na Grande Floripa vale a hierarquia — 11/12/2026);
// depois a hierarquia de artistas (lucro do ano); depois o horário. Uniboom = universitário grande (11/12/2026).
function tier(s,km){var ty=s[16],n=nz((s[2]||"")+" "+(s[17]||"")+" "+(s[21]||""));
 if(s[18]==="DROM"||/\bdrom\b|label propria|desordem|boiler/.test(nz(s[21]||"")+" "+n))return 0;
 if("PAWC".indexOf(ty)>-1&&ty||/\bprivate\b|particular|corporativ|casamento|bodas|aniversario/.test(n))return 6;
 if(ty==="F"||/formatura/.test(n))return 2;
 if(km>=40)return 1;
 if(ty==="L"||ty==="U"&&/music park|life club|atoa na joa|uniboom/.test(n))return 3;
 if(ty==="U")return 5;
 return 4}
function kmb(k){return k>=40?k:0}
// grupos {tier,km,c (lucro do artista no ano),t (horário)}
function cmp(a,b){return a.tier-b.tier||kmb(b.km)-kmb(a.km)||b.c-a.c||a.t-b.t}
var AG={casting:function(s){return s[1]<8},tit:tit,nz:nz,tier:tier,cmp:cmp};
if(typeof module!=="undefined")module.exports=AG;else root.AG=AG;
})(this);
