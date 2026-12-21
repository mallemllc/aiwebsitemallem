import {icon} from './icons.mjs'

const arrow='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
const copy={
 en:{
  demos:'Try a demo',
  services:{
   data:'Give teams a common definition for each measure, a clear owner and a way to check the numbers.',
   integration:'Keep orders, shipments and invoices in sync. Catch missed updates before they reach customers.',
   automation:'Use AI to read requests and suggest actions. Give people control over decisions that need judgment.'
  },
  solutions:'Solutions',title:'AI in practice by industry',operations:'IT operations',opsTopic:'IT operations · Linux and DevOps',
  cases:{
   life:['Give study data a common language','A field called SITE_ID could identify a study site or a testing facility. We use Informatica IDMC to help data stewards review AI suggestions, confirm definitions and set quality rules.'],
   health:['Keep clinicians in control of visit notes','An AI draft can leave out a detail or add one the patient never mentioned. Compare a draft with a simulated visit and decide what a clinician needs to correct.'],
   finance:['Turn meeting notes into commitments','An advisor needs to know what was promised, by whom and by when. Review an AI-generated follow-up against the original conversation before anything is sent.'],
   retail:['Resolve gaps before a product goes live','A product listing can look complete and still have the wrong unit of measure. Compare suggested corrections with supplier information and decide which changes to accept.'],
   factory:['Identify missing parts before final inspection','A missing component can be hard to spot on a busy line. Compare an assembly with a reference image and see which differences an inspector should review.'],
   freight:['Give pricing teams a complete freight request','An incomplete delivery window can hold up a quote. Extract routes, volumes and dates from a sample request and flag what the pricing analyst needs to confirm.'],
   federal:['Know when to pause a Linux release','A successful installation can still leave a service offline. Review the evidence from each check and decide whether the next group of servers is ready for the update.']
  },
  pilot:'Illustrative pilot',review:'View pilot plan',opsLink:'Explore Linux operations',reference:'Public industry example',
  disclosure:'This example describes publicly reported work by another organization. The pilot above is an illustration by Mallem LLC.',
  toolIntro:'Choose an industry and bring a sample CSV. Review suggested business terms, descriptions and quality rules before downloading your dictionary in Excel.',
  toolOpen:'Open generator',library:'Browse dictionaries',sample:'Drug Safety example',field:'CSV column',rule:'Suggested quality rule',
  approach:'We start with a decision your team makes every day. Together we define what an AI assistant can suggest, what needs approval and how to measure whether the change helps.',
  tryIt:'Try the example. A customer asks to change one address. Decide whether to approve the update or hold it for review.',
  contact:'Where do your systems disagree?',hint:'Tell us about one report, handoff or decision that takes more effort than it should. We’ll help you identify a practical first step.'
 },
 es:{
  demos:'Ver demos',
  services:{
   data:'Acordamos qué significa cada indicador, quién responde por él y cómo se comprueban las cifras.',
   integration:'Sincronizamos pedidos, envíos y facturas para detectar avisos perdidos antes de que afecten a sus clientes.',
   automation:'La IA interpreta solicitudes y propone acciones. Su equipo conserva el control de las decisiones que requieren criterio.'
  },
  solutions:'Soluciones',title:'La IA en la práctica por sector',operations:'Operaciones de TI',opsTopic:'Operaciones de TI · Linux y DevOps',
  cases:{
   life:['Un lenguaje común para los datos de estudios','SITE_ID podría identificar un centro de estudio o un laboratorio. Con Informatica IDMC ayudamos a los responsables de datos a revisar sugerencias de IA, confirmar definiciones y establecer reglas de calidad.'],
   health:['El personal clínico valida cada nota','Un borrador creado con IA puede omitir un detalle o añadir algo que el paciente nunca dijo. Compárelo con una consulta simulada y decida qué debe corregirse.'],
   finance:['De la reunión a los compromisos','El asesor necesita saber qué se acordó, quién es responsable y en qué plazo. Compare el borrador de seguimiento que propone la IA con la conversación original antes de enviar nada.'],
   retail:['Datos correctos antes de publicar un producto','Una ficha de producto puede parecer completa y tener una unidad de medida incorrecta. Compare las correcciones propuestas con la información del proveedor y elija cuáles aceptar.'],
   factory:['Detección de piezas faltantes antes de la inspección final','En una línea de montaje es fácil pasar por alto una pieza que falta. Compare el montaje con una imagen de referencia y determine qué diferencias merece la pena revisar.'],
   freight:['Solicitudes completas para cotizar un envío','Si falta el horario de entrega, la cotización puede retrasarse. Extraiga rutas, volúmenes y fechas de una solicitud de ejemplo e identifique qué datos debe confirmar el analista.'],
   federal:['Cuándo conviene detener una actualización de Linux','Aunque la instalación termine correctamente, el servicio puede quedar interrumpido. Revise los resultados y decida si procede actualizar el siguiente grupo de servidores.']
  },
  pilot:'Prueba piloto ilustrativa',review:'Ver plan piloto',opsLink:'Ver operaciones de Linux',reference:'Ejemplo público del sector',
  disclosure:'Este ejemplo describe la experiencia publicada por otra organización. Mallem LLC propone la prueba piloto anterior con fines ilustrativos.',
  toolIntro:'Elija su sector y cargue un CSV de ejemplo. Revise los términos de negocio, las descripciones y las reglas de calidad que se sugieren antes de descargar el diccionario en Excel.',
  toolOpen:'Abrir generador',library:'Ver diccionarios',sample:'Ejemplo de farmacovigilancia',field:'Columna del CSV',rule:'Regla de calidad sugerida',
  approach:'Partimos de una decisión que su equipo toma a diario. Acordamos qué puede sugerir un asistente de IA, qué requiere aprobación y cómo evaluar si el cambio resulta útil.',
  tryIt:'Pruebe el ejemplo. Un cliente solicita cambiar una sola dirección. Decida si aprueba el cambio o si prefiere revisarlo después.',
  contact:'¿Dónde difieren sus datos?',hint:'Cuéntenos qué informe, traspaso de información o decisión le exige demasiado esfuerzo. Le ayudaremos a identificar un primer paso concreto.'
 }
}

function fieldPreview(entry,lang,t){
 const col=lang==='en'?2:3
 const fields=entry.sample.fields
 const initial=fields.findIndex(f=>f[0]==='case_id')
 return `<aside class="hm-preview" aria-labelledby="hm-sample">
 <h3 class="eyebrow" id="hm-sample">${icon('data',19)} ${t.sample}</h3>
 <label for="hm-field">${t.field}</label>
 <select id="hm-field" disabled>${fields.map((f,i)=>`<option${i===initial?' selected':''}>${f[0]}</option>`).join('')}</select>
 <div id="hm-definitions" aria-live="polite" aria-atomic="true">
 ${fields.map((f,i)=>`<div${i===initial?'':' hidden'}><h4>${f[col]}</h4><p>${f[col+2]}</p><p class="hm-rule"><strong>${t.rule}</strong>${f[col+4]}</p></div>`).join('')}
 </div>
 </aside>`
}

export function homeHtml({lang,c,assets,linkTo,demoHub,offers,sectors,picture,report,labels,cta,company,hub,dictionary,collection}){
 const t=copy[lang]
 const industry=o=>o.key==='federal'?t.operations:o.sector
 const [index,...entries]=collection
 const sample=entries.find(e=>e.sample.id==='drug-safety')
 return `<section class="ab-hero hm-top">
 <div class="shell ab-opening">
  <div class="ab-lead">
   <p class="eyebrow">${c.kicker}</p>
   <h1>${c.headline[0]}<br><span>${c.headline[1]}</span></h1>
   <p class="intro">${c.intro}</p>
   <div class="actions"><a class="btn" href="#solutions">${c.primary} ${arrow}</a>
   <a class="ab-link" href="${demoHub}">${t.demos} ${arrow}</a></div>
  </div>
  <div class="ab-art"><img src="${assets}city-at-dawn.webp" width="1800" height="1357" alt="" fetchpriority="high"></div>
 </div>
</section>
<section id="services" class="ab-approach hm-services" aria-labelledby="hm-offers">
 <div class="shell">
 <h2 class="eyebrow" id="hm-offers">${c.servicesTitle}</h2>
 <div class="hm-offers">${offers.map(o=>`<article>
 <h3><a href="${linkTo(o)}">${o.label} ${arrow}</a></h3>
 <p>${t.services[o.key]}</p>
 </article>`).join('')}</div>
 </div>
</section>
<section class="section hm-solutions" id="solutions" aria-labelledby="solution-heading">
 <div class="shell">
 <p class="eyebrow hm-kicker">${t.solutions}</p>
 <h2 id="solution-heading">${t.title}</h2>
 <div class="sector-switch" hidden>
  <div class="industry-tabs" role="tablist" aria-label="${labels.select}">
  ${sectors.map((o,i)=>`<button type="button" role="tab" id="tab-${o.key}" aria-selected="${i===0}" aria-controls="panel-${o.key}" tabindex="${i?-1:0}">${industry(o)}</button>`).join('')}
  </div>
  <label class="industry-picker">${labels.select}<select>${sectors.map(o=>`<option>${industry(o)}</option>`).join('')}</select></label>
 </div>
 ${sectors.map(o=>{
  const [heading,description]=t.cases[o.key]
  const ops=o.key==='federal'
  return `<article class="industry-layout" id="panel-${o.key}" aria-label="${industry(o)}">
   ${picture(o)}
   <div class="industry-copy">
    <p class="eyebrow industry-fallback">${industry(o)}</p>
    <p class="hm-tag">${t.pilot}</p>
    <h3>${heading}</h3><p>${description}</p>
    <div class="hm-measure"><h4>${labels.measure}</h4><p>${o.measure}</p></div>
    <div class="actions">
     <a class="btn" href="${linkTo(o)}#demo">${cta} ${arrow}</a>
     <a class="ab-link" href="${linkTo(o)}#pilot">${ops?t.opsLink:t.review}</a>
     <a class="ab-link" href="#contact" data-case="${o.key}" data-label="${ops?t.opsTopic:o.label}" data-prompt="${o.prompt}">${labels.talk}</a>
    </div>
    ${o.url?`<details><summary>${t.reference}</summary>${report(o)}<p>${t.disclosure}</p></details>`:''}
   </div>
  </article>`
 }).join('')}
 </div>
</section>
<section class="hm-tools" aria-labelledby="tool-title">
 <div class="shell hm-pair">
 <div><a href="${linkTo(hub)}" class="eyebrow hm-kicker">${hub.label}</a>
 <h2 id="tool-title">${dictionary.label}</h2>
 <p class="intro">${t.toolIntro}</p>
 <div class="actions"><a class="btn" href="${linkTo(dictionary)}">${t.toolOpen} ${arrow}</a>
 <a class="ab-link" href="${linkTo(index)}">${t.library}</a></div>
 </div>
 ${fieldPreview(sample,lang,t)}
 </div>
</section>
<section class="shell section hm-pair hm-approach" id="approach">
 <div>
  <p class="eyebrow hm-kicker">${c.method}</p>
  <h2>${c.methodTitle}</h2>
  <p class="intro">${t.approach}</p>
  <p class="hm-invite">${t.tryIt}</p>
  <a class="ab-link" href="${linkTo(offers.find(o=>o.key==='automation'))}">${c.demoLink} ${arrow}</a>
 </div>
 <aside class="sample" id="example" aria-labelledby="example-heading">
 <p class="eyebrow">${c.demoLabel}</p>
 <h3 id="example-heading">${c.demoTitle}</h3>
 <p class="request">${c.demoText}</p>
 <p class="suggestion"><strong>${c.proposalLabel}</strong>${c.proposal}</p>
 <dl>${c.demoSystems.map(team=>`<div><dt>${team}</dt><dd>${c.oldAddress}</dd></div>`).join('')}</dl>
 <div class="demo-ctrl" hidden>
 <button class="btn" type="button" data-approve data-address="${c.newAddress}">${c.demoButton}</button>
 <button class="btn secondary" type="button" data-hold>${c.demoHold}</button>
 <button class="btn secondary" type="button" data-reset hidden>${c.demoReset}</button>
 </div>
 <p role="status" data-result="${c.demoDone}" data-held="${c.demoHeld}"></p>
 </aside>
</section>
<section id="about" class="shell hm-pair section hm-about">
 <div class="hm-bridge"><img loading="lazy" src="${assets}daybreak.webp" width="1800" height="1357" alt=""></div>
 <div><p class="eyebrow hm-kicker">${c.about}</p>
 <h2>${company.headline.join(' ')}</h2>
 <p>${c.bio}</p>
 <a class="ab-link" href="${linkTo(company)}">${c.more} ${arrow}</a></div>
</section>`
}
export function homeContact(lang){
 const {contact,hint}=copy[lang]
 return {contact,hint}
}
