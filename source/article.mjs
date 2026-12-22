import {originCopy,originPage} from './cloudflare-origin.mjs'
import {pqc,pqcPage} from './pqc.mjs'
import {caseCount,casePage} from './case-count.mjs'
import {labTime} from './lab-time.mjs'
import {labPage} from './lab-page.mjs'
import {patching} from './patching.mjs'
import {patchPage} from './patch-page.mjs'
import {rpmStory} from './rpm.mjs'
import {rpmPage} from './rpm-page.mjs'
import {rollout} from './tssa.mjs'
import {tssaPage} from './tssa-page.mjs'
import {invoiceHtml,demoLabel} from './invoice.mjs'
import {security,sources} from './selinux.mjs'

const posted='2026-12-20'
const casesPosted='2026-12-21'
const labels={
 en:{title:'Mallem LLC Blog',author:'By Mallem LLC',read:'Read the article',all:'All articles',date:'December 20, 2026',about:'Practical guides and interactive demonstrations for teams working with AI, data and enterprise systems.'},
 es:{title:'Blog de Mallem LLC',author:'Por Mallem LLC',read:'Leer el artículo',all:'Todos los artículos',date:'20 de diciembre de 2026',about:'Guías prácticas y demostraciones interactivas para equipos que trabajan con IA, datos y sistemas empresariales.'}
}
export function blogPages(lang){
 const c=labels[lang], a=security[lang]
 return [
  {kind:'blog',label:c.title,key:'blog',description:c.about,slug:''},
  {kind:'security',label:a.title,key:'security',description:a.deck,slug:a.slug,date:posted},
  {kind:'tssa',label:rollout[lang].title,key:'tssa',description:rollout[lang].deck,slug:rollout[lang].slug,date:posted},
  {kind:'rpm',label:rpmStory[lang].title,key:'rpm',description:rpmStory[lang].deck,slug:rpmStory[lang].slug,date:posted},
  {kind:'patch',label:patching[lang].title,key:'patch',description:patching[lang].deck,slug:patching[lang].slug,date:posted},
  {kind:'labTime',label:labTime[lang].title,key:'labTime',description:labTime[lang].deck,slug:labTime[lang].slug,date:posted},
  {kind:'pqc',key:'pqc',label:pqc[lang].title,description:pqc[lang].deck,slug:pqc[lang].slug,date:'2026-12-21'},
  {kind:'caseCount',key:'caseCount',label:caseCount[lang].title,description:caseCount[lang].deck,slug:caseCount[lang].slug,date:casesPosted},
  {...originCopy[lang],kind:'cloudflareOrigin',key:'cloudflareOrigin',label:originCopy[lang].title,description:originCopy[lang].deck,date:'2026-12-22'}
 ]
}
export function blogHtml({lang,page,linkTo,assets,picture,server,automation,life,integration,dataService,dictionary,safety}){
 const c=labels[lang], a=security[lang], [index,first,bmc,rpm,patch,receipt,quantum,counts,origin]=blogPages(lang), es=lang==='es'
 const category=o=>`<p class="article-category">${o.topic} <span>/</span> ${o.category}</p>`
 const byline=o=>{
  if(o===originCopy[lang])return `<p class="article-info"><span>${c.author}</span><time datetime="${origin.date}">${es?'22 de diciembre de 2026':'December 22, 2026'}</time><span>${o.time}</span></p>`
  const december21=o===caseCount[lang]||o===pqc[lang]
  const date=december21?(es?'21 de diciembre de 2026':'December 21, 2026'):c.date
  return `<p class="article-info"><span>${c.author}</span><time datetime="${december21?casesPosted:posted}">${date}</time><span>${o.time}</span></p>`
 }
 const feature=(item,copy,media,anchor,jump)=>`<article>${picture(media)}<div>${category(copy)}<h2><a href="${linkTo(item)}">${copy.title}</a></h2>
  <p>${copy.deck}</p>${byline(copy)}<a class="btn" href="${linkTo(item)}">${c.read}</a>
  <a class="inv-jump inv-index" href="${linkTo(item)}#${anchor}">${jump} ↓</a></div></article>`
 if(page.kind==='blog')return `<section class="shell blog-home">
  <h1>${c.title}</h1>
  ${feature(quantum,pqc[lang],{photo:'pqc-route.svg'},'pqc-demo',pqc[lang].jump)}
  ${feature(origin,originCopy[lang],{photo:'data-stack.webp'},'origin-demo',origin.jump)}
  ${feature(counts,caseCount[lang],{photo:'case-count.svg'},'case-demo',caseCount[lang].jump)}
  ${feature(receipt,labTime[lang],life,'lab-demo',labTime[lang].try)}
  ${feature(patch,patching[lang],{photo:'patch-grid.svg'},'patch-demo',patching[lang].jump)}
  ${feature(rpm,rpmStory[lang],{photo:'rpm-package.svg'},'rpm-demo',rpmStory[lang].jump)}
  ${feature(bmc,rollout[lang],server,'rollout-demo',rollout[lang].jump)}
  ${feature(first,a,{photo:'data-stack.webp'},'invoice-demo',demoLabel(lang))}</section>`
 if(page.kind==='cloudflareOrigin')return originPage({lang,index,linkTo,category,byline})
 if(page.kind==='pqc')return pqcPage({lang,linkTo,index,category,byline,integration})
 if(page.kind==='caseCount')return casePage({lang,linkTo,index,category,byline,dataService,dictionary,safety})
 if(page.kind==='labTime')return labPage({lang,index,linkTo,life,dataService})
 if(page.kind==='patch')return patchPage({lang,index,linkTo,category,byline,automation,all:c.all,rpm})
 if(page.kind==='rpm')return rpmPage({lang,index,linkTo,category,byline,automation,all:c.all,bmc,assets})
 if(page.kind==='tssa')return tssaPage({lang,index,linkTo,category,byline,automation,all:c.all})
 const paras=items=>items.map(p=>`<p>${p}</p>`).join('')
  const heading=i=>`<h2 id="section-${i}">${a.sections[i]}</h2>`
  return `<article class="post">
  <div class="post-intro"><div class="article-width">
   <a class="article-index" href="${linkTo(index)}">Blog</a>${category(a)}
   <h1>${a.title}</h1><p class="article-deck">${a.deck}</p>${byline(a)}<a href="#invoice-demo" class="inv-jump">${demoLabel(lang)} ↓</a>
  </div></div>
  <div class="article-width read-layout">
  <aside aria-label="${es?'Contenido':'Contents'}"><h2>${es?'En este artículo':'In this article'}</h2>
  <ol>${a.sections.map((v,i)=>`<li><a href="#section-${i}">${v}</a></li>${i===1?`<li><a href="#invoice-demo" class="inv-toc">${demoLabel(lang)}</a></li>`:''}`).join('')}</ol>
  <a class="study-link" href="#sources">${a.sources}</a></aside>
  <div class="post-body">
   ${paras(a.intro)}
   ${heading(0)}${paras(a.basics)}
   ${heading(1)}${paras(a.ai)}
   ${invoiceHtml(lang)}
   ${heading(2)}<p>${a.exercise}</p>
   <div class="access-cases">${a.cases.map(([what,result,why],i)=>`<details ${i===2?'open':''}><summary><span>${what}</span><strong class="${i<2?'allow':'deny'}">${result}</strong></summary><p>${why}</p></details>`).join('')}</div>
   ${heading(3)}<ol class="exercise-steps">${a.decision.map(([title,copy])=>`<li><strong>${title}</strong> ${copy}</li>`).join('')}</ol>
   ${heading(4)}${paras(a.proof)}
   <blockquote>${a.question}</blockquote>
   <h2 id="sources">${a.sources}</h2>
   <ul class="sources">${sources.map(link=>`<li><a href="${link[2]}" target="_blank" rel="noopener noreferrer">${link[es?1:0]}</a></li>`).join('')}</ul>
   <div class="post-nav"><a class="study-link" href="${linkTo(index)}">${c.all}</a><a class="study-link" href="${linkTo(automation)}">${a.related}</a></div>
  </div></div></article>`
}
