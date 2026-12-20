import assert from 'node:assert/strict'
import model from './dist/assets/demo-core.js'
import gov from './dist/assets/governance.js'
import {demos} from './source/demos.mjs'
for (const [lang,examples] of Object.entries(demos)){
 assert.equal(Object.keys(examples).length,7)
 for(const [kind,{samples}] of Object.entries(examples)){
  assert.equal(samples.length,3)
  for(const [i,[name,input,...rest]] of samples.entries()){
   const context=lang+' '+name
   if(kind==='life'){
    const map=gov.enrich(input)
    assert.deepEqual(map.map(m=>m.term),[
      ['site','study','country','activation'],['study','title','start',''],['product','name','market','effective']
    ][i],context)
    const q=gov.profile(input,map)
    assert.equal(q.accepted,0)
    assert.equal(q.passed,[14,14,16][i],context)
    assert.equal(q.unmapped,i===1?1:0)
    assert.equal(q.total,16)
    assert.deepEqual(q.fields.flatMap(f=>f.issues.map(x=>x.reason)),[['empty','date'],['duplicate','duplicate'],[]][i])
    map.forEach(m=>m.decision=m.term?'accept':'hold')
    const record=gov.draft(input,map,'Demo',lang)
    assert.ok(record.simulation)
    assert.equal(record.publication,'draft')
    assert.equal(record.metadataComplete,i!==1)
    assert.equal(record.quality.valuesPassing,q.passed)
    assert.ok(!JSON.stringify(record).includes(input.rows[0][0]))
    for(const [idx,field] of record.fields.entries()){
      assert.equal(field.definition,map[idx].term?gov.glossary[map[idx].term][lang][1]:null)
    }
   } else if(kind==='health'){
    assert.deepEqual(model.notes(input,false).map(o=>o.tag),['concern','context','request',i===2?'unknown':'next'],context)
   } else if(kind==='finance'){
    const notes=model.notes(input,true)
    assert.deepEqual(notes.map(o=>o.tag),[['context','action','action','open'],['context','action','open'],['context','open','open']][i],context)
    if(i===0)assert.ok(notes[1].due&&notes[2].due)
    if(i===1)assert.ok(!notes[1].due)
   } else if(kind==='retail'){
    const r=model.catalog(input)
    assert.equal(r.category,['bottle','shirt','bag'][i],context)
    assert.ok(r.material.length&&r.color.length,context)
    assert.equal(r.volume.length,[1,0,2][i],context)
   } else if(kind==='freight'){
    const r=model.freight(input)
    assert.equal(r.handling,['cold','general','fragile'][i],context)
    assert.equal(r.invalid,i===2,context)
    assert.equal(Object.values(r.fields).filter(x=>!x.length).length,i===0?1:0,context)
   } else if(kind==='federal'){
    const r=model.reviewRelease(input)
    assert.equal(r.passed,[3,3,5][i],context)
    assert.equal(r.complete,i===2,context)
    assert.deepEqual(r.unknown,[],context)
    assert.deepEqual(r.checks.map(c=>c.status),[
      ['pass','fail','pending','pass','pass'],['pass','pass','missing','pass','missing'],Array(5).fill('pass')
    ][i],context)
    if(i===2)assert.deepEqual(r.checks.map(c=>c.lines[0]),[5,3,4,2,1],context)
   } else if(kind==='factory'){
    for(let j=0;j<6;j++){
     const raw=model.renderPart(!input.includes(j),rest[0]/100,9471+65537*j)
     assert.equal(model.inspect(raw),input.includes(j)?'missing':'present',context)
    }
   } else assert.fail('Unknown demo')
  }
 }
}
assert.equal(model.notes('A: I will not send that report on Friday.',true)[0].tag,'open')
assert.equal(model.catalog('Green cotton tee, size XL.').size[0],'XL')
assert.equal(model.freight('Origin: Paris\nDestination: Lyon\nDelivery: 2027-04-31').invalid,true)
for(const light of [.55,.8,1,1.25])for(let i=0;i<6;i++)for(const occupied of [false,true])
 assert.equal(model.inspect(model.renderPart(occupied,light,i*14512+3842)),occupied?'present':'missing')
assert.equal(model.catalog('Black cotton socks, size XL').category,'unknown')
assert.equal(model.notes("Alex: We'll send the statement by Friday.",true)[0].tag,'action')
assert.equal(model.notes('Alex: I may send the statement by Friday.',true)[0].tag,'open')
assert.deepEqual(model.freight('Pickup:\nDelivery: 2027-04-02').fields.pickup,[])
assert.deepEqual(model.freight('Pickup: 2027-04-02\nDelivery: TBD').dateIssues,['delivery'])
assert.deepEqual(model.freight('Recogida: 2027-04-02 09:00\nEntrega: 2027-04-02 25:00').dateIssues,['delivery'])
assert.equal(model.freight('Pickup: 2027-04-02 19:00\nDelivery: 2027-04-02 12:00').invalid,true)
const ok=demos.en.federal.samples[2][1]
const conflict=model.reviewRelease(ok+'\nFAIL | RPM installation')
assert.equal(conflict.complete,false)
assert.equal(conflict.checks[1].status,'conflict')
assert.deepEqual(conflict.checks[1].lines,[3,6])
assert.equal(model.reviewRelease(ok+'\nPASS | Unknown item').complete,false)
assert.equal(model.reviewRelease(ok.replace('PASS | RPM','MAYBE | RPM')).checks[1].status,'unclear')
assert.equal(model.reviewRelease(ok.replace('RPM installation','RPM installation failed')).complete,false)
assert.equal(model.reviewRelease(ok.replaceAll('PASS','FAIL')).passed,0)
assert.equal(model.reviewRelease('FAIL | BMC patch report').checks[0].status,'fail')
assert.equal(model.reviewRelease('FAIL | OS health check').checks[3].status,'fail')
assert.equal(model.reviewRelease('OK | Prueba SELinux pendiente').checks[2].status,'unclear')
assert.equal(model.reviewRelease('').complete,false)
const data=structuredClone(demos.en.life.samples[0][1])
const mapped=gov.enrich(data)
mapped[0].decision='accept'
mapped[1].decision='hold'
data.rows[1][3]='2026-02-28'
data.rows[2][2]='FR'
assert.equal(gov.profile(data,gov.enrich(data,mapped)).passed,16)
assert.equal(gov.draft(data,mapped,'Steward','en').fields[1].term,null)
assert.equal(gov.enrich(data,mapped)[0].decision,'accept')
data.fields[0]='SITE_IDENTIFIER'
assert.equal(gov.enrich(data,mapped)[0].decision,'pending')
data.rows[1][3]='2024-02-29'
assert.equal(gov.profile(data,mapped).passed,16)
data.rows[1][3]='2025-02-29'
assert.equal(gov.profile(data,mapped).passed,15)
const registry=structuredClone(demos.en.life.samples[1][1])
const manual=gov.enrich(registry)
manual[3].term='status'
manual[3].decision='accept'
registry.rows[2][0]='ST-203'
assert.equal(gov.profile(registry,manual).passed,16)
assert.equal(gov.draft(registry,manual,'Team','es').fields[3].term,'Estado del estudio')
registry.rows[2][3]='Other'
assert.equal(gov.profile(registry,manual).passed,15)
for(const vague of ['ID','CODE','STATE','XX','BATCH_ID'])assert.equal(gov.suggest(vague),'')
for(const raw of ['SITE_ID','siteId','id_centro'])assert.equal(gov.suggest(raw),'site')
console.log('All 42 localized demo scenarios, alternate inputs and inspection tests passed.')
