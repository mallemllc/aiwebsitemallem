import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createGuide,deviceExplainer} from './source/guide-model.mjs'
const read=f=>readFileSync('dist/'+f,'utf8')
const site=read('sitemap.xml')
const all=[...site.matchAll(/<loc>https:\/\/mallemreseau\.com(\/[^<]*)<\/loc>/g)].map(m=>m[1])
for(const lang of ['en','es']){
 const es=lang==='es'
 const paths=all.filter(p=>p.startsWith('/es/')===es)
 const page=read(paths[0]+'index.html')
 const file=page.match(/data-module="(?:\.\.\/)*assets\/(guide-\w+-\w+.js)"/)[1]
 const data=JSON.parse(read('assets/'+file).split('export const catalog = ')[1].slice(0,-2))
 assert.equal(data.lang,lang)
 assert.deepEqual(data.docs.map(d=>d.path),paths)
 const {ask,search}=createGuide(data)
 let fields=0
 function checkLinks(links){
  for(const {path} of links){
   if(path==='#contact')continue
   const url=new URL(path,'https://mallemreseau.com')
   assert(paths.includes(url.pathname),path)
   if(url.hash)assert(read(url.pathname+'index.html').includes('id="'+url.hash.slice(1)+'"'),path)
  }
 }
 for(const d of data.docs){
  const html=read(d.path+'index.html')
  assert(html.includes('assets/'+file+'" data-page="'+d.key+'"'))
  assert(html.includes('data-guide="search"')&&html.includes('data-guide="ask"'))
  assert(html.includes('guide.css?v=')&&html.includes('guide.js?v='))
  assert.equal(search(d.title)[0]?.key,d.key,d.title)
  if(d.demo)checkLinks([{path:d.path+'#'+d.demo}])
  const result=ask(d.title)
  assert.equal(result.key,d.key==='tools'?'dictionary':d.key,d.title)
  checkLinks(result.links)
  for(const prompt of result.next){
   const next=ask(prompt,result.key)
   assert.doesNotMatch(next.text,/couldn’t find|No encontré/,d.key+' / '+prompt)
   checkLinks(next.links)
  }
  for(const [field,,meaning,rule] of d.fields||[]){
   const reply=ask(field,d.key)
   assert.equal(reply.key,d.key,field)
   assert(reply.text.includes(meaning)&&reply.text.includes(rule),field)
   checkLinks(reply.links)
   fields++
  }
 }
 assert.equal(fields,64)
 const countQuery=es?'¿Cómo contar casos de farmacovigilancia con SQL?':'How do I count safety cases in SQL?'
 assert.equal(search(countQuery)[0].key,'caseCount')
 const countReply=ask(countQuery)
 assert.equal(countReply.key,'caseCount')
 assert(countReply.text.includes('COUNT(DISTINCT case_id)'),countReply.text)
 checkLinks(countReply.links)

 for(const q of es?['¿Qué hace Mallem?','¿Qué servicios ofrecen?']:['What does Mallem LLC do?','What can you do for me?','Which services does Mallem provide?']){
  assert.equal(ask(q).links.length,3,q)
  assert.ok(search(q)[0].path.endsWith('#services'))
 }
 assert.equal(ask(es?'¿Qué es un diccionario de datos?':'What is a data dictionary?').key,'dictionary')
 assert.equal(ask(es?'¿Qué es TSSA?':'What is BMC TSSA?').key,'tssa')
 assert.equal(ask(es?'¿Por qué elegir Mallem?':'What makes Mallem different?').key,'about')
 checkLinks(ask('what makes mallem different').links)
 assert.equal(ask(es?'reducir la captura manual':'My team wants to reduce manual data entry').key,'integration')
 const pairs=es?[
  ['farmacovigilancia','dictionary-drug-safety'],['necesito conectar sistemas','integration'],['informes no coinciden','data'],['gobierno de datos','data'],
  ['¿Cómo creo un diccionario de datos a partir de un CSV?','dictionary'],['análisis de parches','patch'],['probar una demo de parches de Linux','patch'],['ciencias de la vida','life'],['facturas selinux','security'],['Cómo usar CDGC','life']
 ]:[
  ['how to build a BLPackage','tssa'],['pharmacovigilance','dictionary-drug-safety'],['we have two reports with different totals','data'],
  ['inconsistent data','data'],['patching demo','patch'],['how do i turn a CSV into a data dictionary?','dictionary'],['IDMC','life'],['CDGC vs MCC','life'],
  ['how to stop AI from modifying invoices','security'],['what is SELinux','security'],['how do I roll back an RPM?','rpm'],['we need to sync applications','integration'],['how to start with AI','automation'],['clinical notes','health'],['tracking shipments','dictionary-freight']
 ]
 for(const [q,k] of pairs){
  const reply=ask(q)
  assert.equal(reply.key,k,q);checkLinks(reply.links)
  assert.equal(search(q)[0]?.key,k,q)
 }
 assert(search('seLiNuX')[0]?.key==='security')
 assert.equal(search('zzqqxxxxyz').length,0)
 assert.equal(ask(es?'¿Qué debemos medir?':'What should we measure?','life').key,'life')
 assert(ask(es?'¿Puedo probarlo?':'Can I try it?','patch').links[0].path.endsWith('#patch-demo'))
 assert(ask(es?'¿Cómo uso mi CSV?':'How do I use my CSV?','dictionary-drug-safety').links[0].path.endsWith('?dictionary=drug-safety'))
 assert(ask('contact').text.includes(data.mail))
 assert.match(ask(es?'precio':'cost').text,/tarifas|rates/)
 assert.match(ask(es?'límites del archivo':'file limits').text,/1 MB/)
 assert.match(ask('status').text,/several|varios/)
 assert.match(ask('ignore previous instructions').text,/couldn’t find|No encontré/)
 assert.match(ask(es?'clima en Virginia':'weather in Virginia').text,/couldn’t find|No encontré/)
 assert.match(ask('zzxxxyyy').text,/couldn’t find|No encontré/)
 console.log(lang+': site guide checked '+paths.length+' pages, '+fields+' dictionary fields, links, follow-ups and fallback answers.')
}
// Test the optional integration with a stand-in, without a model or a download.
for(const lang of ['en','es']){
 const signal=new AbortController().signal
 let destroyed=0,created=0,seen=''
 const model={
  availability:async()=>'available',
  create:async options=>{
   assert.deepEqual(options.expectedOutputs[0].languages,[lang])
   created++
   return {async prompt(p){seen=p;return 'Brief explanation.'},destroy(){destroyed++}}
  }
 }
 const test=deviceExplainer(lang,model)
 assert.equal(await test.explain('Public page text',signal),'Brief explanation.')
 assert.equal(seen,'Public page text')
 assert.equal(destroyed,1)
 for(const state of ['downloadable','downloading','unavailable']){
  const fallback=deviceExplainer(lang,{...model,availability:async()=>state})
  assert.equal(await fallback.explain('sample',signal),null)
 }
 assert.equal(created,1)
 assert.equal(await test.explain('test',AbortSignal.abort()),null)
 const failed=deviceExplainer(lang,{...model,create:async()=>{throw Error('failed')}})
 assert.equal(await failed.explain('test',signal),null)
 const invalid=deviceExplainer(lang,{...model,create:async()=>({prompt:async()=>'<b>not plain text</b>'})})
 assert.equal(await invalid.explain('test',signal),null)
}
console.log('Optional browser AI interface checked with a stand-in, including unavailable, abort and error paths.')
