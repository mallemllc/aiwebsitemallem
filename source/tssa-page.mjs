import {rollout,references} from './tssa.mjs'

const highlight=s=>s.replace(/(logrotate -d \/etc\/logrotate\.conf|\/(?:etc|opt)\/[a-z/-]+|(?:BLP|CT|BJ|DJ|NSH|CJ)_\w+|0644)/g,'<code>$1</code>')
export function tssaPage({lang,index,linkTo,category,byline,automation,all}){
 const t=rollout[lang], es=lang==='es'
 const choice=(en,spa)=>es?spa:en
 const ids=['template','blpackage','deploy-job','master-job','rollout-demo','report']
 const heading=i=>`<h2 id="${ids[i]}">${t.sections[i]}</h2>`
 const paras=items=>items.map(p=>`<p>${highlight(p)}</p>`).join('')
 return `<article class="post tssa">
 <div class="post-intro"><div class="article-width">
  <a class="article-index" href="${linkTo(index)}">Blog</a>${category(t)}
  <h1>${t.title}</h1><p class="article-deck">${t.deck}</p>${byline(t)}
  <a class="inv-jump" href="#rollout-demo">${t.jump} ↓</a>
 </div></div>
 <div class="article-width read-layout">
 <aside aria-label="${choice('Contents','Contenido')}"><h2>${choice('In this article','En este artículo')}</h2>
 <ol>${t.sections.map((v,i)=>`<li><a class="${i===4?'inv-toc':''}" href="#${ids[i]}">${i===4?t.jump:v}</a></li>`).join('')}</ol>
 <a class="study-link" href="#sources">${choice('References','Referencias')}</a></aside>
 <div class="post-body">
 ${paras(t.intro)}<p class="post-note">${t.environment}</p>
 ${t.steps.map((group,i)=>`${heading(i)}<ol class="exercise-steps">${group.map(([h,p])=>`<li><strong>${h}</strong> ${highlight(p)}</li>`).join('')}</ol>`).join('')}
 <h3>${t.sequenceTitle}</h3>
 <ol class="job-list">${t.sequence.map(([job,what])=>`<li><code>${job}</code><span>${what}</span></li>`).join('')}</ol>
 ${heading(4)}
 <p>${choice('Run the three-server pilot, review its results and decide whether to release the remaining group. Try a failed check on your second run.','Ejecute el piloto en tres servidores, revise el resultado y decida si continúa. Pruebe un fallo en la segunda ejecución.')}</p>
 <div class="fleet" data-lang="${lang}">
 <div class="fleet-head"><span>${choice('Browser simulation','Simulación en el navegador')}</span><strong>120 ${choice('Linux servers','servidores Linux')}</strong></div>
 <div class="fleet-inner">
 <p class="fleet-note">${choice('All servers are fictional. This exercise has no connection to BMC or your infrastructure.','Los servidores son ficticios. La demo no se conecta a BMC ni a su infraestructura.')}</p>
 <noscript>${choice('Enable JavaScript to run the simulation.','Active JavaScript para probar la simulación.')}</noscript>
 <div data-interface hidden>
 <div class="fleet-settings">
 <label>${choice('Rolling limit after pilot','Límite por grupo tras el piloto')}
 <select id="wave-size">${[5,10,25].map(n=>`<option value="${n}">${n} ${choice('servers','servidores')}</option>`).join('')}</select></label>
 <label class="fail-toggle"><input type="checkbox" id="pilot-error">${choice('Simulate a failed pilot check','Simular un fallo en el piloto')}</label>
 </div>
 <div class="fleet-map" aria-hidden="true"></div>
 <div class="fleet-totals"></div>
 <div class="fleet-live" role="status" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
 <div class="fleet-actions">
 <button class="btn" id="fleet-next" type="button"></button>
 <button id="fleet-reset" type="button">${choice('Reset','Reiniciar')}</button></div>
 <div class="fleet-records" hidden>
 <div class="fleet-tools">
 <label>${choice('Server results','Resultados por servidor')}<select id="fleet-filter"></select></label>
 <a id="fleet-export" download="orders-rollout.csv">${choice('Export all 120 rows (CSV)','Descargar 120 filas (CSV)')}</a></div>
 <div class="fleet-table"><table>
 <thead><tr><th>${choice('Server','Servidor')}</th><th>${choice('Group','Grupo')}</th><th>${choice('Result','Resultado')}</th></tr></thead>
 <tbody></tbody></table></div>
 <div class="fleet-pages">
 <button type="button" data-back>${choice('Previous','Anterior')}</button>
 <span></span><button type="button" data-forward>${choice('Next','Siguiente')}</button></div>
 </div></div></div></div>
 <p>${t.benefit}</p>
 ${heading(5)}${paras(t.close)}
 <blockquote>${t.question}</blockquote>
 <h2 id="sources">${t.refTitle}</h2>
 <ul class="sources">${references.map(link=>`<li><a href="${link[2]}" target="_blank" rel="noopener noreferrer">${link[es?1:0]}</a></li>`).join('')}</ul>
 <div class="post-nav"><a class="study-link" href="${linkTo(index)}">${all}</a><a class="study-link" href="${linkTo(automation)}">${t.related}</a></div>
 </div></div></article>`
}
