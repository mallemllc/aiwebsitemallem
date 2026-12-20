(() => {
  'use strict';
  const lab=document.querySelector('#demo');
  if(!lab)return;
  const core=window.MallemDemo;
  const $=id=>document.getElementById(id);
  const kind=lab.dataset.kind,es=document.documentElement.lang==='es';
  const tr=(en,other)=>es?other:en;
  const esc=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const samples=JSON.parse($('lab-examples').textContent);
  const picker=$('lab-scenario'),data=$('lab-data'),out=$('lab-output'),panel=out.parentElement;
  const run=$('lab-run');
  const value=id=>Number($('lab-'+id).value);
  const labels=es?{
    concern:'Motivo',context:'Contexto',request:'Solicitud',next:'Seguimiento',unknown:'Revisar',open:'Sin confirmar',action:'Compromiso',
    bottle:'Botella o vaso',shirt:'Camiseta',bag:'Bolsa o mochila',category:'Categoría sugerida',color:'Color',material:'Material',size:'Talla',volume:'Capacidad',
    cold:'Refrigerada',fragile:'Frágil',general:'Carga general',handling:'Tipo sugerido',origin:'Origen',destination:'Destino',weight:'Peso',pallets:'Bultos',pickup:'Recogida',delivery:'Entrega'
  }:{
    concern:'Concern',context:'Context',request:'Request',next:'Follow-up',unknown:'Check source',open:'Unconfirmed',action:'Commitment',
    bottle:'Drinkware',shirt:'Shirt',bag:'Bag or backpack',category:'Suggested category',color:'Color',material:'Material',size:'Size',volume:'Capacity',
    cold:'Refrigerated',fragile:'Fragile',general:'General cargo',handling:'Suggested handling',origin:'Origin',destination:'Destination',weight:'Weight',pallets:'Packages',pickup:'Pickup',delivery:'Delivery'
  };
  const banner=(label,warning=false)=>`<p class="lab-banner ${warning?'caution':'good'}">${esc(label)}</p>`;
  const row=(name,answer,flag=false)=>`<div${flag?' class="flagged"':''}><dt>${esc(name)}</dt><dd>${esc(answer)}</dd></div>`;
  const caption=text=>`<p class="lab-info">${esc(text)}</p>`;
  function transcript(text) {
    const finance=kind==='finance', records=core.notes(text,finance);
    if(records.length>16){out.innerHTML=banner(tr('Use up to 16 lines.','Use un máximo de 16 líneas.'),true);return;}
    const include=r=>finance?r.tag==='action':r.tag!=='unknown';
    const count=records.filter(include).length;
    const status=finance?tr('Suggested tasks','Tareas propuestas'):tr('Suggested excerpts','Fragmentos sugeridos');
    out.innerHTML=banner(status+' · '+count,count===0)+
      caption(tr('Select the lines to keep in your draft.','Seleccione las líneas para el borrador.'))+
      `<div class="review-list">${records.map(r=>{
        const warning=r.tag==='unknown'||r.tag==='open';
        const day=finance&&r.tag==='action'?' · '+(r.due||tr('Date missing','Falta la fecha')):'';
        return `<label class="review-line"><input type="checkbox" value="${r.n}" ${include(r)?'checked':''}>
         <span><b class="${warning?'needs-check':''}">${tr('Line ','Línea ')}${r.n} · ${labels[r.tag]}${esc(day)}</b>${esc(r.line)}</span></label>`;
      }).join('')}</div>
      <div class="draft-box"><h4>${finance?tr('Follow-up email draft','Borrador de seguimiento'):tr('Visit note for review','Nota para revisión')}</h4><p></p></div>`;
    const box=out.querySelector('.draft-box p');
    function compose(){
      const kept=records.filter((r,i)=>out.querySelectorAll('input')[i].checked);
      if(!kept.length){box.textContent=tr('No lines selected. Check the source before adding anything.','No hay líneas seleccionadas. Revise la fuente antes de añadir contenido.');return;}
      const opening=finance?tr('Thank you for meeting with us. Please check these items from our conversation.','Gracias por la reunión. Por favor, revise estos puntos de la conversación.')+'\n\n':'';
      const lines=kept.map(r=>finance?'• '+r.line:labels[r.tag]+' ['+r.n+']  '+r.line);
      const closing=finance?tr('\n\nPlease let us know if anything needs correcting.','\n\nAvísenos si hay que corregir algo.'):'';
      box.textContent=opening+lines.join('\n')+closing;
    }
    out.querySelector('.review-list').addEventListener('change',compose);
    compose();
  }
  function review(text){
    if(text.split(/\n/).length>20){
      out.innerHTML=banner(tr('Use up to 20 lines.','Use un máximo de 20 líneas.'),true);
      return;
    }
    const {checks,unknown,passed,complete}=core.reviewRelease(text);
    const names={
      bmc:tr('BMC automation','Automatización BMC'),rpm:tr('RPM packaging','Paquetes RPM'),
      policy:tr('SELinux policy','Política SELinux'),os:tr('OS administration','Sistema operativo'),devops:'DevOps'
    };
    const states=es?{pass:'Correcto',fail:'Fallo',pending:'Pendiente',missing:'Sin datos',conflict:'Contradicción',unclear:'Sin confirmar'}:
      {pass:'Passed',fail:'Failed',pending:'Pending',missing:'Missing',conflict:'Conflict',unclear:'Unclear'};
    const line=lines=>!lines.length?'':' · '+(lines.length===1?tr('Line ','Línea '):tr('Lines ','Líneas '))+lines.join(', ');
    const followUp=es?{
      bmc:'Revise el análisis de parches y confirme qué servidores están incluidos.',
      rpm:'Revise las dependencias del paquete y repita la instalación en el entorno de pruebas.',
      policy:'Confirme el resultado de la prueba de la política SELinux.',
      os:'Verifique el estado del sistema y el reinicio de los servicios.',
      devops:'Revise el resultado de la prueba de reversión en el proceso de despliegue.'
    }:{
      bmc:'Review the patch analysis and confirm the target servers.',
      rpm:'Check package dependencies and rerun the installation test in staging.',
      policy:'Confirm the SELinux policy test result.',
      os:'Verify system health and service restart results.',
      devops:'Check the release pipeline for a rollback test result.'
    };
    const summary=tr(passed+' of 5 checks passed',passed+' de 5 controles superados');
    const rows=checks.map(c=>row(names[c.area]+line(c.lines),states[c.status],c.status!=='pass')).join('');
    const notes=checks.filter(c=>c.status!=='pass').map(c=>followUp[c.area]);
    if(unknown.length)notes.unshift(tr('Clarify unclassified entries','Aclare las entradas sin clasificar')+line(unknown)+'.');
    if(complete)notes.push(tr('Send the evidence to the change reviewer for a decision.','Presente los resultados al responsable del cambio para que tome una decisión.'));
    out.innerHTML=banner(summary,!complete)+'<dl>'+rows+'</dl>'+
      `<div class="draft-box"><h4>${tr('Next steps','Próximos pasos')}</h4><ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`+
      caption(tr('Simulation only. No systems are accessed or changed.','Simulación sin acceso a sistemas ni cambios reales.'));
  }
  function extract(text){
    const shipping=kind==='freight';
    const r=shipping?core.freight(text):core.catalog(text);
    const type=shipping?'handling':'category',predicted=r[type];
    const fields=shipping?r.fields:{color:r.color,material:r.material,...(predicted==='shirt'?{size:r.size}:predicted==='unknown'?{}:{volume:r.volume})};
    const missing=tr('Missing','Falta'), ambiguous=tr('Check','Revisar');
    const issues=[];
    if(predicted==='unknown')issues.push(labels[type]);
    let rows=row(labels[type],labels[predicted],predicted==='unknown');
    for(const [k,values] of Object.entries(fields)){
      const dateError=shipping&&r.dateIssues.includes(k);
      const bad=values.length!==1||dateError;
      if(bad)issues.push(labels[k]);
      rows+=row(labels[k],!values.length?missing:(bad?ambiguous+' · ':'')+values.join(' / '),bad);
    }
    const warning=issues.length>0;
    const summary=warning?tr('Fields to check','Campos que revisar')+' · '+issues.length:tr('All expected fields found','Se encontraron los campos previstos');
    const note=r.invalid?tr('Use YYYY-MM-DD and an optional 24-hour time. Delivery cannot precede pickup.','Use AAAA-MM-DD y, si lo desea, la hora en formato de 24 horas. La entrega no puede ser anterior a la recogida.'):warning?
      tr('Verify these details with the source before continuing.','Verifique estos datos con la fuente antes de continuar.'):
      tr('Check the suggested values against the original before approving.','Contraste los valores sugeridos con la fuente antes de aprobarlos.');
    const draft=shipping?tr('Could you confirm the following shipment details','¿Podría confirmar estos datos del envío'):tr('Could you confirm the following product details','¿Podría confirmar estos datos del producto');
    const question=draft+' ('+issues.join(', ')+')?';
    out.innerHTML=banner(summary,warning)+'<dl>'+rows+'</dl>'+caption(note)+
      (warning?`<div class="draft-box"><h4>${tr('Clarification draft','Borrador de consulta')}</h4><p>${esc(question)}</p></div>`:'');
  }


  const slots=Array.from(lab.querySelectorAll('[data-pos]'));
  let missing=new Set();
  function draw(){
    const light=value('light');
    $('light-value').textContent=light+'%';
    slots.forEach((slot,i)=>{
      const occupied=!missing.has(i);
      slot.setAttribute('aria-pressed',String(occupied));
      slot.setAttribute('title',(occupied?tr('Remove ','Quitar '):tr('Insert ','Colocar '))+slot.dataset.pos);
      const ctx=slot.querySelector('canvas').getContext('2d',{willReadFrequently:true});
      ctx.putImageData(new ImageData(core.renderPart(occupied,light/100,9471+65537*i),core.side,core.side),0,0);
    });
  }
  function scan(){
    const count=[], issues=[];
    let rows='';
    slots.forEach(slot=>{
      const patch=slot.querySelector('canvas').getContext('2d').getImageData(0,0,core.side,core.side);
      const prediction=core.inspect(patch.data);
      const ok=prediction==='present';
      slot.dataset.state=ok?'fit':'gap';
      (ok?count:issues).push(slot.dataset.pos);
      rows+=row(slot.dataset.pos,ok?tr('Present','Presente'):prediction==='missing'?tr('Possible missing part','Posible pieza faltante'):tr('Uncertain','Incierto'),!ok);
    });
    out.innerHTML=banner(issues.length?tr('Inspect ','Revisar ')+issues.join(', '):tr('All six parts detected','Se detectaron las seis piezas'),!!issues.length)
      +'<dl>'+rows+'</dl>'+caption(tr('The inspector makes the final decision. Toggle a part on the plate and inspect again.','La decisión final corresponde al inspector. Cambie una pieza y vuelva a inspeccionar.'));
  }
  function runDemo(byUser=false){
    if(kind==='factory')scan();
    else if(!data.value.trim())out.innerHTML=banner(tr('Enter a fictional sample or select a scenario.','Introduzca un ejemplo ficticio o seleccione un caso.'),true);
    else if(kind==='health'||kind==='finance')transcript(data.value.trim());
    else if(kind==='federal')review(data.value.trim());
    else extract(data.value.trim());
    if(byUser && matchMedia('(max-width:800px)').matches){
      panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    }
  }
  function changed(){
    slots.forEach(s=>s.removeAttribute('data-state'));
    out.innerHTML=caption(tr('Inputs changed. Select “','Los datos han cambiado. Pulse «')+run.textContent+tr('” to update the result.','» para actualizar el resultado.'));
  }
  function example(){
    const sample=samples[picker.selectedIndex];
    if(kind==='factory'){
      missing=new Set(sample[1]);
      $('lab-light').value=sample[2];
      draw();
    }else {
      data.value=sample[1];
    }
    runDemo();
  }
  for(const el of lab.querySelectorAll('.lab-input input,.lab-input textarea'))el.addEventListener('input',()=>{
    if(kind==='factory')draw();
    changed();
  });
  slots.forEach((slot,i)=>slot.addEventListener('click',()=>{
    if(missing.has(i))missing.delete(i);else missing.add(i);
    draw();changed();
  }));
  run.addEventListener('click',()=>runDemo(true));
  picker.addEventListener('change',example);
  $('lab-reset').addEventListener('click',()=>{picker.selectedIndex=0;example();});
  lab.querySelector('.lab-work').hidden=false;
  picker.selectedIndex=0;
  example();
})();
