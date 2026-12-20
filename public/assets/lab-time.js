(()=>{
'use strict';
const feed=[
 ['A','08:00','09:00','12:30'],
 ['B','08:35','09:00','13:00'],
 ['C','08:10','08:30','13:10'],
 ['D','10:10','10:35','12:10'],
 ['E','09:10',null,'12:10'],
 ['F','09:00','10:40','10:20']
]
const receiptLog={E:'09:40',F:'09:50'}
function minutes(x){
 if(typeof x!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(x))return null
 const [hour,min]=x.split(':').map(Number)
 return hour*60+min
}
function checkRow([sample,col,rec,fin],corrected){
 const actual=corrected&&receiptLog[sample]||rec
 const [a,b,c]=[col,actual,fin].map(minutes)
 let result='missing',elapsed=null
 if(a!==null&&b!==null&&c!==null){
  if(a>b||b>c)result='sequence'
  else{elapsed=c-b;result=elapsed<=240?'pass':'late'}
 }
 return {sample,col,rec:actual,fin,result,elapsed,changed:rec!==actual}
}
function evaluateLab(mode){
 const rows=feed.map(row=>checkRow(row,mode==='done'))
 if(!['check','done'].includes(mode))return {rows:rows.map(r=>({...r,result:'hidden',elapsed:null})),rate:null}
 const n=rows.filter(r=>r.elapsed!==null).length
 const passed=rows.filter(r=>r.result==='pass').length
 return {rows,passed,n,excluded:rows.length-n,rate:n?Math.round(1000*passed/n)/10:null}
}
if(typeof module!=='undefined'&&module.exports)module.exports={checkRow,evaluateLab,minutes}
if(typeof document!=='undefined'){
 const lab=document.querySelector('[data-lab-time]')
 if(!lab)return
 const lang=document.documentElement.lang
 const c=JSON.parse(document.getElementById('lab-labels').textContent)
 const find=(el,sel)=>el.querySelector(sel)
 // Carry just the simulation step across language links.
 const step=new URLSearchParams(location.search).get('lab')
 let mode=['hold','check','done'].includes(step)?step:'waiting'
 let term=mode==='waiting'?'':mode==='hold'?'collection':'receipt'
 const switches=[...document.querySelectorAll('a.lang')].map(a=>[a,a.getAttribute('href')])
 function render(){
   for(const [link,path] of switches){
    link.href=mode==='waiting'?path:path+'?lab='+mode+'#lab-demo'
   }
   const checked=['check','done'].includes(mode)
   lab.querySelectorAll('input').forEach(i=>i.checked=i.value===term)
   find(lab,'.run').disabled=!term||mode==='done'
   find(lab,'.fix').hidden=mode!=='check'
   const out=find(lab,'.out')
   out.dataset.mode=mode
   const data=evaluateLab(mode)
   const [title,copy]={waiting:[c.waiting,c.prompt],hold:[c.bad,c.badText],check:[c.open,c.failRows],done:[c.ok,c.done]}[mode]
   const percent=(data.rate===null?'—':String(data.rate).replace('.',lang==='es'?',':'.')+(lang==='es'?' %':'%'))
   const metrics=[percent, data.n+'/6',data.excluded]
   out.innerHTML=`<h3>${title}</h3>`+(checked?`<p class="desc"><strong>${c.gloss}</strong> · ${c.description}</p>
    <div class="stats">${c.stats.map((label,i)=>`<div><b>${metrics[i]}</b>${label}</div>`).join('')}</div>`:'')+`<p>${copy}</p>`
   find(lab,'.labhead span').textContent=mode==='done'?c.after:c.before
   const resultText={pass:c.pass,late:c.fail,sequence:c.invalid[1],missing:c.invalid[0],hidden:c.hidden}
   const styles={pass:'good',late:'warn',sequence:'issue',missing:'issue',hidden:'muted'}
   find(lab,'tbody').innerHTML=data.rows.map(r=>{
    const info=resultText[r.result]+(r.elapsed===null?'':' · '+r.elapsed+' min')
    const row=[r.sample,r.col,r.rec||c.missing,r.fin,info]
    return '<tr>'+row.map((x,i)=>{
     const el=i?'td':'th', style=i===4?styles[r.result]:i===2&&r.changed?'changed':''
     return `<${el} ${i?'':'scope="row"'} class="${style}" data-label="${c.cols[i]}">${x}</${el}>`
    }).join('')+'</tr>'
   }).join('')
 }
  const showResult=()=>{
   render()
   const out=find(lab,'.out')
   if(out.getBoundingClientRect().bottom>innerHeight||out.getBoundingClientRect().top<0)out.scrollIntoView({block:'start'})
  }
  lab.addEventListener('change',e=>{
   if(e.target.type!=='radio')return
   term=e.target.value
   mode='waiting'
   render()
  })
  find(lab,'.run').addEventListener('click',()=>{
   if(!term||mode==='done')return
   mode=term==='receipt'?'check':'hold'
   showResult()
  })
  find(lab,'.fix').addEventListener('click',()=>{
   if(mode!=='check')return
   mode='done'
   showResult()
   find(lab,'.out').focus({preventScroll:true})
  })
  find(lab,'.reset').addEventListener('click',()=>{
   term='';mode='waiting'
   find(lab,'details').open=false
   render()
  })
 render()
 lab.hidden=false
}
})()
