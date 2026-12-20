/* Browser-only metadata review. The same classifier and quality rules run in the tests. */
(function(root){
  'use strict';
  const inNode=typeof module!=='undefined'&&module.exports;
  const {train}=inNode?require('./demo-core.js'):root.MallemDemo;
  const csv=inNode?require('./csv-review.js'):root.MallemCSV;
  const glossary={
    site:{examples:'site id|site identifier|trial site code|study site id|site number|centro id|id centro|identificador del centro',
      en:['Site identifier','Code that identifies a participating study site.'],es:['Identificador del centro','Código que identifica un centro participante en el estudio.']},
    study:{examples:'study id|study identifier|clinical study id|protocol id|trial code|trial id|id estudio|identificador del estudio',
      en:['Study identifier','Code that links records belonging to the same study.'],es:['Identificador del estudio','Código que vincula los registros de un mismo estudio.']},
    title:{examples:'study title|trial title|protocol title|study name|study short title|nombre estudio|titulo del estudio',
      en:['Study title','Short name used to find a study in the registry.'],es:['Título del estudio','Nombre breve para localizar un estudio en el registro.']},
    country:{examples:'country code|country|site country code|country iso|codigo pais|pais',
      en:['Country code','Two-letter code for the country where a site operates.'],es:['Código de país','Código de dos letras del país donde opera el centro.']},
    activation:{examples:'activation date|site activation date|activated date|fecha activacion|fecha alta centro',
      en:['Site activation date','Date the site became active for the study.'],es:['Fecha de activación','Fecha en que se activó el centro para el estudio.']},
    start:{examples:'start date|study start date|trial start date|fecha inicio estudio|fecha inicio',
      en:['Study start date','Start date recorded for the study in the registry.'],es:['Fecha de inicio','Fecha de inicio que figura en el registro del estudio.']},
    status:{examples:'study status|trial status|study state|study status code|protocol status|estado del estudio',
      en:['Study status','Current stage of a study in this registry.'],es:['Estado del estudio','Etapa actual del estudio en este registro.']},
    product:{examples:'product id|product identifier|product code|item id|id producto|codigo producto',
      en:['Product identifier','Unique code for one product in the product catalog.'],es:['Identificador del producto','Código único de un producto del catálogo.']},
    name:{examples:'product name|product label|item name|nombre del producto|nombre comercial',
      en:['Product name','Display name of the product in the catalog.'],es:['Nombre del producto','Nombre que aparece en el catálogo de productos.']},
    market:{examples:'market code|sales market|market country code|codigo mercado|mercado',
      en:['Market code','Two-letter country code for the product’s sales market.'],es:['Código de mercado','Código de país de dos letras del mercado de venta.']},
    effective:{examples:'effective date|valid from|effective from date|fecha vigencia|fecha efectiva',
      en:['Effective date','First date the product record is in effect.'],es:['Fecha de vigencia','Primer día de vigencia del registro del producto.']}
  };
  const classify=train(Object.fromEntries(Object.entries(glossary).map(([id,t])=>[id,t.examples])));
  const aliases=new Map(Object.entries({stdy:'study',stud:'study',cntry:'country',ctry:'country',cd:'code',actv:'activation',act:'activation',dt:'date',dte:'date',prod:'product',prd:'product',nm:'name',mkt:'market',eff:'effective',stat:'status',sts:'status',sid:'site id',ident:'identifier',strt:'start'}));
  function suggest(raw){
    const words=raw.replace(/([a-z])([A-Z])/g,'$1 $2').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z]+/).filter(Boolean);
    const phrase=words.map(t=>aliases.get(t)||t).join(' ');
    // Generic labels lack enough context to link to a specific glossary term.
    if(!phrase||!/\b(site|study|trial|protocol|country|activation|activated|start|market|product|item|effective|valid|centro|estudio|pais|activacion|inicio|producto|mercado|vigencia|efectiva)\b/.test(phrase))return '';
    if(/^(site|study|trial|protocol|item|product|centro|estudio|producto)$/.test(phrase))return '';
    const key=classify(phrase);
    return key==='unknown'?'':key;
  }
  function enrich(source,previous=[],language='en'){
    if(source.uploaded)return csv.enrich(source,previous,language);
    return source.fields.map((raw,i)=>{
      const field=raw.trim();
      if(previous[i]?.field===field)return {...previous[i]};
      const proposed=suggest(field);
      return {field,proposed,term:proposed,decision:'pending'};
    });
  }
  const codes=['US','CA','DE','GB','ES','JP','FR','IN','IT','BR'];
  const statuses=['Planned','Active','Closed'];
  const validDate=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const patterns={site:/^S-\d{3}$/,study:/^ST-\d{3}$/,product:/^P-\d{3}$/};
  const dates=new Set(['activation','effective','start']);
  function profile(source,mappings){
    if(source.uploaded)return csv.profile(source,mappings);
    const fields=mappings.map(({term},i)=>{
      const values=source.rows.map(row=>row[i].trim());
      const unique=source.key===i;
      const rule=dates.has(term)?'date':patterns[term]?term:term==='market'||term==='country'?'code':term==='status'?'status':'text';
      const issues=[];
      values.forEach((v,j)=>{
        const reason=!v?'empty':unique&&values.indexOf(v)!==values.lastIndexOf(v)?'duplicate':
          rule==='date'&&!validDate(v)?'date':rule==='code'&&!codes.includes(v)?'code':
          rule==='status'&&!statuses.includes(v)?'status':patterns[term]&&!patterns[term].test(v)?term:'';
        if(reason)issues.push({row:j+1,reason});
      });
      return {rule,unique,issues,passed:values.length-issues.length,total:values.length};
    });
    const passed=fields.reduce((n,f)=>n+f.passed,0);
    const accepted=mappings.filter(m=>m.term&&m.decision==='accept').length;
    const total=source.rows.length*fields.length;
    return {fields,passed,total,accepted,unmapped:mappings.filter(m=>!m.term).length};
  }
  function draft(source,mappings,steward,lang){
    if(source.uploaded)return csv.draft(source,mappings,steward,lang);
    const q=profile(source,mappings);
    return {dataset:source.table,steward,simulation:true,publication:'draft',metadataComplete:q.accepted===mappings.length,
      quality:{valuesChecked:q.total,valuesPassing:q.passed,unmappedFields:q.unmapped,openIssues:q.total-q.passed},
      fields:mappings.map((m,i)=>{
        const accepted=m.decision==='accept'&&!!m.term;
        const [term,definition]=accepted?glossary[m.term][lang]:[null,null];
        const {unique,issues,passed,total,rule}=q.fields[i];
        return {column:m.field,decision:m.decision,term,definition,quality:{required:true,unique,rule,passed,total,issues}};
      })};
  }
  if(inNode){module.exports={glossary,suggest,enrich,profile,draft};return;}

  const lab=document.getElementById('demo');
  if(!lab||lab.dataset.kind!=='life')return;
  const lang=document.documentElement.lang;
  const tr=(en,es)=>lang==='es'?es:en;
  const esc=x=>String(x).replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  const samples=JSON.parse(document.getElementById('lab-examples').textContent);
  const work=lab.querySelector('.gov-work'), bar=lab.querySelector('.gov-steps'), panel=lab.querySelector('.gov-panel');
  const picker=document.getElementById('gov-set'), owner=document.getElementById('gov-owner'), status=document.getElementById('gov-status');
  const steps=[tr('Source','Origen'),tr('Review','Revisión'),tr('Catalog','Catálogo')];
  const options={pending:tr('Pending','Pendiente'),accept:tr('Accept','Aceptar'),hold:tr('Hold','Aplazar')};
  const rules={
    date:tr('Valid date · YYYY-MM-DD','Fecha válida · AAAA-MM-DD'),site:tr('Format S-123','Formato S-123'),
    study:tr('Format ST-123','Formato ST-123'),product:tr('Format P-123','Formato P-123'),
    code:tr('Demo codes','Códigos de prueba')+' · '+codes.join(', '),status:statuses.join(', '),
    text:tr('Nonblank text','Texto obligatorio')
  };
  const reasons={empty:tr('Missing value','Falta el valor'),duplicate:tr('Duplicate key','Clave duplicada'),date:tr('Invalid date','Fecha no válida'),status:tr('Unknown status','Estado desconocido'),code:tr('Unknown code','Código desconocido')};
  const rowText=tr('Row','Fila'), fieldText=tr('Column','Columna');
  const button=(action,title,extra='')=>`<button type="button" data-action="${action}" class="${extra}">${title}</button>`;
  const fileInput=document.getElementById('gov-file'),importBox=document.getElementById('gov-import');
  const fileInfo=document.getElementById('gov-file-info'),fileError=document.getElementById('gov-csv-error');
  const removeFile=document.getElementById('gov-remove');
  const formats=csv.ruleNames(lang),pageSize=8;
  let source,mappings,stage,scanned,page=0,readId=0;
  function load(){
    ++readId;
    picker.querySelector('[value="uploaded"]')?.remove();
    if(picker.selectedIndex<0)picker.selectedIndex=0;
    source=JSON.parse(JSON.stringify(samples[picker.selectedIndex][1]));
    owner.value=source.steward;mappings=[];scanned=false;page=0;
    fileInfo.textContent=fileError.textContent=fileInput.value='';removeFile.hidden=true;
    show(0,false);
  }
  const fileErrors={
    type:tr('Choose one file with a .csv extension.','Elija un solo archivo con extensión .csv.'),
    size:tr('Use a CSV of 1 MB or less.','Use un CSV de 1 MB o menos.'),
    encoding:tr('Save the CSV as UTF-8 text and try again.','Guarde el CSV como texto UTF-8 e inténtelo de nuevo.'),
    headers:tr('Give each column a name on one line, up to 120 characters.','Asigne a cada columna un nombre de hasta 120 caracteres en una línea.'),
    duplicate:tr('Give each column a different name.','Use un nombre distinto para cada columna.'),
    quotes:tr('Check the quotation marks around each value.','Revise las comillas de cada valor.'),
    columns:tr('Use up to 50 columns.','Use un máximo de 50 columnas.'),
    rows:tr('Use up to 1,000 data rows.','Use un máximo de 1000 filas de datos.'),
    cell:tr('Limit each cell to 4,096 characters.','Limite cada celda a 4096 caracteres.'),
    empty:tr('The file is empty. Include a header row.','El archivo está vacío. Incluya una fila de encabezados.'),
    width:tr('The number of fields differs from the header in data row ','La cantidad de campos difiere del encabezado en la fila de datos ')
  };
  async function readFiles(files){
    const id=++readId;
    fileError.textContent='';
    const file=files[0];
    if(files.length!==1||!file?.name.toLowerCase().endsWith('.csv')){fileError.textContent=fileErrors.type;return;}
    if(file.size>csv.limits.bytes){fileError.textContent=fileErrors.size;return;}
    let data;
    try{data=csv.decode(await file.arrayBuffer());}
    catch(e){
      if(id===readId)fileError.textContent=(fileErrors[e.code]||tr('Unable to read this file. Try another CSV.','No se pudo leer el archivo. Pruebe otro CSV.'))+(e.record?e.record+'.':'');
      return;
    }
    if(id!==readId)return;
    source=data;mappings=[];page=0;
    if(!picker.querySelector('[value="uploaded"]'))picker.add(new Option(tr('Your CSV','Su CSV'),'uploaded'));
    picker.value='uploaded';
    fileInfo.textContent=file.name+' · '+data.fields.length+tr(' columns · ',' columnas · ')+data.rows.length+tr(' rows',' filas');
    removeFile.hidden=false;
    scan();
  }
  document.getElementById('gov-upload').addEventListener('click',()=>fileInput.click());
  fileInput.addEventListener('change',()=>{
    if(fileInput.files.length)readFiles(Array.from(fileInput.files));
    fileInput.value='';
  });
  removeFile.addEventListener('click',()=>{
    picker.selectedIndex=0;load();document.getElementById('gov-upload').focus();
  });
  importBox.addEventListener('dragover',e=>{e.preventDefault();importBox.classList.add('gov-drag');});
  importBox.addEventListener('dragleave',e=>{if(!importBox.contains(e.relatedTarget))importBox.classList.remove('gov-drag');});
  importBox.addEventListener('drop',e=>{
    e.preventDefault();importBox.classList.remove('gov-drag');readFiles(Array.from(e.dataTransfer.files));
  });
  const steward=()=>owner.options[owner.selectedIndex].textContent;
  const problem=x=>rowText+' '+x.row+' · '+(reasons[x.reason]||(source.uploaded?formats:rules)[x.reason]);
  const issuesHtml=q=>q.issues.slice(0,2).map(item=>`<small class="gov-warn">${esc(problem(item))}</small>`).join('')+
    (q.issues.length>2?`<small class="gov-warn">+${q.issues.length-2} ${tr('more in draft','más en el borrador')}</small>`:'');
  function ruleText(q){
    if(source.uploaded)return [q.required?tr('Required','Obligatorio'):tr('Optional','Opcional'),q.unique?tr('Unique','Único'):'',formats[q.rule]].filter(Boolean).join(' · ');
    return [tr('Required','Obligatorio'),q.unique?tr('Unique','Único'):'',q.rule==='text'?'':rules[q.rule]].filter(Boolean).join(' · ');
  }
  function show(next,move=true){
    stage=next;
    status.textContent='';
    bar.innerHTML=steps.map((title,i)=>`<button type="button" data-step="${i}" ${i===stage?'aria-current="step"':''} ${i>0&&!scanned?'disabled':''}><span aria-hidden="true">${i+1}</span>${title}</button>`).join('');
    if(stage===0)drawSource();
    if(stage===1)drawReview();
    if(stage===2)drawCatalog();
    if(move){
      panel.focus({preventScroll:true});
      bar.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  const headerOnly=tr('Headers only · Rules not tested','Solo encabezados · Reglas sin probar');
  function drawSource(){
    const q=scanned?profile(source,mappings):null;
    const fieldInputs=source.fields.map((name,i)=>`<th scope="col"><input autocomplete="off" aria-label="${fieldText} ${i+1}" spellcheck="false" maxlength="${source.uploaded?csv.limits.header:36}" data-field="${i}" value="${esc(name)}"></th>`).join('');
    const first=page*pageSize,last=Math.min(first+pageSize,source.rows.length);
    const body=source.rows.slice(first,last).map((row,offset)=>{
      const r=offset+first;
      return `<tr><th scope="row">${r+1}</th>${row.map((v,i)=>{
        const issue=q?.fields[i].issues.find(e=>e.row===r+1);
        const attrs=`data-cell="${r},${i}" aria-label="${rowText} ${r+1}, ${fieldText.toLowerCase()} ${i+1}" autocomplete="off" spellcheck="false" maxlength="${source.uploaded?csv.limits.cell:60}" placeholder="—" ${issue?`aria-invalid="true" title="${esc(problem(issue))}"`:''}`;
        return v.includes('\n')?`<td><textarea ${attrs}>${esc(v)}</textarea></td>`:`<td><input ${attrs} value="${esc(v)}"></td>`;
      }).join('')}</tr>`;
    }).join('');
    const pager=source.rows.length<=pageSize?'':`<div class="gov-pager">
      <button type="button" class="gov-link" data-action="prev" ${first?'':'disabled'}>${tr('Previous','Anterior')}</button>
      <label>${tr('Rows','Filas')} <select data-page>${Array.from({length:Math.ceil(source.rows.length/pageSize)},(_,i)=>`<option value="${i}" ${page===i?'selected':''}>${1+i*pageSize}–${Math.min((1+i)*pageSize,source.rows.length)}</option>`).join('')}</select></label>
      <button type="button" class="gov-link" data-action="next" ${last===source.rows.length?'disabled':''}>${tr('Next','Siguiente')}</button></div>`;
    panel.innerHTML=`<div class="gov-head"><h3>${source.table}</h3><span>MCC · ${tr('Sample scan','Análisis de ejemplo')}</span></div>
      <p>${source.rows.length?tr('Edit any column name or value. Scan to refresh suggestions and check all rows.','Edite nombres o valores. Repita el análisis para actualizar sugerencias y comprobar todas las filas.'):headerOnly}</p>
      <div class="gov-grid" role="region" aria-label="${tr('Editable dataset','Datos editables')}" tabindex="0">
      <table style="min-width:${Math.max(208,source.fields.length*155+49)}px"><thead><tr><th scope="col">#</th>${fieldInputs}</tr></thead><tbody>${body}</tbody></table></div>
      ${pager}
      <p class="gov-scroll">${tr('Scroll sideways to view more columns.','Deslice la tabla para ver más columnas.')}</p>
      <p class="gov-validation" role="alert"></p>
      <div class="gov-actions"><small>${source.uploaded?source.fields.length+tr(' columns · ',' columnas · ')+source.rows.length+tr(' rows',' filas'):tr('The first column is the unique key.','La primera columna es la clave única.')}</small>
      ${button('scan',tr('Scan and enrich','Analizar y enriquecer'),'btn')}</div>`;
    const grid=panel.querySelector('.gov-grid');
    panel.querySelector('.gov-scroll').hidden=grid.scrollWidth<=grid.clientWidth;
  }
  function summary(q=profile(source,mappings)){
    return `<div class="gov-metrics">
      <span>${q.total?`<b>${q.passed}/${q.total}</b> ${tr('values pass','valores válidos')}`:headerOnly}</span>
      <span><b>${q.accepted}/${mappings.length}</b> ${tr('terms accepted','términos aceptados')}</span>
      <span><b>${q.unmapped}</b> ${tr('unmapped','sin asignar')}</span>
    </div>`;
  }
  function csvColumn(m,i,q){
    const name=esc(m.field);
    const title=tr('Business term','Término de negocio'),desc=tr('Column description','Descripción de columna');
    const check=tr('Format','Formato'),decision=tr('Decision','Decisión');
    const badge=m.edited?tr('Edited','Editado'):m.concept?tr('AI suggestion','Sugerencia de IA'):tr('Check meaning','Verifique el significado');
    const toggle=(key,label)=>`<label><input type="checkbox" data-toggle="${key}" data-index="${i}" aria-label="${label} · ${name}" ${m[key]?'checked':''}>${label}</label>`;
    return `<div class="gov-record gov-csv" role="group" aria-label="${name}">
      <div><strong>${name}</strong><small>${badge}</small>
      ${q.total?`<small>${m.nonempty} ${tr('filled','con datos')} · ${m.distinct} ${tr('distinct','distintos')}</small>`:''}</div>
      <div><label><span class="gov-mobile">${title}</span><input aria-label="${title} · ${name}" autocomplete="off" spellcheck="false" data-label="${i}" maxlength="160" value="${esc(m.term)}"></label>
      <label><span class="gov-caption-mini">${desc}</span><textarea aria-label="${desc} · ${name}" autocomplete="off" spellcheck="false" data-desc="${i}" rows="3" maxlength="640">${esc(m.description)}</textarea></label></div>
      <div><label><span class="gov-mobile">${tr('Data quality rule','Regla de calidad')}</span><select data-rule="${i}" aria-label="${check} · ${name}">
      ${Object.entries(formats).map(([k,v])=>`<option value="${k}" ${m.rule===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label>
      <div class="gov-checks">${toggle('required',tr('Required','Obligatorio'))}${toggle('unique',tr('Unique','Único'))}</div>
      ${q.total?`<strong class="${q.issues.length?'gov-warn':'gov-good'}">${q.passed}/${q.total} ${tr('pass','válidos')}</strong>`:`<small>${tr('Not tested','Sin probar')}</small>`}
      ${issuesHtml(q)}</div>
      <label><span class="gov-mobile">${decision}</span><select class="gov-choice" aria-label="${decision} · ${name}" data-choice="${i}" data-state="${m.decision}">
      ${Object.entries(options).map(([k,t])=>`<option value="${k}" ${k===m.decision?'selected':''} ${k==='accept'&&!csv.complete(m)?'disabled':''}>${t}</option>`).join('')}</select></label>
    </div>`;
  }
  function columnReview(m,i,q=profile(source,mappings).fields[i]){
    if(source.uploaded)return csvColumn(m,i,q);
    const name=esc(m.field);
    const selectTitle=tr('Business term','Término de negocio');
    const decision=tr('Decision','Decisión');
    const termChoices=Object.entries(glossary).map(([k,g])=>`<option value="${k}" ${k===m.term?'selected':''}>${esc(g[lang][0])}</option>`).join('');
    const badge=!m.term?tr('Needs a steward','Requiere revisión'):m.term===m.proposed?tr('AI suggestion','Sugerencia de IA'):tr('Manual mapping','Asignación manual');
    const desc=m.term?glossary[m.term][lang][1]:tr('No clear match. Choose a term or hold this field.','Sin coincidencia clara. Elija un término o aplace la decisión.');
    return `<div class="gov-record" role="group" aria-label="${name}">
      <div><strong>${name}</strong><small>${badge}</small></div>
      <div><label><span class="gov-mobile">${selectTitle}</span><select data-term="${i}" aria-label="${selectTitle} · ${name}">
      <option value="">${tr('Choose a term','Elegir término')}</option>${termChoices}</select></label><small>${esc(desc)}</small></div>
      <div><span class="gov-mobile">${tr('Data quality','Calidad de datos')}</span>
      <strong class="${q.issues.length?'gov-warn':'gov-good'}">${q.passed}/${q.total} ${tr('pass','válidos')}</strong>
      ${q.issues.map(item=>`<small class="gov-warn">${esc(problem(item))}</small>`).join('')}
      <small>${esc(ruleText(q))}</small></div>
      <label><span class="gov-mobile">${decision}</span><select class="gov-choice" aria-label="${decision} · ${name}" data-choice="${i}" data-state="${m.decision}">
      ${Object.entries(options).map(([k,t])=>`<option value="${k}" ${k===m.decision?'selected':''} ${k==='accept'&&!m.term?'disabled':''}>${t}</option>`).join('')}</select></label>
    </div>`;
  }
  const canBulk=m=>m.decision==='pending'&&m.term&&m.term===m.proposed&&!m.edited;
  function drawReview(){
    const q=profile(source,mappings);
    const csvHint=tr('Edit the terms, descriptions and checks. Review fields marked “Check meaning” individually. Accepting a term leaves any data issues open.','Edite términos, descripciones y controles. Revise los campos marcados «Verifique el significado» individualmente. Aceptar un término no corrige los datos.');
    panel.innerHTML=`<div class="gov-head"><h3>${tr('Review AI suggestions','Revisar sugerencias de IA')}</h3><span>${source.table}</span></div>
     <p>${source.uploaded?csvHint:tr('Confirm the meaning of each field. Accepting a term does not resolve a data quality issue.','Confirme el significado de cada campo. Aceptar un término no corrige los problemas de calidad.')}</p>
     ${summary(q)}
     <div class="gov-list"><div class="gov-labels" aria-hidden="true">${[tr('Source column','Columna de origen'),tr('Glossary term and definition','Término y definición'),tr('Data quality','Calidad de datos'),tr('Decision','Decisión')].map(t=>`<span>${t}</span>`).join('')}</div>
     ${mappings.map((m,i)=>columnReview(m,i,q.fields[i])).join('')}</div>
     <div class="gov-actions">${button('edit',tr('Edit sample data','Editar datos'),'gov-link')}
     ${button('accept',tr('Accept suggestions','Aceptar sugerencias'),'btn secondary')}
     ${button('preview',tr('Preview catalog','Ver catálogo'),'btn')}</div>`;
    updateSummary(q);
  }
  function updateSummary(q=profile(source,mappings)){
    panel.querySelector('.gov-metrics').outerHTML=summary(q);
    panel.querySelector('[data-action="accept"]').disabled=!mappings.some(canBulk);
  }
  function drawCatalog(){
    const record=draft(source,mappings,steward(),lang);
    const meta=record.metadataComplete?tr('All terms reviewed and accepted','Todos los términos aceptados'):tr('Steward review is open','Revisión pendiente');
    const quality=record.quality.tested===false?tr('No data rows to check','Sin filas de datos'):record.quality.openIssues?tr('Values to investigate','Valores por revisar')+' · '+record.quality.openIssues:
      record.quality.unmappedFields?tr('Some rules need a mapping','Faltan asignaciones para algunas reglas'):tr('All sample values pass','Todos los valores superan los controles');
    panel.innerHTML=`<div class="gov-head"><h3>${source.table}</h3><span>CDGC · ${tr('Catalog draft','Borrador del catálogo')}</span></div>
     <p>${tr('Data steward','Responsable de datos')} · <strong>${esc(record.steward)}</strong></p>
     ${summary()}
     <div class="gov-flags"><span class="${record.metadataComplete?'gov-good':'gov-warn'}">${meta}</span>
     <span class="${record.quality.tested===false||record.quality.openIssues||record.quality.unmappedFields?'gov-warn':'gov-good'}">${quality}</span></div>
     <div class="gov-dictionary">${record.fields.map(f=>`<div>
     <strong>${esc(f.column)}</strong><div>${f.term?`<b>${esc(f.term)}</b><small>${esc(f.definition)}</small>`:`<em>${f.decision==='hold'?tr('On hold','Aplazado'):tr('Pending review','Pendiente de revisión')}</em>`}</div>
     <div><small>${esc(ruleText(f.quality))}</small>${issuesHtml(f.quality)}</div></div>`).join('')}</div>
     <p class="gov-caption">${tr('The JSON draft includes accepted definitions, review decisions and rule results. Sample rows stay in this tab. Nothing is published.','El borrador JSON contiene definiciones aceptadas, decisiones y resultados. Las filas se quedan en esta pestaña. No se publica nada.')}</p>
     <div class="gov-actions">${button('edit',tr('Edit sample data','Editar datos'),'gov-link')}
     ${button('review',tr('Review terms','Revisar términos'),'btn secondary')}
     ${button('save',tr('Download draft','Descargar borrador'),'btn')}</div>`;
  }
  function scan(){
    const fields=source.fields.map(v=>v.trim().toLowerCase());
    const invalid=fields.findIndex((v,i)=>!v||fields.indexOf(v)!==i);
    if(invalid!==-1){
      panel.querySelector('.gov-validation').textContent=tr('Each column needs a distinct name. Check column ','Cada columna debe tener un nombre distinto. Revise la columna ')+(invalid+1)+'.';
      panel.querySelector(`[data-field="${invalid}"]`).focus();
      return;
    }
    mappings=enrich(source,mappings,lang);
    scanned=true;
    show(1);
  }
  function download(){
    const json=JSON.stringify(draft(source,mappings,steward(),lang),null,2);
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([json],{type:'application/json'}));
    a.download='Mallem-'+source.table+'-draft.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  panel.addEventListener('input',e=>{
    const el=e.target;
    if(el.matches('[data-label],[data-desc]')){
      const i=Number(el.dataset.label??el.dataset.desc),m=mappings[i];
      m[el.hasAttribute('data-label')?'term':'description']=el.value;
      m.edited=true;m.decision='pending';
      const group=el.closest('.gov-record'),decision=group.querySelector('[data-choice]');
      decision.dataset.state=decision.value='pending';
      decision.querySelector('[value="accept"]').disabled=!csv.complete(m);
      group.querySelector('small').textContent=tr('Edited','Editado');
      status.textContent='';
      updateSummary();
      return;
    }
    if(!el.matches('[data-field],[data-cell]'))return;
    if(el.hasAttribute('data-field'))source.fields[Number(el.dataset.field)]=el.value;
    else{
      const [r,c]=el.dataset.cell.split(',').map(Number);
      source.rows[r][c]=el.value;
    }
    panel.querySelectorAll('[aria-invalid]').forEach(x=>{x.removeAttribute('aria-invalid');x.removeAttribute('title');});
    panel.querySelector('.gov-validation').textContent='';
    if(scanned){
      scanned=false;
      bar.querySelectorAll('button:not([aria-current])').forEach(b=>b.disabled=true);
      status.textContent=tr('Scan again to refresh the checks. Renamed fields need a new decision.','Repita el análisis para actualizar los controles. Los campos renombrados se revisan de nuevo.');
    }
  });
  panel.addEventListener('change',e=>{
    const el=e.target;
    if(el.hasAttribute('data-page')){
      page=Number(el.value);drawSource();
      panel.querySelector('[data-page]').focus({preventScroll:true});
    }else if(el.matches('[data-rule],[data-toggle]')){
      const i=Number(el.dataset.rule??el.dataset.index),m=mappings[i],key=el.dataset.toggle;
      if(key)m[key]=el.checked;
      else m.rule=el.value;
      m.edited=true;m.decision='pending';
      const q=profile(source,mappings);
      el.closest('.gov-record').outerHTML=columnReview(m,i,q.fields[i]);
      panel.querySelector(key?`[data-index="${i}"][data-toggle="${key}"]`:`[data-rule="${i}"]`).focus({preventScroll:true});
      updateSummary(q);
      status.textContent=tr('Checks updated. Review the edited field.','Controles actualizados. Revise el campo editado.');
    }else if(el.hasAttribute('data-term')){
      const i=Number(el.dataset.term);
      mappings[i].term=el.value;
      mappings[i].decision='pending';
      el.closest('.gov-record').outerHTML=columnReview(mappings[i],i);
      panel.querySelector(`[data-term="${i}"]`).focus({preventScroll:true});
      updateSummary();
      status.textContent=tr('The definition and checks have been updated. Review the new mapping.','Se actualizaron la definición y las reglas. Revise la nueva asignación.');
    }else if(el.hasAttribute('data-choice')){
      mappings[Number(el.dataset.choice)].decision=el.value;
      el.dataset.state=el.value;updateSummary();status.textContent='';
    }
  });
  panel.addEventListener('click',e=>{
    const action=e.target.closest('[data-action]')?.dataset.action;
    if(action==='next'||action==='prev'){
      page+=action==='next'?1:-1;
      drawSource();
      const target=panel.querySelector(`[data-action="${action}"]`);
      (target.disabled?panel.querySelector('[data-page]'):target).focus({preventScroll:true});
    }
    if(action==='scan')scan();
    if(action==='edit')show(0);
    if(action==='review')show(1);
    if(action==='preview')show(2);
    if(action==='accept'){
      mappings.forEach(m=>{
        if(canBulk(m))m.decision='accept';
      });
      drawReview();
      panel.querySelector('[data-action="preview"]').focus({preventScroll:true});
      status.textContent=tr('Suggested terms accepted. Held, unmapped and manually changed fields keep their decisions.','Sugerencias aceptadas. Se conservan las decisiones de campos aplazados, sin asignar o modificados manualmente.');
    }
    if(action==='save')download();
  });
  bar.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(b&&!b.disabled)show(Number(b.dataset.step));
  });
  owner.addEventListener('change',()=>{if(stage===2)drawCatalog();});
  picker.addEventListener('change',load);
  document.getElementById('gov-reset').addEventListener('click',()=>{picker.selectedIndex=0;load();});
  picker.selectedIndex=0;load();work.hidden=false;
})(globalThis);
