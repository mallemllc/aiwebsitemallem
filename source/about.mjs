import {icon} from './icons.mjs'

const copy={
 en:{
  slug:'about',label:'About us',heading:'About Mallem LLC',
  description:'Mallem LLC is a technology consulting firm in Ashburn, Virginia. We advise on data governance, enterprise integration, responsible AI and technology operations.',
  headline:['Better decisions','start upstream.'],
  intro:'Mallem LLC is a technology consulting firm based in Ashburn, Virginia. We help business and technology leaders improve the quality of their data, connect enterprise systems and use AI responsibly.',
  approach:'Our purpose',demos:'Explore demos',
  perspective:'Our purpose',
  purpose:'Give people confidence in the information they act on.',
  story:[
   'Consider a payment marked “complete.” Operations may mean the bank received the instruction. Finance may mean the funds have settled. The difference can determine whether a company releases an order.',
   'We bring business owners, data stewards and engineers together to resolve questions like these. From the first design decision through implementation, we help teams define what the data means, decide where automation belongs and put people in charge of exceptions.'
  ],
  seeExamples:'Explore our capabilities',
  examples:'How we work',title:'Our capabilities in practice',
  sampleLabel:'Choose a consulting capability',note:'Illustrative scenario',
  examplesList:[
   {topic:'Data governance and AI',item:'Make performance measures reliable',title:'When does the lab clock start?',
    text:'In a four-hour turnaround report, a sample collected at 8 a.m., received at 9 a.m. and reported at 12:30 p.m. can look 30 minutes late or 30 minutes early.',
    takeaway:'We help the lab validate the AI-suggested timestamp against its definition of turnaround time and flag samples with missing receipt times for review.',
    measure:'Share of reports with a verified start time.',
    link:'Try the lab reporting demo'},
   {topic:'Enterprise integration',item:'Keep orders and invoices in sync',title:'One shipment, one invoice',
    text:'A warehouse sends a shipment notice. The connection drops before billing confirms receipt. Sending the notice again could trigger a second invoice.',
    takeaway:'We design the integration around a shared shipment ID so billing can recognize a repeat notice and support staff can recover a missed one.',
    measure:'Duplicate invoices per 1,000 shipments.',
    link:'Explore application integration'},
   {topic:'Technology operations',item:'Protect service continuity during releases',title:'A rollout with a clear stop point',
    text:'A Linux patch installs successfully on the first server, but the application stops responding. Other servers are scheduled for the same change.',
    takeaway:'We build a service check into the rollout, pause the next group if it fails and rehearse recovery with the team responsible for the release.',
    measure:'Time to restore service during a recovery test.',
    link:'Try the patching demo'}
  ],
  output:'Our approach',metric:'What to measure',
  contact:'What decision matters most to your business?',
  hint:'Tell us where a gap in data, systems or accountability makes that decision difficult. We’ll help you identify a starting point.'
 },
 es:{
  slug:'empresa',label:'Nuestra empresa',heading:'Acerca de Mallem LLC',
  description:'Mallem LLC es una consultora de tecnología en Ashburn, Virginia. Asesoramos en gobierno de datos, integración empresarial, IA responsable y operaciones de TI.',
  headline:['Mejores decisiones','desde el origen.'],
  intro:'Mallem LLC es una consultora de tecnología con sede en Ashburn, Virginia. Ayudamos a los responsables de negocio y tecnología a mejorar la calidad de los datos, conectar sistemas empresariales y usar la IA de forma responsable.',
  approach:'Nuestro propósito',demos:'Ver demos',
  perspective:'Nuestro propósito',
  purpose:'Que las personas puedan confiar en los datos que guían sus decisiones.',
  story:[
   'Piense en un pago que figura como «completado». Para el equipo de operaciones, el banco ya recibió la orden. Para el de finanzas, los fondos ya se abonaron. De esa diferencia puede depender que la empresa autorice un envío.',
   'Reunimos a responsables de negocio, especialistas en gestión de datos e ingenieros para resolver estas cuestiones. Desde el diseño hasta la implementación, ayudamos a los equipos a definir qué significa cada dato, qué pasos conviene automatizar y quién debe resolver las excepciones.'
  ],
  seeExamples:'Conozca nuestras capacidades',
  examples:'Cómo trabajamos',title:'Nuestras capacidades en la práctica',
  sampleLabel:'Elija un área de consultoría',note:'Ejemplo ilustrativo',
  examplesList:[
   {topic:'Gobierno de datos e IA',item:'Indicadores de desempeño fiables',title:'¿Cuándo empieza el plazo del laboratorio?',
    text:'Una muestra se recoge a las 8:00, se recibe a las 9:00 y se informa a las 12:30. Con un plazo de cuatro horas, el informe puede parecer 30 minutos tarde o 30 minutos antes de tiempo.',
    takeaway:'Ayudamos al laboratorio a contrastar la hora que sugiere la IA con la definición del indicador y a identificar las muestras sin hora de recepción para que el equipo las revise.',
    measure:'Porcentaje de informes con hora de inicio verificada.',
    link:'Probar la demo del laboratorio'},
   {topic:'Integración empresarial',item:'Coordinación entre pedidos y facturas',title:'Un envío, una factura',
    text:'El almacén envía un aviso de expedición. La conexión se corta antes de que facturación confirme la recepción. Reenviar el aviso podría generar una segunda factura.',
    takeaway:'Diseñamos la integración con un identificador de envío común. Así, facturación puede reconocer un aviso repetido y el equipo de soporte puede recuperar uno que se haya perdido.',
    measure:'Facturas duplicadas por cada 1.000 envíos.',
    link:'Conocer la integración de aplicaciones'},
   {topic:'Operaciones de TI',item:'Continuidad del servicio durante los cambios',title:'Cuándo detener un despliegue',
    text:'Un parche de Linux se instala correctamente en el primer servidor, pero la aplicación deja de responder. Otros servidores tienen previsto el mismo cambio.',
    takeaway:'Incorporamos una prueba de servicio al despliegue, detenemos la siguiente fase si la prueba falla y ensayamos la recuperación con el equipo responsable.',
    measure:'Tiempo que se tarda en restablecer el servicio durante una prueba de recuperación.',
    link:'Probar la demo de parches'}
  ],
  output:'Nuestro enfoque',metric:'Qué medir',
  contact:'¿Qué decisión es clave para su empresa?',
  hint:'Cuéntenos qué dificultades encuentra al tomar esa decisión, ya sea por los datos, los sistemas o la falta de claridad sobre las responsabilidades. Le ayudaremos a identificar por dónde empezar.'
 }
}

export function aboutPage(lang){
 return {kind:'about',key:'about',...copy[lang]}
}

const arrow='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'

export function aboutHtml({page:a,assets,linkTo,demoHub,posts,offers}){
 const article=(key,id)=>linkTo(posts.find(o=>o.key===key))+'#'+id
 const destinations=[article('labTime','lab-demo'),linkTo(offers.find(o=>o.key==='integration')),article('patch','patch-demo')]
 return `<section class="ab-hero">
 <div class="shell ab-opening">
  <div class="ab-lead">
   <p class="eyebrow">${a.heading}</p>
   <h1>${a.headline[0]}<br><span>${a.headline[1]}</span></h1>
   <p class="intro">${a.intro}</p>
   <div class="actions"><a href="#practice" class="btn">${a.approach} ${arrow}</a>
   <a href="${demoHub}" class="ab-link">${a.demos} ${arrow}</a></div>
  </div>
  <div class="ab-art"><img src="${assets}daybreak.webp" width="1800" height="1357" alt="" fetchpriority="high"></div>
 </div>
</section>
<section id="practice" class="ab-approach" aria-labelledby="perspective">
 <div class="shell ab-columns">
  <div class="ab-purpose"><p class="eyebrow">${a.perspective}</p>
   <h2 id="perspective">${a.purpose}</h2>
  </div>
  <div class="ab-story">
  ${a.story.map(s=>`<p>${s}</p>`).join('')}
  <a class="ab-link" href="#handoff">${a.seeExamples} ${arrow}</a></div>
 </div>
</section>
<section class="ab-examples shell section" aria-labelledby="handoff">
 <p class="eyebrow">${a.examples}</p>
 <h2 id="handoff">${a.title}</h2>
 <div class="ab-columns" data-handoffs>
  <div class="ab-choices" aria-label="${a.sampleLabel}" role="group" hidden>
  ${a.examplesList.map((ex,i)=>`<button type="button" aria-controls="note-${i}" aria-pressed="${!i}">
   <span class="ab-icon">${icon(['data','apps','platform'][i],24)}</span><span>${ex.topic}<strong>${ex.item}</strong></span>${arrow}</button>`).join('')}
  </div>
  <div class="ab-notes" aria-live="polite" aria-atomic="true">
  ${a.examplesList.map((ex,i)=>`<article id="note-${i}">
   <p class="ab-number">${a.note} <span>0${i+1}</span></p>
   <h3>${ex.title}</h3><p>${ex.text}</p>
   <h4>${a.output}</h4><p>${ex.takeaway}</p>
   <p class="ab-metric"><strong>${a.metric}</strong>${ex.measure}</p>
   <a class="ab-link" href="${destinations[i]}">${ex.link} ${arrow}</a>
  </article>`).join('')}
  </div>
 </div>
</section>`
}
