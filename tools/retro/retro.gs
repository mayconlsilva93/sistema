// DROM Retrospectiva 2026 — registro de aberturas/compartilhamentos (Apps Script, conta contato@)
// Propriedade do script KEY = chave do painel. Implantar como App da Web: Executar como "Eu", acesso "Qualquer pessoa".
const SLUGS=['noclass','desgosto','downtown','ibag','janelabar','uniboom','foda','agenciabye','tourada','betonada','linguicao','peqado','tomatudo','concept','doismais','vegasbar','troteintegrado'];
const EVS=['open','resumo','end','share','save','sent','unsent','reset'];
function planilha(){const P=PropertiesService.getScriptProperties();let id=P.getProperty('SHEET');
  if(id){try{return SpreadsheetApp.openById(id)}catch(e){}}
  const ss=SpreadsheetApp.create('DROM - Retrospectiva 2026 (registros)');ss.getSheets()[0].setName('Eventos').appendRow(['quando','link','evento','visitante','aparelho','obs']);
  P.setProperty('SHEET',ss.getId());return ss}
function autorizar(){Logger.log(planilha().getUrl())}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function doGet(e){const p=e.parameter||{},key=PropertiesService.getScriptProperties().getProperty('KEY');
  const sh=planilha().getSheetByName('Eventos');
  if(p.op==='list'){if(!key||p.k!==key)return out({erro:'chave'});
    const v=sh.getDataRange().getValues().slice(1).map(r=>[new Date(r[0]).getTime(),r[1],r[2],r[3],r[4],r[5]]);return out({ok:1,ev:v})}
  if(p.op==='ev'){if((SLUGS.indexOf(p.s)<0&&p.s!=='todos')||EVS.indexOf(p.e)<0)return out({erro:'inválido'});
    if(p.s==='todos'&&p.e!=='reset')return out({erro:'inválido'});
    if((p.e==='sent'||p.e==='unsent'||p.e==='reset')&&p.k!==key)return out({erro:'chave'});
    const lock=LockService.getScriptLock();lock.tryLock(5000);
    sh.appendRow([new Date(),p.s,p.e,String(p.v||'').slice(0,12),String(p.d||'').slice(0,2),String(p.o||'').slice(0,80)]);lock.releaseLock();return out({ok:1})}
  return out({ok:1})}
