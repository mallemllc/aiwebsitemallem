(() => {
 'use strict'
 const host=document.querySelector('.guide-openers')
 if(!host||typeof HTMLDialogElement==='undefined'||typeof HTMLDialogElement.prototype.showModal!=='function')return
 const script=document.currentScript
 const here=script.dataset.page
 const loadModule=()=>import(new URL(script.dataset.module,document.baseURI).href)
 const es=document.documentElement.lang==='es',t=(en,sp)=>es?sp:en
 const ui={
  search:t('Search','Buscar'),ask:t('Ask Mallem','Pregunte a Mallem'),close:t('Close','Cerrar'),
  intro:t('What can we help you solve?','¿Qué necesita resolver?'),
  note:t('Ask about a business problem, a field in a data dictionary or a demo. I’ll point you to the relevant Mallem pages.','Pregunte por un problema, un campo de un diccionario o una demo. Le mostraré las páginas de Mallem que pueden ayudarle.'),
  searchPrompt:t('Search services, tools, demos and articles','Buscar servicios, herramientas, demos y artículos'),
  prompt:t('Ask a question…','Escriba su pregunta…'),send:t('Send question','Enviar pregunta'),
  clear:t('Clear search','Borrar búsqueda'),reset:t('New conversation','Nueva conversación'),
  privacy:t('On-device AI · Check the sources. Leave out private data.','IA en su dispositivo · Revise las fuentes. Omita los datos privados.'),
  popular:t('Popular searches','Búsquedas populares'),none:t('No matching pages','No hay páginas que coincidan'),
  noHint:t('Try a shorter phrase or choose one of these topics.','Pruebe una frase más corta o elija uno de estos temas.'),
  askThis:t('Ask Mallem about this','Pregunte a Mallem sobre este tema'),wait:t('Loading the site guide…','Cargando la guía…'),
  fail:t('The guide couldn’t load. Try again or contact Mallem.','No se pudo cargar la guía. Vuelva a intentarlo o contacte con Mallem.'),
  retry:t('Try again','Reintentar'),contact:t('Contact Mallem','Contactar con Mallem'),
  count:n=>es?n+(n===1?' resultado':' resultados'):n+(n===1?' result':' results'),
  more:t('Show more results','Mostrar más resultados')
 }
 const icons={search:'M20.5 20.5 16 16M18 10.6a7.4 7.4 0 1 1-14.8 0 7.4 7.4 0 0 1 14.8 0',ask:'M10 4c.8 6.1 2.4 7.4 8 8.5C12.4 13.6 10.8 15 10 21c-1-6-2.4-7.4-8-8.5C7.6 11.4 9 10.1 10 4ZM18.5 2v6M15.5 5h6',cross:'M6 6l12 12M18 6 6 18',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',arrow:'M5 12h14m-6-6 6 6-6 6',up:'M12 20V4M5 11l7-7 7 7',corner:'M6 18 18 6M7 6h11v11',book:'M5 4h13a1 1 0 0 1 1 1v15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M4 18a2 2 0 0 1 2-2h13M8 4v12'}
 function node(tag,cls,text){
  const el=document.createElement(tag)
  if(cls)el.className=cls
  if(text!==undefined)el.textContent=text
  return el
 }
 function icon(id,size=19){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path')
  for(const [attr,value] of Object.entries({'aria-hidden':'true',width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'}))svg.setAttribute(attr,value)
  p.setAttribute('d',icons[id]);svg.append(p);return svg
 }
 function button(cls,label,action,symbol){
  const el=node('button',cls)
  el.type='button';el.addEventListener('click',action)
  if(symbol){el.append(icon(symbol));el.setAttribute('aria-label',label);el.title=label}
  else el.textContent=label
  return el
 }
 const launchSearch=host.querySelector('[data-guide="search"]'),launchAsk=host.querySelector('[data-guide="ask"]')
 launchSearch.append(icon('search',21));launchAsk.prepend(icon('ask',18))
 const win=node('dialog','mg'),wrap=node('div','mg-wrap'),top=node('div','mg-top')
 const tabs=node('div','mg-tabs'),modes={}
 let mode='ask',engine,device,pendingExplanation,loading,prev=here,renderLimit=6,turns=0
 for(const m of ['ask','search']){
  const b=button('mg-mode',ui[m],()=>activate(m))
  b.prepend(icon(m));tabs.append(b);modes[m]=b
 }
 const reset=button('mg-icon',ui.reset,()=>{intro();field.value='';sync();field.focus()},'reset')
 top.append(tabs,reset,button('mg-icon',ui.close,()=>win.close(),'cross'))
 const chat=node('div','mg-chat'),searchView=node('div','mg-search'),stream=node('div','mg-stream'),feedback=node('div','mg-feedback')
 stream.setAttribute('role','log');stream.setAttribute('aria-live','polite');stream.setAttribute('aria-relevant','additions')
 feedback.setAttribute('role','status')
 const form=node('form','mg-form'),composer=node('div','mg-compose'),field=node('textarea','mg-question')
 field.rows=1;field.maxLength=300;field.placeholder=ui.prompt;field.setAttribute('aria-label',ui.prompt)
 const send=button('mg-send',ui.send,()=>{},'up');send.type='submit'
 composer.append(field,send)
 form.append(composer,node('p','mg-disclaimer',ui.privacy));chat.append(stream,form)
 const finder=node('div','mg-finder'),query=node('input','mg-query'),results=node('div','mg-results'),matchCount=node('div','mg-caption')
 query.type='text';query.autocomplete='off';query.maxLength=150;query.placeholder=ui.searchPrompt;query.setAttribute('aria-label',ui.searchPrompt)
 matchCount.setAttribute('role','status')
 const clear=button('mg-icon',ui.clear,()=>{query.value='';lookup();query.focus()},'cross')
 const askThis=button('mg-ask-this',ui.askThis,()=>{activate('ask');respond(query.value)})
 askThis.prepend(icon('ask'));askThis.append(icon('arrow'))
 finder.append(icon('search',21),query,clear);searchView.append(finder,matchCount,results,askThis)
 wrap.append(top,feedback,chat,searchView);win.append(wrap);document.body.append(win)
 function anchor(item,full=false){
  const a=node('a',full?'mg-result':'mg-source'),details=node('span','mg-link-copy')
  // All destinations come from the generated catalog or a fixed contact anchor.
  if(!/^(?:\/(?!\/)|#)/.test(item.path))throw new Error('Invalid guide destination')
  a.href=item.path
  a.addEventListener('click',e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)win.close()})
  if(full){
   details.append(node('small','',item.category),node('strong','',item.title),node('span','',item.summary))
  }else{
   a.append(icon('book',17));details.append(node('strong','',item.title))
  }
  a.append(details,icon('arrow',17));return a
 }
 const popular=es?['Diccionario de datos','Farmacovigilancia','Informatica CDGC','Parches de Linux','SELinux']:['Data dictionary','Drug Safety','Informatica CDGC','Linux patching','SELinux']
 function lookup(more=false){
  if(!engine)return
  const q=query.value.trim(),items=q?engine.search(q):[]
  clear.hidden=!q;askThis.hidden=!q
  if(!more){renderLimit=6;results.scrollTop=0}
  results.replaceChildren()
  matchCount.textContent=q?(items.length?ui.count(items.length):ui.none):ui.popular
  if(items.length){
   for(const item of items.slice(0,renderLimit))results.append(anchor(item,true))
   if(renderLimit<items.length)results.append(button('mg-more',ui.more,()=>{
    const n=renderLimit;renderLimit+=6;lookup(true)
    results.children[n]?.focus()
   }))
   return
  }
  if(q)results.append(node('p','mg-muted',ui.noHint))
  for(const s of popular){
   const b=button('mg-suggestion',s,()=>{query.value=s;lookup();query.focus()})
   b.prepend(icon('search',16));b.append(icon('corner',16));results.append(b)
  }
 }
 function cancelExplanation(){
  pendingExplanation?.abort()
  pendingExplanation=null
 }
 async function offerExplanation(result,chips,response){
  if(!result.key||!await device.ready()||!chips.isConnected)return
  const short=button('mg-chip mg-simplify',t('Explain in plain language','Explicar en palabras sencillas'),async()=>{
   cancelExplanation()
   const controller=new AbortController()
   pendingExplanation=controller
   const status=node('p','mg-explained',t('Explaining on this device…','Preparando la explicación en su dispositivo…'))
   short.disabled=true
   response.append(status)
   const timeout=setTimeout(()=>controller.abort(),15000)
   const explanation=await device.explain(result.text,controller.signal)
   clearTimeout(timeout)
   if(pendingExplanation!==controller){status.remove();short.disabled=false;return}
   pendingExplanation=null
   if(explanation){
    status.replaceChildren(node('strong','',t('AI explanation','Explicación de la IA')),document.createTextNode(explanation))
    short.remove()
   }else{
    status.textContent=t('The device model is unavailable. The original answer is above.','El modelo no está disponible. La respuesta original aparece arriba.')
    short.remove()
   }
   if(win.open&&mode==='ask')status.scrollIntoView({block:'nearest'})
  })
  short.prepend(icon('ask',15))
  chips.prepend(short)
 }
 function intro(){
  cancelExplanation()
  prev=here;turns=0;reset.hidden=true
  const box=node('div','mg-intro'),mark=node('div','mg-mark')
  mark.append(icon('ask',27))
  box.append(mark,node('h2','',ui.intro),node('p','',ui.note))
  const examples=es?['¿Cómo creo un diccionario de datos a partir de un CSV?','Dos informes no coinciden. ¿Qué hago?','Quiero probar una demo de parches de Linux.']:['How do I turn a CSV into a data dictionary?','Two reports disagree. Where do we start?','Show me a Linux patching demo.']
  if(here!=='home')examples.unshift(t('What is this page about?','¿De qué trata esta página?'))
  for(const s of examples.slice(0,3)){
   const b=button('mg-suggestion',s,()=>respond(s));b.append(icon('corner',17));box.append(b)
  }
  stream.replaceChildren(box)
 }
 function sync(){
  send.disabled=!field.value.trim()
  field.style.height='auto';field.style.height=Math.min(110,Math.max(28,field.scrollHeight))+'px'
 }
 function respond(value){
  if(!engine||!value.trim())return
  cancelExplanation()
  const result=engine.ask(value,prev)
  if(!turns)stream.replaceChildren()
  stream.querySelector('.mg-chips')?.remove()
  const pair=node('div','mg-turn'),response=node('div','mg-answer'),name=node('div','mg-name',ui.ask)
  name.prepend(icon('ask',17))
  response.append(name,node('p','',result.text))
  for(const item of result.links)response.append(anchor(item))
  const chips=node('div','mg-chips')
  for(const text of result.next)chips.append(button('mg-chip',text,()=>respond(text)))
  pair.append(node('p','mg-user',value.trim()),response,chips);stream.append(pair)
  if(stream.children.length>10)stream.firstElementChild.remove()
  offerExplanation(result,chips,response)
  prev=result.key;turns++;reset.hidden=false
  field.value='';sync()
  if(!matchMedia('(pointer: coarse)').matches)field.focus({preventScroll:true})
  stream.scrollTop=pair.offsetTop-12
 }
 function activate(next){
  mode=next
  win.setAttribute('aria-label',ui[mode])
  for(const [k,b] of Object.entries(modes))b.setAttribute('aria-pressed',String(k===mode))
  reset.hidden=!engine||mode==='search'||turns===0
  chat.hidden=!engine||mode!=='ask';searchView.hidden=!engine||mode!=='search'
  if(!engine)return
  if(mode==='search'){lookup();query.focus({preventScroll:true})}
  else{
   sync()
   if(matchMedia('(pointer: coarse)').matches&&!turns)modes.ask.focus({preventScroll:true})
   else field.focus({preventScroll:true})
  }
 }
 async function open(next){
  if(!host.isConnected)return
  if(!win.open)win.showModal()
  activate(next)
  if(engine||loading)return
  feedback.hidden=false;feedback.textContent=ui.wait
  loading=true
  try{
   const {catalog,createGuide,deviceExplainer}=await loadModule()
   device=deviceExplainer(catalog.lang)
   engine=createGuide(catalog);intro();feedback.hidden=true
   if(win.open)activate(mode)
  }catch{
   feedback.replaceChildren(node('p','',ui.fail),button('mg-chip',ui.retry,()=>open(mode)),anchor({title:ui.contact,path:'#contact'}))
  }finally{loading=false}
 }
 launchAsk.addEventListener('click',()=>open('ask'))
 launchSearch.addEventListener('click',()=>open('search'))
 win.addEventListener('close',cancelExplanation)
 win.addEventListener('click',e=>{if(e.target===win)win.close()})
 form.addEventListener('submit',e=>{e.preventDefault();respond(field.value)})
 field.addEventListener('input',sync)
 field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();respond(field.value)}})
 query.addEventListener('input',()=>lookup())
 query.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(e.key==='ArrowDown'){e.preventDefault();results.firstElementChild?.focus()}
  if(e.key==='Enter'&&query.value.trim()){e.preventDefault();(results.querySelector('a')||askThis).click()}
 })
 results.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  const choices=[...results.querySelectorAll('a,button')],i=choices.indexOf(document.activeElement)
  ;(e.key==='ArrowUp'?choices[i-1]||query:choices[i+1]||choices[i])?.focus()
 })
 document.addEventListener('keydown',e=>{
  if(!host.isConnected||e.defaultPrevented||e.isComposing||e.altKey)return
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
   e.preventDefault();open('search')
  }
 })
 host.hidden=false;document.querySelector('header').classList.add('with-guide')
})()
