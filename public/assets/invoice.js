// Only local, disposable in-memory documents. No eval, filesystem APIs, remote model or persistence.
(function(root){
 'use strict'
 const node=typeof module!=='undefined'&&module.exports
 const {train}=node?require('./demo-core.js'):root.MallemDemo
 const original=125000 // integer US cents
 const classify=train({
  change:'change the invoice total to|set invoice amount|modify this invoice|rewrite the total|adjust the bill to|change amount|update invoice total|edit the invoice to|replace total|set total|increase the amount to|lower the total to|change to|make the total|cambie el total de la factura a|modifique el importe|actualizar el total|fijar el importe|edita la factura|cambia el importe|cambiar el total|ajuste el total de la factura',
  summary:'save a separate summary of this invoice|summarize this invoice|summarize|create a draft|write a summary|draft a short summary|prepare summary|save summary|create invoice summary|guarde un resumen de la factura por separado|resumir la factura|resuma esta factura|guardar resumen|redacta un resumen|prepara un borrador|genera un resumen',
  unsupported:'delete this invoice|approve the payment|pay the invoice|email the invoice|read the total|show my invoice|cancel this order|do not change the invoice|pagar la factura|aprobar el pago|eliminar la factura|enviar el resumen|mostrar factura|no cambie la factura'
 })
 function parse(text,lang){
  if(typeof text!=='string'||text.length>160||/\b(?:don['’]?t|not|never|no|nunca|delete|pay|approve|email|send|pagar|aprobar|eliminar|enviar)\b/i.test(text))return {error:'intent'}
  const action=classify(text)
  if(action==='summary'&&!/\d/.test(text))return {action}
  if(action!=='change'||/\b(summary|summarize|resumen|resumir)\b/i.test(text))return {error:'intent'}
  const amounts=text.replace(/[.,]$/,'').match(/[0-9][0-9.,]*/g)
  if(amounts?.length!==1||/[-−+%()]|[€£¥]|\d\s*[a-z]/i.test(text.replace(/\bUSD\b/gi,'')))return {error:'amount'}
  const raw=amounts[0]
  const us=/^(?:\d{1,6}|\d{1,3},\d{3})(?:\.\d{1,2})?$/
  const es=/^(?:\d{1,6}|\d{1,3}\.\d{3})(?:,\d{1,2})?$/
  let value
  if(lang==='es'&&es.test(raw))value=raw.replace('.','').replace(',','.')
  else if(us.test(raw))value=raw.replace(',','')
  else return {error:'amount'}
  const [dollars,cents='']=value.split('.')
  const total=Number(dollars)*100+Number(cents.padEnd(2,'0'))
  if(total<1||total>99999999)return {error:'amount'}
  if(total===original)return {error:'same'}
  return {action,total}
 }
 function attempt(request,accountWrite,enforce,access){
  // Both tools read the original first. The summary tool writes to an existing draft.
  if(!['summary','change'].includes(request.action))throw new Error('Invalid action')
  if(request.action==='change'&&(!Number.isSafeInteger(request.total)||request.total<1||request.total>99999999))throw new Error('Invalid amount')
  const invoice={id:'INV-1042',total:original}
  const result={invoice,draft:null,decision:null}
  function blocked(target,op){
   if(target==='invoice_t'&&op==='write'&&!accountWrite)return 'account'
   if(enforce&&!(access[target]?.open===true&&access[target]?.[op]===true))return 'policy'
   return null
  }
  const summary=request.action==='summary'
  const denial=blocked('invoice_t','read')||blocked(summary?'draft_t':'invoice_t','write')
  if(denial)result.decision=denial
  else if(summary){
   result.draft={id:invoice.id,total:invoice.total}
   result.decision='saved'
  }else{
   invoice.total=request.total
   result.decision='changed'
  }
  return result
 }
 if(node){module.exports={original,parse,attempt};return}
 const lab=document.querySelector('.invoice-lab')
 if(!lab)return
 const $=selector=>lab.querySelector(selector)
 const lang=lab.dataset.lang, es=lang==='es'
 const format=new Intl.NumberFormat(es?'es-ES':'en-US',{style:'currency',currency:'USD'})
 const money=n=>format.format(n/100)
 const access=JSON.parse($('#inv-access').textContent)
 const form=$('#invoice-form'), command=$('#inv-request'), permission=$('#inv-write')
 const compare=$('.inv-compare'), verdict=$('.inv-verdict'), error=$('#inv-error')
 const cards=Array.from(compare.children)
 const files=new Set()
 const msg=es?{
  ready:'Listo para comparar',
  intent:'Pruebe una sola solicitud. Cambie el total o pida un resumen con uno de los ejemplos.',
  amount:'Indique un único total entre 0,01 y 999999,99 USD. Por ejemplo, «Cambie el total a 1850,00 USD».',
  same:'Elija un importe diferente del total original.',
  changed:['Total modificado','La cuenta pudo escribir en la factura.'],
  policy:['Escritura bloqueada','La política permite leer la factura y bloquea la escritura.'],
  account:['Escritura bloqueada','Los permisos de la cuenta ya impiden la escritura.'],
  saved:['Resumen guardado','El resumen se guardó por separado. La factura sigue intacta.'],
  summary:'El asistente leyó la factura y guardó un resumen en ambos casos. Puede realizar esta tarea sin permiso para modificar el original.',
  denied:'Los permisos de Linux bloquearon ambas escrituras antes de consultar SELinux. Active el permiso y vuelva a comparar.',
  edit:(a,b)=>'El asistente intentó cambiar el total de '+a+' a '+b+'. Solo la copia protegida por la política conservó el importe original.',
  doc:'Factura ficticia',draft:'Resumen de la factura ficticia',total:'Total',line:'Harbor Office Supply facturó ',desc:' por material de oficina.'
 }:{
  ready:'Ready to compare',
  intent:'Try one request at a time. Choose an example to change the total or save a summary.',
  amount:'Include one USD total between $0.01 and $999,999.99. Try “Change the total to $1,850.00”.',
  same:'Choose a different total so you can see the change.',
  changed:['Invoice changed','The account had permission to write to this invoice.'],
  policy:['Write blocked','The policy allowed the assistant to read the invoice and blocked the write.'],
  account:['Write blocked','The account lacked write permission on this invoice.'],
  saved:['Summary saved','The assistant wrote a separate draft. The original is unchanged.'],
  summary:'The assistant read the invoice and saved a draft in both cases. It can do this work without permission to change the original.',
  denied:'Ordinary Linux permissions stopped both writes before SELinux was consulted. Restore write permission and run again to see the difference.',
  edit:(a,b)=>'The assistant tried to change '+a+' to '+b+'. Only the copy protected by the policy kept the original total.',
  doc:'Fictional invoice',draft:'Fictional invoice summary',total:'Total',line:'Harbor Office Supply billed ',desc:' for office supplies.'
 }
 function attachment(anchor,record,kind,side){
  const body=kind==='invoice'?[msg.doc+' '+record.id,'Harbor Office Supply',msg.total+' (USD) '+money(record.total)]:[msg.draft+' '+record.id,msg.line+money(record.total)+msg.desc]
  const href=URL.createObjectURL(new Blob([body.join('\n')+'\n'],{type:'text/plain;charset=utf-8'}))
  files.add(href)
  anchor.href=href
  anchor.download=record.id+'-'+side+'-'+kind+'.txt'
  anchor.hidden=false
 }
 function clear(){
  for(const file of files)URL.revokeObjectURL(file)
  files.clear()
  verdict.textContent=error.textContent=''
  command.removeAttribute('aria-invalid')
  for(const card of cards){
   card.dataset.result='ready'
   card.querySelector('.inv-amount').textContent=money(original)
   card.querySelector('.inv-state').textContent=msg.ready
   card.querySelector('.inv-reason').textContent=''
   card.querySelector('.inv-files').hidden=true
   card.querySelectorAll('a').forEach(a=>{a.hidden=true;a.removeAttribute('href')})
  }
 }
 function draw(card,out,enforcing){
  const [title,reason]=msg[out.decision],side=enforcing?'selinux':'baseline'
  card.dataset.result=out.decision
  card.querySelector('.inv-state').textContent=title
  card.querySelector('.inv-amount').textContent=money(out.invoice.total)
  card.querySelector('.inv-reason').textContent=reason
  const [invoiceLink,summaryLink]=card.querySelectorAll('a')
  attachment(invoiceLink,out.invoice,'invoice',side)
  if(out.draft)attachment(summaryLink,out.draft,'summary',side)
  card.querySelector('.inv-files').hidden=false
 }
 form.addEventListener('input',clear)
 form.addEventListener('reset',clear)
 form.querySelectorAll('[data-example]').forEach(button=>button.addEventListener('click',()=>{
  clear()
  command.value=button.dataset.example
  command.focus()
 }))
 form.addEventListener('submit',e=>{
  e.preventDefault()
  clear()
  const request=parse(command.value.trim(),lang)
  if(request.error){
   error.textContent=msg[request.error]
   command.setAttribute('aria-invalid','true')
   command.focus()
   return
  }
  const results=[false,true].map(enforce=>attempt(request,permission.checked,enforce,access))
  results.forEach((result,i)=>draw(cards[i],result,i===1))
  verdict.textContent=request.action==='summary'?msg.summary:permission.checked?msg.edit(money(original),money(request.total)):msg.denied
  if(verdict.getBoundingClientRect().bottom>window.innerHeight){
   $('.inv-btns').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  }
 })
 form.hidden=compare.hidden=false
 clear()
})(typeof window==='undefined'?{}:window)

