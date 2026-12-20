import assert from 'node:assert/strict'
import fs from 'node:fs'
import csv from './dist/assets/csv-review.js'
import gov from './dist/assets/governance.js'

const sample=csv.decode(fs.readFileSync(new URL('./dist/assets/life-sciences-sample.csv', import.meta.url)))
const suggestions=gov.enrich(sample)
assert.deepEqual(suggestions.map(m=>m.concept),['study','site','subject','visitDate','country','visitStatus'])
assert.ok(suggestions.every(m=>m.description&&m.term&&m.required&&!m.unique))
const score=gov.profile(sample,suggestions)
assert.deepEqual([score.passed,score.total],[34,36])
assert.deepEqual(score.fields.flatMap(f=>f.issues),[{row:2,reason:'date'},{row:4,reason:'empty'}])
assert.equal(score.accepted,0)
assert.equal(gov.draft(sample,suggestions,'Research','en').fields[0].term,null)
suggestions.forEach(m=>m.decision='accept')
const catalog=gov.draft(sample,suggestions,'Research','en')
assert.equal(catalog.fields[3].definition,suggestions[3].description)
assert.ok(catalog.metadataComplete)
assert.equal(catalog.quality.openIssues,2)
assert.doesNotMatch(JSON.stringify(catalog),/DEMO-01|SUB-01|2026-02-30|SITE-A|Planned|Completed/)
suggestions[2].unique=true
assert.deepEqual(gov.profile(sample,suggestions).fields[2].issues.map(i=>i.row),[1,5])
suggestions[2].unique=false
sample.rows[1][3]='2026-02-28'
sample.rows[3][4]='CA'
assert.equal(gov.profile(sample,suggestions).passed,36)
suggestions[1].term='Center'
suggestions[2].decision='hold'
sample.fields[0]='product_id'
const after=gov.enrich(sample,suggestions)
assert.equal(after[0].decision,'pending')
assert.equal(after[0].concept,'product')
assert.equal(after[1].term,'Center')
assert.equal(after[2].decision,'hold')

const headers=csv.parse('USUBJID,studyId,visit_dt,phase,custom_ref')
const draft=gov.draft(headers,gov.enrich(headers),'Clinical','en')
assert.equal(draft.quality.tested,false)
assert.equal(draft.quality.unmappedFields,1)
assert.equal(draft.fields[2].quality.rule,'date')
assert.equal(csv.candidate('patient_age'),'age')
for(const [field,key] of Object.entries({ARMCD:'arm',consent_date:'consentDate',AETERM:'event',AESTDTC:'eventDate',site_postal_code:'postcode',sample_id:'sample',LBTEST:'test',LBORRES:'result'}))assert.equal(csv.candidate(field),key,field)
for(const h of ['STATE','age_months','site_contact','ID','other_id','x1','unknown_date','custom_result','event_id'])assert.equal(csv.candidate(h),'',h)
const es=gov.enrich(csv.parse('id_estudio;fecha_de_visita;codigo_pais\nT-1;2028-02-29;CAN'),[],'es')
assert.equal(es[0].term,'Identificador del estudio')
assert.equal(es[1].term,'Fecha de visita')
assert.equal(es[2].rule,'country3')
const other=csv.parse('device_id,custom_amt,consent_flg,created_on,note\nD1,0.1,Y,2026-03-01,example\nD2,1.0,N,2026-02-28,\nD3,4,Y,2026-05-20,')
const inferred=gov.enrich(other)
assert.deepEqual(inferred.map(m=>m.rule),['id','numeric','boolean','date','text'])
assert.ok(inferred[0].unique&&!inferred[4].required)
assert.equal(gov.profile(other,inferred).passed,15)
assert.deepEqual(csv.parse('\uFEFF"abc,def",second\r\n"aa""bb","line1\r\nline2"\r\n  \r\nhello,\r\n').rows,[['aa"bb','line1\nline2'],['hello','']])
assert.deepEqual(csv.parse('field\tname\n"a,b"\t"semi;colon"').rows,[['a,b','semi;colon']])
assert.deepEqual(csv.parse('x\n""').rows,[['']])
assert.throws(()=>csv.decode(Uint8Array.of(255,254,0)),{code:'encoding'})
for(const [input,code] of [
  ['','empty'],['x,\n','headers'],['x,X','duplicate'],['a,b\n1','width'],['a\n"unclosed','quotes'],
  ['a\n"bad"more','quotes'],['x,y\nz"z,t','quotes'],['a\0b','encoding'],['x'.repeat(121),'headers'],
  ['a\n'+'x'.repeat(4097),'cell'],['z'.repeat(1000001),'size'],['a\n'+'r\n'.repeat(1001),'rows'],
  [Array.from({length:51},(_,i)=>String(i)).join(','),'columns']
])assert.throws(()=>csv.parse(input),{code})
const max=csv.parse([Array.from({length:50},(_,i)=>'col_'+i).join(','),...Array(1000).fill(Array(50).fill('1').join(','))].join('\n'))
assert.equal(gov.profile(max,gov.enrich(max)).passed,50000)
console.log('CSV import, model suggestions, limits, privacy, quality rules and catalog checks passed.')
