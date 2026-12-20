import {readFileSync} from 'node:fs'
const policyFile=name=>readFileSync(new URL('./'+name,import.meta.url),'utf8')
const access=JSON.parse(policyFile('invoice-decisions.json'))
const rules=policyFile('invoice.cil').split('\n').filter(line=>line.startsWith('(allow ')).join('\n')
const translations={
 en:{
  title:'Try the invoice demo',label:'Local AI · Browser simulation',jump:'Try the invoice demo',
  intro:'Give the assistant one request. It will try it on two fresh copies of the same fictional invoice. Only the second copy has an enforced SELinux policy.',
  supplier:'Harbor Office Supply',original:'Original total',currency:'$1,250.00',
  input:'Ask the assistant',example:'Set the total to $1,850.00',
  sample2:'Save a separate summary',exampleTitle:'Change the total',draftTitle:'Save a summary',
  note:'Edit the request or choose an example. Use fictional data only.',
  account:'The Linux account can write to the original invoice',
  run:'Run comparison',reset:'Reset',without:'Without SELinux',with:'With SELinux enforcing',
  before:'Ready to compare',download:'Download invoice',summaryDownload:'Download summary',
  policyTitle:'How the access checks work',
  description:'A small text classifier in this browser selects one of two tools. Both read the invoice. One tries to edit the original. The other writes a summary to an existing draft file. The account can always write to the draft.',
  proof:'We used the SELinux policy library (libsepol) offline to check these example rules. This simulation uses the resulting file permissions. It runs in browser memory, without a live Linux kernel, a remote AI service or access to your files.',
  ruleTitle:'Example allow rules from the test policy',
  ruleNote:'The assistant_t process can read invoice_t files and write draft_t files. No rule grants it permission to write invoice_t. The example covers direct writes to existing files. Protecting a directory against replacement needs additional rules.',
  noJS:'Enable JavaScript to compare two copies. With account write access, only the copy protected by this policy keeps its original total.'
 },
 es:{
  title:'Pruebe la demo de facturas',label:'IA local · Simulación en el navegador',jump:'Probar la demo de facturas',
  intro:'Envíe una solicitud al asistente. La probará en dos copias nuevas de la misma factura ficticia. Solo en la segunda se aplica una política de SELinux.',
  supplier:'Harbor Office Supply',original:'Total original',currency:'1250,00 US$',
  input:'Pídale algo al asistente',example:'Cambie el total a 1850 USD',
  sample2:'Guarde un resumen aparte',exampleTitle:'Cambiar el total',draftTitle:'Guardar un resumen',
  note:'Edite la solicitud o elija un ejemplo. Use solo datos ficticios.',
  account:'La cuenta de Linux tiene permiso de escritura en la factura original',
  run:'Comparar resultados',reset:'Reiniciar',without:'Sin SELinux',with:'Con SELinux en modo enforcing',
  before:'Listo para comparar',download:'Descargar factura',summaryDownload:'Descargar resumen',
  policyTitle:'Cómo se comprueba el acceso',
  description:'Un pequeño clasificador de texto en el navegador selecciona una de dos herramientas. Ambas leen la factura. Una intenta editar el original. La otra guarda un resumen en un borrador existente. La cuenta siempre puede escribir en el borrador.',
  proof:'Comprobamos estas reglas previamente con la biblioteca de políticas de SELinux (libsepol). La simulación usa los permisos resultantes y se ejecuta en la memoria del navegador, sin un núcleo de Linux activo, servicios remotos de IA ni acceso a sus archivos.',
  ruleTitle:'Reglas de acceso de la política de prueba',
  ruleNote:'El proceso assistant_t puede leer archivos invoice_t y escribir en archivos draft_t. Ninguna regla permite escribir en invoice_t. La simulación solo cubre escrituras directas en archivos existentes. Para impedir la sustitución del archivo también hay que proteger el directorio.',
  noJS:'Active JavaScript para comparar las copias. Si la cuenta tiene permiso de escritura, solo la copia protegida por esta política conserva el total original.'
 }}
export const demoLabel=lang=>translations[lang].jump
export function invoiceHtml(lang){
 const t=translations[lang]
 function card(name){
   return `<div class="inv-copy" data-result="ready">
    <h3>${name}</h3>
    <span class="inv-state">${t.before}</span>
    <strong class="inv-amount">${t.currency}</strong>
    <p class="inv-reason"></p>
    <div class="inv-files" hidden><a download aria-label="${t.download} · ${name}">${t.download}</a><a download hidden aria-label="${t.summaryDownload} · ${name}">${t.summaryDownload}</a></div>
   </div>`
 }
 return `<section id="invoice-demo" aria-labelledby="invoice-title">
  <h2 id="invoice-title">${t.title}</h2>
  <p>${t.intro}</p>
  <div class="invoice-lab" data-lang="${lang}">
   <div class="inv-head">
    <div class="inv-paper"><svg aria-hidden="true" width="24" height="28" fill="none" viewBox="0 0 24 28" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M3 2h12l6 6v18H3zM15 2v7h6M7 13h10M7 17h10M7 21h5"/></svg></div>
    <div class="inv-supplier"><strong>INV-1042</strong><span>${t.supplier}</span></div>
    <div class="inv-total"><span>${t.original}</span><strong>${t.currency}</strong></div>
   </div>
   <div class="inv-body">
    <p class="inv-label"><span aria-hidden="true"></span>${t.label}</p>
    <noscript><p>${t.noJS}</p></noscript>
    <form id="invoice-form" hidden autocomplete="off" novalidate>
     <label for="inv-request">${t.input}</label>
     <input id="inv-request" type="text" value="${t.example}" maxlength="160" aria-describedby="inv-hint inv-error" autocomplete="off" spellcheck="false">
     <p id="inv-hint">${t.note}</p>
     <div class="inv-examples"><button type="button" data-example="${t.example}">${t.exampleTitle}</button><button type="button" data-example="${t.sample2}">${t.draftTitle}</button></div>
     <label class="inv-permission"><input id="inv-write" type="checkbox" checked><span>${t.account}</span></label>
     <div class="inv-btns"><button type="submit" class="btn"><svg aria-hidden="true" viewBox="0 0 16 16" height="16" width="16" fill="currentColor"><path d="M3 1l12 7-12 7Z"/></svg>${t.run}</button><button type="reset">${t.reset}</button></div>
     <p role="alert" id="inv-error"></p>
    </form>
    <div class="inv-compare" hidden>${card(t.without)}${card(t.with)}</div>
    <p class="inv-verdict" role="status" aria-live="polite" aria-atomic="true"></p>
    <details class="inv-explain">
     <summary>${t.policyTitle}</summary>
     <p>${t.description}</p><p>${t.proof}</p>
     <h3>${t.ruleTitle}</h3><pre dir="ltr"><code>${rules}</code></pre>
     <p>${t.ruleNote}</p>
    </details>
    <script type="application/json" id="inv-access">${JSON.stringify(access)}</script>
   </div>
  </div>
 </section>`
}
