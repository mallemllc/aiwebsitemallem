import {readFileSync} from 'node:fs'
import {rpmStory} from './rpm.mjs'
import {references} from './tssa.mjs'
const read=name=>readFileSync(new URL('./'+name,import.meta.url),'utf8').trimEnd()
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const docs=[
 ['Red Hat • RPM','Red Hat • RPM','https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html-single/packaging_and_distributing_software/index'],
 ['RPM verification','Verificación de RPM','https://rpm.org/docs/4.20.x/man/rpm.8.html'],
 ['TSSA Depot','Depot de TSSA','https://docs.helixops.ai/bin/Automation-DevSecOps/Server-Automation/TrueSight-Server-Automation/tssa244/Using/Deploying-files-and-applications-using-packages-and-depot-objects/Adding-software-to-the-Depot/'],
 references[5],references[6],references[7],references[9]
]
const ids=['rpm-demo','command','spec','build','sign','deploy','recover']
const pkg='orders-logcheck-1.0.0-1.noarch.rpm'
export function rpmPage({lang,index,linkTo,category,byline,automation,all,bmc,assets}){
 const r=rpmStory[lang], es=lang==='es', t=(a,b)=>es?b:a
 const head=i=>`<h2 id="${ids[i]}">${r.sections[i]}</h2>`
 const code=(name,lines)=>`<div class="rpm-snippet"><div><span>${name}</span><button type="button" hidden data-copy-rpm>${t('Copy','Copiar')}</button></div><pre tabindex="0"><code>${escape(lines)}</code></pre></div>`
 const steps=items=>`<ol class="exercise-steps">${items.map(([title,txt])=>`<li><strong>${escape(title)}</strong> ${escape(txt)}</li>`).join('')}</ol>`
 const radio=(name,values,legend)=>`<fieldset><legend>${legend}</legend><div class="rpm-choice">${values.map(([value,caption],i)=>`<label><input type="radio" name="${name}" value="${value}" ${i?'':'checked'}><span>${caption}</span></label>`).join('')}</div></fieldset>`
 const kit=`<a class="study-link" href="${assets}Mallem-RPM-Lab.zip" download>${r.kit} (ZIP)</a>`
 const demo=`<section class="rpm-lab" data-rpm hidden aria-label="${r.jump}">
  <div class="rpm-top"><div><span>${t('Browser simulation','Simulación local')}</span><strong>orders-logcheck</strong></div><button type="button" id="rpm-reset">${t('Start over','Reiniciar')}</button></div>
  <ol class="rpm-track">${[t('Build','Crear'),t('Depot','Depot'),t('Pilot','Piloto'),t('Rollout','Grupos')].map(s=>`<li>${s}</li>`).join('')}</ol>
  <div class="rpm-body">
  <div id="rpm-editor">
   <p>${t('Choose the executable mode and the name listed under %files. Try 0644 to see why the build fails.','Elija los permisos y el nombre en %files. Pruebe 0644 para ver por qué falla.')}</p>
   <div class="rpm-fields">
    ${radio('mode',[['0755','0755'],['0644','0644']],t('File permissions','Permisos'))}
    ${radio('file',[['ok','orders-logcheck'],['typo','orders-logcheck-typo']],t('File in the manifest','Archivo en el manifiesto'))}
   </div>
   <pre class="rpm-preview"><code></code></pre>
  </div>
  <div id="rpm-artifact" hidden>
   <div class="rpm-pkg"><span>${t('Package contents','Contenido del paquete')}</span><strong>${pkg}</strong><code>0755 &nbsp; /usr/bin/orders-logcheck</code></div>
   <p>${t('For the simulation, assume your release team has signed the build and verified it in a lab. The downloadable sample is unsigned.','La simulación supone que el equipo firmó y verificó la versión en el laboratorio. El ejemplo descargable no está firmado.')}</p>
  </div>
  <div id="rpm-options" hidden class="rpm-fields">
   ${radio('usage',[['94','94%'],['72','72%']],t('Disk use on pilot 02','Uso de disco del piloto 02'))}
   ${radio('batch',[['7','7'],['4','4'],['14','14']],t('Servers per group','Servidores por grupo'))}
  </div>
  <div id="rpm-targets" hidden>
   <div class="rpm-map-title"><strong>${t('24 Linux servers','24 servidores Linux')}</strong><a id="rpm-csv" download="orders-logcheck-rollout.csv">${t('Export CSV','Exportar CSV')}</a></div>
   <div class="rpm-map" role="group" aria-label="${t('Select a server for details','Seleccione un servidor para ver detalles')}"></div>
   <div class="rpm-legend"></div>
   <div class="rpm-inspect" aria-live="polite"></div>
  </div>
  <div class="rpm-progress" role="status" aria-atomic="true"><h3></h3><p></p></div>
  <div class="rpm-actions"><button type="button" class="btn" id="rpm-next"></button><button type="button" id="rpm-backout" hidden>${t('Restore both pilots','Restaurar los dos pilotos')}</button></div>
  </div>
 </section>`
 return `<article class="post rpm-story">
 <div class="post-intro"><div class="article-width">
 <a class="article-index" href="${linkTo(index)}">Blog</a>${category(r)}
 <h1>${r.title}</h1><p class="article-deck">${r.deck}</p>${byline(r)}
 <div class="exercise-links"><a class="btn" href="#rpm-demo">${r.jump}</a><a class="study-link" href="#command">${r.guide}</a></div>
 </div></div>
 <div class="article-width read-layout">
 <aside aria-label="${t('Contents','Contenido')}"><h2>${t('In this article','En este artículo')}</h2>
 <ol>${r.sections.map((label,i)=>`<li><a href="#${ids[i]}">${label}</a></li>`).join('')}</ol>${kit}
 <p>${t('Unsigned RPM for inspection only.','RPM sin firmar solo para inspección.')}</p></aside>
 <div class="post-body">
 <p>${r.lead}</p><p>${r.why}</p>
 ${head(0)}<p class="post-note">${r.about}</p>${demo}
 <noscript>${t('Enable JavaScript for the interactive lab. The guide and files are available below.','Active JavaScript para probar el laboratorio. La guía y los archivos están disponibles abajo.')}</noscript>
 <div class="rpm-files">${kit}<p>${r.note}</p></div>
 ${head(1)}<p>${r.setup}</p>
 ${code(t('Build workspace','Directorio de trabajo'),`sudo dnf install rpm-build
mkdir -p ~/rpmbuild/{BUILD,BUILDROOT,RPMS,SOURCES,SPECS,SRPMS}
cd ~/rpmbuild`)}
 <p>${r.source}</p>
 ${code('SOURCES/orders-logcheck',read('orders-logcheck'))}
 <p>${r.meaning}</p>
 ${head(2)}<p>${r.spec}</p>
 ${code('SPECS/orders-logcheck.spec',read('orders-logcheck.spec'))}
 ${steps(r.fields)}
 ${head(3)}<p>${r.build}</p>
 ${code(t('Build account','Cuenta de construcción'),`rpmbuild -ba SPECS/orders-logcheck.spec
pkg="$HOME/rpmbuild/RPMS/noarch/${pkg}"
rpm -qpi "$pkg"
rpm -qplv "$pkg"
rpm -qpR "$pkg"
rpm -qp --scripts "$pkg"`)}
 <p>${r.inspect}</p>
 ${head(4)}<p>${r.signed}</p>
 ${code(t('Signed file on the test server','Archivo firmado en el servidor de prueba'),`pkg="./${pkg}"
rpmkeys --checksig --verbose "$pkg"
sha256sum "$pkg"`)}
 <p>${r.lab}</p>
 ${code(t('Test server after approval','Servidor de prueba tras la aprobación'),`sudo dnf install "./${pkg}"
rpm -q --qf '%{NAME}-%{VERSION}-%{RELEASE}.%{ARCH}\\n' orders-logcheck
rpm -V orders-logcheck
/usr/bin/orders-logcheck --version
/usr/bin/orders-logcheck
echo "$?"`)}
 <p>${r.verify}</p>
 ${head(5)}<p>${r.deploy}</p>${steps(r.jobs)}
 <p><a href="${linkTo(bmc)}">${r.previous}</a></p>
 ${head(6)}${r.close.map(s=>`<p>${s}</p>`).join('')}
 <blockquote>${r.quote}</blockquote>
 <h2 id="rpm-sources">${t('Technical references','Referencias técnicas')}</h2>
 <ul class="sources">${docs.map(d=>`<li><a href="${d[2]}" target="_blank" rel="noopener noreferrer">${d[es?1:0]}</a></li>`).join('')}</ul>
 <div class="post-nav"><a href="${linkTo(index)}">${all}</a><a href="${linkTo(automation)}">${r.related}</a></div>
 </div></div></article>`
}
