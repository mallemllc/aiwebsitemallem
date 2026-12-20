import assert from 'node:assert/strict'
import lab from './public/assets/rpm.js'
const sample={mode:'0755',file:'ok'}
const invalid=lab.createLab()
assert.equal(invalid.next({...sample,mode:'0644'}),'build')
assert.equal(invalid.fault,'mode')
assert.equal(invalid.next({...sample,file:'typo'}),'build')
assert.equal(invalid.fault,'file')
assert.equal(invalid.next(sample),'depot')
assert.equal(invalid.fault,'')
for(const batch of [4,7,14])for(const usage of [72,94])for(const recover of [true,false]){
 const s=lab.createLab(),r=s.rows,count=k=>r.filter(o=>o.status===k).length
 assert.equal(new Set(r.map(o=>o.host)).size,24)
 assert.deepEqual(['install','upgrade','current','newer','offline'].map(count),[8,8,5,1,2])
 assert.equal(s.next(sample),'depot')
 assert.equal(s.next(),'ready')
 assert.equal(s.restore(),false)
 assert.equal(s.next({usage,batch}),usage===94?'hold':'pilot')
 assert.equal(s.waiting().length,14)
 assert.equal(count('alert'),Number(usage===94))
 assert.ok(r.slice(2).every(o=>!o.deploys))
 if(recover){
  assert.ok(s.restore())
  assert.equal(s.next(),'backout')
  assert.ok(r.every(o=>o.before===o.after))
  assert.equal(count('restored'),2)
  assert.equal(s.restore(),false)
 }else{
  if(usage===94)assert.equal(s.next(),'pilot')
  assert.equal(r[1].first,usage)
  assert.equal(r[1].reading,72)
  assert.equal(s.next(),'release')
  assert.equal(s.restore(),false)
  for(let i=0;i<Math.ceil(14/batch);i++){
   const n=s.waiting().length
   s.next()
   assert.equal(s.waiting().length,Math.max(n-batch,0))
  }
  assert.equal(s.phase,'done')
  assert.equal(count('verified')+count('current'),21)
  assert.equal(r.filter(o=>o.after==='1.0.0-1').length,21)
  assert.ok(r.slice(0,16).every(o=>o.deploys===1))
  assert.ok(r.slice(16).every(o=>o.deploys===0&&o.before===o.after))
 }
 for(const es of [false,true]){
  const csv=lab.csvExport(r,es).split('\r\n')
  assert.equal(csv.length,25)
  assert.ok(csv.every(row=>row.split(',').length===10))
  assert.ok(csv[0].includes(es?'Servidor':'Server'))
 }
}
console.log('RPM lab passed both build errors and 12 pilot, recovery and rollout scenarios with bilingual CSV checks.')
