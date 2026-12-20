// Synthetic inventory and explicit release decisions. No remote operations.
(function(){
 'use strict'
 function inventory(){
  return Array.from({length:120},(_,i)=>({
   name:'srv-'+String(i+1).padStart(3,'0'),group:0,initial:'unknown',state:'unknown',
   reachable:i<114,orders:i<100,missing:i<28,attempts:0,rechecked:false
  }))
 }
 function plan(limit=5,fail=false){
  if(![5,10,25].includes(limit))throw Error('Unexpected group size')
  const rows=inventory()
  let phase='start', wave=0
  function next(){
   if(phase==='start'){
    for(const r of rows)r.initial=r.state=!r.reachable?'offline':!r.orders?'outside':r.missing?'pending':'baseline'
    phase='review'
   }else if(phase==='review'){
    rows.filter(r=>r.state==='pending').slice(0,3).forEach((r,i)=>{
     r.group=-1;r.attempts++;r.state=fail&&i===1?'failed':'verified'
    })
    phase=rows.some(r=>r.state==='failed')?'hold':'pilot'
   }else if(phase==='hold'){
    // Model the operator correcting a duplicate rule, then rechecking only that server.
    for(const r of rows.filter(r=>r.state==='failed')){r.rechecked=true;r.state='verified'}
    phase='pilot'
   }else if(phase==='pilot'){
    if(rows.some(r=>r.group===-1&&r.state!=='verified'))throw Error('Pilot has unresolved failures')
    phase='released'
   }else if(phase==='released'){
    wave++
    for(const r of rows.filter(r=>r.state==='pending').slice(0,limit)){
     r.group=wave;r.attempts++;r.state='verified'
    }
    if(!rows.some(r=>r.state==='pending'))phase='complete'
   }
   return phase
  }
  return {rows,next,get phase(){return phase},get wave(){return wave},limit}
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={plan};return}
 const root=document.querySelector('.fleet')
 if(!root)return
 const es=root.dataset.lang==='es', t=(en,sp)=>es?sp:en
 const $=s=>root.querySelector(s)
 const labels={
  unknown:t('Not assessed','Sin evaluar'),pending:t('Missing file','Falta el archivo'),
  verified:t('Changed and verified','Cambio verificado'),failed:t('Validation failed','Validación fallida'),
  baseline:t('Already compliant','Ya conforme'),outside:t('No Orders app','Sin aplicación'),
  offline:t('Unreachable','Inaccesible')
 }
 const limit=$('#wave-size'),failure=$('#pilot-error'),next=$('#fleet-next'),filter=$('#fleet-filter')
 const reset=$('#fleet-reset'),records=$('.fleet-records'),download=$('#fleet-export')
 let session=plan(),page=0,url=null
 const label=r=>r.group<0?t('Pilot','Piloto'):r.group?String(r.group):'—'
 const state=r=>r.rechecked?t('Verified on recheck','Verificado al repetir'):labels[r.state]
 function node(tag,txt,cls){
  const e=document.createElement(tag)
  if(txt!=null)e.textContent=txt
  if(cls)e.className=cls
  return e
 }
 function packets(){
  if(url){URL.revokeObjectURL(url);url=null;download.removeAttribute('href')}
  if(session.phase==='start')return
  const header=es?['Servidor','Inicio','Grupo','Paquete','Despliegues','Resultado','Revisión','Nota']:['Server','Initial status','Group','Package','Deployments','Result','Recheck','Note']
  const body=session.rows.map(r=>[r.name,labels[r.initial],label(r),r.attempts?'BLP_Orders_Logrotate_v1':'',r.attempts,state(r),r.rechecked?t('Passed','Correcta'):'',r.rechecked||r.state==='failed'?t('Duplicate rule detected in pilot','Regla duplicada en piloto'):''])
  const csv=[header,...body].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
  url=URL.createObjectURL(new Blob(['\ufeff'+csv+'\r\n'],{type:'text/csv;charset=utf-8'}))
  download.href=url
 }
 function renderRows(){
  const k=filter.value, rows=session.rows.filter(r=>k==='all'||(k==='pilot'&&r.group===-1)||r.state===k)
  const size=5, start=page*size, end=Math.min(start+size,rows.length)
  $('tbody').replaceChildren(...rows.slice(start,end).map(r=>{
   const tr=node('tr')
   tr.append(node('td',r.name),node('td',label(r)),node('td',state(r),'s-'+r.state))
   return tr
  }))
  $('[data-back]').disabled=page===0
  $('[data-forward]').disabled=end>=rows.length
  $('.fleet-pages span').textContent=(start+1)+'–'+end+' / '+rows.length
 }
 function render(){
  const {rows,phase,wave,limit:n}=session, count=k=>rows.filter(r=>r.state===k).length
  const remaining=count('pending'), groups=Math.ceil(remaining/n)
  const only=Object.keys(labels).filter(k=>count(k)>0)
  limit.disabled=failure.disabled=phase!=='start'
  records.hidden=phase==='start'
  const run=Math.min(remaining,n)
  const text={
   start:[t('Choose your rollout settings','Elija cómo desplegar'),t('Discover Orders and check the rotation file on each reachable server. No files change during the scan.','Detecte la aplicación y compruebe la configuración en los equipos accesibles. El análisis no cambia archivos.'),t('Run discovery and compliance','Analizar los servidores')],
   review:[t('28 candidates identified','28 candidatos identificados'),t('Only the 28 confirmed missing files qualify. Test the package on srv-001 through srv-003. The remaining 25 must wait.','Solo se incluyen los 28 casos confirmados. Pruebe el paquete en srv-001, srv-002 y srv-003. Los otros 25 deben esperar.'),t('Run pilot on 3 servers','Probar en 3 servidores')],
   hold:[t('Pilot held · 2 of 3 passed','Pausa · 2 de 3 pilotos correctos'),t('The file was deployed on all three. On srv-002 the postcheck found a duplicate rule. No wider release is possible. Simulate an operator correcting the conflict and rechecking that server.','El archivo se desplegó en los tres equipos. La comprobación detectó una regla duplicada en srv-002. Simule la corrección por un operador y vuelva a comprobar ese equipo.'),t('Simulate fix and recheck','Simular corrección y verificar')],
   pilot:[t('Pilot verified · 3 of 3 passed','Piloto verificado · 3 de 3'),t('Review the pilot results below. Approval releases 25 servers in '+groups+(groups===1?' rolling group':' rolling groups')+', with up to '+n+' per group.','Revise los resultados. La aprobación habilita 25 servidores en '+groups+(groups===1?' grupo':' grupos')+' de hasta '+n+'.'),t('Approve remaining 25','Aprobar los 25 restantes')],
   released:[wave?t('Group '+wave+' verified','Grupo '+wave+' verificado'):t('Wider rollout approved','Despliegue aprobado'),t(remaining+' waiting. Each click advances the simulation by one rolling group. TSSA normally advances between groups automatically.','Quedan '+remaining+'. Cada clic avanza un grupo en la simulación. TSSA normalmente avanza de forma automática.'),t('Run next '+run,'Ejecutar en '+run)],
   complete:[t('100 Orders servers verified','100 servidores de pedidos verificados'),t('28 changed once and 72 already passed. The pilot was followed by '+wave+(wave===1?' rolling group':' rolling groups')+'. Leave the 14 unrelated hosts alone and schedule a follow-up for the six unreachable servers.','Se cambiaron 28 una vez y 72 ya cumplían la norma. Tras el piloto hubo '+wave+(wave===1?' grupo':' grupos')+'. Quedan 14 fuera de alcance y seis inaccesibles que requieren seguimiento.'),t('Try another scenario','Probar otro escenario')]
  }[phase]
  $('.fleet-map').replaceChildren(...rows.map(r=>node('span',null,'s-'+r.state)))
  $('.fleet-totals').replaceChildren(...only.map(k=>node('span',count(k)+' '+labels[k],'s-'+k)))
  $('.fleet-live h3').textContent=text[0]
  $('.fleet-live p').textContent=text[1]
  next.textContent=text[2]
  filter.replaceChildren()
  for(const [value,name] of [['all',t('All servers','Todos')],...(rows.some(r=>r.group===-1)?[['pilot',t('Pilot servers','Pilotos')]]:[]),...only.map(k=>[k,labels[k]])]){
   filter.add(new Option(name,value))
  }
  if(['hold','pilot'].includes(phase))filter.value='pilot'
  if(phase==='review')filter.value='pending'
  if(phase==='released'&&wave>0||phase==='complete')filter.value='verified'
  page=wave>0?Math.floor((3+(wave-1)*n)/5):0
  renderRows()
  packets()
 }
 next.addEventListener('click',()=>{
  if(session.phase==='complete')session=plan()
  else{
   if(session.phase==='start')session=plan(Number(limit.value),failure.checked)
   session.next()
  }
  render()
 })
 reset.addEventListener('click',()=>{session=plan();failure.checked=false;limit.value='5';render()})
 filter.addEventListener('change',()=>{page=0;renderRows()})
 $('[data-back]').addEventListener('click',()=>{page--;renderRows()})
 $('[data-forward]').addEventListener('click',()=>{page++;renderRows()})
 render()
 $('[data-interface]').hidden=false
})()

