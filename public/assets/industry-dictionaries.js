/* Fixed example records only. Each check runs on one synthetic row at a time. */
(function(root){
'use strict';
const node=typeof module!=='undefined'&&module.exports;
const excel=node?require('./dictionary-xlsx.js'):root.MallemExcel;
const safetyCodes=[
 ['DEATH','Death','Muerte'],
 ['LIFE_THREATENING','Immediate risk to life','Riesgo inmediato para la vida'],
 ['HOSPITALIZATION','Admission to hospital or a longer inpatient stay','Ingreso hospitalario o prolongación de la hospitalización'],
 ['DISABILITY','Significant or persistent disability or incapacity','Discapacidad o incapacidad significativa o persistente'],
 ['CONGENITAL_ANOMALY','Congenital anomaly or birth defect','Anomalía congénita o defecto de nacimiento'],
 ['OTHER_IMPORTANT','Other medically important event','Otro acontecimiento de importancia médica']
];
const safetySource='https://www.ema.europa.eu/en/documents/scientific-guideline/international-conference-harmonisation-technical-requirements-registration-pharmaceuticals-human-use-guideline-e2b-r3-electronic-transmission-individual-case-safety-reports-icsrs-data-elements_en.pdf#page=84';
function safetyNotes(i){
 const text=(en,es)=>i?es:en;
 return [
  [text('Scope of the check','Alcance del control'),text('These local codes illustrate event-level seriousness. The check compares the flag with the recorded criteria. A case can contain both serious and non-serious events.','Estos códigos locales ilustran la gravedad por acontecimiento. El control compara el indicador con los criterios registrados. Un caso puede incluir acontecimientos graves y no graves.')],
  ...safetyCodes.map(c=>[c[0],c[1+i]]),
  [text('Limits','Límites'),text('This example checks data consistency only. A safety reviewer must verify the source. The tool cannot assess causality, determine reporting obligations or validate a regulatory submission.','Este ejemplo solo comprueba la coherencia de los datos. Un especialista en farmacovigilancia debe verificar la fuente. La herramienta no evalúa causalidad, determina obligaciones de notificación ni valida envíos regulatorios.')],
  [text('Reference','Referencia'),'ICH E2B(R3) · E.i.3.2 · C.1.4 · C.1.5 · '+safetySource]
 ];
}
function values(s,repaired){const rows=s.raw.map(r=>r.slice());if(repaired)rows[1][s.index]=s.fix;return rows}
function passes(s,row){
 const r=Object.fromEntries(s.fields.map((f,j)=>[f[0],row[j]]));
 switch(s.id){
 case 'drug-safety':{
   const criteria=r.seriousness_criteria.trim();
   if(r.serious_flag==='NO')return criteria==='';
   if(r.serious_flag!=='YES'||!criteria)return false;
   return criteria.split(';').every(code=>safetyCodes.some(c=>c[0]===code.trim()));
 }
 case 'life':return r.status!=='RECEIVED'||Date.parse(r.received_at)>=Date.parse(r.collected_at);
 case 'health':return r.status==='CANCELLED'?['RESCHEDULED','UNAVAILABLE'].includes(r.cancel_reason):!r.cancel_reason;
 case 'finance':return r.status==='SETTLED'?Date.parse(r.settled_on)>=Date.parse(r.initiated_on):!r.settled_on;
 case 'retail':return r.status!=='LIVE'||Number(r.unit_price)>0;
 case 'factory':return r.rejected_qty!==''&&Number.isInteger(+r.rejected_qty)&&+r.rejected_qty>=0&&+r.accepted_qty+(+r.rejected_qty)===+r.inspected_qty;
 case 'freight':return r.status!=='DELIVERED'||Date.parse(r.delivered_at)>=Date.parse(r.picked_up_at);
 case 'federal':return r.status!=='VERIFIED'||r.evidence_id.trim().length>0;
 default:throw Error(s.id);
 }
}
function entries(s,lang,fixed){
 const rows=values(s,fixed);
 return s.fields.map((field,j)=>{
   const a=rows.map(r=>r[j]).filter(Boolean);
   return {field:field[0],term:field[2+lang],description:field[4+lang],type:field[1],rule:field[6+lang],reviewed:false,total:rows.length,filled:a.length,distinct:new Set(a).size}
 })
}
function makeCSV(s,fixed){
 return [s.fields.map(f=>f[0]),...values(s,fixed)].map(r=>r.map(x=>'"'+x.replace(/"/g,'""')+'"').join(',')).join('\r\n')+'\r\n';
}
function exportBook(s,lang,fixed){
 const state=lang?(fixed?'Con corrección de ejemplo':'Datos de ejemplo originales'):(fixed?'With illustrative correction':'Original sample data');
 const context={
  title:s.name[lang]+' · '+s.title[lang],summary:s.summary[lang],
  example:state+' · '+s.issue[lang]+' '+s.fields[s.index][0]+' → '+s.fix,
  notes:s.id==='drug-safety'?safetyNotes(lang):null,
  rule:s.fields[s.index][6+lang]}
 const guide=lang?[
        ['Mallem LLC',context.title],
        ['Alcance',context.summary],
        ['Ejemplo',context.example],
        ['Regla destacada',context.rule],
        ['Revisión','Las definiciones y las reglas son propuestas de ejemplo. Confirme su uso con el responsable de los datos antes de adoptarlas.'],
        ['Perfil','Se cuentan tres filas ficticias. Los valores distintos excluyen los blancos. La completitud es la proporción de filas con valor. Un blanco puede estar justificado.'],
        ['Tipos','Los tipos indican el formato previsto. Las fechas se expresan como AAAA-MM-DD y las marcas de tiempo se indican en UTC.']
      ]:[
        ['Mallem LLC',context.title],
        ['Scope',context.summary],
        ['Example',context.example],
        ['Featured check',context.rule],
        ['Review','These definitions and rules are illustrative. Confirm them with the data owner before using them in your organization.'],
        ['Profile','Counts cover three fictional rows. Distinct counts exclude blanks. Completeness is the share of rows with a value. A blank may be appropriate.'],
        ['Types','Types describe intended formats. Dates use YYYY-MM-DD and timestamps use UTC.']
      ];
 if(context.notes)guide.push(...context.notes);
 return excel.workbook(entries(s,lang,fixed),lang?'es':'en',guide);
}

if(node){
  module.exports={values,passes,entries,makeCSV,exportBook,safetyNotes,safetySource};
  return;
}
const el=id=>document.getElementById('dd-'+id);
const s=JSON.parse(el('dataset').textContent);
const lang=document.documentElement.lang==='es'?1:0;
const t=(en,es)=>lang?es:en;
const text=(id,value)=>{el(id).textContent=value;};
let corrected=false;
const fields=[...el('fields').querySelectorAll('tbody tr')];
const fold=value=>value.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
function filter(){
 const query=fold(el('find').value.trim());
 fields.forEach(row=>{row.hidden=!fold(row.textContent).includes(query);});
 el('none').hidden=fields.some(row=>!row.hidden);
}
function focusExample(){
 if(el('rows').hidden)return;
 const frame=el('rows'),cell=el('value');
 const rect=cell.getBoundingClientRect(),area=frame.getBoundingClientRect();
 if(rect.right>area.right||rect.left<area.left)frame.scrollLeft+=rect.right-area.right+20;
}
function view(sample){
 el('fields').hidden=el('find').hidden=sample;
 el('rows').hidden=!sample;
 el('dictionary').setAttribute('aria-pressed',String(!sample));
 el('sample').setAttribute('aria-pressed',String(sample));
 text('footnote',sample?t('A dash means the value is blank. The CSV reflects the selected example.','Un guion indica un valor vacío. El CSV refleja el ejemplo seleccionado.'):t('The workbook includes all eight fields, a column profile and a guide. Review the rules with a data owner before use.','El libro de Excel incluye los ocho campos, un perfil de las columnas y una guía. Valide las reglas con el responsable de los datos antes de usarlas.'));
 focusExample();
}
function render(){
 const rows=values(s,corrected);
 const count=rows.filter(r=>passes(s,r)).length;
 const original=s.raw[1][s.index]||t('Blank','Vacío');
 el('sheet').dataset.corrected=String(corrected);
 el('panel').dataset.pass=String(count===rows.length);
 text('value',rows[1][s.index]||'—');
 const result=s.id==='drug-safety'
   ?t('EV-102 now matches the fictional source. EV-101 belongs to the same case and keeps its own NO assessment.','EV-102 ya coincide con la fuente ficticia. EV-101 pertenece al mismo caso y conserva su propia evaluación NO.')
   :t('This change is illustrative. Confirm the correct value in the source record.','Cambio ilustrativo. Confirme el valor correcto en el registro de origen.');
 text('message',corrected?result:s.issue[lang]);
 text('outcome',t(count+' of 3 rows pass this check',count+' de 3 filas cumplen esta regla')+'  ·  '+original+(corrected?' → '+s.fix:''));
 text('fix',corrected?t('Restore original','Restaurar original'):t('Try a correction','Probar una corrección'));
 text('notice','');
 focusExample();
}
function download(xlsx){
 try{
   const data=xlsx?exportBook(s,lang,corrected):makeCSV(s,corrected);
   const url=URL.createObjectURL(new Blob([data],{type:xlsx?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'text/csv;charset=utf-8'}));
   const link=document.createElement('a');link.href=url;
   link.download='Mallem-'+s.id+'-'+(lang?'ES':'EN')+(corrected?'-corrected':'-sample')+(xlsx?'.xlsx':'.csv');
   document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
   text('notice',t('File ready. Check your downloads.','Archivo listo. Consulte las descargas.'));
 }catch{
   text('notice',t('Unable to generate this file. Try again in a current browser.','No se pudo generar el archivo. Pruebe con un navegador actualizado.'));
 }
}
el('fix').onclick=()=>{corrected=!corrected;el('find').value='';filter();render();};
el('sample').onclick=()=>view(true);
el('dictionary').onclick=()=>view(false);
el('find').oninput=filter;
el('xlsx').onclick=()=>download(true);
el('csv').onclick=()=>download(false);
render();
view(false);
filter();
el('sheet').classList.add('dd-ready');
})(globalThis);
