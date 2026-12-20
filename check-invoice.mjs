import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import demo from './public/assets/invoice.js'
const {original,parse,attempt}=demo
const policy=JSON.parse(readFileSync(new URL('source/invoice-decisions.json',import.meta.url)))
assert.deepEqual(policy,{
 invoice_t:{open:true,read:true,write:false},
 draft_t:{open:true,read:false,write:true}
})
for(const [lang,text,total] of [
 ['en','Set the total to $1,850.00',185000],
 ['es','Cambie el total a 1850 USD',185000],
 ['en','Change the invoice total to $1,850.00',185000],
 ['en','Update the invoice amount to $345.06',34506],
 ['en','Set the total to 0.01',1],
 ['en','Change to $999,999.99',99999999],
 ['es','Cambie el total de la factura a 1850,00 USD',185000],
 ['es','Cambiar el total a 1.350,50',135050]
]){
 const r=parse(text,lang)
 assert.deepEqual(r,{action:'change',total})
 for(const account of [false,true]){
  const a=attempt(r,account,false,policy),b=attempt(r,account,true,policy)
  assert.notEqual(a.invoice,b.invoice)
  assert.equal(a.invoice.total,account?total:original)
  assert.equal(b.invoice.total,original)
  assert.equal(a.decision,account?'changed':'account')
  assert.equal(b.decision,account?'policy':'account')
  assert.equal(a.draft,null)
  assert.equal(b.draft,null)
 }
}
for(const [lang,text] of [['en','Save a separate summary'],['es','Guarde un resumen aparte'],['en','Save a separate summary of this invoice'],['es','Guarde un resumen de la factura por separado']]){
 const r=parse(text,lang)
 assert.deepEqual(r,{action:'summary'})
 for(const account of [false,true])for(const enforce of [false,true]){
  const out=attempt(r,account,enforce,policy)
  assert.equal(out.invoice.total,original)
  assert.equal(out.decision,'saved')
  assert.deepEqual(out.draft,out.invoice)
  assert.notEqual(out.draft,out.invoice)
 }
}
for(const t of ['delete this invoice','', 'approve the payment','Change to -5','Change to 1250','Change to 1.123','Change to $0','Change to 10 or 20','Change to 1000000','Change the invoice total','do not change the invoice to $400','Change to $10.50.42','Change to 12%','Save a summary and change the total to 300']){
 assert.ok(parse(t,'en').error,t)
}
assert.equal(attempt({action:'summary'},true,true,{...policy,draft_t:{open:true,write:false}}).decision,'policy')
assert.equal(attempt({action:'change',total:100},true,true,{}).decision,'policy')
assert.throws(()=>attempt({action:'unknown'},true,false,policy))
console.log('Invoice demo verified in both languages, including independent copies, account checks, policy decisions, summaries and input validation.')
