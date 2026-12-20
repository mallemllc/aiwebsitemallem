import assert from 'node:assert/strict'
import patch from './public/assets/patch.js'
for(const scope of ['1','2','3','12','13','23','123'])for(const failure of [false,true]){
 const lab=patch.createLab()
 const state=()=>lab.state()
 assert.equal(state().known,0)
 lab.next()
 assert.equal(state().findings,12)
 assert.equal(state().affected,8)
 assert.equal(state().known,10)
 assert.equal(state().clear,2)
 lab.select('')
 lab.next()
 assert.equal(state().stage,'select')
 lab.select(scope,failure)
 assert.equal(state().planned,4*scope.length)
 const targets=state().targets
 const deployed=new Set()
 let blocked=0, passes=0
 while(state().stage!=='done'){
  const s=state()
  assert.ok(++passes<20)
  for(const es of [false,true]){
   const copy=patch.language(es)
   assert.ok(copy.message(s).every(v=>v&&!v.includes('undefined')))
   const csv=copy.csv(s).trim().split('\r\n')
   assert.equal(csv.length,13)
   assert.ok(csv.every(line=>line.split('","').length===11))
   assert.ok(csv[12].includes(es?'Sin datos':'Unknown'))
  }
  for(const h of s.rows.slice(8)){
   assert.equal(h.job,'')
   assert.equal(h.installed,'')
   assert.equal(h.status,h.i<10?'clear':'offline')
  }
  if(s.stage==='blocked'){
   blocked++
   assert.ok(s.rows.every(h=>!h.installed))
   assert.equal(s.group.length,1)
  }
  if(s.stage==='deploy'){
   assert.ok(s.group.length>0&&s.group.length<=(s.wave?3:1))
   assert.ok(s.rows.every(h=>!h.installed||h.verified))
   lab.select('123',true)
  }
  if(s.stage==='check'){
   for(const h of s.group){
    assert.ok(!deployed.has(h.i))
    deployed.add(h.i)
    assert.equal(h.verified,false)
    assert.equal(h.installed,[...h.missing].filter(n=>scope.includes(n)).join(''))
    assert.equal(h.status,h.installed.includes('2')?'restart':'test')
   }
  }
  lab.next()
 }
 const result=state()
 assert.equal(blocked,Number(failure))
 assert.equal(result.rows.filter(h=>h.retried).length,blocked)
 assert.equal(result.checked,targets)
 assert.equal(deployed.size,targets)
 assert.equal(result.restarts,scope.includes('2')?4:0)
 assert.equal(result.findings,12-scope.length*4)
 assert.equal(result.clear+result.affected,10)
 assert.equal(result.rows.filter(h=>h.status==='offline').length,2)
 if(scope==='123')assert.equal(result.clear,10)
 if(scope==='1')assert.equal(result.affected,7)
 for(const es of [false,true]){
  const copy=patch.language(es)
  assert.ok(copy.message(result)[0].startsWith(String(result.clear)+' '))
  assert.equal(copy.csv(result).trim().split('\r\n').length,13)
 }
}
console.log('Verified 14 TSSA remediation scenarios, scope, staging, restarts, unknown targets and bilingual CSV.')
