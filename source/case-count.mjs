import {samples} from './dictionary-samples.mjs'
import examples from '../public/assets/industry-dictionaries.js'

export const caseCount={
 en:{
  title:'How to count safety cases and adverse events in SQL',
  deck:'Three reported events belong to two safety cases. Try the sample data, then use SQL to spot a duplicate event or a missing case ID before sharing a dashboard.',
  slug:'count-safety-cases-adverse-events-sql',topic:'Life sciences',category:'Data quality',time:'4 min read',
  jump:'Try the safety case counter',handoff:'Which numbers disagree on your dashboard?',
  hint:'Tell us what the two reports count and where the numbers diverge. Please leave out personal information, files and case details.'
 },
 es:{
  title:'Cómo contar casos de farmacovigilancia y acontecimientos adversos con SQL',
  deck:'Tres acontecimientos corresponden a dos casos. Pruebe el ejemplo y use SQL para detectar duplicados o identificadores ausentes antes de compartir el informe.',
  slug:'contar-casos-farmacovigilancia-sql',topic:'Ciencias de la vida',category:'Calidad de datos',time:'4 min de lectura',
  jump:'Probar el contador de casos',handoff:'¿Qué cifras no coinciden en sus informes?',
  hint:'Cuéntenos qué mide cada informe y dónde difieren las cifras. Omita los datos personales, los archivos y los detalles de los casos.'
 }
}

const sql=`WITH ids AS (
  SELECT NULLIF(TRIM(event_id), '') AS event_id,
         NULLIF(TRIM(case_id), '') AS case_id
  FROM safety_events
)
SELECT COUNT(*) AS total_rows,
       COUNT(DISTINCT event_id) AS event_ids,
       COUNT(DISTINCT case_id) AS case_ids,
       COUNT(*) - COUNT(event_id) AS no_event_id,
       COUNT(*) - COUNT(case_id) AS no_case_id,
       COUNT(event_id) - COUNT(DISTINCT event_id)
         AS extra_event_rows
FROM ids;`

export function casePage({lang,linkTo,index,category,byline,dataService,dictionary,safety}){
 const c=caseCount[lang], t=(en,es)=>lang==='es'?es:en
 // Reuse only the two fictional identifiers from the downloadable CSV.
 const rows=samples.find(s=>s.id==='drug-safety').raw.map(([event,report])=>[event,report])
 const headings=[
  ['case-demo',t('What happens if a row changes?', '¿Qué pasa si cambia una fila?')],
  ['count-sql',t('Count the IDs in SQL','Contar los identificadores con SQL')],
  ['verify',t('Verify the totals','Comprobar los totales')],
  ['recover',t('Recover a disputed count','Resolver una discrepancia')],
  ['sources',t('Sources and tools','Fuentes y herramientas')]
 ]
 const heading=i=>`<h2 id="${headings[i][0]}">${headings[i][1]}</h2>`
 const drugLink=`<a href="${linkTo(safety)}">${t('Drug Safety data dictionary','diccionario de datos de farmacovigilancia')}</a>`
 const options=[t('Original file','Archivo original'),t('Repeat EV-102','Duplicar EV-102'),t('Remove PV-02','Quitar PV-02')]
 const totals=[rows.length,...[0,1].map(k=>new Set(rows.map(r=>r[k])).size)]
 const captions=[t('Rows','Filas'),t('Event IDs','ID de evento'),t('Case IDs','ID de caso')]
 const pass=t('The ID checks pass. PV-01 links two different events. Keep both rows.','Los identificadores pasan la prueba. PV-01 agrupa dos acontecimientos distintos. Conserve ambas filas.')
 return `<article class="post cc-post">
 <div class="post-intro"><div class="article-width">
  <a class="article-index" href="${linkTo(index)}">Blog</a>${category(c)}
  <h1>${c.title}</h1><p class="article-deck">${c.deck}</p>${byline(c)}
  <a class="inv-jump" href="#case-demo">${c.jump} ↓</a>
 </div></div>
 <div class="article-width read-layout">
  <aside aria-label="${t('Contents','Contenido')}"><h2>${t('In this guide','En esta guía')}</h2><ol>
   ${headings.map(([id,h])=>`<li><a href="#${id}">${h}</a></li>`).join('')}
  </ol>${drugLink}</aside>
  <div class="post-body">
   <p>${t('The operations lead sees two cases in the work queue. The analyst sees three rows in the export. Before anyone opens a ticket for a lost case, ask one question.', 'La responsable de operaciones ve dos casos pendientes. El analista ve tres filas en el archivo exportado. Antes de abrir una incidencia por un caso perdido, conviene hacer una pregunta.')}</p>
   <blockquote>${t('What does one row represent?','¿Qué representa una fila?')}</blockquote>
   <p>${t('In this fictional extract, each row represents one reported adverse event. Case PV-01 includes nausea and dizziness. Case PV-02 includes a rash. Count two distinct case IDs for the workload and three distinct event IDs for the event review. Deleting the second row for PV-01 would erase a reported event.', 'En este archivo ficticio, cada fila representa un acontecimiento adverso notificado. El caso PV-01 incluye náuseas y mareos. El caso PV-02 incluye una erupción cutánea. Hay dos casos para el equipo de operaciones y tres acontecimientos para la revisión. Al eliminar la segunda fila de PV-01 se perdería un acontecimiento.')}</p>
   ${heading(0)}
   <section class="cc-demo" aria-labelledby="case-demo" data-case-counter>
    <div class="cc-top"><span>${t('Browser simulation · Fictional data','Simulación en el navegador · Datos ficticios')}</span><button type="button" data-reset hidden>${t('Reset','Restablecer')}</button></div>
    <div class="cc-controls" role="group" aria-label="${t('Select a file scenario','Elija un escenario')}" hidden>
     ${options.map((label,i)=>`<button type="button" data-scenario="${i}" aria-pressed="${!i}">${label}</button>`).join('')}
    </div>
    <div class="cc-grid">
     <table><thead><tr><th scope="col">event_id</th><th scope="col">case_id</th></tr></thead>
     <tbody>${rows.map(([id,report])=>`<tr><td>${id}</td><td>${report}</td></tr>`).join('')}</tbody></table>
     <dl>${captions.map((v,i)=>`<div><dt>${v}</dt><dd>${totals[i]}</dd></div>`).join('')}</dl>
    </div>
    <p class="cc-result" role="status" aria-atomic="true">${pass}</p>
    <noscript>${t('Enable JavaScript to change the example.','Active JavaScript para cambiar el ejemplo.')}</noscript>
   </section>
   <p>${t('Repeat EV-102 and both distinct counts stay the same, even though the import now has an extra row. Clear the case ID on EV-103 and the known case count falls to one. The event still exists. Its link needs investigation.', 'Si duplica EV-102, ambos recuentos de identificadores distintos se mantienen aunque sobre una fila. Si borra el ID del caso en EV-103, solo se reconoce un caso. El acontecimiento sigue ahí. Hay que investigar el vínculo.')}</p>
   ${heading(1)}
   <p>${t(`Download the sample CSV from the ${drugLink}. Load it into a table called <code>safety_events</code> with both ID columns stored as text. Use a single snapshot from one source with one current row per event and a unique event ID across the file.`,`Descargue el CSV de ejemplo del ${drugLink}. Cárguelo en una tabla llamada <code>safety_events</code> con ambas columnas de identificación en formato de texto. Use un solo corte de una fuente, con una única fila vigente por acontecimiento y un ID de acontecimiento único en todo el archivo.`)}</p>
   <p>${t('To count safety cases in SQL, use COUNT(DISTINCT case_id). To count adverse events in this file, use COUNT(DISTINCT event_id). Check the missing and repeated IDs alongside those totals.', 'Para contar casos de farmacovigilancia con SQL, use COUNT(DISTINCT case_id). Para contar los acontecimientos adversos de este archivo, use COUNT(DISTINCT event_id). Revise también los identificadores ausentes y repetidos.')}</p>
   <pre tabindex="0" aria-label="SQL"><code>${sql}</code></pre>
   <p>${t('SQL ignores nulls when counting a column. Here, TRIM removes surrounding spaces and NULLIF turns empty IDs into nulls so we can count the gaps. The last expression counts extra rows with a repeated event ID. It cannot tell you which row to keep.', 'Al contar una columna, SQL omite los valores nulos. TRIM elimina los espacios de los extremos y NULLIF convierte los ID vacíos en valores nulos para detectar las ausencias. La última expresión cuenta las filas sobrantes con un ID de acontecimiento repetido. No indica qué fila conservar.')}</p>
   ${heading(2)}
   <ol class="exercise-steps">
    <li>${t('<strong>Check the original CSV.</strong> Expect 3 rows, 3 event IDs, 2 case IDs and zeros in the last three columns. In Excel, create a PivotTable with case_id in Rows and a count of event_id in Values. PV-01 should show 2 and PV-02 should show 1.', '<strong>Revise el CSV original.</strong> Espere 3 filas, 3 ID de acontecimiento, 2 ID de caso y ceros en las tres últimas columnas. En Excel, cree una tabla dinámica con case_id en Filas y el recuento de event_id en Valores. PV-01 debe mostrar 2 y PV-02 debe mostrar 1.')}</li>
    <li>${t('<strong>Match the reporting scope.</strong> Compare the actual case IDs with the source queue at the same cutoff and with the same filters. Equal totals can hide a missing case and an unexpected one. A case with no event row will never appear in this extract.', '<strong>Compruebe el alcance.</strong> Compare los ID de caso con los de la cola original usando la misma fecha de corte y los mismos filtros. Dos totales iguales pueden ocultar un caso ausente y otro inesperado. Un caso sin filas de acontecimientos no aparecerá en este archivo.')}</li>
    <li>${t('<strong>Record the rule.</strong> Document the unit, key, cutoff and owner for each metric. If event IDs restart within a case, check the pair of case and event IDs for uniqueness. If the file contains follow-ups, agree on a version rule before counting.', '<strong>Documente la regla.</strong> Anote la unidad, la clave, el corte y la persona responsable de cada indicador. Si la numeración se reinicia en cada caso, compruebe que la combinación de ambos ID sea única. Si hay seguimientos, acuerde primero qué versión usar.')}</li>
   </ol>
   ${heading(3)}
   <p>${t('Pause the dashboard refresh and leave the last verified figures dated and visible. Save the original file. For a repeated event, compare the source rows and the import log before replaying the load. For a missing case ID, ask the source owner to restore the link. Never infer it from the previous row.', 'Pause la actualización del panel y mantenga visibles las últimas cifras verificadas con su fecha. Conserve el archivo original. Ante un acontecimiento repetido, compare los registros de origen con el historial de carga antes de repetirla. Si falta un ID de caso, pida al responsable del origen que restablezca el vínculo. Nunca lo deduzca de la fila anterior.')}</p>
   <p>${t('Rerun the checks and reconcile both lists of IDs before releasing the update. These tests cover identifiers only. The sample CSV also contains a missing seriousness criterion for EV-102. Try that separate check in the dictionary.', 'Repita los controles y coteje ambas listas de identificadores antes de actualizar el panel. Estas pruebas solo cubren los identificadores. En el CSV también falta un criterio de gravedad para EV-102. Puede comprobarlo por separado en el diccionario.')}</p>
   ${heading(4)}
   <p>${t('ICH E2B(R3) describes a separate block for each reaction or event. The field names, sample IDs and dashboard rules here are fictional and serve only to illustrate data quality checks.', 'ICH E2B(R3) describe un bloque por cada reacción o acontecimiento. Los nombres de campos, los ID y las reglas del panel son ficticios y solo ilustran controles de calidad de datos.')}</p>
   <ul class="sources">
    <li><a href="${examples.safetySource.split('#')[0]}#page=82" target="_blank" rel="noopener noreferrer">ICH E2B(R3) · ${t('Section E, page 82','Sección E, página 82')} (PDF)</a></li>
    <li><a href="https://support.microsoft.com/en-us/excel/change-the-summary-function-or-custom-calculation-for-a-field-in-a-pivottable" target="_blank" rel="noopener noreferrer">Microsoft Excel · ${t('Count in a PivotTable','Recuento en una tabla dinámica')}</a></li>
    <li><a href="https://www.postgresql.org/docs/current/sql-expressions.html#SYNTAX-AGGREGATES" target="_blank" rel="noopener noreferrer">PostgreSQL · COUNT, DISTINCT ${t('and nulls','y valores nulos')}</a></li>
   </ul>
   <div class="post-nav"><a class="study-link" href="${linkTo(dictionary)}?dictionary=drug-safety">${t('Try the generator with the Drug Safety dictionary','Probar el generador con el diccionario de farmacovigilancia')} →</a>
   <a class="study-link" href="${linkTo(dataService)}">${t('Explore Mallem’s data governance services','Conocer los servicios de gobierno de datos de Mallem')} →</a></div>
  </div>
 </div></article>`
}
