import {strict as assert} from 'node:assert'
import model from './public/assets/tssa.js'
for(const limit of [5,10,25])for(const failure of [true,false]){
 const s=model.plan(limit,failure), rows=s.rows
 const count=k=>rows.filter(r=>r.state===k).length
 assert.equal(count('unknown'),120)
 assert.equal(s.next(),'review')
 assert.deepEqual(['pending','baseline','outside','offline'].map(count),[28,72,14,6])
 assert.equal(s.next(),failure?'hold':'pilot')
 if(failure){
  assert.equal(count('failed'),1)
  assert.equal(count('verified'),2)
  assert.equal(count('pending'),25)
  assert.equal(s.next(),'pilot')
  assert.equal(rows[1].rechecked,true)
 }
 assert.equal(count('verified'),3)
 assert.equal(s.next(),'released')
 assert.equal(count('pending'),25)
 let progress=0
 while(s.phase==='released'&&progress<6){
  const pre=count('pending')
  s.next()
  assert.equal(pre-count('pending'), Math.min(limit,pre))
  assert.equal(rows.filter(r=>r.group===s.wave).length,Math.min(limit,pre))
  progress++
 }
 assert.equal(s.phase,'complete')
 assert.equal(s.wave,Math.ceil(25/limit))
 assert.equal(count('verified'),28)
 assert.equal(count('baseline')+count('verified'),100)
 assert.ok(rows.every(r=>r.attempts===Number(r.initial==='pending')))
 assert.equal(count('offline'),6)
}
console.log('All six rollout scenarios verified, including failure isolation and per-server deployment counts.')

