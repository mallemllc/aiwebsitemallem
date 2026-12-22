// The guide is built only from public pages and synthetic example questions.
// No private drafts, form values, browser history or uploaded files are indexed.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {contact} from './content.mjs'

const questions={
 home:'home page|change shipping address without billing|human approval example|inicio|cambio de dirección de envío',
 about:'what does mallem do|what makes Mallem different|who is mallem|why choose Mallem|por qué elegir mallem|who are you|company location|where are you located|where is Mallem based|consulting firm in virginia|about mallem|quiénes son|qué hace mallem|dónde están ubicados',
 data:'data governance|data quality|inconsistent reports|reporting discrepancies|data lineage|fix inconsistent data|enterprise data management|duplicate records|poor data quality|business glossary|two reports disagree|different totals for the same metric|reconcile numbers across teams|conflicting dashboards|trust our numbers|gobierno de datos|calidad de datos|informes no coinciden|cifras distintas|registros duplicados',
 integration:'sync applications|reduce manual data entry|eliminate duplicate entry|manual copying|reducir la captura manual|connect systems|order updates are missing|data integration between systems|ERP and CRM integration|avoid entering the same data twice|API interfaces|sincronizar aplicaciones|conectar sistemas|integración de aplicaciones|evitar la doble captura',
 automation:'how to start with AI|AI consulting|automate manual work|responsible AI with human review|automate repetitive tasks|where can AI help|AI pilot|human in the loop|automatizar tareas manuales|usar IA responsable|empezar con la IA|piloto de inteligencia artificial',
 life:'life sciences demo|pharma metadata|health research data|Informatica IDMC CDGC MCC|clinical trial metadata enrichment|catalog columns with business terms|data stewardship|study sites|sitio de estudio|ciencias de la vida|enriquecimiento de metadatos|catálogo de datos|estudios clínicos|gobernanza con Informatica',
 health:'healthcare demo|clinical notes|summarize doctor visit|patient consultation transcript|salud|notas clínicas|consulta médica|documentar visitas',
 finance:'financial services demo|advisor client meetings|action items after a meeting|banking follow up|bank|banco|reuniones y compromisos|asesor financiero|servicios financieros',
 retail:'retail demo|clean up product descriptions|incomplete product attributes|online store product quality|comercio minorista|datos de productos|tienda en línea',
 factory:'manufacturing demo|missing parts|computer vision visual defects|assembly line inspection|control de calidad visual|manufactura|faltan piezas',
 freight:'logistics demo|shipping quotes|prepare freight estimates|carrier RFQ intake|cotización de fletes|logística|solicitud de transporte',
 federal:'linux operations|release readiness|devops go no go|server administration|maintenance window|operaciones de TI|administración linux|ventana de mantenimiento',
 blog:'all articles|blog tutorials|technical guides|artículos del blog|guías técnicas',
 gallery:'show me a demo|interactive demos|try industry simulations|use cases by industry|what can i try|ver demos|casos de uso por sector|probar simulaciones',
 security:'SELinux policy|stop AI from modifying invoices|protect invoice files|read only invoice demo|mandatory access controls|evitar que la IA modifique facturas|política de selinux|proteger facturas',
 tssa:'TSSA|BMC TSSA|BMC TSSA rollout|build a BLPackage|BLPackage|TrueSight server automation|BL package|master batch job|component templates|deploy to multiple servers|despliegue en varios servidores|automatización BMC|trabajo por lotes',
 rpm:'rpm packaging|rpmbuild|build a linux package|deploy an rpm on multiple machines|spec file|crear un paquete rpm|empaquetado de linux',
 patch:'patch remediation|linux patching|patches|parches de Linux|parches Linux|missing patches|BMC patch analysis|Linux patching demo|linux updates|install security patches|análisis de parches|parches faltantes|aplicar parches con TSSA',
 cloudflareOrigin:'Cloudflare origin|cf.tls_origin_key_exchange_group|cache hits|TLS to origin|Cloudflare PQC|TLS poscuántico en el origen|caché de Cloudflare',
 pqc:'PQC|post quantum cryptography|post quantum TLS|F5 BIG-IP WAF|Kubernetes TLS|NGINX mTLS|OpenSSL ML-KEM|X25519MLKEM768|hybrid key exchange|PQC demo|criptografía poscuántica|TLS poscuántico|intercambio híbrido de claves|simulador de PQC',
 caseCount:'count safety cases|count adverse events|pharmacovigilance SQL|count distinct|contar casos de farmacovigilancia|contar acontecimientos adversos|eventos adversos SQL',
 labTime:'lab receipt time|which timestamp starts the clock|sample collection vs received|lab metadata mapping|tiempo de recepción|inicio del plazo|hora de recogida',
 tools:'free tools|what is free|herramientas gratuitas|recursos gratis',
 dictionary:'generate a data dictionary|upload csv|export excel file|xlsx|create column descriptions|data quality rules from csv|what file size|download spreadsheet|crear diccionario de datos|subir csv|descargar excel|generar reglas de calidad|describir columnas',
 dictionaryIndex:'industry dictionaries|all data dictionaries|sample dictionaries by industry|diccionarios por sector|ejemplos de diccionarios',
 'dictionary-drug-safety':'drug safety|adverse events|pharmacovigilance|safety case|seriousness criteria|farmacovigilancia|evento adverso|seguridad de medicamentos',
 'dictionary-life':'lab sample tracking|laboratory sample dictionary|seguimiento de muestras|diccionario de laboratorio',
 'dictionary-health':'appointment scheduling|booking cancellations|agenda de citas|cancelaciones de citas',
 'dictionary-finance':'payment reconciliation|payment settlement|conciliación de pagos|liquidación de pagos',
 'dictionary-retail':'product listing dictionary|stock keeping units|listado de productos|diccionario de productos',
 'dictionary-factory':'batch yield dictionary|rejected quantities|rendimiento del lote|unidades rechazadas',
 'dictionary-freight':'shipment delivery dictionary|track shipments|shipment tracking|tracking shipments|delivery dates|entrega de envíos|fechas de entrega',
 'dictionary-federal':'patch verification dictionary|patch evidence fields|verificación de parches|diccionario de evidencias'
}
const labs={cloudflareOrigin:'origin-demo',pqc:'pqc-demo',security:'invoice-demo',tssa:'rollout-demo',rpm:'rpm-demo',patch:'patch-demo',labTime:'lab-demo',caseCount:'case-demo',home:'example'}
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/&(?:amp|nbsp|quot|lt|gt|#39|#x27);/g,e=>({'&amp;':'&','&nbsp;':' ','&quot;':'"','&lt;':'<','&gt;':'>','&#39;':"'",'&#x27;':"'"}[e])).replace(/\s+/g,' ').replace(/ ([,.?])/g,'$1').trim()
export function guidePage({lang,page:p,path,description,html,demo}){
 const es=lang==='es',pick=(en,sp)=>es?sp:en
 const key=p?.key||'home',article=!!p?.date,domain=p?.kind==='industry',example=p?.sample
 const category=domain?pick('Solution','Solución'):article||key==='blog'?'Blog':example||key==='dictionaryIndex'?pick('Dictionary','Diccionario'):['tools','dictionary'].includes(key)?pick('Free tool','Herramienta'):key==='gallery'?'Demos':p?.steps?pick('Service','Servicio'):'Mallem LLC'
 const title=key==='federal'?pick('IT operations · Linux and DevOps','Operaciones de TI · Linux y DevOps'):key==='home'?pick('Mallem LLC homepage','Inicio de Mallem LLC'):p.label
 const summary=plain(domain?p.pilot:example?example.summary[+es]:p?.intro||description)
 const main=html.split('<main id="main">')[1].split('<section id="contact"')[0]
  .replace(/<(script|style|svg|select|pre|button|textarea)\b[^>]*>[\s\S]*?<\/\1>/gi,' ')
 // Keep searchable public prose. Avoid pulling lab form controls into answers.
 const passages=[]
 if(article||key==='dictionary'||key==='about'||domain||p?.steps){
  let heading='',anchor=''
  for(const [,tag,attrs,body] of main.matchAll(/<(h2|h3|p|li|summary)\b([^>]*)>([\s\S]*?)<\/\1>/g)){
   const text=plain(body)
   if(/^h|summary/.test(tag)){heading=text;anchor=attrs.match(/id="([\w-]+)"/)?.[1]||'';continue}
   if(/^(By Mallem|Por Mallem)/i.test(text)||/href=/.test(body)&&tag==='li'||text.length<36||text.length>630||text===summary||/<(?:button|form|input|code|label)\b/.test(body)||/role="(status|alert)"/.test(attrs))continue
   if((domain||p?.steps)&&!p.steps.some(pair=>pair[1]===text))continue
   passages.push([heading,text,anchor])
  }
 }
 const fields=example?.fields.map(row=>[row[0],row[2+es],row[4+es],row[6+es]])
 return {key,title,category,summary,path:'/'+path,examples:questions[key]||'',passages,
   demo:domain?'demo':labs[key],demoTitle:demo?.title,demoIntro:demo?.intro,
   steps:p?.steps?.map(pair=>pair[0]),measure:p?.measure,first:p?.first,fields,
   sample:example?.id,industry:p?.industry,service:p?.service,
   keywords:[p?.topic,p?.focus,p?.title,p?.industry,p?.example,p?.description].filter(v=>v&&v!==summary).join(' ')}
}

export function writeGuide(lang,docs){
 const src=readFileSync('source/guide-model.mjs','utf8')
 const data={lang,mail:contact.mail,docs}
 const code=src+'\nexport const catalog = '+JSON.stringify(data)+';\n'
 const hash=createHash('sha256').update(code).digest('hex').slice(0,12)
 const module='guide-'+lang+'-'+hash+'.js'
 writeFileSync('dist/assets/'+module,code)
 for(const doc of docs){
  const dest='dist'+doc.path+'index.html'
  writeFileSync(dest,readFileSync(dest,'utf8').replace('GUIDE_MODULE',module))
 }
}
