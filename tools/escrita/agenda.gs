/* DROM · Google Agenda (arquivo "agenda" no mesmo projeto do DROM Escrita, conta contato@dromentretenimento.com).
   Usa do Código.gs: ARTS, Sheet, nh, brl, TZ, DADOS, minutos.
   diagAgenda()      — só lê: lista agendas e eventos (diagnóstico).
   simularAgenda()   — só lê: compara os shows FUTUROS das planilhas com os eventos das agendas dos artistas e cria a planilha
                       "DROM - simulação agenda" com o que seria criado / atualizado / apagado. Não grava nada na agenda.
   Padrão do evento (aprovado em 11/12/2026):
     título  "Maneira - ! Evento - Local (Cidade/UF)"  ("!" = início entre 00:01 e 05:59; sem evento: "Maneira - Local (Cidade/UF)")
     horário início pelo INÍCIO DO SHOW (madrugada = dia seguinte; 00:00 exato = 23:59 do dia); fim = início + duração (00:00 exato = 23:59);
             "a definir"/vazio = dia inteiro na data do show
     descrição  Cachê / Custos / Comissão / Duração / Rider Hospitalidade / Equipamento / Hospedagem / Produção / Pagamento /
                Contratante / Contato / Contrato / Número da proposta / Obs.
   Regras: só shows a partir de 01/12/2026 (AG_DESDE); até novembro nada muda; evento só é apagado com "Show cancelado";
           eventos sem "Número da proposta" (bloqueios, aniversários, agenda GERAL) nunca são tocados. */

var AG_PFX={'Ramonstro':1,'Brinquinho':2,'Carloto':3,'Sena':4,'Cenoura':5,'Liquinho':6,'Maneira':7,'Amaro':8,'Josu':9,'Cadu Vieira':10};
var AG_DESDE=new Date(2026,11,1);   /* shows a partir de 01/12/2026 (até novembro nada muda) */
var AG_VISTA='mlsilva.fln@gmail.com';   /* recebe acesso de leitor às planilhas de diagnóstico/simulação */

/* ---------------- diagnóstico (só leitura) ---------------- */
function diagAgenda(){
  var hoje=new Date(),ini=new Date(hoje.getTime()-120*864e5),fim=new Date(hoje.getTime()+400*864e5);
  var cals=CalendarApp.getAllCalendars(),rows=[['agenda','id','dono?','título','início','fim','dia inteiro','local','descrição (início)','criado','atualizado']];
  cals.forEach(function(c){var nome=c.getName(),own=c.isOwnedByMe();if(/feriados|holiday|birthdays|aniversários|contatos/i.test(nome))return;
    var ev=[];try{ev=c.getEvents(ini,fim)}catch(e){return}
    ev.slice(0,150).forEach(function(e){rows.push([nome,c.getId(),own?'sim':'não',e.getTitle(),agF(e.getStartTime(),1),agF(e.getEndTime(),1),e.isAllDayEvent()?'sim':'não',e.getLocation(),
      String(e.getDescription()||'').replace(/<[^>]+>/g,' ').slice(0,600),agF(e.getDateCreated(),1),agF(e.getLastUpdated(),1)])})});
  var ss=SpreadsheetApp.create('DROM - diagnóstico agenda '+agF(hoje));ss.getSheets()[0].getRange(1,1,rows.length,rows[0].length).setValues(rows);try{ss.addViewer(AG_VISTA)}catch(e){}
  Logger.log('Planilha: '+ss.getUrl())}

/* ---------------- utilidades ---------------- */
function agF(d,h){return d?Utilities.formatDate(d,TZ,h?'dd/MM/yyyy HH:mm':'dd/MM/yyyy'):''}
function agHM(m){return Math.floor(m/60)+':'+('0'+(m%60)).slice(-2)}
function agNum(v){if(typeof v==='number')return v;var s=String(v==null?'':v).replace(/[^\d,.-]/g,'');if(!s)return null;s=s.replace(/\.(?=\d{3}(\D|$))/g,'').replace(',','.');var n=parseFloat(s);return isNaN(n)?null:n}
function agTxt(v){if(v instanceof Date)return agF(v);var s=String(v==null?'':v).trim();return s||'-'}
function agDia(d){return d instanceof Date?new Date(d.getFullYear(),d.getMonth(),d.getDate()):null}
function agCal(a){var k=nh(a),L=CalendarApp.getAllOwnedCalendars().filter(function(c){var n=nh(c.getName());return n.indexOf(k)>=0&&n.indexOf('DROM')>=0});return L[0]||null}
function agNo(desc){var m=/N[úu]mero da proposta:\s*(\d+)/i.exec(String(desc||'').replace(/<[^>]+>/g,' '));return m?m[1]:null}

/* lê a planilha do artista: linhas com Nº e data, com os campos que o evento usa */
function agLer(a){var S=Sheet(ARTS[a].id),sh=S.sh,n=sh.getLastRow()-DADOS+1;if(n<1)return [];
  var lc=sh.getLastColumn(),V=sh.getRange(DADOS,1,n,lc).getValues(),c=function(t){return S.has(t)?S.col(t)-1:-1};
  var K={n:S.cN-1,dt:c('DATA DO SHOW'),st:c('STATUS'),loc:c('LOCAL'),ev:c('EVENTO'),cid:c('CIDADE/UF'),ini:c('INÍCIO DO SHOW'),du:c('DURAÇÃO'),eq:c('EQUIPAMENTO'),obs:c('OBSERVAÇÕES'),
    rid:c('RIDER HOSPITALIDADE'),hosp:c('HOSPEDAGEM'),prod:c('PRODUÇÃO'),cont:c('CONTRATANTE'),dp:c('DATA PROPOSTA'),br:c('CACHÊ BRUTO'),de:c('DESPESAS'),com:c('COMISSÃO'),
    ctr:c('CONTRATO'),rec:c('CACHÊ RECEBIDO?'),vs:c('VENCIMENTO SINAL'),sc:c('STATUS COMISSÃO')};
  var tel=S.has('CONTRATANTE')?S.col('CONTRATANTE'):-1;
  var cg=S.has('CHEGADA / SAÍDA NO EVENTO')?S.col('CHEGADA / SAÍDA NO EVENTO')-1:-1;   /* Cadu: chegada e, na coluna sem título à direita, saída */   /* telefone = coluna sem título logo à direita de CONTRATANTE */
  return V.map(function(r){var g=function(k){return K[k]>=0?r[K[k]]:''};
    return {n:g('n'),dt:g('dt'),st:String(g('st')||'').trim(),loc:String(g('loc')||'').trim(),ev:String(g('ev')||'').trim(),cid:String(g('cid')||'').trim(),ini:g('ini'),du:g('du'),
      eq:g('eq'),obs:g('obs'),rid:g('rid'),hosp:String(g('hosp')||'').trim(),prod:g('prod'),cont:g('cont'),tel:tel>0&&!S.H[tel]?r[tel]:'',dp:g('dp'),br:g('br'),de:g('de'),com:g('com'),
      ctr:g('ctr'),rec:String(g('rec')||'').trim(),vs:g('vs'),sc:String(g('sc')||'').trim(),cheg:cg>=0?r[cg]:'',said:cg>=0&&!S.H[cg+1]?r[cg+1]:''}}).filter(function(x){return x.n!==''&&x.dt instanceof Date})}

/* custo previsto: mediana dos custos lançados pelo artista no mesmo local (12 meses); senão, na mesma cidade; senão null */
function agPrev(L,x){var lim=new Date(Date.now()-365*864e5),med=function(v){if(!v.length)return null;v.sort(function(a,b){return a-b});var m=Math.floor(v.length/2);return v.length%2?v[m]:(v[m-1]+v[m])/2};
  var R=L.filter(function(y){return y!==x&&nh(y.st)==='SHOW REALIZADO'&&y.dt>=lim&&agNum(y.de)!==null&&String(y.de)!==''});
  var a=med(R.filter(function(y){return nh(y.loc)===nh(x.loc)}).map(function(y){return agNum(y.de)}));if(a!==null)return a;
  return med(R.filter(function(y){return nh(y.cid)===nh(x.cid)}).map(function(y){return agNum(y.de)}))}

/* vários sets: "Horários: 16:00 às 18:00 e 20:00 às 20:30" nas observações (mesma leitura do app, dromSeg) */
function agSeg(obs){var o=String(obs||''),k=o.search(/hor[áa]rios?\s*:/i);if(k<0)return null;var R=/(\d{1,2})(?:[:h](\d{2}))?\s*(?:às|as|à|até|a|-|–)\s*(\d{1,2})(?:[:h](\d{2}))?/gi,m,L=[],p=-1,t=o.slice(k);
  while((m=R.exec(t))){var a=+m[1]*60+(+m[2]||0),b=+m[3]*60+(+m[4]||0);if(a>=1440||b>1440)continue;if(p>=0)while(a<p)a+=1440;while(b<=a)b+=1440;L.push([a,b]);p=b}
  if(L.length<2)return null;var f=function(x){x%=1440;return ('0'+Math.floor(x/60)).slice(-2)+':'+('0'+x%60).slice(-2)};
  return {L:L,txt:L.map(function(x){return f(x[0])+' – '+f(x[1])}).join(' · '),perm:L[L.length-1][1]-L[0][0],set:L.reduce(function(s,x){return s+x[1]-x[0]},0)}}
/* evento no padrão */
function agEvento(a,x,L){
  var nome=a,d0=agDia(x.dt),mi=minutos(x.ini),md=minutos(x.du)||60;
  /* Cadu: na agenda vale sempre chegada → saída do evento (quando preenchidas) */
  var mc=minutos(x.cheg),ms=minutos(x.said),cs=mc!==null&&ms!==null,sg=agSeg(x.obs);
  /* vários sets (sem chegada/saída): do início do 1º set ao fim do último */
  if(!cs&&sg){mi=sg.L[0][0]%1440;md=sg.perm}
  var m0=cs?mc:mi,mad=m0!==null&&m0>0&&m0<360;
  var tit=nome+' - '+(mad?'! ':'')+[x.ev,x.loc].filter(function(s){return s}).join(' - ')+(x.cid?' ('+x.cid+')':'');
  var e={tit:tit,dia:m0===null};
  if(m0===null){e.ini=d0;e.fim=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+1)}
  else{var s=new Date(d0.getFullYear(),d0.getMonth(),d0.getDate()+(m0<360?1:0),0,m0),f=cs?new Date(s.getTime()+(((ms-mc)%1440+1440)%1440||1440)*6e4):new Date(s.getTime()+md*6e4);
    if(s.getHours()===0&&s.getMinutes()===0)s=new Date(s.getTime()-6e4);if(f.getHours()===0&&f.getMinutes()===0)f=new Date(f.getTime()-6e4);e.ini=s;e.fim=f}
  e.local=(x.loc||'')+(x.cid?', '+x.cid.replace('/',' - '):'');
  var br=agNum(x.br),de=String(x.de)===''?(nh(x.sc)==='PAGO'?0:null):agNum(x.de),prev=de===null?agPrev(L,x):null,cs=String(x.com==null?'':x.com).trim(),cm;
  var custos=de!==null?brl(de):prev!==null?brl(prev)+' (previsão)':'pendentes';
  if(/R\$/.test(cs)||(typeof x.com==='number'&&x.com>1)){var fx=agNum(cs);cm=brl(fx||0)+' (fixa)'}   /* Cadu: COMISSÃO em R$ (50 = R$ 50 fixos) */
  else{var p=typeof x.com==='number'?x.com:(agNum(cs)!==null?agNum(cs)/(/%/.test(cs)?100:1):null);
    if(p===null)cm='-';else if(p===0)cm=brl(0)+' (sem comissão)';
    else{var base=(br||0)-(de!==null?de:(prev||0));cm=brl(Math.max(0,base)*p)+' ('+(p*100).toFixed(2).replace('.',',')+'%)'+(de===null?' (previsão)':'')}}
  var pr=agNum(x.prod),hp=nh(x.hosp),pag,rc=nh(x.rec),sp=/(\d{2})\s*%/.exec(String(x.obs||''));
  if(rc==='PAGO')pag='PAGO';else if(/^ENTRADA (\d+)%/.test(rc))pag=/^ENTRADA (\d+)%/.exec(rc)[1]+'% PAGO';
  else if(x.vs instanceof Date)pag=(sp?sp[1]:'50')+'% até '+Utilities.formatDate(x.vs,TZ,'dd/MM');else pag='PÓS SHOW';
  var ano=d0.getFullYear(),num=String(AG_PFX[a]||'')+('000'+(+x.n)).slice(-4);
  e.num=num;
  e.desc=['Cachê: '+(br?brl(br):'-'),'Custos: '+custos,'Comissão: '+cm,'Duração: '+(sg?agHM(sg.set)+' em '+sg.L.length+' sets ('+sg.txt+')':agHM(md)),'Rider Hospitalidade: '+agTxt(x.rid),'Equipamento: '+agTxt(x.eq),
    'Hospedagem: '+(!hp||hp==='NÃO'?'Não':x.hosp+(pr?' ('+(pr+1)+' pessoas)':'')),'Produção: '+(pr?pr+(pr===1?' pessoa':' pessoas'):'não acordado'),'Pagamento: '+pag,
    'Contratante: '+agTxt(x.cont),'Contato: '+agTxt(x.tel),'Contrato: '+agTxt(x.ctr),'Número da proposta: '+num+'/'+ano,'Obs.: '+agTxt(x.obs)].join('\n');
  return e}

/* compara: o que mudaria num evento existente */
function agDif(ev,e){var D=[],lim=function(s){return String(s||'').replace(/<br\s*\/?>/gi,'\n').replace(/<\/(p|div)>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\r/g,'').trim()};
  if(ev.getTitle()!==e.tit)D.push('título: '+ev.getTitle()+' → '+e.tit);
  if(ev.isAllDayEvent()!==e.dia||(!e.dia&&(ev.getStartTime().getTime()!==e.ini.getTime()||ev.getEndTime().getTime()!==e.fim.getTime()))||(e.dia&&agF(ev.getAllDayStartDate())!==agF(e.ini)))
    D.push('horário: '+(ev.isAllDayEvent()?'dia inteiro '+agF(ev.getAllDayStartDate()):agF(ev.getStartTime(),1)+' → '+agF(ev.getEndTime(),1))+'  ⇒  '+(e.dia?'dia inteiro '+agF(e.ini):agF(e.ini,1)+' → '+agF(e.fim,1)));
  var a=lim(ev.getDescription()).split('\n'),b=e.desc.split('\n'),ka={};a.forEach(function(l){var k=l.split(':')[0].trim();ka[k]=l.trim()});
  b.forEach(function(l){var k=l.split(':')[0].trim();if((ka[k]||'')!==l)D.push((ka[k]||'('+k+': não tinha)')+' → '+l)});
  return D}

/* ---------------- passagem: simula (grava=false) ou aplica (grava=true) ---------------- */
function agPassar(grava,so){
  var hoje=AG_DESDE,rows=[['artista','Nº','data do show','status','ação','o que muda / evento novo']],tot={criar:0,atualizar:0,igual:0,apagar:0,dup:0};
  Object.keys(ARTS).forEach(function(a){if(a==='Brinquinho'||a==='Liquinho')return;if(so&&so.indexOf(a)<0)return;
    var cal=agCal(a);if(!cal){rows.push([a,'','','','SEM AGENDA','não achei agenda com "'+a+'" e "DROM" no nome']);return}
    var L=agLer(a),ev=cal.getEvents(new Date(hoje.getTime()-864e5),new Date(hoje.getTime()+800*864e5)),IX={};
    ev.forEach(function(e){var k=agNo(e.getDescription());if(k)(IX[k]=IX[k]||[]).push(e)});
    /* vínculo: evento com o mesmo Nº e mesma data; senão, evento ainda sem vínculo no mesmo dia com o local no título; senão, o do mesmo Nº */
    var USO={},dia=function(e){return agF(e.isAllDayEvent()?e.getAllDayStartDate():new Date(e.getStartTime().getTime()-6*36e5))};   /* dia da agenda vira às 6h */
    var achar=function(num,x){var d=agF(x.dt),lc=nh(x.loc),livre=function(e){return !USO[e.getId()]},
        m=(IX[num]||[]).filter(function(e){return livre(e)&&dia(e)===d});
      if(!m.length&&lc)m=ev.filter(function(e){return livre(e)&&dia(e)===d&&nh(e.getTitle()).indexOf(lc)>=0}).slice(0,1);
      if(!m.length)m=(IX[num]||[]).filter(livre);m.forEach(function(e){USO[e.getId()]=1});return m};
    L.forEach(function(x){if(agDia(x.dt)<hoje)return;var st=nh(x.st);
      var num=String(AG_PFX[a])+('000'+(+x.n)).slice(-4),lin=[a,num,agF(x.dt),x.st];
      if(st==='SHOW CANCELADO'){var C=(IX[num]||[]).filter(function(e){return dia(e)===agF(x.dt)});
        if(C.length){tot.apagar+=C.length;rows.push(lin.concat(['APAGAR',C.map(function(e){return e.getTitle()}).join(' | ')]));if(grava)C.forEach(function(e){e.deleteEvent()})}return}
      if(st!=='SHOW CONFIRMADO')return;
      var E=achar(num,x),e=agEvento(a,x,L);
      if(!E.length){tot.criar++;rows.push(lin.concat(['CRIAR',e.tit+'\n'+(e.dia?'dia inteiro '+agF(e.ini):agF(e.ini,1)+' → '+agF(e.fim,1))+'\n'+e.desc]));
        if(grava){var o={location:e.local,description:e.desc};if(e.dia)cal.createAllDayEvent(e.tit,e.ini,o);else cal.createEvent(e.tit,e.ini,e.fim,o)}}
      else{if(E.length>1){tot.dup++;rows.push(lin.concat(['DUPLICADO',E.length+' eventos com este Nº: '+E.map(function(z){return agF(z.getStartTime(),1)+' '+z.getTitle()}).join(' | ')]))}
        var g=E[0],D=agDif(g,e);if(!D.length){tot.igual++;return}tot.atualizar++;rows.push(lin.concat(['ATUALIZAR',D.join('\n')]));
        if(grava){if(g.getTitle()!==e.tit)g.setTitle(e.tit);if(e.dia)g.setAllDayDate(e.ini);else g.setTime(e.ini,e.fim);g.setDescription(e.desc);if(!String(g.getLocation()||'').trim())g.setLocation(e.local)}}})});
  rows.splice(1,0,['RESUMO','','','','',(grava?'GRAVADO: ':'')+'criar '+tot.criar+' · atualizar '+tot.atualizar+' · já iguais '+tot.igual+' · apagar (cancelados) '+tot.apagar+' · duplicados '+tot.dup]);
  return rows}

function agPlanilha(rows,nome){var ss=SpreadsheetApp.create(nome+' '+agF(new Date(),1));var sh=ss.getSheets()[0];sh.getRange(1,1,rows.length,6).setValues(rows);sh.setFrozenRows(1);
  sh.setColumnWidth(6,700);sh.getRange(1,1,rows.length,6).setWrap(true).setVerticalAlignment('top');try{ss.addViewer(AG_VISTA)}catch(e){}
  Logger.log(rows[1][5]);Logger.log('Planilha: '+ss.getUrl());return ss.getUrl()}

/* só leitura: o que a passagem faria agora */
function simularAgenda(){agPlanilha(agPassar(false),'DROM - simulação agenda')}

/* 1ª passagem de verdade (rodar uma vez, pelo editor, depois de aprovar a simulação) e instala o gatilho automático */
function ativarAgenda(){var rows=agPassar(true);agPlanilha(rows,'DROM - agenda 1ª passagem');
  ScriptApp.getProjectTriggers().forEach(function(t){if(t.getHandlerFunction()==='agendaTick')ScriptApp.deleteTrigger(t)});
  ScriptApp.newTrigger('agendaTick').timeBased().everyMinutes(5).create();
  var P=PropertiesService.getScriptProperties(),U={};Object.keys(ARTS).forEach(function(a){U[a]=DriveApp.getFileById(ARTS[a].id).getLastUpdated().getTime()});P.setProperty('AG_ULT',JSON.stringify(U));
  Logger.log('Gatilho agendaTick instalado (a cada 5 min).')}

/* automático: a cada 5 min, para cada planilha de artista alterada há pelo menos 3 min (tempo do app publicar), passa só nos shows futuros dela */
function agendaTick(){var P=PropertiesService.getScriptProperties(),U=JSON.parse(P.getProperty('AG_ULT')||'{}'),now=Date.now(),fz=[];
  Object.keys(ARTS).forEach(function(a){if(a==='Brinquinho'||a==='Liquinho')return;var u=DriveApp.getFileById(ARTS[a].id).getLastUpdated().getTime();
    if(u!==U[a]&&now-u>=3*6e4){fz.push(a);U[a]=u}});
  if(!fz.length)return;var r=agPassar(true,fz);P.setProperty('AG_ULT',JSON.stringify(U));Logger.log(fz.join(', ')+': '+r[1][5])}

/* desliga a sincronização automática */
function desativarAgenda(){ScriptApp.getProjectTriggers().forEach(function(t){if(t.getHandlerFunction()==='agendaTick')ScriptApp.deleteTrigger(t)});Logger.log('agendaTick removido')}
