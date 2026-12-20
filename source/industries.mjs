// Each source supports the external example only. The pilots and measures are proposals.
const references = [
  ['life', 'Informatica', 'https://www.informatica.com/customer-success-stories/dr-reddys-success-story.html', 'data'],
  ['health', 'Kaiser Permanente', 'https://about.kaiserpermanente.org/news/press-release-archive/kaiser-permanente-improves-member-experience-with-ai-enabled-clinical-technology', 'automation'],
  ['finance', 'Morgan Stanley', 'https://www.morganstanley.com/press-releases/ai-at-morgan-stanley-debrief-launch', 'integration'],
  ['retail', 'Walmart', 'https://corporate.walmart.com/content/dam/corporate/documents/newsroom/2024/08/15/walmart-releases-q2-fy25-earnings/corrected-walmart-inc-wmt-us-q2-2025-earnings-call-15-august-2024.pdf#page=4', 'data'],
  ['factory', 'BMW Group', 'https://www.bmwgroup.com/content/grpw/websites/bmwgroup_com/en/news/general/2023/aiqx.html', 'integration'],
  ['freight', 'DHL Supply Chain', 'https://group.dhl.com/en/media-relations/press-releases/2024/dhl-supply-chain-implements-generative-ai.html', 'automation'],
  ['federal', undefined, undefined, 'automation']
]
export const copy = {
 en:{
  title:'AI solutions by industry', select:'Choose an industry',
  experience:'Federal experience', disclaimer:'The AI pilot uses fictional maintenance records. A change reviewer makes the release decision.',
  report:'Industry example', scope:'Proposed pilot', measure:'What to measure', read:'View pilot plan', talk:'Discuss this solution',
  source:'Read the original source from', all:'All solutions', delivery:'Related service', approach:'How the pilot would work',
  note:'Public examples describe work by the named organizations. Mallem LLC proposes the pilots shown here.',
  first:'Plan a pilot', serviceIntro:'We help you plan, build and test a solution, then show your team how to manage it.'
 },
 es:{
  title:'Soluciones de IA por sector', select:'Elija un sector',
  experience:'Experiencia en el sector federal', disclaimer:'La prueba de IA usa registros ficticios de mantenimiento. La decisión de despliegue corresponde al responsable del cambio.',
  report:'Ejemplo del sector', scope:'Prueba piloto propuesta', measure:'Qué medir', read:'Ver plan piloto', talk:'Consultar esta solución',
  source:'Leer la fuente original de', all:'Todas las soluciones', delivery:'Servicio relacionado', approach:'Cómo funcionaría la prueba',
  note:'Los ejemplos públicos describen el trabajo de las organizaciones citadas. Mallem LLC propone las pruebas piloto que se presentan aquí.',
  first:'Planifique una prueba', serviceIntro:'Le ayudamos a planificar, crear y probar una solución y enseñamos a su equipo a gestionarla.'
 }
}
const cases = {
 en:[
  {
   sector:'Life sciences', slug:'life-sciences', title:'Make study data easier to find and trust', topic:'Data governance and quality',
   focus:'Data governance, data quality and AI-assisted metadata enrichment',
   report:'Informatica describes how Dr. Reddy’s uses IDMC for data governance and quality, including a shared catalog and business glossaries.',
   scope:'Our Informatica IDMC solution', approach:'How the IDMC pilot works', contact:'Plan a data governance pilot',
   pilot:'Turn technical fields like SITE_ID into defined business terms. We use Informatica IDMC, MCC and CDGC to help stewards review AI suggestions, assign ownership and catch data quality issues.',
   measure:'Time to catalog a dataset, suggestions accepted without edits and records that fail quality checks.',
   steps:[
    ['Discover source metadata with MCC','In Informatica Intelligent Data Management Cloud (IDMC), configure a catalog source in Metadata Command Center (MCC). Scan selected tables and confirm that the expected columns appear in the catalog.'],
    ['Enrich metadata with AI','Compare technical names with a life sciences glossary. Suggest business terms and definitions, then send ambiguous matches to a data steward.'],
    ['Test data quality','Profile the data and test critical fields for missing values, duplicate identifiers and invalid dates. Show the failed rule and affected rows so the owner can investigate.'],
    ['Review and govern in CDGC','In Cloud Data Governance and Catalog (CDGC), assign responsibility, review glossary associations and document quality findings. Track unresolved issues separately from approved metadata.']
   ],
   prompt:'Which life sciences dataset needs clearer definitions or more reliable quality checks?',
   first:'Choose a dataset and describe the fields your team struggles to interpret or validate. Please leave out patient information and confidential records.'
  },
  {
   sector:'Healthcare', slug:'healthcare', title:'Draft visit notes for clinician review', topic:'Visit documentation',
   report:'Kaiser Permanente described using AI to draft visit notes with patient consent. Clinicians review the notes before adding them to the record.',
   pilot:'Start with simulated visits from one specialty. Give clinicians a draft alongside the original conversation so they can check it for errors and omissions.',
   measure:'Review time per note, missing details and unsupported statements.',
   steps:[
    ['Define the note format','Choose one visit type with a clinical lead. Create fictional conversations with known details and an agreed reference note.'],
    ['Check draft accuracy','Show the source passage behind each drafted section. Ask reviewers to flag omissions, unsupported details and statements attributed to the wrong person.'],
    ['Keep review separate from live records','Use the results to decide whether further evaluation is warranted. The pilot uses only simulated material and writes nothing to patient charts.']
   ],
   prompt:'Which documentation task would you like to test with simulated visits?',
   first:'Tell us which type of documentation takes the most time. Describe the workflow only and leave out patient information.'
  },
  {
   sector:'Financial services', slug:'financial-services', title:'Turn client meetings into follow-ups', topic:'Meeting follow-up',
   report:'Morgan Stanley reported that, with client consent, Debrief prepares meeting notes, action items and a draft email for the advisor to review.',
   pilot:'Turn a sample conversation into a task list and a follow-up draft. An advisor checks commitments, owners and due dates before anything is sent.',
   measure:'Time to prepare a follow-up, missed actions and advisor edits.',
   steps:[
    ['Set a review standard','Use fictional meetings with known commitments, including requests that were discussed but never agreed to.'],
    ['Trace every proposed task','Pair each suggested action with its source sentence. Mark an owner or date as unknown when the meeting did not establish one.'],
    ['Review before release','Have advisors compare the draft with their usual notes. Measure changes and time saved without sending messages or writing to client systems.']
   ],
   prompt:'Which follow-up tasks take your advisors the most time?',
   first:'Describe the follow-up process and the kinds of tasks your team records. Please omit names, account numbers and financial details.'
  },
  {
   sector:'Retail', slug:'retail', title:'Fix gaps in product listings', topic:'Product data quality',
   report:'Walmart reported using generative AI to create and improve product catalog data that supports shopping, inventory and fulfillment.',
   pilot:'Check a single product category for missing sizes, units and materials. Compare proposed corrections with supplier documents before publishing.',
   measure:'Missing fields, incorrect suggestions and time per approved listing.',
   steps:[
    ['Find the gaps','Select a group of products and agree on required attributes. Record which fields are empty, inconsistent or expressed in different units.'],
    ['Suggest supported changes','Show each proposed value with the supplier text it came from. Leave the field open for review when sources disagree.'],
    ['Verify with merchandisers','Let catalog owners approve or reject each change in a test copy. Compare accuracy and review effort with the current process.']
   ],
   prompt:'Which product category has the most missing or inconsistent details?',
   first:'Name a product category and the fields your team corrects most often. A description of the supplier files is enough to begin.'
  },
  {
   sector:'Manufacturing', slug:'manufacturing', title:'Catch missing parts during assembly', topic:'Visual inspection',
   report:'BMW Group described how its AIQX system uses cameras and sensors to spot assembly issues and alert production staff.',
   pilot:'Test one visible defect at a single workstation. Flag images for inspectors to review alongside a reference image of the expected assembly.',
   measure:'Missed defects, false alarms and inspection time per unit.',
   steps:[
    ['Build a reference set','Choose one component and gather approved examples of correct and incorrect assembly across shifts, product variants and lighting conditions.'],
    ['Run alongside existing checks','Test on images held out from development. Send possible defects to a review queue without changing production controls.'],
    ['Compare with inspector decisions','Ask quality staff to reconcile discrepancies. Review missed defects and unnecessary stops separately before considering wider use.']
   ],
   prompt:'Which visual check would your quality team like to assess?',
   first:'Choose one assembly step and describe the defect inspectors look for. Tell us how the team records a pass or a failure today.'
  },
  {
   sector:'Logistics', slug:'logistics', title:'Review freight quote requests faster', topic:'Freight quote intake',
   report:'DHL Supply Chain described using generative AI to organize incoming customer data and analyze requirements for proposals.',
   pilot:'Extract routes, volumes and delivery windows from sample requests. A pricing analyst checks unclear requirements before preparing a quote.',
   measure:'Review time per request, missed requirements and clarification cycles.',
   steps:[
    ['Choose a quote format','Collect representative, anonymized request forms and spreadsheets. Identify the fields needed to price one type of shipment.'],
    ['Build a review sheet','Pair extracted fields with their source locations. Flag conflicting units, missing destinations and unclear delivery windows.'],
    ['Compare with the original quote process','Have pricing analysts verify the sheet and record corrections. Track how many follow-up questions are needed before pricing can start.']
   ],
   prompt:'Which freight quote requirements are hardest to collect or verify?',
   first:'Describe a typical request and the missing details that slow down a quote. Leave out customer names, contracts and rate sheets.'
  },
  {
   sector:'Federal', slug:'federal', title:'Plan and automate Linux updates', topic:'Linux operations and DevOps', photo:'federal.webp',
   report:'We use BMC TrueSight Server Automation (TSSA) to analyze patch needs and automate deployments. Our work also covers Linux OS administration, RPM packaging, SELinux policy development and DevOps.',
   scope:'Proposed AI pilot', read:'Explore Federal services', approach:'Federal services', contact:'Discuss Linux operations',
   pilot:'Group test results by release check and flag missing or failed tests before the maintenance window. A change reviewer decides whether to proceed.',
   measure:'Review time per release, missed checks and changes delayed by incomplete test results.',
   steps:[
    ['BMC automation','Identify missing patches with TSSA patch analysis. Build repeatable deployment jobs using Network Shell (NSH) scripts and BL packages.'],
    ['SELinux policy development','Document the access an application needs, draft a targeted SELinux policy and test the application with that policy in place.'],
    ['RPM packaging','Package applications and dependencies as versioned RPMs. Test installation, upgrades and rollback before release.'],
    ['Linux OS administration','Plan maintenance windows, check server health and verify that application services recover after a restart.'],
    ['DevOps','Connect package builds, test results and approval steps in a release pipeline. Give operators a tested rollback plan.']
   ],
   prompt:'Which part of Linux maintenance or release management would you like to improve?',
   first:'Tell us what slows down patching, packaging or release reviews. Please leave out system names, logs and sensitive details.'
  }
 ],
 es:[
  {
   sector:'Ciencias de la vida', slug:'ciencias-de-la-vida', title:'Encuentre datos de estudios en los que pueda confiar', topic:'Gobierno y calidad de datos',
   focus:'Gobierno y calidad de datos y enriquecimiento de metadatos con IA',
   report:'Informatica explica cómo Dr. Reddy’s utiliza IDMC para el gobierno y la calidad de datos con un catálogo compartido y glosarios de negocio.',
   scope:'Nuestra solución con Informatica IDMC', approach:'Cómo funciona la prueba con IDMC', contact:'Planifique una prueba de gobierno de datos',
   pilot:'Asocie campos técnicos como SITE_ID con términos de negocio. Con Informatica IDMC, MCC y CDGC ayudamos a revisar sugerencias de IA, asignar responsables y detectar problemas de calidad.',
   measure:'Tiempo de catalogación, sugerencias aceptadas sin cambios y registros que incumplen las reglas de calidad.',
   steps:[
    ['Descubrimiento de metadatos con MCC','En Informatica Intelligent Data Management Cloud (IDMC), configure un origen en Metadata Command Center (MCC). Analice las tablas elegidas y compruebe que el catálogo incluya las columnas previstas.'],
    ['Enriquecimiento de metadatos con IA','Compare nombres técnicos con un glosario de ciencias de la vida. Proponga términos y definiciones y remita las coincidencias ambiguas al responsable de los datos.'],
    ['Control de calidad de datos','Analice los campos críticos para detectar valores ausentes, identificadores duplicados y fechas no válidas. Muestre la regla y las filas afectadas para facilitar la investigación.'],
    ['Revisión y gobierno en CDGC','En Cloud Data Governance and Catalog (CDGC), asigne responsables, revise las asociaciones de términos y documente los resultados de calidad. Registre los problemas pendientes por separado de los metadatos aprobados.']
   ],
   prompt:'¿Qué conjunto de datos necesita definiciones más claras o mejores controles de calidad?',
   first:'Elija un conjunto de datos y describa los campos difíciles de interpretar o validar. Omita datos de pacientes e información confidencial.'
  },
  {
   sector:'Salud',slug:'salud',title:'Preparar notas para revisión clínica',topic:'Documentación de consultas',
   report:'Kaiser Permanente explicó cómo usa la IA con el consentimiento del paciente para redactar notas que el personal clínico revisa antes de incorporarlas al expediente.',
   pilot:'Utilizar consultas simuladas de una especialidad. El personal clínico compara cada borrador con la conversación original para detectar errores y omisiones.',
   measure:'Tiempo de revisión, omisiones y afirmaciones sin respaldo.',
   steps:[
    ['Definir el formato','Elegir un tipo de consulta con el responsable clínico. Crear diálogos ficticios y preparar notas de referencia.'],
    ['Comprobar los borradores','Mostrar el pasaje de origen de cada sección. Identificar omisiones, detalles sin respaldo y declaraciones atribuidas a la persona equivocada.'],
    ['Mantener la prueba fuera del expediente','Evaluar si conviene ampliar las pruebas. El piloto solo usa material simulado y no modifica expedientes de pacientes.']
   ],
   prompt:'¿Qué tarea de documentación desea probar con consultas simuladas?',
   first:'Describa la tarea que le lleva más tiempo. Limítese al proceso y omita los datos de pacientes.'
  },
  {
   sector:'Servicios financieros',slug:'servicios-financieros',title:'Dar seguimiento a reuniones con clientes',topic:'Seguimiento de reuniones',
   report:'Morgan Stanley explicó cómo Debrief genera notas, tareas y un borrador de correo a partir de reuniones con el consentimiento del cliente. El asesor revisa el contenido.',
   pilot:'Preparar una lista de tareas y un borrador de correo con una conversación ficticia. El asesor confirma los compromisos, responsables y plazos.',
   measure:'Tiempo de preparación, tareas omitidas y correcciones del asesor.',
   steps:[
    ['Acordar criterios de revisión','Simular reuniones con compromisos conocidos e incluir ideas que se debatieron sin llegar a un acuerdo.'],
    ['Vincular cada tarea con su origen','Mostrar la frase que respalda cada acción. Marcar como pendientes los plazos o responsables que no se acordaron.'],
    ['Revisar antes de enviar','Comparar los borradores con las notas habituales del asesor. Medir el esfuerzo sin enviar mensajes ni modificar datos de clientes.']
   ],
   prompt:'¿Qué tareas de seguimiento ocupan más tiempo a sus asesores?',
   first:'Describa el proceso de seguimiento y las tareas que registra su equipo. Omita nombres, números de cuenta y datos financieros.'
  },
  {
   sector:'Comercio minorista',slug:'comercio-minorista',title:'Completar fichas de productos',topic:'Calidad del catálogo',
   report:'Walmart informó que utilizó IA generativa para crear y mejorar datos del catálogo utilizados en compras, inventario y preparación de pedidos.',
   pilot:'Buscar tallas, unidades y materiales que falten en una categoría. Contrastar las correcciones con documentos del proveedor antes de publicarlas.',
   measure:'Campos vacíos, sugerencias incorrectas y tiempo por ficha aprobada.',
   steps:[
    ['Identificar vacíos','Seleccionar productos y definir atributos obligatorios. Registrar campos incompletos, contradictorios o expresados en distintas unidades.'],
    ['Proponer cambios con respaldo','Vincular cada valor con su fuente. Dejar el campo para revisión cuando los documentos discrepen.'],
    ['Verificar con el equipo del catálogo','Aprobar o rechazar cambios en una copia de prueba. Comparar la precisión y el esfuerzo con el proceso actual.']
   ],
   prompt:'¿Qué categoría tiene más datos incompletos o contradictorios?',
   first:'Indique una categoría y los campos que corrige con más frecuencia. Para empezar basta con describir los archivos del proveedor.'
  },
  {
   sector:'Manufactura',slug:'manufactura',title:'Detectar piezas faltantes en el montaje',topic:'Inspección visual',
   report:'BMW Group explicó cómo su sistema AIQX utiliza cámaras y sensores para detectar problemas de montaje y avisar al personal de producción.',
   pilot:'Evaluar un defecto visible en un puesto de trabajo. Los inspectores comparan las imágenes señaladas con una referencia del montaje correcto.',
   measure:'Defectos no detectados, falsas alarmas y tiempo de inspección por unidad.',
   steps:[
    ['Crear un conjunto de referencia','Reunir imágenes autorizadas de montajes correctos e incorrectos de una pieza en distintos turnos, variantes y condiciones de luz.'],
    ['Probar junto a la inspección actual','Evaluar imágenes separadas de las usadas en desarrollo. Enviar posibles defectos a revisión sin cambiar los controles de producción.'],
    ['Comparar decisiones','Pedir al equipo de calidad que revise las discrepancias. Analizar por separado los defectos omitidos y las posibles paradas innecesarias.']
   ],
   prompt:'¿Qué inspección visual desea evaluar su equipo de calidad?',
   first:'Elija un paso del montaje y describa el defecto que busca el inspector. Indique cómo se registra hoy el resultado.'
  },
  {
   sector:'Logística',slug:'logistica',title:'Agilizar las cotizaciones de transporte',topic:'Solicitudes de cotización',
   report:'DHL Supply Chain explicó cómo emplea IA generativa para organizar los datos de clientes y analizar los requisitos de sus propuestas.',
   pilot:'Extraer rutas, volúmenes y plazos de solicitudes de ejemplo. Un analista aclara los requisitos dudosos antes de calcular el precio.',
   measure:'Tiempo de revisión, requisitos omitidos y rondas de aclaraciones.',
   steps:[
    ['Elegir un formato','Reunir formularios y hojas de cálculo sin datos identificativos. Determinar los campos necesarios para cotizar un tipo de envío.'],
    ['Preparar una ficha','Mostrar el origen de cada campo e identificar unidades incompatibles, destinos ausentes y plazos ambiguos.'],
    ['Comparar el proceso','Los analistas verifican la ficha y registran correcciones. Contar cuántas aclaraciones hacen falta antes de calcular el precio.']
   ],
   prompt:'¿Qué requisitos resultan más difíciles de recopilar o verificar?',
   first:'Describa una solicitud habitual y los datos que suelen faltar. Omita nombres de clientes, contratos y tarifas.'
  },
  {
   sector:'Federal', slug:'federal', title:'Planificar y automatizar las actualizaciones de Linux', topic:'Operaciones de Linux y DevOps', photo:'federal.webp',
   report:'Usamos BMC TrueSight Server Automation (TSSA) para analizar los parches necesarios y automatizar despliegues. También administramos sistemas Linux, creamos paquetes RPM, desarrollamos políticas de SELinux y aplicamos prácticas de DevOps.',
   scope:'Prueba de IA propuesta', read:'Ver servicios federales', approach:'Servicios para el sector federal', contact:'Hablemos de Linux',
   pilot:'Agrupar los resultados de las pruebas y detectar controles fallidos o pendientes antes del mantenimiento. El responsable del cambio decide si procede el despliegue.',
   measure:'Tiempo de revisión por versión, controles omitidos y retrasos debidos a resultados incompletos.',
   steps:[
    ['Automatización con BMC','Identificar los parches pendientes con TSSA y automatizar despliegues con scripts de Network Shell (NSH) y paquetes BL.'],
    ['Políticas de SELinux','Documentar los permisos que necesita cada aplicación, redactar una política específica y probar la aplicación con esa política activa.'],
    ['Empaquetado RPM','Crear paquetes RPM con versiones y dependencias definidas. Probar la instalación, la actualización y la reversión.'],
    ['Administración de sistemas Linux','Planificar el mantenimiento, comprobar el estado del servidor y verificar que los servicios se recuperen después del reinicio.'],
    ['DevOps','Integrar la generación de paquetes, las pruebas y las aprobaciones en el proceso de despliegue. Entregar al equipo un plan de reversión probado.']
   ],
   prompt:'¿Qué parte del mantenimiento de Linux o del proceso de despliegue desea mejorar?',
   first:'Cuéntenos qué retrasa la aplicación de parches, el empaquetado o las revisiones. Omita nombres de sistemas, registros y datos sensibles.'
  }
 ]
}
export const industries=Object.fromEntries(Object.entries(cases).map(([lang,list])=>[lang,list.map((item,i)=>{
 const [key, org, url, service]=references[i]
 return {...item,key,org,url,service,image:i,kind:'industry',label:item.sector+' · '+item.topic}
})]))
