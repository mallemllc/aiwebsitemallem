// Browser teaching model. No shell, remote API or live server connection.
;(function(){
 'use strict'
 const version='1.0.0-1'
 function createLab(){
  const rows=Array.from({length:24},(_,i)=>{
   const initial=i<16?(i%2?'upgrade':'install'):i<21?'current':i===21?'newer':'offline'
   const before={install:'',upgrade:'0.9.0-1',current:version,newer:'1.1.0-1',offline:null}[initial]
   return {host:'orders-'+String(i+1).padStart(2,'0'),initial,before,after:before,status:initial,group:'',deploys:0,restored:false,reading:null,first:null}
  })
  let phase='build',fault='',batch=7,group=0
  const waiting=()=>rows.filter(r=>r.status==='install'||r.status==='upgrade')
  function apply(row,wave,percent){
   if(row.deploys!==0||!['install','upgrade'].includes(row.status))throw Error('Ineligible host')
   row.deploys++
   row.group=wave
   row.first=row.reading=percent
   row.after=version
   row.status=percent>=90?'alert':'verified'
  }
  function next(opts={}){
   fault=''
   switch(phase){
    case 'build':
     fault=opts.mode!=='0755'?'mode':opts.file!=='ok'?'file':''
     if(!fault)phase='depot'
     break
    case 'depot':phase='ready';break
    case 'ready':
     if(![4,7,14].includes(opts.batch)||![72,94].includes(opts.usage))throw Error('Invalid scenario')
     batch=opts.batch
     apply(rows[0],'P',61)
     apply(rows[1],'P',opts.usage)
     phase=rows[1].status==='alert'?'hold':'pilot'
     break
    case 'hold':
     rows[1].reading=72
     rows[1].status='verified'
     phase='pilot'
     break
    case 'pilot':
     if(rows.slice(0,2).some(row=>row.status!=='verified'))throw Error('Pilot did not pass')
     phase='release'
     break
    case 'release':
     group++
     for(const row of waiting().slice(0,batch))apply(row,group,39+Number(row.host.slice(-2))*2)
     if(!waiting().length)phase='done'
     break
   }
   return phase
  }
  function restore(){
   if(!['hold','pilot'].includes(phase))return false
   for(const row of rows.slice(0,2)){
    row.after=row.before
    row.status='restored'
    row.restored=true
   }
   phase='backout'
   return true
  }
  return {rows,next,restore,waiting,get phase(){return phase},get fault(){return fault},get batch(){return batch},get group(){return group}}
 }
 function describe(es){
  const t=(a,b)=>es?b:a
  return {
   install:t('Install','Instalar'),upgrade:t('Upgrade','Actualizar'),current:t('Current','Al día'),
   newer:t('Newer','Más reciente'),offline:t('Unreachable','Inaccesible'),verified:t('Verified','Verificado'),
   alert:t('High usage','Uso alto'),restored:t('Restored','Restaurado'),none:t('Absent','Ausente'),unknown:t('Unknown','Sin datos')
  }
 }
 function csvExport(rows,es){
  const label=describe(es)
  const versionLabel=v=>v===null?label.unknown:v||label.none
  const headings=es?['Servidor','Antes','Acción inicial','Grupo','Despliegues','Después','Estado','Primer uso (%)','Último uso (%)','Restaurado']:['Server','Before','Initial action','Group','Deployments','After','Status','First use (%)','Last use (%)','Restored']
  const content=rows.map(r=>[r.host,versionLabel(r.before),label[r.initial],r.group,r.deploys,versionLabel(r.after),label[r.status],r.first??'',r.reading??'',Number(r.restored)])
  return [headings,...content].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={createLab,csvExport};return}
 const lab=document.querySelector('[data-rpm]')
 if(!lab)return
 const es=document.documentElement.lang==='es',t=(a,b)=>es?b:a
 const $=s=>lab.querySelector(s), labels=describe(es)
 const pick=name=>$('input[name="'+name+'"]:checked').value
 const next=$('#rpm-next'), csv=$('#rpm-csv'),restore=$('#rpm-backout')
 let session=createLab(),selected=0,exportURL
 const tile=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;return el}
 function inspect(){
  const row=session.rows[selected], value=v=>v===null?labels.unknown:v||labels.none
  const versionText=value(row.before)+(row.restored?' → '+version:'')+(row.deploys?' → '+value(row.after):'')
  const use=row.first===null?'':(row.reading===row.first?row.reading+'%':row.first+'% → '+row.reading+'%')
  const group=row.group==='P'?t('Pilot','Piloto'):row.group?t('Group ','Grupo ')+row.group:''
  const parts=[row.host,versionText.replaceAll('-','\u2011'),labels[row.status],group,use]
  $('.rpm-inspect').textContent=parts.filter(Boolean).join(' · ')
  for(const [i,button] of [...$('.rpm-map').children].entries())button.setAttribute('aria-pressed',String(i===selected))
 }
 function targets(){
  const counts={}
  const nodes=session.rows.map((r,i)=>{
   counts[r.status]=(counts[r.status]||0)+1
   const button=tile('button',r.host.slice(-2))
   button.type='button'
   button.dataset.state=r.status
   button.title=r.host+' · '+labels[r.status]
   button.setAttribute('aria-label',button.title)
   button.addEventListener('click',()=>{selected=i;inspect()})
   return button
  })
  $('.rpm-map').replaceChildren(...nodes)
  $('.rpm-legend').replaceChildren(...Object.entries(counts).map(([state,n])=>{
   const item=tile('span',n+' '+labels[state]);item.dataset.state=state;return item
  }))
  inspect()
  if(exportURL)URL.revokeObjectURL(exportURL)
  exportURL=URL.createObjectURL(new Blob(['\uFEFF'+csvExport(session.rows,es)],{type:'text/csv;charset=utf-8'}))
  csv.href=exportURL
 }
 function render(){
  const {phase,fault,batch,group}=session, pending=session.waiting().length
  const stage={build:0,depot:1,ready:2,hold:2,pilot:2,release:3,done:3,backout:2}[phase]
  lab.querySelectorAll('.rpm-track li').forEach((el,i)=>el.setAttribute('aria-current',stage===i?'step':'false'))
  $('#rpm-editor').hidden=phase!=='build'
  $('#rpm-artifact').hidden=phase!=='depot'
  $('#rpm-options').hidden=phase!=='ready'
  $('#rpm-targets').hidden=stage<2
  restore.hidden=!['hold','pilot'].includes(phase)
  if(stage>=2)targets()
  else if(exportURL){URL.revokeObjectURL(exportURL);csv.removeAttribute('href');exportURL=null}
  const run=Math.min(batch,pending)
  const status={
   build:[t('Check the recipe','Revise la receta'),t('The script must run, and the manifest must match the installed path.','El script debe poder ejecutarse y su ruta debe coincidir con el manifiesto.'),t('Test the SPEC','Probar el SPEC')],
   mode:[t('Build stopped at %check','Fallo en %check'),t('0644 has no execute bit. Choose 0755 and test again.','0644 no permite ejecutar el archivo. Elija 0755 y repita la prueba.'),t('Retry build','Reintentar')],
   file:[t('File missing from the build root','Falta un archivo en el directorio de construcción'),t('The name ending in -typo was never installed. Fix the %files entry.','El archivo que termina en -typo no se instaló. Corrija la entrada %files.'),t('Retry build','Reintentar')],
   depot:[t('SPEC checks passed','SPEC verificado'),t('Add the approved binary as RPM software in the TSSA Depot and check the target inventory.','Añada el binario aprobado como RPM al Depot de TSSA y revise el inventario.'),t('Add to Depot and assess','Añadir al Depot y evaluar')],
   ready:[t('16 of 24 need a change','16 de 24 requieren cambios'),t('Pilot 01 needs a new install. Pilot 02 needs an upgrade. Select any server number to see its version.','El piloto 01 necesita una instalación nueva y el 02 una actualización. Pulse un número para ver la versión.'),t('Run both pilots','Ejecutar los dos pilotos')],
   hold:[t('94% used on orders-02','94% de uso en orders-02'),t('Both installs passed. The disk check returned 1 on the second pilot. All 14 remaining changes are on hold. Simulate the storage team restoring capacity or rehearse package recovery.','Ambas instalaciones pasaron. El control del segundo piloto devolvió 1. Se retienen 14 cambios. Simule la recuperación de espacio o practique la restauración del paquete.'),t('Recheck after space is freed','Volver a comprobar al liberar espacio')],
   pilot:[t('Both pilots passed','Ambos pilotos pasaron'),t('The second host reads 72%. Review the results and approve '+Math.ceil(14/batch)+' groups for the last 14 targets.','El segundo equipo marca 72%. Revise los resultados y autorice '+Math.ceil(14/batch)+' grupos para los últimos 14 destinos.'),t('Approve remaining 14','Aprobar los 14 restantes')],
   release:[group?t('Group ','Grupo ')+group+t(' verified',' verificado'):t('Rollout approved','Despliegue aprobado'),t(pending+' waiting. Check the server results before starting the next group.',pending+' pendientes. Revise los resultados antes de continuar.'),t('Deploy to '+run,'Desplegar en '+run)],
   backout:[t('Pilot packages restored','Paquetes restaurados'),t('01 returned to no installation. 02 returned to 0.9.0-1. No other server changed. A package rollback cannot resolve a capacity alert.','01 volvió a quedar sin paquete y 02 volvió a 0.9.0-1. Los demás no cambiaron. Revertir el paquete no resuelve una alerta de capacidad.'),t('Try again','Probar de nuevo')],
   done:[t('21 servers on the requested release','21 servidores en la versión solicitada'),t('8 new installs, 8 upgrades and 5 already verified. Keep the newer package on 22 and follow up on 23 and 24.','8 instalaciones, 8 actualizaciones y 5 equipos ya verificados. Conserve la versión posterior en 22 y revise 23 y 24.'),t('Run another scenario','Probar otro escenario')]
  }[fault||phase]
  $('.rpm-progress').dataset.tone=fault||phase==='hold'?'alert':phase==='done'||phase==='pilot'?'ok':'info'
  $('.rpm-progress h3').textContent=status[0]
  $('.rpm-progress p').textContent=status[1]
  next.textContent=status[2]
 }
 function sample(){
  $('.rpm-preview code').textContent='%install\ninstall -D -m '+pick('mode')+' %{SOURCE0} %{buildroot}%{_bindir}/%{name}\n\n%files\n%{_bindir}/%{name}'+(pick('file')==='ok'?'':'-typo')
 }
 function reset(){
  session=createLab();selected=0
  for(const input of lab.querySelectorAll('input'))input.checked=input.defaultChecked
  sample();render()
 }
 function keepVisible(){
  const top=lab.getBoundingClientRect().top
  if(top<document.querySelector('header').offsetHeight||top>innerHeight*.55)lab.scrollIntoView({block:'start',behavior:'instant'})
 }
 $('#rpm-editor').addEventListener('change',()=>{
  sample()
  if(session.fault){
   $('.rpm-progress').dataset.tone='info'
   $('.rpm-progress h3').textContent=t('SPEC updated','SPEC actualizado')
   $('.rpm-progress p').textContent=t('Run the checks again to verify your change.','Repita las comprobaciones para verificar el cambio.')
  }
 })
 $('#rpm-reset').addEventListener('click',()=>{reset();keepVisible()})
 next.addEventListener('click',()=>{
  if(['done','backout'].includes(session.phase))reset()
  else{
   session.next({mode:pick('mode'),file:pick('file'),batch:Number(pick('batch')),usage:Number(pick('usage'))})
   if(['pilot','hold'].includes(session.phase))selected=1
   else if(session.group)selected=2+(session.group-1)*session.batch
   render()
  }
  keepVisible()
 })
 restore.addEventListener('click',()=>{if(session.restore()){render();next.focus({preventScroll:true});keepVisible()}})
 for(const button of document.querySelectorAll('[data-copy-rpm]')){
  if(!navigator.clipboard)continue
  button.hidden=false
  button.addEventListener('click',async()=>{
   try{
    await navigator.clipboard.writeText(button.closest('.rpm-snippet').querySelector('code').textContent+'\n')
    button.textContent=t('Copied','Copiado')
   }catch{button.textContent=t('Select text to copy','Seleccione el texto')}
   setTimeout(()=>{button.textContent=t('Copy','Copiar')},2000)
  })
 }
 reset()
 lab.hidden=false
})()
