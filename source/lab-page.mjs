import {labTime,labSources} from './lab-time.mjs'

const labels=['waiting','prompt','bad','badText','open','failRows','ok','done','gloss','description','stats','before','after','pass','fail','invalid','hidden','missing','cols']
const anchors=['decision','lab-demo','idmc','verify','recover']
const head=cols=>`<thead><tr>${cols.map(col=>`<th scope="col">${col}</th>`).join('')}</tr></thead>`

function simulation(c,es){
 const strings=Object.fromEntries(labels.map(key=>[key,c[key]]))
 const choices=['collection','receipt'].map((value,i)=>`<label><input type="radio" name="lab-term" value="${value}"><span>${c.options[i]}<small>${c.choiceNotes[i]}</small></span></label>`).join('')
 return `<div class="lab" data-lab-time hidden role="region" aria-label="${c.labTitle}">
 <div class="labtop"><div><span>${c.simulation} / IDMC</span><h3>${c.labTitle}</h3></div><button type="button" class="reset">${c.reset}</button></div>
 <div class="panel"><p class="sub">${c.notice}</p>
 <div class="idea"><div class="eyebrow">${c.proposed} · <code>SAMPLE_TS</code></div><b>${c.term}</b><p>${c.aiDesc}</p></div>
 <details><summary>${c.evidence}</summary><p>${c.note}</p></details>
 <fieldset><legend>${c.legend}</legend><div class="choices">${choices}</div></fieldset>
 <button type="button" class="run btn" disabled>${c.run}</button>
 <div class="out" role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></div>
 <button type="button" class="fix btn" hidden>${c.fix}</button>
 <div class="labhead"><strong>${c.rows}</strong><span></span></div>
 <table aria-label="${c.rows}">${head(c.cols)}<tbody></tbody></table></div></div>
 <script type="application/json" id="lab-labels">${JSON.stringify(strings).replaceAll('<','\\u003c')}</script>
 <noscript>${es?'Active JavaScript para probar la simulación.':'Enable JavaScript to try the simulation.'}</noscript>`
}

export function labPage({lang,index,linkTo,life,dataService}){
 const c=labTime[lang], es=lang==='es'
 const section=i=>`<section id="${anchors[i]}"><h2>${c.heads[i]}</h2>`
 const timeline=['08:00','09:00','12:30'].map((t,i)=>`<li><time>${t}</time><span>${c.events[i]}</span></li>`).join('')
 const nav=c.heads.map((h,i)=>`<li><a href="#${anchors[i]}">${i+1}. ${h}</a></li>`).join('')
 const steps=c.steps.map(([title,body])=>`<li><strong>${title}</strong> ${body}</li>`).join('')
 const refs=labSources.map((url,i)=>`<li><a href="${url}" target="_blank" rel="noopener noreferrer">${c.sources[i]}</a></li>`).join('')
 const rows=[[c.stages[0],3,1,2,es?'75 %':'75%'],[c.stages[1],5,1,0,es?'83,3 %':'83.3%']].map(row=>`<tr>${row.map((v,i)=>i?`<td data-label="${c.audit[i]}">${v}</td>`:`<th scope="row" data-label="${c.audit[i]}">${v}</th>`).join('')}</tr>`).join('')
 return `<article class="receipt">
 <div class="lab-hero"><div class="wrap">
 <div><div class="kicker"><a href="${linkTo(index)}">Blog</a> / <a href="${linkTo(life)}">${c.topic}</a> / ${c.category}</div><h1>${c.title}</h1>
 <p class="deck">${c.deck}</p><div class="meta"><b>${c.by}</b><time datetime="2026-12-20">${c.date}</time><span>${c.time}</span></div>
 <div class="actions"><a class="btn" href="#lab-demo">${c.try} ↓</a><a href="#idmc">${c.read}</a></div></div>
 <figure><div class="row"><span class="eyebrow">${c.figure}</span><span class="tiny">${c.timebase}</span></div>
 <figcaption>${c.cap}</figcaption><ol class="events">${timeline}</ol>
 <div class="separator"><div class="slow"><div class="compare"><strong>${c.late} · 4 h 30</strong><span>${c.lateNote}</span></div><div aria-hidden="true" class="scale"><i></i></div></div>
 <div class="fast"><div class="compare"><strong>${c.ontime} · 3 h 30</strong><span>${c.earlyNote}</span></div><div class="scale" aria-hidden="true"><i></i></div></div></div>
 <div class="key tiny">${c.target}</div></figure></div></div>
 <div class="wrap layout"><aside><h3>${c.contents}</h3><ol>${nav}</ol></aside>
 <div class="body">
 ${section(0)}<p>${c.lead}</p><p>${c.example}</p><blockquote>${c.definition}</blockquote><p class="sub">${c.policy}</p></section>
 ${section(1)}<p>${c.labIntro}</p>${simulation(c,es)}</section>
 ${section(2)}<p>${c.how}</p><p>${c.judgment}</p><ol class="steps">${steps}</ol><pre><b>${c.pseudoLabel}</b>${c.pseudo.join('\n').replaceAll('>','&gt;')}</pre></section>
 ${section(3)}<p>${c.verify}</p><table class="audit"><caption>${c.recap}</caption>${head(c.audit)}<tbody>${rows}</tbody></table><p>${c.explain}</p></section>
 ${section(4)}<p>${c.recover}</p><p>${c.recover2}</p></section>
 <section class="cta"><h2>${c.cta}</h2><p>${c.pitch}</p><a class="btn" href="${linkTo(dataService)}">${c.service} →</a></section>
 <section class="refs"><h2>${c.refs}</h2><ul>${refs}</ul></section>
 </div></div></article>`
}
