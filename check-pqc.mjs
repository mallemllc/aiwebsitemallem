// Exercise the live bundle and generated element IDs with a small DOM stand-in.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {pqc} from './source/pqc.mjs'
const read=file=>readFileSync('dist/'+file,'utf8')
const script=read('assets/pqc.js')
const modes=['hybrid','classic','clear','trust','unknown']
const page=(lang,hash='')=>{
 const file=(lang==='es'?'es/':'')+'blog/'+pqc[lang].slug+'/index.html'
 const html=read(file)
 assert.match(html,/<aside>.*?#pqc-demo.*?<\/aside>/s)
 assert.match(html,/<div class="pqc-body">/)
 const nodes=new Map([...html.matchAll(/ id="([^"]+)"/g)].map(([,id])=>[id,{dataset:{},scrollIntoView(){}}]))
 const alternate={href:'other/',getAttribute(k){return this[k]},setAttribute(k,v){this[k]=v}}
 const getElementById=id=>{assert.ok(nodes.has(id),id);return nodes.get(id)}
 const document={documentElement:{lang},getElementById,querySelector:()=>alternate}
 runInNewContext(script,{document,location:{hash}})
 return {el:n=>getElementById('pqc-'+n),alternate}
}
for(const lang of ['en','es']){
 const {el,alternate}=page(lang)
 assert.equal(el('panel').hidden,false)
 for(const a of modes)for(const b of modes)for(const c of modes)for(const checked of [false,true]){
  const set=[a,b,c]
  set.forEach((value,i)=>el('hop'+i).onchange({target:{value}}))
  el('mtls').onchange({target:{checked}})
  const allowed=['classic','hybrid'].includes(c)
  assert.equal(el('mtls').disabled,!allowed)
  assert.equal(el('mtls').checked,allowed&&checked)
  assert.equal(el('howmany').textContent,set.filter(x=>x==='hybrid'||x==='trust').length+' / 3')
  assert.equal(el('verified').textContent,set.filter(x=>x==='hybrid'||x==='classic').length+' / 3')
  const pass=checked&&set.every(k=>k==='hybrid')
  assert.equal(el('advice').dataset.tone==='good',pass)
  assert.equal(el('nextstep').href==='#pqc-proof',pass)
  assert.ok(el('explain').textContent.length>24)
 }
 el('unknown').onclick()
 assert.equal(el('advice').dataset.tone,'muted')
 el('trust').onclick()
 assert.equal(el('advice').dataset.tone,'bad')
 el('target').onclick()
 assert.equal(el('advice').dataset.tone,'good')
 const other=page(lang==='es'?'en':'es',alternate.href.slice(alternate.href.indexOf('#')))
 assert.equal(other.el('advice').dataset.tone,'good')
 el('reset').onclick()
 assert.equal(el('howmany').textContent,'1 / 3')
 assert.equal(el('mtls').checked,false)
 assert.equal(alternate.href,'other/')
}
console.log('PQC simulation passed 500 inputs across English and Spanish, presets, reset and language changes.')
