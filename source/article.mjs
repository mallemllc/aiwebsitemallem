import {invoiceHtml,demoLabel} from './invoice.mjs'
import {security,sources} from './selinux.mjs'

const posted='2026-12-20'
const labels={
 en:{title:'Mallem LLC Blog',author:'By Mallem LLC',read:'Read the article',all:'All articles',date:'December 20, 2026',about:'Practical guides and interactive demonstrations for teams working with AI, data and enterprise systems.'},
 es:{title:'Blog de Mallem LLC',author:'Por Mallem LLC',read:'Leer el artículo',all:'Todos los artículos',date:'20 de diciembre de 2026',about:'Guías prácticas y demostraciones interactivas para equipos que trabajan con IA, datos y sistemas empresariales.'}
}
export function blogPages(lang){
 const c=labels[lang], a=security[lang]
 return [
  {kind:'blog',label:c.title,key:'blog',description:c.about,slug:''},
  {kind:'security',label:a.title,key:'security',description:a.deck,slug:a.slug,date:posted}
 ]
}
export function blogHtml({lang,page,linkTo,picture,server,automation}){
 const c=labels[lang], a=security[lang], [index,first]=blogPages(lang), es=lang==='es'
 const category=o=>`<p class="article-category">${o.topic} <span>/</span> ${o.category}</p>`
 const byline=o=>`<p class="article-info"><span>${c.author}</span><time datetime="${posted}">${c.date}</time><span>${o.time}</span></p>`
 if(page.kind==='blog')return `<section class="shell blog-home">
  <h1>${c.title}</h1>
  <article>${picture(server)}<div>${category(a)}<h2><a href="${linkTo(first)}">${a.title}</a></h2>
  <p>${a.deck}</p>${byline(a)}<a class="btn" href="${linkTo(first)}">${c.read}</a>
  <a class="inv-jump inv-index" href="${linkTo(first)}#invoice-demo">${demoLabel(lang)} ↓</a></div></article></section>`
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
