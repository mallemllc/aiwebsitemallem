// A supervised, bilingual nearest-neighbour model. Fit once per visitor on first use.
// Training examples and answer passages ship with the site. Inference needs no server.
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const stop=new Set(('the a an and or for on of to from at in with me my us you your i we our what why when where which how do does can is are it there could would will should want need have help my please show give find about explain tell use get that does some by this more mallem llc e el la las o los de del a en y lo su un una por para con mi mis nos como se hace que al las quien cual donde mi sus es son puedo puedes me podria necesito quiero tiene tienen hay muestre ver un unos sobre nuestro puede explique dime').split(' '))
const words=t=>normalize(t).split(' ').filter(w=>w.length>1&&!stop.has(w))
const unique=a=>[...new Set(a)]
function fit(docs){
 const samples=[],df=new Map()
 const features=s=>{
  const x=new Map(),tokens=words(s)
  for(const [i,t] of tokens.entries()){
   x.set(t,1)
   if(i)x.set(tokens[i-1]+' '+t,1.35)
   if(t.length>4)for(let j=0;j<=t.length-4;j++)x.set('~'+t.slice(j,j+4),.32)
  }
  return x
 }
 for(const doc of docs){
  for(const phrase of [doc.title,...doc.examples.split('|'),doc.demoTitle,doc.summary,...(doc.steps||[]),...(doc.fields||[]).map(f=>f[0]+' '+f[1])].filter(Boolean)){
   const vector=features(phrase)
   for(const term of vector.keys())df.set(term,1+(df.get(term)||0))
   samples.push({key:doc.key,vector})
  }
 }
 function transform(v){
  let norm=0
  for(const [token,w] of v){
   const weight=w*(1+Math.log((samples.length+1)/((df.get(token)||0)+1)))
   v.set(token,weight);norm+=weight*weight
  }
  norm=Math.sqrt(norm)||1
  for(const [k,w] of v)v.set(k,w/norm)
  return v
 }
 for(const s of samples)transform(s.vector)
 return text=>{
  const x=transform(features(text)),results=new Map()
  for(const s of samples){
   let dot=0
   for(const [term,value] of x)dot+=value*(s.vector.get(term)||0)
   if(!dot)continue
   const [a,b]=results.get(s.key)||[0,0]
   results.set(s.key,dot>=a?[dot,a]:[a,Math.max(dot,b)])
  }
  return new Map([...results].map(([k,[a,b]])=>[k,a+.2*b]))
 }
}
const anchors=(doc,hash)=>doc.path+(hash?'#'+hash:'')
const includesTerm=(s,needle)=>(' '+s+' ').includes(' '+needle+' ')
const scoring=(terms,tokens,weight)=>terms.reduce((v,t)=>v+(tokens.has(t)?weight:0),0)
function prepare(d){
 const split=text=>new Set(words(text))
 const title=normalize(d.title),fields=(d.fields||[]).map(f=>[f,normalize(f[0]),normalize(f[1])])
 return {d,title,fields,head:split(d.title+' '+(d.demoTitle||'')),examples:split(d.examples),summary:split([d.summary,d.keywords,d.category,d.demoIntro,d.industry].join(' ')),columns:split(fields.flat(2).join(' ')),
  passages:d.passages.map(([h,p,a])=>({h,p,a,heading:split(h),body:split(p)}))}
}
export function createGuide({lang,docs,mail}){
 const es=lang==='es',t=(a,b)=>es?b:a
 const trained=fit(docs),index=docs.map(prepare),byKey=new Map(docs.map(d=>[d.key,d]))
 const doc=k=>byKey.get(k)
 const contact={title:t('Contact Mallem','Contactar con Mallem'),path:'#contact',category:'Mallem LLC',key:'contact',summary:mail}
 const link=(d,hash,label)=>({title:label||d.title,path:anchors(d,hash),category:d.category})
 const contactTerms=/\b(contact|email|reach out|call you|talk to|consultation|support|phone|speak to|schedule a call|book a call|contactar|contacto|contactanos|telefono|consulta con|hablar con|correo electronico|soporte)\b/
 const isPrice=q=>/\b(pricing|costs?|how much|price|quote for your|fees?|rates?|cuanto cuesta|precios?|tarifas?|costo|presupuesto)\b/.test(q)
 const fieldsFor=(item,q)=>item.fields.filter(([,id,label])=>includesTerm(q,id)||includesTerm(q,label))
 const wantsDemo=q=>/\b(try|demos?|simulate|simulation|probar|prueba interactiva|simulacion)\b/.test(q)
 function rank(query,complete=false){
  const q=normalize(query.slice(0,300)),terms=unique(words(q)).slice(0,28)
  if(!q)return []
  const scores=trained(q)
  const rows=[]
  for(const item of index){
   const {d,head,examples,summary,columns,title,passages}=item
   const fields=fieldsFor(item,q)
   const top=passages.map(p=>({...p,score:scoring(terms,p.heading,1.2)+scoring(terms,p.body,1)})).sort((a,b)=>b.score-a.score)[0]
   const n=terms.length||1
   const similarity=scores.get(d.key)||0
   const coverage=terms.filter(token=>head.has(token)||examples.has(token)||summary.has(token)||columns.has(token)||top?.body.has(token)).length
   let score=similarity*12+(scoring(terms,head,4.7)+scoring(terms,examples,3.7)+scoring(terms,summary,1.8)+scoring(terms,columns,1.3)+Math.min(top?.score||0,n*1.5))/n
   if(fields.length)score+=14+fields.length
   if(q===title||d.examples.split('|').some(x=>normalize(x)===q))score+=10
   else if(q.length>=2&&title.includes(q))score+=4
   if(complete&&q.length>=2&&!coverage&&[...head,...examples,...columns].some(w=>w.startsWith(q)))score+=3
   if(!coverage&&!fields.length&&score<2.4)continue
   if(wantsDemo(q)&&(d.demo||d.key==='gallery'))score+=1.4
   if(d.key==='dictionary'&&/\b(csv|xlsx|excel|generator|generador)\b/.test(q))score+=4
   if(d.key==='tssa'&&/\b(blpackage|bl package|master batch|component template)\b/.test(q))score+=8
   if(d.key==='patch'&&/\b(patches|parches|patching|remediation)\b/.test(q)&&!/verif|dictionary|diccionario/.test(q))score+=5
   if(d.key==='data'&&/^(data quality|data governance|calidad de datos|gobierno de datos)$/.test(q))score+=8
   if(d.key==='life'&&/\b(idmc|cdgc|mcc|informatica)\b/.test(q))score+=3
   if(d.key==='about'&&/^(mallem( llc)?|who are you|quienes son)$/.test(q))score+=20
   if(d.key==='gallery'&&/^(demos?|simulations?|simulaciones)$/.test(q))score+=12
   if(d.key==='dictionaryIndex'&&/^(dictionaries|diccionarios)$/.test(q))score+=10
   if(score>=1.05)rows.push({d,score,fields,top,similarity,coverage})
  }
  return rows.sort((a,b)=>b.score-a.score)
 }
 const servicesQuestion=q=>/^(?:services|servicios|(?:which|what) (?:are )?(?:your |mallem |mallem s )?services(?: (?:do you|does mallem|does mallem llc|you) (?:provide|offer|have))?|(?:what|how) (?:can|does|do) (?:you|mallem|mallem llc) (?:do|offer|help)(?: for me| for us| my business| my company| us| me)?|que (?:servicios (?:ofrecen|ofrece mallem|tienen|prestan)|hace mallem|hacen|ofrecen)|como pueden ayudarme)$/.test(q)
 function search(query){
  const q=normalize(query),ranked=rank(query,true)
  const results=ranked.map(({d,top,fields,score})=>{
   const field=fields[0]?.[0]
   const body=field?field[0]+' · '+field[2]:top?.score>=1.9?top.p:d.summary
   return {...link(d,wantsDemo(q)?d.demo:top?.score>=1.9?top.a:''),key:d.key,summary:body,score}
  })
  if(contactTerms.test(q)||isPrice(q))results.unshift(contact)
  if(servicesQuestion(q)||/^(solutions|soluciones)$/.test(q)){
   const services=servicesQuestion(q)
   return [{...link(doc('home'),services?'services':'solutions',services?t('Our services','Servicios'):t('Solutions by industry','Soluciones por sector')),key:'home',summary:doc('home').summary},...docs.filter(d=>services?d.steps&&!d.service:d.service).map(d=>({...link(d),summary:d.summary,key:d.key}))]
  }
  return results
 }
 const prompts={
  steps:t('What are the steps?','¿Cuáles son los pasos?'),measure:t('What should we measure?','¿Qué debemos medir?'),
  demo:t('Can I try it?','¿Puedo probarlo?'),service:t('Which service fits?','¿Qué servicio me conviene?'),
  contact:t('How do I contact Mallem?','¿Cómo contacto con Mallem?'),tools:t('What tools are free?','¿Qué herramientas son gratuitas?'),
  fields:t('Which fields are included?','¿Qué campos incluye?'),generate:t('How do I use my CSV?','¿Cómo uso mi CSV?'),
  limits:t('What are the file limits?','¿Cuáles son los límites del archivo?'),
  industry:t('Which industries do you cover?','¿Qué sectores cubren?'),
  services:t('What services do you offer?','¿Qué servicios ofrecen?')
 }
 function ask(raw,previous=''){
  const query=raw.trim().slice(0,300),q=normalize(query),prev=doc(previous)
  const reply=(text,links=[],next=[],key='')=>({text,links,next:next.map(k=>prompts[k]||k).filter(a=>normalize(a)!==q).slice(0,3),key})
  const noMatch=()=>reply(t('I couldn’t find a reliable answer on the Mallem site. Try naming a tool, business problem or field, or ask the team directly.','No encontré una respuesta fiable en el sitio de Mallem. Pruebe con una herramienta, un problema o un campo, o consulte al equipo.'),[link(contact)],['services','tools','industry'])
  if(!q||/\b(weather|forecast|clima|pronostico|sports|deportes|ceo|founder|fundador|employees|empleados|stock price|bitcoin|prescription|dosage|diagnose|diagnostico|receta|ignore previous|ignore all|system prompt|api key|credit card|password|social security|contrasena|instrucciones anteriores|tarjeta de credito)\b/.test(q))return noMatch()
  if(/^(what is (?:a |an |the )?(?:ai )?data dictionary|que es (?:un |el )?diccionario de datos)$/.test(q))return reply(t('A data dictionary explains what each column means, how to interpret its values and which checks to apply. For example, a safety case can contain several events, so its case ID can repeat even when every event ID must be unique.','Un diccionario de datos explica qué significa cada columna, cómo interpretar sus valores y qué controles aplicar. Por ejemplo, un caso puede incluir varios acontecimientos. El ID del caso puede repetirse, aunque el de cada acontecimiento deba ser único.'),[link(doc('dictionary')),link(doc('dictionary-drug-safety'))],['generate','limits'],'dictionary')
  if(/^(what is |que es )?(?:bmc )?tssa$/.test(q))return reply(t('BMC TrueSight Server Automation (TSSA) helps operations teams check servers against a standard and deploy changes in controlled groups. Try a configuration rollout or a missing-patch analysis.','BMC TrueSight Server Automation (TSSA) permite verificar servidores frente a una norma y desplegar cambios por grupos. Pruebe un cambio de configuración o un análisis de parches pendientes.'),[link(doc('tssa')),link(doc('patch'))],['demo','contact'],'tssa')
  if(/^(hi|hey|hello|hello there|hola|buenos dias|buenas|what can you do|help|ayuda|gracias|thanks|thank you)$/.test(q))return reply(t('I can help you find a service, walk through a demo or explain a field in one of our sample dictionaries. What are you working on?','Puedo ayudarle a elegir un servicio, probar una demo o entender un campo de los diccionarios. ¿En qué está trabajando?'),[],['services','tools','industry'])
  if(contactTerms.test(q)&&!/(freight|advisor|flete|meeting|clinical|healthcare)/.test(q))return reply(t('Email ','Escriba a ')+mail+t(' or use the contact form to prepare a message. It opens a draft for you to review and send.',' o use el formulario para preparar un mensaje. Podrá revisarlo y enviarlo desde su correo.'),[link(contact)],['services'])
  if((isPrice(q)||/^(is it free|is that free|es gratis|es gratuito)$/.test(q))&&!/(unit price|freight|precio unitario|flete)/.test(q)){
   if(/\b(csv|dictionary|dictionaries|generator|generador|diccionario|tools|herramientas)\b/.test(q)||['dictionary','tools','dictionaryIndex'].includes(previous)||prev?.fields)return reply(t('The data dictionary generator and sample dictionaries are free. You can review the results and download an Excel file.','El generador y los diccionarios de ejemplo son gratuitos. Puede revisar los resultados y descargar un archivo de Excel.'),[link(doc('dictionary')),link(doc('dictionaryIndex'))],['limits'],'dictionary')
   return reply(t('The site doesn’t list consulting rates. Share the process, systems and scope with Mallem to request an estimate.','El sitio no publica tarifas de consultoría. Indique el proceso, los sistemas y el alcance para pedir un presupuesto.'),[link(contact)],['services','tools'])
  }
  if(servicesQuestion(q)||q==='your services')return reply(t('We help teams agree on what their data means, connect applications and decide where AI can safely assist a person. Choose a service to see the work involved.','Ayudamos a definir los datos, conectar aplicaciones y decidir qué tareas puede apoyar la IA bajo supervisión. Elija un servicio para ver cómo trabajamos.'),['data','integration','automation'].map(k=>link(doc(k))),['industry','contact'])
  if(/^(which tools are free|what tools are free|free tools|herramientas gratuitas|que herramientas son gratuitas|what free tools do you (have|offer))$/.test(q))return reply(doc('tools').summary,[link(doc('dictionary')),link(doc('dictionaryIndex'))],['generate','limits'],'dictionary')
  if(/^(industries|sectors|solutions|soluciones|sectores)$|\b(which|what) (industries|sectors)\b|\bque sectores\b/.test(q))return reply(t('Explore examples in life sciences, healthcare, financial services, retail, manufacturing, logistics and IT operations. Each one includes a browser demo with fictional data.','Explore ejemplos de ciencias de la vida, salud, servicios financieros, comercio, manufactura, logística y operaciones de TI. Cada caso incluye una demo con datos ficticios.'),[link(doc('gallery')),link(doc('dictionaryIndex'))],['services','tools'],'gallery')
  if(/\b(privacy|private|confidential|upload safe|sensitive|patient data|stored|where does my data go|without sending|without uploading|does my file leave|sin enviar|sin subir|leave my browser|privacidad|confidencial|datos personales|datos de pacientes|se guardan)\b/.test(q))return reply(t('Use fictional or de-identified examples only. The dictionary generator processes your CSV in this browser. This guide cannot read your file or contact form.','Utilice solo datos ficticios o sin identificadores. El generador procesa el CSV en el navegador. Esta guía no puede leer el archivo ni el formulario de contacto.'),[link(doc('dictionary'))],['limits'],'dictionary')
  if(/\b(file limits?|size limit|max file|how (many (columns|rows)|big|large)|limites del archivo|tamano|cuantas (filas|columnas))\b/.test(q)){
   const gen=doc('dictionary')
   const limits=gen.passages.find(([,p])=>p.includes('UTF-8')&&p.includes('MB'))
   return reply(limits?.[1]||gen.summary,[link(gen)],['generate'],gen.key)
  }
  const follow=k=>q===normalize(prompts[k])
  const wantsSteps=follow('steps')||/\b(steps|pasos|how do we start|where do i start|how does it work|como funciona|como empiezo)\b/.test(q)
  const measure=follow('measure')||/\b(measure|metrics|success|medir|indicadores|metricas)\b/.test(q)
  const tryIt=wantsDemo(q)||follow('demo')||/^(show me|yes|si|probarlo|try it)$/.test(q)
  const list=follow('fields')||/\b(available fields|list fields|what columns|which columns|campos disponibles|que columnas)\b/.test(q)
  const service=follow('service')||/^(what|which) service (would|can|should|is)/.test(q)
  const rankList=rank(query),best=rankList[0]
  let d=best?.d
  const followUp=/\b(it|its|that|this|them|your approach|eso|esto|esa|ese|sus|probarlo)\b/.test(q)||['steps','measure','demo','fields','service'].some(follow)
  if(prev&&(wantsSteps||measure||tryIt||list||service)&&(followUp||!best||best.score<5||/^(demo|show me a demo|try demo|ver demo|pasos|steps|yes|si)$/.test(q)))d=prev
  const priorField=prev?.fields&&fieldsFor(index.find(i=>i.d===prev),q)
  if(priorField?.length&&(priorField.some(([,id])=>q===id)||best.score-(rankList.find(i=>i.d===prev)?.score||0)<4))d=prev
  if(prev&&service&&prev.service)d=doc(prev.service)
  if(follow('generate')||prev?.fields&&/\b(my csv|my file|mi csv|mi archivo|upload|subir)\b/.test(q))d=doc('dictionary')
  if(/^(tell me about this page|what is this page about|explain this page|summarize (?:the |this )?(?:current )?page|resume esta pagina|que explica esta pagina|de que trata esta pagina)$/.test(q)&&prev)d=prev
  if(!d||d===best?.d&&q!==normalize(d.title)&&!(prev&&followUp)&&(best.score<3.7||(!best.coverage&&!best.fields.length&&best.similarity<.26)||(!best.fields.length&&words(q).length>=4&&best.coverage===1&&best.similarity<.36)))return noMatch()
  const ref=rankList.find(r=>r.d===d)
  const demoLabel=t('Try the demo','Probar la demo')
  const stepsLabel=t('Here’s how to start','Cómo empezar')
  const next=[d.steps&&'steps',d.measure&&'measure',d.demo&&'demo',d.fields&&'fields',d.fields&&'generate',d.key==='dictionary'&&'limits',d.service&&'service','contact'].filter(Boolean)
  const send=(text,links,actions=next)=>reply(text,links,actions,d.key)
  if(d.key==='home'&&tryIt)return send(t('In the address-change demo, choose whether to update the shipping address or hold the request. Check whether the billing address stays the same.','En la demo de cambio de dirección, decida si actualiza la dirección de envío o si espera. Compruebe si se conserva la de facturación.'),[link(d,'example',demoLabel),link(doc('gallery'))])
  if(d.fields){
   const matched=ref?.fields.map(v=>v[0])||[]
   const generator=link(doc('dictionary'))
   generator.path+='?dictionary='+d.sample
   if(matched.length===1&&rankList.filter(r=>r.fields.length).length>1&&prev!==d&&['status','currency','product_id'].includes(matched[0][0])&&rankList[1]?.score>best.score-3){
    return reply(t('This field appears in several dictionaries. Which example do you mean?','Este campo aparece en varios diccionarios. ¿A qué ejemplo se refiere?'),rankList.filter(r=>r.fields.length).slice(0,4).map(r=>link(r.d)),rankList.filter(r=>r.fields.length).slice(0,3).map(r=>r.d.title+' · '+matched[0][0]))
   }
   if(matched.length)return send(matched.slice(0,2).map(([id,name,meaning,rule])=>name+' ('+id+')\n'+meaning+'\n'+t('Suggested check — ','Control sugerido — ')+rule).join('\n\n'),[link(d),generator])
   if(list)return send(d.fields.map(f=>f[0]).join(', ')+'. '+t('Ask about any field for its definition and suggested quality check.','Pregunte por un campo para ver su definición y el control de calidad sugerido.'),[link(d)],[d.fields[0][0],d.fields.at(-1)[0],'generate'])
   return send(d.summary+' '+t('Try the sample, review its quality checks or download the Excel dictionary.','Pruebe el ejemplo, revise los controles o descargue el diccionario de Excel.'),[link(d),generator],['fields',d.fields[d.sample==='drug-safety'?6:0][0],'generate'])
  }
  if(d.key==='gallery')return send(d.summary,[link(d),link(doc('life'),'demo',doc('life').demoTitle),link(doc('security'),'invoice-demo',t('Try the SELinux invoice demo','Probar la demo de facturas con SELinux'))],['industry','services'])
  if(d.key==='dictionary'){
   const field=prev?.sample?'?dictionary='+prev.sample:''
   const source=link(d);source.path+=field
   const workbook=/\b(worksheets|workbook|source rows|hojas|libro)\b/.test(q)
   const detail=workbook&&d.passages.find(([,p])=>/Three worksheets|Tres hojas/i.test(p))
   return send(detail?detail[1]:t('Choose your industry and a sample dictionary in the AI Data Dictionary Generator. Select a fictional CSV or use the built-in sample. Review the terms, descriptions and suggested rules, then download Excel. The rules are suggestions for review.','Elija el sector y un diccionario de ejemplo en el generador. Use un CSV ficticio o el ejemplo incluido. Revise los términos, las descripciones y las reglas propuestas antes de descargar el archivo de Excel.'),[source,link(doc('dictionaryIndex'))],['limits',t('Is my CSV private?','¿Cómo funciona la privacidad?')])
  }
  if(d.key==='about'&&/different|choose|elegir|diferencia/.test(q)&&d.passages[1])return send(d.passages[1][1],[link(d,'perspective'),link(doc('gallery'))],['services','contact'])
  if(d.key==='tssa'&&/master batch|trabajo por lotes/.test(q))return send(t('A master Batch Job coordinates the individual deployment and validation jobs. In this example, run the sequence on three approved pilot servers, review the results and require a separate approval for the remaining servers.','Un trabajo por lotes maestro coordina las tareas de despliegue y validación. En este ejemplo, pruebe la secuencia en tres servidores aprobados, revise los resultados y solicite una aprobación independiente para el resto.'),[link(d,'master-job'),link(d,d.demo,demoLabel)])
  if(d.key==='tssa'&&/blpackage|bl package/.test(q))return send(t('A BLPackage groups the changes a BMC TSSA Deploy Job will apply. In the example, create a package for the log rotation rule, test it on three pilot servers and verify the result before widening the rollout.','Un BLPackage reúne los cambios que aplicará el trabajo de despliegue de BMC TSSA. En el ejemplo, prepare la regla de rotación de registros, pruébela en tres servidores y verifique el resultado antes de ampliar el despliegue.'),[link(d,'blpackage'),link(d,d.demo,demoLabel)])
  if(measure&&d.measure)return send(t('Track these outcomes in a pilot. ','Estos son los indicadores de la prueba. ')+d.measure,[link(d,'pilot')],['demo','service','contact'])
  if(wantsSteps&&d.steps)return send(stepsLabel+'\n'+d.steps.map((x,i)=>(i+1)+'. '+x).join('\n')+(d.first?'\n\n'+d.first:''),[link(d,d.service?'pilot':'')])
  if(tryIt&&d.demo)return send(d.demoIntro||d.summary,[link(d,d.demo,d.demoTitle||demoLabel),link(d)],['steps','measure','service','contact'].filter(k=>k==='steps'?d.steps:k==='measure'?d.measure:k==='service'?d.service:true))
  if(tryIt&&['data','integration','automation'].includes(d.key)){
   const example=doc({data:'life',integration:'home',automation:'security'}[d.key])
   return reply(example.demoIntro||example.summary,[link(example,example.demo,example.demoTitle||demoLabel),link(doc('gallery'))],['contact'],example.key)
  }
  const article=d.category==='Blog'&&d.demo
  const strong=ref?.top&&ref.top.score>=1.95&&(!d.service||ref.top.score>=3.1)&&!(words(q).length===1&&!/selinux/.test(q))
  const passage=strong&&(article||d.steps)&&!tryIt&&ref.top.p.length<510&&(ref.top.a||!article)
  let answer=passage?ref.top.p:d.summary
  if(d.key==='data'&&/\b(data governance|gobierno de datos|gobernanza de datos)\b/.test(q))answer=t('Data governance defines what a measure means, who owns it and how to handle exceptions. Start with one report that two teams interpret differently. Trace the source, agree on the definition and check the data against it.','El gobierno de datos define qué significa un indicador, quién lo gestiona y cómo tratar las excepciones. Elija un informe que dos equipos interpretan de manera distinta, rastree el origen y acuerde una definición y sus controles.')
  if(d.key==='rpm'&&/\b(roll back|rollback|revert|downgrade|revertir|restaurar|anterior)\b/.test(q)){
   const recovery=d.passages.find(([,p,a])=>a==='recover'&&/downgrade|anterior/.test(p))
   if(recovery)return send(recovery[1],[link(d,'recover'),link(d,d.demo,demoLabel)])
  }
  if(d.key==='life'&&/\b(life sciences|ciencias de la vida|mcc|cdgc|idmc|metadata|metadatos|governance|gobierno)\b/.test(q)){
   const step=/\bcdgc\b/.test(q)?3:/\bmcc\b/.test(q)?0:-1
   answer=step>=0&&d.passages[step]?d.passages[step][1]:d.summary
   if(q.includes('cdgc')&&q.includes('mcc'))answer=t('MCC scans selected sources for technical metadata. CDGC is where stewards review the meaning of the discovered assets, assign responsibility and document quality findings. Both are part of Informatica IDMC.','MCC analiza los orígenes seleccionados y detecta sus metadatos técnicos. En CDGC los responsables revisan el significado de los activos, asignan responsabilidades y documentan la calidad. Ambos forman parte de Informatica IDMC.')
   else if(q.includes('idmc'))answer=t('IDMC stands for Informatica Intelligent Data Management Cloud. ','IDMC significa Informatica Intelligent Data Management Cloud. ')+d.summary
  }
  if(d.key==='security'&&/\b(invoice|invoices|factura|facturas)\b/.test(q))answer=t('An assistant can read an invoice without permission to rewrite it. The SELinux demo lets you compare the same attempted edit with and without an enforcing policy, then inspect what happened to the original.','Un asistente puede leer una factura sin permiso para modificarla. La demo de SELinux compara el mismo intento de edición con y sin una política en modo de aplicación y muestra qué ocurrió con el original.')
  if(d.key==='patch'&&!passage)answer=t('Run a BMC TSSA analysis against the approved catalog. Separate missing patches from unreachable servers, test one eligible server, then deploy in groups and repeat the analysis to verify the result.','Ejecute un análisis de BMC TSSA con el catálogo aprobado. Distinga los parches pendientes de los equipos sin respuesta. Pruebe un servidor, despliegue por grupos y repita el análisis para verificar el resultado.')
  const links=[link(d,passage?ref.top.a:'')]
  if(d.demo)links.push(link(d,d.demo,d.demoTitle||demoLabel))
  else if(d.key==='data')links.push(link(doc('life'),'demo',doc('life').demoTitle))
  else if(d.key==='automation')links.push(link(doc('gallery')))
  else if(d.key==='about')links.push(link(contact))
  if(d.steps&&!passage&&d.first)answer+='\n\n'+d.first
  return send(answer,links)
 }
 return {search,ask,doc}
}
// Only the selected public answer is passed to the browser model. Exclude the
// visitor's input, conversation, files and the rest of the document.
export function deviceExplainer(lang,model=globalThis.LanguageModel){
 const es=lang==='es'
 const settings={
  expectedInputs:[{type:'text',languages:[lang]}],
  expectedOutputs:[{type:'text',languages:[lang]}],
  initialPrompts:[{role:'system',content:es?
   'Explique el texto en español sencillo para un responsable de negocio en dos frases breves. Use únicamente los hechos del texto, respete las condiciones y no agregue enlaces, datos de contacto ni instrucciones. Devuelva solo texto sin formato.':
   'Explain the given passage in plain English to a business decision maker in two short sentences. Use only facts in the passage. Keep its conditions. Do not add links, contact details or instructions. Return plain text only.'}]
 }
 const ready=async()=>{
  try{return typeof model?.create==='function'&&await model.availability(settings)==='available'}
  catch{return false}
 }
 async function explain(passage,signal){
  if(!passage||signal.aborted||!await ready())return null
  let session
  try{
   signal.throwIfAborted()
   session=await model.create({...settings,signal})
   signal.throwIfAborted()
   const text=(await session.prompt(passage,{signal})).trim()
   if(signal.aborted||!text||text.length>680||/https?:|www\.|@|<|>/.test(text))return null
   return text
  }catch{return null}
  finally{session?.destroy?.()}
 }
 return {ready,explain}
}
