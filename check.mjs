import './check-pqc.mjs'
import './check-guide.mjs'
import {blogPages} from './source/article.mjs'
import {snapshot} from './indexnow.mjs'
import {industryTools} from './source/industry-dictionaries.mjs'
import './check-industry-dictionaries.mjs'
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
import './check-demos.mjs'
import './check-invoice.mjs'
import './check-tssa.mjs'
import './check-rpm.mjs'
import './check-patch.mjs'
import './check-lab.mjs'
import './check-csv.mjs'
import './check-dictionary.mjs'
import {contact} from './source/content.mjs'
import {services} from './source/services.mjs'
import {industries} from './source/industries.mjs'
const root=new URL('dist/',import.meta.url)
const read=url=>readFileSync(url,'utf8')
const keys=list=>list.map(o=>o.key)
for(const group of [industries,services]) assert.deepEqual(keys(group.en),keys(group.es))
assert.equal(new Set([...keys(industries.en),...keys(services.en)]).size,industries.en.length+services.en.length)
const seen=new Set()
function alternateToolPath(lang,key){
 const alt=lang==='es'?'en':'es'
 return (alt==='en'?'free-tools/':'herramientas-gratuitas/')+industryTools(alt).find(x=>x.key===key).slug+'/'
}
function validate(file,lang,item){
 const html=read(file)
 const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
 assert.equal(ids.length,new Set(ids).size,'Duplicate ID in '+file)
 for(const [,ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
   if(/^(https:|mailto:)/.test(ref)) continue
   const target=new URL(ref,file)
   if(target.pathname.endsWith('/'))target.pathname+='index.html'
   assert.ok(existsSync(target),'Missing file '+target)
   if(target.hash) assert.ok(read(target).includes(' id="'+target.hash.slice(1)+'"'),'Broken anchor '+target)
 }
 const canonical=contact.site+file.href.slice(root.href.length).replace(/index.html$/,'')
 assert.ok(html.includes('rel="canonical" href="'+canonical+'"'))
 assert.ok(!seen.has(canonical))
 seen.add(canonical)
 assert.equal(html.match(/<h1>/g)?.length,1)
 assert.match(html,/<title>[^<]+<\/title>/)
 assert.ok(html.includes('<html lang="'+lang+'"'))
 assert.ok(html.includes('mailto:'+contact.mail))
 assert.doesNotMatch(html,/Lorem ipsum|undefined|YOUR_SERVICE_ID|\[object Object\]/)
 assert.ok(html.includes('#solutions">') && html.includes('#services">'))
 const solution=item?.kind==='industry'
 assert.ok(html.includes('demos/index.html'))
 const topics=solution?[item,...services[lang]]:services[lang]
 assert.deepEqual([...html.slice(html.indexOf('<form id="inquiry"')).matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),keys(topics))
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
 assert.ok(html.includes((lang==='es'?'herramientas-gratuitas':'free-tools')+(item?.kind==='caseCount'?'/"':'/index.html')))
 const aboutPath=lang==='es'?'es/empresa/':'about/'
 const companyLink=html.match(/<nav [^>]*>.*?<a href="([^"]+)"(?: aria-current="page")?>(?:About|Empresa)<\/a>/)?.[1]
 assert.ok(companyLink,'Missing About link on '+file)
 assert.equal(new URL(companyLink,file).href,new URL(aboutPath+(item?.kind==='caseCount'?'':'index.html'),root).href)
 if(item?.kind==='about'){
   const other=lang==='es'?'about/':'es/empresa/'
   assert.equal(schema['@type'],'AboutPage')
   assert.equal(schema.url,canonical)
   assert.equal(schema.mainEntity.name,'Mallem LLC')
   assert.equal(schema.mainEntity.address.addressLocality,'Ashburn')
   assert.ok(html.includes('href="'+contact.site+other+'"'))
   assert.ok(html.includes(other+'index.html" lang='))
   assert.ok(html.includes('aria-current="page">'+(lang==='es'?'Empresa':'About')))
   assert.ok(html.includes('assets/daybreak.webp') && html.includes('assets/about.js'))
   assert.ok(html.includes('#lab-demo"') && html.includes('#patch-demo"') && html.includes('href="#handoff"'))
   assert.doesNotMatch(html,/federal/i)
   assert.equal(html.match(/class="ab-metric"/g)?.length,3)
   assert.ok(html.includes(lang==='es'?'Qué medir':'What to measure'))
   for(const id of ['note-0','note-1','note-2'])assert.ok(ids.includes(id) && html.includes('aria-controls="'+id+'"'))
   assert.equal(html.match(/aria-pressed="true"/g)?.length,1)
   return html
 }
 if(['tools','dictionary','dictionaryIndex','dictionaryEntry'].includes(item?.kind)){
   assert.equal(schema.url,canonical)
   assert.match(html,/<option value="data" data-prompt="[^"]+" selected>/)
   assert.equal(schema['@type'],['tools','dictionaryIndex'].includes(item.kind)?'CollectionPage':'WebApplication')
   if(item.kind==='dictionary'){
     assert.equal(schema.offers.price,0)
     const catalog=JSON.parse(html.match(/id="ft-catalog">(.+?)<\/script>/)[1])
     assert.equal(new Set(catalog.map(d=>d.industryId)).size,7)
     assert.equal(catalog.length,8)
     for(const d of catalog)assert.ok(existsSync(new URL(d.href,file)))
     for(const id of ['ft-catalog','ft-industry','ft-topic','ft-coverage','ft-file','ft-choose','ft-sample','ft-results','ft-save','ft-reset','ft-row'])assert.ok(ids.includes(id))
     for(const asset of ['dictionary-model.js','dictionary-xlsx.js','dictionary.js','csv-review.js'])assert.ok(html.includes(asset+'?v='))
   }else if(item.kind==='dictionaryEntry'){
     assert.equal(schema.offers.price,0)
     for(const id of ['dd-dataset','dd-xlsx','dd-csv','dd-sample','dd-find','dd-fix','dd-value'])assert.ok(ids.includes(id))
     assert.ok(html.includes('industry-dictionaries.js?v='))
     assert.ok(html.includes('?dictionary='+item.sample.id+'"'))
     assert.deepEqual(JSON.parse(html.match(/id="dd-dataset">(.+?)<\/script>/)[1]),item.sample)
     assert.ok(html.includes('href="'+contact.site+(lang==='es'?'':'es/')+alternateToolPath(lang,item.key)+'"'))
     if(item.sample.id==='drug-safety'){
       assert.ok(html.includes('ICH E2B(R3)')&&html.includes('HOSPITALIZATION'))
       assert.ok(html.includes(lang==='es'?'contar-casos-farmacovigilancia-sql/':'count-safety-cases-adverse-events-sql/'))
     }
   }else{
     assert.equal(schema.hasPart.length,item.kind==='tools'?2:8)
     for(const p of schema.hasPart)assert.ok(html.includes(p.url.replace(contact.site,'')+'index.html'))
   }
   return html
 }
 if(item && blogPages(lang).some(post=>post.kind===item.kind)){
   const story=item.kind!=='blog'
   assert.equal(schema['@type'],story?'BlogPosting':'Blog')
   assert.equal(schema.url,canonical)
   assert.doesNotMatch(html,/noindex|nofollow|class="proof"|chatgpt\.site/)
   if(['blog','security'].includes(item.kind))assert.ok(html.includes('#invoice-demo"'))
   if(['blog','tssa'].includes(item.kind))assert.ok(html.includes('#rollout-demo"'))
   if(story){
     assert.equal(schema.datePublished,item.date)
     assert.ok(html.includes('datetime="'+item.date+'"'))
   }else{
     for(const post of blogPages(lang).filter(p=>p.date)){
       assert.ok(html.includes('datetime="'+post.date+'"'))
       assert.ok(html.includes('/blog/'+post.slug+'/'),'Missing blog link for '+post.slug)
     }
   }
   if(['blog','rpm'].includes(item.kind))assert.ok(html.includes('#rpm-demo"'))
   if(['blog','patch'].includes(item.kind))assert.ok(html.includes('#patch-demo"'))
   if(['blog','labTime'].includes(item.kind))assert.ok(html.includes('#lab-demo"'))
   if(['blog','caseCount'].includes(item.kind))assert.ok(html.includes('#case-demo"'))
   if(['blog','pqc'].includes(item.kind))assert.ok(html.includes('#pqc-demo"'))
   if(item.kind==='pqc'){
     for(const id of ['pqc-demo','pqc-lab','pqc-hop0','pqc-hop1','pqc-hop2','pqc-mtls','pqc-reset','pqc-proof','pqc-sources'])assert.ok(ids.includes(id))
     for(const part of ['pqc.css?v=','pqc.js?v=','proxy_ssl_verify on;','X25519MLKEM768','ssl_verify_client on;','targetPort: 8443','rfc10024.html'])assert.ok(html.includes(part))
     assert.match(html,/<option value="integration" data-prompt="[^"]+" selected>/)
     assert.doesNotMatch(html,/Private draft|Private editorial note|Borrador|Nota editorial privada/)
   }else if(item.kind==='caseCount'){
     for(const id of ['case-demo','count-sql','verify','recover','sources'])assert.ok(ids.includes(id))
     for(const text of ['case-count.css?v=','case-count.js?v=','COUNT(DISTINCT case_id)','?dictionary=drug-safety','ICH E2B(R3)','postgresql.org/docs/'])assert.ok(html.includes(text))
     assert.equal(schema.datePublished,'2026-12-21')
     assert.match(html,/<option value="data" data-prompt="[^"]+" selected>/)
     assert.equal(html.match(/data-scenario=/g)?.length,3)
   }else if(item.kind==='labTime'){
     for(const id of ['lab-demo','decision','idmc','verify','recover','lab-labels'])assert.ok(ids.includes(id))
     for(const v of ['lab-time.js?v=','lab-time.css?v=','data-lab-time','SAMPLE_TS','Metadata Command Center','Cloud Data Governance and Catalog','Curation Center'])assert.ok(html.includes(v))
     assert.doesNotMatch(html,/Private draft|Private review record|Borrador privado|Registro privado|Browser verification pending|Demo test status|Pruebas superadas|Unpublished/)
     assert.equal(html.match(/https:\/\/docs\.informatica\.com/g)?.length,4)
     assert.equal(html.match(/name="lab-term"/g)?.length,2)
     assert.equal(schema.datePublished,'2026-12-20')
     assert.match(html,/<option value="data" data-prompt="[^"]+" selected>/)
     assert.ok(html.includes(lang==='es'?'83,3 %':'83.3%'))
   }else if(item.kind==='patch'){
     for(const id of ['patch-demo','patch-next','patch-reset','patch-csv','patch-scope','patch-fail','catalog','analysis','results','remediation','verification'])assert.ok(ids.includes(id))
     for(const v of ['patch.js','patch.css','PJ_Orders_RHEL9_Review','Remediate All Servers','dnf updateinfo list updates security','uname -r'])assert.ok(html.includes(v))
     assert.equal(schema.datePublished,'2026-12-20')
     assert.ok(html.includes('value="automation"'))
   }else if(item.kind==='rpm'){
     for(const id of ['rpm-demo','rpm-next','rpm-backout','rpm-reset','rpm-csv','command','spec','build','sign','deploy','recover'])assert.ok(ids.includes(id))
     for(const v of ['rpm.js','rpm.css','orders-logcheck-1.0.0-1.noarch.rpm','DJ_Orders_Logcheck','BJ_Orders_Logcheck','Mallem-RPM-Lab.zip','rpmkeys --checksig','rpmbuild -ba'])assert.ok(html.includes(v))
     assert.equal(html.match(/data-copy-rpm/g)?.length,6)
     assert.equal(schema.datePublished,'2026-12-20')
     assert.ok(html.includes('value="automation"'))
   }else if(item.kind==='tssa'){
     for(const id of ['rollout-demo','fleet-next','fleet-reset','fleet-export','pilot-error','master-job','template','blpackage'])assert.ok(ids.includes(id))
     for(const text of ['tssa.js','tssa.css','BJ_Orders_Master','BLP_Orders_Logrotate_v1','CT_Orders_Logs'])assert.ok(html.includes(text))
     assert.equal(schema.datePublished,'2026-12-20')
     assert.ok(html.includes('value="automation"'))
   }else if(item.kind==='security'){
     assert.equal(html.match(/<details /g)?.length,6)
     for(const id of ['invoice-demo','inv-request','invoice-form','inv-write','inv-access']) assert.ok(ids.includes(id))
     assert.equal(html.match(/class="inv-copy"/g)?.length,2)
     assert.deepEqual(JSON.parse(html.match(/id="inv-access">(.+?)<\/script>/)[1]),JSON.parse(readFileSync('source/invoice-decisions.json','utf8')))
     assert.ok(html.includes('invoice.js')&&html.includes('invoice.css'))
     assert.equal(html.match(/class="deny"/g)?.length,3)
     assert.ok(ids.includes('sources'))
     assert.ok(html.includes('value="automation"'))
     assert.equal(schema.datePublished,'2026-12-20')
   }
   return html
 }
 if(item?.kind==='gallery'){
   assert.ok(html.includes('#pqc-demo"'))
   assert.ok(html.includes('#case-demo"'))
   assert.ok(html.includes('#lab-demo"'))
   assert.ok(html.includes('#patch-demo"'))
   assert.ok(html.includes('#rpm-demo"'))
   assert.ok(html.includes('#rollout-demo"'))
   assert.ok(html.includes('#invoice-demo"'))
   assert.equal(schema['@type'],'CollectionPage')
   assert.equal(schema.mainEntity.itemListElement.length,7)
   assert.equal(html.match(/index.html#demo"/g)?.length,7)
 }else if(item){
   assert.equal(schema.url,canonical)
   assert.ok(html.includes('value="'+item.key+'" data-prompt="'+item.prompt+'" selected>'))
   const other=lang==='en'?'es':'en'
   const alt=(solution?industries:services)[other].find(o=>o.key===item.key)
   assert.ok(html.includes(alt.slug+'/index.html'))
   assert.equal(item.steps.length,item.key==='federal'?5:item.key==='life'?4:3)
   for(const [heading] of item.steps) assert.ok(html.includes(heading))
   if(solution){
     assert.ok(ids.includes('demo'))
     assert.ok(html.includes('data-kind="'+item.key+'"'))
     assert.ok(html.includes('demo-core.js')&&html.includes(item.key==='life'?'governance.js':'demo-ui.js'))
     if(item.key==='life'){
       assert.ok(html.includes('#lab-demo"'))
       assert.ok(html.includes('governance.css'))
       for(const asset of ['gov-upload','gov-file','csv-review.js','life-sciences-sample.csv'])assert.ok(html.includes(asset),asset)
       for(const term of ['Informatica IDMC','CDGC','MCC','STUDY_SITES','SITE_ID','PRODUCT_MASTER','STUDY_REGISTRY','gov-owner']) assert.ok(html.includes(term),term)
       assert.doesNotMatch(html,/Forecast inventory|Run forecast|Prever el inventario/)
       assert.ok(html.includes(item.focus))
     }
     assert.equal(html.match(/<option value="[012]"/g)?.length,3)
     assert.equal(schema.citation,item.url)
     assert.equal(schema['@type'],'WebPage')
     if(item.key==='federal'){
       assert.equal(item.sector,'Federal')
       assert.equal(item.org,undefined)
       assert.ok(!('citation' in schema))
       assert.ok(html.includes(lang==='es'?'Experiencia en el sector federal':'Federal experience'))
       for(const term of ['BMC','TSSA','NSH','RPM','SELinux','Linux','DevOps'])assert.ok(html.includes(term))
       assert.ok(html.includes(item.approach)&&html.includes(item.scope))
       assert.doesNotMatch(html,/Sort service requests|Clasificar solicitudes|Suggest a team|lab-team/)
       assert.doesNotMatch(html,/<a [^>]*href="https?:/)
     } else assert.ok(html.includes('href="'+item.url+'"'))
     assert.ok(html.includes(item.pilot) && html.includes(item.measure))
     assert.ok(html.includes(services[lang].find(o=>o.key===item.service).slug+'/index.html'))
   } else {
     assert.equal(schema['@type'],'Service')
     assert.equal(schema.provider.email,contact.mail)
     assert.equal(html.match(/<dt>/g)?.length,3)
     for(const related of industries[lang].filter(o=>o.service===item.key)) assert.ok(html.includes(related.slug+'/index.html'))
   }
 } else {
   assert.equal(schema.hasOfferCatalog.itemListElement.length,services[lang].length)
   for(const key of ['example','services','solutions','approach']) assert.ok(ids.includes(key))
   for(const name of ['data-approve','data-hold','data-reset','data-result']) assert.ok(html.includes(name))
   assert.equal(html.match(/role="tab"/g)?.length,7)
   assert.equal(html.match(/data-case=/g)?.length,7)
   assert.equal(new Set(industries[lang].filter(o=>o.url).map(o=>o.url)).size,6)
   for(const name of ['hm-field','hm-definitions','hm-offers','tool-title','hm-sample'])assert.ok(ids.includes(name))
   for(const asset of ['city-at-dawn.webp','daybreak.webp','home.js','home.css','about.css'])assert.ok(html.includes('assets/'+asset))
   const options=html.match(/<select id="hm-field" disabled>(.*?)<\/select>/)[1]
   const fields=industryTools(lang).find(x=>x.sample?.id==='drug-safety').sample.fields
   assert.equal(options.match(/<option/g).length,fields.length)
   for(const row of fields){
    assert.ok(options.includes('>'+row[0]+'</option>'))
    for(const col of [2,4,6])assert.ok(html.includes(row[col+(lang==='es'?1:0)]))
   }
   assert.ok(html.includes('<option selected>case_id</option>'))
   assert.equal(html.match(/#demo"/g)?.length,7)
   assert.equal(html.match(/<details>/g)?.length,6)
   assert.doesNotMatch(html.replace(/<[^>]*>/g,' '),/federal|deloitte/i)
   const aboutSection=html.match(/<section id="about"[^>]*>([\s\S]*?)<\/section>/)?.[1]
   assert.ok(aboutSection?.includes('Ashburn, Virginia'))
   assert.doesNotMatch(aboutSection,/federal/i)
   for(const o of industries[lang]){
     assert.ok(ids.includes('tab-'+o.key) && ids.includes('panel-'+o.key))
     if(o.url) assert.ok(html.includes('href="'+o.url+'"'))
     assert.ok(html.includes(o.measure))
     const label=o.key==='federal'?(lang==='en'?'IT operations · Linux and DevOps':'Operaciones de TI · Linux y DevOps'):o.label
     assert.ok(html.includes('data-label="'+label+'"'))
   }
 }
 return html
}
for(const lang of ['en','es']){
 const es=lang==='es',path=es?'es/':''
 const hub=path+(es?'herramientas-gratuitas/':'free-tools/')
 validate(new URL(hub+'index.html',root),lang,{kind:'tools'})
 for(const item of industryTools(lang))validate(new URL(hub+item.slug+'/index.html',root),lang,item)
 validate(new URL(hub+(es?'generador-diccionario-de-datos-ia':'ai-data-dictionary-generator')+'/index.html',root),lang,{kind:'dictionary'})
 const posts=blogPages(lang)
 for(const kind of ['blog','security','tssa','rpm','patch','labTime','caseCount','pqc']){
   assert.ok(posts.some(post=>post.kind===kind),'Missing blog entry '+kind)
 }
 for(const post of posts){
   validate(new URL(path+'blog/'+(post.slug?post.slug+'/':'')+'index.html',root),lang,post)
 }
 validate(new URL(path+'demos/index.html',root),lang,{kind:'gallery'})
 validate(new URL(path+(es?'empresa/':'about/')+'index.html',root),lang,{kind:'about'})
 const index=validate(new URL(path+'index.html',root),lang)
 assert.ok(index.includes('id="about"') && index.includes((es?'empresa/':'about/')+'index.html"'))
 for(const item of [...services[lang],...industries[lang]]){
   const solution=item.kind==='industry'
   const dir=solution?(es?'soluciones/':'solutions/'):(es?'servicios/':'services/')
   const file=new URL(path+dir+item.slug+'/index.html',root)
   validate(file,lang,item)
   assert.ok(index.includes(dir+item.slug+'/index.html'))
   if(!solution && item.previous){
     for(const slug of [item.slug,item.previous]){
       const alias=new URL(path+(es?'soluciones/':'solutions/')+slug+'/index.html',root)
       const html=read(alias)
       assert.ok(html.includes('content="noindex"'))
       assert.equal(new URL(html.match(/<a href="([^"]+)"/)[1],alias).href,file.href)
     }
   }
 }
 console.log(lang+' verified homepage, About, 7 sectors, 6 external examples, 1 Federal maintenance demo, '+services[lang].length+' services, redirects and inquiry topics')
}
// Verify the exact URL set in both languages, without freezing the page count.
const {pages}=snapshot('dist')
assert.deepEqual(new Set(pages.keys()),seen)
console.log('Sitemap matches all '+pages.size+' public pages.')
for(const file of ['check.html','tablet.html']) assert.ok(!existsSync(new URL(file,root)))

const redirects=read(new URL('_redirects',root))
for(const oldPath of ['/home','/home/']) assert.ok(redirects.split('\n').includes(oldPath+' / 301'))
assert.ok(read(new URL('_headers',root)).includes('filename="life-sciences-sample.csv"'))
assert.ok(read(new URL('404.html',root)).includes('href="/demos/"'))
assert.ok(!existsSync(new URL('breakpoints.html',root)))
console.log('Checked legacy homepage redirects, download headers and error page.')
