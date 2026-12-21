import {samples} from './dictionary-samples.mjs'
import {icon} from './icons.mjs'
import model from '../public/assets/dictionary-model.js'
import examples from '../public/assets/industry-dictionaries.js'

const routes={
 'drug-safety':['drug-safety','seguridad-de-los-medicamentos','shield'],
 life:['lab-sample-tracking','seguimiento-de-muestras','data'],
 health:['appointment-scheduling','programacion-de-citas','health'],
 finance:['payment-reconciliation','conciliacion-de-pagos','bank'],
 retail:['product-listings','fichas-de-productos','shop'],
 factory:['batch-yield','rendimiento-por-lote','platform'],
 freight:['shipment-delivery','entrega-de-envios','pipeline'],
 federal:['linux-patch-verification','verificacion-de-parches-linux','screen']
}
export function industryTools(lang){
 const i=lang==='es'?1:0
 const index={key:'dictionaryIndex',kind:'dictionaryIndex',
   label:i?'Diccionarios de datos por sector':'Industry data dictionaries',
   slug:i?'diccionarios-de-datos-por-sector':'industry-data-dictionaries',
   description:i?'Explore ocho diccionarios de datos de siete sectores. Pruebe reglas de calidad y descargue plantillas de Excel y ejemplos CSV.':'Explore eight data dictionaries across seven industries. Test quality rules and download Excel templates and sample CSVs.'}
 const items=samples.map(sample=>{
   const label=sample.title[i],route=routes[sample.id]
   return {key:'dictionary-'+sample.id,kind:'dictionaryEntry',slug:index.slug+'/'+route[i],icon:route[2],
     label,industry:sample.name[i],sample,
     title:i?'Diccionario de datos de '+label:label+' data dictionary',
     description:sample.summary[i]+(i?' Descargue el diccionario de Excel y el ejemplo CSV.':' Download the Excel dictionary and sample CSV.')}
 })
 return [index,...items]
}
const esc=str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const arrow='<span aria-hidden="true">→</span>'
const download='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 3v13M6 10l6 6 6-6"/></svg>'
export function dictionariesHtml({lang,page,hub,dictionary,linkTo,service,collection,posts}){
 const [index,...items]=collection
 const i=lang==='es'?1:0,t=(en,es)=>i?es:en
 const back=`<a href="${linkTo(hub)}" class="ft-back">← ${hub.label}</a>`
 const generatorURL=linkTo(dictionary)+(page.sample?'?dictionary='+page.sample.id:'')
 const generator=`<a class="study-link" href="${generatorURL}">${dictionary.label} ${arrow}</a>`
 const serviceLink=`<a class="study-link" href="${linkTo(service)}">${t('Explore data governance services','Conozca los servicios de gobierno de datos')} ${arrow}</a>`
 if(page===index){
   return `<section class="ft-main dd-index"><div class="shell">
     ${back}<h1>${index.label}</h1>
     <p class="ft-lead">${t('Start with a business problem. Review the definitions, try a correction and download an Excel dictionary or a sample CSV. All data is fictional.','Elija un problema de negocio. Revise las definiciones, pruebe una corrección y descargue el diccionario de Excel o un CSV de ejemplo. Todos los datos son ficticios.')}</p>
     <div class="dd-grid">${items.map(item=>`<a class="dd-card" href="${linkTo(item)}">
       <div class="dd-icon">${icon(item.icon,24)}</div><div><p class="eyebrow">${item.industry}</p>
       <h2>${item.label}</h2><p>${esc(item.sample.summary[i])}</p></div>${arrow}
     </a>`).join('')}</div>
     <div class="dd-links">${generator} ${serviceLink}</div>
   </div></section>`
 }
 const s=page.sample,field=s.fields[s.index],isSafety=s.id==='drug-safety'
 const guide=isSafety&&posts.find(p=>p.key==='caseCount')
 const notes=isSafety?examples.safetyNotes(i):null
 const fields=examples.entries(s,i,false)
 const grouped=items.filter(item=>item.industry===page.industry)
 const heading=t('Business term','Término de negocio')
 const cellHeads=list=>list.map(str=>`<th scope="col">${esc(str)}</th>`).join('')
 const menu=`<details class="dd-picker"><summary>${t('Switch dictionary','Cambiar de diccionario')}</summary>
  <div>${items.map(item=>`<a href="${linkTo(item)}" ${item.key===page.key?'aria-current="page"':''}>${item.industry} · ${item.label}</a>`).join('')}</div>
 </details>`
 return `<section class="ft-main dd-entry"><div class="shell">
   <div class="dd-bar"><div class="dd-trail">${back}<span aria-hidden="true">/</span><a class="ft-back" href="${linkTo(index)}">${index.label}</a></div>${menu}</div>
   <div class="dd-context"><p class="eyebrow">${page.industry}</p>
    ${grouped.length>1?`<div class="dd-switch">${grouped.map(item=>`<a href="${linkTo(item)}" ${page===item?'aria-current="page"':''}>${item.label}</a>`).join('')}</div>`:''}
   </div>
   <article id="dd-sheet" data-corrected="false">
    <div class="dd-head"><div><h1>${page.label}</h1><p>${esc(s.summary[i])}</p>
     <p class="dd-meta">${t('8 fields · 3 synthetic rows · 1 interactive check','8 campos · 3 filas ficticias · 1 control interactivo')}</p></div>
     <div class="dd-js"><div class="dd-buttons"><button class="btn" id="dd-xlsx" type="button">${download} ${t('Excel dictionary','Diccionario Excel')}</button>
     <button class="btn secondary" id="dd-csv" type="button">${download} ${t('Sample CSV','CSV de ejemplo')}</button></div><p id="dd-notice" role="status"></p></div>
    </div>
    <noscript>${t('Enable JavaScript for interactive checks and downloads.','Active JavaScript para probar las reglas y descargar archivos.')}</noscript>
    <section id="dd-panel">
     <div><p class="eyebrow">${t('Featured check','Regla destacada')} · ${esc(s.raw[1][0])} · <code>${field[0]}</code></p>
       <h2>${esc(field[6+i])}</h2><p id="dd-message">${esc(s.issue[i])}</p>
       <p id="dd-outcome" role="status"></p></div>
     <button class="btn secondary dd-js" id="dd-fix" type="button">${t('Try a correction','Probar una corrección')}</button>
    </section>
    ${isSafety?`<details class="dd-safety">
     <summary>${t('How the drug safety check works and what the codes mean','Cómo funciona el control de farmacovigilancia y qué significan los códigos')}</summary>
     <p>${esc(notes[0][1])}</p><dl>${notes.slice(1,-2).map(([code,note])=>`<div><dt><code>${code}</code></dt><dd>${esc(note)}</dd></div>`).join('')}</dl>
     <p>${esc(notes.at(-2)[1])}</p>
     <a class="study-link" target="_blank" rel="noopener noreferrer" href="${examples.safetySource}">${t('ICH E2B(R3) implementation guide','Guía de implementación de ICH E2B(R3)')} · E.i.3.2, C.1.4, C.1.5 (PDF) ↗</a>
    </details>`:''}
    <div class="dd-bar dd-js"><div class="dd-switch">
     <button type="button" id="dd-dictionary" aria-controls="dd-fields" aria-pressed="true">${t('Dictionary','Diccionario')}</button>
     <button type="button" id="dd-sample" aria-controls="dd-rows" aria-pressed="false">${t('Sample rows','Filas de ejemplo')}</button></div>
     <input type="search" autocomplete="off" id="dd-find" placeholder="${t('Search fields','Buscar campos')}" aria-label="${t('Search fields','Buscar campos')}">
    </div>
    <div id="dd-fields">
     <table aria-label="${page.title}"><thead><tr>${cellHeads([heading,t('Type','Tipo'),t('Definition','Definición'),t('Suggested quality rule','Regla de calidad sugerida')])}</tr></thead>
     <tbody>${fields.map((r,j)=>`<tr${j===s.index?' class="dd-mark"':''}><th scope="row">${esc(r.term)} <code>${esc(r.field)}</code></th>
       <td>${model.types[r.type][i]}</td><td>${esc(r.description)}</td><td data-label="${t('Check','Regla')}">${esc(r.rule)}</td></tr>`).join('')}</tbody></table>
     <p id="dd-none" role="status" hidden>${t('No matching fields. Try another term.','No hay coincidencias. Pruebe otro término.')}</p>
    </div>
    <div id="dd-rows" tabindex="0" role="region" aria-label="${t('Sample data','Datos de ejemplo')}" hidden>
     <table><thead><tr>${cellHeads(s.fields.map(f=>f[0]))}</tr></thead>
     <tbody>${s.raw.map((row,j)=>`<tr>${row.map((v,k)=>`<td${j===1&&k===s.index?' id="dd-value" class="dd-mark"':''}>${esc(v||'—')}</td>`).join('')}</tr>`).join('')}</tbody></table>
    </div>
    <p id="dd-footnote"></p>
    <script type="application/json" id="dd-dataset">${JSON.stringify(s).replaceAll('<','\\u003c')}</script>
   </article>
   ${guide?`<div class="dd-links"><a class="study-link" href="${linkTo(guide)}">${guide.label} ${arrow}</a></div>`:''}
   <div class="dd-links"><p>${t('Use this dictionary to get suggestions for your own CSV in the','Use este diccionario para obtener sugerencias para su CSV en el')} ${generator}</p> ${serviceLink}</div>
 </div></section>`
}
