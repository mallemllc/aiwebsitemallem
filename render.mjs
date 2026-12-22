import {pqc} from './source/pqc.mjs'
import {guidePage,writeGuide} from './source/guide.mjs'
import {homeHtml,homeContact} from './source/home.mjs'
import {aboutPage,aboutHtml} from './source/about.mjs'
import {industryTools,dictionariesHtml} from './source/industry-dictionaries.mjs'
import {toolsPages,freeHtml} from './source/free-tools.mjs'
import {caseCount} from './source/case-count.mjs'
import {labTime} from './source/lab-time.mjs'
import {patching} from './source/patching.mjs'
import {rpmStory} from './source/rpm.mjs'
import {rollout} from './source/tssa.mjs'
import {security} from './source/selinux.mjs'
import {blogPages,blogHtml} from './source/article.mjs'
import {createHash} from 'node:crypto'
import {readFileSync, writeFileSync, mkdirSync, cpSync, rmSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {contact,en,es} from './source/content.mjs'
import {services} from './source/services.mjs'
import {industries,copy} from './source/industries.mjs'
import {demos,demoCopy,lab} from './source/demos.mjs'
import {icon} from './source/icons.mjs'

process.chdir(fileURLToPath(new URL('.',import.meta.url)))
// Generated pages and public assets are rebuilt from the source tree.
rmSync('dist',{recursive:true,force:true})
cpSync('public','dist',{recursive:true})
const ftScripts=['demo-core.js','csv-review.js','dictionary-model.js','dictionary-xlsx.js','dictionary.js']
const exampleScripts=['demo-core.js','dictionary-model.js','dictionary-xlsx.js','industry-dictionaries.js']
const ftVersion=[...new Set([...ftScripts,...exampleScripts,'free-tools.css','industry-dictionaries.css'])].reduce((hash,file)=>hash.update(readFileSync('dist/assets/'+file)),createHash('sha256')).digest('hex').slice(0,12)
const labVersion=createHash('sha256').update(readFileSync('dist/assets/lab-time.js')).update(readFileSync('dist/assets/lab-time.css')).digest('hex').slice(0,12)
const pqcVersion=createHash('sha256').update(readFileSync('dist/assets/pqc.js')).update(readFileSync('dist/assets/pqc.css')).digest('hex').slice(0,12)
const caseVersion=createHash('sha256').update(readFileSync('dist/assets/case-count.js')).update(readFileSync('dist/assets/case-count.css')).digest('hex').slice(0,12)
const patchVersion=createHash('sha256').update(readFileSync('dist/assets/patch.js')).digest('hex').slice(0,12)
const keys=['solutions','services','demos','approach','about']
const blogKinds=new Set(['en','es'].flatMap(lang=>blogPages(lang).map(p=>p.kind)))
const pathFor=(lang,page)=>{
 const prefix=lang==='es'?'es/':''
 if(!page) return prefix
 if(page.kind==='about')return prefix+page.slug+'/'
 if(blogKinds.has(page.kind))return prefix+'blog/'+(page.slug?page.slug+'/':'')
 if(['tools','dictionary','dictionaryIndex','dictionaryEntry'].includes(page.kind))return prefix+toolsPages(lang)[0].slug+'/'+(page.kind==='tools'?'':page.slug+'/')
 if(page.kind==='gallery')return prefix+'demos/'
 const dir=page.kind==='industry'?(lang==='es'?'soluciones':'solutions'):(lang==='es'?'servicios':'services')
 return prefix+dir+'/'+page.slug+'/'
}
const urls=[]
const guideVersion=createHash('sha256').update(readFileSync('public/assets/guide.js')).update(readFileSync('public/assets/guide.css')).digest('hex').slice(0,12)
for (const [lang,c] of Object.entries({en,es})){
 const spanish=lang==='es', offers=services[lang], sectors=industries[lang], t=copy[lang]
 const dc=demoCopy[lang]
 const [hub,dictionary]=toolsPages(lang)
 const collection=industryTools(lang)
 const [dictionaryIndex,...entries]=collection
 const company=aboutPage(lang),homeIntro=homeContact(lang)
 const guideDocs=[]
 const posts=blogPages(lang)
 const originPost=posts.find(p=>p.kind==='cloudflareOrigin')
 const originScript=originPost?'cloudflare-origin-'+createHash('sha256').update(originPost.script).digest('hex').slice(0,12)+'.js':''
 if(originPost)writeFileSync('dist/assets/'+originScript,originPost.script)
 const latestPost=posts.filter(p=>p.date).map(p=>p.modified||p.date).sort().at(-1)
 const pages=[company,...offers,...sectors,...posts,hub,dictionary,...collection,{kind:'gallery',key:'gallery',label:dc.gallery,description:dc.about}]
 for (const page of [null,...pages]){
 const about=page===company
 const examplePage=collection.includes(page),entryPage=page?.kind==='dictionaryEntry'
 const toolPage=page===hub||page===dictionary||examplePage
 const editorial=blogKinds.has(page?.kind), story=editorial&&page.kind!=='blog'
 const labStory=page?.kind==='labTime'
 const countStory=page?.kind==='caseCount'
 const pqcStory=page?.kind==='pqc'
 const originStory=page?.kind==='cloudflareOrigin'
 const focus=originStory?page:pqcStory?pqc[lang]:countStory?caseCount[lang]:labStory?labTime[lang]:page?.kind==='patch'?patching[lang]:page?.kind==='rpm'?rpmStory[lang]:page?.kind==='tssa'?rollout[lang]:security[lang]
 const useCase=page?.kind==='industry', gallery=page?.kind==='gallery'
 const path=pathFor(lang,page)
 const root='../'.repeat(path.split('/').length-1)
 const assets=root+'assets/', output='dist/'+path
 const home=page?root+pathFor(lang,null)+'index.html':''
 const self=contact.site+path
 const altPath=l=>pathFor(l,gallery?page:[aboutPage(l),...services[l],...industries[l],...blogPages(l),...toolsPages(l),...industryTools(l)].find(o=>o.key===page?.key))
 const title=page?.kind==='blog'?page.label:useCase?page.sector+' | '+page.topic+' | Mallem LLC':page?(page.title&&entryPage?page.title:page.label)+' | Mallem LLC':c.title
 const description=page?.focus? page.focus+' · Informatica IDMC, CDGC, MCC':useCase?(page.url?page.pilot:page.report):page?.description||c.description
 const linkTo=p=>root+pathFor(lang,p)+(p?.kind==='cloudflareOrigin'||p?.kind==='pqc'||p?.kind==='caseCount'||countStory?'':'index.html')
 const demoHub=root+pathFor(lang,{kind:'gallery'})+'index.html'
 const demoURL=o=>linkTo(o)+'#demo'
 const picture=o=>o.photo?`<div class="industry-photo single-photo" aria-hidden="true"><img alt="" src="${assets}${o.photo}" loading="${useCase?'eager':'lazy'}" width="1536" height="1024"></div>`:`<div class="industry-photo image-${o.image}" aria-hidden="true"><img alt="" src="${assets}industries.webp" loading="${useCase?'eager':'lazy'}" width="1536" height="1024"></div>`
 const report=o=>!o.url?`<p class="industry-report">${o.report}</p>`:`<p class="industry-report">${o.report.replace(o.org,`<a href="${o.url}" target="_blank" rel="noopener noreferrer" aria-label="${t.source} ${o.org}${o.key==='retail'?' (PDF)':''}">${o.org}</a>`)}</p>`
 const steps=p=>`<div class="sector-list">${p.steps.map(([heading,body])=>`<article>${icon('check',24)}<div><h3>${heading}</h3><p>${body}</p></div></article>`).join('')}</div>`
 const related=useCase&&offers.find(o=>o.key===page.service)
 const options=useCase?[page,...offers]:offers
 // Use editorial dates only. Rebuilding the site does not change a page's lastmod.
 const modified=page?.modified || (story?page.date:page?.kind==='blog'?latestPost:null)
 if(modified && (!/^\d{4}-\d{2}-\d{2}$/.test(modified) ||
    new Date(modified).toISOString().slice(0,10)!==modified || (story && modified<page.date))){
   throw new Error('Invalid sitemap date for '+self)
 }
 urls.push({url:self,modified})
 const brand=`<a class="brand" href="${home}#top" aria-label="${c.home}"><img width="48" height="38" src="${assets}mallem.svg" alt="">Mallem LLC</a>`
 const alt=spanish?'en':'es'
 const language=`<a href="${root}${altPath(alt)}index.html" lang="${alt}" hreflang="${alt}" class="lang">${icon('web',17)}${c.langLink}</a>`
 const shareImage=contact.site+'assets/'+(!page?'city-at-dawn':about?'daybreak':editorial&&!labStory&&!countStory&&!pqcStory&&!originStory?'federal':'data-stack')+'.webp'
 const toolType=o=>o===hub||o===dictionaryIndex?'CollectionPage':'WebApplication'
 const schema=about?{
   "@context":"https://schema.org","@type":"AboutPage",name:title,url:self,description,inLanguage:lang,
   mainEntity:{"@type":"Organization",name:"Mallem LLC",url:contact.site,email:contact.mail,logo:contact.site+"assets/mallem.svg",
    address:{"@type":"PostalAddress",addressLocality:"Ashburn",addressRegion:"VA",addressCountry:"US"}}
 }:toolPage?{"@context":"https://schema.org","@type":toolType(page),name:entryPage?page.title:page.label,url:self,description,inLanguage:lang,
 ...(page===dictionary||entryPage?{applicationCategory:'BusinessApplication',operatingSystem:'Any',offers:{"@type":"Offer",price:0,priceCurrency:'USD'}}:
 {hasPart:(page===hub?[dictionaryIndex,dictionary]:entries).map(item=>({"@type":toolType(item),name:item.title||item.label,url:contact.site+pathFor(lang,item)}))})}:editorial?{"@context":"https://schema.org","@type":story?'BlogPosting':'Blog',headline:page.label,url:self,description,inLanguage:lang,author:{"@type":"Organization",name:'Mallem LLC',url:contact.site},...(story?{datePublished:page.date,image:shareImage,mainEntityOfPage:self}:{} )}:gallery?{"@context":"https://schema.org","@type":"CollectionPage","name":title,"url":self,description,"inLanguage":lang,"mainEntity":{"@type":"ItemList","itemListElement":sectors.map((o,i)=>({"@type":"ListItem","position":i+1,"url":contact.site+pathFor(lang,o)+"#demo","name":demos[lang][o.key].title}))}}:useCase?{"@context":"https://schema.org","@type":"WebPage","name":title,"url":self,description,"inLanguage":lang,"citation":page.url,"publisher":{"@type":"Organization","name":"Mallem LLC","url":contact.site}}:page?{"@context":"https://schema.org","@type":"Service","name":page.label,"serviceType":page.label,"url":self,description,
 "provider":{"@type":"Organization","name":"Mallem LLC","url":contact.site,"email":contact.mail}}:{"@context":"https://schema.org","@type":"Organization","name":"Mallem LLC","url":contact.site,"email":contact.mail,
 "description":c.description,"logo":contact.site+"assets/mallem.svg","address":{"@type":"PostalAddress","addressLocality":"Ashburn","addressRegion":"VA","addressCountry":"US"},
 "hasOfferCatalog":{"@type":"OfferCatalog","name":c.servicesTitle,"itemListElement":offers.map(o=>({"@type":"Offer","itemOffered":{"@type":"Service","name":o.label,"description":o.description,"url":contact.site+pathFor(lang,o)}}))}}
 const html=`<!doctype html>
<html lang="${lang}" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#ffffff">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="en" href="${contact.site}${altPath('en')}">
<link rel="alternate" hreflang="es" href="${contact.site}${altPath('es')}">
<link rel="alternate" hreflang="x-default" href="${contact.site}${altPath('en')}">
<meta property="og:site_name" content="Mallem LLC">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:locale" content="${spanish?'es_US':'en_US'}">
<meta property="og:type" content="${story?'article':'website'}">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${shareImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="${assets}mallem.svg">
<link rel="preload" href="${assets}inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${assets}style.css">
${editorial?'<link rel="stylesheet" href="'+assets+'blog.css">':''}
${pqcStory?`<link rel="stylesheet" href="${assets}pqc.css?v=${pqcVersion}"><script defer src="${assets}pqc.js?v=${pqcVersion}"></script>`:''}
${countStory?`<link rel="stylesheet" href="${assets}case-count.css?v=${caseVersion}"><script defer src="${assets}case-count.js?v=${caseVersion}"></script>`:''}
${labStory?`<link rel="stylesheet" href="${assets}lab-time.css?v=${labVersion}"><script defer src="${assets}lab-time.js?v=${labVersion}"></script>`:''}
${page?.kind==='patch'?`<link rel="stylesheet" href="${assets}patch.css"><script defer src="${assets}patch.js?v=${patchVersion}"></script>`:page?.kind==='rpm'?`<link rel="stylesheet" href="${assets}rpm.css"><script defer src="${assets}rpm.js"></script>`:page?.kind==='tssa'?`<link rel="stylesheet" href="${assets}tssa.css"><script defer src="${assets}tssa.js"></script>`:''}
${page?.kind==='security'?`<link rel="stylesheet" href="${assets}invoice.css"><script defer src="${assets}demo-core.js"></script><script defer src="${assets}invoice.js"></script>`:''}
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script src="${assets}site.js" defer></script>
${about||!page?`<link rel="stylesheet" href="${assets}about.css"><script defer src="${assets}${about?'about':'home'}.js"></script>`:''}
${gallery||useCase?`<link rel="stylesheet" href="${assets}demos.css">`:''}
${useCase?`<script src="${assets}demo-core.js" defer></script>${page.key==='life'?`<link rel="stylesheet" href="${assets}governance.css"><script src="${assets}csv-review.js" defer></script><script src="${assets}governance.js" defer></script>`:`<script src="${assets}demo-ui.js" defer></script>`}`:''}
<link rel="stylesheet" href="${assets}free-tools.css?v=${ftVersion}">
${toolPage?`<link rel="stylesheet" href="${assets}industry-dictionaries.css?v=${ftVersion}">`:''}
${page===dictionary||entryPage?(entryPage?exampleScripts:ftScripts).map(file=>`<script defer src="${assets}${file}?v=${ftVersion}"></script>`).join(''):''}
${!page?`<link rel="stylesheet" href="${assets}home.css">`:''}
${originStory?`<style>${page.styles}</style><script defer src="${assets}${originScript}"></script>`:''}
<link rel="stylesheet" href="${assets}guide.css?v=${guideVersion}">
<script defer src="${assets}guide.js?v=${guideVersion}" data-module="${assets}GUIDE_MODULE" data-page="${page?.key||'home'}"></script>
</head>
<body>
<a href="#main" class="skip">${c.skip}</a>
<header><div class="shell bar">
${brand}
<nav aria-label="${c.navLabel}" id="nav">${c.nav.map((n,i)=>`<a href="${keys[i]==='demos'?demoHub:keys[i]==='about'?linkTo(company):home+'#'+keys[i]}"${about&&keys[i]==='about'?' aria-current="page"':''}>${n}</a>`).join('')}<a href="${linkTo(hub)}" ${toolPage?'aria-current="'+(page===hub?'page':'true')+'"':''}>${hub.label}</a><a href="${linkTo(blogPages(lang)[0])}" ${editorial?'aria-current="page"':''}>Blog</a><a class="guide-contact" href="#contact">${c.contact}</a>${language}</nav>
<div class="header-actions"><div class="guide-openers" hidden>
<button type="button" data-guide="search" aria-label="${spanish?'Buscar en el sitio':'Search site'}" title="${spanish?'Buscar (Ctrl + K)':'Search (Ctrl + K)'}" aria-keyshortcuts="Control+k Meta+k" aria-haspopup="dialog"></button>
<button type="button" data-guide="ask" aria-haspopup="dialog"><span>${spanish?'Pregunte a Mallem':'Ask Mallem'}</span><span>${spanish?'IA':'Ask AI'}</span></button>
</div><a class="btn contact-link" href="#contact">${c.contact}</a>
<button class="menu-button" type="button" aria-label="${c.menu}" aria-controls="nav" aria-expanded="false" hidden>${icon('menu')}${icon('close')}</button></div>
</div></header>
<main id="main">
${about?aboutHtml({page,assets,linkTo,demoHub,posts:blogPages(lang),offers}):toolPage?(examplePage?dictionariesHtml:freeHtml)({lang,page,hub,dictionary,linkTo,collection,posts:blogPages(lang),service:offers.find(o=>o.key==='data')}):editorial?blogHtml({integration:offers.find(o=>o.key==='integration'),lang,page,linkTo,assets,picture,dictionary,safety:entries.find(o=>o.sample.id==='drug-safety'),server:sectors.find(o=>o.key==='federal'),life:sectors.find(o=>o.key==='life'),dataService:offers.find(o=>o.key==='data'),automation:offers.find(o=>o.key==='automation')}):gallery?`
<section class="gallery section"><div class="shell">
<p class="eyebrow">${dc.gallery}</p>
<h1>${dc.title}</h1>
<p class="intro">${dc.about}</p>
<p class="intro"><a class="study-link" href="${linkTo(posts.find(o=>o.key==='pqc'))}#pqc-demo">${spanish?'Probar TLS poscuántico entre F5, NGINX y Kubernetes':'Test post-quantum TLS across F5, NGINX and Kubernetes'}</a><br>
${originPost?`<a class="study-link" href="${linkTo(originPost)}#origin-demo">${originPost.jump}</a><br>`:''}
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='caseCount'))}#case-demo">${caseCount[lang].jump}</a><br>
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='labTime'))}#lab-demo">${spanish?'Revisar una sugerencia de IA con seis muestras de laboratorio':'Review an AI suggestion using six lab samples'}</a><br>
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='patch'))}#patch-demo">${spanish?'Analizar y aplicar parches con BMC TSSA en 12 servidores Linux':'Find and deploy patches with BMC TSSA on 12 Linux servers'}</a><br>
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='rpm'))}#rpm-demo">${spanish?'Probar el laboratorio RPM y BMC TSSA en 24 servidores':'Try the RPM and BMC TSSA lab on 24 servers'}</a><br>
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='tssa'))}#rollout-demo">${spanish?'Probar la demo de BMC TSSA en 120 servidores':'Try the BMC TSSA demo on 120 servers'}</a><br>
<a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='security'))}#invoice-demo">${spanish?'Probar la demo de facturas con SELinux':'Try the SELinux invoice demo'}</a></p>
<div class="demo-cards">${sectors.map(o=>`<article>
${picture(o)}
<div class="demo-body"><p class="eyebrow">${o.sector}</p>
<h2>${demos[lang][o.key].title}</h2>
<p>${demos[lang][o.key].intro}</p>
<a class="study-link" href="${demoURL(o)}" aria-label="${dc.cta} · ${o.sector}">${dc.cta}</a></div></article>`).join('')}</div>
<p class="source-note">${dc.disclosure}</p>
</div></section>
`:useCase?`
<section class="industry-hero"><div class="shell section industry-layout">
<div class="industry-copy">
<a href="${home}#solutions" class="eyebrow">${c.nav[0]} · ${page.sector}</a>
<h1>${page.title}</h1>
${page.focus?`<h2>${page.focus}</h2><p>${page.pilot}</p>
<h2>${t.report}</h2>${report(page)}`:`<h2>${page.url?t.report:t.experience}</h2>${report(page)}
<h2>${page.scope||t.scope}</h2><p>${page.pilot}</p>`}
<div class="actions lab-actions"><a class="btn" href="#demo">${dc.cta}</a>${page.read?`<a class="study-link" href="#pilot">${page.read}</a>`:''}<a class="study-link" href="#contact">${t.talk}</a></div>
</div>
${picture(page)}
</div></section>
${lab(page.key,lang)}
${page.key==='life'?`<div class="shell"><p class="intro"><a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='caseCount'))}">${caseCount[lang].title} →</a><br><a class="study-link" href="${linkTo(blogPages(lang).find(o=>o.key==='labTime'))}#lab-demo">${labTime[lang].title} ${labTime[lang].try} →</a></p></div>`:''}
<section class="section shell split approach industry-plan" id="pilot">
<div><h2>${page.approach||t.approach}</h2><div class="measure"><h3>${t.measure}</h3><p>${page.measure}</p></div>
<h3>${t.delivery}</h3><a class="study-link" href="${linkTo(related)}">${related.label}</a></div>
${steps(page)}
</section>
<div class="shell pilot-note"><a class="study-link" href="${home}#solutions">${t.all}</a><p>${page.url?t.note:t.disclaimer}</p></div>
`:page?`
<section class="solution-intro"><div class="shell solution-grid">
<div>
<a class="eyebrow" href="${home}#services">${c.nav[1]}</a>
<h1>${page.label}</h1>
<p class="intro">${page.intro}</p>
<a class="btn" href="#contact">${page.action}</a>
</div>
<aside class="sample">
<p class="eyebrow">${c.example}</p>
<h2>${page.example}</h2>
<dl>${page.rows.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
<p>${page.lesson}</p>
</aside>
</div></section>
<section class="section shell split approach">
<div><h2>${c.scope}</h2>
<a class="study-link" href="${home}#services">${c.related}</a></div>
${steps(page)}
</section>
<section class="service-examples"><div class="shell">
<h2>${t.title}</h2><div>${sectors.filter(o=>o.service===page.key).map(o=>`<a class="study-link" href="${linkTo(o)}">${o.label}</a>`).join('')}</div>
</div>
</section>`:homeHtml({lang,c,assets,linkTo,demoHub,offers,sectors,picture,report,labels:t,cta:dc.cta,company,hub,dictionary,collection})}
<section id="contact" class="section contact"><div class="shell split">
<div class="contact-info">
<h2>${!page?homeIntro.contact:about?page.contact:useCase?(page.contact||t.first):story?focus.handoff:page&&!gallery&&!editorial&&!toolPage?c.firstStep:c.contactTitle}</h2><p>${!page?homeIntro.hint:about?page.hint:story?focus.hint:page&&!gallery&&!editorial&&!toolPage?page.first:c.contactHelp}</p>
<div class="address">${icon('mail',20)}<a id="email-link" href="mailto:${contact.mail}">${contact.mail}</a>
<button type="button" hidden id="copy" title="${c.copy}" aria-label="${c.copy}" data-copied="${c.copied}" data-manual="${c.manual}">${icon('copy',18)}${icon('check',18)}</button></div>
<p class="location">${icon('location',20)}${c.address}</p>
<p id="copy-status" role="status"></p>
</div>
<form id="inquiry" hidden data-subject="${c.subject}" data-invalid="${c.invalid}" data-fallback="${c.fallback}" data-manual="${c.manualCopy}" data-copied="${c.copied}">
<div class="fields">
<label>${c.name}<input name="name" required autocomplete="name" maxlength="90"></label>
<label>${c.email}<input name="email" type="email" required autocomplete="email" maxlength="140"></label></div>
<label>${c.need}<select name="topic"><option value="">${c.other}</option>${options.map(o=>`<option value="${o.key}" data-prompt="${o.prompt}"${page?.key===o.key||toolPage&&o.key==='data'||story&&o.key===((pqcStory||originStory)?'integration':labStory||countStory?'data':'automation')?' selected':''}>${o.label}</option>`).join('')}</select></label>
<label>${c.message}<textarea name="message" required rows="4" maxlength="900" aria-describedby="hint"></textarea></label>
<small id="hint">${c.hint}</small>
<div class="actions"><button type="submit" class="btn">${icon('mail',19)}${c.draft}</button>
<button type="button" class="text-link" id="copy-message">${c.copyText}</button></div>
<p id="status" role="status">${c.instructions}</p>
</form>
<textarea class="manual" aria-label="${c.copyText}" readonly rows="6" hidden></textarea>
</div></section>
</main>
<footer><div class="shell bar">${brand}<span>© 2026 Mallem LLC. ${c.rights}</span><div>${language}<a href="#top">${c.back}</a></div></div></footer>
</body></html>`
 mkdirSync(output,{recursive:true})
 writeFileSync(output+'index.html',html+'\n')
 guideDocs.push(guidePage({lang,page,path,description,html,demo:useCase?demos[lang][page.key]:null}))
 if(page?.previous) for(const slug of [page.slug,page.previous]){
  const alias = 'dist/'+pathFor(lang,{kind:'industry',slug})
  const target = '../../'+(spanish?'servicios/':'services/')+page.slug+'/index.html'
  mkdirSync(alias,{recursive:true})
  writeFileSync(alias+'index.html',`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><link rel="canonical" href="${self}"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${target}"></head>
<body><a href="${target}">${page.label}</a></body></html>
`)
 }

}
 writeGuide(lang,guideDocs)
}
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({url,modified})=>`  <url><loc>${url}</loc>${modified?'<lastmod>'+modified+'</lastmod>':''}</url>`).join('\n')}
</urlset>
`)
