(() => {
  'use strict';
  const lang=document.documentElement.lang,es=lang==='es';
  const t=(en,spanish)=>es?spanish:en;
  const el=id=>document.getElementById('ft-'+id);
  const csv=window.MallemCSV,model=window.MallemDictionary;
  const sample=`order_id,cust_id,order_dt,order_total,currency,order_status
SO-1001,00301,2026-03-01,125.00,USD,Shipped
SO-1002,00302,2026-03-02,49.90,USD,Pending
SO-1003,00301,2026-03-04,76.00,USD,Shipped
SO-1004,00303,2026-03-05,,USD,Pending
SO-1005,00304,2026-03-06,83.75,USD,Shipped`;
  const catalog=JSON.parse(el('catalog').textContent);
  const industry=el('industry'),topic=el('topic'),languageIndex=es?1:0;
  const preview=document.querySelector('#ft-intake .ft-preview');
  const generalPreview=preview.cloneNode(true);
  const deepLink=new URLSearchParams(location.search).get('dictionary');
  const initial=catalog.find(d=>d.id===deepLink);
  let selected=[],originals=[];
  const intro=()=>{
    const d=selected[0];
    return d?d.industry+' · '+(selected.length>1?t('Both dictionaries','Ambos diccionarios'):d.label):t('General glossary','Glosario general');
  };
  function selection(){
    selected=catalog.filter(d=>d.industryId===industry.value&&(!topic.value||d.id===topic.value));
    const d=selected[0];
    el('scope').textContent=d?
      (selected.length>1?t('Uses both dictionaries. The example shows Drug Safety.','Usa ambos diccionarios. El ejemplo muestra la seguridad de los medicamentos.'):t('Using ','Se usa ')+d.label):
      t('Select an industry for specialized recommendations or keep the general glossary.','Elija un sector para recibir sugerencias específicas o conserve el glosario general.');
    el('error').textContent='';
    preview.replaceChildren(...generalPreview.cloneNode(true).childNodes);
    const query=selected.length===1?'?dictionary='+d.id:selected.length?'?dictionary=life-sciences':'';
    for(const link of document.querySelectorAll('a.lang[hreflang]')){
      if(!link.dataset.original)link.dataset.original=link.getAttribute('href');
      link.setAttribute('href',link.dataset.original+query);
    }
    if(!d)return;
    const field=d.fields[d.index],values=d.raw.map(row=>row[d.index]).filter(Boolean);
    const title=preview.querySelector('strong');
    title.lastChild.textContent=' '+d.label;
    const flow=preview.querySelector('.ft-flow');
    flow.querySelector('code').textContent=field[0];
    flow.lastChild.textContent=' '+field[2+languageIndex];
    preview.querySelector('p').textContent=field[4+languageIndex];
    const labels=preview.querySelectorAll('dd');
    labels[0].textContent=model.types[field[1]][languageIndex];
    labels[1].firstChild.textContent=values.length+t(' of ',' de ')+d.raw.length+' ';
    labels[1].querySelector('span').textContent=Math.round(100*values.length/d.raw.length)+'%';
    preview.querySelector('.ft-check').lastChild.textContent=field[6+languageIndex];
    const link=document.createElement('a');
    link.href=d.href;link.target='_blank';link.rel='noopener noreferrer';
    link.textContent=t('View example dictionary ↗','Ver diccionario de ejemplo ↗');
    preview.append(link);
  }
  function chooseIndustry(preferred=''){
    const group=catalog.filter(d=>d.industryId===industry.value);
    topic.replaceChildren();
    el('topic-label').hidden=group.length<2;
    if(group.length>1){
      topic.add(new Option(t('Both dictionaries','Ambos diccionarios'),''));
      for(const d of group)topic.add(new Option(d.label,d.id));
      topic.value=group.some(d=>d.id===preferred)?preferred:'';
    }
    selection();
  }
  industry.value=initial?.industryId||(deepLink==='life-sciences'?'life':'general');
  industry.onchange=()=>chooseIndustry();
  topic.onchange=selection;
  chooseIndustry(initial?.id);
  function sampleSource(){
    if(!selected.length)return csv.parse(sample);
    const d=selected[0];
    return {fields:d.fields.map(f=>f[0]),rows:d.raw};
  }
  function explain(r){
    if(!r.reference)return r.matched?
      t('No industry match. Check the general suggestion against your business context.','Sin coincidencia en el sector. Revise la sugerencia general según su contexto.'):
      t('Confirm the meaning or choose a field from the selected dictionary.','Confirme el significado o elija un campo del diccionario seleccionado.');
    const note=r.conflict?t('Some values differ from the expected format. ','Algunos valores tienen un formato inesperado. '):'';
    return note+t('Based on ','Se basa en ')+r.source+' · '+r.reference;
  }
  function annotate(r){
    if(!selected.length)return r;
    const d=selected.find(d=>d.id===r.topic);
    return {...r,source:d?.label||'',basis:model.origins[r.origin][languageIndex]};
  }

  const pageSize=8;
  let records=[],name='',page=0;
  const errors={
    file:t('Choose one file with a .csv extension.','Elija un solo archivo con extensión .csv.'),
    size:t('Choose a CSV of 1 MB or less.','Elija un CSV de 1 MB o menos.'),
    encoding:t('Save the file as UTF-8 CSV and try again.','Guarde el archivo como CSV UTF-8 e inténtelo de nuevo.'),
    columns:t('Use at most 50 columns.','Use 50 columnas como máximo.'),
    headers:t('Give every column a single-line name of 1 to 120 characters.','Asigne a cada columna un nombre de 1 a 120 caracteres en una sola línea.'),
    duplicate:t('Column names must be unique. Rename duplicate headers and try again.','Los nombres deben ser únicos. Cambie los encabezados duplicados e inténtelo de nuevo.'),
    rows:t('Keep the header and up to 1,000 data rows.','Conserve el encabezado y hasta 1000 filas de datos.'),
    quotes:t('Check for unmatched or misplaced double quotes in the CSV.','Revise las comillas dobles del CSV.'),
    cell:t('Use at most 4,096 characters in each cell.','Use 4096 caracteres como máximo en cada celda.'),
    empty:t('The file is empty. Add a header row.','El archivo está vacío. Añada una fila de encabezados.')
  };
  function describe(){
    el('coverage').hidden=!selected.length;
    if(selected.length){
      const n=records.filter(r=>r.reference).length;
      const other=records.filter(r=>!r.reference&&r.matched).length;
      const free=records.length-n-other;
      el('basis').textContent=intro();
      el('totals').textContent=t(`Industry matches ${n} · General ${other} · Unmatched ${free}`,`Sector ${n} · General ${other} · Sin coincidencia ${free}`);
    }
    const total=records[0].total,n=records.length,pending=records.filter(r=>!r.reviewed).length;
    el('info').textContent=name+'  ·  '+t(`Rows ${total}  ·  Columns ${n}  ·  To review ${pending}`,`Filas ${total}  ·  Columnas ${n}  ·  Pendientes ${pending}`);
  }
  function makeEntry(r,index){
    const entry=el('row').content.firstElementChild.cloneNode(true);
    const origin=entry.querySelector('.ft-origin');
    const remap=entry.querySelector('.ft-remap');
    if(selected.length){
      origin.hidden=false;
      remap.add(new Option(t('Original suggestion','Sugerencia original'),''));
      for(const d of selected){
        const group=document.createElement('optgroup');
        group.label=d.label;
        for(const f of d.fields)group.append(new Option(f[2+languageIndex]+' · '+f[0],d.id+'/'+f[0]));
        remap.append(group);
      }
      if(r.origin==='manual')remap.value=r.topic+'/'+r.reference;
      remap.addEventListener('change',()=>{
        const [id,key]=remap.value.split('/');
        const d=selected.find(x=>x.id===id);
        const next=d?model.applyField(originals[index],lang,d,d.fields.find(f=>f[0]===key)):{...originals[index]};
        records[index]=annotate(next);
        const replacement=makeEntry(records[index],index);
        replacement.open=true;
        entry.replaceWith(replacement);
        replacement.querySelector('.ft-remap').focus({preventScroll:true});
        el('feedback').textContent='';
        describe();
      });
    }
    const display=()=>{
      if(selected.length){
        origin.querySelector('.ft-source').textContent=r.basis;
        origin.querySelector('.ft-explain').textContent=explain(r);
      }
      entry.querySelector('strong').textContent=r.term;
      entry.querySelector('.ft-type').textContent=model.types[r.type][es?1:0];
      entry.querySelector('.ft-status').textContent=r.reviewed?t('Reviewed','Revisado'):
        !r.matched&&!r.edited?t('Define term','Definir término'):r.conflict?t('Check format','Revisar formato'):t('Needs review','Pendiente');
      entry.classList.toggle('ft-done',r.reviewed);
    };
    entry.querySelector('code').textContent=r.field;
    const blanks=r.total-r.filled;
    const pct=r.total?(100*r.filled/r.total).toLocaleString(lang,{maximumFractionDigits:1})+'%':'';
    entry.querySelector('.ft-counts').textContent=r.total?
      t(`${pct} complete  ·  ${blanks} blank  ·  ${r.distinct} distinct`,`${pct} de completitud  ·  ${blanks} en blanco  ·  ${r.distinct} distintos`):
      t('Headers only. No values to profile.','Solo hay encabezados. No hay valores para analizar.');
    for(const input of entry.querySelectorAll('[data-key]')){
      const key=input.dataset.key;
      if(key==='type')for(const [value,labels] of Object.entries(model.types))input.add(new Option(labels[es?1:0],value));
      if(key==='reviewed')input.checked=r.reviewed;
      else input.value=r[key];
      input.addEventListener('input',()=>{
        if(key==='reviewed')r.reviewed=input.checked;
        else{
          r[key]=input.value;
          r.edited=true;
          r.reviewed=false;
          entry.querySelector('[data-key="reviewed"]').checked=false;
        }
        el('feedback').textContent='';
        describe();
        display();
      });
    }
    display();
    return entry;
  }
  function showPage(index){
    page=index;
    const n=Math.ceil(records.length/pageSize);
    const entries=records.slice(page*pageSize,(page+1)*pageSize).map((r,i)=>makeEntry(r,page*pageSize+i));
    entries[0].open=true;
    el('entries').replaceChildren(...entries);
    el('page').textContent=(page+1)+' / '+n;
    el('pages').hidden=n===1;
    el('prev').disabled=page===0;
    el('next').disabled=page===n-1;
    el('title').focus({preventScroll:true});
    el('results').scrollIntoView({block:'start',behavior:'instant'});
  }
  function start(source,filename){
    originals=model.generate(source,lang,selected);
    records=originals.map(r=>annotate({...r}));
    name=filename;
    el('error').textContent='';
    el('intake').hidden=true;
    el('results').hidden=false;
    describe();
    showPage(0);
  }
  async function read(files){
    if(el('choose').disabled||el('intake').hidden)return;
    const file=files[0];
    if(files.length!==1||!/\.csv$/i.test(file.name)){el('error').textContent=errors.file;return;}
    if(file.size>csv.limits.bytes){el('error').textContent=errors.size;return;}
    industry.disabled=topic.disabled=el('choose').disabled=el('sample').disabled=true;
    try{
      start(csv.decode(await file.arrayBuffer()),file.name);
    }catch(e){
      el('error').textContent=e.code==='width'?
        t(`Data row ${e.record} has a different number of fields than the header. Check separators and quotes.`,`La fila de datos ${e.record} tiene un número de campos distinto al del encabezado. Revise separadores y comillas.`):
        errors[e.code]||t('Could not read this file. Try a different UTF-8 CSV.','No se pudo leer el archivo. Pruebe otro CSV UTF-8.');
    }finally{industry.disabled=topic.disabled=el('choose').disabled=el('sample').disabled=false;}
  }
  el('choose').onclick=()=>el('file').click();
  el('file').onchange=event=>{
    if(event.target.files.length)read(Array.from(event.target.files));
    event.target.value='';
  };
  el('sample').onclick=()=>start(sampleSource(),selected.length?t('Sample · ','Ejemplo · ')+selected[0].label:t('Sample orders','Pedidos de ejemplo'));
  const drop=el('drop');
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('ft-drag');};
  drop.ondragleave=()=>drop.classList.remove('ft-drag');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('ft-drag');read(Array.from(e.dataTransfer.files));};
  el('prev').onclick=()=>showPage(page-1);
  el('next').onclick=()=>showPage(page+1);
  el('reset').onclick=()=>{
    records=[];originals=[];name='';
    el('entries').replaceChildren();
    el('feedback').textContent=el('info').textContent='';
    el('intake').hidden=false;
    el('results').hidden=true;
    industry.focus({preventScroll:true});
    document.querySelector('.ft-main').scrollIntoView({block:'start',behavior:'instant'});
  };
  el('save').onclick=()=>{
    try{
      const bytes=window.MallemExcel.workbook(records,lang,undefined,selected.length?intro():'');
      const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
      const a=document.createElement('a');
      a.href=url;a.download=t('Mallem-Data-Dictionary.xlsx','Mallem-Diccionario-de-datos.xlsx');
      document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      el('feedback').textContent=t('Excel file generated. Check your browser’s downloads.','Libro de Excel generado. Consulte las descargas del navegador.');
    }catch{
      el('feedback').textContent=t('Download failed. Please retry in a current desktop browser.','Error al descargar. Vuelva a intentarlo en un navegador de escritorio actualizado.');
    }
  };
})();
