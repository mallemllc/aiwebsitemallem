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
    const total=records[0].total,n=records.length,pending=records.filter(r=>!r.reviewed).length;
    el('info').textContent=name+'  ·  '+t(`Rows ${total}  ·  Columns ${n}  ·  To review ${pending}`,`Filas ${total}  ·  Columnas ${n}  ·  Pendientes ${pending}`);
  }
  function makeEntry(r){
    const entry=el('row').content.firstElementChild.cloneNode(true);
    const display=()=>{
      entry.querySelector('strong').textContent=r.term;
      entry.querySelector('.ft-type').textContent=model.types[r.type][es?1:0];
      entry.querySelector('.ft-status').textContent=r.reviewed?t('Reviewed','Revisado'):
        !r.matched?t('Define term','Definir término'):r.conflict?t('Check format','Revisar formato'):t('Needs review','Pendiente');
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
    const entries=records.slice(page*pageSize,(page+1)*pageSize).map(makeEntry);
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
    records=model.generate(source,lang);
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
    el('choose').disabled=el('sample').disabled=true;
    try{
      start(csv.decode(await file.arrayBuffer()),file.name);
    }catch(e){
      el('error').textContent=e.code==='width'?
        t(`Data row ${e.record} has a different number of fields than the header. Check separators and quotes.`,`La fila de datos ${e.record} tiene un número de campos distinto al del encabezado. Revise separadores y comillas.`):
        errors[e.code]||t('Could not read this file. Try a different UTF-8 CSV.','No se pudo leer el archivo. Pruebe otro CSV UTF-8.');
    }finally{el('choose').disabled=el('sample').disabled=false;}
  }
  el('choose').onclick=()=>el('file').click();
  el('file').onchange=event=>{
    if(event.target.files.length)read(Array.from(event.target.files));
    event.target.value='';
  };
  el('sample').onclick=()=>start(csv.parse(sample),t('Sample orders','Pedidos de ejemplo'));
  const drop=el('drop');
  drop.ondragover=e=>{e.preventDefault();drop.classList.add('ft-drag');};
  drop.ondragleave=()=>drop.classList.remove('ft-drag');
  drop.ondrop=e=>{e.preventDefault();drop.classList.remove('ft-drag');read(Array.from(e.dataTransfer.files));};
  el('prev').onclick=()=>showPage(page-1);
  el('next').onclick=()=>showPage(page+1);
  el('reset').onclick=()=>{
    records=[];name='';
    el('entries').replaceChildren();
    el('feedback').textContent=el('info').textContent='';
    el('intake').hidden=false;
    el('results').hidden=true;
    el('choose').focus({preventScroll:true});
    document.querySelector('.ft-main').scrollIntoView({block:'start',behavior:'instant'});
  };
  el('save').onclick=()=>{
    try{
      const bytes=window.MallemExcel.workbook(records,lang);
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
