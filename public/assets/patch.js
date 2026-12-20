(() => {
 'use strict'
 // Each digit is one fictional advisory. null means the target never answered.
 const baseline=['12','1','13','2','3','12','3','23','','',null,null]
 const ids=s=>[...s].map(n=>'LAB-0'+n).join(' + ')
 const name=i=>'orders-'+String(i+1).padStart(2,'0')
 const count=(xs,key)=>xs.reduce((n,s)=>n+s[key].length,0)
 function createLab(){
  const hosts=baseline.map((missing,i)=>({i,name:name(i),missing,plan:'',installed:'',verified:false,reboot:false,job:''}))
  let stage='ready', group=[], queue=[], wave=0, low=false, retried=false
  function select(scope='123',fail=false){
   if(stage!=='select')return
   low=fail
   for(const h of hosts)h.plan=[...h.missing||''].filter(id=>scope.includes(id)).join('')
  }
  function prepare(){
   group=queue.splice(0,wave?3:1)
   for(const h of group)h.job=wave?'DJ_Orders_'+wave:'DJ_Orders_Pilot'
   stage='deploy'
  }
  function next(){
   switch(stage){
    case 'ready':stage='select';select();break
    case 'select':
     queue=hosts.filter(h=>h.plan)
     if(queue.length)prepare()
     break
    case 'deploy':
     if(low&&!wave){stage='blocked';break}
     for(const h of group)h.installed=h.plan
     stage='check'
     break
    case 'blocked':low=false;retried=true;stage='deploy';break
    case 'check':
     for(const h of group){
      h.reboot=h.installed.includes('2')
      h.verified=true
     }
     group=[]
     wave++
     if(queue.length)prepare()
     else stage='rescan'
     break
    case 'rescan':stage='done';break
   }
  }
  function state(){
   const rows=hosts.map(h=>{
    const known=stage!=='ready'&&h.missing!==null
    const remaining=known?[...h.missing].filter(n=>!h.verified||!h.installed.includes(n)).join(''):null
    const current=group.includes(h)
    let status='ready'
    if(stage!=='ready'){
     if(!known)status='offline'
     else if(!h.missing)status='clear'
     else if(h.installed&&!h.verified)status=h.installed.includes('2')?'restart':'test'
     else if(current)status=stage==='blocked'?'blocked':'next'
     else if(remaining)status=h.plan&&!h.verified?'pending':'deferred'
     else status=stage==='done'?'clear':'checked'
    }
    return {...h,missing:known?h.missing:null,remaining,status,retried:retried&&h.job==='DJ_Orders_Pilot'}
   })
   const assessed=rows.filter(h=>h.remaining!==null), targets=rows.filter(h=>h.plan)
   return {stage,rows,wave,group:rows.filter(h=>group.includes(hosts[h.i])),
    known:assessed.length,clear:assessed.filter(h=>!h.remaining).length,
    findings:count(assessed,'remaining'),affected:assessed.filter(h=>h.remaining).length,
    planned:count(targets,'plan'),targets:targets.length,checked:targets.filter(h=>h.verified).length,
    restarts:rows.filter(h=>h.reboot).length}
  }
  return {next,select,state}
 }
 function language(es){
  const t=(a,b)=>es?b:a
  const status={
   ready:t('Unscanned','Sin analizar'),offline:t('Unknown','Sin datos'),clear:t('Clear','Al día'),
   restart:t('Reboot','Reiniciar'),test:t('Test','Probar'),blocked:t('Blocked','Bloqueado'),
   next:t('Next','Siguiente'),pending:t('Missing','Faltan'),deferred:t('Deferred','Aplazado'),checked:t('Tested','Validado')
  }
  function csv(s){
   const head=t(['Server','Initial gaps','Approved','Job','Installed','Rebooted','Test order passed','Open findings','State','Full rescan','Precheck retried'],
    ['Servidor','Faltas iniciales','Aprobados','Tarea','Instalados','Reinicio','Pedido probado','Pendientes','Estado','Nuevo análisis','Control repetido'])
   const yes=t('Yes','Sí'), no='No', unknown=t('Unknown','Sin datos')
   const list=x=>x===null?unknown:ids(x)||t('None','Ninguno')
   const lines=s.rows.map(h=>[h.name,list(h.missing),s.stage==='select'?'':ids(h.plan),h.job,ids(h.installed),
    h.reboot?yes:no,h.verified?yes:'',list(h.remaining),status[h.status],s.stage==='done'?(h.remaining===null?unknown:yes):no,h.retried?yes:no])
   return [head,...lines].map(row=>row.map(x=>'"'+x.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n'
  }
  function message(s){
   const {stage,group,wave,targets,planned,checked,findings,affected,clear,restarts}=s
   const machines=group.map(h=>h.name).join(', ')
   const restart=group.filter(h=>h.plan.includes('2')).map(h=>h.name).join(', ')
   const label=wave?t('Group ','Grupo ')+wave:t('Pilot','Piloto')
   switch(stage){
    case 'ready':return [
     t('Which servers need work?','¿Qué servidores necesitan parches?'),
     t('Compare 12 servers with three advisories in the approved catalog. This first job only reads inventory.','Compare 12 servidores con tres avisos del catálogo autorizado. La primera tarea solo lee el inventario.'),
     t('Run patch analysis','Ejecutar análisis')]
    case 'select':return [
     t('12 findings on 8 servers','12 incidencias en 8 servidores'),
     t(`Two servers already meet the baseline. Two did not respond. Selected for remediation · ${planned} of 12 findings on ${targets} servers.`,
       `Dos servidores ya cumplen los requisitos. Dos no responden. Selección · ${planned} de 12 incidencias en ${targets} servidores.`),
     t('Create remediation plan','Crear plan de corrección')]
    case 'deploy':return [
     `${label} · ${machines}`,
     t(`${checked} of ${targets} targets tested. Run a separate analysis for this group and the approved updates, then stage and deploy with ${group[0].job}.`,
       `Equipos probados · ${checked} de ${targets}. Analice solo este grupo y los avisos autorizados. Prepare e instale con ${group[0].job}.`),
     wave?t('Approve and deploy group '+wave,'Autorizar e instalar en grupo '+wave):t('Run pilot','Ejecutar piloto')]
    case 'blocked':return [
     t('Pilot paused · low disk space','Piloto detenido · falta espacio'),
     t(`${machines} has 300 MB free. Staging needs 800 MB. Nothing was installed. Simulate adding 1 GB and repeat the precheck.`,
       `${machines} tiene 300 MB libres. Se necesitan 800 MB. No se instaló nada. Simule añadir 1 GB y repita el control.`),
     t('Add space and recheck','Ampliar espacio y comprobar')]
    case 'check':return [
     t(label+' installed · checks pending',label+' instalado · faltan pruebas'),
     (restart?t(`Reboot ${restart} to activate the new kernel. `,`Reinicie ${restart} para activar el nuevo kernel. `):'')+
     t(`Check versions and run a test order on ${machines} before continuing.`,`Compruebe versiones y pruebe un pedido en ${machines} antes de continuar.`),
     restart?t('Reboot and verify','Reiniciar y verificar'):t('Verify application','Verificar aplicación')]
    case 'rescan':return [
     t(`All ${targets} targets passed the test order`,`Los ${targets} equipos pasaron la prueba`),
     t('Repeat the original analysis against all 12 servers and all three advisories, including any you deferred.','Repita el análisis original en los 12 servidores con los tres avisos, incluidos los aplazados.'),
     t('Rerun full analysis','Repetir análisis completo')]
    case 'done':return [
     t(`${clear} of 12 meet the full baseline`,`${clear} de 12 cumplen todos los requisitos`),
     t(`Open findings fell from 12 to ${findings}. Servers with deferred patches · ${affected}. Reboots · ${restarts}. Assign orders-11 and orders-12 to an owner to restore connectivity and scan again.`,
       `Las incidencias bajaron de 12 a ${findings}. Servidores con parches aplazados · ${affected}. Reinicios · ${restarts}. Asigne un responsable para recuperar la conexión con orders-11 y orders-12 y repetir el análisis.`),
     t('Try a different scope','Cambiar la selección')]
   }
  }
  return {t,status,csv,message}
 }
 if(typeof module!=='undefined')module.exports={createLab,language}
 if(typeof document==='undefined')return
 const root=document.querySelector('[data-patch]')
 if(!root)return
 const {t,status,csv,message}=language(document.documentElement.lang==='es')
 const find=sel=>root.querySelector(sel)
 const action=find('#patch-next'), scope=find('#patch-scope'), fail=find('#patch-fail')
 const grid=find('.patch-grid'), download=find('#patch-csv')
 const picks=[...scope.querySelectorAll('fieldset input')]
 let lab=createLab(), index=0, exportURL=null
 const nodes=lab.state().rows.map(h=>{
  const b=document.createElement('button')
  b.type='button'
  b.addEventListener('click',()=>{index=h.i;inspect(lab.state())})
  grid.append(b)
  return b
 })
 function inspect(s){
  nodes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)))
  const h=s.rows[index], list=x=>ids(x)||t('None','Ninguno')
  let text=t('Select a server to inspect its results after analysis.','Elija un servidor para ver su resultado tras el análisis.')
  if(h.status==='offline')text=t('Unreachable. Check connectivity and RSCD agent access, then retry.','Sin conexión. Revise la red y el acceso al agente RSCD y repita el análisis.')
  if(h.missing!==null){
   text=t('Initial gaps','Faltas iniciales')+' · '+list(h.missing)
   if(h.plan)text+=' / '+t('Selected','Selección')+' · '+list(h.plan)
   if(h.job)text+=' / '+h.job
   if(h.installed)text+=' / '+t('Installed','Instalados')+' · '+ids(h.installed)
   if(h.reboot)text+=' / '+t('Rebooted','Reiniciado')
   if(h.verified)text+=' / '+t('Test order passed','Pedido validado')
   if(s.stage==='done')text+=' / '+t('Still missing','Pendientes')+' · '+list(h.remaining)
  }
  find('.patch-detail').textContent=h.name+' — '+text
 }
 function render(){
  const s=lab.state(), ready=s.stage==='ready', choosing=s.stage==='select'
  const [title,hint,button]=message(s)
  const stats=[[t('Scanned','Analizados'),s.known+'/12'],[t('Open findings','Incidencias'),s.findings],[t('Unassessed','Sin evaluar'),12-s.known]]
  find('.patch-metrics').innerHTML=stats.map(([key,n])=>`<span><strong>${ready?'—':n}</strong>${key}</span>`).join('')
  find('.patch-status h3').textContent=title
  find('.patch-status p').textContent=hint
  root.dataset.stage=s.stage
  action.textContent=button
  action.disabled=choosing&&!s.targets
  scope.hidden=!choosing
  if(choosing)for(const box of picks){
   const affected=s.rows.filter(h=>h.missing?.includes(box.value)).map(h=>h.name.slice(-2))
   box.parentNode.querySelector('b').textContent=t('Hosts ','Equipos ')+affected.join(', ')
  }
  download.hidden=ready
  if(exportURL){
   URL.revokeObjectURL(exportURL)
   exportURL=null
   download.removeAttribute('href')
  }
  if(!ready){
   exportURL=URL.createObjectURL(new Blob(['\uFEFF'+csv(s)],{type:'text/csv;charset=utf-8'}))
   download.href=exportURL
  }
  s.rows.forEach((h,i)=>{
   const b=nodes[i], label=status[h.status]
   b.dataset.state=h.status
   b.innerHTML=`<strong>${h.name.slice(-2)}</strong>${label}`
   b.setAttribute('aria-label',h.name+' · '+label)
  })
  inspect(s)
 }
 function reset(again=false){
  lab=createLab()
  index=0
  for(const box of picks)box.checked=true
  fail.checked=false
  if(again)lab.next()
  render()
 }
 scope.addEventListener('change',()=>{
  lab.select(picks.filter(b=>b.checked).map(b=>b.value).join(''),fail.checked)
  render()
 })
 find('#patch-reset').addEventListener('click',()=>reset())
 action.addEventListener('click',()=>{
  if(lab.state().stage==='done')reset(true)
  else{
   lab.next()
   const group=lab.state().group
   if(group.length)index=group[0].i
   render()
  }
  const panel=find('.patch-panel')
  const bounds=panel.getBoundingClientRect()
  if(bounds.top<100||bounds.bottom>window.innerHeight)panel.scrollIntoView({block:'start'})
 })
 root.hidden=false
 render()
})()
