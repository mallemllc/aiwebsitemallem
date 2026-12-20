import assert from 'node:assert/strict'
import receipt from './public/assets/lab-time.js'
const {minutes,checkRow,evaluateLab}=receipt
assert.equal(minutes(null),null)
assert.equal(minutes('invalid'),null)
assert.equal(minutes('25:01'),null)
assert.equal(minutes('00:00'),0)
assert.equal(checkRow(['X','08:00','09:00','13:00']).result,'pass')
assert.equal(checkRow(['X','08:00','09:00','13:01']).result,'late')
assert.equal(checkRow(['X','08:00','08:00','08:00']).result,'pass')
assert.equal(checkRow(['X','08:00','07:59','13:00']).result,'sequence')
assert.equal(checkRow(['X','08:00','09:00',null]).result,'missing')
for(const state of ['waiting','hold']){
 const s=evaluateLab(state)
 assert.equal(s.rate,null)
 assert.ok(s.rows.every(r=>r.result==='hidden'))
}
const before=evaluateLab('check'),after=evaluateLab('done')
assert.deepEqual(before.rows.map(x=>x.elapsed),[210,240,280,95,null,null])
assert.deepEqual(after.rows.map(x=>x.elapsed),[210,240,280,95,150,30])
assert.deepEqual(before.rows.map(x=>x.result),['pass','pass','late','pass','missing','sequence'])
assert.deepEqual(after.rows.filter(x=>x.changed).map(x=>x.sample),['E','F'])
assert.deepEqual([before.n,before.passed,before.rate,before.excluded],[4,3,75,2])
assert.deepEqual([after.n,after.passed,after.rate,after.excluded],[6,5,83.3,0])
assert.deepEqual(evaluateLab('check'),before)
console.log('Lab demo passed term review, time bounds, missing and out-of-sequence events, corrections, rates and reset checks.')
