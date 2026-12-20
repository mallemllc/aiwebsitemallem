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
