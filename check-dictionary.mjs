import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import csv from './public/assets/csv-review.js'
import model from './public/assets/dictionary-model.js'
import excel from './public/assets/dictionary-xlsx.js'

// Read the local entries of the stored ZIP independently of the writer.
function unpack(buffer){
  const zip=Buffer.from(buffer)
  const files=new Map()
  let n=0
  while(zip.readUInt32LE(n)===0x04034b50){
    assert.equal(zip.readUInt16LE(n+8),0)
    const length=zip.readUInt32LE(n+18),chars=zip.readUInt16LE(n+26)
    const file=zip.toString('utf8',n+30,n+30+chars)
    n+=30+chars+zip.readUInt16LE(n+28)
    files.set(file,zip.toString('utf8',n,n+length))
    n+=length
  }
  assert.equal(zip.readUInt32LE(n),0x02014b50)
  assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50)
  assert.equal(zip.readUInt32LE(zip.length-6),n)
  assert.equal(files.size,8)
  return files
}
const source=csv.parse('\uFEFFcust_id,order_dt,sales_order_total,active,zip_code,units,xyz,=1+2,"a,b"\n0012,2024-02-29,22.33,yes,01234,1,qa_private_971,1,"a\nb"\n0012,2025-03-04,,no,29293,2,,2,abc')
for(const lang of ['en','es']){
  const data=model.generate(source,lang)
  const es=lang==='es'
  assert.equal(data[0].term,es?'ID de cliente':'Customer ID')
  assert.equal(data[2].term,es?'Total del pedido':'Order total')
  assert.deepEqual(data.slice(0,6).map(d=>d.type),['text','date','decimal','boolean','text','integer'])
  assert.equal(data[0].distinct,1)
  assert.equal(data[2].filled,1)
  assert.equal(data[6].matched,false)
  assert.ok(!JSON.stringify(data).includes('qa_private_971'))
  data[0].reviewed=true
  data[0].description='=1+2 & <sample>'
  const parts=unpack(excel.workbook(data,lang))
  const sheet=parts.get('xl/worksheets/sheet1.xml')
  assert.ok(parts.get('xl/workbook.xml').includes(es?'Diccionario de datos':'Data Dictionary'))
  assert.ok(sheet.includes(es?'Revisado':'Reviewed'))
  assert.ok(sheet.includes('=1+2 &amp; &lt;sample&gt;'))
  assert.match(sheet,/<c r="A9" s="\d" t="inlineStr">.*?=1\+2/)
  assert.doesNotMatch(sheet,/<f[ >]/)
  assert.match(sheet,/<autoFilter ref="A1:F10"/)
  assert.match(parts.get('xl/worksheets/sheet2.xml'),/<c r="F4" s="\d" t="n"><v>0\.5<\/v>/)
  assert.ok(![...parts.values()].join('').includes('qa_private_971'))
  const empty=model.generate(csv.parse('id_cliente;qty'),lang)
  assert.equal(empty[1].type,'unknown')
  assert.match(unpack(excel.workbook(empty,lang)).get('xl/worksheets/sheet2.xml'),/<c r="F2" s="\d"\/>/)
}
const difficult=model.generate(csv.parse('orderDate,order_amt,customID,event_timestamp,serial\n2025-02-29,USD 20,012,2025-01-01T03:15:10Z,001234'),'en')
assert.ok(difficult[0].conflict&&difficult[1].conflict&&!difficult[2].matched)
assert.deepEqual(difficult.map(r=>r.type),['text','text','text','datetime','text'])
const wide=csv.parse([Array.from({length:50},(_,i)=>'field_'+i).join(','),...Array(1000).fill(Array(50).fill('1').join(','))].join('\n'))
const full=model.generate(wide,'en')
assert.ok(full.length===50&&full.every(row=>row.total===1000&&row.distinct===1))
assert.ok(unpack(excel.workbook(full,'en')).get('xl/worksheets/sheet1.xml').includes('A1:F51'))
for(const script of ['dictionary-model','dictionary-xlsx','dictionary']){
  assert.doesNotMatch(readFileSync('public/assets/'+script+'.js','utf8'),/\b(fetch|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|indexedDB)\b/)
}
console.log('Free Tools verified bilingual terms, type inference, limits, profile, editable Excel export, literal strings and source row exclusion.')

import {samples} from './source/dictionary-samples.mjs'
const findSample=id=>samples.find(d=>d.id===id)
const industry=(key,headers,lang='en')=>model.generate(csv.parse(headers),lang,[findSample(key)])
for(const [i,lang] of ['en','es'].entries()){
  for(const d of samples){
    for(const spelling of [0,2,3]){
      const source={fields:d.fields.map(f=>f[spelling]),rows:d.raw}
      const records=model.generate(source,lang,[d])
      for(const [j,r] of records.entries()){
        const f=d.fields[j]
        assert.deepEqual([r.reference,r.type,r.term,r.description,r.rule],[f[0],f[1],f[2+i],f[4+i],f[6+i]])
        assert.equal(r.topic,d.id)
        assert.equal(r.reviewed,false)
        assert.equal(r.conflict,false)
      }
    }
    const header=d.fields.map(f=>f[0]).join(',')
    const blank=industry(d.id,header,lang)
    assert.ok(blank.every(r=>r.origin==='field'&&r.total===0))
    const examples=blank.map(r=>({...r,source:d.title[i],basis:model.origins[r.origin][i]}))
    const zip=unpack(excel.workbook(examples,lang,undefined,d.name[i]+' · '+d.title[i]))
    const sheet=zip.get('xl/worksheets/sheet1.xml')
    assert.ok(sheet.includes('A1:I9')&&sheet.includes(d.title[i]))
    assert.ok(zip.get('xl/worksheets/sheet3.xml').includes(d.title[i]))
  }
}
assert.equal(industry('finance','status')[0].term,'Settlement status')
assert.equal(industry('retail','status')[0].term,'Listing status')
assert.equal(industry('health','status')[0].term,'Appointment status')
assert.equal(industry('federal','status')[0].term,'Verification status')
const two=[findSample('life'),findSample('drug-safety')]
const life=model.generate(csv.parse('caseNo,seriousnessFlag,sample_id,lab_id,personal_email,xyz_field,status'), 'en',two)
assert.deepEqual(life.map(r=>r.reference),['case_id','serious_flag','sample_id','lab_id','','',''])
assert.equal(model.generate(csv.parse('sample_id,status'),'en',two)[1].reference,'status')
assert.equal(industry('drug-safety','id_caso,evento_adverso,es_grave','es')[0].term,'ID del caso de farmacovigilancia')
assert.equal(industry('drug-safety','localCaseId')[0].origin,'similar')
assert.ok(industry('drug-safety','severity,event_id_hash,serious_flag_date,no_serious_flag,case_id_count').every(r=>!r.reference))
assert.ok(industry('drug-safety','trial_case_id,customer_id_hash,serious_flag_date').every(r=>!r.matched))
assert.equal(industry('finance','settled_on\n2026-02-30')[0].conflict,true)
const mixed=industry('finance','txn_id,customer_id,opaque,amount\n00001,002,qa_secret_example,29.80\n00002,005,,text')
assert.deepEqual(mixed.map(r=>r.origin),['alias','general','unknown','field'])
assert.equal(mixed.at(-1).conflict,true)
assert.ok(!JSON.stringify(mixed).includes('qa_secret_example'))
const finance=findSample('finance')
const assigned=model.applyField(mixed[2],'en',finance,finance.fields.find(f=>f[0]==='amount'))
assert.ok(assigned.conflict&&assigned.origin==='manual'&&!assigned.reviewed&&assigned.total===2&&assigned.field==='opaque')
console.log('Industry generator passed bilingual field, alias, fallback, review, privacy, type and workbook checks for all eight dictionaries.')
