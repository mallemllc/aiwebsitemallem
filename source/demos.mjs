// Fictional administrative records, shared by both languages.
const siteData={table:'STUDY_SITES',key:0,steward:'clinical',fields:['SITE_ID','STDY_ID','CNTRY_CD','ACTV_DT'],rows:[
 ['S-101','ST-201','US','2026-01-12'],
 ['S-102','ST-201','DE','2026-02-30'],
 ['S-103','ST-202','','2026-03-08'],
 ['S-104','ST-202','GB','2026-03-19']
]}
const studyData={table:'STUDY_REGISTRY',key:0,steward:'research',fields:['STUDY_ID','STUDY_TITLE','START_DT','STATE'],rows:[
 ['ST-201','Orchid','2026-01-02','Active'],
 ['ST-202','Juniper','2026-02-23','Closed'],
 ['ST-202','Linden','2026-02-24','Planned'],
 ['ST-204','Cedar','2026-03-12','Active']
]}
const productData={table:'PRODUCT_MASTER',key:0,steward:'product',fields:['PROD_ID','PROD_NM','MKT_CD','EFF_DT'],rows:[
 ['P-710','Arbor','US','2026-03-01'],
 ['P-720','Birch','CA','2026-03-14'],
 ['P-730','Maple','ES','2026-03-24'],
 ['P-740','Willow','JP','2026-04-05']
]}
// Bilingual captions and fictional demo inputs. The working models and UI run in the browser.
export const demoCopy={
 en:{
  gallery:'Interactive demos', nav:'Demos', cta:'Try demo', all:'All demos', plan:'View pilot plan', contact:'Discuss a project',
  title:'Try AI by industry', about:'Choose a workflow, change the sample data and check the result. Each demo runs in your browser without a sign-in.',
  disclosure:'Mallem LLC demonstrations use small local models and rules with fictional examples. The companies cited on the solution pages have their own implementations.',
  safe:'Use fictional data only. Demo inputs stay in this browser tab. Results are for illustration and need human review.',
  pick:'Sample scenario',reset:'Reset',method:'How this demo works',results:'Results',consult:'Discuss this solution',next:'Try another demo', nojs:'Enable JavaScript to try the demo.',
  light:'Lighting',more:'Change any value and run again.',
  parts:'Switch a fastener on or off by selecting its position.',region:'Assembly plate',load:'Load demo',text:'Edit the fictional sample',numbers:'Enter seven whole numbers separated by commas.'
 },
 es:{
  gallery:'Demos interactivas',nav:'Demos',cta:'Probar demo',all:'Todas las demos',plan:'Ver plan piloto',contact:'Consultar un proyecto',
  title:'Pruebe la IA por sector',about:'Elija un proceso, cambie los datos del ejemplo y revise el resultado. Cada demo funciona en su navegador sin iniciar sesión.',
  disclosure:'Las demos de Mallem LLC usan modelos locales sencillos, reglas y ejemplos ficticios. Las empresas citadas en las páginas de soluciones tienen sus propias implementaciones.',
  safe:'Use solo datos ficticios. Los datos de la demo permanecen en esta pestaña. Los resultados son ilustrativos y requieren revisión humana.',
  pick:'Caso de ejemplo',reset:'Restablecer',method:'Cómo funciona esta demo',results:'Resultados',consult:'Consultar esta solución',next:'Probar otra demo', nojs:'Active JavaScript para probar la demo.',
  light:'Iluminación',more:'Cambie los valores y repita la prueba.',
  parts:'Seleccione una posición para quitar o colocar un tornillo.',region:'Placa de montaje',load:'Abrir demo',text:'Edite el ejemplo ficticio',numbers:'Introduzca siete números enteros separados por comas.'
 }
}
export const demos={
 en:{
  life:{
   title:'Enrich life sciences metadata',intro:'Upload a sample CSV or try a dataset below. Review AI suggestions for business terms, column descriptions and data quality rules.',
   run:'Scan and enrich',step:'Informatica IDMC workflow',sample:'Sample dataset',steward:'Data steward',
   roles:{clinical:'Clinical operations',research:'Study management',product:'Product data'},
   safe:'Use fictional data only. Keep patient details and confidential information out of the file. Your data stays in this tab. This demo has no live Informatica connection.',
   method:'The grid represents an MCC scan. A local AI classifier compares column names with examples in a bilingual glossary and suggests terms and descriptions. For CSVs, these matches and patterns in the sample values guide the proposed rules. Check the assumptions about formats, required fields and uniqueness before accepting them. A catalog draft illustrates CDGC review without publishing anything.',
   samples:[['Study sites',siteData],['Study registry',studyData],['Product master',productData]]
  },
  health:{
   title:'Draft a visit note',intro:'Organize a fictional conversation into a source-linked note. Check each line and exclude anything that needs clarification.',
   run:'Draft note',method:'A text classifier compares each line to a small collection of labeled examples. It groups exact excerpts, preserves the speaker and flags uncertain matches. No diagnosis, recommendations or chart updates. Use invented examples only.',
   samples:[
    ['Visit summary',`Patient: My main concern is a cough.
Patient: It started two days ago.
Patient: Can I get a copy of the visit notes?
Clinician: I will send a summary through the portal.`],
    ['Follow-up request',`Patient: My wrist hurts.
Patient: It began a week ago.
Patient: I need a letter for work.
Clinician: Our office will call tomorrow.`],
    ['Unconfirmed next step',`Patient: My sleep is poor.
Patient: It happens every night.
Patient: I would like an appointment.
Clinician: We have not scheduled a follow-up.`]
   ]
  },
  finance:{
   title:'Prepare a meeting follow-up',intro:'Separate commitments from open questions. Review the owners and dates, then preview a follow-up email.',
   run:'Find actions',method:'A local classifier groups one statement per line. Rules check for uncertainty, speaker names and common dates. Start each line with a speaker and a colon. Only selected excerpts appear in the draft. No email is sent and no financial advice is generated.',
   samples:[
    ['Quarterly review',`Avery: We reviewed the quarterly report.
Avery: I will send the summary by Friday.
Jordan: I will upload the forms on Monday.
Jordan: We might reschedule the annual meeting.`],
    ['Missing date',`Alex: We discussed the annual summary.
Alex: I will confirm the date.
Lee: Could we discuss the checklist later?`],
    ['No commitments',`Taylor: We reviewed the account documents.
Morgan: We have not agreed to submit the forms.
Taylor: Can you send the statement?`]
   ]
  },
  retail:{
   title:'Check a product listing',intro:'Change a supplier description to find missing or conflicting attributes before publishing a listing.',
   run:'Check listing',method:'A text classifier estimates the product category from sample descriptions of shirts, bags and drinkware. Vocabulary and unit checks extract candidate attributes. Multiple values require review. Nothing is published.',
   samples:[
    ['Water bottle','Insulated water bottle, stainless steel, blue. Capacity 750 ml.'],
    ['Missing size','Classic short sleeve cotton T-shirt in black.'],
    ['Conflicting details','Hiking backpack, nylon, navy, 25 L. Supplier sheet lists 30 L.']
   ]
  },
  factory:{
   title:'Inspect an assembly',intro:'Remove a fastener or change the lighting. Run a visual check to find empty positions on a simulated assembly line.',
   run:'Inspect parts',method:'A nearest-neighbor classifier compares brightness patterns from the six visible images to 40 labeled, generated examples of occupied and empty seats. It reads the image pixels, independently of the controls. Industrial use would require validation on real camera images.',
   samples:[['One missing',[3],100],['Complete assembly',[],100],['Low light',[0,5],65]]
  },
  federal:{
   title:'Review a Linux release',intro:'Edit a fictional maintenance report. See which tests failed, which results are missing and what to check before a release.',
   run:'Review checks',hint:'Use one check per line. Start each line with PASS, FAIL or PENDING, then a vertical bar and a description.',
   method:'A local text classifier groups descriptions into five maintenance areas. Rules read the status you entered and flag missing, conflicting or unclear results. This demo reads fictional notes only. It does not connect to servers, run tests or approve releases.',
   samples:[
    ['Failed RPM test',`PASS | BMC patch analysis
FAIL | RPM installation
PENDING | SELinux policy test
PASS | OS health check
PASS | DevOps rollback test`],
    ['Missing results',`PASS | BMC patch analysis
PASS | RPM dependency check
PASS | OS service restart`],
    ['All checks passed',`PASS | DevOps rollback test
PASS | OS health check
PASS | RPM installation
PASS | SELinux policy test
PASS | BMC patch analysis`]
   ]
  },
  freight:{
   title:'Review a freight request',intro:'Edit a fictional shipment request to extract the route and load, find gaps and prepare a clarification draft.',
   run:'Review request',method:'A small text classifier suggests a handling category. Rules check common route formats, package counts, weights and pickup and delivery fields. Use one field per line and ISO dates. Estimates and prices are outside this demonstration.',
   samples:[
    ['Missing delivery',`From Richmond to Atlanta
12 pallets, 4500 kg
Pickup: 2027-02-12 09:00
Refrigerated freight`],
    ['Complete request',`Origin: Norfolk
Destination: Raleigh
8 pallets, 2600 kg
Pickup: 2027-02-10 08:00
Delivery: 2027-02-11 14:00
General cargo, boxed paper`],
    ['Conflicting dates',`From Boston to Newark
4 crates, 800 kg
Pickup: 2027-03-14
Delivery: 2027-03-13
Fragile glassware`]
   ]
  }
 },
 es:{
  life:{
   title:'Enriquezca metadatos de ciencias de la vida',intro:'Cargue un CSV de ejemplo o elija un conjunto de datos. Revise las sugerencias de IA para términos de negocio, descripciones de columnas y reglas de calidad de datos.',
   run:'Analizar y enriquecer',step:'Flujo de Informatica IDMC',sample:'Datos de ejemplo',steward:'Responsable de datos',
   roles:{clinical:'Operaciones clínicas',research:'Gestión de estudios',product:'Datos de productos'},
   safe:'Use solo datos ficticios. Excluya datos de pacientes e información confidencial. El archivo permanece en esta pestaña. La demostración no se conecta a Informatica.',
   method:'La tabla simula un análisis de MCC. Un clasificador de IA local compara nombres de columnas con ejemplos de un glosario bilingüe y propone términos y descripciones. En los CSV, los resultados y los patrones de los valores orientan las reglas sugeridas. Confirme el formato, la obligatoriedad y la unicidad. El borrador ilustra la revisión en CDGC sin publicar nada.',
   samples:[['Centros de estudio',siteData],['Registro de estudios',studyData],['Catálogo de productos',productData]]
  },
  health:{
   title:'Redactar una nota de consulta',intro:'Organice una conversación ficticia en una nota con referencias. Verifique cada línea y excluya lo que requiera aclaración.',
   run:'Preparar nota',method:'Un clasificador compara cada línea con ejemplos etiquetados. Agrupa citas textuales, mantiene al hablante y señala coincidencias inciertas. No diagnostica, recomienda tratamientos ni modifica expedientes. Utilice solo casos ficticios.',
   samples:[
    ['Resumen de consulta',`Paciente: Tengo tos.
Paciente: Empezó hace dos días.
Paciente: Quisiera una copia del informe.
Médica: Enviaremos un resumen por el portal.`],
    ['Seguimiento',`Paciente: Me duele la muñeca.
Paciente: Comenzó la semana pasada.
Paciente: Necesito un justificante para el trabajo.
Médico: El equipo llamará mañana.`],
    ['Acción por confirmar',`Paciente: Mi problema es el sueño.
Paciente: Por la noche es peor.
Paciente: Me gustaría una cita.
Médica: No vamos a programar una cita todavía.`]
   ]
  },
  finance:{
   title:'Preparar el seguimiento de una reunión',intro:'Distinga compromisos de dudas, compruebe responsables y fechas y revise un borrador de correo.',
   run:'Identificar tareas',method:'Un clasificador local agrupa cada línea. Las reglas comprueban dudas, nombres y fechas. Indique el nombre de cada hablante seguido de dos puntos. El borrador solo incluye los fragmentos seleccionados. No se envían correos ni se genera asesoramiento financiero.',
   samples:[
    ['Revisión trimestral',`Alex: Hablamos del informe trimestral.
Alex: Enviaré el resumen el viernes.
Jordan: Subiré el formulario el lunes.
Jordan: Tal vez cambiemos la reunión anual.`],
    ['Falta la fecha',`Alex: Revisamos los documentos de la cuenta.
Alex: Confirmaré la fecha.
Lee: ¿Podríamos estudiar otra opción?`],
    ['Sin compromisos',`Taylor: Recibimos los formularios.
Morgan: No acordamos enviar el resumen.
Taylor: ¿Podría enviar los documentos?`]
   ]
  },
  retail:{
   title:'Revisar una ficha de producto',intro:'Edite la descripción de un proveedor para identificar atributos que faltan o se contradicen antes de publicar.',
   run:'Revisar ficha',method:'Un clasificador identifica categorías de camisetas, mochilas y botellas. Las reglas buscan atributos y unidades. Si hay varios valores, se solicita una revisión. No se publica nada.',
   samples:[
    ['Botella','Botella de agua de acero inoxidable, azul. Capacidad 750 ml.'],
    ['Falta la talla','Camiseta de manga corta de algodón en color negro.'],
    ['Datos contradictorios','Mochila de viaje de nailon, azul marino, 25 L. El proveedor indica 30 L.']
   ]
  },
  factory:{
   title:'Inspeccionar un montaje',intro:'Quite un tornillo o cambie la iluminación. Identifique las posiciones vacías en una línea de montaje simulada.',
   run:'Inspeccionar piezas',method:'Un clasificador de vecinos más cercanos compara el brillo de las seis imágenes con 40 ejemplos sintéticos etiquetados. Analiza los píxeles de cada posición independientemente de los controles. Una aplicación industrial requiere validación con imágenes reales.',
   samples:[['Falta un tornillo',[3],100],['Montaje completo',[],100],['Poca luz',[0,5],65]]
  },
  federal:{
   title:'Revisar un despliegue de Linux',intro:'Edite un informe de mantenimiento ficticio. Identifique qué pruebas fallaron, qué resultados faltan y qué revisar antes del despliegue.',
   run:'Revisar controles',hint:'Use un control por línea. Escriba OK, FALLO o PENDIENTE, una barra vertical y una descripción.',
   method:'Un clasificador local agrupa las descripciones en cinco áreas. Las reglas leen el estado indicado y señalan resultados ausentes, contradictorios o poco claros. La demo solo lee ejemplos ficticios. No se conecta a servidores, ejecuta pruebas ni aprueba despliegues.',
   samples:[
    ['Fallo de instalación RPM',`OK | Análisis de parches BMC
FALLO | Instalación RPM
PENDIENTE | Prueba de política SELinux
OK | Estado del sistema operativo
OK | Prueba de reversión DevOps`],
    ['Resultados incompletos',`OK | Análisis de parches BMC
OK | Dependencias RPM
OK | Reinicio de servicios`],
    ['Controles superados',`OK | Prueba de reversión DevOps
OK | Estado del sistema operativo
OK | Instalación RPM
OK | Prueba de política SELinux
OK | Análisis de parches BMC`]
   ]
  },
  freight:{
   title:'Revisar una solicitud de transporte',intro:'Edite un envío ficticio, extraiga la ruta y la carga y prepare un borrador para aclarar los datos que falten.',
   run:'Revisar solicitud',method:'Un clasificador sugiere el tipo de carga. Las reglas comprueban rutas, cantidades, pesos y fechas de recogida y entrega. Use un campo por línea y fechas ISO. No se calculan precios.',
   samples:[
    ['Falta la entrega',`Desde Madrid hasta Valencia
12 palets, 4500 kg
Recogida: 2027-02-12 09:00
Transporte refrigerado`],
    ['Solicitud completa',`Origen: Madrid
Destino: Sevilla
8 palés, 2600 kg
Recogida: 2027-02-10 08:00
Entrega: 2027-02-11 14:00
Carga general de papel en cajas`],
    ['Fechas contradictorias',`Desde Bilbao hasta Zaragoza
4 cajas, 800 kg
Recogida: 2027-03-14
Entrega: 2027-03-13
Mercancía frágil de cristal`]
   ]
  }
 }
}

export function lab(key,lang){
 const d=demos[lang][key], c=demoCopy[lang]
 if(key==='life')return `<section class="lab governance" id="demo" data-kind="life" aria-labelledby="lab-title"><div class="shell">
 <div class="lab-top"><p class="eyebrow">${c.gallery} · ${d.step}</p><a class="study-link" href="${lang==='es'?'../../../es/':'../../'}demos/index.html">${c.all}</a></div>
 <h2 id="lab-title">${d.title}</h2>
 <p class="lab-description">${d.intro}</p>
 <p class="lab-note">${d.safe}</p>
 <noscript>${c.nojs}</noscript>
 <div class="gov-work" hidden>
  <div class="gov-import" id="gov-import">
   <div class="gov-drop">
    <input type="file" id="gov-file" accept=".csv,text/csv" hidden>
    <button id="gov-upload" type="button" class="btn" aria-describedby="gov-limits"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>${lang==='es'?'Cargar CSV':'Upload CSV'}</button>
    <div><strong>${lang==='es'?'O arrastre un CSV aquí. Puede usar solo encabezados.':'Or drop a CSV here. A header row alone works too.'}</strong>
    <small id="gov-limits">${lang==='es'?'UTF-8 · Hasta 1 MB, 1000 filas y 50 columnas':'UTF-8 · Up to 1 MB, 1,000 rows and 50 columns'}</small></div>
    <a class="gov-link" href="${lang==='es'?'../../../':'../../'}assets/life-sciences-sample.csv" download>${lang==='es'?'Descargar CSV de ejemplo':'Download sample CSV'}</a>
   </div>
   <div class="gov-file-state"><span id="gov-file-info" role="status"></span><button type="button" class="gov-link" id="gov-remove" hidden>${lang==='es'?'Quitar archivo':'Remove file'}</button></div>
   <div id="gov-csv-error" class="gov-validation" role="alert"></div>
  </div>
  <div class="gov-tools">
   <label>${d.sample}<select id="gov-set">${d.samples.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
   <label>${d.steward}<select id="gov-owner">${Object.entries(d.roles).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></label>
   <button type="button" id="gov-reset">${c.reset}</button>
  </div>
  <div class="gov-steps"></div>
  <div class="gov-panel" tabindex="-1"></div>
  <p role="status" id="gov-status"></p>
 </div>
 <div class="lab-end"><details><summary>${c.method}</summary><p>${d.method}</p></details><a class="study-link" href="#contact">${c.consult}</a></div>
 <script type="application/json" id="lab-examples">${JSON.stringify(d.samples).replaceAll('<','\\u003c')}</script>
 </div></section>`
 const input = key==='factory'?`
  <p class="lab-hint">${c.parts}</p>
  <div class="test-plate" role="group" aria-label="${c.region}">${['A1','A2','A3','B1','B2','B3'].map(id=>`<button type="button" data-pos="${id}" aria-label="${id}"><canvas width="112" height="112" aria-hidden="true"></canvas><span>${id}</span></button>`).join('')}</div>
  <label class="slider-label">${c.light}<output id="light-value" for="lab-light"></output><input type="range" id="lab-light" min="55" max="125" step="5"></label>`:
  `<label>${c.text}<textarea rows="7"${d.hint?' aria-describedby="lab-format"':''} spellcheck="false" autocorrect="off" autocomplete="off" autocapitalize="none" maxlength="1400" id="lab-data"></textarea></label>${d.hint?`<p id="lab-format" class="lab-hint">${d.hint}</p>`:''}`
 return `<section class="lab" id="demo" data-kind="${key}" aria-labelledby="lab-title"><div class="shell">
 <div class="lab-top"><p class="eyebrow">${c.gallery} · ${demos[lang][key].run}</p><a class="study-link" href="${lang==='es'?'../../../es/':'../../'}demos/index.html">${c.all}</a></div>
 <h2 id="lab-title">${d.title}</h2>
 <p class="lab-description">${d.intro}</p>
 <noscript>${c.nojs}</noscript>
 <div class="lab-work" hidden>
 <div class="lab-input">
 <label>${c.pick}<select id="lab-scenario">${d.samples.map(([name],i)=>`<option value="${i}">${name}</option>`).join('')}</select></label>
${input}
 <div class="lab-controls"><button type="button" class="btn" id="lab-run">${d.run}</button>
 <button type="button" id="lab-reset">${c.reset}</button></div>
 <p class="lab-note">${c.safe}</p>
 </div>
 <div class="lab-output" tabindex="-1" aria-labelledby="lab-result-title">
 <h3 id="lab-result-title">${c.results}</h3>
 <div id="lab-output" aria-live="polite"></div>
 </div>
 </div>
 <div class="lab-end"><details><summary>${c.method}</summary><p>${d.method}</p></details><a class="study-link" href="#contact">${c.consult}</a></div>
 <script type="application/json" id="lab-examples">${JSON.stringify(d.samples).replaceAll('<','\\u003c')}</script>
 </div></section>`
}
