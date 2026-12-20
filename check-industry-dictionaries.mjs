import assert from 'node:assert/strict'
import {samples} from './source/dictionary-samples.mjs'
import {industryTools} from './source/industry-dictionaries.mjs'
import examples from './public/assets/industry-dictionaries.js'
import csv from './public/assets/csv-review.js'
import model from './public/assets/dictionary-model.js'

assert.equal(samples.length,8)
assert.equal(new Set(samples.map(s=>s.name[0])).size,7)
assert.deepEqual(industryTools('en').map(p=>p.key),industryTools('es').map(p=>p.key))
for(const s of samples){
  assert.equal(s.fields.length,8)
  assert.equal(new Set(s.fields.map(f=>f[0])).size,8)
  assert.equal(s.raw.length,3)
  assert.ok(s.fields.every(f=>f.length===8&&model.types[f[1]]&&f.every(Boolean)))
  for(const fixed of [false,true]){
    const content=examples.makeCSV(s,fixed)
    const parsed=csv.decode(new TextEncoder().encode(content).buffer)
    assert.deepEqual(parsed.fields,s.fields.map(f=>f[0]))
    const expected=s.raw.map(row=>row.slice())
    if(fixed)expected[1][s.index]=s.fix
    assert.deepEqual(parsed.rows,expected)
    assert.ok([...parsed.fields,...parsed.rows.flat()].every(x=>!/^[=+\-@\t\r]/.test(x)))
    assert.deepEqual(parsed.rows.map(row=>examples.passes(s,row)),[true,fixed,true],s.id)
    for(const [i,lang] of ['en','es'].entries()){
      const records=examples.entries(s,i,fixed)
      assert.equal(model.generate(parsed,lang).length,8)
      for(const [j,r] of records.entries()){
        const values=parsed.rows.map(row=>row[j]).filter(Boolean)
        assert.equal(r.distinct,new Set(values).size)
        assert.equal(r.filled,values.length)
        assert.equal(r.term,s.fields[j][2+i])
      }
      const zip=Buffer.from(examples.exportBook(s,i,fixed))
      assert.equal(zip.readUInt32LE(0),0x04034b50)
      assert.equal(zip.readUInt32LE(zip.length-22),0x06054b50)
      assert.ok(zip.includes(i?'Diccionario de datos':'Data Dictionary'))
      assert.ok(zip.includes('A1:F9'))
      assert.equal(zip.includes('ICH E2B(R3)'),s.id==='drug-safety')
    }
  }
}
const safety=samples.find(s=>s.id==='drug-safety')
assert.equal(safety.raw[0][1],safety.raw[1][1])
for(const [flag,codes,expected] of [['YES','',false],['YES','HOSPITALIZATION',true],
  ['YES','HOSPITALIZATION;LIFE_THREATENING',true],['YES','HOSPITALIZATION;BAD',false],
  ['YES',';',false],['NO','HOSPITALIZATION',false],['NO','',true],['','',false],['UNKNOWN','',false]]){
  const row=safety.raw[1].slice()
  row[6]=flag
  row[7]=codes
  assert.equal(examples.passes(safety,row),expected)
}
console.log('Industry dictionaries verified across 8 topics, both languages, original and corrected CSV and Excel outputs, and 9 drug safety cases.')
