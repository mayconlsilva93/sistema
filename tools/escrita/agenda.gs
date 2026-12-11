/* DROM · Google Agenda (arquivo agenda.gs no mesmo projeto do DROM Escrita, conta contato@dromentretenimento.com).
   PASSO 1 (agora): diagAgenda() — SÓ LÊ. Lista as agendas da conta e uma amostra grande de eventos de cada uma,
   para copiar o padrão de título, horário e descrição que você já usa. Não cria, não altera e não apaga nada.
   Como rodar: no editor, escolha a função diagAgenda e clique em Executar; depois copie o "Registro de execução"
   (ou abra a planilha que ela cria no Drive: "DROM - diagnóstico agenda") e mande para o Claude. */

function diagAgenda(){
  var hoje=new Date(),ini=new Date(hoje.getTime()-120*864e5),fim=new Date(hoje.getTime()+400*864e5);
  var cals=CalendarApp.getAllCalendars(),rows=[['agenda','id','dono?','título','início','fim','dia inteiro','local','descrição (início)','criado','atualizado']];
  Logger.log('Agendas visíveis nesta conta: '+cals.length);
  cals.forEach(function(c){
    var nome=c.getName(),own=c.isOwnedByMe();Logger.log('· '+nome+(own?' (dona)':' (compartilhada)')+' · '+c.getId());
    if(/feriados|holiday|birthdays|aniversários|contatos/i.test(nome))return;
    var ev=[];try{ev=c.getEvents(ini,fim)}catch(e){Logger.log('  erro: '+e);return}
    Logger.log('  eventos entre '+fmt(ini)+' e '+fmt(fim)+': '+ev.length);
    ev.slice(0,150).forEach(function(e){
      rows.push([nome,c.getId(),own?'sim':'não',e.getTitle(),fmt(e.getStartTime(),1),fmt(e.getEndTime(),1),e.isAllDayEvent()?'sim':'não',e.getLocation(),
        String(e.getDescription()||'').replace(/<[^>]+>/g,' ').slice(0,600),fmt(e.getDateCreated(),1),fmt(e.getLastUpdated(),1)])})});
  var ss=SpreadsheetApp.create('DROM - diagnóstico agenda '+fmt(hoje));ss.getSheets()[0].getRange(1,1,rows.length,rows[0].length).setValues(rows);
  Logger.log('Planilha com '+(rows.length-1)+' eventos: '+ss.getUrl())}

function fmt(d,h){return d?Utilities.formatDate(d,'America/Sao_Paulo',h?'dd/MM/yyyy HH:mm':'dd/MM/yyyy'):''}
