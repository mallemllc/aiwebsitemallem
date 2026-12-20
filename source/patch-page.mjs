import {patching,patchRefs} from './patching.mjs'

const ids=['patch-demo','catalog','analysis','results','remediation','verification']
export function patchPage({lang,index,linkTo,category,byline,automation,all,rpm}){
 const r=patching[lang], es=lang==='es', t=(a,b)=>es?b:a
 const head=i=>`<h2 id="${ids[i]}">${r.sections[i]}</h2>`
 const steps=items=>`<ol class="exercise-steps">${items.map(([label,body])=>`<li><strong>${label}</strong> ${body.replaceAll(' > ',' &gt; ')}</li>`).join('')}</ol>`
 const lab=`<section class="patch-lab" data-patch hidden aria-label="${r.jump}">
  <div class="patch-bar"><div><span>${t('Browser simulation','Simulación local')} / RHEL 9</span><strong>${t('Order processing','Procesamiento de pedidos')}</strong></div>
  <button type="button" id="patch-reset">${t('Start over','Reiniciar')}</button></div>
  <div class="patch-metrics"></div>
  <div class="patch-panel">
   <div class="patch-status" role="status" aria-atomic="true"><h3></h3><p></p></div>
   <div id="patch-scope" hidden>
    <fieldset><legend>${t('Select advisories for a new scoped analysis','Seleccione avisos para un nuevo análisis limitado')}</legend>
    ${[['OpenSSL',t('Critical','Crítica')],['Kernel',t('Important · reboot','Importante · reinicio')],[t('System tools','Herramientas'),t('Moderate','Moderada')]].map(([name,level],i)=>`<label><input type="checkbox" value="${i+1}" checked><span>LAB-0${i+1} · ${name}</span><small>${level}</small><b></b></label>`).join('')}
    </fieldset>
    <label class="patch-error"><input type="checkbox" id="patch-fail">${t('Simulate low staging space on the pilot','Simular falta de espacio temporal en el piloto')}</label>
   </div>
   <div class="patch-actions"><button type="button" class="btn" id="patch-next"></button>
    <a id="patch-csv" download="mallem-patch-lab.csv" hidden>${t('Export CSV','Exportar CSV')}</a></div>
  </div>
  <div class="patch-fleet"><div class="patch-caption"><strong>${t('Server view','Vista por servidor')}</strong><span>orders-01 → orders-12</span></div>
   <div class="patch-grid" role="group" aria-label="${t('Inspect a server','Examinar un servidor')}"></div>
   <div class="patch-detail" aria-live="polite"></div>
  </div>
 </section>`
 return `<article class="post patch-story">
 <div class="post-intro"><div class="article-width">
  <a class="article-index" href="${linkTo(index)}">Blog</a>${category(r)}
  <h1>${r.title}</h1><p class="article-deck">${r.deck}</p>${byline(r)}
  <div class="patch-links"><a class="btn" href="#patch-demo">${r.jump}</a><a class="study-link" href="#catalog">${r.guide}</a></div>
 </div></div>
 <div class="article-width read-layout">
 <aside aria-label="${t('Contents','Contenido')}"><h2>${t('In this article','En este artículo')}</h2>
 <ol>${r.sections.map((label,i)=>`<li><a href="#${ids[i]}">${label}</a></li>`).join('')}</ol>
 <a class="inv-toc" href="${linkTo(rpm)}">${r.previous} →</a></aside>
 <div class="post-body">
 <p>${r.intro}</p><p>${r.context}</p>
 ${head(0)}<p>${r.introLab}</p>${lab}
 <noscript>${t('Enable JavaScript to run the lab.','Active JavaScript para probar el laboratorio.')}</noscript>
 <p class="patch-note">${r.demoNote}</p>
 ${head(1)}<p>${r.before}</p>${steps(r.catalog)}
 ${head(2)}${steps(r.analysis)}
 ${head(3)}<p>${r.read}</p>${steps(r.views)}<p>${r.math}</p>
 ${head(4)}<blockquote>${r.scope}</blockquote>${steps(r.remediate)}
 ${head(5)}<p>${r.verify}</p><p>${r.commands}</p>
 <pre tabindex="0"><code>dnf updateinfo list updates security
rpm -q kernel-core
uname -r</code></pre>
 <p>${r.after}</p><p>${r.recovery}</p><p>${r.close}</p>
 <blockquote>${r.question}</blockquote>
 <p><a href="${linkTo(rpm)}">${r.previous}</a></p>
 <h2 id="patch-sources">${t('Technical references','Referencias técnicas')}</h2>
 <ul class="sources">${patchRefs.map(d=>`<li><a href="${d[2]}" target="_blank" rel="noopener noreferrer">${d[es?1:0]}</a></li>`).join('')}</ul>
 <div class="post-nav"><a href="${linkTo(index)}">${all}</a><a href="${linkTo(automation)}">${r.related}</a></div>
 </div></div></article>`
}
