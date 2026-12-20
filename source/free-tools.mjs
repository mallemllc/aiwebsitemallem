import {icon} from './icons.mjs'

export function toolsPages(lang){
  const es=lang==='es'
  return [
    {key:'tools',kind:'tools',slug:es?'herramientas-gratuitas':'free-tools',
      label:es?'Herramientas gratuitas':'Free Tools',
      description:es?'Explore herramientas gratuitas de Mallem LLC para documentar datos y revisar su calidad desde el navegador.':'Explore free tools from Mallem LLC to document datasets and check data quality in your browser.'},
    {key:'dictionary',kind:'dictionary',slug:es?'generador-diccionario-de-datos-ia':'ai-data-dictionary-generator',
      label:es?'Generador de diccionarios de datos con IA':'AI Data Dictionary Generator',
      description:es?'Elija un sector y convierta un CSV en un diccionario de Excel con términos, descripciones y reglas de calidad sugeridas por IA.':'Choose an industry and turn a CSV into an Excel data dictionary with AI suggestions for business terms, column descriptions and data quality rules.'}
  ]
}
const transfer=upload=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4M12 3v13${upload?'M6 9l6-6 6 6':'M6 10l6 6 6-6'}"/></svg>`

export function freeHtml({lang,page,hub,dictionary,linkTo,collection,service}){
  const es=lang==='es',t=(en,spanish)=>es?spanish:en
  const [index,...samples]=collection
  const catalog=samples.map(item=>({
    ...item.sample,industryId:item.sample.id==='drug-safety'?'life':item.sample.id,
    industry:item.industry,label:item.label,href:linkTo(item)
  }))
  const sectors=[...new Map(catalog.map(d=>[d.industryId,d.industry]))]
  const privacy=`<p class="ft-private">${icon('shield',20)}${t('Your CSV stays in this browser tab. No account needed.','Su archivo CSV se procesa en esta pestaña. No necesita una cuenta.')}</p>`
  const example=`<aside class="ft-preview">
    <div class="ft-between"><strong>${icon('data',19)} ${t('Sample entry','Ejemplo de ficha')}</strong><span>CSV → XLSX</span></div>
    <div class="ft-flow"><code>cust_id</code> <span aria-hidden="true">→</span> ${t('Customer ID','ID de cliente')}</div>
    <p>${t('Code linking records for the same customer.','Código que relaciona registros del mismo cliente.')}</p>
    <dl>
      <div><dt>${t('Data type','Tipo de dato')}</dt><dd>${t('Text','Texto')}</dd></div>
      <div><dt>${t('Completeness','Completitud')}</dt><dd>${t('5 of 5','5 de 5')} <span>100%</span></dd></div>
    </dl>
    <div class="ft-check">${icon('check',18)}${t('Preserve leading zeros and validate the identifier format.','Conserve los ceros iniciales y valide el formato del código.')}</div>
  </aside>`
  if(page.kind==='tools')return `<section class="ft-main ft-hub"><div class="shell">
    <h1>${hub.label}</h1>
    <p class="ft-lead">${t('Document your data and spot gaps before you share it with your team.','Documente sus datos y detecte vacíos antes de compartirlos con su equipo.')}</p>
    <article class="dd-feature">
      <div><p class="eyebrow">${t('8 dictionaries · 7 industries','8 diccionarios · 7 sectores')}</p>
      <h2>${index.label}</h2>
      <p>${t('Explore business terms and quality rules with fictional data. Try a correction, then download the Excel dictionary and sample CSV.','Explore términos y reglas de calidad con datos ficticios. Pruebe una corrección y descargue el diccionario de Excel y el CSV de ejemplo.')}</p>
      <a class="btn secondary" href="${linkTo(index)}">${t('Explore dictionaries','Explorar diccionarios')} <span aria-hidden="true">→</span></a></div>
      <div class="dd-feature-list">${['drug-safety','life','finance'].map(id=>samples.find(p=>p.sample.id===id)).map(item=>`<a href="${linkTo(item)}">${icon(item.icon,22)}<span><small>${item.industry}</small>${item.label}</span><span aria-hidden="true">→</span></a>`).join('')}</div>
    </article>
    <article class="ft-panels ft-card"><div>
      <p class="eyebrow">${t('Data governance','Gobierno de datos')}</p>
      <h2>${dictionary.label}</h2>
      <p>${dictionary.description}</p>
      <a class="btn" href="${linkTo(dictionary)}">${t('Open generator','Abrir generador')} <span aria-hidden="true">→</span></a>
      ${privacy}
    </div>${example}</article>
  </div></section>`
  return `<section class="ft-main"><div class="shell">
    <a class="ft-back" href="${linkTo(hub)}">← ${hub.label}</a>
    <h1>${dictionary.label}</h1>
    <p class="ft-lead">${t('Choose your industry and upload a CSV. Review suggested terms, descriptions and quality rules, then download your Excel dictionary.','Elija un sector y seleccione un CSV. Revise los términos, las descripciones y las reglas de calidad sugeridas y descargue el diccionario en Excel.')}</p>
    <noscript>${t('Enable JavaScript to process a CSV in this browser.','Active JavaScript para procesar un CSV en este navegador.')}</noscript>
    <script type="application/json" id="ft-catalog">${JSON.stringify(catalog).replaceAll('<','\\u003c')}</script>
    <div id="ft-intake" class="ft-panels">
     <div class="ft-config">
      <div class="ft-choices">
       <label>${t('Industry','Sector')}<select id="ft-industry" autocomplete="off">
        <option value="general">${t('General','General')}</option>
        ${sectors.map(([key,label])=>`<option value="${key}">${label}</option>`).join('')}
       </select></label>
       <label id="ft-topic-label" hidden>${t('Dictionary','Diccionario')}<select id="ft-topic" autocomplete="off"></select></label>
      </div>
      <p id="ft-scope" role="status"></p>
      <div class="ft-drop" id="ft-drop">
        <div class="ft-badge">${transfer(true)}</div>
        <h2>${t('Drop your CSV here','Arrastre aquí su CSV')}</h2>
        <p id="ft-limits">${t('UTF-8 CSV with headers · Up to 1 MB, 50 columns and 1,000 data rows. Headers alone work too.','CSV UTF-8 con encabezados · Hasta 1 MB, 50 columnas y 1000 filas de datos. Puede usar solo los encabezados.')}</p>
        <input id="ft-file" type="file" accept=".csv,text/csv" aria-label="${t('CSV file','Archivo CSV')}" hidden>
        <div class="ft-buttons">
          <button type="button" class="btn" id="ft-choose" aria-describedby="ft-limits">${t('Choose CSV','Elegir CSV')}</button>
          <button type="button" class="btn secondary" id="ft-sample">${t('Try sample data','Probar con un ejemplo')}</button>
        </div>
        <p id="ft-error" role="alert"></p>
      </div>
      ${privacy}
      <p class="ft-guidance">${t('Use synthetic or de-identified data. Do not include personal or patient information.','Use datos ficticios o desidentificados. Excluya datos personales o de pacientes.')}</p>
     </div>${example}
    </div>
    <div id="ft-results" hidden>
      <div class="ft-between ft-toolbar">
        <div><h2 id="ft-title" tabindex="-1">${t('Review your dictionary','Revise su diccionario')}</h2>
        <p id="ft-info"></p></div>
        <div class="ft-buttons"><button type="button" id="ft-reset" class="study-link">${t('Start over','Volver a empezar')}</button>
        <button type="button" class="btn" id="ft-save">${transfer(false)} ${t('Download Excel','Descargar Excel')}</button></div>
      </div>
      <div id="ft-coverage" hidden><strong id="ft-basis"></strong><span id="ft-totals"></span></div>
      <p class="ft-instructions">${t('Open any column to edit its entry. Excel includes every column, your edits and the review status. Suggested rules have not been run on your data.','Abra una columna para editarla. Excel incluye todas las columnas, sus cambios y el estado de revisión. Las reglas sugeridas no se han ejecutado sobre sus datos.')}</p>
      <p id="ft-feedback" role="status"></p>
      <div id="ft-entries"></div>
      <div class="ft-between" id="ft-pages" hidden>
        <button type="button" class="btn secondary" id="ft-prev">${t('Previous','Anterior')}</button>
        <span id="ft-page" role="status"></span>
        <button type="button" class="btn secondary" id="ft-next">${t('Next','Siguiente')}</button>
      </div>
    </div>
    <template id="ft-row">
      <details class="ft-entry">
        <summary><code></code><strong></strong><span class="ft-type"></span><span class="ft-status"></span></summary>
        <div class="ft-fields">
          <div class="ft-origin" hidden>
            <div><strong class="ft-source"></strong><p class="ft-explain"></p></div>
            <label>${t('Change field match','Cambiar campo asociado')}<select class="ft-remap" autocomplete="off"></select></label>
            <small>${t('Changing the match replaces the four editable suggestions below.','Al cambiar la asociación se reemplazan las cuatro sugerencias editables.')}</small>
          </div>
          <p class="ft-counts"></p>
          <label>${t('Business term','Término de negocio')}<input data-key="term" maxlength="180" autocomplete="off"></label>
          <label>${t('Data type','Tipo de dato')}<select data-key="type"></select></label>
          <label>${t('Description','Descripción')}<textarea data-key="description" maxlength="600" rows="3" autocomplete="off"></textarea></label>
          <label>${t('Suggested quality rule','Regla de calidad sugerida')}<textarea data-key="rule" maxlength="600" rows="3" autocomplete="off"></textarea></label>
          <label class="ft-review"><input type="checkbox" data-key="reviewed" autocomplete="off">${t('I reviewed this entry','He revisado esta ficha')}</label>
        </div>
      </details>
    </template>
    <div class="ft-notes">
      <details><summary>${t('How does the AI work?','¿Cómo funciona la IA?')}</summary>
        <p>${t('The generator looks for a matching header, term or synonym in the selected dictionary. A small model compares related English and Spanish headers in your browser. Other columns use the general glossary or are flagged for review. The rules are recommendations. Confirm their meaning, allowed values and dependencies before using them.','El generador busca encabezados, términos o sinónimos en el diccionario elegido. Un modelo pequeño compara nombres relacionados en inglés y español en el navegador. Para las demás columnas se utiliza el glosario general o se solicita una revisión. Las reglas son sugerencias. Confirme su significado, los valores permitidos y sus dependencias antes de usarlas.')}</p>
      </details>
      <details><summary>${t('Which files can I use?','¿Qué archivos puedo usar?')}</summary>
        <p>${t('Use synthetic or de-identified data. Save a UTF-8 CSV with unique column names and a comma, semicolon or tab as the separator. ISO dates such as 2026-04-15 and decimals with a point work best. A header-only CSV gives you definitions without row statistics. Download before leaving this page or changing languages.','Use datos ficticios o desidentificados. Guarde un CSV UTF-8 con nombres únicos de columna y separado por comas, punto y coma o tabulaciones. Use fechas como 2026-04-15 y punto decimal. Un CSV con solo encabezados genera definiciones sin estadísticas de filas. Descargue el archivo antes de salir o cambiar de idioma.')}</p>
      </details>
      <details><summary>${t('What’s in the Excel workbook?','¿Qué incluye el libro de Excel?')}</summary>
        <p>${t('Three worksheets cover the editable data dictionary, a column profile with blank and distinct counts and completeness, and a guide to interpreting the results. Source data rows stay out of the workbook. Check headers and edits for sensitive information before sharing.','Las tres hojas incluyen el diccionario editable, un perfil de columnas con recuentos de valores en blanco y distintos y datos de completitud, y una guía para interpretar los resultados. El libro excluye las filas de origen. Revise los encabezados y los cambios antes de compartirlo.')}</p>
      </details>
    </div>
    <div class="dd-links"><a class="study-link" href="${linkTo(index)}">${index.label} →</a>
    <a class="study-link" href="${linkTo(service)}">${t('Explore Mallem’s data governance services','Conozca los servicios de gobierno de datos de Mallem')} →</a></div>
  </div></section>`
}
